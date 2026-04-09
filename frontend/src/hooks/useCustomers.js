import { useState, useEffect, useCallback } from 'react';
import { customerService } from '../services';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

export const useCustomers = () => {
    const { user } = useAuth();
    const { showSuccess, showError } = useNotification();

    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('desc');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showBalanceModal, setShowBalanceModal] = useState(false);
    const [showCustomersListModal, setShowCustomersListModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showDeletedCustomers, setShowDeletedCustomers] = useState(false);
    const [deletedCustomers, setDeletedCustomers] = useState([]);
    const [deletedCustomersLoading, setDeletedCustomersLoading] = useState(false);
    const [formSubmitting, setFormSubmitting] = useState(false);
    const [stats, setStats] = useState({ totalCustomers: 0, newThisPeriod: 0, activeCustomers: 0 });

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        tcNumber: '',
        address: '',
        city: '',
        district: '',
        postalCode: '',
        preferredColors: [],
        preferredBrands: [],
        smsPermission: true,
        emailPermission: true,
        notes: ''
    });

    const [balanceFormData, setBalanceFormData] = useState({
        type: '',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
    });

    const [amountInput, setAmountInput] = useState('');

    const fetchCustomers = useCallback(async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                limit: 50,
                search: searchTerm,
                sortBy: sortBy,
                sortOrder: sortOrder
            };

            const response = await customerService.getCustomers(params);
            setCustomers(response.data.customers);
            setTotalPages(response.data.pagination.totalPages);
        } catch (error) {
            console.error('Müşteriler yüklenemedi:', error);
            showError('Müşteriler yüklenemedi.');
        } finally {
            setLoading(false);
        }
    }, [currentPage, searchTerm, sortBy, sortOrder, showError]);

    const fetchDeletedCustomers = useCallback(async () => {
        try {
            setDeletedCustomersLoading(true);
            const params = {
                page: 1,
                limit: 50,
                search: searchTerm
            };

            const response = await customerService.getDeletedCustomers(params);
            setDeletedCustomers(response.data.customers);
        } catch (error) {
            console.error('Silinen müşteriler yüklenemedi:', error);
            showError('Silinen müşteriler yüklenemedi.');
        } finally {
            setDeletedCustomersLoading(false);
        }
    }, [searchTerm, showError]);

    const fetchStats = useCallback(async () => {
        try {
            const response = await customerService.getStats({ dateRange: 'month' });
            setStats(response.data);
        } catch (error) {
            console.error('İstatistikler yüklenemedi:', error);
        }
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setSearchTerm(searchInput);
            setCurrentPage(1);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchInput]);

    useEffect(() => {
        fetchCustomers();
        fetchStats();
    }, [fetchCustomers, fetchStats]);

    useEffect(() => {
        if (showDeletedCustomers) {
            fetchDeletedCustomers();
        }
    }, [showDeletedCustomers, fetchDeletedCustomers]);

    const resetForm = () => {
        setSelectedCustomer(null);
        setShowAddModal(false);
        setShowEditModal(false);
        setFormData({
            firstName: '',
            lastName: '',
            phone: '',
            tcNumber: '',
            address: '',
            city: '',
            district: '',
            postalCode: '',
            preferredColors: [],
            preferredBrands: [],
            smsPermission: true,
            emailPermission: true,
            notes: ''
        });
        setBalanceFormData({
            type: '',
            amount: '',
            description: '',
            date: new Date().toISOString().split('T')[0],
            notes: ''
        });
        setAmountInput('');
    };

    const handleEdit = (customer) => {
        setSelectedCustomer(customer);
        setFormData({
            firstName: customer.firstName || '',
            lastName: customer.lastName || '',
            phone: customer.phone || '',
            tcNumber: customer.tcNumber || '',
            address: customer.address || '',
            city: customer.city || '',
            district: customer.district || '',
            postalCode: customer.postalCode || '',
            preferredColors: customer.preferredColors || [],
            preferredBrands: customer.preferredBrands || [],
            smsPermission: customer.smsPermission !== false,
            emailPermission: customer.emailPermission !== false,
            notes: customer.notes || ''
        });
        setShowEditModal(true);
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (!user) {
            showError('Oturum bulunamadı. Lütfen tekrar giriş yapın.');
            return;
        }

        if (!formData.firstName.trim() || !formData.lastName.trim()) {
            showError('Ad ve soyad zorunludur.');
            return;
        }

        try {
            setFormSubmitting(true);
            if (selectedCustomer) {
                await customerService.updateCustomer(selectedCustomer.id, formData, user.id);
                showSuccess('Müşteri başarıyla güncellendi.');
            } else {
                await customerService.createCustomer(formData, user.id);
                showSuccess('Müşteri başarıyla eklendi.');
            }
            resetForm();
            fetchCustomers();
            fetchStats();
        } catch (error) {
            console.error('Müşteri kaydedilemedi:', error);
            showError(error.response?.data?.message || 'Müşteri kaydedilemedi.');
        } finally {
            setFormSubmitting(false);
        }
    };

    const handleDelete = async (customerId) => {
        if (window.confirm('Bu müşteriyi ve tüm ilgili verilerini kalıcı olarak silmek istediğinizden emin misiniz?')) {
            try {
                setFormSubmitting(true);
                await customerService.deleteCustomer(customerId);
                showSuccess('Müşteri kalıcı olarak silindi.');
                fetchCustomers();
                fetchStats();
            } catch (error) {
                console.error('Müşteri silinemedi:', error);
                showError('Müşteri silinemedi.');
            } finally {
                setFormSubmitting(false);
            }
        }
    };

    const handleRestoreCustomer = async (customerId) => {
        try {
            await customerService.restoreCustomer(customerId);
            showSuccess('Müşteri başarıyla geri yüklendi.');
            fetchDeletedCustomers();
            fetchCustomers();
        } catch (error) {
            console.error('Müşteri geri yüklenemedi:', error);
            showError('Müşteri geri yüklenemedi.');
        }
    };

    const handlePermanentDeleteCustomer = async (customerId, customerName) => {
        if (window.confirm(`"${customerName}" isimli müşteriyi kalıcı olarak silmek istediğinizden emin misiniz?`)) {
            try {
                await customerService.permanentDeleteCustomer(customerId);
                showSuccess('Müşteri tamamen silindi.');
                fetchDeletedCustomers();
            } catch (error) {
                console.error('Müşteri silinemedi:', error);
                showError('Müşteri silinemedi.');
            }
        }
    };

    const handleBalanceSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!balanceFormData.amount || !balanceFormData.type) {
            showError('Tutar ve işlem tipi zorunludur.');
            return;
        }

        try {
            setFormSubmitting(true);
            const transactionData = {
                ...balanceFormData,
                date: new Date().toISOString().split('T')[0],
                description: balanceFormData.type
            };
            await customerService.addBalanceTransaction(selectedCustomer.id, transactionData);
            showSuccess('Bakiye işlemi başarıyla eklendi.');
            setShowBalanceModal(false);
            resetForm();
            fetchCustomers();
        } catch (error) {
            console.error('Bakiye işlemi eklenemedi:', error);
            showError('Bakiye işlemi eklenemedi.');
        } finally {
            setFormSubmitting(false);
        }
    };

    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('desc');
        }
        setCurrentPage(1);
    };

    return {
        customers,
        loading,
        searchInput,
        setSearchInput,
        currentPage,
        setCurrentPage,
        totalPages,
        sortBy,
        sortOrder,
        showAddModal,
        setShowAddModal,
        showEditModal,
        setShowEditModal,
        showBalanceModal,
        setShowBalanceModal,
        showCustomersListModal,
        setShowCustomersListModal,
        selectedCustomer,
        setSelectedCustomer,
        showDeletedCustomers,
        setShowDeletedCustomers,
        deletedCustomers,
        deletedCustomersLoading,
        formSubmitting,
        stats,
        formData,
        setFormData,
        balanceFormData,
        setBalanceFormData,
        amountInput,
        setAmountInput,
        fetchCustomers,
        resetForm,
        handleEdit,
        handleSubmit,
        handleDelete,
        handleRestoreCustomer,
        handlePermanentDeleteCustomer,
        handleBalanceSubmit,
        handleSort
    };
};
