-- Supabase Database Schema for POS System
-- Run these SQL commands in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- First, add the product_code column to existing products table
ALTER TABLE IF EXISTS products ADD COLUMN IF NOT EXISTS product_code VARCHAR(100) UNIQUE;

-- Remove old barcode column if it exists
ALTER TABLE IF EXISTS products DROP COLUMN IF EXISTS barcode;

-- Drop old barcode index if it exists
DROP INDEX IF EXISTS idx_products_barcode;

-- Ensure updated_by column exists in customers table (for existing installations)
ALTER TABLE IF EXISTS customers ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id);

-- Remove customer_code column completely (for existing installations)
ALTER TABLE IF EXISTS customers DROP COLUMN IF EXISTS customer_code;

-- Ensure updated_by column exists in products table (for existing installations)
ALTER TABLE IF EXISTS products ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id);

-- Ensure is_active column exists in product_operation_details table (for existing installations)
ALTER TABLE IF EXISTS product_operation_details ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Make operation_description nullable in product_operation_details table
ALTER TABLE IF EXISTS product_operation_details ALTER COLUMN operation_description DROP NOT NULL;


-- Products Table (for new installations)
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    product_code VARCHAR(100) UNIQUE,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    cost DECIMAL(10,2) DEFAULT 0,
    stock INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 0,
    season VARCHAR(50),
    size VARCHAR(50),
    color VARCHAR(50),
    brand VARCHAR(100),
    supplier VARCHAR(100),
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    district VARCHAR(100),
    tc_number VARCHAR(11),
    balance DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Sales Table (updated for single product sales without customer references)
CREATE TABLE IF NOT EXISTS sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    sale_date TIMESTAMPTZ DEFAULT NOW(),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Drop old sales table if it exists with different structure
DROP TABLE IF EXISTS sale_items CASCADE;
DROP TABLE IF EXISTS sales CASCADE;

-- Recreate sales table with new structure (no customer references)
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    sale_date TIMESTAMPTZ DEFAULT NOW(),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_code ON products(product_code);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);

CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);

-- Sales table indexes
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Row Level Security (RLS) policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated users
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON products FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON products FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'customers' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON customers FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'customers' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON customers FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'sales' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON sales FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'sales' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON sales FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- User Roles Table
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'warehouse', 'reception')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- User Roles Index
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);

-- User Roles RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- User Roles Policies
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_roles' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON user_roles FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_roles' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON user_roles FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Balance Transactions Table
CREATE TABLE IF NOT EXISTS balance_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    detail_id UUID,
    type VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    description TEXT NOT NULL,
    transaction_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Product Operations Table (Products brought by customers)
CREATE TABLE IF NOT EXISTS product_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    brand VARCHAR(100) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    model VARCHAR(100),
    serial_number VARCHAR(100),
    operation_description TEXT,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed, returned
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);


-- Product Operation Details Table (Operations performed on products)
CREATE TABLE IF NOT EXISTS product_operation_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_operation_id UUID REFERENCES product_operations(id) ON DELETE CASCADE,
    operation_type VARCHAR(100) NOT NULL, -- repair, maintenance, replacement, cleaning, etc.
    operation_description TEXT, -- Made nullable
    technician_name VARCHAR(255),
    operation_date TIMESTAMPTZ DEFAULT NOW(),
    estimated_completion_date TIMESTAMPTZ,
    actual_completion_date TIMESTAMPTZ,
    cost DECIMAL(10,2) DEFAULT 0,
    parts_used TEXT, -- JSON string of parts used
    status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed, cancelled
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Add foreign key for balance_transactions.detail_id after product_operation_details exists
-- Using Supabase's expected naming convention: balance_transactions_detail_id_fkey
ALTER TABLE IF EXISTS balance_transactions DROP CONSTRAINT IF EXISTS fk_balance_transactions_detail;
ALTER TABLE IF EXISTS balance_transactions DROP CONSTRAINT IF EXISTS balance_transactions_detail_id_fkey;
ALTER TABLE IF EXISTS balance_transactions
  ADD CONSTRAINT balance_transactions_detail_id_fkey
  FOREIGN KEY (detail_id)
  REFERENCES product_operation_details(id)
  ON DELETE CASCADE;

