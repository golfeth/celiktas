import { supabase } from '../config/supabase';

export const carService = {
    // Get all cars with product details
    getAll: async (params = {}) => {
        try {
            let query = supabase
                .from('cars')
                .select(`
                    *,
                    products(
                        id,
                        name,
                        brand,
                        product_code
                    )
                `)
                .order('created_at', { ascending: false });

            if (params.search) {
                query = query.or(`plate.ilike.%${params.search}%, products.name.ilike.%${params.search}%, products.brand.ilike.%${params.search}%`);
            }

            if (params.limit) query = query.limit(params.limit);
            if (params.offset) query = query.range(params.offset, params.offset + (params.limit || 10) - 1);

            const { data, error } = await query;
            if (error) throw error;

            return {
                data: {
                    cars: (data || []).map(car => ({
                        id: car.id,
                        plate: car.plate,
                        productId: car.product_id,
                        productName: car.products?.name || 'Ürün atanmamış',
                        productBrand: car.products?.brand || '',
                        productCode: car.products?.product_code || '',
                        createdAt: car.created_at,
                        createdBy: car.created_by
                    }))
                }
            };
        } catch (error) {
            console.error('Get cars error:', error);
            throw error;
        }
    },

    // Create a new car
    create: async (carData) => {
        try {
            const insertData = {
                plate: carData.plate.toUpperCase(),
                created_by: carData.createdBy
            };

            if (carData.productId) insertData.product_id = carData.productId;

            const { data, error } = await supabase
                .from('cars')
                .insert([insertData])
                .select(`
                    *,
                    products(id, name, brand, product_code)
                `)
                .single();

            if (error) throw error;

            return {
                data: {
                    car: {
                        id: data.id,
                        plate: data.plate,
                        productId: data.product_id,
                        productName: data.products?.name || 'Ürün atanmamış',
                        productBrand: data.products?.brand || '',
                        productCode: data.products?.product_code || '',
                        createdAt: data.created_at,
                        createdBy: data.created_by
                    }
                }
            };
        } catch (error) {
            console.error('Create car error:', error);
            throw error;
        }
    },

    // Update a car
    update: async (carId, carData) => {
        try {
            const { data, error } = await supabase
                .from('cars')
                .update({
                    plate: carData.plate?.toUpperCase(),
                    updated_by: carData.updatedBy
                })
                .eq('id', carId)
                .select(`
                    *,
                    products(id, name, brand, product_code)
                `)
                .single();

            if (error) throw error;

            return {
                data: {
                    car: {
                        id: data.id,
                        plate: data.plate,
                        productId: data.product_id,
                        productName: data.products?.name || 'Ürün atanmamış',
                        productBrand: data.products?.brand || '',
                        productCode: data.products?.product_code || '',
                        createdAt: data.created_at,
                        createdBy: data.created_by
                    }
                }
            };
        } catch (error) {
            console.error('Update car error:', error);
            throw error;
        }
    },

    // Delete a car
    delete: async (carId) => {
        try {
            const { error } = await supabase.from('cars').delete().eq('id', carId);
            if (error) throw error;
            return { data: { success: true } };
        } catch (error) {
            console.error('Delete car error:', error);
            throw error;
        }
    }
};

export default carService;
