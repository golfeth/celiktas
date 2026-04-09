import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Package, TrendingUp, AlertCircle } from 'lucide-react';
import { useCustomerDetails } from '../hooks/useCustomerDetails';

// Components
import CustomerDetailHeader from '../components/customers/CustomerDetailHeader';
import CustomerInfoGrid from '../components/customers/CustomerInfoGrid';
import CustomerProductOperations from '../components/customers/CustomerProductOperations';
import CustomerSummary from '../components/customers/CustomerSummary';
import ProductOperationModal from '../components/customers/ProductOperationModal';

const CustomerDetails = () => {
  const navigate = useNavigate();
  const {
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
    isWarehouse
  } = useCustomerDetails();

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Hata</h2>
          <p className="text-gray-600 mb-4">{error || 'Müşteri bulunamadı'}</p>
          <button onClick={() => navigate('/customers')} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Müşteri Listesine Dön</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <CustomerDetailHeader customer={customer} onBack={() => navigate('/customers')} />

      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Müşteri Bilgisi', icon: User },
            { id: 'products', label: 'Ürün İşlemleri', icon: Package },
            { id: 'summary', label: 'Genel Özet', icon: TrendingUp }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'overview' && <CustomerInfoGrid customer={customer} />}

        {activeTab === 'products' && (
          <CustomerProductOperations
            productOperations={productOperations}
            onAddProduct={() => setShowProductModal(true)}
            onEditOperation={handleEditOperation}
            onDeleteOperation={handleDeleteOperation}
            onProductDoubleClick={(op) => navigate(`/customers/${customer.id}/products/${op.id}`)}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        )}

        {activeTab === 'summary' && (
          <CustomerSummary
            productOperations={productOperations}
            balanceTransactions={balanceTransactions}
            isWarehouse={isWarehouse()}
          />
        )}
      </div>

      <ProductOperationModal
        show={showProductModal || showEditModal}
        onClose={handleCloseModals}
        onSubmit={handleProductOperationSubmit}
        formData={productFormData}
        setFormData={setProductFormData}
        isEditing={!!editingOperation}
        submitting={productSubmitting}
      />
    </div>
  );
};

export default CustomerDetails;
