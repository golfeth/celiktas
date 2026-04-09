import React from 'react';
import { Search, Plus, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import PageToolbar from '../components/PageToolbar';
import { useProducts } from '../hooks/useProducts';
import ProductStats from '../components/products/ProductStats';
import ProductTable from '../components/products/ProductTable';
import ProductFormModal from '../components/products/ProductFormModal';
import ProductHistoryModal from '../components/products/ProductHistoryModal';

const Products = () => {
    const { canCreateProduct } = useAuth();
    const {
        products, loading, searchTerm, setSearchTerm, showLowStock, setShowLowStock,
        currentPage, setCurrentPage, totalPages, showAddModal, setShowAddModal,
        showEditModal, showHistoryModal, setShowHistoryModal,
        productHistory, loadingHistory, historyTab, setHistoryTab,
        formData, stockToAdd, setStockToAdd, handleAddStock, handleSubmit,
        handleDelete, handleEdit, handleSort, handleInputChange, handleDeleteSale,
        handleDeleteStockMovement, calculateStats, fetchProductHistory, resetForm,
        sortField, sortDirection, fetchProducts, setSelectedProduct
    } = useProducts();

    const stats = calculateStats();

    return (
        <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
            <div className="flex-1 flex flex-col min-h-0">
                <ProductStats stats={stats} />

                <PageToolbar
                    right={
                        <>
                            <button
                                onClick={fetchProducts}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Yenile
                            </button>
                            <label className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={showLowStock}
                                    onChange={(e) => setShowLowStock(e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                Stok Dışı
                            </label>
                        </>
                    }
                >
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Ürün ara (isim, ürün kodu...)"
                            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-700 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {canCreateProduct() && (
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                            <Plus className="w-4 h-4" />
                            Yeni Ürün
                        </button>
                    )}
                </PageToolbar>

                <div className="flex-1 bg-white laptop-optimized-table overflow-y-auto">
                    <ProductTable
                        products={products}
                        loading={loading}
                        sortField={sortField}
                        sortDirection={sortDirection}
                        handleSort={handleSort}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                        showHistory={(product) => {
                            setSelectedProduct(product);
                            setShowHistoryModal(true);
                            fetchProductHistory(product.id);
                        }}
                    />
                </div>

                {totalPages > 1 && (
                    <div className="bg-white px-4 sm:px-6 py-3 border-t border-gray-200 flex items-center justify-between">
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <p className="text-xs text-gray-600">
                                Sayfa <span className="font-medium">{currentPage}</span> / <span className="font-medium">{totalPages}</span>
                            </p>
                            <nav className="relative z-0 inline-flex rounded shadow-sm -space-x-px">
                                <button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="relative inline-flex items-center px-2 py-1.5 rounded-l border border-gray-300 bg-white text-xs font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Önceki
                                </button>
                                <button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="relative inline-flex items-center px-2 py-1.5 rounded-r border border-gray-300 bg-white text-xs font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Sonraki
                                </button>
                            </nav>
                        </div>
                    </div>
                )}
            </div>

            <ProductFormModal
                show={showAddModal || showEditModal}
                isEdit={showEditModal}
                formData={formData}
                handleInputChange={handleInputChange}
                handleSubmit={handleSubmit}
                resetForm={resetForm}
                stockToAdd={stockToAdd}
                setStockToAdd={setStockToAdd}
                handleAddStock={handleAddStock}
            />

            <ProductHistoryModal
                isOpen={showHistoryModal}
                onClose={() => setShowHistoryModal(false)}
                loading={loadingHistory}
                history={productHistory}
                tab={historyTab}
                setTab={setHistoryTab}
                handleDeleteSale={handleDeleteSale}
                handleDeleteMovement={handleDeleteStockMovement}
            />
        </div>
    );
};

export default Products;

