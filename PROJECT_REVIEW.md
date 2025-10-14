# Celiktas POS Production Readiness Review

## 1. Architecture Snapshot
- **Frontend (`frontend/`)**: React application that talks directly to Supabase for nearly all CRUD operations via `frontend/src/utils/api.js`. Realtime channels are opened from the client to multiple tables.
- **Backend (`server.js`)**: Express service with a narrow scope (health checks + privileged user-management endpoints) built on top of Supabase Admin SDK. Audit logging writes to Supabase via service-role credentials.
- **Supabase Edge Functions (`supabase/functions/*`)**: Deno functions offering admin user-management helpers. They also rely on the service-role key and client-supplied JWT metadata for authorization.
- **Database (`database/schema.sql`)**: Monolithic SQL script that both defines schema and mutates existing tables. RLS is technically enabled but policies currently grant unrestricted access to any authenticated user.

## 2. Critical Security Risks (P0)

### 2.1 Client-Side Role Escalation
- `frontend/src/contexts/AuthContext.js` sets every freshly logged-in user to `admin` whenever the `role` metadata is missing:
  ```js
  if (!role) {
    role = 'admin';
    await supabase.auth.updateUser({ data: { role: role } });
  }
  ```
  Any new signup (or even an attacker deleting their metadata) instantly gains admin rights.
- `frontend/src/utils/api.js` exposes `userRolesAPI.setUserRole` which calls `supabase.auth.updateUser` directly from the browser, so any authenticated user can change **their own** metadata to `admin`.
- Supabase edge functions (e.g. `supabase/functions/admin-create-user/index.ts`) authorize callers by checking `user.user_metadata?.role === 'admin'`. Combined with the two issues above, a basic user can promote themselves and call privileged functions, gaining full control over Supabase Auth.

**Solution**
1. Remove all client-side role mutation (`AuthContext`, `userRolesAPI`). Persist roles in a dedicated table (`user_roles`) and expose secure server/edge endpoints that verify `auth.uid()` before inserting/updating metadata.
2. In edge functions, fetch the caller’s role from the database (e.g. `user_roles`) rather than trusting mutable metadata.
3. Seed only the first admin manually (e.g. migration + CLI script) and default new users to the lowest-privilege role.

### 2.2 RLS Policies Grant Full Table Control
- `database/schema.sql` enables RLS but then defines policies such as:
  ```sql
  CREATE POLICY "Enable all access for authenticated users"
  ON products FOR ALL USING (auth.role() = 'authenticated');
  ```
  Every authenticated account can read/write/delete every row in core tables (`products`, `customers`, `sales`, `balance_transactions`, etc.).

**Solution**
1. Replace the blanket policies with row- and action-specific rules using `auth.uid()` and role checks. Example: allow `SELECT` for all authenticated users but guard `INSERT/UPDATE/DELETE` with checks against `user_roles` and column ownership (`created_by` / `updated_by`).
2. Use Supabase policies to enforce field-level constraints (e.g. preventing `reception` role from editing price fields) so that client-side conditionals become a convenience layer, not the only gate.

## 3. High-Impact Data Integrity Risks (P1)

### 3.1 Destructive Schema Script
- `schema.sql` contains irreversible operations like `DROP TABLE IF EXISTS sales CASCADE;` immediately followed by `CREATE TABLE sales (...)`. Running the script in production would wipe historical sales data.
- The same file mixes “one-time migration” steps with schema definition, making it hard to reason about state.

**Solution**: Split into proper Supabase migrations (`supabase migration new`). Never drop tables in shared scripts; create safe, versioned migrations that only apply the delta needed.

### 3.2 Non-Atomic Stock & Balance Updates
- `frontend/src/utils/api.js` performs read-modify-write cycles (e.g. `updateStock`, `createSale`, balance adjustments) entirely from the browser. Concurrent sessions can overwrite each other and there is no transactionality.

