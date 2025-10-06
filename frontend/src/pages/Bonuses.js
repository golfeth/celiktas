import React, { useState, useEffect } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { 
  Users, 
  Plus,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Award
} from 'lucide-react';
import { employeesAPI, employeeBonusesAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const Bonuses = () => {
  const { userRole } = useAuth();
  const { showSuccess, showError } = useNotification();

  // State
  const [employees, setEmployees] = useState([]);
  const [filteredBonuses, setFilteredBonuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bonusStats, setBonusStats] = useState({
    totalAmount: 0,
    bonusCount: 0,
    uniqueEmployees: 0
  });

  // Modals
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showBonusModal, setShowBonusModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editingBonus, setEditingBonus] = useState(null);

  // Date filter
  const [dateFilter, setDateFilter] = useState('today');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  // Form data
  const [employeeFormData, setEmployeeFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    hire_date: new Date().toISOString().split('T')[0]
  });

  const [bonusFormData, setBonusFormData] = useState({
    employee_id: '',
    amount: '',
    bonus_date: new Date().toISOString().split('T')[0],
    bonus_type: 'Satış Primi'
  });

  // Bonus type options
  const bonusTypeOptions = [
    'Satış Primi',
    'Performans Primi',
    'Yıllık İkramiye',
    'Proje Tamamlama',
    'Özel Durum',
    'Diğer'
  ];

  // Helper functions for date range
  const getWeekRange = (date) => {
    const current = new Date(date);
    const day = current.getDay();
    const mondayOffset = day === 0 ? 6 : day - 1;
    
    const monday = new Date(current);
    monday.setDate(current.getDate() - mondayOffset);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return { start: monday, end: sunday };
  };

  const handleDateFilterChange = (filter) => {
    setDateFilter(filter);
    const today = new Date();
    setSelectedDate(today);
    
    switch (filter) {
      case 'today':
        setStartDate(today);
        setEndDate(today);
        break;
      case 'week':
        const weekRange = getWeekRange(today);
        setStartDate(weekRange.start);
        setEndDate(weekRange.end);
        break;
      case 'month':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        setStartDate(monthStart);
        setEndDate(monthEnd);
        break;
      default:
        setStartDate(today);
        setEndDate(today);
    }
  };

  const handleDateChange = (direction) => {
    const currentDate = new Date(selectedDate);
    
    switch (dateFilter) {
      case 'today':
        currentDate.setDate(currentDate.getDate() + direction);
        setSelectedDate(currentDate);
        setStartDate(currentDate);
        setEndDate(currentDate);
        break;
      case 'week':
        currentDate.setDate(currentDate.getDate() + (direction * 7));
        const newWeekRange = getWeekRange(currentDate);
        setSelectedDate(currentDate);
        setStartDate(newWeekRange.start);
        setEndDate(newWeekRange.end);
        break;
      case 'month':
        currentDate.setMonth(currentDate.getMonth() + direction);
        const newMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const newMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        setSelectedDate(currentDate);
        setStartDate(newMonthStart);
        setEndDate(newMonthEnd);
        break;
      default:
        break;
    }
  };

  // Format date for display
  const formatDateForDisplay = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('tr-TR', options);
  };

  // Format date for API (YYYY-MM-DD)
  const formatDateForAPI = (date) => {
    return new Date(date).toISOString().split('T')[0];
  };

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
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate)
      });
      
      const bonusData = response.data.bonuses || [];
      setFilteredBonuses(bonusData);

      // Calculate stats
      const totalAmount = bonusData.reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0);
      const uniqueEmployees = new Set(bonusData.map(b => b.employee_id)).size;
      
      setBonusStats({
        totalAmount,
        bonusCount: bonusData.length,
        uniqueEmployees
      });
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
    fetchBonuses();
    // fetchEmployees and fetchBonuses are stable within this component scope
    // and only depend on startDate/endDate via captured values
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole, startDate, endDate]);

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
      if (editingBonus) {
        await employeeBonusesAPI.updateBonus(editingBonus.id, bonusFormData);
        showSuccess('Prim başarıyla güncellendi');
      } else {
        await employeeBonusesAPI.createBonus(bonusFormData);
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
      bonus_date: new Date().toISOString().split('T')[0],
      bonus_type: 'Satış Primi'
    });
    setEditingBonus(null);
  };

  const handleEditBonus = (bonus) => {
    setEditingBonus(bonus);
    setBonusFormData({
      employee_id: bonus.employee_id,
      amount: bonus.amount,
      bonus_date: bonus.bonus_date,
      bonus_type: bonus.bonus_type || 'Satış Primi'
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
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                resetEmployeeForm();
                setShowEmployeeModal(true);
              }}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Çalışan Ekle
            </button>
            <button
              onClick={() => {
                resetBonusForm();
                setShowBonusModal(true);
              }}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Prim Ekle
            </button>
          </div>
        </div>
      </div>

      {/* Date Filter */}
      <div className="bg-white border-b px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => handleDateFilterChange('today')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                dateFilter === 'today' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Bugün
            </button>
            <button
              onClick={() => handleDateFilterChange('week')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                dateFilter === 'week' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Bu Hafta
            </button>
            <button
              onClick={() => handleDateFilterChange('month')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                dateFilter === 'month' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Bu Ay
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => handleDateChange(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="text-center">
              <div className="text-sm text-gray-600">Tarih Aralığı</div>
              <div className="font-semibold">
                {formatDateForDisplay(startDate)} - {formatDateForDisplay(endDate)}
              </div>
            </div>

            <button
              onClick={() => handleDateChange(1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 px-6 py-4 border-b">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Toplam Prim Tutarı</p>
              <p className="text-3xl font-bold mt-2">
                {bonusStats.totalAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
              </p>
            </div>
            <div className="w-10 h-10 text-green-200 flex items-center justify-center text-xl font-bold">₺</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Verilen Prim Sayısı</p>
              <p className="text-3xl font-bold mt-2">{bonusStats.bonusCount}</p>
            </div>
            <Award className="w-10 h-10 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Prim Alan Çalışan</p>
              <p className="text-3xl font-bold mt-2">{bonusStats.uniqueEmployees}</p>
            </div>
            <Users className="w-10 h-10 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* Employees List */}
        <div className="bg-white border-r flex flex-col h-full">
          <div className="px-4 py-3 border-b bg-gray-50">
            <h2 className="text-lg font-bold text-gray-800 flex items-center">
              <Users className="w-5 h-5 mr-2 text-indigo-600" />
              Çalışanlar
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {employees.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Henüz çalışan eklenmemiş
              </div>
            ) : (
              <div className="space-y-2">
                {employees.map((employee) => (
                  <div 
                    key={employee.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">
                        {employee.first_name} {employee.last_name}
                      </h3>
                      {employee.phone && (
                        <p className="text-sm text-gray-600 mt-1">{employee.phone}</p>
                      )}
                      {employee.email && (
                        <p className="text-xs text-gray-500 mt-1">{employee.email}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditEmployee(employee)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEmployee(employee.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bonuses List */}
        <div className="bg-white flex flex-col h-full">
          <div className="px-4 py-3 border-b bg-gray-50">
            <h2 className="text-lg font-bold text-gray-800 flex items-center">
              <Award className="w-5 h-5 mr-2 text-indigo-600" />
              Primler
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
            ) : filteredBonuses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Seçili tarih aralığında prim bulunamadı
              </div>
            ) : (
              <div className="space-y-2">
                {filteredBonuses.map((bonus) => (
                  <div 
                    key={bonus.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {bonus.employees?.first_name} {bonus.employees?.last_name}
                        </h3>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditBonus(bonus)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Düzenle"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBonus(bonus.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">Tutar:</span>
                        <span className="font-semibold text-green-600 ml-2">
                          {parseFloat(bonus.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Tarih:</span>
                        <span className="ml-2">{formatDateForDisplay(bonus.bonus_date)}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-600">Tür:</span>
                        <span className="ml-2 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
                          {bonus.bonus_type}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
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

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prim Türü *
                  </label>
                  <select
                    name="bonus_type"
                    value={bonusFormData.bonus_type}
                    onChange={handleBonusFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {bonusTypeOptions.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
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
