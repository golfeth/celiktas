const { supabase } = require('../config/supabase');

class Customer {
  constructor(data) {
    this.id = data.id;
    this.customerCode = data.customer_code;
    this.firstName = data.first_name;
    this.lastName = data.last_name;
    this.phone = data.phone;
    this.email = data.email;
    this.address = data.address;
    this.city = data.city;
    this.district = data.district;
    this.tcNumber = data.tc_number;
    this.balance = data.balance;
    this.isActive = data.is_active;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
    this.createdBy = data.created_by;
  }

  // Convert to object for JSON responses
  toObject() {
    return {
      _id: this.id,
      id: this.id,
      customerCode: this.customerCode,
      firstName: this.firstName,
      lastName: this.lastName,
      phone: this.phone,
      email: this.email,
      address: this.address,
      city: this.city,
      district: this.district,
      tcNumber: this.tcNumber,
      balance: this.balance,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      createdBy: this.createdBy
    };
  }

  // Static methods for database operations
  static async find(query = {}) {
    try {
      let supabaseQuery = supabase
        .from('customers')
        .select(`
          *,
          createdBy:auth.users(full_name, username)
        `);

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }
      
      if (query.$or) {
        // Handle OR queries for search
        const orConditions = query.$or.map(condition => {
          if (condition.customerCode) {
            return `customer_code.ilike.%${condition.customerCode.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          if (condition.firstName) {
            return `first_name.ilike.%${condition.firstName.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          if (condition.lastName) {
            return `last_name.ilike.%${condition.lastName.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          if (condition.phone) {
            return `phone.ilike.%${condition.phone.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          if (condition.city) {
            return `city.ilike.%${condition.city.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          if (condition.district) {
            return `district.ilike.%${condition.district.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          return null;
        }).filter(Boolean);
        
        if (orConditions.length > 0) {
          supabaseQuery = supabaseQuery.or(orConditions.join(','));
        }
      }

      // Apply sorting
      if (query.sort) {
        const sortField = Object.keys(query.sort)[0];
        const sortOrder = query.sort[sortField] === 1 ? 'asc' : 'desc';
        
        if (sortField === 'createdAt') {
          supabaseQuery = supabaseQuery.order('created_at', { ascending: sortOrder === 'asc' });
        } else if (sortField === 'firstName') {
          supabaseQuery = supabaseQuery.order('first_name', { ascending: sortOrder === 'asc' });
        } else if (sortField === 'lastName') {
          supabaseQuery = supabaseQuery.order('last_name', { ascending: sortOrder === 'asc' });
        } else if (sortField === 'customerCode') {
          supabaseQuery = supabaseQuery.order('customer_code', { ascending: sortOrder === 'asc' });
        }
      } else {
        // Default sorting
        supabaseQuery = supabaseQuery.order('created_at', { ascending: false });
      }

      // Apply pagination
      if (query.skip) {
        supabaseQuery = supabaseQuery.range(query.skip, query.skip + (query.limit || 10) - 1);
      } else if (query.limit) {
        supabaseQuery = supabaseQuery.limit(query.limit);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      
      return data.map(item => new Customer(item));
    } catch (error) {
      console.error('Customer.find error:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select(`
          *,
          createdBy:auth.users(full_name, username)
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data ? new Customer(data) : null;
    } catch (error) {
      console.error('Customer.findById error:', error);
      throw error;
    }
  }

  static async findOne(query) {
    try {
      let supabaseQuery = supabase
        .from('customers')
        .select(`
          *,
          createdBy:auth.users(full_name, username)
        `)
        .limit(1);

      // Apply filters
      if (query.customerCode) {
        supabaseQuery = supabaseQuery.eq('customer_code', query.customerCode);
      }
      if (query.phone) {
        supabaseQuery = supabaseQuery.eq('phone', query.phone);
      }
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      return data && data.length > 0 ? new Customer(data[0]) : null;
    } catch (error) {
      console.error('Customer.findOne error:', error);
      throw error;
    }
  }

  static async create(data) {
    try {
      // Generate customer code if not provided
      let customerCode = data.customerCode;
      if (!customerCode) {
        // Generate a simple customer code
        const count = await this.countDocuments();
        customerCode = `C${String(count + 1).padStart(6, '0')}`;
      }

      const { data: result, error } = await supabase
        .from('customers')
        .insert([{
          customer_code: customerCode,
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          email: data.email,
          address: data.address,
          city: data.city,
          district: data.district,
          tc_number: data.tcNumber,
          balance: data.balance || 0,
          is_active: data.isActive !== false,
          created_by: data.createdBy
        }])
        .select()
        .single();
      
      if (error) throw error;
      return new Customer(result);
    } catch (error) {
      console.error('Customer.create error:', error);
      throw error;
    }
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    try {
      const { data, error } = await supabase
        .from('customers')
        .update({
          first_name: updateData.firstName,
          last_name: updateData.lastName,
          phone: updateData.phone,
          email: updateData.email,
          address: updateData.address,
          city: updateData.city,
          district: updateData.district,
          tc_number: updateData.tcNumber,
          balance: updateData.balance,
          is_active: updateData.isActive,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data ? new Customer(data) : null;
    } catch (error) {
      console.error('Customer.findByIdAndUpdate error:', error);
      throw error;
    }
  }

  static async findByIdAndDelete(id) {
    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Customer.findByIdAndDelete error:', error);
      throw error;
    }
  }

  static async countDocuments(query = {}) {
    try {
      let supabaseQuery = supabase
        .from('customers')
        .select('id', { count: 'exact', head: true });

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }
      
      if (query.createdAt) {
        if (query.createdAt.$gte) {
          supabaseQuery = supabaseQuery.gte('created_at', query.createdAt.$gte);
        }
        if (query.createdAt.$lte) {
          supabaseQuery = supabaseQuery.lte('created_at', query.createdAt.$lte);
        }
      }

      const { count, error } = await supabaseQuery;
      
      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Customer.countDocuments error:', error);
      throw error;
    }
  }

  static async distinct(field, query = {}) {
    try {
      let supabaseQuery = supabase
        .from('customers')
        .select(field);

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      
      // Extract unique values
      const uniqueValues = [...new Set(data.map(item => item[field]))].filter(Boolean);
      return uniqueValues;
    } catch (error) {
      console.error('Customer.distinct error:', error);
      throw error;
    }
  }

  static async aggregate(pipeline) {
    try {
      // Handle simple aggregation pipelines
      if (pipeline.length === 2 && 
          pipeline[0].$match && 
          pipeline[1].$group) {
        
        const matchStage = pipeline[0].$match;
        const groupStage = pipeline[1].$group;
        
        let supabaseQuery = supabase
          .from('customers')
          .select('balance');

        // Apply match conditions
        if (matchStage.isActive !== undefined) {
          supabaseQuery = supabaseQuery.eq('is_active', matchStage.isActive);
        }
        if (matchStage.balance) {
          if (matchStage.balance.$gt !== undefined) {
            supabaseQuery = supabaseQuery.gt('balance', matchStage.balance.$gt);
          }
        }

        const { data, error } = await supabaseQuery;
        
        if (error) throw error;
        
        // Apply group stage
        if (groupStage._id === null && groupStage.total) {
          const total = data.reduce((sum, item) => sum + (item.balance || 0), 0);
          return [{ _id: null, total }];
        }
      }
      
      // Fallback for other aggregations
      return [];
    } catch (error) {
      console.error('Customer.aggregate error:', error);
      throw error;
    }
  }
}

module.exports = Customer;
