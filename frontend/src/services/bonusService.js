import { supabase } from '../config/supabase';

export const bonusService = {
    // Get bonuses with filters
    getBonuses: async (params = {}) => {
        try {
            let query = supabase
                .from('employee_bonuses')
                .select(`
                    id,
                    employee_id,
                    amount,
                    bonus_date,
                    employees: employee_id(
                        id,
                        first_name,
                        last_name
                    )
                `);

            if (params.employeeId) query = query.eq('employee_id', params.employeeId);
            if (params.startDate && params.endDate) {
                query = query.gte('bonus_date', params.startDate).lte('bonus_date', params.endDate);
            } else if (params.date) {
                query = query.eq('bonus_date', params.date);
            }

            query = query.order('bonus_date', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;
            return { success: true, bonuses: data || [] };
        } catch (error) {
            console.error('Get bonuses error:', error);
            return { success: false, error: error.message };
        }
    },

    // Get single bonus
    getBonus: async (id) => {
        try {
            const { data, error } = await supabase
                .from('employee_bonuses')
                .select(`
                    id,
                    employee_id,
                    amount,
                    bonus_date,
                    employees: employee_id(
                        id,
                        first_name,
                        last_name
                    )
                `)
                .eq('id', id)
                .single();

            if (error) throw error;
            return { success: true, bonus: data };
        } catch (error) {
            console.error('Get bonus error:', error);
            return { success: false, error: error.message };
        }
    },

    // Create a new bonus
    createBonus: async (bonusData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase
                .from('employee_bonuses')
                .insert([{
                    ...bonusData,
                    created_by: user?.id
                }])
                .select(`
                    id,
                    employee_id,
                    amount,
                    bonus_date,
                    employees: employee_id(
                        id,
                        first_name,
                        last_name
                    )
                `)
                .single();

            if (error) throw error;
            return { success: true, message: 'Prim başarıyla eklendi', bonus: data };
        } catch (error) {
            console.error('Create bonus error:', error);
            return { success: false, error: error.message };
        }
    },

    // Update a bonus
    updateBonus: async (id, bonusData) => {
        try {
            const { data, error } = await supabase
                .from('employee_bonuses')
                .update(bonusData)
                .eq('id', id)
                .select(`
                    id,
                    employee_id,
                    amount,
                    bonus_date,
                    employees: employee_id(
                        id,
                        first_name,
                        last_name
                    )
                `)
                .single();

            if (error) throw error;
            return { success: true, message: 'Prim başarıyla güncellendi', bonus: data };
        } catch (error) {
            console.error('Update bonus error:', error);
            return { success: false, error: error.message };
        }
    },

    // Delete a bonus
    deleteBonus: async (id) => {
        try {
            const { error } = await supabase.from('employee_bonuses').delete().eq('id', id);
            if (error) throw error;
            return { success: true, message: 'Prim başarıyla silindi' };
        } catch (error) {
            console.error('Delete bonus error:', error);
            return { success: false, error: error.message };
        }
    },

    // Get bonus statistics for a date range
    getBonusStats: async (startDate, endDate) => {
        try {
            const { data, error } = await supabase
                .from('employee_bonuses')
                .select('amount, employee_id')
                .gte('bonus_date', startDate)
                .lte('bonus_date', endDate);

            if (error) throw error;

            const totalAmount = data.reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0);
            const bonusCount = data.length;
            const uniqueEmployees = new Set(data.map(b => b.employee_id)).size;

            return {
                success: true,
                data: {
                    totalAmount,
                    bonusCount,
                    uniqueEmployees,
                    bonuses: data
                }
            };
        } catch (error) {
            console.error('Get bonus stats error:', error);
            return { success: false, error: error.message };
        }
    }
};

export default bonusService;
