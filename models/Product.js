const { supabase } = require('../config/supabase');

class Product {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.barcode = data.barcode;
    this.price = data.price;
    this.cost = data.cost;
    this.stock = data.stock;
    this.minStock = data.min_stock;
    this.categoryId = data.category_id;
    this.season = data.season;
    this.size = data.size;
    this.color = data.color;
    this.brand = data.brand;
    this.supplier = data.supplier;
    this.imageUrl = data.image_url;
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
      name: this.name,
      description: this.description,
      barcode: this.barcode,
      price: this.price,
      cost: this.cost,
      stock: this.stock,
      minStock: this.minStock,
      category: this.categoryId,
      season: this.season,
      size: this.size,
      color: this.color,
      brand: this.brand,
      supplier: this.supplier,
      imageUrl: this.imageUrl,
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
        .from('products')
        .select(`
          *,
          category:categories(name)
        `);

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }
      
      if (query.category) {
        if (Array.isArray(query.category)) {
          supabaseQuery = supabaseQuery.in('category_id', query.category);
        } else {
          supabaseQuery = supabaseQuery.eq('category_id', query.category);
        }
      }
      
      if (query.season) {
        supabaseQuery = supabaseQuery.eq('season', query.season);
      }
      
      if (query.stock) {
        if (query.stock.$lte !== undefined) {
          supabaseQuery = supabaseQuery.lte('stock', query.stock.$lte);
        }
        if (query.stock.$gte !== undefined) {
          supabaseQuery = supabaseQuery.gte('stock', query.stock.$gte);
        }
      }
      
      if (query.$or) {
        // Handle OR queries for search
        const orConditions = query.$or.map(condition => {
          if (condition.name) {
            return `name.ilike.%${condition.name.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          if (condition.barcode) {
            return `barcode.ilike.%${condition.barcode.$regex.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}%`;
          }
          return null;
        }).filter(Boolean);
        
        if (orConditions.length > 0) {
          supabaseQuery = supabaseQuery.or(orConditions.join(','));
        }
      }

      // Apply pagination
      if (query.skip) {
        supabaseQuery = supabaseQuery.range(query.skip, query.skip + (query.limit || 10) - 1);
      } else if (query.limit) {
        supabaseQuery = supabaseQuery.limit(query.limit);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      
      return data.map(item => new Product(item));
    } catch (error) {
      console.error('Product.find error:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(*)
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data ? new Product(data) : null;
    } catch (error) {
      console.error('Product.findById error:', error);
      throw error;
    }
  }

  static async findOne(query) {
    try {
      let supabaseQuery = supabase
        .from('products')
        .select('*')
        .limit(1);

      // Apply filters
      if (query.name) {
        supabaseQuery = supabaseQuery.eq('name', query.name);
      }
      if (query.barcode) {
        supabaseQuery = supabaseQuery.eq('barcode', query.barcode);
      }
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }

      const { data, error } = await supabaseQuery;
      
      if (error) throw error;
      return data && data.length > 0 ? new Product(data[0]) : null;
    } catch (error) {
      console.error('Product.findOne error:', error);
      throw error;
    }
  }

  static async create(data) {
    try {
      const { data: result, error } = await supabase
        .from('products')
        .insert([{
          name: data.name,
          description: data.description,
          barcode: data.barcode,
          price: data.price || data.cashPrice || 0,
          cost: data.cost || data.costPrice || 0,
          stock: data.stock || data.currentStock || 0,
          min_stock: data.minStock || 0,
          category_id: data.category,
          season: data.season,
          size: data.size,
          color: data.color,
          brand: data.brand,
          supplier: data.supplier,
          image_url: data.imageUrl,
          is_active: data.isActive !== false,
          created_by: data.createdBy
        }])
        .select()
        .single();
      
      if (error) throw error;
      return new Product(result);
    } catch (error) {
      console.error('Product.create error:', error);
      throw error;
    }
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({
          name: updateData.name,
          description: updateData.description,
          barcode: updateData.barcode,
          price: updateData.price || updateData.cashPrice,
          cost: updateData.cost || updateData.costPrice,
          stock: updateData.stock || updateData.currentStock,
          min_stock: updateData.minStock,
          category_id: updateData.category,
          season: updateData.season,
          size: updateData.size,
          color: updateData.color,
          brand: updateData.brand,
          supplier: updateData.supplier,
          image_url: updateData.imageUrl,
          is_active: updateData.isActive,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data ? new Product(data) : null;
    } catch (error) {
      console.error('Product.findByIdAndUpdate error:', error);
      throw error;
    }
  }

  static async findByIdAndDelete(id) {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Product.findByIdAndDelete error:', error);
      throw error;
    }
  }

  static async countDocuments(query = {}) {
    try {
      let supabaseQuery = supabase
        .from('products')
        .select('id', { count: 'exact', head: true });

      // Apply filters
      if (query.isActive !== undefined) {
        supabaseQuery = supabaseQuery.eq('is_active', query.isActive);
      }
      
      if (query.category) {
        if (Array.isArray(query.category)) {
          supabaseQuery = supabaseQuery.in('category_id', query.category);
        } else {
          supabaseQuery = supabaseQuery.eq('category_id', query.category);
        }
      }
      
      if (query.season) {
        supabaseQuery = supabaseQuery.eq('season', query.season);
      }
      
      if (query.stock) {
        if (query.stock.$lte !== undefined) {
          supabaseQuery = supabaseQuery.lte('stock', query.stock.$lte);
        }
        if (query.stock.$gte !== undefined) {
          supabaseQuery = supabaseQuery.gte('stock', query.stock.$gte);
        }
      }

      const { count, error } = await supabaseQuery;
      
      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Product.countDocuments error:', error);
      throw error;
    }
  }
}

module.exports = Product;
