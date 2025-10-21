import { useState, useEffect, useCallback } from 'react';
import { customersAPI, productsAPI, dashboardAPI, salesAPI } from '../utils/api';

const useDashboardData = (userRole, showError) => {
    // Ana dashboard state'leri
    const [stats, setStats] = useState({
        customers: {
            total: 0,
            newThisPeriod: 0,
            active: 0
        },
        products: {
            total: 0,
            lowStock: 0,
            outOfStock: 0,
            soldInPeriod: 0,
            newInPeriod: 0
        },
        sales: {
            period: 0,
            quantity: 0,
            total: 0,
            growth: 0
        }
    });

    // Admin dashboard için yeni state'ler
    const [dashboardData, setDashboardData] = useState({
        dailyCashFlow: {
            income: 0,
            expenses: 0,
            netFlow: 0,
            transactions: []
        },
        productProfits: {
            totalProfit: 0,
            profitMargin: 0,
            topProducts: []
        },
        revenue: {
            daily: 0,
            weekly: 0,
            monthly: 0,
            growth: 0
        },
        expenses: {
            daily: 0,
            weekly: 0,
            monthly: 0,
            categories: []
        },
        systemFlows: {
            sales: [],
            payments: [],
            transfers: [],
            returns: []
        }
    });

    // Elle beslenen servis verileri
    const [serviceData, setServiceData] = useState({
        income: [
            { id: 1, name: 'Servis Geliri', amount: 1350 },
            { id: 2, name: 'Diğer Gelir', amount: 750 }
        ],
        expenses: [
            { id: 1, name: 'Servis Gideri', amount: 3750 },
            { id: 2, name: 'Diğer Gider', amount: 1500 }
        ]
    });

    const [loading, setLoading] = useState(true);

    // Admin dashboard için özel veri çekme fonksiyonu
    const fetchAdminDashboardData = useCallback(async (dateRange, selectedDate, startDate, endDate) => {
        try {
            const dashboardResponse = await dashboardAPI.getDashboardSummary({
                dateRange: dateRange,
                selectedDate: selectedDate,
                startDate: startDate,
                endDate: endDate
            });
            const dashboardSummary = dashboardResponse.data;
            setDashboardData({
                dailyCashFlow: {
                    income: dashboardSummary.dailyCashFlow.income,
                    expenses: dashboardSummary.dailyCashFlow.expenses,
                    netFlow: dashboardSummary.dailyCashFlow.netFlow,
                    transactions: dashboardSummary.dailyCashFlow.transactions,
                    cashIncome: dashboardSummary.dailyCashFlow.cashIncome,
                    cashPaymentsIncome: dashboardSummary.dailyCashFlow.cashPaymentsIncome,
                    cashSalesIncome: dashboardSummary.dailyCashFlow.cashSalesIncome,
                    cashExpenses: dashboardSummary.dailyCashFlow.cashExpenses,
                    serviceExpenses: dashboardSummary.dailyCashFlow.serviceExpenses,
                },
                carSalesFlow: dashboardSummary.carSalesFlow,
                salesSummary: {
                    totalSalesAmount: dashboardSummary.salesSummary?.totalSalesAmount || 0,
                    totalCustomerBalance: dashboardSummary.salesSummary?.totalCustomerBalance || 0
                },
                productProfits: {
                    totalProfit: dashboardSummary.productProfits.totalProfit,
                    profitMargin: dashboardSummary.productProfits.profitMargin,
                    topProducts: dashboardSummary.productProfits.topProducts
                },
                revenue: {
                    daily: dashboardSummary.revenue.daily,
                    weekly: dashboardSummary.revenue.weekly,
                    monthly: dashboardSummary.revenue.monthly,
                    growth: dashboardSummary.revenue.growth
                },
                expenses: {
                    daily: dashboardSummary.expenses.daily,
                    weekly: dashboardSummary.expenses.weekly,
                    monthly: dashboardSummary.expenses.monthly,
                    categories: dashboardSummary.expenses.categories
                },
                systemFlows: {
                    sales: dashboardSummary.systemFlows.sales,
                    payments: dashboardSummary.systemFlows.payments,
                    transfers: dashboardSummary.systemFlows.transfers,
                    returns: dashboardSummary.systemFlows.returns
                }
            });
            setServiceData({
                income: dashboardSummary.serviceData.income.map(item => ({
                    id: item.id,
                    name: item.name,
                    amount: parseFloat(item.amount)
                })),
                expenses: dashboardSummary.serviceData.expenses.map(item => ({
                    id: item.id,
                    name: item.name,
                    amount: parseFloat(item.amount)
                }))
            });
        } catch (error) {
            console.error('Admin dashboard data fetch error:', error);
            showError('Admin dashboard verileri yüklenemedi: ' + (error.message || 'Bilinmeyen hata'));
        }
    }, [showError]);

    const fetchDashboardData = useCallback(async (dateFilter, selectedDate, startDate, endDate) => {
        try {
            setLoading(true);

            // Fetch customer stats
            let customerStats = { data: { totalCustomers: 0, newThisMonth: 0, activeCustomers: 0 } };
            let lowStockProducts = { data: { products: [] } };
            let salesStats = { data: { todaySales: 0, monthSales: 0, totalSales: 0 } };

            try {
                customerStats = await customersAPI.getStats({
                    dateRange: dateFilter,
                    selectedDate: selectedDate,
                    startDate: startDate,
                    endDate: endDate,
                    _t: Date.now()
                });
                console.log('Customer stats received:', customerStats);
            } catch (error) {
                console.error('Customer stats error:', error);
                showError('Müşteri istatistikleri yüklenemedi: ' + (error.message || 'Bilinmeyen hata'));
            }

            try {
                lowStockProducts = await productsAPI.getProductStats({
                    dateRange: dateFilter,
                    selectedDate: selectedDate,
                    startDate: startDate,
                    endDate: endDate
                });
            } catch (error) {
                console.error('Product stats error:', error);
            }

            try {
                salesStats = await salesAPI.getSalesStats({
                    dateRange: dateFilter,
                    selectedDate: selectedDate,
                    startDate: startDate,
                    endDate: endDate
                });
                console.log('Sales stats received:', salesStats);
            } catch (error) {
                console.error('Sales stats error:', error);
            }

            // Update stats
            const newStats = {
                customers: {
                    total: customerStats.data.totalCustomers || 0,
                    newThisPeriod: customerStats.data.newThisPeriod || 0,
                    active: customerStats.data.activeCustomers || 0,
                    processedToday: customerStats.data.processedCustomersToday || customerStats.data.activeCustomers || 0
                },
                products: {
                    total: lowStockProducts.data.total || 0,
                    lowStock: lowStockProducts.data.lowStock || 0,
                    outOfStock: lowStockProducts.data.outOfStock || 0,
                    soldInPeriod: lowStockProducts.data.soldInPeriod || 0,
                    newInPeriod: lowStockProducts.data.newInPeriod || 0
                },
                sales: {
                    period: salesStats.data.periodSales || 0,
                    quantity: salesStats.data.periodQuantity || 0,
                    total: salesStats.data.totalSales || 0,
                    growth: salesStats.data.growthRate || 0
                }
            };

            console.log('Setting dashboard stats:', newStats);
            setStats(prevStats => ({
                ...prevStats,
                ...newStats
            }));

            // Admin için ek veri çekme
            if (userRole === 'admin') {
                await fetchAdminDashboardData(dateFilter, selectedDate, startDate, endDate);
            }

        } catch (error) {
            console.error('Dashboard data fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, [showError, userRole, fetchAdminDashboardData]);

    return {
        stats,
        dashboardData,
        serviceData,
        loading,
        fetchDashboardData,
        fetchAdminDashboardData
    };
};

export default useDashboardData;
