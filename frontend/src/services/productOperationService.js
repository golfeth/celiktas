import { supabase } from '../config/supabase';

export const productOperationService = {
    getProductOperations: async (customerId, params = {}) => {
        try {
            let query = supabase
                .from('product_operations')
                .select('*, details:product_operation_details(*)')
                .eq('customer_id', customerId)
                .order('created_at', { ascending: false });

            if (params.limit) query = query.limit(params.limit);

            const { data, error } = await query;
            if (error) throw error;

            const operations = data.map(op => ({
                ...op,
                productName: op.product_name,
                serialNumber: op.serial_number,
                date: op.created_at,
                details: op.details ? op.details.map(d => ({
                    ...d,
                    productOperationId: d.product_operation_id,
                    operationType: d.operation_type,
                    operationDescription: d.operation_description,
                    isActive: d.is_active !== false
                })) : []
            }));

            return { success: true, operations };
        } catch (error) {
            console.error('Error fetching product operations:', error);
            return { success: false, error: error.message || 'Ürün işlemleri yüklenirken hata oluştu' };
        }
    },

    getProductOperationDetails: async (operationId) => {
        try {
            const { data, error } = await supabase
                .from('product_operation_details')
                .select('*')
                .eq('product_operation_id', operationId)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const details = data.map(detail => ({
                id: detail.id,
                productOperationId: detail.product_operation_id,
                operationType: detail.operation_type,
                operationDescription: detail.operation_description,
                operationDate: detail.operation_date,
                notes: detail.notes,
                isActive: detail.is_active !== false,
                createdAt: detail.created_at,
                updatedAt: detail.updated_at,
                createdBy: detail.created_by
            }));

            return { success: true, details };
        } catch (error) {
            console.error('Error fetching operation details:', error);
            return { success: false, error: error.message || 'İşlem detayları yüklenirken hata oluştu' };
        }
    },

    addProductOperationDetail: async (operationId, detailData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const insertData = {
                product_operation_id: operationId,
                operation_type: detailData.operationType,
                operation_description: detailData.operationDescription || null,
                operation_date: new Date().toISOString(),
                is_active: detailData.isActive !== false,
                notes: detailData.notes || null,
                created_by: user?.id
            };

            const { data, error } = await supabase.from('product_operation_details').insert([insertData]).select().single();
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Error adding operation detail:', error);
            return { success: false, error: error.message || 'İşlem detayı eklenirken hata oluştu' };
        }
    },

    updateProductOperationDetail: async (id, detailData) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const updateData = {
                operation_type: detailData.operationType,
                operation_description: detailData.operationDescription || null,
                is_active: detailData.isActive !== false,
                notes: detailData.notes || null,
                updated_by: user?.id
            };

            const { data, error } = await supabase.from('product_operation_details').update(updateData).eq('id', id).select().single();
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Error updating operation detail:', error);
            return { success: false, error: error.message || 'İşlem detayı güncellenirken hata oluştu' };
        }
    },

    deleteProductOperationDetail: async (id) => {
        try {
            const { error } = await supabase.from('product_operation_details').delete().eq('id', id);
            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error deleting operation detail:', error);
            return { success: false, error: error.message || 'İşlem detayı silinirken hata oluştu' };
        }
    },

    getBalanceTransactionsByDetail: async (detailId) => {
        try {
            const { data, error } = await supabase.from('balance_transactions').select('*').eq('detail_id', detailId).order('transaction_date', { ascending: false });
            if (error) throw error;
            return { success: true, transactions: data || [] };
        } catch (error) {
            console.error(`Error fetching balance for detail ${detailId}:`, error);
            return { success: false, error: error.message || 'Bakiye işlemleri yüklenirken hata oluştu' };
        }
    },

    // Aliases for api.js compatibility
    getOperationsByCustomer: (customerId, params) => productOperationService.getProductOperations(customerId, params),
    createOperation: async (operationData) => {
        const { data: { user } } = await supabase.auth.getUser();
        const { data, error } = await supabase.from('product_operations').insert([{
            customer_id: operationData.customerId || operationData.customer_id,
            product_name: operationData.productName || operationData.product_name,
            serial_number: operationData.serialNumber || operationData.serial_number,
            brand: operationData.brand || null,
            model: operationData.model || null,
            notes: operationData.notes || null,
            created_by: user?.id
        }]).select().single();
        if (error) throw error;
        return { data };
    },
    updateOperation: async (id, operationData) => {
        const { data, error } = await supabase.from('product_operations').update(operationData).eq('id', id).select().single();
        if (error) throw error;
        return { data };
    },
    deleteOperation: async (id) => {
        const { error } = await supabase.from('product_operations').delete().eq('id', id);
        if (error) throw error;
        return { data: { success: true } };
    },

    // Bridge to customerService for balance operations
    addBalanceTransaction: async (customerId, data) => {
        const { customerService } = await import('./customerService');
        return customerService.addBalanceTransaction(customerId, data);
    },
    deleteBalanceTransaction: async (id) => {
        const { customerService } = await import('./customerService');
        return customerService.deleteBalanceTransaction(id);
    }
};

export default productOperationService;