**Solution**: Move critical inventory and cash mutations into Postgres functions (`rpc`) that run in a single transaction, or expose backend endpoints invoking Supabase server-side. Enforce optimistic locking (`updated_at`) or use `UPDATE ... SET stock = stock + $1 WHERE id = ...` statements from the server.

### 3.3 Privileged Operations Exposed to Browser
- The client calls Supabase with the anon key for virtually all tables (products, customers, sales, cash flow). With permissive RLS this equals direct database access. Even after tightening RLS, sensitive workflows (user creation/deletion, financial exports) should run through controlled server APIs to simplify auditing and validation.

## 4. Operational & Observability Gaps (P1/P2)

### 4.1 Sensitive Token Logging
- `middleware/authMiddleware.js` logs portions of access tokens and extensive auth details to the console. In production (especially on Vercel/hosting providers) this leaks credentials into logs.

**Solution**: Remove token logging entirely; keep only high-level request identifiers behind a debug flag.

### 4.2 Supabase Connectivity Checks From Frontend
- `frontend/src/config/supabase.js` immediately executes a `.select` against `categories` during bundle evaluation. Every page load triggers an extra query (and fails noisily if the table is absent).

**Solution**: Delete the eager query. Instead, surface connectivity issues through explicit health endpoints or lazy checks routed via the backend.

### 4.3 Dashboard Query Load & Realtime Fan-Out
- `Dashboard.js` makes numerous sequential Supabase requests (customers, products, sales, dashboard summary) and opens realtime subscriptions to six tables. On a busy store this will create heavy bandwidth and duplicated load.

**Solution**: Aggregate dashboard metrics server-side (e.g. a single `rpc` returning precomputed stats) and restrict realtime listeners to the minimal set of tables actually driving live widgets. Consider debouncing manual refreshes and caching heavy summaries in `daily_revenue`.

### 4.4 Service-Role Footprint
- The Node backend keeps a process-wide Supabase Admin client (`config/supabase.js`), which is fine server-side but must never leak to client bundles. Verify that bundlers tree-shake server files out of the frontend build and that environment variables are absent from public configs.

## 5. Recommended Remediation Plan
1. **Lock down authentication & roles** (highest priority)
   - Remove automatic admin assignment and client-side role editing.
   - Create secure admin workflows via backend endpoints or Supabase functions that validate roles stored in `user_roles`.
   - Review edge functions to enforce server-side role checks.
2. **Rewrite RLS**
   - Define per-table policies aligned with `admin`, `warehouse`, and `reception` roles.
   - Add helper views/functions (e.g. `auth.is_admin()`) to simplify policies.
3. **Stabilize schema management**
   - Break `schema.sql` into incremental migrations; remove destructive `DROP` statements.
   - Document deployment order (migrations → seed data → role assignments).
4. **Move critical mutations server-side**
   - Implement RPCs or backend endpoints for stock adjustments, balance changes, service transactions, and dashboard summaries.
   - Wrap multi-step workflows in transactions to prevent race conditions.
5. **Harden operational posture**
   - Strip sensitive logs, add structured logging + alerting around auth failures and audit events.
   - Provide runtime health checks that cover Supabase availability without relying on client-side probes.
6. **Performance tuning**
   - Cache expensive dashboard queries, increase pagination limits carefully, and audit realtime subscriptions.

## 6. Deployment Checklist Before Production
- [ ] Environment variables scoped correctly: service role keys only on server/edge, anon key only on client.
- [ ] Enforce HTTPS origins in CORS configuration and keep allowlists tight.
- [ ] Automated tests or manual QA scripts covering critical financial flows (sales, balance updates, stock movements) after migrating logic server-side.
- [ ] Backup strategy for Supabase data (point-in-time recovery enabled) given the importance of sales history.
- [ ] Monitoring/alerting hooked into Supabase logs and backend process (e.g., Vercel/Render logs + Supabase Log Drains).

---

Addressing the security items (sections 2 and 5.1/5.2) should be treated as a blocker before moving to product stage; other items can follow immediately afterward on a hardening track.
