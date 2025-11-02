-- Migration: Add daily_revenue_manual table for manual cash income and expenses
-- Date: 2025-11-01
-- Description: Creates table for storing manual cash revenues (income and expenses)

-- Create daily_revenue_manual table
CREATE TABLE IF NOT EXISTS daily_revenue_manual (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Indexes for daily_revenue_manual
CREATE INDEX IF NOT EXISTS idx_daily_revenue_manual_date ON daily_revenue_manual(date);
CREATE INDEX IF NOT EXISTS idx_daily_revenue_manual_type ON daily_revenue_manual(type);
CREATE INDEX IF NOT EXISTS idx_daily_revenue_manual_created_at ON daily_revenue_manual(created_at);

-- Enable RLS
ALTER TABLE daily_revenue_manual ENABLE ROW LEVEL SECURITY;

-- RLS Policies for daily_revenue_manual
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue_manual' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON daily_revenue_manual FOR SELECT USING (auth.role() = 'authenticated');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue_manual' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON daily_revenue_manual FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Create trigger for updated_at
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_daily_revenue_manual_updated_at') THEN
        CREATE TRIGGER update_daily_revenue_manual_updated_at BEFORE UPDATE ON daily_revenue_manual FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;