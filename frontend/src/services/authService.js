import { supabase } from '../config/supabase';

export const authService = {
    login: async (credentials) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password
        });

        if (error) throw error;
        return { data: { user: data.user, token: data.session.access_token } };
    },

    getMe: async () => {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        return { data: { user } };
    },

    logout: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        return { data: { message: 'Logout successful' } };
    },

    signup: async (credentials) => {
        const { data, error } = await supabase.auth.signUp({
            email: credentials.email,
            password: credentials.password,
            options: {
                data: credentials.metadata || {}
            }
        });

        if (error) throw error;
        return { data };
    }
};

export default authService;
