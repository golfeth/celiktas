import { supabase } from '../config/supabase';
import { dashboardService } from './dashboardService';

export const cashService = {
    // Manual Revenue (daily_revenue_manual)
    getManualRevenue: async (params = {}) => {
        try {
            const { date, startDate, endDate, type = 'income' } = params;
            let query = supabase.from('daily_revenue_manual').select('*').eq('type', type).order('created_at', { ascending: false });

            if (date) query = query.eq('date', date);
            else if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);

            const { data, error } = await query;
            if (error) throw error;
            return { data: data || [] };
        } catch (error) {
            console.error('Get manual revenue error:', error);
            throw error;
        }
    },

    addManualRevenue: async (revenueData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase
                .from('daily_revenue_manual')
                .insert([{
                    date: revenueData.date,
                    type: revenueData.type || 'income',
                    description: revenueData.description,
                    amount: revenueData.amount,
                    notes: revenueData.notes,
                    created_by: user?.id
                }])
                .select('*')
                .single();

            if (error) throw error;
            await dashboardService.saveFinancialSummary(revenueData.date);
            return { data };
        } catch (error) {
            console.error('Add manual revenue error:', error);
            throw error;
        }
    },

    updateManualRevenue: async (id, revenueData) => {
        try {
            const { data, error } = await supabase
                .from('daily_revenue_manual')
                .update({
                    date: revenueData.date,
                    type: revenueData.type || 'income',
                    description: revenueData.description,
                    amount: revenueData.amount,
                    notes: revenueData.notes
                })
                .eq('id', id)
                .select('*')
                .single();

            if (error) throw error;
            await dashboardService.saveFinancialSummary(revenueData.date);
            return { data };
        } catch (error) {
            console.error('Update manual revenue error:', error);
            throw error;
        }
    },

    deleteManualRevenue: async (id) => {
        try {
            const { data: revenue, error: fetchError } = await supabase.from('daily_revenue_manual').select('date').eq('id', id).single();
            if (fetchError) throw fetchError;

            const { error: deleteError } = await supabase.from('daily_revenue_manual').delete().eq('id', id);
            if (deleteError) throw deleteError;

            await dashboardService.saveFinancialSummary(revenue.date);
            return { success: true };
        } catch (error) {
            console.error('Delete manual revenue error:', error);
            throw error;
        }
    },

    deleteManualRevenueBatch: async (ids, date) => {
        try {
            const { error } = await supabase.from('daily_revenue_manual').delete().in('id', ids);
            if (error) throw error;
            if (date) await dashboardService.saveFinancialSummary(date);
            return { success: true };
        } catch (error) {
            console.error('Delete manual revenue batch error:', error);
            throw error;
        }
    },

    // Expenses (daily_expenses)
    getExpenses: async (params = {}) => {
        try {
            const { date, startDate, endDate } = params;
            let query = supabase.from('daily_expenses').select('*').order('created_at', { ascending: false });

            if (date) query = query.eq('date', date);
            else if (startDate && endDate) query = query.gte('date', startDate).lte('date', endDate);

            const { data, error } = await query;
            if (error) throw error;
            return { data: data || [] };
        } catch (error) {
            console.error('Get expenses error:', error);
            throw error;
        }
    },

    addExpense: async (expenseData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase
                .from('daily_expenses')
                .insert([{
                    date: expenseData.date,
                    amount: expenseData.amount,
                    description: expenseData.description,
                    created_by: user?.id
                }])
                .select('*')
                .single();

            if (error) throw error;
            await dashboardService.saveFinancialSummary(expenseData.date);
            return { data };
        } catch (error) {
            console.error('Add expense error:', error);
            throw error;
        }
    },

    updateExpense: async (id, expenseData) => {
        try {
            const { data, error } = await supabase
                .from('daily_expenses')
                .update({
                    date: expenseData.date,
                    amount: expenseData.amount,
                    description: expenseData.description
                })
                .eq('id', id)
                .select('*')
                .single();

            if (error) throw error;
            await dashboardService.saveFinancialSummary(expenseData.date);
            return { data };
        } catch (error) {
            console.error('Update expense error:', error);
            throw error;
        }
    },

    deleteExpense: async (id) => {
        try {
            const { data: expense, error: fetchError } = await supabase.from('daily_expenses').select('date').eq('id', id).single();
            if (fetchError) throw fetchError;

            const { error: deleteError } = await supabase.from('daily_expenses').delete().eq('id', id);
            if (deleteError) throw deleteError;

            await dashboardService.saveFinancialSummary(expense.date);
            return { success: true };
        } catch (error) {
            console.error('Delete expense error:', error);
            throw error;
        }
    },

    deleteExpenseBatch: async (ids, date) => {
        try {
            const { error } = await supabase.from('daily_expenses').delete().in('id', ids);
            if (error) throw error;
            if (date) await dashboardService.saveFinancialSummary(date);
            return { success: true };
        } catch (error) {
            console.error('Delete expense batch error:', error);
            throw error;
        }
    }
};

export default cashService;
