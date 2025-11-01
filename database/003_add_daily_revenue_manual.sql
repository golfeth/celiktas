-- Daily Revenue Manual Table
-- Elle girilen kasa gelirlerini saklamak için tablo

-- Enable necessary extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create daily_revenue_manual table
CREATE TABLE IF NOT EXISTS daily_revenue_manual (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Create index on date for faster queries
CREATE INDEX IF NOT EXISTS idx_daily_revenue_manual_date ON daily_revenue_manual(date);
CREATE INDEX IF NOT EXISTS idx_daily_revenue_manual_created_at ON daily_revenue_manual(created_at);

-- Enable RLS on daily_revenue_manual table
ALTER TABLE daily_revenue_manual ENABLE ROW LEVEL SECURITY;

-- RLS Policies for daily_revenue_manual
DO $$
BEGIN
    -- Allow authenticated users to read
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue_manual' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON daily_revenue_manual FOR SELECT USING (auth.role() = 'authenticated');
    END IF;

    -- Allow authenticated users to insert
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue_manual' AND policyname = 'Enable insert for authenticated users') THEN
        CREATE POLICY "Enable insert for authenticated users" ON daily_revenue_manual FOR INSERT WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- Allow authenticated users to update
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue_manual' AND policyname = 'Enable update for authenticated users') THEN
        CREATE POLICY "Enable update for authenticated users" ON daily_revenue_manual FOR UPDATE USING (auth.role() = 'authenticated');
    END IF;

    -- Allow authenticated users to delete
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue_manual' AND policyname = 'Enable delete for authenticated users') THEN
        CREATE POLICY "Enable delete for authenticated users" ON daily_revenue_manual FOR DELETE USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Create trigger to update financial summary when manual revenue is added/updated/deleted
CREATE OR REPLACE FUNCTION update_financial_summary_on_manual_revenue()
RETURNS TRIGGER AS $$
BEGIN
    -- Trigger function will be called when manual revenue is inserted/updated/deleted
    -- The actual summary update will be handled by the application layer
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_financial_summary_on_manual_revenue ON daily_revenue_manual;
CREATE TRIGGER trigger_update_financial_summary_on_manual_revenue
    AFTER INSERT OR UPDATE OR DELETE ON daily_revenue_manual
    FOR EACH ROW EXECUTE FUNCTION update_financial_summary_on_manual_revenue();

-- Note: To run this SQL:
-- 1. Open Supabase SQL Editor
-- 2. Copy and paste this script
-- 3. Run the script
