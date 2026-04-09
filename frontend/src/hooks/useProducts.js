import { useState, useEffect, useRef, useCallback } from 'react';
import { productService, saleService, stockService } from '../services';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

export const useProducts = () => {
    const { user, userRole, canEditProductPrices } = useAuth();
    const { showSuccess, showError } = useNotification();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showLowStock, setShowLowStock] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [productHistory, setProductHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [historyTab, setHistoryTab] = useState('all');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [sortField, setSortField] = useState('name');
    const [sortDirection, setSortDirection] = useState('asc');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        product_code: '',
        brand: '',
        ...(canEditProductPrices() ? { cost: '', price: '' } : {}),
        stock: ''
    });
    const [stockToAdd, setStockToAdd] = useState('');

    const searchTimeoutRef = useRef(null);

    useEffect(() => {
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);
        return () => {
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        };
    }, [searchTerm]);

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                limit: 50,
                search: debouncedSearchTerm,
                lowStock: showLowStock,
                sortField: sortField,
                sortDirection: sortDirection
            };
            const response = await productService.getProducts(params);
            setProducts(response.data.products);
            setTotalPages(response.data.pagination.totalPages || 1);
        } catch (error) {
            console.error('Fetch products error:', error);
            showError('Ürünler yüklenemedi.');
        } finally {
            setLoading(false);
        }
    }, [currentPage, debouncedSearchTerm, showLowStock, sortField, sortDirection, showError]);

    const fetchProductHistory = useCallback(async (productId) => {
        try {
            setLoadingHistory(true);
            const response = await productService.getUnifiedProductHistory(productId);
            const historyItems = response.data.history || [];
            const product = products.find(p => p.id === productId);
            let balance = parseFloat(product?.stock || 0);

            const historyWithBalances = historyItems.map(item => {
                const newBalance = balance;
                const change = item.affectsWarehouse ? item.quantity : 0;
                const prevBalance = newBalance - change;
                balance = prevBalance;
                return { ...item, prevBalance, newBalance };
            });

            setProductHistory(historyWithBalances);
        } catch (error) {
            console.error('Error fetching product history:', error);
            showError('Stok geçmişi yüklenirken hata oluştu');
        } finally {
            setLoadingHistory(false);
        }
    }, [products, showError]);


    const resetForm = useCallback(() => {
        setFormData({
            name: '',
            product_code: '',
            brand: '',
            ...(canEditProductPrices() ? { cost: '', price: '' } : {}),
            stock: ''
        });
        setStockToAdd('');
        setShowAddModal(false);
        setShowEditModal(false);
        setSelectedProduct(null);
    }, [canEditProductPrices]);

    const handleAddStock = async () => {
        const addAmount = parseFloat(stockToAdd) || 0;
        if (addAmount > 0) {
            try {
                const currentStock = parseFloat(formData.stock) || 0;
                const newStock = currentStock + addAmount;
                await productService.updateStock(selectedProduct.id, addAmount, {
                    movementType: 'in',
                    referenceType: 'manual_adjustment',
                    notes: `Manuel Stok Ekleme - ${addAmount} adet`,
                    createdBy: user?.id
                });
                setFormData(prev => ({ ...prev, stock: newStock.toString() }));
                setStockToAdd('');
                showSuccess(`${addAmount} adet stok eklendi.`);
            } catch (error) {
                showError('Stok eklenirken hata oluştu');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (showEditModal && selectedProduct) {
                await productService.updateProduct(selectedProduct.id, formData, user?.id, userRole);
                showSuccess('Ürün bilgileri güncellendi!');
            } else {
                await productService.createProduct(formData, user?.id, userRole);
                showSuccess('Ürün başarıyla oluşturuldu!');
            }
            resetForm();
            fetchProducts();
        } catch (error) {
            showError(`Hata: ${error.message || 'İşlem başarısız'}`);
        }
    };

    const handleDelete = async (productId) => {
        if (window.confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
            try {
                await productService.deleteProduct(productId);
                showSuccess('Ürün silindi');
                fetchProducts();
            } catch (error) {
                showError('Ürün silinemedi.');
            }
        }
    };

    const handleEdit = (product) => {
        setSelectedProduct(product);
        setFormData({
            name: product.name || '',
            product_code: product.product_code || '',
            brand: product.brand || '',
            ...(canEditProductPrices() ? {
                cost: product.cost || '',
                price: product.price || ''
            } : {}),
            stock: product.stock || ''
        });
        setShowEditModal(true);
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDeleteSale = async (saleId, quantity, productId) => {
        if (!window.confirm('Bu satışı silmek istediğinizden emin misiniz?')) return;
        try {
            await saleService.deleteSale(saleId, quantity, productId);
            showSuccess('Satış silindi');
            fetchProducts();
            if (selectedProduct) fetchProductHistory(selectedProduct.id);
        } catch (error) {
            showError('Satış silinirken hata oluştu');
        }
    };

    const handleDeleteStockMovement = async (movementId) => {
        if (!window.confirm('Bu stok hareketini silmek istediğinizden emin misiniz?')) return;
        try {
            await stockService.deleteStockMovement(movementId);
            showSuccess('Stok hareketi silindi');
            fetchProducts();
            if (selectedProduct) fetchProductHistory(selectedProduct.id);
        } catch (error) {
            showError('Stok hareketi silinirken hata oluştu');
        }
    };

    const calculateStats = () => {
        const totalProducts = products.length;
        const lowStockProducts = products.filter(p => p.stock <= 0).length;
        const totalValueByCost = products.reduce((sum, p) => sum + (p.stock * (parseFloat(p.cost) || 0)), 0);
        const totalValueByPrice = products.reduce((sum, p) => sum + (p.stock * (parseFloat(p.price) || 0)), 0);

        return { totalProducts, lowStockProducts, totalValueByCost, totalValueByPrice };
    };

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    return {
        products, loading, searchTerm, setSearchTerm, showLowStock, setShowLowStock,
        currentPage, setCurrentPage, totalPages, showAddModal, setShowAddModal,
        showEditModal, setShowEditModal, showHistoryModal, setShowHistoryModal,
        productHistory, loadingHistory, historyTab, setHistoryTab, selectedProduct,
        setSelectedProduct, sortField, sortDirection, formData, setFormData,
        stockToAdd, setStockToAdd, handleAddStock, handleSubmit, handleDelete,
        handleEdit, handleSort, handleInputChange, handleDeleteSale,
        handleDeleteStockMovement, calculateStats, fetchProductHistory, resetForm
    };
};
