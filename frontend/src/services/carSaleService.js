import { supabase } from '../config/supabase';
import { dashboardService } from './dashboardService';

export const carSaleService = {
    getByProduct: async (productId, params = {}) => {
        try {
            let query = supabase
                .from('car_sales')
                .select(`
          *,
          cars(id, plate)
        `)
                .eq('product_id', productId)
                .order('sale_date', { ascending: false });

            if (params.limit) query = query.limit(params.limit);

            const { data, error } = await query;
            if (error) throw error;
            return { data: data || [] };
        } catch (error) {
            console.error('Get car sales by product error:', error);
            throw error;
        }
    },

    deleteCarSale: async (id) => {
        try {
            const { data: carSale, error: fetchError } = await supabase.from('car_sales').select('sale_date').eq('id', id).single();
            if (fetchError) throw fetchError;

            const { error: deleteError } = await supabase.from('car_sales').delete().eq('id', id);
            if (deleteError) throw deleteError;

            try {
                const saleDate = new Date(carSale.sale_date);
                await dashboardService.saveFinancialSummary(saleDate);
            } catch (e) { }

            return { data: { success: true } };
        } catch (error) {
            console.error('Delete car sale error:', error);
            throw error;
        }
    },

    getByCarId: async (carId, params = {}) => {
        try {
            let query = supabase.from('car_sales').select(`*, products(id, name, brand, product_code)`).eq('car_id', carId).order('sale_date', { ascending: false });
            if (params.startDate) query = query.gte('sale_date', params.startDate);
            if (params.endDate) query = query.lte('sale_date', params.endDate);

            const { data, error } = await query;
            if (error) throw error;

            return {
                data: {
                    sales: (data || []).map(row => ({
                        id: row.id,
                        carId: row.car_id,
                        productId: row.product_id,
                        productName: row.products?.name,
                        productBrand: row.products?.brand,
                        productCode: row.products?.product_code,
                        quantity: row.quantity,
                        unitPrice: parseFloat(row.unit_price),
                        totalPrice: parseFloat(row.total_price),
                        saleDate: row.sale_date,
                        notes: row.notes,
                        createdAt: row.created_at,
                        createdBy: row.created_by
                    }))
                }
            };
        } catch (error) {
            console.error('Get car sales by car id error:', error);
            throw error;
        }
    }
};

export default carSaleService;
