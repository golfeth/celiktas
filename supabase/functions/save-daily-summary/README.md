# Daily Financial Summary - Auto-Save Edge Function

This Edge Function automatically calculates and saves the daily financial summary at midnight (00:00) every day.

## What It Does

At midnight each night, the function:
1. Calculates the previous day's total income (stock sales + car sales + service income)
2. Calculates the previous day's total expenses (service expenses + daily expenses)
3. Calculates the net amount (income - expenses)
4. Saves this data to the `daily_financial_summary` table

## Database Setup

⚠️ **IMPORTANT**: All database schema, tables, RLS policies, and cron jobs are centralized in `/database/schema.sql`.

**Do NOT run individual SQL files**. Run the entire `/database/schema.sql` file in your Supabase SQL Editor.

The schema.sql file includes:
- Daily Financial Summary table definition
- RLS policies for security
- Automated cron job setup (database-level)
- All other database objects for the application

## Deployment Instructions

### Step 1: Install Supabase CLI

```bash
npm install -g supabase
```

### Step 2: Login to Supabase

```bash
supabase login
```

### Step 3: Link Your Project

```bash
supabase link --project-ref YOUR_PROJECT_ID
```

Replace `YOUR_PROJECT_ID` with your actual Supabase project ID.

### Step 4: Deploy the Edge Function

```bash
supabase functions deploy save-daily-summary
```

### Step 5: Database Setup

Run the complete database schema in your Supabase SQL Editor:

1. Open your Supabase Dashboard
2. Go to SQL Editor
3. Copy the entire contents of `/database/schema.sql`
4. Paste and run it

This will:
- Create all necessary tables
- Set up RLS policies
- Configure the automated cron job
- Set up all database objects

### Step 6: Verify the Setup

1. Check if the cron job is active:
```sql
SELECT * FROM cron.job WHERE jobname = 'save-daily-summary-midnight';
```

2. View function logs (optional):
```bash
supabase functions logs save-daily-summary
```

## Testing Manually

You can test the function manually by calling it:

```bash
curl -X POST https://YOUR_PROJECT_ID.supabase.co/functions/v1/save-daily-summary
```

## Manual Trigger from Client

If needed, you can also trigger this from the client-side:

```javascript
// Call the Edge Function to save today's summary
await fetch(`${supabaseUrl}/functions/v1/save-daily-summary`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${supabaseAnonKey}`
  }
});
```

## Architecture

This system uses a **database-level cron job** (pg_cron extension) instead of platform-level scheduling. This provides:

- Better reliability (database-controlled)
- Direct integration with database transactions
- Centralized configuration in schema.sql
- No external dependencies for scheduling

## Notes

- The function runs automatically at midnight every day (00:00)
- It calculates data for the **previous day**
- If a summary already exists for that date, it updates it
- The function handles all financial data: sales, service transactions, and expenses
- No manual intervention required once set up
- All SQL is centralized in `/database/schema.sql` - maintain everything there!
