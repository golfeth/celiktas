import { supabase } from '../config/supabase';
import { stockService } from './stockService';
import { saleService } from './saleService';
import { carSaleService } from './carSaleService';

export const productService = {
    getProducts: async (params = {}) => {
        let query = supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true);

        if (params.search) {
            query = query.or(`name.ilike.%${params.search}%, product_code.ilike.%${params.search}%`);
        }

        if (params.season) query = query.eq('season', params.season);
        if (params.lowStock) query = query.lte('stock', 5);
        if (params.limit) query = query.limit(params.limit);

        if (params.page && params.limit) {
            const offset = (params.page - 1) * params.limit;
            query = query.range(offset, offset + params.limit - 1);
        }

        if (params.sortField) {
            query = query.order(params.sortField, { ascending: params.sortDirection !== 'desc' });
        } else {
            query = query.order('created_at', { ascending: false });
        }

        const { data, error, count } = await query;
        if (error) throw error;

        return { data: { products: data || [], pagination: { totalProducts: count } } };
    },

    getProduct: async (id) => {
        const { data, error } = await supabase.from('products').select('*').eq('id', id).eq('is_active', true).single();
        if (error) throw error;
        return { data };
    },

    createProduct: async (productData, userId = null, userRole = null) => {
        const normalizeCode = (code) => {
            if (code === undefined || code === null) return null;
            const trimmed = String(code).trim();
            return trimmed.length === 0 ? null : trimmed;
        };

        let desiredCode = normalizeCode(productData.product_code || productData.productCode || productData.code);

        if (desiredCode) {
            let uniqueCode = desiredCode;
            let counter = 1;
            // eslint-disable-next-line no-constant-condition
            while (true) {
                const { data: existing, error: checkError } = await supabase
                    .from('products')
                    .select('id')
                    .eq('product_code', uniqueCode)
                    .limit(1);
                if (checkError) break;
                if (!existing || existing.length === 0) break;
                counter += 1;
                uniqueCode = `${desiredCode}-${counter}`;
            }
            desiredCode = uniqueCode;
        }

        const toDecimalOrNull = (value) => {
            if (value === undefined || value === null || String(value).trim() === '') return null;
            const normalized = String(value).replace(',', '.');
            const num = Number(normalized);
            return Number.isFinite(num) ? num : null;
        };

        const toIntegerOrZero = (value) => {
            if (value === undefined || value === null || String(value).trim() === '') return 0;
            const num = parseInt(String(value), 10);
            return Number.isFinite(num) ? num : 0;
        };

        const supabaseData = {
            name: productData.name,
            description: productData.description,
            product_code: desiredCode,
            brand: productData.brand,
            season: productData.season,
            size: productData.size,
            color: productData.color,
            supplier: productData.supplier,
            image_url: productData.image_url,
            is_active: productData.is_active !== false,
            cost: toDecimalOrNull(productData.cost),
            stock: toIntegerOrZero(productData.stock),
            min_stock: toIntegerOrZero(productData.min_stock),
            created_by: userId
        };

        if (userRole === 'warehouse') {
            supabaseData.price = 0;
        } else {
            supabaseData.price = toDecimalOrNull(productData.price) || 0;
        }

        const { data, error } = await supabase.from('products').insert([supabaseData]).select().single();
        if (error) throw error;

        const initialStock = toIntegerOrZero(productData.stock);
        if (initialStock > 0) {
            await stockService.create({
                productId: data.id,
                movementType: 'in',
                quantity: initialStock,
                previousStock: 0,
                newStock: initialStock,
                referenceType: 'initial_stock',
                notes: `İlk Stok Girişi - ${initialStock} adet`,
                createdBy: userId
            }).catch(console.error);
        }

        return { data };
    },

    updateProduct: async (id, productData, userId = null, userRole = null) => {
        const normalizeCode = (code) => {
            if (code === undefined || code === null) return null;
            const trimmed = String(code).trim();
            return trimmed.length === 0 ? null : trimmed;
        };

        let desiredCode = normalizeCode(productData.product_code || productData.productCode || productData.code);

        if (desiredCode) {
            let uniqueCode = desiredCode;
            let counter = 1;
            // eslint-disable-next-line no-constant-condition
            while (true) {
                const { data: existing, error: checkError } = await supabase
                    .from('products')
                    .select('id')
                    .eq('product_code', uniqueCode)
                    .neq('id', id)
                    .limit(1);
                if (checkError) break;
                if (!existing || existing.length === 0) break;
                counter += 1;
                uniqueCode = `${desiredCode}-${counter}`;
            }
            desiredCode = uniqueCode;
        }

        const toDecimalOrNull = (value) => {
            if (value === undefined || value === null || String(value).trim() === '') return null;
            const normalized = String(value).replace(',', '.');
            const num = Number(normalized);
            return Number.isFinite(num) ? num : null;
        };

        const toIntegerOrZero = (value) => {
            if (value === undefined || value === null || String(value).trim() === '') return 0;
            const num = parseInt(String(value), 10);
            return Number.isFinite(num) ? num : 0;
        };

        const supabaseData = {
            name: productData.name,
            description: productData.description,
            product_code: desiredCode,
            brand: productData.brand,
            season: productData.season,
            size: productData.size,
            color: productData.color,
            supplier: productData.supplier,
            image_url: productData.image_url,
            is_active: productData.is_active !== false,
            min_stock: toIntegerOrZero(productData.min_stock),
            updated_by: userId
        };

        if (productData.stock !== undefined) {
            supabaseData.stock = toIntegerOrZero(productData.stock);
        }

        if (userRole !== 'warehouse') {
            if (productData.cost !== undefined) supabaseData.cost = toDecimalOrNull(productData.cost);
            if (productData.price !== undefined) supabaseData.price = toDecimalOrNull(productData.price) || 0;
        }

        const { data, error } = await supabase.from('products').update(supabaseData).eq('id', id).select().single();
        if (error) throw error;
        return { data };
    },

    deleteProduct: async (id) => {
        // Implementation with relation checks from api.js
        const { data: salesData } = await supabase.from('sales').select('id').eq('product_id', id).limit(1);
        if (salesData && salesData.length > 0) throw new Error('Bu ürün satış kayıtlarında kullanıldığı için silinemez.');

        const { data: carTransfersData } = await supabase.from('car_transfers').select('id').eq('product_id', id).limit(1);
        if (carTransfersData && carTransfersData.length > 0) throw new Error('Bu ürün araç transferlerinde kullanıldığı için silinemez.');

        const { data, error } = await supabase.from('products').delete().eq('id', id).select().single();
        if (error) throw error;
        return { data };
    },

    getUnifiedProductHistory: async (productId, params = {}) => {
        const [movementsRes, salesRes, carSalesRes] = await Promise.all([
            stockService.getByProduct(productId, params),
            saleService.getSalesHistory({ ...params, productId }),
            carSaleService.getByProduct(productId, params)
        ]);

        const movements = movementsRes.data || [];
        const sales = salesRes.data.sales || [];
        const carSales = carSalesRes.data || [];

        const history = [
            ...movements.map(m => ({
                id: `m-${m.id}`,
                date: m.created_at,
                type: m.reference_type === 'car_transfer' ? 'Araç Transferi' : (m.movement_type === 'in' ? 'Stok Giriş' : 'Stok Çıkış'),
                typeKey: m.movement_type === 'in' ? 'inflow' : 'outflow',
                quantity: m.movement_type === 'in' ? Math.abs(m.quantity) : -Math.abs(m.quantity),
                notes: m.notes,
                user: m.created_by,
                affectsWarehouse: true
            })),
            ...sales.map(s => ({
                id: `s-${s.id}`,
                date: s.sale_date,
                type: 'Satış (Depo)',
                typeKey: 'outflow',
                quantity: -Math.abs(s.quantity),
                notes: s.notes,
                user: s.created_by,
                unitPrice: s.unit_price,
                totalPrice: s.total_price,
                affectsWarehouse: true
            })),
            ...carSales.map(cs => ({
                id: `cs-${cs.id}`,
                date: cs.sale_date,
                type: 'Araç Satışı',
                typeKey: 'outflow',
                quantity: -Math.abs(cs.quantity),
                notes: cs.notes || `${cs.cars?.plate} plakalı araçtan satış`,
                user: cs.created_by,
                unitPrice: cs.unit_price,
                totalPrice: cs.total_price,
                affectsWarehouse: false
            }))
        ];

        history.sort((a, b) => new Date(b.date) - new Date(a.date));
        return { data: { history } };
    },

    searchProductsForPOS: async (params = {}) => {
        let query = supabase.from('products').select('*').eq('is_active', true);
        if (params.search) query = query.or(`name.ilike.%${params.search}%, product_code.ilike.%${params.search}%`);
        const { data, error } = await query.limit(20);
        if (error) throw error;
        return { data };
    },

    getFilterOptions: async () => {
        const { data, error } = await supabase.from('products').select('brand').eq('is_active', true).not('brand', 'is', null);
        if (error) throw error;
        const uniqueBrands = [...new Set(data.map(p => p.brand).filter(Boolean))];
        return { data: { brands: uniqueBrands } };
    },

    getLowStockProducts: async () => {
        const { data, error, count } = await supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true).lte('stock', 5);
        if (error) throw error;
        return { data: { products: data, total: count || data?.length || 0 } };
    },

    getProductStats: async (params = {}) => {
        const { startDate: ps, endDate: pe } = params;
        let startDate = ps ? new Date(ps) : new Date();
        let endDate = pe ? new Date(pe) : new Date();
        if (!ps) startDate.setHours(0, 0, 0, 0);
        if (!pe) endDate.setHours(23, 59, 59, 999);

        const [totalRes, lowStockRes, outOfStockRes, soldRes, newRes] = await Promise.all([
            supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true),
            supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true).lte('stock', 5),
            supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true).lte('stock', 0),
            supabase.from('sales').select('id').gte('sale_date', startDate.toISOString()).lte('sale_date', endDate.toISOString()),
            supabase.from('products').select('id', { count: 'exact' }).eq('is_active', true).gte('created_at', startDate.toISOString()).lte('created_at', endDate.toISOString())
        ]);

        return {
            data: {
                total: totalRes.count || 0,
                lowStock: lowStockRes.count || 0,
                outOfStock: outOfStockRes.count || 0,
                soldInPeriod: soldRes.data?.length || 0,
                newInPeriod: newRes.count || 0,
                products: lowStockRes.data || []
            }
        };
    },

    updateStock: async (productId, quantityToAdd, movementData = {}) => {
        const { data: product, error: fetchError } = await supabase.from('products').select('stock, cost, price').eq('id', productId).single();
        if (fetchError) throw fetchError;

        const previousStock = product.stock || 0;
        const newStock = previousStock + quantityToAdd;

        const { data, error } = await supabase.from('products').update({ stock: newStock, cost: product.cost, price: product.price }).eq('id', productId).select().single();
        if (error) throw error;

        if (movementData.movementType) {
            await stockService.create({
                productId,
                movementType: movementData.movementType,
                quantity: Math.abs(quantityToAdd),
                previousStock,
                newStock,
                referenceType: movementData.referenceType || 'manual_adjustment',
                referenceId: movementData.referenceId || null,
                notes: movementData.notes || `Stok Girişi - ${Math.abs(quantityToAdd)} adet`,
                createdBy: movementData.createdBy || null
            }).catch(console.error);
        }
        return { data };
    }
};

export default productService;
