import { supabase } from '../config/supabase';
import { dashboardService } from './dashboardService';

export const customerService = {
    getCustomers: async (params = {}) => {
        let query = supabase
            .from('customers')
            .select('*', { count: 'exact' })
            .eq('is_active', true);

        if (params.search) {
            query = query.or(`first_name.ilike.%${params.search}%, last_name.ilike.%${params.search}%, phone.ilike.%${params.search}%`);
        }

        if (params.limit) {
            query = query.limit(params.limit);
        }

        if (params.page && params.limit) {
            const offset = (params.page - 1) * params.limit;
            query = query.range(offset, offset + params.limit - 1);
        }

        // Apply sorting
        if (params.sortBy) {
            const sortColumnMap = {
                'firstName': 'first_name',
                'lastName': 'last_name',
                'phone': 'phone',
                'city': 'city',
                'createdAt': 'created_at',
                'updatedAt': 'updated_at',
                'balance': 'balance'
            };
            const sortField = sortColumnMap[params.sortBy] || params.sortBy;
            query = query.order(sortField, { ascending: params.sortOrder === 'asc' });
        } else {
            query = query.order('created_at', { ascending: false });
        }

        const { data, error, count } = await query;

        if (error) throw error;

        // Convert snake_case to camelCase for frontend
        const customers = (data || []).map(customer => ({
            id: customer.id,
            firstName: customer.first_name,
            lastName: customer.last_name,
            fullName: `${customer.first_name} ${customer.last_name}`.trim(),
            phone: customer.phone || '',
            email: customer.email || '',
            address: customer.address || '',
            city: customer.city || '',
            district: customer.district || '',
            tcNumber: customer.tc_number || '',
            balance: customer.balance || 0,
            isActive: customer.is_active !== false,
            createdAt: customer.created_at,
            updatedAt: customer.updated_at
        }));

        const totalPages = params.limit ? Math.ceil(count / params.limit) : 1;
        return { data: { customers, pagination: { totalCustomers: count, totalPages } } };
    },

    getCustomer: async (id) => {
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('id', id)
            .eq('is_active', true)
            .single();

        if (error) throw error;

        const customer = {
            id: data.id,
            firstName: data.first_name,
            lastName: data.last_name,
            fullName: `${data.first_name} ${data.last_name}`.trim(),
            phone: data.phone || '',
            email: data.email || '',
            address: data.address || '',
            city: data.city || '',
            district: data.district || '',
            tcNumber: data.tc_number || '',
            balance: data.balance || 0,
            isActive: data.is_active !== false,
            createdAt: data.created_at,
            updatedAt: data.updated_at
        };

        return { data: { customer } };
    },

    createCustomer: async (customerData, userId = null) => {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        const actualUserId = currentUser?.id || userId;

        const supabaseData = {
            first_name: customerData.firstName,
            last_name: customerData.lastName,
            phone: customerData.phone,
            email: customerData.email,
            address: customerData.address,
            city: customerData.city,
            district: customerData.district,
            tc_number: customerData.tcNumber,
            balance: 0,
            is_active: true,
            created_by: actualUserId
        };

        const { data, error } = await supabase.from('customers').insert([supabaseData]).select().single();
        if (error) throw error;
        return { data };
    },

    updateCustomer: async (id, customerData, userId = null) => {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        const actualUserId = currentUser?.id || userId;

        const supabaseData = {
            first_name: customerData.firstName,
            last_name: customerData.lastName,
            phone: customerData.phone,
            email: customerData.email,
            address: customerData.address,
            city: customerData.city,
            district: customerData.district,
            tc_number: customerData.tcNumber,
            updated_by: actualUserId
        };

        const { data, error } = await supabase.from('customers').update(supabaseData).eq('id', id).select().single();
        if (error) throw error;
        return { data };
    },

    deleteCustomer: async (id) => {
        const { data, error } = await supabase.from('customers').update({ is_active: false }).eq('id', id).select().single();
        if (error) throw error;
        return { data };
    },

    getStats: async (params = {}) => {
        const { startDate: providedStart, endDate: providedEnd } = params;
        const now = new Date();
        const start = providedStart ? new Date(providedStart) : new Date(now.getFullYear(), now.getMonth(), 1);
        const end = providedEnd ? new Date(providedEnd) : new Date(now.getFullYear(), now.getMonth() + 1, 0);

        const [totalRes, newRes, activeOpsRes] = await Promise.all([
            supabase.from('customers').select('*', { count: 'exact', head: true }).eq('is_active', true),
            supabase.from('customers').select('*', { count: 'exact', head: true }).eq('is_active', true).gte('created_at', start.toISOString()).lte('created_at', end.toISOString()),
            supabase.from('product_operations').select('customer_id').gte('created_at', start.toISOString()).lte('created_at', end.toISOString())
        ]);

        const activeCustomers = new Set((activeOpsRes.data || []).map(op => op.customer_id)).size;

        return { data: { totalCustomers: totalRes.count || 0, newThisPeriod: newRes.count || 0, activeCustomers } };
    },

    addBalanceTransaction: async (customerId, transactionData) => {
        const { data: { user } } = await supabase.auth.getUser();
        const normalizedType = transactionData.type || (parseFloat(transactionData.amount) > 0 ? 'payment' : 'debit');

        const { data, error } = await supabase.from('balance_transactions').insert([{
            customer_id: customerId,
            detail_id: transactionData.detailId || transactionData.detail_id,
            type: normalizedType,
            amount: transactionData.amount,
            description: transactionData.description,
            transaction_date: transactionData.date || new Date().toISOString(),
            notes: transactionData.notes,
            created_by: user?.id
        }]).select().single();

        if (error) throw error;

        const balanceChange = normalizedType === 'payment' ? transactionData.amount : -transactionData.amount;
        await supabase.rpc('update_customer_balance', { customer_id: customerId, balance_change: balanceChange });

        try {
            await dashboardService.saveFinancialSummary(transactionData.date || new Date().toISOString());
        } catch (e) { }

        return { data };
    },

    getBalanceTransactions: async (customerId, params = {}) => {
        let query = supabase
            .from('balance_transactions')
            .select('*')
            .eq('customer_id', customerId)
            .order('transaction_date', { ascending: false })
            .order('created_at', { ascending: false });

        if (params.limit) query = query.limit(params.limit);
        const { data, error } = await query;
        if (error) throw error;
        return { data: { transactions: data } };
    },

    deleteBalanceTransaction: async (id) => {
        try {
            const { data: transaction, error: fetchError } = await supabase.from('balance_transactions').select('customer_id, amount, type').eq('id', id).single();
            if (fetchError) throw fetchError;

            const { error: deleteError } = await supabase.from('balance_transactions').delete().eq('id', id);
            if (deleteError) throw deleteError;

            const balanceChange = transaction.type === 'payment' ? -transaction.amount : transaction.amount;
            await supabase.rpc('update_customer_balance', { customer_id: transaction.customer_id, balance_change: balanceChange });
            return { success: true };
        } catch (error) {
            console.error('Error deleting balance transaction:', error);
            throw error;
        }
    },

    // Aliases for api.js compatibility
    addTransaction: (customerId, data) => customerService.addBalanceTransaction(customerId, data),
    updateTransaction: async (id, transactionData) => {
        const { data, error } = await supabase.from('balance_transactions').update(transactionData).eq('id', id).select().single();
        if (error) throw error;
        return { data };
    },
    deleteTransaction: (id) => customerService.deleteBalanceTransaction(id),

    // Product operation bridge methods (delegates to productOperationService)
    getProductOperations: async (customerId, params = {}) => {
        const { productOperationService } = await import('./productOperationService');
        const result = await productOperationService.getProductOperations(customerId, params);
        return { data: { operations: result.operations || [] } };
    },
    addProductOperation: async (customerId, operationData) => {
        const { productOperationService } = await import('./productOperationService');
        return productOperationService.createOperation({
            customerId,
            productName: operationData.productName,
            serialNumber: operationData.serialNumber,
            brand: operationData.brand,
            model: operationData.model,
            notes: operationData.notes
        });
    },
    updateProductOperation: async (id, operationData) => {
        const { productOperationService } = await import('./productOperationService');
        return productOperationService.updateOperation(id, {
            product_name: operationData.productName,
            serial_number: operationData.serialNumber,
            brand: operationData.brand,
            model: operationData.model,
            notes: operationData.notes
        });
    },
    deleteProductOperation: async (id) => {
        const { productOperationService } = await import('./productOperationService');
        return productOperationService.deleteOperation(id);
    },

    getBalanceHistory: async (customerId) => {
        const { data, error } = await supabase
            .from('balance_transactions')
            .select('*')
            .eq('customer_id', customerId)
            .order('transaction_date', { ascending: false });
        if (error) throw error;
        return { data };
    },

    getUnifiedCustomerHistory: async (customerId) => {
        try {
            // Fetch product operations
            const { data: operations, error: opError } = await supabase
                .from('product_operations')
                .select('*, details:product_operation_details(*)')
                .eq('customer_id', customerId)
                .order('created_at', { ascending: false });

            if (opError) throw opError;

            // Fetch balance transactions
            const { data: transactions, error: txError } = await supabase
                .from('balance_transactions')
                .select('*')
                .eq('customer_id', customerId)
                .order('transaction_date', { ascending: false });

            if (txError) throw txError;

            // Normalize and merge
            const history = [
                ...operations.map(op => ({
                    id: `op-${op.id}`,
                    date: op.created_at,
                    type: 'Operasyon',
                    typeName: op.product_name,
                    description: op.serial_number || '',
                    amount: 0,
                    isFinancial: false
                })),
                ...transactions.map(tx => ({
                    id: `tx-${tx.id}`,
                    date: tx.transaction_date || tx.created_at,
                    type: tx.type === 'payment' ? 'Ödeme' : 'Borç',
                    typeName: tx.description,
                    description: tx.notes || '',
                    amount: tx.amount,
                    isFinancial: true
                }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date));

            return { data: history };
        } catch (error) {
            console.error('Get unified customer history error:', error);
            throw error;
        }
    }
};

export default customerService;
