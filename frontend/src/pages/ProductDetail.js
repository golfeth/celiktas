import React, { useState, useEffect, useCallback } from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { 
  ArrowLeft,
  Package, 
  ShoppingCart,
  TrendingUp,
  Calendar,
  Edit,
  Trash2
} from 'lucide-react';
import { productsAPI, salesAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate, useParams } from 'react-router-dom';

const ProductDetail = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const { productId } = useParams();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSalesModal, setShowSalesModal] = useState(false);
  const [salesHistory, setSalesHistory] = useState([]);
  const [salesStats, setSalesStats] = useState({
    totalSales: 0,
    totalQuantity: 0,
    totalRevenue: 0,
    averageSaleValue: 0
  });
  const [salesFilter, setSalesFilter] = useState('daily');
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    return today;
  });
  const [salesLoading, setSalesLoading] = useState(false);
  const [editingSale, setEditingSale] = useState(null);

  // Sales form state
  const [salesFormData, setSalesFormData] = useState({
    productId: productId || '',
    quantity: '',
    unitPrice: '',
    totalPrice: ''
  });

  // Reset sales form
  const resetSalesForm = useCallback(() => {
    setSalesFormData({
      productId: productId || '',
      quantity: '',
      unitPrice: '',
      totalPrice: ''
    });
    setEditingSale(null);
    setShowSalesModal(false);
  }, [productId]);

  // Fetch product details
  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getProduct(productId);
      setProduct(response.data);
      
      // Set default unit price
      setSalesFormData(prev => ({
        ...prev,
        unitPrice: response.data.price || ''
      }));
    } catch (error) {
      console.error('Fetch product error:', error);
      showError('Ürün bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [productId, showError]);


  // Fetch sales history for this product
  const fetchSalesHistory = useCallback(async () => {
    try {
      setSalesLoading(true);
      
      // Use date range for all filters
      const response = await salesAPI.getSalesHistory({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        productId: productId
      });

      // Get sales for this product (already filtered by API)
      const productSales = response.data.sales || [];
      setSalesHistory(productSales);
      
      // Calculate stats for this product
      const totalSales = productSales.length;
      const totalQuantity = productSales.reduce((sum, sale) => sum + (sale.quantity || 0), 0);
      const totalRevenue = productSales.reduce((sum, sale) => sum + (parseFloat(sale.total_price) || 0), 0);
      const averageSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;
      
      setSalesStats({
        totalSales,
        totalQuantity,
        totalRevenue,
        averageSaleValue
      });
    } catch (error) {
      console.error('Fetch sales history error:', error);
      showError('Satış geçmişi yüklenemedi');
    } finally {
      setSalesLoading(false);
    }
  }, [startDate, endDate, productId, showError]);

  // Handle filter change without page refresh
  const handleFilterChange = (newFilter) => {
    const today = new Date();
    let newStartDate = today;
    let newEndDate = today;
    
    // Set date range based on filter
    switch (newFilter) {
      case 'daily':
        newStartDate = new Date(today);
        newStartDate.setHours(0, 0, 0, 0);
        newEndDate = new Date(today);
        newEndDate.setHours(23, 59, 59, 999);
        break;
      case 'weekly':
        const weekStart = new Date(today);
        weekStart.setDate(weekStart.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);
        newStartDate = weekStart;
        const weekEnd = new Date(today);
        weekEnd.setHours(23, 59, 59, 999);
        newEndDate = weekEnd;
        break;
      case 'monthly':
        const monthStart = new Date(today);
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        newStartDate = monthStart;
        const monthEnd = new Date(today);
        monthEnd.setMonth(monthEnd.getMonth() + 1, 0);
        monthEnd.setHours(23, 59, 59, 999);
        newEndDate = monthEnd;
        break;
      default:
        // Default to daily
        newStartDate = new Date(today);
        newStartDate.setHours(0, 0, 0, 0);
        newEndDate = new Date(today);
        newEndDate.setHours(23, 59, 59, 999);
        break;
    }
    
    // Update state directly
    setSalesFilter(newFilter);
    setStartDate(newStartDate);
    setEndDate(newEndDate);
    
    // Update URL without refresh
    const url = new URL(window.location);
    url.searchParams.set('filter', newFilter);
    url.searchParams.set('startDate', newStartDate.toISOString().split('T')[0]);
    url.searchParams.set('endDate', newEndDate.toISOString().split('T')[0]);
    window.history.replaceState({}, '', url.toString());
  };

  // Handle start date change without page refresh
  const handleStartDateChange = (date) => {
    if (!date) return;
    
    // If new start date is after end date, update end date to start date
    if (date > endDate) {
      setStartDate(date);
      setEndDate(date);
      
      // Update URL without refresh
      const url = new URL(window.location);
      url.searchParams.set('startDate', date.toISOString().split('T')[0]);
      url.searchParams.set('endDate', date.toISOString().split('T')[0]);
      window.history.replaceState({}, '', url.toString());
    } else {
      setStartDate(date);
      
      // Update URL without refresh
      const url = new URL(window.location);
      url.searchParams.set('startDate', date.toISOString().split('T')[0]);
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Handle end date change without page refresh
  const handleEndDateChange = (date) => {
    if (!date) return;
    
    // If new end date is before start date, update start date to end date
    if (date < startDate) {
      setStartDate(date);
      setEndDate(date);
      
      // Update URL without refresh
      const url = new URL(window.location);
      url.searchParams.set('startDate', date.toISOString().split('T')[0]);
      url.searchParams.set('endDate', date.toISOString().split('T')[0]);
      window.history.replaceState({}, '', url.toString());
    } else {
      setEndDate(date);
      
      // Update URL without refresh
      const url = new URL(window.location);
      url.searchParams.set('endDate', date.toISOString().split('T')[0]);
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Handle sales form input change
  const handleSalesInputChange = (e) => {
    const { name, value } = e.target;
    setSalesFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Calculate total price when quantity or unit price changes
    if (name === 'quantity' || name === 'unitPrice') {
      const quantity = name === 'quantity' ? parseFloat(value) || 0 : parseFloat(salesFormData.quantity) || 0;
      const unitPrice = name === 'unitPrice' ? parseFloat(value) || 0 : parseFloat(salesFormData.unitPrice) || 0;
      const totalPrice = (quantity * unitPrice).toFixed(2);
      
      setSalesFormData(prev => ({
        ...prev,
        [name]: value,
        totalPrice: totalPrice
      }));
    }
  };

  // Handle edit sale
  const handleEditSale = (sale) => {
    setEditingSale(sale);
    setSalesFormData({
      productId: sale.product_id,
      quantity: sale.quantity.toString(),
      unitPrice: sale.unit_price.toString(),
      totalPrice: sale.total_price.toString()
    });
    setShowSalesModal(true);
  };

  // Handle delete sale
  const handleDeleteSale = async (saleId) => {
    if (!window.confirm('Bu satışı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      // Find the sale to get quantity for stock restoration
      const saleToDelete = salesHistory.find(sale => sale.id === saleId);
      if (!saleToDelete) {
        showError('Satış bulunamadı');
        return;
      }

      // Delete the sale
      await salesAPI.deleteSale(saleId);
      
      // Restore stock by adding back the sold quantity
      const newStock = product.stock + saleToDelete.quantity;
      await productsAPI.updateProduct(productId, { stock: newStock });

      showSuccess('Satış başarıyla silindi ve stok geri eklendi!');
      fetchProduct(); // Refresh product data
      fetchSalesHistory(); // Refresh sales history
    } catch (error) {
      console.error('Delete sale error:', error);
      showError('Satış silinemedi. Lütfen tekrar deneyin.');
    }
  };

  // Handle sales submission
  const handleSalesSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!product) {
        showError('Ürün bulunamadı');
        return;
      }

      const quantity = parseFloat(salesFormData.quantity);
      const unitPrice = parseFloat(salesFormData.unitPrice);
      const totalPrice = parseFloat(salesFormData.totalPrice);

      if (quantity <= 0) {
        showError('Miktar 0\'dan büyük olmalıdır');
        return;
      }

      if (unitPrice <= 0) {
        showError('Birim fiyat 0\'dan büyük olmalıdır');
        return;
      }

      if (editingSale) {
        // Update existing sale
        const quantityDifference = quantity - editingSale.quantity;
        const newStock = product.stock - quantityDifference;

        if (newStock < 0) {
          showError('Yeterli stok yok. Mevcut stok: ' + product.stock);
          return;
        }

        // Update the sale record
        await salesAPI.updateSale(editingSale.id, {
          quantity: quantity,
          unitPrice: unitPrice,
          totalPrice: totalPrice
        });

        // Update product stock
        await productsAPI.updateProduct(productId, { stock: newStock });

        showSuccess('Satış başarıyla güncellendi!');
      } else {
        // Create new sale
        if (quantity > product.stock) {
          showError('Yeterli stok yok. Mevcut stok: ' + product.stock);
          return;
        }

        const newStock = product.stock - quantity;

        await salesAPI.createSale({
          productId: productId,
          quantity: quantity,
          unitPrice: unitPrice,
          totalPrice: totalPrice,
          newStock: newStock
        }, user?.id);

        showSuccess('Satış başarıyla tamamlandı!');
      }

      resetSalesForm();
      fetchProduct(); // Refresh product data
      fetchSalesHistory(); // Refresh sales history
    } catch (error) {
      console.error('Sales error:', error);
      showError('Satış işlemi başarısız. Lütfen tekrar deneyin.');
    }
  };

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId, fetchProduct]);

  // Initialize state from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const filterParam = urlParams.get('filter');
    const startDateParam = urlParams.get('startDate');
    const endDateParam = urlParams.get('endDate');
    
    if (filterParam && ['daily', 'weekly', 'monthly'].includes(filterParam)) {
      setSalesFilter(filterParam);
    }
    
    if (startDateParam) {
      setStartDate(new Date(startDateParam));
    }
    
    if (endDateParam) {
      setEndDate(new Date(endDateParam));
    }
  }, []);

  useEffect(() => {
    if (productId) {
      fetchSalesHistory();
    }
  }, [productId, salesFilter, startDate, endDate, fetchSalesHistory]);

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Ürün bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Ürün Bulunamadı</h2>
          <p className="text-gray-600 mb-4">Aradığınız ürün mevcut değil veya silinmiş olabilir.</p>
          <button
            onClick={() => navigate('/products')}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Ürünlere Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/products')}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Geri
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{product.name}</h1>
              <p className="text-sm text-gray-500">{product.product_code || 'Ürün Kodu Yok'}</p>
            </div>
          </div>
          <button
            onClick={() => setShowSalesModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Satış Yap
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Product Info Cards */}
        <div className="px-4 sm:px-6 py-4 bg-white border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Mevcut Stok</dt>
                <dd className={`text-lg font-bold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock || 0}
                </dd>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-600">
                <span className="font-bold text-sm">₺</span>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Satış Fiyatı</dt>
                <dd className="text-lg font-bold text-gray-900">
                  ₺{(parseFloat(product.price) || 0).toFixed(2)}
                </dd>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Adet</dt>
                <dd className="text-lg font-bold text-gray-900">{salesStats.totalQuantity}</dd>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <span className="font-bold text-sm">₺</span>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Ciro</dt>
                <dd className="text-lg font-bold text-gray-900">
                  ₺{salesStats.totalRevenue.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </dd>
              </div>
            </div>
          </div>
        </div>

        {/* Sales History Section */}
        <div className="flex-1 bg-white">
          {/* Sales Filter */}
          <div className="px-4 sm:px-6 py-3 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Filtre:</label>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleFilterChange('daily')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      salesFilter === 'daily'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Günlük
                  </button>
                  <button
                    onClick={() => handleFilterChange('weekly')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      salesFilter === 'weekly'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Haftalık
                  </button>
                  <button
                    onClick={() => handleFilterChange('monthly')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      salesFilter === 'monthly'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Aylık
                  </button>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700">Başlangıç:</label>
                <DatePicker
                  selected={startDate}
                  onChange={handleStartDateChange}
                  maxDate={endDate}
                  dateFormat="dd/MM/yyyy"
                  locale={tr}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                />
              </div>
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700">Bitiş:</label>
                <DatePicker
                  selected={endDate}
                  onChange={handleEndDateChange}
                  minDate={startDate}
                  dateFormat="dd/MM/yyyy"
                  locale={tr}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                />
              </div>
            </div>
          </div>

          {/* Sales Table */}
          <div className="overflow-x-auto">
            {salesLoading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Satış geçmişi yükleniyor...</p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Tarih</th>
                    <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Miktar</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Birim Fiyat</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Toplam Fiyat</th>
                    <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {salesHistory.length > 0 ? (
                    salesHistory.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(sale.sale_date).toLocaleDateString('tr-TR')}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(sale.sale_date).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-center">
                          <div className="text-sm font-semibold text-gray-900">
                            {sale.quantity}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-right">
                          <div className="text-sm text-gray-900">
                            ₺{parseFloat(sale.unit_price).toFixed(2)}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-right">
                          <div className="text-sm font-bold text-green-600">
                            ₺{parseFloat(sale.total_price).toFixed(2)}
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-center">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleEditSale(sale)}
                              className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                              title="Düzenle"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteSale(sale.id)}
                              className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-1 focus:ring-red-500 transition-colors"
                              title="Sil"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-3 py-8 text-center text-gray-500">
                        <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p>Bu dönemde satış bulunmuyor</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Sales Modal */}
      {showSalesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <ShoppingCart className="h-6 w-6 text-white" />
                  <h2 className="text-xl font-semibold text-white">
                    {editingSale ? 'Satış Düzenle' : 'Satış Yap'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={resetSalesForm}
                  className="text-green-100 hover:text-white transition-colors"
                >
                  ×
                </button>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="max-h-[calc(95vh-120px)] overflow-y-auto">
              <form onSubmit={handleSalesSubmit} className="p-6">
                <div className="space-y-6">
                  {/* Product Info */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Ürün Bilgileri</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Ürün:</span>
                        <p className="text-gray-900">{product.name}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Mevcut Stok:</span>
                        <p className="text-gray-900">{product.stock}</p>
                      </div>
                    </div>
                  </div>

                  {/* Sales Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Miktar <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="quantity"
                        value={salesFormData.quantity}
                        onChange={handleSalesInputChange}
                        min="1"
                        max={product.stock}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Satış miktarı"
                      />
                    </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Birim Fiyat (₺) <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <span className="text-gray-500 sm:text-sm">₺</span>
                            </div>
                            <input
                              type="number"
                              name="unitPrice"
                              value={salesFormData.unitPrice}
                              onChange={handleSalesInputChange}
                              step="0.01"
                              min="0"
                              required
                              className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                              placeholder="0.00"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Toplam Fiyat (₺)
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <span className="text-gray-500 sm:text-sm">₺</span>
                            </div>
                            <input
                              type="number"
                              name="totalPrice"
                              value={salesFormData.totalPrice}
                              readOnly
                              className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-lg font-semibold text-green-600"
                            />
                          </div>
                        </div>

                  </div>

                  {/* Stock Info */}
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4 pt-8 mt-8 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={resetSalesForm}
                    className="px-8 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
                  >
                    {editingSale ? 'Satışı Güncelle' : 'Satış Yap'}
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

export default ProductDetail;