-- Stock Movements Table
CREATE TABLE IF NOT EXISTS stock_movements (
    id SERIAL PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment', 'transfer_in', 'transfer_out')),
    quantity INTEGER NOT NULL,
    previous_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    reference_type VARCHAR(50), -- 'sale', 'transfer', 'manual_adjustment', 'car_transfer'
    reference_id INTEGER, -- ID of the related record (sale_id, transfer_id, etc.)
    notes TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for stock_movements
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created_at ON stock_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_stock_movements_movement_type ON stock_movements(movement_type);
CREATE INDEX IF NOT EXISTS idx_stock_movements_reference ON stock_movements(reference_type, reference_id);

-- RLS for new tables
ALTER TABLE balance_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_operation_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- Policies for new tables
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'balance_transactions' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON balance_transactions FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'balance_transactions' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON balance_transactions FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_operations' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON product_operations FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_operations' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON product_operations FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_operation_details' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON product_operation_details FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_operation_details' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON product_operation_details FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'stock_movements' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON stock_movements FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'stock_movements' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON stock_movements FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Create indexes for new tables (after all tables and policies are set up)
CREATE INDEX IF NOT EXISTS idx_balance_transactions_customer_id ON balance_transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_balance_transactions_created_at ON balance_transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_product_operations_customer_id ON product_operations(customer_id);
CREATE INDEX IF NOT EXISTS idx_product_operations_created_at ON product_operations(created_at);
-- Temporarily commented out status indexes to isolate the issue
-- CREATE INDEX IF NOT EXISTS idx_product_operations_status ON product_operations(status);
CREATE INDEX IF NOT EXISTS idx_product_operation_details_operation_id ON product_operation_details(product_operation_id);
CREATE INDEX IF NOT EXISTS idx_product_operation_details_created_at ON product_operation_details(created_at);
CREATE INDEX IF NOT EXISTS idx_product_operation_details_is_active ON product_operation_details(is_active);
-- CREATE INDEX IF NOT EXISTS idx_product_operation_details_status ON product_operation_details(status);

-- Function to update customer balance
CREATE OR REPLACE FUNCTION update_customer_balance(customer_id UUID, balance_change DECIMAL)
RETURNS VOID AS $$
BEGIN
    UPDATE customers 
    SET balance = balance + balance_change,
        updated_at = NOW()
    WHERE id = customer_id;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at (after all tables are created)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_products_updated_at') THEN
        CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_customers_updated_at') THEN
        CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_product_operations_updated_at') THEN
        CREATE TRIGGER update_product_operations_updated_at BEFORE UPDATE ON product_operations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_product_operation_details_updated_at') THEN
        CREATE TRIGGER update_product_operation_details_updated_at BEFORE UPDATE ON product_operation_details FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Cars Table (Araçlar)
CREATE TABLE IF NOT EXISTS cars (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plate VARCHAR(20) NOT NULL UNIQUE,
    product_id UUID REFERENCES products(id), -- Nullable, araç ekleme sadece plaka ile
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Make product_id nullable for existing cars table
ALTER TABLE cars ALTER COLUMN product_id DROP NOT NULL;

-- Car Transfers Table (Araçlara Transfer Edilen Ürünler)
CREATE TABLE IF NOT EXISTS car_transfers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    transfer_date TIMESTAMPTZ DEFAULT NOW(),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Car Sales Table (Araçlardan Yapılan Satışlar)
CREATE TABLE IF NOT EXISTS car_sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    sale_date TIMESTAMPTZ DEFAULT NOW(),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Indexes for new tables
CREATE INDEX IF NOT EXISTS idx_cars_plate ON cars(plate);
CREATE INDEX IF NOT EXISTS idx_cars_product_id ON cars(product_id);
CREATE INDEX IF NOT EXISTS idx_cars_created_at ON cars(created_at);

CREATE INDEX IF NOT EXISTS idx_car_transfers_car_id ON car_transfers(car_id);
CREATE INDEX IF NOT EXISTS idx_car_transfers_product_id ON car_transfers(product_id);
CREATE INDEX IF NOT EXISTS idx_car_transfers_transfer_date ON car_transfers(transfer_date);
CREATE INDEX IF NOT EXISTS idx_car_transfers_created_at ON car_transfers(created_at);

-- Indexes for car_sales
CREATE INDEX IF NOT EXISTS idx_car_sales_car_id ON car_sales(car_id);
CREATE INDEX IF NOT EXISTS idx_car_sales_product_id ON car_sales(product_id);
CREATE INDEX IF NOT EXISTS idx_car_sales_sale_date ON car_sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_car_sales_created_at ON car_sales(created_at);

-- RLS for new tables
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE car_sales ENABLE ROW LEVEL SECURITY;

-- Policies for new tables
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cars' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON cars FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cars' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON cars FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'car_transfers' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON car_transfers FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'car_transfers' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON car_transfers FOR ALL USING (auth.role() = 'authenticated');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'car_sales' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON car_sales FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'car_sales' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON car_sales FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Create triggers for updated_at
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_cars_updated_at') THEN
        CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Dashboard Analytics Tables
-- Drop expense_categories table if it exists (for existing installations)
DROP TABLE IF EXISTS expense_categories CASCADE;

-- Daily Revenue Tracking
CREATE TABLE IF NOT EXISTS daily_revenue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL UNIQUE,
    total_sales DECIMAL(12,2) DEFAULT 0,
    total_payments DECIMAL(12,2) DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0,
    total_expenses DECIMAL(12,2) DEFAULT 0,
    net_flow DECIMAL(12,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily Expenses
CREATE TABLE IF NOT EXISTS daily_expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Service Income/Expense Tracking
CREATE TABLE IF NOT EXISTS service_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Dashboard Settings
CREATE TABLE IF NOT EXISTS dashboard_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) UNIQUE,
    date_range VARCHAR(20) DEFAULT 'today',
    refresh_interval INTEGER DEFAULT 300, -- seconds
    show_analytics BOOLEAN DEFAULT true,
    show_cash_flow BOOLEAN DEFAULT true,
    show_profits BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for new tables
CREATE INDEX IF NOT EXISTS idx_daily_revenue_date ON daily_revenue(date);
CREATE INDEX IF NOT EXISTS idx_daily_expenses_date ON daily_expenses(date);
CREATE INDEX IF NOT EXISTS idx_service_transactions_date ON service_transactions(date);
CREATE INDEX IF NOT EXISTS idx_service_transactions_type ON service_transactions(type);
CREATE INDEX IF NOT EXISTS idx_dashboard_settings_user ON dashboard_settings(user_id);

-- RLS for new tables
ALTER TABLE daily_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE dashboard_settings ENABLE ROW LEVEL SECURITY;

-- Policies for new tables
DO $$ 
BEGIN
    -- Daily Revenue policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON daily_revenue FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_revenue' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON daily_revenue FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    -- Daily Expenses policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_expenses' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON daily_expenses FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_expenses' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON daily_expenses FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    -- Service Transactions policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'service_transactions' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON service_transactions FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'service_transactions' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON service_transactions FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    -- Dashboard Settings policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dashboard_settings' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON dashboard_settings FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dashboard_settings' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON dashboard_settings FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Create triggers for updated_at on new tables
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_daily_revenue_updated_at') THEN
        CREATE TRIGGER update_daily_revenue_updated_at BEFORE UPDATE ON daily_revenue FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_dashboard_settings_updated_at') THEN
        CREATE TRIGGER update_dashboard_settings_updated_at BEFORE UPDATE ON dashboard_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;


-- Function to update daily revenue
CREATE OR REPLACE FUNCTION update_daily_revenue(target_date DATE)
RETURNS VOID AS $$
DECLARE
    sales_total DECIMAL(12,2) := 0;
    payments_total DECIMAL(12,2) := 0;
    expenses_total DECIMAL(12,2) := 0;
    service_income DECIMAL(12,2) := 0;
    service_expenses DECIMAL(12,2) := 0;
BEGIN
    -- Get sales total for the date (stock and car sales)
    SELECT COALESCE(SUM(total_price), 0) INTO sales_total
    FROM (
        SELECT total_price, sale_date FROM sales
        UNION ALL
        SELECT total_price, sale_date FROM car_sales
    ) s
    WHERE DATE(s.sale_date) = target_date;
    
    -- Get payments total for the date (treat positive amounts as cash income)
    SELECT COALESCE(SUM(amount), 0) INTO payments_total
    FROM balance_transactions 
    WHERE transaction_date = target_date AND (type = 'payment' OR amount > 0);
    
    -- Get expenses total for the date
    SELECT COALESCE(SUM(amount), 0) INTO expenses_total
    FROM daily_expenses 
    WHERE date = target_date;
    
    -- Get service income for the date
    SELECT COALESCE(SUM(amount), 0) INTO service_income
    FROM service_transactions 
    WHERE date = target_date AND type = 'income';
    
    -- Get service expenses for the date
    SELECT COALESCE(SUM(amount), 0) INTO service_expenses
    FROM service_transactions 
    WHERE date = target_date AND type = 'expense';
    
    -- Calculate totals
    DECLARE
        total_revenue DECIMAL(12,2) := sales_total + payments_total + service_income;
        total_expenses DECIMAL(12,2) := expenses_total + service_expenses;
        net_flow DECIMAL(12,2) := total_revenue - total_expenses;
    BEGIN
        -- Insert or update daily revenue
        INSERT INTO daily_revenue (date, total_sales, total_payments, total_revenue, total_expenses, net_flow)
        VALUES (target_date, sales_total, payments_total, total_revenue, total_expenses, net_flow)
        ON CONFLICT (date) DO UPDATE SET
            total_sales = EXCLUDED.total_sales,
            total_payments = EXCLUDED.total_payments,
            total_revenue = EXCLUDED.total_revenue,
            total_expenses = EXCLUDED.total_expenses,
            net_flow = EXCLUDED.net_flow,
            updated_at = NOW();
    END;
END;
$$ LANGUAGE plpgsql;

-- Note: You'll need to create a user first through Supabase Auth, then you can insert products and customers
-- The created_by field should reference actual user IDs from auth.users table

-- Employees Table (Çalışanlar)
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    hire_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- Employee Bonuses Table (Çalışan Primleri)
CREATE TABLE IF NOT EXISTS employee_bonuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    bonus_date DATE NOT NULL,
    bonus_type VARCHAR(100), -- Satış primi, performans primi, vb.
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Indexes for employees
CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_employees_is_active ON employees(is_active);
CREATE INDEX IF NOT EXISTS idx_employees_created_at ON employees(created_at);

-- Indexes for employee_bonuses
CREATE INDEX IF NOT EXISTS idx_employee_bonuses_employee_id ON employee_bonuses(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_bonuses_bonus_date ON employee_bonuses(bonus_date);
CREATE INDEX IF NOT EXISTS idx_employee_bonuses_created_at ON employee_bonuses(created_at);
CREATE INDEX IF NOT EXISTS idx_employee_bonuses_bonus_type ON employee_bonuses(bonus_type);

-- RLS for employees and employee_bonuses
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_bonuses ENABLE ROW LEVEL SECURITY;

-- Policies for employees
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'employees' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON employees FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'employees' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON employees FOR ALL USING (auth.role() = 'authenticated');
    END IF;
    
    -- Employee Bonuses policies
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'employee_bonuses' AND policyname = 'Enable read access for authenticated users') THEN
        CREATE POLICY "Enable read access for authenticated users" ON employee_bonuses FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'employee_bonuses' AND policyname = 'Enable all access for authenticated users') THEN
        CREATE POLICY "Enable all access for authenticated users" ON employee_bonuses FOR ALL USING (auth.role() = 'authenticated');
    END IF;
END $$;

-- Create triggers for updated_at on employees
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_employees_updated_at') THEN
        CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- =====================================================
-- DAILY FINANCIAL SUMMARY SYSTEM
-- =====================================================

-- Daily Financial Summary Table
CREATE TABLE IF NOT EXISTS daily_financial_summary (
    id BIGSERIAL PRIMARY KEY,
    date DATE UNIQUE NOT NULL,
    total_income DECIMAL(15,2) DEFAULT 0,
    total_expense DECIMAL(15,2) DEFAULT 0,
    net_amount DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on date for faster queries
CREATE INDEX IF NOT EXISTS idx_daily_financial_summary_date ON daily_financial_summary(date);

-- Enable RLS on daily_financial_summary table
ALTER TABLE daily_financial_summary ENABLE ROW LEVEL SECURITY;

-- RLS Policies for daily_financial_summary
DO $$
BEGIN
    -- Allow everyone to read daily financial summaries
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_financial_summary' AND policyname = 'Allow public read on daily_financial_summary') THEN
        CREATE POLICY "Allow public read on daily_financial_summary"
        ON daily_financial_summary
        FOR SELECT
        TO public
        USING (true);
    END IF;

    -- Allow service role to insert (for edge function)
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_financial_summary' AND policyname = 'Allow service role to insert on daily_financial_summary') THEN
        CREATE POLICY "Allow service role to insert on daily_financial_summary"
        ON daily_financial_summary
        FOR INSERT
        TO service_role
        WITH CHECK (true);
    END IF;

    -- Allow authenticated users to insert (for dynamic saving)
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_financial_summary' AND policyname = 'Allow authenticated users to insert on daily_financial_summary') THEN
        CREATE POLICY "Allow authenticated users to insert on daily_financial_summary"
        ON daily_financial_summary
        FOR INSERT
        TO authenticated
        WITH CHECK (true);
    END IF;

    -- Allow service role to update (for edge function)
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_financial_summary' AND policyname = 'Allow service role to update on daily_financial_summary') THEN
        CREATE POLICY "Allow service role to update on daily_financial_summary"
        ON daily_financial_summary
        FOR UPDATE
        TO service_role
        USING (true)
        WITH CHECK (true);
    END IF;

    -- Allow authenticated users to update (for dynamic saving)
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'daily_financial_summary' AND policyname = 'Allow authenticated users to update on daily_financial_summary') THEN
        CREATE POLICY "Allow authenticated users to update on daily_financial_summary"
        ON daily_financial_summary
        FOR UPDATE
        TO authenticated
        USING (true)
        WITH CHECK (true);
    END IF;
END $$;

-- =====================================================
-- AUTOMATED CRON JOB FOR DAILY SUMMARY
-- =====================================================
-- REMOVED: Using dynamic saving instead of cron jobs
-- Financial data is now saved instantly when it changes

-- Verify the cron job was created
-- SELECT * FROM cron.job WHERE jobname = 'save-daily-summary-midnight';

-- =====================================================
-- MANUAL REVENUE AND EXPENSES
-- =====================================================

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
