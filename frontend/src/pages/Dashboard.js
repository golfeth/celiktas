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

const Dashboard = () => {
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

  return (
    <div className="space-y-6">
      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={handleRefresh}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Yenile
        </button>
      </div>

      {/* Stats Grid */}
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


      {/* Debug Mode */}
      {debugMode && (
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