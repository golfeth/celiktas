import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    productService,
    saleService,
    carSaleService,
    stockService,
    carTransfersService
} from '../services';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

export const useProductDetail = (productId) => {
    const { user, userRole } = useAuth();
    const { showSuccess, showError } = useNotification();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    // Sales & Movements State
    const [salesHistory, setSalesHistory] = useState([]);
    const [stockMovements, setStockMovements] = useState([]);
    const [salesLoading, setSalesLoading] = useState(false);
    const [stockMovementsLoading, setStockMovementsLoading] = useState(false);
    const [salesStats, setSalesStats] = useState({
        totalSales: 0,
        totalQuantity: 0,
        totalRevenue: 0,
        averageSaleValue: 0
    });
    const [stockMovementSummary, setStockMovementSummary] = useState({ in: 0, out: 0 });

    // Filter State
    const [salesFilter, setSalesFilter] = useState('today');
    const [startDate, setStartDate] = useState(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    });
    const [endDate, setEndDate] = useState(() => {
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return today;
    });

    // Modals & Forms State
    const [showSalesModal, setShowSalesModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [editingSale, setEditingSale] = useState(null);
    const [salesSubmitting, setSalesSubmitting] = useState(false);

    // Car Return State
    const [carReturnOptions, setCarReturnOptions] = useState([]);
    const [carStockSummary, setCarStockSummary] = useState(0);
    const [carStockLoading, setCarStockLoading] = useState(false);
    const [returnLoading, setReturnLoading] = useState(false);

    // Initial Data Fetching
    const fetchProduct = useCallback(async () => {
        if (!productId) return;
        try {
            setLoading(true);
            const response = await productService.getProduct(productId);
            setProduct(response.data);
        } catch (error) {
            console.error('Fetch product error:', error);
            showError('Ürün bilgileri yüklenemedi');
        } finally {
            setLoading(false);
        }
    }, [productId, showError]);

    const fetchSalesHistory = useCallback(async () => {
        if (!productId) return;
        try {
            setSalesLoading(true);
            const [stockSalesRes, carSalesRes] = await Promise.all([
                saleService.getSalesHistory({
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString(),
                    productId
                }),
                carSaleService.getByProduct(productId, {
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString()
                })
            ]);

            const stockSales = stockSalesRes.data.sales || [];
            const carSales = carSalesRes.data || [];
            const allSales = [...stockSales, ...carSales];
            setSalesHistory(allSales);

            const totalSales = allSales.length;
            const totalQuantity = allSales.reduce((sum, s) => sum + (s.quantity || 0), 0);
            const totalRevenue = allSales.reduce((sum, s) => sum + (parseFloat(s.total_price || s.totalPrice) || 0), 0);
            setSalesStats({
                totalSales,
                totalQuantity,
                totalRevenue,
                averageSaleValue: totalSales > 0 ? totalRevenue / totalSales : 0
            });
        } catch (error) {
            console.error('Fetch sales history error:', error);
            showError('Satış geçmişi yüklenemedi');
        } finally {
            setSalesLoading(false);
        }
    }, [productId, startDate, endDate, showError]);

    const fetchStockMovements = useCallback(async () => {
        if (!productId) return;
        try {
            setStockMovementsLoading(true);
            const [movementsRes, salesRes] = await Promise.all([
                stockService.getByProduct(productId, {
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString()
                }),
                saleService.getSalesHistory({
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString(),
                    productId
                })
            ]);

            const movements = movementsRes.data || [];
            const sales = salesRes.data.sales || [];

            const movementsSum = movements.reduce((acc, m) => {
                if (m.movement_type === 'in' || m.movement_type === 'transfer_in') acc.in += m.quantity;
                else if (m.movement_type === 'out' || m.movement_type === 'transfer_out') acc.out += m.quantity;
                return acc;
            }, { in: 0, out: 0 });

            const salesOutflow = sales.reduce((sum, s) => sum + (s.quantity || 0), 0);

            setStockMovements(movements);
            setStockMovementSummary({
                in: movementsSum.in,
                out: movementsSum.out + salesOutflow
            });
        } catch (error) {
            console.error('Fetch stock movements error:', error);
            showError('Stok hareketleri yüklenemedi');
        } finally {
            setStockMovementsLoading(false);
        }
    }, [productId, startDate, endDate, showError]);

    const refreshCarStocks = useCallback(async () => {
        if (!productId) return;
        try {
            setCarStockLoading(true);
            const response = await carTransfersService.getProductStocks(productId);
            const stocks = response.data?.stocks || [];
            const total = response.data?.total || 0;
            setCarReturnOptions(stocks);
            setCarStockSummary(total);
            return stocks;
        } catch (error) {
            console.error('Refresh car stocks error:', error);
            showError('Araç stok bilgileri alınamadı');
            return [];
        } finally {
            setCarStockLoading(false);
        }
    }, [productId, showError]);

    // Combined History Calculation
    const combinedHistory = useMemo(() => {
        let combined = [
            ...salesHistory.map(s => ({
                id: `sale-${s.id}`,
                type: s.car_id ? 'car_sale' : 'sale',
                date: new Date(s.sale_date),
                quantity: -Math.abs(s.quantity),
                unitPrice: parseFloat(s.unit_price || s.unitPrice),
                totalPrice: parseFloat(s.total_price || s.totalPrice),
                carId: s.car_id,
                carPlate: s.carPlate,
                data: s
            })),
            ...stockMovements.map(m => ({
                id: `movement-${m.id}`,
                type: 'movement',
                date: new Date(m.created_at),
                quantity: m.movement_type === 'in' ? Math.abs(m.quantity) : -Math.abs(m.quantity),
                movementType: m.movement_type,
                referenceType: m.reference_type,
                notes: m.notes,
                data: m
            }))
        ];

        combined.sort((a, b) => b.date - a.date);

        let currentBalance = parseFloat(product?.stock || 0);
        return combined.map(item => {
            const newBalance = currentBalance;
            const affectsWarehouse = item.type !== 'car_sale';
            const change = affectsWarehouse ? item.quantity : 0;
            const prevBalance = newBalance - change;
            currentBalance = prevBalance;
            return { ...item, prevBalance, newBalance };
        });
    }, [salesHistory, stockMovements, product?.stock]);

    // Actions
    const handleUpdateProduct = async (formData, stockDelta = 0) => {
        try {
            if (stockDelta !== 0) {
                await productService.updateStock(productId, stockDelta, {
                    movementType: stockDelta > 0 ? 'in' : 'out',
                    referenceType: 'manual_adjustment',
                    notes: `Stok Düzenleme - ${Math.abs(stockDelta)} adet ${stockDelta > 0 ? 'eklendi' : 'çıkarıldı'}`,
                    createdBy: user?.id
                });
            }

            const { stock, ...noStockData } = formData;
            await productService.updateProduct(productId, noStockData, user?.id, userRole);
            showSuccess('Ürün başarıyla güncellendi');
            await fetchProduct();
            await fetchStockMovements();
            setShowEditModal(false);
        } catch (error) {
            showError('Güncelleme başarısız');
        }
    };

    const handleAddStock = async (amount) => {
        try {
            await productService.updateStock(productId, amount, {
                movementType: 'in',
                referenceType: 'manual_adjustment',
                notes: `Manuel Stok Ekleme - ${amount} adet`,
                createdBy: user?.id
            });
            showSuccess(`${amount} adet stok eklendi`);
            await fetchProduct();
            await fetchStockMovements();
        } catch (error) {
            showError('Stok ekleme başarısız');
        }
    };

    const handleSaleSubmit = async (saleData) => {
        try {
            setSalesSubmitting(true);
            if (editingSale) {
                const quantityDiff = saleData.quantity - editingSale.quantity;
                await saleService.updateSale(editingSale.id, saleData);
                if (quantityDiff !== 0) {
                    await productService.updateStock(productId, -quantityDiff, {
                        movementType: quantityDiff > 0 ? 'out' : 'in',
                        referenceType: 'sale',
                        notes: `Satış Güncelleme - ${Math.abs(quantityDiff)} adet`,
                        createdBy: user?.id
                    });
                }
            } else {
                await saleService.createSale({
                    ...saleData,
                    productId,
                    newStock: product.stock - saleData.quantity
                }, user?.id);
            }
            showSuccess('Satış başarıyla kaydedildi');
            setShowSalesModal(false);
            setEditingSale(null);
            await Promise.all([fetchProduct(), fetchSalesHistory()]);
        } catch (error) {
            showError('Satış işlemi başarısız');
        } finally {
            setSalesSubmitting(false);
        }
    };

    const handleDeleteSale = async (sale) => {
        if (!window.confirm('Bu satışı silmek istediğinizden emin misiniz?')) return;
        try {
            await saleService.deleteSale(sale.id, sale.quantity, productId);
            showSuccess('Satış silindi ve stok geri eklendi');
            await Promise.all([fetchProduct(), fetchSalesHistory()]);
        } catch (error) {
            showError('Silme işlemi başarısız');
        }
    };

    const handleDeleteCarSale = async (saleId) => {
        if (!window.confirm('Bu araç satışını silmek istediğinizden emin misiniz?')) return;
        try {
            await carSaleService.deleteCarSale(saleId);
            showSuccess('Araç satışı silindi');
            await Promise.all([fetchProduct(), fetchSalesHistory(), refreshCarStocks()]);
        } catch (error) {
            showError('Silme işlemi başarısız');
        }
    };

    const handleDeleteMovement = async (movementId) => {
        if (!window.confirm('Bu stok hareketini silmek istediğinizden emin misiniz?')) return;
        try {
            await stockService.deleteStockMovement(movementId);
            showSuccess('Stok hareketi silindi');
            await Promise.all([fetchProduct(), fetchStockMovements()]);
        } catch (error) {
            showError('Silme işlemi başarısız');
        }
    };

    const handleReturnToStock = async (returnParams) => {
        try {
            setReturnLoading(true);
            await carTransfersService.returnToStock({
                ...returnParams,
                productId,
                createdBy: user?.id
            });
            showSuccess('Geri transfer başarıyla tamamlandı');
            setShowReturnModal(false);
            await Promise.all([fetchProduct(), refreshCarStocks()]);
        } catch (error) {
            showError('İade işlemi başarısız');
        } finally {
            setReturnLoading(false);
        }
    };

    const handleFilterChange = (filter) => {
        setSalesFilter(filter);
        if (filter === 'custom') return;

        const today = new Date();
        let s = new Date(today);
        let e = new Date(today);

        if (filter === 'today') {
            s.setHours(0, 0, 0, 0);
            e.setHours(23, 59, 59, 999);
        } else if (filter === 'week') {
            const day = today.getDay();
            const mondayOffset = day === 0 ? 6 : day - 1;
            s.setDate(today.getDate() - mondayOffset);
            s.setHours(0, 0, 0, 0);
            e.setDate(s.getDate() + 6);
            e.setHours(23, 59, 59, 999);
        } else if (filter === 'month') {
            s = new Date(today.getFullYear(), today.getMonth(), 1);
            s.setHours(0, 0, 0, 0);
            e = new Date(today.getFullYear(), today.getMonth() + 1, 0);
            e.setHours(23, 59, 59, 999);
        }
        setStartDate(s);
        setEndDate(e);
    };

    useEffect(() => { fetchProduct(); refreshCarStocks(); }, [fetchProduct, refreshCarStocks]);
    useEffect(() => { fetchSalesHistory(); fetchStockMovements(); }, [fetchSalesHistory, fetchStockMovements]);

    return {
        product, loading, userRole,
        salesStats, stockMovementSummary,
        combinedHistory, salesLoading, stockMovementsLoading,
        salesFilter, startDate, endDate, setStartDate, setEndDate, handleFilterChange,
        showSalesModal, setShowSalesModal,
        showEditModal, setShowEditModal,
        showReturnModal, setShowReturnModal,
        editingSale, setEditingSale, salesSubmitting,
        carReturnOptions, carStockSummary, carStockLoading, returnLoading,
        actions: {
            handleUpdateProduct, handleAddStock, handleSaleSubmit,
            handleDeleteSale, handleDeleteCarSale, handleDeleteMovement,
            handleReturnToStock, refreshCarStocks
        }
    };
};
