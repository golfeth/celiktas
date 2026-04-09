import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import PageToolbar from '../components/PageToolbar';
import { formatNumberForDisplay, parseFormattedNumber, sanitizeAmountInputTR } from '../utils/formatUtils';
import { useCustomers } from '../hooks/useCustomers';

// Components
import CustomerStats from '../components/customers/CustomerStats';
import CustomerTable from '../components/customers/CustomerTable';
import CustomerFormModal from '../components/customers/CustomerFormModal';
import CustomerBalanceModal from '../components/customers/CustomerBalanceModal';
import CustomerListModal from '../components/customers/CustomerListModal';

const Customers = () => {
  const {
    canCreateCustomer,
    canUpdateCustomer,
    canDeleteCustomer
  } = useAuth();

  const navigate = useNavigate();
  const {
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
    showBalanceModal,
    setShowBalanceModal,
    showCustomersListModal,
    setShowCustomersListModal,
    selectedCustomer,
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
  } = useCustomers();

  // Custom event listeners for cross-page sync
  useEffect(() => {
    const handleSync = () => fetchCustomers();
    window.addEventListener('saleDeleted', handleSync);
    window.addEventListener('focus', handleSync);
    document.addEventListener('visibilitychange', handleSync);
    return () => {
      window.removeEventListener('saleDeleted', handleSync);
      window.removeEventListener('focus', handleSync);
      document.removeEventListener('visibilitychange', handleSync);
    };
  }, [fetchCustomers]);

  const handleAmountChange = (e) => {
    const raw = e.target.value;
    const clean = sanitizeAmountInputTR(raw);
    setAmountInput(clean);
    setBalanceFormData(prev => ({ ...prev, amount: parseFormattedNumber(clean) }));
  };

  const handleAmountBlur = () => {
    const numeric = parseFormattedNumber(amountInput);
    setAmountInput(formatNumberForDisplay(numeric));
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <PageToolbar
        title={
          <div className="flex items-center gap-4">
            <span>Müşteriler</span>
            <CustomerStats totalCustomers={stats.totalCustomers} />
          </div>
        }
        right={
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchCustomers}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              title="Müşteri Listesini Yenile"
            >
              <RefreshCw className="w-4 h-4" />
              Yenile
            </button>
            <button
              onClick={() => setShowDeletedCustomers(!showDeletedCustomers)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${showDeletedCustomers
                ? 'border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 focus:ring-red-500'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-blue-500'
                }`}
            >
              {showDeletedCustomers ? 'Aktif Müşteriler' : 'Silinen Müşteriler'}
            </button>
            {canCreateCustomer() && (
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Yeni Müşteri
              </button>
            )}
          </div>
        }
      >
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Müşteri adı, telefon veya TC ara..."
            className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-9 pr-4 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
      </PageToolbar>

      <div className="flex-1 bg-white overflow-hidden flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto">
          <CustomerTable
            customers={showDeletedCustomers ? deletedCustomers : customers}
            loading={showDeletedCustomers ? deletedCustomersLoading : loading}
            sortBy={sortBy}
            sortOrder={sortOrder}
            handleSort={handleSort}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            canUpdate={canUpdateCustomer()}
            canDelete={canDeleteCustomer()}
            onRowDoubleClick={(id) => navigate(`/customers/${id}`)}
            showDeleted={showDeletedCustomers}
            handleRestore={handleRestoreCustomer}
            handlePermanentDelete={handlePermanentDeleteCustomer}
            formatNumber={formatNumberForDisplay}
          />
        </div>

        {!loading && !showDeletedCustomers && totalPages > 1 && (
          <div className="border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">
                <span className="font-medium">{customers.length}</span> kayıt gösteriliyor (Sayfa {currentPage}/{totalPages})
              </div>
              <nav className="relative z-0 inline-flex rounded shadow-sm -space-x-px">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1.5 rounded-l border border-gray-300 bg-white text-xs font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Önceki
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2 py-1.5 rounded-r border border-gray-300 bg-white text-xs font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Sonraki
                </button>
              </nav>
            </div>
          </div>
        )}
      </div>

      <CustomerFormModal
        show={showAddModal || showEditModal}
        onClose={resetForm}
        onSubmit={handleSubmit}
        formData={formData}
        setFormData={setFormData}
        showEditModal={showEditModal}
        formSubmitting={formSubmitting}
      />

      <CustomerBalanceModal
        show={showBalanceModal}
        onClose={() => { setShowBalanceModal(false); resetForm(); }}
        onSubmit={handleBalanceSubmit}
        selectedCustomer={selectedCustomer}
        balanceFormData={balanceFormData}
        handleInputChange={(e) => setBalanceFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))}
        amountInput={amountInput}
        handleAmountChange={handleAmountChange}
        handleAmountBlur={handleAmountBlur}
        formatNumber={formatNumberForDisplay}
        formSubmitting={formSubmitting}
      />

      <CustomerListModal
        show={showCustomersListModal}
        onClose={() => setShowCustomersListModal(false)}
        customers={customers}
        onCustomerSelect={(id) => { setShowCustomersListModal(false); navigate(`/customers/${id}`); }}
      />
    </div>
  );
};

export default Customers;
