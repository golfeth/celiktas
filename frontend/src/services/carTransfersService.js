import { supabase } from '../config/supabase';

export const carTransfersService = {
    // Get transfers for a specific car
    getByCarId: async (carId, params = {}) => {
        try {
            let query = supabase
                .from('car_transfers')
                .select(`
                    *,
                    products(
                        id,
                        name,
                        brand,
                        product_code
                    )
                `)
                .eq('car_id', carId)
                .order('transfer_date', { ascending: false });

            if (params.search) {
                query = query.or(`products.name.ilike.%${params.search}%, products.brand.ilike.%${params.search}%`);
            }

            if (params.startDate) {
                query = query.gte('transfer_date', params.startDate);
            }
            if (params.endDate) {
                query = query.lte('transfer_date', params.endDate);
            }

            const { data, error } = await query;
            if (error) throw error;

            return {
                data: {
                    transfers: (data || []).map(transfer => ({
                        id: transfer.id,
                        carId: transfer.car_id,
                        productId: transfer.product_id,
                        productName: transfer.products.name,
                        productBrand: transfer.products.brand,
                        productModel: transfer.products.model,
                        productCode: transfer.products.product_code,
                        quantity: transfer.quantity,
                        transferDate: transfer.transfer_date,
                        notes: transfer.notes,
                        createdAt: transfer.created_at,
                        createdBy: transfer.created_by
                    }))
                }
            };
        } catch (error) {
            console.error('Get car transfers error:', error);
            throw error;
        }
    },

    // Get all transfers (for global transaction tracking)
    getAll: async (params = {}) => {
        try {
            let query = supabase
                .from('car_transfers')
                .select(`
                    *,
                    cars(id, plate),
                    products(
                        id,
                        name,
                        brand,
                        product_code
                    )
                `)
                .order('created_at', { ascending: false });

            // Apply date filters
            if (params.startDate) query = query.gte('created_at', params.startDate);
            if (params.endDate) query = query.lte('created_at', params.endDate);

            // Pagination
            if (params.limit) query = query.limit(params.limit);

            const { data, error } = await query;
            if (error) throw error;

            return {
                data: {
                    transfers: (data || []).map(transfer => ({
                        id: transfer.id,
                        carPlate: transfer.cars?.plate || 'Bilinmeyen',
                        productId: transfer.product_id,
                        productName: transfer.products?.name || 'Bilinmeyen',
                        productBrand: transfer.products?.brand || '',
                        productCode: transfer.products?.product_code || '',
                        quantity: transfer.quantity,
                        transferDate: transfer.transfer_date,
                        notes: transfer.notes,
                        createdAt: transfer.created_at,
                        createdBy: transfer.created_by
                    }))
                }
            };
        } catch (error) {
            console.error('Get all car transfers error:', error);
            throw error;
        }
    },

    // Create a new transfer
    create: async (transferData) => {
        try {
            const { data, error } = await supabase
                .from('car_transfers')
                .insert([{
                    car_id: transferData.carId,
                    product_id: transferData.productId,
                    quantity: transferData.quantity,
                    notes: transferData.notes,
                    transfer_date: new Date().toISOString(),
                    created_by: transferData.createdBy
                }])
                .select(`
                    *,
                    products(
                        id,
                        name,
                        brand,
                        product_code
                    )
                `)
                .single();

            if (error) throw error;

            return {
                data: {
                    transfer: {
                        id: data.id,
                        carId: data.car_id,
                        productId: data.product_id,
                        productName: data.products.name,
                        productBrand: data.products.brand,
                        productModel: data.products.model,
                        productCode: data.products.product_code,
                        quantity: data.quantity,
                        transferDate: data.transfer_date,
                        notes: data.notes,
                        createdAt: data.created_at,
                        createdBy: data.created_by
                    }
                }
            };
        } catch (error) {
            console.error('Create car transfer error:', error);
            throw error;
        }
    },

    // Delete a transfer
    delete: async (transferId) => {
        try {
            const { error } = await supabase
                .from('car_transfers')
                .delete()
                .eq('id', transferId);

            if (error) throw error;
            return { data: { success: true } };
        } catch (error) {
            console.error('Delete car transfer error:', error);
            throw error;
        }
    },

    // Get aggregated stock of a product across cars
    getProductStocks: async (productId) => {
        try {
            if (!productId) throw new Error('Product ID is required');

            const [transfersRes, salesRes] = await Promise.all([
                supabase
                    .from('car_transfers')
                    .select('car_id, quantity, cars(id, plate)')
                    .eq('product_id', productId),
                supabase
                    .from('car_sales')
                    .select('car_id, quantity')
                    .eq('product_id', productId)
            ]);

            if (transfersRes.error) throw transfersRes.error;
            if (salesRes.error) throw salesRes.error;

            const carMap = new Map();

            (transfersRes.data || []).forEach(row => {
                const carId = row.car_id;
                if (!carMap.has(carId)) {
                    carMap.set(carId, { carId, plate: row.cars?.plate || 'Bilinmeyen', quantity: 0 });
                }
                carMap.get(carId).quantity += parseFloat(row.quantity) || 0;
            });

            (salesRes.data || []).forEach(row => {
                const carId = row.car_id;
                if (!carMap.has(carId)) {
                    carMap.set(carId, { carId, plate: 'Bilinmeyen', quantity: 0 });
                }
                carMap.get(carId).quantity -= parseFloat(row.quantity) || 0;
            });

            const stocks = Array.from(carMap.values())
                .filter(entry => entry.quantity > 0)
                .map(entry => ({
                    ...entry,
                    carId: String(entry.carId),
                    quantity: Math.max(0, entry.quantity)
                }));

            const total = stocks.reduce((sum, entry) => sum + entry.quantity, 0);
            return { data: { stocks, total } };
        } catch (error) {
            console.error('Get product stocks in cars error:', error);
            throw error;
        }
    },

    // Transfer product quantity from a car back to main stock
    returnToStock: async ({ carId, productId, quantity, notes = '', createdBy = null }) => {
        try {
            const amount = parseInt(quantity, 10);
            if (!carId || !productId || !Number.isFinite(amount) || amount <= 0) {
                throw new Error('Geçerli transfer bilgileri gerekli');
            }

            // In our system, return is just a negative quantity transfer
            const { data, error } = await supabase
                .from('car_transfers')
                .insert([{
                    car_id: carId,
                    product_id: productId,
                    quantity: -amount,
                    notes: notes || 'Stok İadesi',
                    transfer_date: new Date().toISOString(),
                    created_by: createdBy
                }])
                .select()
                .single();

            if (error) throw error;

            // Also update main warehouse stock
            const { data: product, error: pError } = await supabase.from('products').select('stock').eq('id', productId).single();
            if (pError) throw pError;

            await supabase.from('products').update({ stock: (product.stock || 0) + amount }).eq('id', productId);

            // Create a movement record in main warehouse
            await supabase.from('stock_movements').insert([{
                product_id: productId,
                movement_type: 'in',
                quantity: amount,
                previous_stock: product.stock || 0,
                new_stock: (product.stock || 0) + amount,
                reference_type: 'car_transfer_return',
                reference_id: data.id,
                notes: `Araçtan iade: ${amount} adet`,
                created_by: createdBy
            }]);

            return { data: { success: true, transfer: data } };
        } catch (error) {
            console.error('Return to stock error:', error);
            throw error;
        }
    }
};

export default carTransfersService;
