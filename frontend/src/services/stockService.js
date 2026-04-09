import { supabase } from '../config/supabase';

export const stockService = {
    // Create a stock movement record
    create: async (movementData) => {
        try {
            const movementRecord = {
                product_id: movementData.productId,
                movement_type: movementData.movementType,
                quantity: Math.abs(movementData.quantity || 0),
                previous_stock: movementData.previousStock || 0,
                new_stock: movementData.newStock || 0,
                reference_type: movementData.referenceType || 'manual_adjustment',
                reference_id: movementData.referenceId || null,
                notes: movementData.notes || `Stok Hareketi - ${Math.abs(movementData.quantity || 0)} adet`,
                created_by: movementData.createdBy || null
            };

            const { data, error } = await supabase
                .from('stock_movements')
                .insert([movementRecord])
                .select()
                .single();

            if (error) {
                console.error('Supabase error creating stock movement:', error);
                throw error;
            }

            return { data };
        } catch (error) {
            console.error('Create stock movement error:', error);
            console.error('Movement data that failed:', movementData);
            throw error;
        }
    },

    // Get stock movements for a product
    getByProduct: async (productId, params = {}) => {
        try {
            let query = supabase
                .from('stock_movements')
                .select('*')
                .eq('product_id', productId)
                .neq('reference_type', 'sale')
                .neq('reference_type', 'car_sale')
                .order('created_at', { ascending: false });

            if (params.limit) {
                query = query.limit(params.limit);
            }

            if (params.startDate) {
                query = query.gte('created_at', params.startDate);
            }

            if (params.endDate) {
                query = query.lte('created_at', params.endDate);
            }

            const { data, error } = await query;

            if (error) throw error;
            return { data };
        } catch (error) {
            console.error('Get stock movements error:', error);
            throw error;
        }
    },

    // Get all stock movements with filters
    getAll: async (params = {}) => {
        try {
            let query = supabase
                .from('stock_movements')
                .select(`
          *,
          products(
            id,
            name,
            brand,
            product_code
          )
        `)
                .neq('reference_type', 'sale')
                .neq('reference_type', 'car_sale')
                .order('created_at', { ascending: false });

            if (params.movementType) {
                query = query.eq('movement_type', params.movementType);
            }

            if (params.referenceType) {
                query = query.eq('reference_type', params.referenceType);
            }

            if (params.startDate) {
                query = query.gte('created_at', params.startDate);
            }

            if (params.endDate) {
                query = query.lte('created_at', params.endDate);
            }

            if (params.limit) {
                query = query.limit(params.limit);
            }

            const { data, error } = await query;

            if (error) throw error;
            return { data };
        } catch (error) {
            console.error('Get all stock movements error:', error);
            throw error;
        }
    },

    // Delete a stock movement and reverse its effect on stock
    deleteStockMovement: async (movementId) => {
        try {
            const { data: movement, error: fetchError } = await supabase
                .from('stock_movements')
                .select('product_id, movement_type, quantity')
                .eq('id', movementId)
                .single();

            if (fetchError) throw fetchError;

            const { data: product, error: productError } = await supabase
                .from('products')
                .select('stock')
                .eq('id', movement.product_id)
                .single();

            if (productError) throw productError;

            const isInflow = movement.movement_type === 'in' || movement.movement_type === 'transfer_in';
            const stockDelta = isInflow ? -movement.quantity : movement.quantity;
            const newStock = Math.max(0, product.stock + stockDelta);

            const { error: stockError } = await supabase
                .from('products')
                .update({ stock: newStock })
                .eq('id', movement.product_id);

            if (stockError) throw stockError;

            const { error: deleteError } = await supabase
                .from('stock_movements')
                .delete()
                .eq('id', movementId);

            if (deleteError) throw deleteError;

            return { data: { success: true, productId: movement.product_id, stockChange: stockDelta } };
        } catch (error) {
            console.error('Delete stock movement error:', error);
            throw error;
        }
    }
};

export default stockService;
