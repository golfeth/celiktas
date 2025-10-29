# Daily Financial Summary - Auto-Save Edge Function

This Edge Function automatically calculates and saves the daily financial summary at midnight (00:00) every day.

## What It Does

At midnight each night, the function:
1. Calculates the previous day's total income (stock sales + car sales + service income)
2. Calculates the previous day's total expenses (service expenses + daily expenses)
3. Calculates the net amount (income - expenses)
4. Saves this data to the `daily_financial_summary` table

## Database Table Required

Ensure you have the `daily_financial_summary` table in your Supabase database:

```sql
CREATE TABLE daily_financial_summary (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  total_income DECIMAL(15,2) DEFAULT 0,
  total_expense DECIMAL(15,2) DEFAULT 0,
  net_amount DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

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

### Step 5: Set Up Scheduled Trigger (Cron Job)

You need to set up a cron job to call this function at midnight. There are two ways:

#### Option A: Using Supabase Dashboard
1. Go to your Supabase Dashboard
2. Navigate to Edge Functions
3. Find `save-daily-summary` function
4. Click on it and set up a schedule with cron: `0 0 * * *`

#### Option B: Using pg_cron Extension

Run this SQL in your Supabase SQL Editor:

```sql
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the Edge Function to run at midnight every day
SELECT cron.schedule(
  'save-daily-summary-midnight',
  '0 0 * * *',  -- Run at 00:00 (midnight) every day
  $$
  SELECT
    net.http_post(
      url:='https://YOUR_PROJECT_ID.supabase.co/functions/v1/save-daily-summary',
      headers:='{}'::jsonb
    );
  $$
);
```

Replace `YOUR_PROJECT_ID` with your actual Supabase project ID.

### Step 6: Verify the Setup

1. Check if the cron job is active:
```sql
SELECT * FROM cron.job;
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

## Notes

- The function runs automatically at midnight every day (00:00)
- It calculates data for the **previous day**
- If a summary already exists for that date, it updates it
- The function handles all financial data: sales, service transactions, and expenses
- No manual intervention required once set up
