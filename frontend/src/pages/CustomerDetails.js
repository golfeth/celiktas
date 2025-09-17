import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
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
  X,
  AlertCircle,
  Edit,
  TrendingUp,
  Calendar,
  Banknote
} from 'lucide-react';
import { customersAPI } from '../utils/api';
import { useNotification } from '../contexts/NotificationContext';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showSuccess, showError, showWarning } = useNotification();
  
  // State management
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(() => {
    const tabFromUrl = searchParams.get('tab');
    return ['overview', 'products', 'balance', 'summary'].includes(tabFromUrl) ? tabFromUrl : 'overview';
  });
  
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
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingOperation, setEditingOperation] = useState(null);
  const [productOperations, setProductOperations] = useState([]);
  const [productFormData, setProductFormData] = useState({
    brand: '',
    productName: '',
    model: '',
    serialNumber: '',
    notes: ''
  });
  
  // Balance transactions history
  const [balanceTransactions, setBalanceTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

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

  // Fetch product operations
  const fetchProductOperations = useCallback(async () => {
    try {
      const response = await customersAPI.getProductOperations(id, { limit: 100 });
      setProductOperations(response.data.operations);
    } catch (err) {
      console.error('Error fetching product operations:', err);
      setProductOperations([]);
    }
  }, [id]);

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

  // Handle delete balance transaction
  const handleDeleteBalanceTransaction = async (transactionId, transactionType, amount) => {
    const transactionTypeText = transactionType === 'payment' ? 'ödeme' : 'borç';
    const confirmMessage = `Bu ${transactionTypeText} işlemini (${amount} ₺) silmek istediğinizden emin misiniz? Bu işlem müşteri bakiyesini de güncelleyecektir.`;
    
    if (window.confirm(confirmMessage)) {
      try {
        await customersAPI.deleteBalanceTransaction(transactionId);
        showSuccess('Bakiye işlemi başarıyla silindi');
        // Refresh both balance transactions and customer data
        fetchBalanceTransactions();
        fetchCustomer();
      } catch (err) {
        console.error('Error deleting balance transaction:', err);
        showError('Bakiye işlemi silinemedi: ' + (err.message || 'Bilinmeyen hata'));
      }
    }
  };

  // Sync active tab with URL changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && ['overview', 'balance', 'products'].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  // Load data on component mount
  useEffect(() => {
    fetchCustomer();
    fetchProductOperations();
    fetchBalanceTransactions();
  }, [fetchCustomer, fetchProductOperations, fetchBalanceTransactions]);

  // Handle balance form submission
  const handleBalanceSubmit = async (e) => {
    e.preventDefault();
    
    if (!balanceFormData.amount || !balanceFormData.description) {
      showWarning('Tutar ve açıklama alanları zorunludur');
      return;
    }

    try {
      await customersAPI.addBalanceTransaction(id, balanceFormData);
      showSuccess('Bakiye işlemi başarıyla eklendi');
      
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
      showError('Bakiye işlemi eklenemedi: ' + (err.message || 'Bilinmeyen hata'));
    }
  };

  // Handle product operation submission
  const handleProductOperationSubmit = async (e) => {
    e.preventDefault();
    
    console.log('Form submitted with data:', productFormData);
    console.log('Customer ID:', id);
    
    if (!productFormData.brand || !productFormData.productName) {
      showWarning('Marka ve ürün adı alanları zorunludur');
      return;
    }

    try {
      if (editingOperation) {
        // Güncelleme
        console.log('Updating operation:', editingOperation.id);
        await customersAPI.updateProductOperation(editingOperation.id, productFormData);
        showSuccess('Ürün işlemi başarıyla güncellendi');
        setShowEditModal(false);
      } else {
        // Yeni ekleme
        console.log('Adding new operation for customer:', id);
        await customersAPI.addProductOperation(id, productFormData);
        showSuccess('Ürün işlemi başarıyla eklendi');
        setShowProductModal(false);
      }
      
      // Reset form and close modals
      setProductFormData({
        brand: '',
        productName: '',
        model: '',
        serialNumber: '',
        notes: ''
      });
      setEditingOperation(null);
      
      // Refresh product operations and customer data
      fetchProductOperations();
      fetchCustomer();
    } catch (err) {
      console.error('Product operation error:', err);
      showError('Ürün işlemi işlenemedi: ' + (err.message || 'Bilinmeyen hata'));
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

  // Handle product form input change
  const handleProductFormChange = (e) => {
    const { name, value } = e.target;
    setProductFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle edit operation
  const handleEditOperation = (operation) => {
    setEditingOperation(operation);
    setProductFormData({
      brand: operation.brand,
      productName: operation.productName,
      model: operation.model || '',
      serialNumber: operation.serialNumber || '',
      notes: operation.notes || ''
    });
    setShowEditModal(true);
  };

  // Handle delete operation
  const handleDeleteOperation = async (operationId) => {
    if (window.confirm('Bu işlemi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
      try {
        await customersAPI.deleteProductOperation(operationId);
        showSuccess('İşlem başarıyla silindi');
        fetchProductOperations();
      } catch (err) {
        console.error('Delete operation error:', err);
        showError('İşlem silinemedi: ' + (err.message || 'Bilinmeyen hata'));
      }
    }
  };

  // Handle modal close
  const handleCloseModals = () => {
    setShowProductModal(false);
    setShowEditModal(false);
    setEditingOperation(null);
    setProductFormData({
      brand: '',
      productName: '',
      model: '',
      serialNumber: '',
      notes: ''
    });
  };

  // Handle product name double click to open operations page
  const handleProductNameDoubleClick = (operation) => {
    // Navigate to product operations page
    navigate(`/customers/${id}/products/${operation.id}`);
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
            { id: 'overview', label: 'Müşteri Bilgisi', icon: User },
            { id: 'products', label: 'Ürün İşlemleri', icon: Package },
            { id: 'balance', label: 'Bakiye İşlemleri', icon: CreditCard },
            { id: 'summary', label: 'Genel Özet', icon: TrendingUp }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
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
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Customer Header Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-6">
                  <div className="p-4 bg-gray-50 rounded-full">
                    <User className="h-12 w-12 text-gray-600" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{customer.fullName}</h1>
                    <div className="flex items-center space-x-6 text-gray-600">
                      {customer.tcNumber && (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">TC:</span>
                          <span className="font-mono text-gray-800">{customer.tcNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Mevcut Bakiye</p>
                    <p className={`text-3xl font-bold ${
                      customer.balance > 0 ? 'text-red-600' : 
                      customer.balance < 0 ? 'text-green-600' : 'text-gray-900'
                    }`}>
                      {formatNumberForDisplay(customer.balance)} ₺
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Contact Information */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">İletişim Bilgileri</h3>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  {customer.phone && (
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <Phone className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Telefon</p>
                        <p className="font-semibold text-gray-900 text-lg">{customer.phone}</p>
                      </div>
                    </div>
                  )}
                  {customer.email && (
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <svg className="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">E-posta</p>
                        <p className="font-semibold text-gray-900 text-lg">{customer.email}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Adres Bilgileri</h3>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  {customer.address && (
                    <div className="flex items-start space-x-4">
                      <div className="p-2 bg-gray-100 rounded-lg mt-1">
                        <MapPin className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-500">Adres</p>
                        <p className="font-semibold text-gray-900 text-lg leading-relaxed">{customer.address}</p>
                      </div>
                    </div>
                  )}
                  {(customer.city || customer.district) && (
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <svg className="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Konum</p>
                        <p className="font-semibold text-gray-900 text-lg">
                          {[customer.district, customer.city].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Toplam Alacak</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatNumberForDisplay(Math.max(0, customer.balance))} ₺
                    </p>
                  </div>
                  <div className="p-3 bg-gray-100 rounded-full">
                    <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Toplam Borç</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatNumberForDisplay(Math.abs(Math.min(0, customer.balance)))} ₺
                    </p>
                  </div>
                  <div className="p-3 bg-gray-100 rounded-full">
                    <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Kayıt Tarihi</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {new Date(customer.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-100 rounded-full">
                    <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {activeTab === 'products' && (
          <div className="w-full space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Ürün İşlemleri</h3>
                  <button
                    onClick={() => setShowProductModal(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Yeni Ürün</span>
                  </button>
                </div>
              </div>
              
              {/* Table */}
              <div className="overflow-x-auto">
                {productOperations.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Henüz ürün işlemi bulunmuyor</p>
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tarih
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Marka
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ürün Adı
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Model
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Seri No
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                          İşlemler
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {productOperations.map((operation, index) => (
                        <tr 
                          key={operation.id || index} 
                          className="hover:bg-gray-50 cursor-pointer transition-colors"
                          onDoubleClick={() => handleProductNameDoubleClick(operation)}
                          title="Çift tıklayarak işlemler sayfasını açın"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(operation.date).toLocaleDateString('tr-TR')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {operation.brand}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {operation.productName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {operation.model || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {operation.serialNumber || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center space-x-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditOperation(operation);
                                }}
                                className="inline-flex items-center p-1 border border-transparent text-xs font-medium rounded text-amber-700 bg-amber-100 hover:bg-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                                title="Düzenle"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteOperation(operation.id);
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
                )}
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
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500">Toplam Alacak</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatNumberForDisplay(Math.max(0, customer.balance))} ₺
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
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
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <p className={`font-bold ${
                              transaction.type === 'payment' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'payment' ? '+' : '-'}{formatNumberForDisplay(transaction.amount)} ₺
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteBalanceTransaction(transaction.id, transaction.type, transaction.amount)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="İşlemi sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Genel Özet Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Package className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Toplam Ürün</p>
                    <p className="text-2xl font-bold text-gray-900">{productOperations.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Banknote className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Mevcut Tutar</p>
                    <p className={`text-2xl font-bold ${
                      customer.balance > 0 ? 'text-red-600' : 
                      customer.balance < 0 ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {formatNumberForDisplay(customer.balance)} ₺
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Calendar className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Bu Ay İşlem</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {productOperations.filter(op => {
                        const opDate = new Date(op.date);
                        const now = new Date();
                        return opDate.getMonth() === now.getMonth() && opDate.getFullYear() === now.getFullYear();
                      }).length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Toplam İşlem</p>
                    <p className="text-2xl font-bold text-gray-900">{balanceTransactions.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Son İşlemler Timeline */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Son İşlemler</h3>
              <div className="space-y-4">
                {[...productOperations, ...balanceTransactions]
                  .sort((a, b) => new Date(b.date || b.transaction_date || b.created_at) - new Date(a.date || a.transaction_date || a.created_at))
                  .slice(0, 10)
                  .map((item, index) => (
                    <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className={`p-2 rounded-full ${
                        item.operationType ? 'bg-blue-100' : 
                        item.type === 'payment' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {item.operationType ? (
                          <Package className="h-4 w-4 text-blue-600" />
                        ) : item.type === 'payment' ? (
                          <Plus className="h-4 w-4 text-green-600" />
                        ) : (
                          <Minus className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {item.operationType ? `${item.brand} - ${item.productName}` : item.description}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(item.date || item.transaction_date || item.created_at).toLocaleDateString('tr-TR')} - 
                          {new Date(item.date || item.transaction_date || item.created_at).toLocaleTimeString('tr-TR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        {item.amount && (
                          <p className={`font-bold ${
                            item.type === 'payment' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {item.type === 'payment' ? '+' : '-'}{formatNumberForDisplay(item.amount)} ₺
                          </p>
                        )}
                        {item.operationType && (
                          <p className="text-sm text-gray-500">Ürün İşlemi</p>
                        )}
                      </div>
                    </div>
                  ))}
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
              
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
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

      {/* Product Operation Modal */}
      {(showProductModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingOperation ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
                </h2>
                <button
                  onClick={handleCloseModals}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleProductOperationSubmit} className="space-y-6">
                {/* Ürün Bilgileri */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Ürün Bilgileri</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Marka <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="brand"
                        value={productFormData.brand}
                        onChange={handleProductFormChange}
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ürün markası"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ürün Adı <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="productName"
                        value={productFormData.productName}
                        onChange={handleProductFormChange}
                        required
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ürün adı"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                      <input
                        type="text"
                        name="model"
                        value={productFormData.model}
                        onChange={handleProductFormChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ürün modeli"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seri No</label>
                      <input
                        type="text"
                        name="serialNumber"
                        value={productFormData.serialNumber}
                        onChange={handleProductFormChange}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Seri numarası"
                      />
                    </div>
                  </div>
                </div>

                {/* Notlar */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Notlar</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Notları</label>
                    <textarea
                      name="notes"
                      value={productFormData.notes}
                      onChange={handleProductFormChange}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="Ürün hakkında notlar (opsiyonel)"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModals}
                    className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
                  >
                    {editingOperation ? 'Güncelle' : 'Kaydet'}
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
