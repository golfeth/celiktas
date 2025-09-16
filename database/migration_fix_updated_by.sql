-- Migration Script: Fix missing updated_by column in customers table
-- Run this in your Supabase SQL editor to fix the schema cache issue

-- Add updated_by column to customers table if it doesn't exist
ALTER TABLE customers ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id);

-- Add updated_by column to products table if it doesn't exist  
ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id);

-- Refresh the schema cache (this helps Supabase recognize the new column)
NOTIFY pgrst, 'reload schema';

-- Verify the columns exist
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'customers' 
AND column_name IN ('updated_by', 'created_by')
ORDER BY column_name;

SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'products' 
AND column_name IN ('updated_by', 'created_by')
ORDER BY column_name;
