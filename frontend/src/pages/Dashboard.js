import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingBag,
  RefreshCw,
  Users,
  Package
} from 'lucide-react';
import { customersAPI, productsAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { userRole } = useAuth();
  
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

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch customer stats
      let customerStats = { data: {} };
      let lowStockProducts = { data: { products: [] } };
      
      try {
        customerStats = await customersAPI.getStats({ _t: Date.now() });
      } catch (error) {
        console.error('Customer stats error:', error);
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
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    fetchDashboardData();
  };

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = "blue" }) => (
    <div className="bg-white rounded-lg shadow p-6">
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
                />
              </div>
            </div>
            
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hızlı İşlemler</h3>
              <p className="text-gray-600 mb-4">Müşteri yönetimi için gerekli tüm işlemleri buradan yapabilirsiniz.</p>
              <div className="flex space-x-4">
                <a href="/customers" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Müşteri Listesi
                </a>
                <a href="/customers" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                  Yeni Müşteri Ekle
                </a>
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
            
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hızlı İşlemler</h3>
              <p className="text-gray-600 mb-4">Stok yönetimi için gerekli tüm işlemleri buradan yapabilirsiniz.</p>
              <div className="flex space-x-4">
                <a href="/products" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                  Ürün Listesi
                </a>
                <a href="/categories" className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                  Kategori Yönetimi
                </a>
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
    </div>
  );
};

export default Dashboard;