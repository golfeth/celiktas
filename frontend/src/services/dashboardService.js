import { supabase } from '../config/supabase';

export const dashboardService = {
    // Get dashboard summary data for admin
    getDashboardSummary: async (params = {}) => {
        try {
            const { startDate: providedStartDate, endDate: providedEndDate } = params;

            // Use provided date range or calculate based on filter
            let startDate, endDate;

            if (providedStartDate && providedEndDate) {
                startDate = new Date(providedStartDate);
                endDate = new Date(providedEndDate);
                startDate.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);
            } else {
                // Default to today if no dates provided
                startDate = new Date();
                startDate.setHours(0, 0, 0, 0);
                endDate = new Date();
                endDate.setHours(23, 59, 59, 999);
            }

            const startTime = startDate.getTime();
            const endTime = endDate.getTime();

            const parseToDate = (value) => {
                if (!value) return null;
                if (value instanceof Date) return value;
                if (typeof value === 'string') {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                        return new Date(`${value}T00:00:00`);
                    }
                    const parsed = new Date(value);
                    return Number.isNaN(parsed.getTime()) ? null : parsed;
                }
                const parsed = new Date(value);
                return Number.isNaN(parsed.getTime()) ? null : parsed;
            };

            const isWithinRange = (value) => {
                const parsed = parseToDate(value);
                if (!parsed) return false;
                const time = parsed.getTime();
                return time >= startTime && time <= endTime;
            };

            // Get service transactions
            const startDateStr = startDate.getFullYear() + '-' +
                String(startDate.getMonth() + 1).padStart(2, '0') + '-' +
                String(startDate.getDate()).padStart(2, '0');
            const endDateStr = endDate.getFullYear() + '-' +
                String(endDate.getMonth() + 1).padStart(2, '0') + '-' +
                String(endDate.getDate()).padStart(2, '0');

            const [serviceRes, expensesRes, stockSalesRes, carSalesRes, customersRes] = await Promise.all([
                supabase.from('service_transactions').select('*').gte('date', startDateStr).lte('date', endDateStr).order('date', { ascending: false }),
                supabase.from('daily_expenses').select('*').gte('date', startDateStr).lte('date', endDateStr).order('date', { ascending: false }),
                supabase.from('sales').select('*, products(id, name, brand, cost, price)').gte('sale_date', startDate.toISOString()).lte('sale_date', endDate.toISOString()),
                supabase.from('car_sales').select('*, products(id, name, brand, cost, price), cars(id, plate)').gte('sale_date', startDate.toISOString()).lte('sale_date', endDate.toISOString()),
                supabase.from('customers').select('id, first_name, last_name, phone, balance')
            ]);

            if (serviceRes.error) throw serviceRes.error;
            if (expensesRes.error) throw expensesRes.error;

            const customers = customersRes.data || [];
            const filteredServiceTransactions = serviceRes.data || [];
            const filteredExpenseRows = expensesRes.data || [];
            const totalExpensesFromExpenses = filteredExpenseRows.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

            const salesData = [...(stockSalesRes.data || []), ...(carSalesRes.data || [])].filter(sale =>
                isWithinRange(sale?.sale_date || sale?.created_at)
            );

            // Calculate profit and stats
            const productProfits = salesData.map(sale => {
                const product = sale.products;
                if (!product) return null;

                const cost = parseFloat(product.cost || 0);
                const price = parseFloat(product.price || 0);
                const unitProfit = price - cost;
                const totalProfit = unitProfit * sale.quantity;
                const profitMargin = cost > 0 ? (unitProfit / cost) * 100 : 0;

                return {
                    id: product.id,
                    name: product.name,
                    brand: product.brand || '',
                    profit: totalProfit,
                    profitMargin: profitMargin,
                    quantity: sale.quantity,
                    unitPrice: price,
                    unitCost: cost
                };
            }).filter(Boolean).sort((a, b) => b.profit - a.profit);

            const totalProfit = productProfits.reduce((sum, p) => sum + p.profit, 0);
            const totalSalesAmount = salesData.reduce((sum, sale) => sum + parseFloat(sale.total_price || 0), 0);
            const totalCustomerBalance = (customersRes.data || []).reduce((sum, c) => sum + parseFloat(c.balance || 0), 0);

            // Fetch balance transactions for customer payments
            const { data: balanceTransactions, error: balanceError } = await supabase
                .from('balance_transactions')
                .select('*')
                .gte('transaction_date', startDate.toISOString())
                .lte('transaction_date', endDate.toISOString());
            if (balanceError) throw balanceError;

            // Fetch manual cash movements
            const { data: manualFlow, error: manualError } = await supabase
                .from('daily_revenue_manual')
                .select('*')
                .gte('date', startDateStr)
                .lte('date', endDateStr);
            if (manualError) throw manualError;

            const cashPaymentsIncome = (balanceTransactions || []).filter(t => t.type === 'payment').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
            const manualCashIncome = (manualFlow || []).filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
            const manualCashExpenses = (manualFlow || []).filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

            const serviceIncome = filteredServiceTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
            const serviceExpenses = filteredServiceTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

            const stockSalesIncome = (stockSalesRes.data || []).reduce((sum, s) => sum + parseFloat(s.total_price || 0), 0);
            const carSalesIncome = (carSalesRes.data || []).reduce((sum, s) => sum + parseFloat(s.total_price || 0), 0);

            const totalIncome = stockSalesIncome + carSalesIncome + serviceIncome + cashPaymentsIncome + manualCashIncome;
            const totalExpenses = serviceExpenses + totalExpensesFromExpenses + manualCashExpenses;

            // Group transactions for display
            const transactions = [
                ...filteredServiceTransactions.map(t => ({ ...t, source: 'service', type: t.type === 'income' ? 'income' : 'expense' })),
                ...filteredExpenseRows.map(e => ({ ...e, source: 'expense', type: 'expense' })),
                ...(manualFlow || []).map(m => ({ ...m, source: 'manual', type: m.type })),
                ...(balanceTransactions || []).filter(t => t.type === 'payment').map(t => ({
                    ...t,
                    source: 'payment',
                    type: 'income',
                    date: t.transaction_date || t.created_at || new Date().toISOString(),
                    customerName: (() => { const c = (customers || []).find(c => String(c.id) === String(t.customer_id)); return c ? `${c.first_name || ''} ${c.last_name || ''}`.trim() : (t.customers ? `${t.customers.first_name || ''} ${t.customers.last_name || ''}`.trim() : null) || t.customer_name || 'Bilinmeyen Müşteri'; })()
                }))
            ].sort((a, b) => new Date(b.date || b.transaction_date || b.created_at) - new Date(a.date || a.transaction_date || a.created_at));

            return {
                data: {
                    dailyCashFlow: {
                        income: totalIncome,
                        expenses: totalExpenses,
                        netFlow: totalIncome - totalExpenses,
                        transactions: transactions,
                        cashIncome: totalIncome,
                        cashPaymentsIncome: cashPaymentsIncome,
                        cashSalesIncome: stockSalesIncome,
                        cashExpenses: totalExpenses,
                        manualCashIncome: manualCashIncome,
                        manualCashExpenses: manualCashExpenses,
                        serviceExpenses: serviceExpenses,
                    },
                    serviceData: {
                        income: filteredServiceTransactions.filter(t => t.type === 'income'),
                        expenses: filteredServiceTransactions.filter(t => t.type === 'expense')
                    },
                    manualIncomeData: (manualFlow || []).filter(t => t.type === 'income'),
                    carSalesFlow: {
                        income: carSalesIncome,
                        transactions: carSalesRes.data || []
                    },
                    salesSummary: {
                        totalSalesAmount,
                        totalCustomerBalance
                    },
                    productProfits: {
                        totalProfit,
                        profitMargin: totalSalesAmount > 0 ? (totalProfit / totalSalesAmount) * 100 : 0,
                        products: productProfits
                    },
                    revenue: {
                        daily: totalIncome / (Math.max(1, Math.ceil((endTime - startTime) / (1000 * 60 * 60 * 24)))),
                        weekly: totalIncome,
                        monthly: totalIncome,
                        growth: 0
                    },
                    expenses: {
                        daily: totalExpenses / (Math.max(1, Math.ceil((endTime - startTime) / (1000 * 60 * 60 * 24)))),
                        weekly: totalExpenses,
                        monthly: totalExpenses,
                        categories: []
                    },
                    systemFlows: {
                        sales: stockSalesRes.data || [],
                        payments: (balanceTransactions || []).filter(t => t.type === 'payment').map(t => ({
                            ...t,
                            date: t.transaction_date || t.created_at || new Date().toISOString(),
                            customerName: (() => { const c = (customers || []).find(c => String(c.id) === String(t.customer_id)); return c ? `${c.first_name || ''} ${c.last_name || ''}`.trim() : (t.customers ? `${t.customers.first_name || ''} ${t.customers.last_name || ''}`.trim() : null) || t.customer_name || 'Bilinmeyen Müşteri'; })(),
                            phone: (() => { const c = (customers || []).find(c => String(c.id) === String(t.customer_id)); return c ? c.phone || '' : ''; })()
                        })),
                        transfers: [],
                        returns: []
                    },
                    expenseData: filteredExpenseRows
                }
            };
        } catch (error) {
            console.error('Get dashboard summary error:', error);
            throw error;
        }
    },

    saveFinancialSummary: async (date) => {
        try {
            const targetDate = date instanceof Date ? date : new Date(date);
            const dateStr = targetDate.toISOString().split('T')[0];
            const startDate = new Date(targetDate);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(targetDate);
            endDate.setHours(23, 59, 59, 999);

            const [
                { data: stockSalesData },
                { data: carSalesData },
                { data: serviceData },
                { data: balanceData },
                { data: expensesData },
                { data: manualRevenueData }
            ] = await Promise.all([
                supabase.from('sales').select('total_price').gte('sale_date', startDate.toISOString()).lte('sale_date', endDate.toISOString()),
                supabase.from('car_sales').select('total_price').gte('sale_date', startDate.toISOString()).lte('sale_date', endDate.toISOString()),
                supabase.from('service_transactions').select('type, amount').gte('date', dateStr).lte('date', dateStr),
                supabase.from('balance_transactions').select('type, amount').gte('transaction_date', startDate.toISOString()).lte('transaction_date', endDate.toISOString()),
                supabase.from('daily_expenses').select('amount').gte('date', dateStr).lte('date', dateStr),
                supabase.from('daily_revenue_manual').select('amount').gte('date', dateStr).lte('date', dateStr)
            ]);

            const stockSalesIncome = (stockSalesData || []).reduce((sum, sale) => sum + parseFloat(sale.total_price || 0), 0);
            const carSalesIncome = (carSalesData || []).reduce((sum, sale) => sum + parseFloat(sale.total_price || 0), 0);
            const serviceIncome = (serviceData || []).filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
            const customerPaymentsIncome = (balanceData || []).filter(t => t.type === 'payment' || parseFloat(t.amount || 0) > 0).reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
            const manualCashIncome = (manualRevenueData || []).reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);

            const totalIncome = stockSalesIncome + carSalesIncome + serviceIncome + customerPaymentsIncome + manualCashIncome;
            const serviceExpense = (serviceData || []).filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
            const totalExpense = serviceExpense + (expensesData || []).reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
            const netAmount = totalIncome - totalExpense;

            const { data, error } = await supabase
                .from('daily_financial_summary')
                .upsert({
                    date: dateStr,
                    total_income: totalIncome,
                    total_expense: totalExpense,
                    net_amount: netAmount,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'date' })
                .select().single();

            if (error) throw error;
            return { data, success: true };
        } catch (error) {
            console.error('Save financial summary error:', error);
            return { success: false, error };
        }
    },

    getTodayFinancialSummary: async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const { data, error } = await supabase.from('daily_financial_summary').select('*').eq('date', today).single();
            if (error && error.code !== 'PGRST116') throw error;
            return { data: data || { date: today, total_income: 0, total_expense: 0, net_amount: 0 } };
        } catch (error) {
            console.error('Get today financial summary error:', error);
            throw error;
        }
    },

    getFinancialSummaryByPeriod: async (period) => {
        try {
            const { data, error } = await supabase.from('daily_financial_summary').select('*').order('date', { ascending: false });
            if (error) throw error;

            return {
                data: {
                    totalIncome: data.reduce((sum, d) => sum + (d.total_income || 0), 0),
                    totalExpense: data.reduce((sum, d) => sum + (d.total_expense || 0), 0),
                    netAmount: data.reduce((sum, d) => sum + (d.net_amount || 0), 0),
                    dailyData: data.map(d => ({
                        date: d.date,
                        total_income: d.total_income,
                        total_expense: d.total_expense,
                        net_amount: d.net_amount
                    }))
                }
            };
        } catch (error) {
            console.error('Get financial summary error:', error);
            throw error;
        }
    },

    getFinancialDataByPeriod: async (period) => {
        return dashboardService.getFinancialSummaryByPeriod(period);
    },

    getSoldProductsQuantity: async (params = {}) => {
        try {
            const { data, error } = await supabase.from('sales').select('quantity, products(name, brand)');
            if (error) throw error;
            return { data: data || [] };
        } catch (error) {
            console.error('Get sold products quantity error:', error);
            throw error;
        }
    },

    getCarSoldProductsQuantity: async (params = {}) => {
        try {
            const { data, error } = await supabase.from('car_sales').select('quantity, products(name, brand)');
            if (error) throw error;
            return { data: data || [] };
        } catch (error) {
            console.error('Get car sold products quantity error:', error);
            throw error;
        }
    },

    getDashboardSettings: async () => {
        try {
            const { data, error } = await supabase.from('settings').select('*').eq('key', 'dashboard_settings').single();
            if (error && error.code !== 'PGRST116') throw error;
            return { data: data?.value || {} };
        } catch (error) {
            console.error('Get dashboard settings error:', error);
            throw error;
        }
    },

    updateDashboardSettings: async (settings) => {
        try {
            const { data, error } = await supabase.from('settings').upsert({ key: 'dashboard_settings', value: settings }, { onConflict: 'key' }).select().single();
            if (error) throw error;
            return { data: data.value, success: true };
        } catch (error) {
            console.error('Update dashboard settings error:', error);
            throw error;
        }
    }
};

export default dashboardService;
