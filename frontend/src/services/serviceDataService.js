import { supabase } from '../config/supabase';
import { dashboardService } from './dashboardService';

export const serviceDataService = {
    // Fetches service data (income and expenses) for a given date range
    getServiceData: async (params) => {
        try {
            const startDateStr = params.startDate.toISOString().split('T')[0];
            const endDateStr = params.endDate.toISOString().split('T')[0];

            const { data, error } = await supabase
                .from('service_transactions')
                .select('*')
                .gte('date', startDateStr)
                .lte('date', endDateStr)
                .order('date', { ascending: false });

            if (error) throw error;

            const income = (data || []).filter(t => t.type === 'income').map(item => ({
                id: item.id,
                name: item.name || '',
                amount: parseFloat(item.amount || 0),
                description: item.description,
                date: item.date
            }));

            const expenses = (data || []).filter(t => t.type === 'expense').map(item => ({
                id: item.id,
                name: item.name || '',
                amount: parseFloat(item.amount || 0),
                description: item.description,
                date: item.date
            }));

            return {
                success: true,
                data: { income, expenses }
            };
        } catch (error) {
            console.error('Get service data error:', error);
            return {
                success: false,
                error: error.message,
                data: { income: [], expenses: [] }
            };
        }
    },

    saveServiceData: async (payload) => {
        try {
            const { income, expenses, removed, date } = payload;
            const { data: { user } } = await supabase.auth.getUser();

            const operations = [];

            // Delete removed items
            if (removed && removed.length > 0) {
                operations.push(supabase.from('service_transactions').delete().in('id', removed));
            }

            // Upsert income
            if (income && income.length > 0) {
                const incomeData = income.map(item => ({
                    id: typeof item.id === 'string' && item.id.startsWith('new-') ? undefined : item.id,
                    date,
                    type: 'income',
                    name: item.name,
                    amount: item.amount,
                    created_by: user?.id
                }));
                operations.push(supabase.from('service_transactions').upsert(incomeData));
            }

            // Upsert expenses
            if (expenses && expenses.length > 0) {
                const expensesData = expenses.map(item => ({
                    id: typeof item.id === 'string' && item.id.startsWith('new-') ? undefined : item.id,
                    date,
                    type: 'expense',
                    name: item.name,
                    amount: item.amount,
                    created_by: user?.id
                }));
                operations.push(supabase.from('service_transactions').upsert(expensesData));
            }

            await Promise.all(operations);
            await dashboardService.saveFinancialSummary(date);

            return { success: true };
        } catch (error) {
            console.error('Save service data error:', error);
            return { success: false, error: error.message };
        }
    },

    deleteServiceTransaction: async (id) => {
        try {
            const { data: transaction, error: fetchError } = await supabase.from('service_transactions').select('date').eq('id', id).single();
            if (fetchError) throw fetchError;

            const { error: deleteError } = await supabase.from('service_transactions').delete().eq('id', id);
            if (deleteError) throw deleteError;

            await dashboardService.saveFinancialSummary(transaction.date);
            return { success: true };
        } catch (error) {
            console.error('Delete service transaction error:', error);
            throw error;
        }
    },

    // Add a single service transaction
    addServiceTransaction: async (transactionData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase
                .from('service_transactions')
                .insert([{
                    date: transactionData.date,
                    type: transactionData.type,
                    name: transactionData.name,
                    amount: transactionData.amount,
                    description: transactionData.description,
                    created_by: user?.id
                }])
                .select()
                .single();

            if (error) throw error;
            await dashboardService.saveFinancialSummary(transactionData.date);
            return { data };
        } catch (error) {
            console.error('Add service transaction error:', error);
            throw error;
        }
    }
};

export default serviceDataService;
