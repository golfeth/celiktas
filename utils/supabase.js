const { supabase } = require('../config/supabase');

// Generic helper functions for Supabase operations

// Products helpers
const getProducts = async (filters = {}) => {
  let query = supabase
    .from('products')
    .select(`
      *,
      categories(id, name, color)
    `)
    .eq('is_active', true);

  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%, barcode.ilike.%${filters.search}%`);
  }

  if (filters.category) {
    query = query.eq('category_id', filters.category);
  }

  if (filters.season) {
    query = query.eq('season', filters.season);
  }

  if (filters.lowStock) {
    query = query.lte('stock', 0);
  }

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  if (filters.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }

  const { data, error, count } = await query;
  
  if (error) throw error;
  
  return { data, count };
};

const getProductById = async (id) => {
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
  return data;
};

const createProduct = async (productData) => {
  const { data, error } = await supabase
    .from('products')
    .insert([productData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const updateProduct = async (id, productData) => {
  const { data, error } = await supabase
    .from('products')
    .update(productData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

const deleteProduct = async (id) => {
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: false })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Categories helpers
const getCategories = async () => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('order_index', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
};

const getCategoryById = async (id) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .single();

  if (error) throw error;
  return data;
};

const createCategory = async (categoryData) => {
  const { data, error } = await supabase
    .from('categories')
    .insert([categoryData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const updateCategory = async (id, categoryData) => {
  const { data, error } = await supabase
    .from('categories')
    .update(categoryData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

const deleteCategory = async (id) => {
  const { data, error } = await supabase
    .from('categories')
    .update({ is_active: false })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Customers helpers
const getCustomers = async (filters = {}) => {
  let query = supabase
    .from('customers')
    .select('*')
    .eq('is_active', true);

  if (filters.search) {
    query = query.or(`first_name.ilike.%${filters.search}%, last_name.ilike.%${filters.search}%, customer_code.ilike.%${filters.search}%, phone.ilike.%${filters.search}%`);
  }

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  if (filters.offset) {
    query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
  }

  const { data, error, count } = await query;
  
  if (error) throw error;
  
  return { data, count };
};

const getCustomerById = async (id) => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .single();

  if (error) throw error;
  return data;
};

const getCustomerByCode = async (customerCode) => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('customer_code', customerCode.toUpperCase())
    .eq('is_active', true)
    .single();

  if (error) throw error;
  return data;
};

const createCustomer = async (customerData) => {
  const { data, error } = await supabase
    .from('customers')
    .insert([customerData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

const updateCustomer = async (id, customerData) => {
  const { data, error } = await supabase
    .from('customers')
    .update(customerData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

const deleteCustomer = async (id) => {
  const { data, error } = await supabase
    .from('customers')
    .update({ is_active: false })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

module.exports = {
  // Products
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  
  // Categories
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  
  // Customers
  getCustomers,
  getCustomerById,
  getCustomerByCode,
  createCustomer,
  updateCustomer,
  deleteCustomer
};
