import { supabase } from '../config/supabase';
import { dashboardService } from './dashboardService';

export const saleService = {
    createSale: async (saleData, userId) => {
        try {
            const { data, error } = await supabase
                .from('sales')
                .insert([{
                    product_id: saleData.productId,
                    quantity: saleData.quantity,
                    unit_price: saleData.unitPrice,
                    total_price: saleData.totalPrice,
                    user_id: userId,
                    sale_date: new Date().toISOString(),
                    notes: saleData.notes || null
                }])
                .select()
                .single();

            if (error) throw error;

            const { error: stockError } = await supabase
                .from('products')
                .update({ stock: saleData.newStock })
                .eq('id', saleData.productId);

            if (stockError) throw stockError;

            const saleDate = new Date(data.sale_date);
            dashboardService.saveFinancialSummary(saleDate).catch(() => { });

            return { data };
        } catch (error) {
            console.error('Create sale error:', error);
            throw error;
        }
    },

    getSalesHistory: async (params = {}) => {
        try {
            let query = supabase
                .from('sales')
                .select('*, products(id, name, product_code, brand)', { count: 'exact' })
                .order('sale_date', { ascending: false });

            if (params.startDate) query = query.gte('sale_date', params.startDate);
            if (params.endDate) query = query.lte('sale_date', params.endDate);
            if (params.productId) query = query.eq('product_id', params.productId);
            if (params.customerId) query = query.eq('customer_id', params.customerId);

            if (params.page && params.limit) {
                const from = (params.page - 1) * params.limit;
                const to = from + params.limit - 1;
                query = query.range(from, to);
            }

            const { data, error, count } = await query;
            if (error) throw error;

            return {
                data: {
                    sales: data || [],
                    pagination: {
                        total: count || 0,
                        page: params.page || 1,
                        limit: params.limit || 10,
                        totalPages: Math.ceil((count || 0) / (params.limit || 10))
                    }
                }
            };
        } catch (error) {
            console.error('Get sales history error:', error);
            throw error;
        }
    },

    deleteSale: async (saleId, quantity, productId) => {
        try {
            const [{ data: product }, { data: sale }] = await Promise.all([
                supabase.from('products').select('stock').eq('id', productId).single(),
                supabase.from('sales').select('sale_date').eq('id', saleId).single()
            ]);

            const { error: deleteError } = await supabase.from('sales').delete().eq('id', saleId);
            if (deleteError) throw deleteError;

            const newStock = (product.stock || 0) + quantity;
            await supabase.from('products').update({ stock: newStock }).eq('id', productId);

            const saleDate = new Date(sale.sale_date);
            dashboardService.saveFinancialSummary(saleDate).catch(() => { });

            return { data: { success: true } };
        } catch (error) {
            console.error('Delete sale error:', error);
            throw error;
        }
    },

    updateSale: async (saleId, saleData) => {
        try {
            const { data, error } = await supabase
                .from('sales')
                .update({
                    quantity: saleData.quantity,
                    unit_price: saleData.unitPrice,
                    total_price: saleData.totalPrice,
                    notes: saleData.notes
                })
                .eq('id', saleId)
                .select()
                .single();

            if (error) throw error;
            return { data };
        } catch (error) {
            console.error('Update sale error:', error);
            throw error;
        }
    },

    getSalesStats: async (params = {}) => {
        try {
            let query = supabase.from('sales').select('total_price, quantity');

            if (params.startDate) query = query.gte('sale_date', params.startDate instanceof Date ? params.startDate.toISOString() : params.startDate);
            if (params.endDate) query = query.lte('sale_date', params.endDate instanceof Date ? params.endDate.toISOString() : params.endDate);

            const { data, error } = await query;
            if (error) throw error;

            const totalSales = (data || []).reduce((sum, s) => sum + parseFloat(s.total_price || 0), 0);
            const periodQuantity = (data || []).reduce((sum, s) => sum + parseInt(s.quantity || 0, 10), 0);

            return {
                data: {
                    periodSales: totalSales,
                    periodQuantity: periodQuantity,
                    totalSales: totalSales,
                    growthRate: 0
                }
            };
        } catch (error) {
            console.error('Get sales stats error:', error);
            throw error;
        }
    },

    getDailySales: (params) => saleService.getSalesHistory(params),
    getWeeklySales: (params) => saleService.getSalesHistory(params),
    getMonthlySales: (params) => saleService.getSalesHistory(params)
};

export default saleService;
