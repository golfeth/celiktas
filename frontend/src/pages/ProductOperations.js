import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Wrench, AlertCircle } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { displayUpperCase } from '../utils/textUtils';
import useProductOperations from '../hooks/useProductOperations';
import OperationInfo from '../components/operations/OperationInfo';
import OperationDetailItem from '../components/operations/OperationDetailItem';
import OperationPagination from '../components/operations/OperationPagination';
import DetailFormModal from '../components/operations/DetailFormModal';
import BalanceFormModal from '../components/operations/BalanceFormModal';

const ProductOperations = () => {
  const { customerId, operationId } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotification();
  const { isWarehouse } = useAuth();

  const {
    operation, operationDetails, balanceTransactions, loading, error, operationSubmitting,
    showDetailModal, setShowDetailModal, showEditModal,
    showCostModal,
    editingDetail, selectedDetailForCost,
    detailFormData, handleDetailFormChange, handleDetailSubmit,
    costFormData, costInput, handleCostChange, handleBalanceFormChange, handleCostBlur, handleBalanceSubmit,
    currentPage, totalPages, startIndex, currentDetails, handlePageChange,
    handleEditDetail, handleDeleteDetail, handleToggleStatus, handleAddBalance, handleDeleteBalance, handleCloseModals,
    costDirty
  } = useProductOperations(customerId, operationId, isWarehouse, showSuccess, showError, showWarning);

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">İşlem bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !operation) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Hata</h2>
          <p className="text-gray-600 mb-4">{error || 'İşlem bulunamadı'}</p>
          <button
            onClick={() => navigate(`/customers/${customerId}?tab=products`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Ürün İşlemlerine Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(`/customers/${customerId}?tab=products`)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{displayUpperCase(operation.productName)}</h1>
              <p className="text-sm text-gray-500">{displayUpperCase(operation.brand)} - {displayUpperCase(operation.model) || 'MODEL BELİRTİLMEMİŞ'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowDetailModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Yeni İşlem</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Full Screen */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="h-full flex flex-col space-y-3">
          <OperationInfo
            operation={operation}
            operationDetails={operationDetails}
          />

          {/* Operations List */}
          <div id="operations-list" className="flex-1 bg-gray-50 rounded-lg border border-gray-200 flex flex-col">
            <div className="px-3 py-2 border-b border-gray-200 flex items-center justify-between bg-white rounded-t-lg flex-shrink-0">
              <h3 className="text-sm font-semibold text-gray-900">Yapılan İşlemler</h3>
              <span className="text-xs text-gray-500">
                {operationDetails.length > 0 ? `${startIndex + 1}-${Math.min(startIndex + 10, operationDetails.length)} / ${operationDetails.length}` : '0'} işlem
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {operationDetails.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <Wrench className="h-6 w-6 mx-auto mb-2 text-gray-300" />
                  <p className="text-xs">Henüz yapılan işlem bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {currentDetails.map((detail, index) => (
                    <OperationDetailItem
                      key={detail.id || index}
                      detail={detail}
                      index={index}
                      isWarehouse={isWarehouse()}
                      operationSubmitting={operationSubmitting}
                      balanceTransactions={balanceTransactions}
                      handleToggleStatus={handleToggleStatus}
                      handleEditDetail={handleEditDetail}
                      handleDeleteDetail={handleDeleteDetail}
                      handleAddBalance={handleAddBalance}
                      handleDeleteBalance={handleDeleteBalance}
                    />
                  ))}
                </div>
              )}
            </div>

            <OperationPagination
              currentPage={currentPage}
              totalPages={totalPages}
              startIndex={startIndex}
              endIndex={startIndex + 10}
              totalItems={operationDetails.length}
              handlePageChange={handlePageChange}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <DetailFormModal
        showModal={showDetailModal || showEditModal}
        handleClose={handleCloseModals}
        editingDetail={editingDetail}
        detailFormData={detailFormData}
        handleFormChange={handleDetailFormChange}
        handleDetailSubmit={handleDetailSubmit}
        operationSubmitting={operationSubmitting}
      />

      <BalanceFormModal
        showModal={showCostModal}
        handleClose={handleCloseModals}
        selectedDetail={selectedDetailForCost}
        costInput={costInput}
        costFormData={costFormData}
        handleCostChange={handleCostChange}
        handleBalanceFormChange={handleBalanceFormChange}
        handleCostBlur={handleCostBlur}
        handleBalanceSubmit={handleBalanceSubmit}
        operationSubmitting={operationSubmitting}
        isDirty={costDirty}
      />
    </div>
  );
};

export default ProductOperations;