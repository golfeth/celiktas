import { supabase } from '../config/supabase';

export const employeeService = {
    // Get all active employees
    getEmployees: async (params = {}) => {
        try {
            let query = supabase.from('employees').select('*').eq('is_active', true);
            if (params.search) {
                query = query.or(`first_name.ilike.%${params.search}%, last_name.ilike.%${params.search}%`);
            }
            query = query.order('created_at', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;
            return { success: true, employees: data || [] };
        } catch (error) {
            console.error('Get employees error:', error);
            return { success: false, error: error.message };
        }
    },

    // Get single employee
    getEmployee: async (id) => {
        try {
            const { data, error } = await supabase.from('employees').select('*').eq('id', id).single();
            if (error) throw error;
            return { success: true, employee: data };
        } catch (error) {
            console.error('Get employee error:', error);
            return { success: false, error: error.message };
        }
    },

    // Create a new employee
    createEmployee: async (employeeData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase
                .from('employees')
                .insert([{
                    ...employeeData,
                    created_by: user?.id
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, message: 'Çalışan başarıyla eklendi', employee: data };
        } catch (error) {
            console.error('Create employee error:', error);
            return { success: false, error: error.message };
        }
    },

    // Update an employee
    updateEmployee: async (id, employeeData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data, error } = await supabase
                .from('employees')
                .update({
                    ...employeeData,
                    updated_by: user?.id
                })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return { success: true, message: 'Çalışan başarıyla güncellendi', employee: data };
        } catch (error) {
            console.error('Update employee error:', error);
            return { success: false, error: error.message };
        }
    },

    // Delete an employee (soft delete)
    deleteEmployee: async (id) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { error } = await supabase
                .from('employees')
                .update({ is_active: false, updated_by: user?.id })
                .eq('id', id);

            if (error) throw error;
            return { success: true, message: 'Çalışan başarıyla silindi' };
        } catch (error) {
            console.error('Delete employee error:', error);
            return { success: false, error: error.message };
        }
    }
};

export default employeeService;
