import React from 'react';
import ActiveCustomersModal from './modals/ActiveCustomersModal';
import CashFlowModal from './modals/CashFlowModal';
import ProfitModal from './modals/ProfitModal';
import CashOperationsModal from './modals/CashOperationsModal';
import ServiceDataModal from './modals/ServiceDataModal';
import SoldQuantityModal from './modals/SoldQuantityModal';
import CarSoldQuantityModal from './modals/CarSoldQuantityModal';

const DashboardModals = ({
    // Active Customers
    showActiveCustomersModal,
    setShowActiveCustomersModal,
    // Cash Flow
    showCashFlowModal,
    setShowCashFlowModal,
    dashboardData,
    getDateRangeText,
    // Profit
    showProfitModal,
    setShowProfitModal,
    // Expenses (NOTE: Legacy code merged this into Cash Operations)
    showExpenseListModal,
    setShowExpenseListModal,
    // Sold Quantity
    showSoldQuantityModal,
    setShowSoldQuantityModal,
    soldProducts,
    loadingSoldProducts,
    // Car Sold Quantity
    showCarSoldQuantityModal,
    setShowCarSoldQuantityModal,
    carSoldProducts,
    loadingCarSoldProducts,
    // Cash Operations (Income & Expenses)
    showCashIncomeModal,
    setShowCashIncomeModal,
    cashIncomeDraft,
    cashIncomeRemoved,
    cashIncomeModalLoading,
    addCashIncomeDraft,
    removeCashIncomeDraft,
    handleCashIncomeDraftChange,
    savingCashIncome,
    cashExpenseDraft,
    cashExpenseRemoved,
    savingCashExpenses,
    addCashExpenseDraft,
    removeCashExpenseDraft,
    handleCashExpenseDraftChange,
    handleSaveCashOperations,
    // Service Data
    showServiceDataModal,
    setShowServiceDataModal,
    serviceFormDraft,
    serviceFormRemoved,
    savingServiceForm,
    addServiceDraftItem,
    removeServiceDraftItem,
    handleServiceDraftChange,
    handleSaveServiceData,
    // Utils
    getTotalAmount
}) => {
    return (
        <>
            {/* Active Customers Modal */}
            <ActiveCustomersModal
                show={showActiveCustomersModal}
                onClose={() => setShowActiveCustomersModal(false)}
                transactions={dashboardData?.systemFlows?.payments || []}
            />

            {/* Cash Flow Modal */}
            <CashFlowModal
                show={showCashFlowModal}
                onClose={() => setShowCashFlowModal(false)}
                dailyCashFlow={dashboardData?.dailyCashFlow}
            />

            {/* Profit Analysis Modal */}
            <ProfitModal
                show={showProfitModal}
                onClose={() => setShowProfitModal(false)}
                productProfits={dashboardData?.productProfits}
                getDateRangeText={getDateRangeText}
            />

            {/* Cash Operations Modal (Gelir & Gider) */}
            <CashOperationsModal
                show={showCashIncomeModal || showExpenseListModal}
                onClose={() => {
                    setShowCashIncomeModal(false);
                    setShowExpenseListModal(false);
                }}
                loading={cashIncomeModalLoading}
                incomeDraft={cashIncomeDraft}
                expenseDraft={cashExpenseDraft}
                incomeRemoved={cashIncomeRemoved}
                expenseRemoved={cashExpenseRemoved}
                getDateRangeText={getDateRangeText}
                addIncomeDraft={addCashIncomeDraft}
                removeIncomeDraft={removeCashIncomeDraft}
                handleIncomeDraftChange={handleCashIncomeDraftChange}
                addExpenseDraft={addCashExpenseDraft}
                removeExpenseDraft={removeCashExpenseDraft}
                handleExpenseDraftChange={handleCashExpenseDraftChange}
                handleSaveCashOperations={handleSaveCashOperations}
                savingCashIncome={savingCashIncome}
                savingCashExpenses={savingCashExpenses}
                getTotalAmount={getTotalAmount}
            />

            {/* Service Data Modal */}
            <ServiceDataModal
                show={showServiceDataModal}
                onClose={() => setShowServiceDataModal(false)}
                saving={savingServiceForm}
                draft={serviceFormDraft}
                removed={serviceFormRemoved}
                getDateRangeText={getDateRangeText}
                addDraftItem={addServiceDraftItem}
                removeDraftItem={removeServiceDraftItem}
                handleDraftChange={handleServiceDraftChange}
                handleSave={handleSaveServiceData}
                getTotalAmount={getTotalAmount}
            />

            {/* Sold Products Modal */}
            <SoldQuantityModal
                show={showSoldQuantityModal}
                onClose={() => setShowSoldQuantityModal(false)}
                loading={loadingSoldProducts}
                soldProducts={soldProducts}
            />

            {/* Car Sold Products Modal */}
            <CarSoldQuantityModal
                show={showCarSoldQuantityModal}
                onClose={() => setShowCarSoldQuantityModal(false)}
                loading={loadingCarSoldProducts}
                carSoldProducts={carSoldProducts}
            />
        </>
    );
};

export default DashboardModals;
