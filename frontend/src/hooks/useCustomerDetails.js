import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { customerService } from '../services';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { useOnlineStatus } from './useOnlineStatus';
import { useFormDraft } from './useFormDraft';
import { supabaseWithRetry } from '../utils/retryApi';

export const useCustomerDetails = () => {
    const { id } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const { showSuccess, showError, showWarning } = useNotification();
    const { isWarehouse } = useAuth();
    const { isOnline } = useOnlineStatus();

    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState(() => {
        const tabFromUrl = searchParams.get('tab');
        return ['overview', 'products', 'summary'].includes(tabFromUrl) ? tabFromUrl : 'overview';
    });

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
    const [productSubmitting, setProductSubmitting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [balanceTransactions, setBalanceTransactions] = useState([]);

    const { clearDraft: clearProductDraft } = useFormDraft(
        `product:${id}`,
        { brand: '', productName: '', model: '', serialNumber: '', notes: '' },
        { autoSave: true, saveDelay: 500 }
    );

    const fetchCustomer = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await customerService.getCustomer(id);
            setCustomer(response.data.customer);
        } catch (err) {
            console.error('Error fetching customer:', err);
            setError('Müşteri bilgileri yüklenemedi');
        } finally {
            setLoading(false);
        }
    }, [id]);

    const fetchProductOperations = useCallback(async () => {
        try {
            const response = await customerService.getProductOperations(id, { limit: 100 });
            setProductOperations(response.data.operations);
        } catch (err) {
            console.error('Error fetching product operations:', err);
            setProductOperations([]);
        }
    }, [id]);

    const fetchBalanceTransactions = useCallback(async () => {
        if (isWarehouse()) return;
        try {
            const response = await customerService.getBalanceTransactions(id, { limit: 50 });
            setBalanceTransactions(response.data.transactions);
        } catch (err) {
            console.error('Error fetching balance transactions:', err);
            setBalanceTransactions([]);
        }
    }, [id, isWarehouse]);

    useEffect(() => {
        fetchCustomer();
        fetchProductOperations();
        fetchBalanceTransactions();
    }, [fetchCustomer, fetchProductOperations, fetchBalanceTransactions]);

    useEffect(() => {
        const tabFromUrl = searchParams.get('tab');
        if (tabFromUrl && ['overview', 'products', 'summary'].includes(tabFromUrl)) {
            setActiveTab(tabFromUrl);
        }
    }, [searchParams]);

    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        setSearchParams({ tab: tabId });
    };

    const handleProductOperationSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!isOnline) {
            showWarning('İnternet bağlantısı yok.');
            return;
        }

        const currentData = {
            brand: productFormData.brand,
            productName: productFormData.productName,
            model: productFormData.model,
            serialNumber: productFormData.serialNumber,
            notes: productFormData.notes
        };

        if (!currentData.brand || !currentData.productName) {
            showWarning('Marka ve ürün adı alanları zorunludur');
            return;
        }

        try {
            setProductSubmitting(true);
            if (editingOperation) {
                await supabaseWithRetry(() => customerService.updateProductOperation(editingOperation.id, currentData));
                showSuccess('Ürün işlemi başarıyla güncellendi');
            } else {
                await supabaseWithRetry(() => customerService.addProductOperation(id, currentData));
                showSuccess('Ürün işlemi başarıyla eklendi');
            }
            setProductFormData({ brand: '', productName: '', model: '', serialNumber: '', notes: '' });
            setEditingOperation(null);
            setShowProductModal(false);
            setShowEditModal(false);
            clearProductDraft();
            fetchProductOperations();
            fetchCustomer();
        } catch (err) {
            console.error('Product operation error:', err);
            showError('İşlem kaydedilemedi.');
        } finally {
            setProductSubmitting(false);
        }
    };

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

    const handleDeleteOperation = async (operationId) => {
        if (window.confirm('Bu işlemi silmek istediğinizden emin misiniz?')) {
            try {
                setProductSubmitting(true);
                await customerService.deleteProductOperation(operationId);
                showSuccess('İşlem silindi.');
                fetchProductOperations();
                if (activeTab === 'summary') fetchBalanceTransactions();
            } catch (err) {
                showError('İşlem silinemedi.');
            } finally {
                setProductSubmitting(false);
            }
        }
    };

    const handleCloseModals = () => {
        setShowProductModal(false);
        setShowEditModal(false);
        setEditingOperation(null);
        setProductFormData({ brand: '', productName: '', model: '', serialNumber: '', notes: '' });
    };

    return {
        customer,
        loading,
        error,
        activeTab,
        handleTabChange,
        productOperations,
        balanceTransactions,
        showProductModal,
        setShowProductModal,
        showEditModal,
        setShowEditModal,
        editingOperation,
        productFormData,
        setProductFormData,
        productSubmitting,
        currentPage,
        setCurrentPage,
        itemsPerPage,
        handleProductOperationSubmit,
        handleEditOperation,
        handleDeleteOperation,
        handleCloseModals,
        fetchCustomer,
        fetchProductOperations,
        fetchBalanceTransactions,
        isWarehouse
    };
};
