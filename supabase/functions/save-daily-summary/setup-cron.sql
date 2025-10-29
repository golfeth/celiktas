-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Delete existing job if it exists
SELECT cron.unschedule('save-daily-summary-midnight');

-- Schedule the Edge Function to run at midnight every day
SELECT cron.schedule(
  'save-daily-summary-midnight',
  '0 0 * * *',  -- Run at 00:00 (midnight) every day
  $$
  SELECT
    net.http_post(
      url:='https://YOUR_PROJECT_ID.supabase.co/functions/v1/save-daily-summary',
      headers:='{"Content-Type": "application/json"}'::jsonb
    );
  $$
);

-- Verify the cron job was created
SELECT * FROM cron.job WHERE jobname = 'save-daily-summary-midnight';
