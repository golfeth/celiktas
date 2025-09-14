import { supabase } from '../config/supabase';

// Helper function to get current session token
const getCurrentSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

// Helper function to make authenticated requests to our backend API
const makeAuthenticatedRequest = async (url, options = {}) => {
  const session = await getCurrentSession();
  
  if (!session) {
    throw new Error('No active session');
  }

  const API_BASE_URL = process.env.NODE_ENV === 'development'
    ? 'http://127.0.0.1:5050/api'
    : '/api';

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
      ...options.headers,
    },
  });

  if (response.status === 401) {
    // Token expired or invalid, sign out
    await supabase.auth.signOut();
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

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
      .select(`
        *,
        categories(id, name, color)
      `)
      .eq('is_active', true);

    if (params.search) {
      query = query.or(`name.ilike.%${params.search}%, barcode.ilike.%${params.search}%`);
    }

    if (params.category) {
      query = query.eq('category_id', params.category);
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

    const { data, error, count } = await query;
    
    if (error) throw error;
    
    return { data: { products: data, pagination: { totalProducts: count } } };
  },

  getProduct: async (id) => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(id, name, color)
      `)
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
    
    const { data, error } = await supabase
      .from('products')
      .insert([dataWithUser])
      .select()
      .single();

    if (error) throw error;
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
      .select(`
        *,
        categories(id, name, color)
      `)
      .eq('is_active', true);

    if (params.search) {
      query = query.or(`name.ilike.%${params.search}%, barcode.ilike.%${params.search}%`);
    }

    const { data, error } = await query.limit(20);
    
    if (error) throw error;
    return { data };
  },

  getFilterOptions: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name')
      .eq('is_active', true);

    if (error) throw error;
    return { data: { categories: data.map(cat => cat.name), brands: [] } };
  },

  getLowStockProducts: async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(id, name, color)
      `)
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
      created_by: userId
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
      updated_by: userId
    };

    const { data, error } = await supabase
      .from('customers')
      .update(supabaseData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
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

  addBalanceTransaction: (customerId, transactionData) => 
    Promise.reject(new Error('Balance transaction feature is not yet implemented')),
};

// User Roles API
export const userRolesAPI = {
  getUserRole: async (userId) => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows found"
      throw error;
    }
    
    return { data: { role: data?.role || 'reception' } }; // Default to reception if no role found
  },

  setUserRole: async (userId, role, createdBy) => {
    // First, delete existing role
    await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId);

    // Insert new role
    const { data, error } = await supabase
      .from('user_roles')
      .insert([{
        user_id: userId,
        role: role,
        created_by: createdBy
      }])
      .select()
      .single();

    if (error) throw error;
    return { data };
  },

  getAllUsersWithRoles: async () => {
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        *,
        auth.users!user_roles_user_id_fkey(id, email, created_at)
      `);

    if (error) throw error;
    return { data };
  },

  createUser: async (userData) => {
    // Create user in Supabase Auth using signUp (normal user registration)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        email_confirm: true
      }
    });

    if (authError) throw authError;

    if (!authData.user) {
      throw new Error('Kullanıcı oluşturulamadı');
    }

    // Set user role
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .insert([{
        user_id: authData.user.id,
        role: userData.role,
        created_by: userData.createdBy
      }])
      .select()
      .single();

    if (roleError) throw roleError;

    return { data: { user: authData.user, role: roleData } };
  },

  deleteUser: async (userId) => {
    // Delete user role first
    const { error: roleError } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId);

    if (roleError) throw roleError;

    // Note: User deletion from auth requires admin privileges
    // For now, we only delete the role, user remains in auth but without access
    console.warn('Kullanıcı rolü silindi, ancak auth kullanıcısı hala mevcut. Admin panelinden tam silme yapılabilir.');

    return { data: { success: true } };
  },

  // Get all users from auth (for debugging)
  getAllAuthUsers: async () => {
    // This is a workaround - we can't directly query auth.users from frontend
    // Instead, we'll get users through the user_roles table
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        *,
        auth.users!user_roles_user_id_fkey(id, email, created_at, email_confirmed_at)
      `);

    if (error) throw error;
    return { data };
  }
};

// Categories API - Using Supabase directly
export const categoriesAPI = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('order_index', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw error;
    
    // Transform for frontend compatibility
    const transformedCategories = data.map(cat => ({
      ...cat,
      sortOrder: cat.order_index || 0,
      id: cat.id
    }));
    
    return { data: { categories: transformedCategories } };
  },

  getById: async (id) => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) throw error;
    return { data };
  },

  create: async (categoryData, userId = null) => {
    // Transform frontend data to backend format
    const payload = {
      name: categoryData.name,
      description: categoryData.description,
      color: categoryData.color || '#6B7280',
      order_index: typeof categoryData.orderIndex === 'number' ? categoryData.orderIndex : 
                  (typeof categoryData.sortOrder !== 'undefined' ? parseInt(categoryData.sortOrder) || 0 : 0),
      barcode_sequence: typeof categoryData.barcodeSequence === 'number' ? categoryData.barcodeSequence : 0,
      barcode_prefix_length: typeof categoryData.barcodePrefixLength === 'number' ? categoryData.barcodePrefixLength : 3,
      barcode_enabled: categoryData.barcodeEnabled !== false,
      category_code: typeof categoryData.categoryCode === 'number' ? categoryData.categoryCode : 0,
      created_by: userId
    };

    const { data, error } = await supabase
      .from('categories')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    
    const categoryResponse = {
      ...data,
      sortOrder: data.order_index || 0,
      id: data.id
    };
    
    return { data: { category: categoryResponse } };
  },

  update: async (id, categoryData, userId = null) => {
    // Transform frontend data to backend format
    const payload = {
      name: categoryData.name,
      description: categoryData.description,
      color: categoryData.color,
      order_index: typeof categoryData.orderIndex === 'number' ? categoryData.orderIndex : 
                  (typeof categoryData.sortOrder !== 'undefined' ? parseInt(categoryData.sortOrder) || 0 : undefined),
      barcode_sequence: categoryData.barcodeSequence,
      barcode_prefix_length: categoryData.barcodePrefixLength,
      barcode_enabled: categoryData.barcodeEnabled,
      category_code: categoryData.categoryCode,
      updated_by: userId
    };

    // Remove undefined values
    Object.keys(payload).forEach(key => payload[key] === undefined && delete payload[key]);

    const { data, error } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    const categoryResponse = {
      ...data,
      sortOrder: data.order_index || 0,
      id: data.id
    };
    
    return { data: { category: categoryResponse } };
  },

  delete: async (id) => {
    const { data, error } = await supabase
      .from('categories')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return { data };
  },
};

// Health check - Using Supabase connection test
export const healthAPI = {
  check: async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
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

export default { supabase };