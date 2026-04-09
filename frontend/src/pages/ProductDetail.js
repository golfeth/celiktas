import React from 'react';
import { useParams } from 'react-router-dom';
import { Package, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Hooks
import { useProductDetail } from '../hooks/useProductDetail';

// Components
import ProductDetailHeader from '../components/products/detail/ProductDetailHeader';
import ProductStatsGrid from '../components/products/detail/ProductStatsGrid';
import ProductMovementTable from '../components/products/detail/ProductMovementTable';
import ProductEditModal from '../components/products/detail/ProductEditModal';
import ProductSaleModal from '../components/products/detail/ProductSaleModal';
import CarReturnModal from '../components/products/detail/CarReturnModal';

const ProductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();

  const {
    product, loading, userRole,
    salesStats, stockMovementSummary,
    combinedHistory, salesLoading, stockMovementsLoading,
    salesFilter, startDate, endDate, setStartDate, setEndDate, handleFilterChange,
    showSalesModal, setShowSalesModal,
    showEditModal, setShowEditModal,
    showReturnModal, setShowReturnModal,
    editingSale, setEditingSale, salesSubmitting,
    carReturnOptions, carStockSummary, carStockLoading, returnLoading,
    actions
  } = useProductDetail(productId);

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Ürün bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Ürün Bulunamadı</h2>
          <button
            onClick={() => navigate('/products')}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Ürünlere Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col w-full">
      <ProductDetailHeader
        product={product}
        onEdit={() => setShowEditModal(true)}
        onReturn={() => setShowReturnModal(true)}
        onSale={() => setShowSalesModal(true)}
        carStockSummary={carStockSummary}
        carStockLoading={carStockLoading}
      />

      <div className="flex-1 flex flex-col">
        <ProductStatsGrid
          product={product}
          salesStats={salesStats}
          stockMovementSummary={stockMovementSummary}
          userRole={userRole}
        />

        <ProductMovementTable
          history={combinedHistory}
          loading={salesLoading || stockMovementsLoading}
          filter={salesFilter}
          startDate={startDate}
          endDate={endDate}
          onFilterChange={handleFilterChange}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          actions={{
            onEditSale: (sale) => { setEditingSale(sale); setShowSalesModal(true); },
            onDeleteSale: actions.handleDeleteSale,
            onDeleteCarSale: actions.handleDeleteCarSale,
            onDeleteMovement: actions.handleDeleteMovement
          }}
        />
      </div>

      <ProductEditModal
        isOpen={showEditModal}
        product={product}
        userRole={userRole}
        onClose={() => setShowEditModal(false)}
        onSave={actions.handleUpdateProduct}
        onAddStock={actions.handleAddStock}
      />

      <ProductSaleModal
        isOpen={showSalesModal}
        product={product}
        editingSale={editingSale}
        loading={salesSubmitting}
        onClose={() => { setShowSalesModal(false); setEditingSale(null); }}
        onSave={actions.handleSaleSubmit}
      />

      <CarReturnModal
        isOpen={showReturnModal}
        options={carReturnOptions}
        summary={carStockSummary}
        loading={returnLoading}
        onClose={() => setShowReturnModal(false)}
        onRefresh={actions.refreshCarStocks}
        onReturn={actions.handleReturnToStock}
      />
    </div>
  );
};

export default ProductDetail;
