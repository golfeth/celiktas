import React, { useState, useEffect, useMemo } from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  X,
  Award,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { employeesAPI, employeeBonusesAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const Bonuses = () => {
  const { userRole } = useAuth();
  const { showSuccess, showError } = useNotification();

  // State
  const [employees, setEmployees] = useState([]);
  const [bonuses, setBonuses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showBonusModal, setShowBonusModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editingBonus, setEditingBonus] = useState(null);

  // Date filter
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });

  // Form data
  const [employeeFormData, setEmployeeFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    hire_date: new Date().toISOString().split('T')[0]
  });

  const [bonusFormData, setBonusFormData] = useState(() => ({
    employee_id: '',
    amount: '',
    bonus_date: new Date().toISOString().split('T')[0]
  }));

  // Format date for display
  const formatDateForDisplay = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('tr-TR', options);
  };

  const formatDateForAPI = (date) => {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized.toISOString().split('T')[0];
  };

  const shiftSelectedDate = (days) => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + days);
    nextDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (nextDate > today) {
      nextDate.setTime(today.getTime());
    }
    setSelectedDate(nextDate);
    setBonusFormData(prev => ({
      ...prev,
      bonus_date: formatDateForAPI(nextDate)
    }));
  };

  const dailyTotal = useMemo(() => (
    bonuses.reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0)
  ), [bonuses]);

  const dailyBonusesByEmployee = useMemo(() => {
    return bonuses.reduce((acc, bonus) => {
      if (!bonus.employee_id) return acc;
      acc[bonus.employee_id] = (acc[bonus.employee_id] || 0) + parseFloat(bonus.amount || 0);
      return acc;
    }, {});
  }, [bonuses]);

  // Fetch data
  const fetchEmployees = async () => {
    try {
      const response = await employeesAPI.getEmployees();
      setEmployees(response.data.employees || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      showError('Çalışanlar yüklenirken hata oluştu');
    }
  };

  const fetchBonuses = async () => {
    try {
      setLoading(true);
      const response = await employeeBonusesAPI.getBonuses({
        date: formatDateForAPI(selectedDate)
      });

      const bonusData = response.data.bonuses || [];
      setBonuses(bonusData);
    } catch (error) {
      console.error('Error fetching bonuses:', error);
      showError('Primler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (userRole !== 'admin') return;
    fetchEmployees();
  }, [userRole]);

  useEffect(() => {
    if (userRole !== 'admin') return;
    fetchBonuses();
  }, [userRole, selectedDate]);

  // Employee form handlers
  const handleEmployeeFormChange = (e) => {
    const { name, value } = e.target;
    setEmployeeFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingEmployee) {
        await employeesAPI.updateEmployee(editingEmployee.id, employeeFormData);
        showSuccess('Çalışan başarıyla güncellendi');
      } else {
        await employeesAPI.createEmployee(employeeFormData);
        showSuccess('Çalışan başarıyla eklendi');
      }
      
      setShowEmployeeModal(false);
      resetEmployeeForm();
      fetchEmployees();
    } catch (error) {
      console.error('Error saving employee:', error);
      showError(editingEmployee ? 'Çalışan güncellenirken hata oluştu' : 'Çalışan eklenirken hata oluştu');
    }
  };

  const resetEmployeeForm = () => {
    setEmployeeFormData({
      first_name: '',
      last_name: '',
      phone: '',
      email: '',
      hire_date: new Date().toISOString().split('T')[0]
    });
    setEditingEmployee(null);
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);
    setEmployeeFormData({
      first_name: employee.first_name,
      last_name: employee.last_name,
      phone: employee.phone || '',
      email: employee.email || '',
      hire_date: employee.hire_date || new Date().toISOString().split('T')[0]
    });
    setShowEmployeeModal(true);
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (!window.confirm('Bu çalışanı silmek istediğinizden emin misiniz?')) return;
    
    try {
      await employeesAPI.deleteEmployee(employeeId);
      showSuccess('Çalışan başarıyla silindi');
      fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      showError('Çalışan silinirken hata oluştu');
    }
  };

  // Bonus form handlers
  const handleBonusFormChange = (e) => {
    const { name, value } = e.target;
    setBonusFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBonusSubmit = async (e) => {
    e.preventDefault();
    
    if (!bonusFormData.employee_id) {
      showError('Lütfen bir çalışan seçin');
      return;
    }

    if (!bonusFormData.amount || parseFloat(bonusFormData.amount) <= 0) {
      showError('Lütfen geçerli bir tutar girin');
      return;
    }
    
    try {
      const payload = {
        employee_id: bonusFormData.employee_id,
        amount: bonusFormData.amount,
        bonus_date: bonusFormData.bonus_date
      };

      if (editingBonus) {
        await employeeBonusesAPI.updateBonus(editingBonus.id, payload);
        showSuccess('Prim başarıyla güncellendi');
      } else {
        await employeeBonusesAPI.createBonus(payload);
        showSuccess('Prim başarıyla eklendi');
      }
      
      setShowBonusModal(false);
      resetBonusForm();
      fetchBonuses();
    } catch (error) {
      console.error('Error saving bonus:', error);
      showError(editingBonus ? 'Prim güncellenirken hata oluştu' : 'Prim eklenirken hata oluştu');
    }
  };

  const resetBonusForm = () => {
    setBonusFormData({
      employee_id: '',
      amount: '',
      bonus_date: formatDateForAPI(selectedDate)
    });
    setEditingBonus(null);
  };

  const handleEditBonus = (bonus) => {
    setEditingBonus(bonus);
    setBonusFormData({
      employee_id: bonus.employee_id,
      amount: bonus.amount,
      bonus_date: bonus.bonus_date
    });
    setShowBonusModal(true);
  };

  const handleDeleteBonus = async (bonusId) => {
    if (!window.confirm('Bu primi silmek istediğinizden emin misiniz?')) return;
    
    try {
      await employeeBonusesAPI.deleteBonus(bonusId);
      showSuccess('Prim başarıyla silindi');
      fetchBonuses();
    } catch (error) {
      console.error('Error deleting bonus:', error);
      showError('Prim silinirken hata oluştu');
    }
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
      <div className="border-b bg-white px-6 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Prim Yönetimi</h1>
            <p className="text-sm text-gray-500">Çalışan primlerini seçili gün için görüntüleyin ve yönetin.</p>
          </div>
          <div className="flex gap-2">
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
        </div>
      </div>

      <div className="border-b bg-white px-6 py-3">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
              <CalendarIcon className="h-5 w-5 text-indigo-600" />
              <span className="text-sm font-medium text-gray-700">Günlük primler</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-1 py-1">
              <button
                type="button"
                onClick={() => shiftSelectedDate(-1)}
                className="rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                aria-label="Önceki gün"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <DatePicker
                selected={selectedDate}
                onChange={(date) => {
                  if (!date) return;
                  const normalized = new Date(date);
                  normalized.setHours(0, 0, 0, 0);
                  setSelectedDate(normalized);
                  setBonusFormData(prev => ({
                    ...prev,
                    bonus_date: formatDateForAPI(normalized)
                  }));
                }}
                dateFormat="dd/MM/yyyy"
                locale={tr}
                className="w-32 rounded-md border border-transparent px-2 py-1 text-center text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                maxDate={new Date()}
              />
              <button
                type="button"
                onClick={() => shiftSelectedDate(1)}
                className="rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                aria-label="Sonraki gün"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="text-sm text-gray-500">
              {formatDateForDisplay(selectedDate)}
            </div>
          </div>
          <div className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm text-indigo-700">
            Günlük toplam prim: <span className="font-semibold">{dailyTotal.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-6 py-4">
        <div className="grid h-full gap-4 lg:grid-cols-[1.15fr_1fr]">
          <section className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <header className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
              <h2 className="flex items-center text-base font-semibold text-gray-800">
                <Users className="mr-2 h-5 w-5 text-indigo-600" />
                Çalışanlar
              </h2>
              <span className="text-sm text-gray-500">{employees.length} kayıt</span>
            </header>
            <div className="flex-1 overflow-y-auto p-4">
              {employees.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-sm text-gray-500">
                  Henüz çalışan eklenmemiş.
                </div>
              ) : (
                <ul className="space-y-3">
                  {employees.map((employee) => {
                    const employeeBonus = dailyBonusesByEmployee[employee.id] || 0;
                    return (
                      <li
                        key={employee.id}
                        className="flex items-center justify-between rounded-lg border border-transparent bg-gray-50 px-4 py-3 transition-colors hover:border-indigo-100 hover:bg-indigo-50"
                      >
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {employee.first_name} {employee.last_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {employeeBonus > 0
                              ? `Bugünkü prim: ${employeeBonus.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺`
                              : 'Bugün prim bulunmuyor'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditEmployee(employee)}
                            className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50"
                            title="Düzenle"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEmployee(employee.id)}
                            className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
                            title="Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          <section className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <header className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
              <h2 className="flex items-center text-base font-semibold text-gray-800">
                <Award className="mr-2 h-5 w-5 text-indigo-600" />
                Günlük Primler
              </h2>
              <span className="text-sm text-gray-500">{bonuses.length} kayıt</span>
            </header>
            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="flex h-full flex-col items-center justify-center text-sm text-gray-500">
                  Veriler yükleniyor...
                </div>
              ) : bonuses.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-sm text-gray-500">
                  Seçilen gün için prim bulunamadı.
                </div>
              ) : (
                <ul className="space-y-3">
                  {bonuses.map((bonus) => (
                    <li
                      key={bonus.id}
                      className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-colors hover:border-indigo-100 hover:bg-indigo-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {bonus.employees?.first_name} {bonus.employees?.last_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDateForDisplay(bonus.bonus_date)}
                          </p>
                        </div>
                        <span className="text-base font-semibold text-green-600">
                          {parseFloat(bonus.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                        </span>
                      </div>
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          onClick={() => handleEditBonus(bonus)}
                          className="rounded-lg px-3 py-1 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50"
                        >
                          Düzenle
                        </button>
                        <button
                          onClick={() => handleDeleteBonus(bonus.id)}
                          className="rounded-lg px-3 py-1 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          Sil
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Employee Modal */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingEmployee ? 'Çalışan Düzenle' : 'Yeni Çalışan'}
              </h2>
              <button
                onClick={() => {
                  setShowEmployeeModal(false);
                  resetEmployeeForm();
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleEmployeeSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ad *
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={employeeFormData.first_name}
                    onChange={handleEmployeeFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Soyad *
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={employeeFormData.last_name}
                    onChange={handleEmployeeFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={employeeFormData.phone}
                    onChange={handleEmployeeFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-posta
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={employeeFormData.email}
                    onChange={handleEmployeeFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    İşe Giriş Tarihi
                  </label>
                  <input
                    type="date"
                    name="hire_date"
                    value={employeeFormData.hire_date}
                    onChange={handleEmployeeFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmployeeModal(false);
                    resetEmployeeForm();
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  {editingEmployee ? 'Güncelle' : 'Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bonus Modal */}
      {showBonusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingBonus ? 'Prim Düzenle' : 'Yeni Prim'}
              </h2>
              <button
                onClick={() => {
                  setShowBonusModal(false);
                  resetBonusForm();
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleBonusSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Çalışan *
                  </label>
                  <select
                    name="employee_id"
                    value={bonusFormData.employee_id}
                    onChange={handleBonusFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Seçiniz</option>
                    {employees.map(employee => (
                      <option key={employee.id} value={employee.id}>
                        {employee.first_name} {employee.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tutar (₺) *
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={bonusFormData.amount}
                    onChange={handleBonusFormChange}
                    step="0.01"
                    min="0"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tarih *
                  </label>
                  <input
                    type="date"
                    name="bonus_date"
                    value={bonusFormData.bonus_date}
                    onChange={handleBonusFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowBonusModal(false);
                    resetBonusForm();
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  {editingBonus ? 'Güncelle' : 'Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bonuses;
