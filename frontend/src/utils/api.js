import { supabase } from '../config/supabase';



// Auth API - Now using Supabase directly
export const authAPI = {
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

// Products API - Using Supabase directly
export const productsAPI = {
  getProducts: async (params = {}) => {
    let query = supabase
      .from('products')
      .select('*')
      .eq('is_active', true);

    if (params.search) {
      query = query.or(`name.ilike.%${params.search}%, product_code.ilike.%${params.search}%`);
    }

    if (params.season) {
      query = query.eq('season', params.season);
    }

    if (params.lowStock) {
      query = query.lte('stock', 0);
    }

    if (params.limit) {
      query = query.limit(params.limit);
    }

    if (params.page && params.limit) {
      const offset = (params.page - 1) * params.limit;
      query = query.range(offset, offset + params.limit - 1);
    }

    // Apply sorting
    if (params.sortField) {
      query = query.order(params.sortField, { ascending: params.sortDirection !== 'desc' });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error, count } = await query;
    
    if (error) throw error;
    
    return { data: { products: data, pagination: { totalProducts: count } } };
  },

  getProduct: async (id) => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) throw error;
    return { data };
  },

  createProduct: async (productData, userId = null) => {
    const dataWithUser = {
      ...productData,
      created_by: userId
    };
    
    console.log('Creating product with data:', dataWithUser);
    
    const { data, error } = await supabase
      .from('products')
      .insert([dataWithUser])
      .select()
      .single();

    if (error) {
      console.error('Create product error:', error);
      throw error;
    }
    return { data };
  },

  updateProduct: async (id, productData, userId = null) => {
    const dataWithUser = {
      ...productData,
      updated_by: userId
    };
    
    const { data, error } = await supabase
      .from('products')
      .update(dataWithUser)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  deleteProduct: async (id) => {
    const { data, error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  searchProductsForPOS: async (params = {}) => {
    let query = supabase
      .from('products')
      .select('*')
      .eq('is_active', true);

    if (params.search) {
      query = query.or(`name.ilike.%${params.search}%, product_code.ilike.%${params.search}%`);
    }

    const { data, error } = await query.limit(20);
    
    if (error) throw error;
    return { data };
  },

  getFilterOptions: async () => {
    // Get unique brands from products
    const { data, error } = await supabase
      .from('products')
      .select('brand')
      .eq('is_active', true)
      .not('brand', 'is', null);

    if (error) throw error;
    
    const uniqueBrands = [...new Set(data.map(p => p.brand).filter(Boolean))];
    return { data: { brands: uniqueBrands } };
  },

  getLowStockProducts: async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .lte('stock', 5);

    if (error) throw error;
    return { data };
  },
};

// Customers API - Using Supabase directly
export const customersAPI = {
  getCustomers: async (params = {}) => {
    let query = supabase
      .from('customers')
      .select('*', { count: 'exact' })
      .eq('is_active', true);

    if (params.search) {
      query = query.or(`first_name.ilike.%${params.search}%, last_name.ilike.%${params.search}%, customer_code.ilike.%${params.search}%, phone.ilike.%${params.search}%`);
    }

    if (params.limit) {
      query = query.limit(params.limit);
    }

    if (params.page && params.limit) {
      const offset = (params.page - 1) * params.limit;
      query = query.range(offset, offset + params.limit - 1);
    }

    const { data, error, count } = await query;
    
    if (error) throw error;
    
    // Convert snake_case to camelCase for frontend
    const customers = data.map(customer => ({
      id: customer.id,
      customerCode: customer.customer_code,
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
    
    return { data: { customers, pagination: { totalCustomers: count } } };
  },

  getCustomer: async (id) => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) throw error;
    
    // Convert snake_case to camelCase for frontend
    const customer = {
      id: data.id,
      customerCode: data.customer_code,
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
    // Get current user from Supabase to ensure we have the correct user ID
    const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('Error getting current user:', userError);
      throw userError;
    }
    
    // Use the current user ID if no userId is provided
    const actualUserId = currentUser?.id || userId;
    console.log('Creating customer with userId:', actualUserId, 'Current user:', currentUser?.email);
    
    // Convert camelCase to snake_case for Supabase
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

    // Generate customer code
    const { data: lastCustomer } = await supabase
      .from('customers')
      .select('customer_code')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    let nextCode = 1;
    if (lastCustomer?.customer_code) {
      const lastCodeNumber = parseInt(lastCustomer.customer_code.replace('C', ''));
      nextCode = lastCodeNumber + 1;
    }
    
    supabaseData.customer_code = `C${nextCode.toString().padStart(6, '0')}`;

    const { data, error } = await supabase
      .from('customers')
      .insert([supabaseData])
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  updateCustomer: async (id, customerData, userId = null) => {
    console.log('updateCustomer called with userId:', userId);
    
    // Get current user from Supabase to ensure we have the correct user ID
    const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('Error getting current user:', userError);
      throw userError;
    }
    
    // Use the current user ID if no userId is provided or if it's different
    const actualUserId = currentUser?.id || userId;
    console.log('Current user from Supabase:', currentUser?.email, 'ID:', currentUser?.id);
    console.log('Using userId:', actualUserId);
    
    // Convert camelCase to snake_case for Supabase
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

    console.log('Supabase data being sent:', supabaseData);

    const { data, error } = await supabase
      .from('customers')
      .update(supabaseData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase update error:', error);
      throw error;
    }
    
    console.log('Customer updated successfully, returned data:', data);
    return { data };
  },

  deleteCustomer: async (id) => {
    const { data, error } = await supabase
      .from('customers')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  getStats: async (params = {}) => {
    // This would need to be implemented with appropriate Supabase functions or views
    const { data, error } = await supabase
      .from('customers')
      .select('*', { count: 'exact' })
      .eq('is_active', true);

    if (error) throw error;
    return { data: { totalCustomers: data.length } };
  },

  getDeletedCustomers: async (params = {}) => {
    let query = supabase
      .from('customers')
      .select('*')
      .eq('is_active', false);

    if (params.limit) {
      query = query.limit(params.limit);
    }

    const { data, error } = await query;
    
    if (error) throw error;
    return { data: { customers: data } };
  },

  restoreCustomer: async (id) => {
    const { data, error } = await supabase
      .from('customers')
      .update({ is_active: true })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  permanentDeleteCustomer: async (id) => {
    const { data, error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  addBalanceTransaction: async (customerId, transactionData) => {
    // Get current user from Supabase
    const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('Error getting current user:', userError);
      throw userError;
    }

    // Create balance transaction record
    const { data, error } = await supabase
      .from('balance_transactions')
      .insert([{
        customer_id: customerId,
        type: transactionData.type,
        amount: transactionData.amount,
        description: transactionData.description,
        transaction_date: transactionData.date,
        notes: transactionData.notes,
        created_by: currentUser?.id
      }])
      .select()
      .single();

    if (error) throw error;

    // Update customer balance
    const balanceChange = transactionData.type === 'payment' 
      ? transactionData.amount 
      : -transactionData.amount;

    const { error: updateError } = await supabase.rpc('update_customer_balance', {
      customer_id: customerId,
      balance_change: balanceChange
    });

    if (updateError) throw updateError;

    return { data };
  },

  getBalanceTransactions: async (customerId, params = {}) => {
    let query = supabase
      .from('balance_transactions')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (params.limit) {
      query = query.limit(params.limit);
    }

    const { data, error } = await query;
    
    if (error) throw error;
    return { data: { transactions: data } };
  },

  addProductOperation: async (customerId, operationData) => {
    // Get current user from Supabase
    const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.error('Error getting current user:', userError);
      throw userError;
    }

    // Create product operation record
    const { data, error } = await supabase
      .from('product_operations')
      .insert([{
        customer_id: customerId,
        type: operationData.type,
        products: operationData.products,
        notes: operationData.notes,
        created_by: currentUser?.id
      }])
      .select()
      .single();

    if (error) throw error;

    return { data };
  },

  getProductOperations: async (customerId, params = {}) => {
    let query = supabase
      .from('product_operations')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (params.limit) {
      query = query.limit(params.limit);
    }

    const { data, error } = await query;
    
    if (error) throw error;
    return { data: { operations: data } };
  },
};

// User Roles API - Using Supabase Auth User Metadata
export const userRolesAPI = {
  getUserRole: async (userId) => {
    // Get user from auth with metadata
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) throw error;
    
    const role = user?.user_metadata?.role || 'reception';
    return { data: { role } };
  },

  setUserRole: async (userId, role, createdBy) => {
    // Update user metadata with new role
    const { data, error } = await supabase.auth.updateUser({
      data: { role: role }
    });

    if (error) throw error;
    return { data };
  },

  getAllUsersWithRoles: async () => {
    // Note: We can't directly query all users from frontend
    // This would require a backend function or admin privileges
    // For now, return current user info
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) throw error;
    
    if (!user) {
      return { data: [] };
    }

    const role = user.user_metadata?.role || 'reception';
    return { 
      data: [{
        id: user.id,
        user_id: user.id,
        role: role,
        created_at: user.created_at,
        auth: {
          users: {
            id: user.id,
            email: user.email,
            created_at: user.created_at,
            email_confirmed_at: user.email_confirmed_at
          }
        }
      }]
    };
  },

  createUser: async (userData) => {
    // Create user in Supabase Auth with role in metadata
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          role: userData.role
        }
      }
    });

    if (authError) throw authError;

    if (!authData.user) {
      throw new Error('Kullanıcı oluşturulamadı');
    }

    return { data: { user: authData.user, role: userData.role } };
  },

  deleteUser: async (userId) => {
    // Note: User deletion from auth requires admin privileges
    // For now, we'll just return success
    console.warn('Kullanıcı silme işlemi admin panelinden yapılmalıdır.');
    return { data: { success: true } };
  },

  // Get all users from auth (for debugging)
  getAllAuthUsers: async () => {
    // This is a workaround - we can't directly query all users from frontend
    // This would require a backend function or admin privileges
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) throw error;
    
    if (!user) {
      return { data: [] };
    }

    const role = user.user_metadata?.role || 'reception';
    return { 
      data: [{
        id: user.id,
        user_id: user.id,
        role: role,
        created_at: user.created_at,
        auth: {
          users: {
            id: user.id,
            email: user.email,
            created_at: user.created_at,
            email_confirmed_at: user.email_confirmed_at
          }
        }
      }]
    };
  }
};


// Health check - Using Supabase connection test
export const healthAPI = {
  check: async () => {
    try {
      const { error } = await supabase
        .from('products')
        .select('count')
        .limit(1);
      
      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows found" which is fine
        throw error;
      }
      
      return {
        data: {
          status: 'OK',
          message: 'Supabase connection is healthy',
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      throw new Error(`Health check failed: ${error.message}`);
    }
  },
};

const apiUtils = { supabase };
export default apiUtils;