import React, { useState, useEffect, useCallback } from 'react';
import { 
  RefreshCw, 
  TrendingUp, 
  ShoppingCart,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { transactionAPI } from '../utils/api';

const TransactionTracking = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  // State for date filtering
  const [dateFilter, setDateFilter] = useState('daily'); // daily, weekly, monthly
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  
  // State for transactions and sales
  const [balanceTransactions, setBalanceTransactions] = useState([]);
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState({
    payments: { count: 0, total: 0 },
    sales: { count: 0, total: 0 }
  });

  
  // Auto-refresh state
  const [refreshInterval, setRefreshInterval] = useState(null);

  // Filter transactions to show only paid balances
  const paidBalanceTransactions = balanceTransactions.filter(transaction => transaction.isPayment);

  // Since search is now handled by API, use the data directly
  const filteredBalanceTransactions = paidBalanceTransactions;
  const filteredSales = sales;

  // Calculate summary data
  const calculateSummary = useCallback(() => {
    const payments = paidBalanceTransactions;
    const salesData = sales;
    
    const paymentsTotal = payments.reduce((sum, transaction) => sum + transaction.amount, 0);
    const salesTotal = salesData.reduce((sum, sale) => sum + sale.amount, 0);
    
    setSummary({
      payments: { count: payments.length, total: paymentsTotal },
      sales: { count: salesData.length, total: salesTotal }
    });
  }, [paidBalanceTransactions, sales]);

  useEffect(() => {
    calculateSummary();
  }, [calculateSummary]);

  // Date formatting functions
  const formatDate = (date) => {
    const options = { 
      year: 'numeric', 
      month: 'long' 
    };
    return date.toLocaleDateString('tr-TR', options);
  };

  const formatDateShort = (date) => {
    const options = { 
      day: '2-digit', 
      month: '2-digit' 
    };
    return date.toLocaleDateString('tr-TR', options);
  };

  // Navigation functions
  const handlePreviousPeriod = () => {
    const newDate = new Date(currentDate);
    if (dateFilter === 'daily') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (dateFilter === 'weekly') {
      newDate.setDate(newDate.getDate() - 7);
    } else if (dateFilter === 'monthly') {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNextPeriod = () => {
    const newDate = new Date(currentDate);
    if (dateFilter === 'daily') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (dateFilter === 'weekly') {
      newDate.setDate(newDate.getDate() + 7);
    } else if (dateFilter === 'monthly') {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  // Fetch data from API - no search filters
  const fetchData = useCallback(async (showErrorToast = true) => {
    try {
      setLoading(true);
      
      const searchParams = {
        customerSearch: '',
        productSearch: ''
      };

      let data;
      
      switch (dateFilter) {
        case 'daily':
          data = await transactionAPI.getDailyData(currentDate, searchParams);
          break;
        case 'weekly':
          data = await transactionAPI.getWeeklyData(currentDate, searchParams);
          break;
        case 'monthly':
          data = await transactionAPI.getMonthlyData(currentDate, searchParams);
          break;
        default:
          data = await transactionAPI.getDailyData(currentDate, searchParams);
      }

      setBalanceTransactions(data.balanceTransactions);
      setSales(data.sales);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (showErrorToast) {
        showError('Veriler yüklenirken hata oluştu');
      }
      setBalanceTransactions([]);
      setSales([]);
    } finally {
      setLoading(false);
    }
  }, [currentDate, dateFilter]);


  const handleRefresh = () => {
    fetchData();
  };

  // Fetch data when component mounts or date filter changes
  useEffect(() => {
    fetchData();
  }, [currentDate, dateFilter]);



  // Auto-refresh effect - refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData(false); // Don't show error toast for auto-refresh
    }, 30000); // Refresh every 30 seconds
    
    setRefreshInterval(interval);
    
    return () => {
      clearInterval(interval);
      setRefreshInterval(null);
    };
  }, [fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [refreshInterval]);



  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Date Navigation */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePreviousPeriod}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <span className="text-lg font-medium text-gray-700 min-w-[120px] text-center">
                {dateFilter === 'daily' 
                  ? currentDate.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' })
                  : formatDate(currentDate)
                }
              </span>
              <button
                onClick={handleNextPeriod}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* Date Filter Buttons */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {[
                { key: 'daily', label: 'Günlük' },
                { key: 'weekly', label: 'Haftalık' },
                { key: 'monthly', label: 'Aylık' }
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => setDateFilter(filter.key)}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    dateFilter === filter.key
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Yenile"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Payments Card */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Ödemeler</h3>
                <p className="text-sm text-green-600 font-medium">
                  {summary.payments.count} işlem
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {summary.payments.total.toLocaleString('tr-TR', { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  })} ₺
                </p>
              </div>
            </div>
          </div>

          {/* Sales Card */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Satışlar</h3>
                <p className="text-sm text-blue-600 font-medium">
                  {summary.sales.count} satış
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {summary.sales.total.toLocaleString('tr-TR', { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  })} ₺
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

        {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side - Balance Transactions */}
        <div className="flex-1 bg-white border-r border-gray-200 p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Müşteri İşlemleri
            </h2>
          </div>
          
          
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>İşlemler yükleniyor...</p>
              </div>
            ) : filteredBalanceTransactions.length > 0 ? (
              filteredBalanceTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="font-medium text-gray-900">{transaction.customerName}</p>
                      <p className="text-sm text-gray-500">{transaction.brand} - {transaction.productName} - {transaction.model}</p>
                      <p className="text-sm text-gray-600">{transaction.transactionType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      transaction.transactionType.includes('Ödeme alındı') 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaction.transactionType.includes('Ödeme alındı') ? '-' : '+'}
                      {transaction.amount.toLocaleString('tr-TR', { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })} ₺
                    </p>
                    <p className="text-sm text-gray-500">{formatDateShort(new Date(transaction.date))}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Henüz ödeme alınmış işlem bulunmuyor</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Sales */}
        <div className="flex-1 bg-white p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Ürün Satışları
            </h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              Tümünü Gör
            </button>
          </div>
          
          
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>Satışlar yükleniyor...</p>
              </div>
            ) : filteredSales.length > 0 ? (
              filteredSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div>
                      <p className="font-medium text-gray-900">{sale.productName || sale.customerName}</p>
                      <p className="text-sm text-gray-600">{sale.salesId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">
                      {sale.amount.toLocaleString('tr-TR', { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })} ₺
                    </p>
                    <p className="text-sm text-gray-500">{formatDateShort(new Date(sale.date))}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Henüz satış işlemi bulunmuyor</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionTracking;
