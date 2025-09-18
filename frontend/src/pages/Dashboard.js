import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingBag,
  RefreshCw,
  Users,
  Package,
  X,
  Phone,
  Mail,
  Calendar
} from 'lucide-react';
import { customersAPI, productsAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const Dashboard = () => {
  const { userRole } = useAuth();
  const { showSuccess, showError, showWarning, showInfo } = useNotification();
  
  const [stats, setStats] = useState({
    customers: {
      total: 0,
      newThisMonth: 0,
      active: 0
    },
    products: {
      total: 0,
      lowStock: 0,
      outOfStock: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [debugMode] = useState(false);
  const [showActiveCustomersModal, setShowActiveCustomersModal] = useState(false);
  const [activeCustomers, setActiveCustomers] = useState([]);
  const [loadingActiveCustomers, setLoadingActiveCustomers] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch customer stats
      let customerStats = { data: { totalCustomers: 0, newThisMonth: 0, activeCustomers: 0 } };
      let lowStockProducts = { data: { products: [] } };
      
      try {
        customerStats = await customersAPI.getStats({ _t: Date.now() });
        console.log('Customer stats received:', customerStats);
      } catch (error) {
        console.error('Customer stats error:', error);
        showError('Müşteri istatistikleri yüklenemedi: ' + (error.message || 'Bilinmeyen hata'));
      }
      
      try {
        lowStockProducts = await productsAPI.getLowStock();
      } catch (error) {
        console.error('Low stock products error:', error);
      }
      
      // Update stats
      setStats(prevStats => ({
        ...prevStats,
        customers: {
          total: customerStats.data.total || 0,
          newThisMonth: customerStats.data.newThisMonth || 0,
          active: customerStats.data.active || 0
        },
        products: {
          total: lowStockProducts.data.total || 0,
          lowStock: lowStockProducts.data.products?.length || 0,
          outOfStock: lowStockProducts.data.products?.filter(p => p.stock <= 0).length || 0
        }
      }));
      
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    fetchDashboardData();
  };

  const handleActiveCustomersClick = async () => {
    try {
      setLoadingActiveCustomers(true);
      const response = await customersAPI.getActiveCustomers(30);
      setActiveCustomers(response.data.customers);
      setShowActiveCustomersModal(true);
    } catch (error) {
      console.error('Error fetching active customers:', error);
      showError('Aktif müşteriler yüklenemedi');
    } finally {
      setLoadingActiveCustomers(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = "blue", onClick, clickable = false }) => (
    <div 
      className={`bg-white rounded-lg shadow p-6 ${clickable ? 'cursor-pointer hover:shadow-lg transition-shadow duration-200' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <div className={`flex items-center mt-1 text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {trendValue}
            </div>
          )}
          {clickable && (
            <p className="text-xs text-gray-500 mt-1">Detayları görmek için tıklayın</p>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Rol bazlı dashboard içeriği
  const getDashboardContent = () => {
    switch (userRole) {
      case 'admin':
        return (
          <div className="space-y-6">
            {/* Admin Dashboard - Tüm istatistikler */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Toplam Müşteri"
                value={stats.customers.total}
                icon={Users}
                color="blue"
              />
              <StatCard
                title="Bu Ay Yeni"
                value={stats.customers.newThisMonth}
                icon={TrendingUp}
                color="green"
              />
              <StatCard
                title="Toplam Ürün"
                value={stats.products.total}
                icon={Package}
                color="purple"
              />
              <StatCard
                title="Az Stoklu Ürün"
                value={stats.products.lowStock}
                icon={ShoppingBag}
                color="orange"
              />
            </div>
          </div>
        );
      
      case 'reception':
        return (
          <div className="space-y-6">
            {/* Müşteri Temsilcisi Dashboard - Sadece müşteri istatistikleri */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-blue-900 mb-4">Müşteri Yönetimi</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  title="Toplam Müşteri"
                  value={stats.customers.total}
                  icon={Users}
                  color="blue"
                />
                <StatCard
                  title="Bu Ay Yeni"
                  value={stats.customers.newThisMonth}
                  icon={TrendingUp}
                  color="green"
                />
                <StatCard
                  title="Aktif Müşteri"
                  value={stats.customers.active}
                  icon={Users}
                  color="purple"
                  onClick={handleActiveCustomersClick}
                  clickable={true}
                />
              </div>
            </div>
            
          </div>
        );
      
      case 'warehouse':
        return (
          <div className="space-y-6">
            {/* Depo Sorumlusu Dashboard - Sadece ürün istatistikleri */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-green-900 mb-4">Stok Yönetimi</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  title="Toplam Ürün"
                  value={stats.products.total}
                  icon={Package}
                  color="purple"
                />
                <StatCard
                  title="Az Stoklu Ürün"
                  value={stats.products.lowStock}
                  icon={ShoppingBag}
                  color="orange"
                />
                <StatCard
                  title="Tükenen Ürün"
                  value={stats.products.outOfStock}
                  icon={Package}
                  color="red"
                />
              </div>
            </div>
            
          </div>
        );
      
      default:
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Rol Tanımlanmamış</h3>
              <p className="text-gray-500">Kullanıcı rolünüz tanımlanmamış. Lütfen ayarlar sayfasından rolünüzü seçin.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Refresh Button - Sadece admin için */}
      {userRole === 'admin' && (
        <div className="flex justify-end">
          <button
            onClick={handleRefresh}
            className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Yenile
          </button>
        </div>
      )}

      {/* Rol bazlı dashboard içeriği */}
      {getDashboardContent()}

      {/* Debug Mode - Sadece admin için */}
      {debugMode && userRole === 'admin' && (
        <div className="bg-gray-100 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-2">Debug Information</h3>
          <pre className="text-xs text-gray-600 overflow-auto">
            {JSON.stringify(stats, null, 2)}
          </pre>
        </div>
      )}

      {/* Test Notifications - Sadece admin için */}
      {userRole === 'admin' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Bildirim Testi</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => showSuccess('Başarılı işlem!')}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Başarı Bildirimi
            </button>
            <button
              onClick={() => showError('Hata oluştu!')}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Hata Bildirimi
            </button>
            <button
              onClick={() => showWarning('Uyarı mesajı!')}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
            >
              Uyarı Bildirimi
            </button>
            <button
              onClick={() => showInfo('Bilgi mesajı!')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Bilgi Bildirimi
            </button>
          </div>
        </div>
      )}

      {/* Debug Stats - Sadece admin için */}
      {userRole === 'admin' && (
        <div className="bg-gray-100 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-2">Debug - Müşteri İstatistikleri</h3>
          <pre className="text-xs text-gray-600 overflow-auto">
            {JSON.stringify(stats, null, 2)}
          </pre>
          <div className="flex gap-2">
            <button
              onClick={fetchDashboardData}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Verileri Yenile
            </button>
            <button
              onClick={async () => {
                try {
                  const result = await customersAPI.testConnection();
                  console.log('Test connection result:', result);
                  if (result.error) {
                    showError('Bağlantı hatası: ' + result.error.message);
                  } else {
                    showSuccess(`Bağlantı başarılı! ${result.data?.length || 0} müşteri bulundu.`);
                  }
                } catch (error) {
                  showError('Test hatası: ' + error.message);
                }
              }}
              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
            >
              Bağlantıyı Test Et
            </button>
          </div>
        </div>
      )}

      {/* Active Customers Modal */}
      {showActiveCustomersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  Son 30 Gün İçinde İşlem Yapılan Müşteriler
                </h2>
                <button
                  onClick={() => setShowActiveCustomersModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {loadingActiveCustomers ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600">Yükleniyor...</span>
                </div>
              ) : activeCustomers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Son 30 gün içinde işlem yapılan müşteri bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeCustomers.map((customer) => (
                    <div key={customer.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                            {customer.phone && (
                              <div className="flex items-center">
                                <Phone className="h-4 w-4 mr-1" />
                                <span>{customer.phone}</span>
                              </div>
                            )}
                            {customer.email && (
                              <div className="flex items-center">
                                <Mail className="h-4 w-4 mr-1" />
                                <span>{customer.email}</span>
                              </div>
                            )}
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              <span>
                                Son işlem: {new Date(customer.lastOperationDate).toLocaleDateString('tr-TR')}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Bakiye</div>
                          <div className={`text-lg font-semibold ${customer.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {customer.balance?.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' }) || '0,00 ₺'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;