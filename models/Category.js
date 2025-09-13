const { supabase } = require('../config/supabase');

class Category {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.color = data.color;
    this.orderIndex = data.order_index;
    this.barcodeSequence = data.barcode_sequence;
    this.barcodePrefixLength = data.barcode_prefix_length;
    this.barcodeEnabled = data.barcode_enabled;
    this.categoryCode = data.category_code;
    this.isActive = data.is_active;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  // Convert to object for JSON responses
  toObject() {
    return {
      _id: this.id,
      id: this.id,
      name: this.name,
      description: this.description,
      color: this.color,
      orderIndex: this.orderIndex,
      barcodeSequence: this.barcodeSequence,
      barcodePrefixLength: this.barcodePrefixLength,
      barcodeEnabled: this.barcodeEnabled,
      categoryCode: this.categoryCode,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  // Static methods for database operations
  static async find(query = {}) {
    try {
      let supabaseQuery = supabase
        .from('categories')
        .select('*');

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }
      
      if (query.name) {
        if (query.name.$in) {
          // Handle array of names
          supabaseQuery = supabaseQuery.in('name', query.name.$in);
        } else if (query.name.$regex) {
          // Handle regex search
          const pattern = query.name.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          supabaseQuery = supabaseQuery.ilike('name', `%${pattern}%`);
        } else {
          supabaseQuery = supabaseQuery.eq('name', query.name);
        }
      }

      // Apply sorting
      if (query.sort) {
        const sortField = Object.keys(query.sort)[0];
        const sortOrder = query.sort[sortField] === 1 ? 'asc' : 'desc';
        
        if (sortField === 'orderIndex') {
          supabaseQuery = supabaseQuery.order('order_index', { ascending: sortOrder === 'asc' });
        } else if (sortField === 'name') {
          supabaseQuery = supabaseQuery.order('name', { ascending: sortOrder === 'asc' });
        }
      } else {
        // Default sorting
        supabaseQuery = supabaseQuery.order('order_index', { ascending: true }).order('name', { ascending: true });
      }

      // Apply pagination
      if (query.skip) {
        supabaseQuery = supabaseQuery.range(query.skip, query.skip + (query.limit || 10) - 1);
      } else if (query.limit) {
        supabaseQuery = supabaseQuery.limit(query.limit);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      
      return data.map(item => new Category(item));
    } catch (error) {
      console.error('Category.find error:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data ? new Category(data) : null;
    } catch (error) {
      console.error('Category.findById error:', error);
      throw error;
    }
  }

  static async findOne(query) {
    try {
      let supabaseQuery = supabase
        .from('categories')
        .select('*')
        .limit(1);

      // Apply filters
      if (query.name) {
        supabaseQuery = supabaseQuery.eq('name', query.name);
      }
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      return data && data.length > 0 ? new Category(data[0]) : null;
    } catch (error) {
      console.error('Category.findOne error:', error);
      throw error;
    }
  }

  static async create(data) {
    try {
      const { data: result, error } = await supabase
        .from('categories')
        .insert([{
          name: data.name,
          description: data.description,
          color: data.color || '#6B7280',
          order_index: data.orderIndex || data.sortOrder || 0,
          barcode_sequence: data.barcodeSequence || 0,
          barcode_prefix_length: data.barcodePrefixLength || 3,
          barcode_enabled: data.barcodeEnabled !== false,
          category_code: data.categoryCode || 0,
          is_active: data.isActive !== false
        }])
        .select()
        .single();
      
      if (error) throw error;
      return new Category(result);
    } catch (error) {
      console.error('Category.create error:', error);
      throw error;
    }
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update({
          name: updateData.name,
          description: updateData.description,
          color: updateData.color,
          order_index: updateData.orderIndex || updateData.sortOrder,
          barcode_sequence: updateData.barcodeSequence,
          barcode_prefix_length: updateData.barcodePrefixLength,
          barcode_enabled: updateData.barcodeEnabled,
          category_code: updateData.categoryCode,
          is_active: updateData.isActive,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data ? new Category(data) : null;
    } catch (error) {
      console.error('Category.findByIdAndUpdate error:', error);
      throw error;
    }
  }

  static async findByIdAndDelete(id) {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Category.findByIdAndDelete error:', error);
      throw error;
    }
  }

  static async countDocuments(query = {}) {
    try {
      let supabaseQuery = supabase
        .from('categories')
        .select('id', { count: 'exact', head: true });

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }
      
      if (query.name) {
        supabaseQuery = supabaseQuery.eq('name', query.name);
      }

      const { count, error } = await supabaseQuery;
      
      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Category.countDocuments error:', error);
      throw error;
    }
  }

  static async distinct(field, query = {}) {
    try {
      let supabaseQuery = supabase
        .from('categories')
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
      console.error('Category.distinct error:', error);
      throw error;
    }
  }
}

module.exports = Category;
