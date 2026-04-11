import { useState, useEffect, useCallback } from 'react';
import { dashboardAPI } from '../utils/api';
import serviceDataService from '../services/serviceDataService';

const useDashboardModals = (
    userRole,
    startDate,
    endDate,
    dashboardData,
    serviceData,
    showSuccess,
    showError,
    fetchAdminDashboardData
) => {
    // Modal state'leri
    const [showActiveCustomersModal, setShowActiveCustomersModal] = useState(false);
    const [showExpenseListModal, setShowExpenseListModal] = useState(false);
    const [showCashIncomeModal, setShowCashIncomeModal] = useState(false);
    const [showCashFlowModal, setShowCashFlowModal] = useState(false);
    const [showProfitModal, setShowProfitModal] = useState(false);
    const [showServiceDataModal, setShowServiceDataModal] = useState(false);
    const [showSoldQuantityModal, setShowSoldQuantityModal] = useState(false);
    const [showCarSoldQuantityModal, setShowCarSoldQuantityModal] = useState(false);

    // Veri state'leri
    const [soldProducts, setSoldProducts] = useState([]);
    const [loadingSoldProducts, setLoadingSoldProducts] = useState(false);
    const [carSoldProducts, setCarSoldProducts] = useState([]);
    const [loadingCarSoldProducts, setLoadingCarSoldProducts] = useState(false);

    // Service form state
    const [serviceFormDraft, setServiceFormDraft] = useState({ income: [], expenses: [] });
    const [serviceFormRemoved, setServiceFormRemoved] = useState({ income: [], expenses: [] });
    const [serviceFormDirty, setServiceFormDirty] = useState(false);
    const [savingServiceForm, setSavingServiceForm] = useState(false);

    // Cash expense state
    const [cashExpenseDraft, setCashExpenseDraft] = useState([]);
    const [cashExpenseRemoved, setCashExpenseRemoved] = useState([]);
    const [cashExpenseDirty, setCashExpenseDirty] = useState(false);
    const [savingCashExpenses, setSavingCashExpenses] = useState(false);
    const [cashExpenseModalLoading, setCashExpenseModalLoading] = useState(false);

    // Cash income state
    const [cashIncomeDraft, setCashIncomeDraft] = useState([]);
    const [cashIncomeRemoved, setCashIncomeRemoved] = useState([]);
    const [cashIncomeDirty, setCashIncomeDirty] = useState(false);
    const [savingCashIncome, setSavingCashIncome] = useState(false);
    const [cashIncomeModalLoading, setCashIncomeModalLoading] = useState(false);

    // Effects for data initialization
    useEffect(() => {
        if (showServiceDataModal && userRole === 'admin') {
            fetchAdminDashboardData(startDate, endDate);
        }
    }, [showServiceDataModal, userRole, startDate, endDate, fetchAdminDashboardData]);

    useEffect(() => {
        if (showServiceDataModal && serviceData && !serviceFormDirty) {
            setServiceFormDraft({
                income: (serviceData.income || []).map(item => ({ ...item, isNew: false })),
                expenses: (serviceData.expenses || []).map(item => ({ ...item, isNew: false }))
            });
            setServiceFormRemoved({ income: [], expenses: [] });
            setServiceFormDirty(false);
        }
    }, [showServiceDataModal, serviceData, serviceFormDirty]);

    useEffect(() => {
        if (showExpenseListModal && dashboardData.expenseData && !cashExpenseDirty) {
            setCashExpenseDraft(
                (dashboardData.expenseData || []).map(expense => ({
                    ...expense,
                    amount: expense.amount,
                    isNew: false
                }))
            );
            setCashExpenseRemoved([]);
            setCashExpenseDirty(false);
        }
    }, [showExpenseListModal, dashboardData.expenseData, cashExpenseDirty]);

    useEffect(() => {
        if (showCashIncomeModal && !cashIncomeDirty) {
            const loadCashIncome = async () => {
                setCashIncomeModalLoading(true);
                try {
                    const dateStr = startDate.getFullYear() + '-' + String(startDate.getMonth() + 1).padStart(2, '0') + '-' + String(startDate.getDate()).padStart(2, '0');
                    const response = await dashboardAPI.getCashIncome({ date: dateStr });
                    setCashIncomeDraft((response.data || []).map(item => ({
                        ...item,
                        isNew: false
                    })));
                    setCashIncomeRemoved([]);
                    setCashIncomeDirty(false);
                } catch (error) {
                    console.error('Cash income load error:', error);
                } finally {
                    setCashIncomeModalLoading(false);
                }
            };
            loadCashIncome();
        }
    }, [showCashIncomeModal, cashIncomeDirty, startDate]);

    // Handlers
    const fetchSoldProducts = useCallback(async () => {
        setLoadingSoldProducts(true);
        try {
            const response = await dashboardAPI.getSoldProductsQuantity({
                startDate: startDate,
                endDate: endDate
            });
            setSoldProducts(response.data || []);
        } catch (error) {
            console.error('Sold products fetch error:', error);
            setSoldProducts([]);
        } finally {
            setLoadingSoldProducts(false);
        }
    }, [startDate, endDate]);

    const handleSoldQuantityClick = async () => {
        setShowSoldQuantityModal(true);
        await fetchSoldProducts();
    };

    const fetchCarSoldProducts = useCallback(async () => {
        setLoadingCarSoldProducts(true);
        try {
            const response = await dashboardAPI.getCarSoldProductsQuantity({
                startDate: startDate,
                endDate: endDate
            });
            setCarSoldProducts(response.data || []);
        } catch (error) {
            console.error('Car sold products fetch error:', error);
            setCarSoldProducts([]);
        } finally {
            setLoadingCarSoldProducts(false);
        }
    }, [startDate, endDate]);

    const handleCarSoldQuantityClick = async () => {
        setShowCarSoldQuantityModal(true);
        await fetchCarSoldProducts();
    };

    // Service draft handlers
    const addServiceDraftItem = (type) => {
        const newId = Date.now();
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: [...(prev[type] || []), { id: newId, name: '', amount: 0, isNew: true }]
        }));
        setServiceFormDirty(true);
    };

    const removeServiceDraftItem = (type, id) => {
        setServiceFormDraft(prev => {
            const itemToRemove = prev[type]?.find(item => item.id === id);

            if (itemToRemove && !itemToRemove.isNew) {
                setServiceFormRemoved(prevRemoved => ({
                    ...prevRemoved,
                    [type]: [...(prevRemoved[type] || []), id]
                }));
            }

            return {
                ...prev,
                [type]: prev[type].filter(item => item.id !== id)
            };
        });
        setServiceFormDirty(true);
    };

    const handleServiceDraftChange = (type, id, field, value) => {
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: prev[type].map(item =>
                item.id === id ? { ...item, [field]: value } : item
            )
        }));
        setServiceFormDirty(true);
    };

    const handleSaveServiceData = async () => {
        setSavingServiceForm(true);
        try {
            const allRemovedItems = [
                ...serviceFormRemoved.income,
                ...serviceFormRemoved.expenses
            ];
            const validIncomeItems = serviceFormDraft.income.filter(item => item.name && parseFloat(item.amount || 0) > 0);
            const validExpenseItems = serviceFormDraft.expenses.filter(item => item.name && parseFloat(item.amount || 0) > 0);

            if (validIncomeItems.length === 0 && validExpenseItems.length === 0 && allRemovedItems.length === 0) {
                setShowServiceDataModal(false);
                setServiceFormDirty(false);
                return;
            }

            const result = await serviceDataService.saveServiceData({
                income: validIncomeItems,
                expenses: validExpenseItems,
                removed: allRemovedItems,
                date: startDate.getFullYear() + '-' + String(startDate.getMonth() + 1).padStart(2, '0') + '-' + String(startDate.getDate()).padStart(2, '0')
            });

            if (result.success) {
                showSuccess(result.message || 'Servis verileri kaydedildi');
                setShowServiceDataModal(false);
                setServiceFormDirty(false);
                await fetchAdminDashboardData(startDate, endDate);
            } else {
                showError('Servis verileri kaydedilemedi: ' + (result.error || 'Bilinmeyen hata'));
            }
        } catch (error) {
            console.error('Service data save error:', error);
            showError('Servis verileri kaydedilemedi: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingServiceForm(false);
        }
    };

    // Cash expense handlers
    const addCashExpenseDraft = () => {
        const newTempId = Date.now();
        setCashExpenseDraft(prev => [...(prev || []), {
            tempId: newTempId,
            description: '',
            amount: 0,
            isNew: true
        }]);
        setCashExpenseDirty(true);
    };

    const removeCashExpenseDraft = (id) => {
        setCashExpenseDraft(prev => {
            const itemToRemove = prev?.find(item => item.id === id || item.tempId === id);

            if (itemToRemove && !itemToRemove.isNew) {
                setCashExpenseRemoved(prevRemoved => [...(prevRemoved || []), itemToRemove.id]);
            }

            return prev.filter(item => item.id !== id && item.tempId !== id);
        });
        setCashExpenseDirty(true);
    };

    const handleCashExpenseDraftChange = (id, field, value) => {
        setCashExpenseDraft(prev => prev.map(expense =>
            expense.id === id || expense.tempId === id ? { ...expense, [field]: value } : expense
        ));
        setCashExpenseDirty(true);
    };

    const handleSaveCashExpenses = async () => {
        setSavingCashExpenses(true);
        try {
            const validExpenses = cashExpenseDraft.filter(expense => expense.description && expense.amount > 0);
            if (validExpenses.length === 0 && cashExpenseRemoved.length === 0) {
                setShowExpenseListModal(false);
                setCashExpenseDirty(false);
                return;
            }

            await dashboardAPI.saveCashExpenses({
                expenses: validExpenses,
                removed: cashExpenseRemoved,
                date: startDate.getFullYear() + '-' + String(startDate.getMonth() + 1).padStart(2, '0') + '-' + String(startDate.getDate()).padStart(2, '0')
            });

            showSuccess('Kasa giderleri kaydedildi');
            setShowExpenseListModal(false);
            setCashExpenseDirty(false);
            await fetchAdminDashboardData(startDate, endDate);
        } catch (error) {
            console.error('Cash expenses save error:', error);
            showError('Kasa giderleri kaydedilemedi: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingCashExpenses(false);
        }
    };

    // Cash income handlers
    const addCashIncomeDraft = () => {
        const newTempId = Date.now();
        setCashIncomeDraft(prev => [...(prev || []), {
            tempId: newTempId,
            description: '',
            amount: 0,
            isNew: true
        }]);
        setCashIncomeDirty(true);
    };

    const removeCashIncomeDraft = (id) => {
        setCashIncomeDraft(prev => {
            const itemToRemove = prev?.find(item => item.id === id || item.tempId === id);

            if (itemToRemove && !itemToRemove.isNew) {
                setCashIncomeRemoved(prevRemoved => [...(prevRemoved || []), itemToRemove.id]);
            }

            return prev.filter(item => item.id !== id && item.tempId !== id);
        });
        setCashIncomeDirty(true);
    };

    const handleCashIncomeDraftChange = (id, field, value) => {
        setCashIncomeDraft(prev => prev.map(income =>
            income.id === id || income.tempId === id ? { ...income, [field]: value } : income
        ));
        setCashIncomeDirty(true);
    };

    const handleSaveCashIncome = async () => {
        setSavingCashIncome(true);
        try {
            const validIncome = cashIncomeDraft.filter(income => income.description && income.amount > 0);
            if (validIncome.length === 0 && cashIncomeRemoved.length === 0) {
                setShowCashIncomeModal(false);
                setCashIncomeDirty(false);
                return;
            }

            await dashboardAPI.saveCashIncome({
                income: validIncome,
                removed: cashIncomeRemoved,
                date: startDate.getFullYear() + '-' + String(startDate.getMonth() + 1).padStart(2, '0') + '-' + String(startDate.getDate()).padStart(2, '0')
            });

            showSuccess('Kasa gelirleri kaydedildi');
            setShowCashIncomeModal(false);
            setCashIncomeDirty(false);
            await fetchAdminDashboardData(startDate, endDate);
        } catch (error) {
            console.error('Cash income save error:', error);
            showError('Kasa gelirleri kaydedilemedi: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingCashIncome(false);
        }
    };

    return {
        // Modal states
        showActiveCustomersModal, setShowActiveCustomersModal,
        showExpenseListModal, setShowExpenseListModal,
        showCashIncomeModal, setShowCashIncomeModal,
        showCashFlowModal, setShowCashFlowModal,
        showProfitModal, setShowProfitModal,
        showServiceDataModal, setShowServiceDataModal,
        showSoldQuantityModal, setShowSoldQuantityModal,
        showCarSoldQuantityModal, setShowCarSoldQuantityModal,

        // Data states
        soldProducts, loadingSoldProducts,
        carSoldProducts, loadingCarSoldProducts,

        // Service form states
        serviceFormDraft, serviceFormRemoved,
        serviceFormDirty, savingServiceForm,
        addServiceDraftItem, removeServiceDraftItem,
        handleServiceDraftChange, handleSaveServiceData,

        // Cash expense states
        cashExpenseDraft, cashExpenseRemoved,
        cashExpenseDirty, savingCashExpenses,
        cashExpenseModalLoading, setCashExpenseModalLoading,
        addCashExpenseDraft,
        removeCashExpenseDraft, handleCashExpenseDraftChange,
        handleSaveCashExpenses,

        // Cash income states
        cashIncomeDraft, cashIncomeRemoved,
        cashIncomeDirty, savingCashIncome,
        cashIncomeModalLoading, setCashIncomeModalLoading,
        addCashIncomeDraft,
        removeCashIncomeDraft, handleCashIncomeDraftChange,
        handleSaveCashIncome,

        // Handlers
        handleSoldQuantityClick,
        handleCarSoldQuantityClick
    };
};

export default useDashboardModals;
