import React from 'react';
import { Plus, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import PageToolbar from '../components/PageToolbar';
import useBonuses from '../hooks/useBonuses';
import BonusPeriodFilter from '../components/bonuses/BonusPeriodFilter';
import EmployeeList from '../components/bonuses/EmployeeList';
import BonusList from '../components/bonuses/BonusList';
import EmployeeModal from '../components/bonuses/EmployeeModal';
import BonusModal from '../components/bonuses/BonusModal';

const Bonuses = () => {
  const { userRole } = useAuth();
  const { showSuccess, showError } = useNotification();

  const {
    // Data
    employees, bonuses, totalBonuses, loading,
    bonusesByEmployee, monthlyBonusesByEmployee,

    // Modal & Selection States
    showEmployeeModal, setShowEmployeeModal,
    showBonusModal, setShowBonusModal,
    editingEmployee, editingBonus,
    isSubmittingEmployee, isDeletingEmployee,
    isSubmittingBonus, isDeletingBonus,

    // Period & Date Filters
    periodType, startDate, endDate,
    setStartDate, setEndDate,
    handlePreviousPeriod, handleNextPeriod, handlePeriodTypeChange,

    // Form Data & Handlers
    employeeFormData, handleEmployeeFormChange, handleEmployeeSubmit, resetEmployeeForm, handleEditEmployee, handleDeleteEmployee,
    bonusFormData, handleBonusFormChange, handleBonusSubmit, resetBonusForm, handleEditBonus, handleDeleteBonus
  } = useBonuses(userRole, showSuccess, showError);

  // Format date for display
  const formatDateForDisplay = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('tr-TR', options);
  };

  // Access control
  if (userRole !== 'admin') {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Yetkisiz Erişim</h2>
          <p className="text-gray-500">Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <PageToolbar
        subtitle={`Seçili dönem: ${startDate.toLocaleDateString('tr-TR')} - ${endDate.toLocaleDateString('tr-TR')}`}
        right={
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
              Toplam prim: <span className="font-semibold">{totalBonuses.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</span>
            </div>
            <button
              onClick={() => {
                resetEmployeeForm();
                setShowEmployeeModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-green-700"
            >
              <Plus className="h-4 w-4" />
              Çalışan Ekle
            </button>
            <button
              onClick={() => {
                resetBonusForm();
                setShowBonusModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Prim Ekle
            </button>
          </div>
        }
      >
        <BonusPeriodFilter
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          periodType={periodType}
          handlePreviousPeriod={handlePreviousPeriod}
          handleNextPeriod={handleNextPeriod}
          handlePeriodTypeChange={handlePeriodTypeChange}
        />
      </PageToolbar>

      <div className="flex-1 overflow-hidden px-6 py-4">
        <div className="grid h-full gap-4 lg:grid-cols-[1.15fr_1fr]">
          <EmployeeList
            employees={employees}
            bonusesByEmployee={bonusesByEmployee}
            monthlyBonusesByEmployee={monthlyBonusesByEmployee}
            handleEditEmployee={handleEditEmployee}
            handleDeleteEmployee={handleDeleteEmployee}
            isDeletingEmployee={isDeletingEmployee}
          />

          <BonusList
            bonuses={bonuses}
            loading={loading}
            handleEditBonus={handleEditBonus}
            handleDeleteBonus={handleDeleteBonus}
            isDeletingBonus={isDeletingBonus}
            formatDateForDisplay={formatDateForDisplay}
          />
        </div>
      </div>

      <EmployeeModal
        showModal={showEmployeeModal}
        setShowModal={setShowEmployeeModal}
        editingEmployee={editingEmployee}
        employeeFormData={employeeFormData}
        handleEmployeeFormChange={handleEmployeeFormChange}
        handleEmployeeSubmit={handleEmployeeSubmit}
        resetEmployeeForm={resetEmployeeForm}
        isSubmitting={isSubmittingEmployee}
      />

      <BonusModal
        showModal={showBonusModal}
        setShowModal={setShowBonusModal}
        editingBonus={editingBonus}
        bonusFormData={bonusFormData}
        handleBonusFormChange={handleBonusFormChange}
        handleBonusSubmit={handleBonusSubmit}
        resetBonusForm={resetBonusForm}
        isSubmitting={isSubmittingBonus}
        employees={employees}
      />
    </div>
  );
};

export default Bonuses;
