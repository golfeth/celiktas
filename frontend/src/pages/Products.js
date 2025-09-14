import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  AlertTriangle
} from 'lucide-react';
import { productsAPI, categoriesAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

// Not: Kategori kodları artık backend'de yönetiliyor



const Products = () => {
  const { isAuthenticated, user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filters, setFilters] = useState({
    categories: [],
    brands: []
  });
  const [showLowStock, setShowLowStock] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Form state for textile products
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    brand: '',
    costPrice: '',
    salesPrice: '',
    currentStock: ''
  });

  // Reset form - tanımlamayı erken yapalım
  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      category: '',
      brand: '',
      costPrice: '',
      salesPrice: '',
      currentStock: ''
    });
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedProduct(null);
  }, []);

  // Debounced search
  const searchTimeoutRef = useRef(null);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  // Debounce search term
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        search: debouncedSearchTerm,
        category: selectedCategory,
        lowStock: showLowStock
      };

      const response = await productsAPI.getProducts(params);
      console.log('Products response:', response.data.products);
      setProducts(response.data.products);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      console.error('Fetch products error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error(error.response?.data?.message || 'Ürünler yüklenemedi. Lütfen tekrar deneyin.', { duration: 4000 });
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearchTerm, selectedCategory, showLowStock]);

  // Fetch filter options
  const fetchFilters = async () => {
    try {
      const response = await productsAPI.getFilterOptions();
      setFilters(response.data);
    } catch (error) {
      console.error('Fetch filters error:', error);
      // Hata durumunda varsayılan değerler
      setFilters({
        categories: [],
        brands: []
      });
    }
  };

  // Handle escape key to close modals
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (showAddModal || showEditModal) {
          resetForm();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showAddModal, showEditModal, resetForm]);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      console.log('Kategoriler yükleniyor...');
      const response = await categoriesAPI.getAll();
      console.log('Kategoriler API response:', response);
      
      // API response yapısını kontrol et
      const categoriesData = response.data.categories || response.data || [];
      console.log('Kategoriler data:', categoriesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Kategoriler yüklenirken hata:', error);
      console.error('Error response:', error.response?.data);
      
      // Handle authentication errors
      if (error.response?.status === 401) {
        console.log('Authentication error - user might need to login again');
        // The API interceptor should handle this automatically
        return;
      }
      
      setCategories([]); // Hata durumunda boş array
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchFilters();
    fetchCategories();
  }, []);

  // Refetch categories when user becomes authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (showEditModal && selectedProduct) {
        await productsAPI.updateProduct(selectedProduct.id, formData, user?.id);
        console.log('Ürün bilgileri başarıyla güncellendi!', { duration: 3000 });
      } else {
        await productsAPI.createProduct(formData, user?.id);
        console.log('Yeni ürün başarıyla eklendi!', { duration: 3000 });
      }
      
      resetForm();
      fetchProducts();
      fetchFilters(); // Refresh filters in case new options were added
    } catch (error) {
      console.error('Product operation error:', error);
      console.error('Error response:', error.response?.data);
      
      let message = 'İşlem başarısız';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.response?.data?.error) {
        message = `${error.response.data.error}: ${error.response.data.message || ''}`;
      } else if (error.message) {
        message = error.message;
      }
      
      console.error(`${message}`, { duration: 4000 });
    }
  };

  // Handle delete
  const handleDelete = async (productId) => {
    if (window.confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
      try {
        await productsAPI.deleteProduct(productId);
        console.log('Ürün başarıyla silindi', { duration: 3000 });
        fetchProducts();
      } catch (error) {
        console.error('Ürün silinemedi. Lütfen tekrar deneyin.', { duration: 4000 });
      }
    }
  };

  // Handle edit
  const handleEdit = (product) => {
    try {
      setSelectedProduct(product);
    setFormData({
      name: product.name || '',
      category: product.category?.name || product.category || '',
      brand: product.brand || '',
      costPrice: product.costPrice || '',
      salesPrice: product.salesPrice || product.cashPrice || product.creditPrice || '',
      currentStock: product.currentStock || ''
    });

      setShowEditModal(true);
    } catch (error) {
      console.error('Ürün düzenleme hatası:', error);
      console.error('Ürün düzenleme sırasında bir hata oluştu. Lütfen tekrar deneyin.', { duration: 4000 });
    }
  };

  // Handle input change
  const handleInputChange = (e) => {
    try {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));

    } catch (error) {
      console.error('Input değişiklik hatası:', error);
    }
  };






  // Calculate stats
  const calculateStats = () => {
    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.currentStock <= 0).length;
    const totalValue = products.reduce((sum, p) => sum + (p.currentStock * (parseFloat(p.costPrice) || 0)), 0);
    
    return {
      totalProducts,
      lowStockProducts,
      totalValue
    };
  };

  const stats = calculateStats();

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Action Buttons */}
      <div className="px-4 sm:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex flex-col sm:flex-row sm:justify-end sm:items-center gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Yeni Ürün
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Stats Cards */}
        <div className="px-4 sm:px-6 py-3 bg-white border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Ürün</dt>
                <dd className="text-lg font-bold text-gray-900">{stats.totalProducts}</dd>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Stok Dışı</dt>
                <dd className="text-lg font-bold text-gray-900">{stats.lowStockProducts}</dd>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-600">
                <span className="font-bold text-sm">₺</span>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Değer</dt>
                <dd className="text-lg font-bold text-gray-900">{stats.totalValue.toFixed(2)} ₺</dd>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="px-4 sm:px-6 py-3 bg-white border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Ürün ara (isim, barkod...)"
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div>
              <select
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">Tüm Kategoriler</option>
                {filters.categories && filters.categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showLowStock}
                  onChange={(e) => setShowLowStock(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700 whitespace-nowrap">Stok Dışı</span>
              </label>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="flex-1 bg-white laptop-optimized-table">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Ürünler yükleniyor...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Ürün Adı
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Barkod
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Marka
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Alış Fiyatı
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Satış Fiyatı
                    </th>
                    <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Stok
                    </th>
                    <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider w-24">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 laptop-table-row"
                    >
                      {/* Ürün Adı */}
                      <td className="px-3 py-2 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                        </div>
                      </td>


                      {/* Kategori */}
                      <td className="px-3 py-2 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {product.category?.name || product.category || '-'}
                        </div>
                      </td>

                      {/* Marka */}
                      <td className="px-3 py-2 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {product.brand || '-'}
                        </div>
                      </td>

                      {/* Alış Fiyatı */}
                      <td className="px-3 py-2 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(parseFloat(product.costPrice) || 0).toFixed(2)} ₺
                        </div>
                      </td>

                      {/* Satış Fiyatı */}
                      <td className="px-3 py-2 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          {(parseFloat(product.salesPrice || product.cashPrice || product.creditPrice) || 0).toFixed(2)} ₺
                        </div>
                        {product.costPrice && (product.salesPrice || product.cashPrice || product.creditPrice) && parseFloat(product.costPrice) > 0 && (
                          <div className="text-xs text-green-600">
                            +{((parseFloat(product.salesPrice || product.cashPrice || product.creditPrice) - parseFloat(product.costPrice)) / parseFloat(product.costPrice) * 100).toFixed(1)}%
                          </div>
                        )}
                      </td>

                      {/* Stok */}
                      <td className="px-3 py-2 whitespace-nowrap text-center">
                        <div className={`text-sm font-bold ${
                          product.currentStock > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {product.currentStock || 0}
                        </div>
                        {product.currentStock <= 0 && (
                          <div className="text-xs text-red-500">Stok Dışı</div>
                        )}
                      </td>
                      {/* İşlemler */}
                      <td className="px-3 py-2 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(product);
                            }}
                            className="inline-flex items-center p-1 border border-transparent text-xs font-medium rounded text-amber-700 bg-amber-100 hover:bg-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                            title="Düzenle"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(product.id);
                            }}
                            className="inline-flex items-center p-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-1 focus:ring-red-500 transition-colors"
                            title="Sil"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 sm:px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Önceki
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sonraki
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-gray-600">
                  Sayfa <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-1.5 rounded-l border border-gray-300 bg-white text-xs font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Önceki
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-1.5 rounded-r border border-gray-300 bg-white text-xs font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sonraki
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[95vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Package className="h-6 w-6 text-white" />
                  <h2 className="text-xl font-semibold text-white">
                    {showEditModal ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-blue-100 hover:text-white transition-colors"
                >
                  ×
                </button>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="max-h-[calc(95vh-120px)] overflow-y-auto">
              <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Sol Kolon - Ürün Bilgileri */}
                  <div className="space-y-6">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-6 flex items-center">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                        Ürün Bilgileri
                      </h3>
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ürün Adı <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Kategori <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <select
                              name="category"
                              value={formData.category}
                              onChange={handleInputChange}
                              required
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                            >
                              <option value="">Kategori Seçin</option>
                              {Array.isArray(categories) && categories.length > 0 ? (
                                categories.map(category => (
                                  <option key={category.id || category.name} value={category.name}>
                                    {category.name}
                                  </option>
                                ))
                              ) : (
                                <option disabled>
                                  {loadingCategories ? 'Kategoriler yükleniyor...' : 'Henüz kategori yok'}
                                </option>
                              )}
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Marka</label>
                          <input
                            type="text"
                            name="brand"
                            value={formData.brand}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            list="brands"
                          />
                          <datalist id="brands">
                            {filters.brands && filters.brands.map(brand => (
                              <option key={brand} value={brand} />
                            ))}
                          </datalist>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sağ Kolon - Fiyat ve Stok */}
                  <div className="space-y-6">
                    <div className="bg-green-50 rounded-lg p-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-6 flex items-center">
                        <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                        Fiyat ve Stok Bilgileri
                      </h3>
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Alış Fiyatı (₺)</label>
                            <input
                              type="number"
                              step="0.01"
                              name="costPrice"
                              value={formData.costPrice}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Satış Fiyatı (₺)</label>
                            <input
                              type="number"
                              step="0.01"
                              name="salesPrice"
                              value={formData.salesPrice}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Mevcut Stok</label>
                          <input
                            type="number"
                            name="currentStock"
                            value={formData.currentStock}
                            onChange={handleInputChange}
                            min="0"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4 pt-8 mt-8 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-8 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                  >
                    {showEditModal ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};

export default Products;
