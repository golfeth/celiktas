import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  User,
  Phone,
  MapPin,
  CreditCard,
  Package,
  Plus,
  Minus,
  Trash2,
  Search,
  X,
  Calendar,
  ShoppingCart,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { customersAPI, productsAPI } from '../utils/api';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Balance management
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [balanceFormData, setBalanceFormData] = useState({
    type: 'payment',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [amountInput, setAmountInput] = useState('');
  
  // Product operations
  const [showProductModal, setShowProductModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [productOperationData, setProductOperationData] = useState({
    type: 'sale',
    quantity: 1,
    notes: ''
  });
  
  // Balance transactions history
  const [balanceTransactions, setBalanceTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  // Helper functions for number formatting
  const formatNumberForDisplay = (value) => {
    if (value === null || value === undefined || isNaN(value)) return '0,00';
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const parseFormattedNumber = (formattedValue) => {
    if (!formattedValue) return 0;
    const cleanValue = formattedValue.replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(cleanValue);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Fetch customer details
  const fetchCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await customersAPI.getCustomer(id);
      setCustomer(response.data.customer);
    } catch (err) {
      console.error('Error fetching customer:', err);
      setError('Müşteri bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Fetch products for selection
  const fetchProducts = useCallback(async (searchTerm = '') => {
    try {
      const response = await productsAPI.getProducts({
        search: searchTerm,
        limit: 50,
        sortField: 'name',
        sortDirection: 'asc'
      });
      setProducts(response.data.products);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  }, []);

  // Fetch balance transactions
  const fetchBalanceTransactions = useCallback(async () => {
    try {
      setLoadingTransactions(true);
      const response = await customersAPI.getBalanceTransactions(id, { limit: 50 });
      setBalanceTransactions(response.data.transactions);
    } catch (err) {
      console.error('Error fetching balance transactions:', err);
      setBalanceTransactions([]);
    } finally {
      setLoadingTransactions(false);
    }
  }, [id]);

  // Load data on component mount
  useEffect(() => {
    fetchCustomer();
    fetchProducts();
    fetchBalanceTransactions();
  }, [fetchCustomer, fetchProducts, fetchBalanceTransactions]);

  // Handle balance form submission
  const handleBalanceSubmit = async (e) => {
    e.preventDefault();
    
    if (!balanceFormData.amount || !balanceFormData.description) {
      alert('Tutar ve açıklama alanları zorunludur');
      return;
    }

    try {
      await customersAPI.addBalanceTransaction(id, balanceFormData);
      alert('Bakiye işlemi başarıyla eklendi');
      
      // Reset form and close modal
      setBalanceFormData({
        type: 'payment',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
      setAmountInput('');
      setShowBalanceModal(false);
      
      // Refresh customer data and transactions
      fetchCustomer();
      fetchBalanceTransactions();
    } catch (err) {
      console.error('Balance transaction error:', err);
      alert('Bakiye işlemi eklenemedi: ' + (err.message || 'Bilinmeyen hata'));
    }
  };

  // Handle product operation submission
  const handleProductOperationSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedProducts.length === 0) {
      alert('Lütfen en az bir ürün seçin');
      return;
    }

    try {
      await customersAPI.addProductOperation(id, {
        ...productOperationData,
        products: selectedProducts
      });
      alert('Ürün işlemi başarıyla eklendi');
      
      // Reset form and close modal
      setSelectedProducts([]);
      setProductOperationData({
        type: 'sale',
        quantity: 1,
        notes: ''
      });
      setShowProductModal(false);
      
      // Refresh customer data
      fetchCustomer();
    } catch (err) {
      console.error('Product operation error:', err);
      alert('Ürün işlemi eklenemedi: ' + (err.message || 'Bilinmeyen hata'));
    }
  };

  // Handle amount input change
  const handleAmountChange = (e) => {
    const raw = e.target.value;
    const clean = raw.replace(/\./g, ',').replace(/[^0-9,]/g, '');
    const parts = clean.split(',');
    const value = parts[0] + (parts.length > 1 ? ',' + parts.slice(1).join('').slice(0, 2) : '');
    
    setAmountInput(value);
    const numeric = parseFormattedNumber(value);
    setBalanceFormData(prev => ({ ...prev, amount: numeric }));
  };

  const handleAmountBlur = () => {
    const numeric = parseFormattedNumber(amountInput);
    if (!isNaN(numeric)) {
      setAmountInput(formatNumberForDisplay(numeric));
    } else {
      setAmountInput('');
    }
  };

  // Handle product selection
  const handleProductSelect = (product) => {
    const isSelected = selectedProducts.find(p => p.id === product.id);
    if (isSelected) {
      setSelectedProducts(prev => prev.filter(p => p.id !== product.id));
    } else {
      setSelectedProducts(prev => [...prev, { ...product, quantity: 1 }]);
    }
  };

  // Handle product quantity change
  const handleProductQuantityChange = (productId, quantity) => {
    setSelectedProducts(prev => 
      prev.map(p => p.id === productId ? { ...p, quantity: parseInt(quantity) || 1 } : p)
    );
  };

  // Remove selected product
  const removeSelectedProduct = (productId) => {
    setSelectedProducts(prev => prev.filter(p => p.id !== productId));
  };

  // Search products
  const handleProductSearch = (e) => {
    setProductSearchTerm(e.target.value);
    fetchProducts(e.target.value);
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Müşteri bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Hata</h2>
          <p className="text-gray-600 mb-4">{error || 'Müşteri bulunamadı'}</p>
          <button
            onClick={() => navigate('/customers')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Müşteri Listesine Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/customers')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{customer.fullName}</h1>
              <p className="text-sm text-gray-500">Müşteri Detayları</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm text-gray-500">Mevcut Bakiye</p>
              <p className={`text-xl font-bold ${
                customer.balance > 0 ? 'text-red-600' : 
                customer.balance < 0 ? 'text-green-600' : 'text-gray-600'
              }`}>
                {formatNumberForDisplay(customer.balance)} ₺
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Genel Bakış', icon: User },
            { id: 'balance', label: 'Bakiye İşlemleri', icon: CreditCard },
            { id: 'products', label: 'Ürün İşlemleri', icon: Package },
            { id: 'history', label: 'İşlem Geçmişi', icon: Calendar }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'overview' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Customer Information Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Basic Info */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Temel Bilgiler</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Ad Soyad</p>
                    <p className="font-medium text-gray-900">{customer.fullName}</p>
                  </div>
                  {customer.customerCode && (
                    <div>
                      <p className="text-sm text-gray-500">Müşteri Kodu</p>
                      <p className="font-mono text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                        {customer.customerCode}
                      </p>
                    </div>
                  )}
                  {customer.tcNumber && (
                    <div>
                      <p className="text-sm text-gray-500">TC Kimlik No</p>
                      <p className="font-medium text-gray-900">{customer.tcNumber}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Info */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Phone className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">İletişim</h3>
                </div>
                <div className="space-y-3">
                  {customer.phone && (
                    <div>
                      <p className="text-sm text-gray-500">Telefon</p>
                      <p className="font-medium text-gray-900">{customer.phone}</p>
                    </div>
                  )}
                  {customer.email && (
                    <div>
                      <p className="text-sm text-gray-500">E-posta</p>
                      <p className="font-medium text-gray-900">{customer.email}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Address Info */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <MapPin className="h-5 w-5 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Adres</h3>
                </div>
                <div className="space-y-3">
                  {customer.address && (
                    <div>
                      <p className="text-sm text-gray-500">Adres</p>
                      <p className="font-medium text-gray-900">{customer.address}</p>
                    </div>
                  )}
                  {(customer.city || customer.district) && (
                    <div>
                      <p className="text-sm text-gray-500">Konum</p>
                      <p className="font-medium text-gray-900">
                        {[customer.district, customer.city].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Hızlı İşlemler</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setShowBalanceModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Bakiye Ekle</span>
                </button>
                <button
                  onClick={() => {
                    setBalanceFormData(prev => ({ ...prev, type: 'debt' }));
                    setShowBalanceModal(true);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                  <span>Bakiye Çıkar</span>
                </button>
                <button
                  onClick={() => setShowProductModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Ürün İşlemi</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'balance' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Bakiye İşlemleri</h3>
                <button
                  onClick={() => setShowBalanceModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Yeni İşlem</span>
                </button>
              </div>
              
              {/* Balance Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500">Mevcut Bakiye</p>
                  <p className={`text-2xl font-bold ${
                    customer.balance > 0 ? 'text-red-600' : 
                    customer.balance < 0 ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {formatNumberForDisplay(customer.balance)} ₺
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500">Toplam Alacak</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatNumberForDisplay(Math.max(0, customer.balance))} ₺
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500">Toplam Borç</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatNumberForDisplay(Math.abs(Math.min(0, customer.balance)))} ₺
                  </p>
                </div>
              </div>

              {/* Transactions List */}
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-4">İşlem Geçmişi</h4>
                {loadingTransactions ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-gray-500">İşlemler yükleniyor...</p>
                  </div>
                ) : balanceTransactions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Henüz bakiye işlemi bulunmuyor</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {balanceTransactions.map((transaction, index) => (
                      <div key={transaction.id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-full ${
                            transaction.type === 'payment' ? 'bg-green-100' : 'bg-red-100'
                          }`}>
                            {transaction.type === 'payment' ? (
                              <Plus className="h-4 w-4 text-green-600" />
                            ) : (
                              <Minus className="h-4 w-4 text-red-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{transaction.description}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(transaction.transaction_date || transaction.created_at).toLocaleDateString('tr-TR')}
                            </p>
                            {transaction.notes && (
                              <p className="text-xs text-gray-400">{transaction.notes}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${
                            transaction.type === 'payment' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {transaction.type === 'payment' ? '+' : '-'}{formatNumberForDisplay(transaction.amount)} ₺
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Ürün İşlemleri</h3>
                <button
                  onClick={() => setShowProductModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Yeni İşlem</span>
                </button>
              </div>
              
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Ürün işlem geçmişi burada görüntülenecek</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">İşlem Geçmişi</h3>
              
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Tüm işlem geçmişi burada görüntülenecek</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Balance Modal */}
      {showBalanceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {balanceFormData.type === 'payment' ? 'Bakiye Ekle' : 'Bakiye Çıkar'}
                </h2>
                <button
                  onClick={() => setShowBalanceModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <form onSubmit={handleBalanceSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">İşlem Türü</label>
                <select
                  value={balanceFormData.type}
                  onChange={(e) => setBalanceFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="payment">Ödeme Al</option>
                  <option value="debt">Satış</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tarih</label>
                <input
                  type="date"
                  value={balanceFormData.date}
                  onChange={(e) => setBalanceFormData(prev => ({ ...prev, date: e.target.value }))}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tutar</label>
                <div className="relative">
                  <input
                    type="text"
                    value={amountInput}
                    onChange={handleAmountChange}
                    onBlur={handleAmountBlur}
                    placeholder="0,00"
                    className="w-full pr-10 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right text-lg font-semibold"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-gray-500">₺</span>
                </div>
              </div>
              
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Güncel Bakiye:</p>
                <p className={`text-lg font-bold ${
                  customer.balance > 0 ? 'text-red-600' : 
                  customer.balance < 0 ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {formatNumberForDisplay(customer.balance)} ₺
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                <input
                  type="text"
                  value={balanceFormData.description}
                  onChange={(e) => setBalanceFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder={balanceFormData.type === 'payment' ? 'Ödeme açıklaması' : 'Satış açıklaması'}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
                <textarea
                  value={balanceFormData.notes}
                  onChange={(e) => setBalanceFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="İşlem hakkında notlar (opsiyonel)"
                />
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowBalanceModal(false)}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                >
                  {balanceFormData.type === 'payment' ? 'Ödeme Al' : 'Satış'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Selection Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Ürün Seçimi</h2>
                <button
                  onClick={() => setShowProductModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleProductOperationSubmit} className="space-y-6">
                {/* Product Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Ürün ara (isim, kod...)"
                    value={productSearchTerm}
                    onChange={handleProductSearch}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Selected Products */}
                {selectedProducts.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Seçilen Ürünler</h3>
                    <div className="space-y-2">
                      {selectedProducts.map(product => (
                        <div key={product.id} className="flex items-center justify-between bg-white rounded-lg p-3">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.product_code}</p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <input
                              type="number"
                              min="1"
                              value={product.quantity}
                              onChange={(e) => handleProductQuantityChange(product.id, e.target.value)}
                              className="w-20 px-2 py-1 border border-gray-200 rounded text-center"
                            />
                            <button
                              type="button"
                              onClick={() => removeSelectedProduct(product.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Product List */}
                <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                  {products.map(product => {
                    const isSelected = selectedProducts.find(p => p.id === product.id);
                    return (
                      <div
                        key={product.id}
                        onClick={() => handleProductSelect(product)}
                        className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                          isSelected ? 'bg-blue-50 border-blue-200' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.product_code} • {product.brand}</p>
                            <p className="text-sm text-gray-500">Stok: {product.stock}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">{formatNumberForDisplay(product.price)} ₺</p>
                            {isSelected && (
                              <CheckCircle className="h-5 w-5 text-blue-600 mt-1" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Operation Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">İşlem Türü</label>
                    <select
                      value={productOperationData.type}
                      onChange={(e) => setProductOperationData(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="sale">Satış</option>
                      <option value="return">İade</option>
                      <option value="exchange">Değişim</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
                    <input
                      type="text"
                      value={productOperationData.notes}
                      onChange={(e) => setProductOperationData(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="İşlem notları (opsiyonel)"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
                  >
                    İşlemi Tamamla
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

export default CustomerDetails;
