import { useState, useEffect, useMemo, useCallback } from 'react';
import employeeService from '../services/employeeService';
import bonusService from '../services/bonusService';

const useBonuses = (userRole, showSuccess, showError) => {
    // Data State
    const [employees, setEmployees] = useState([]);
    const [bonuses, setBonuses] = useState([]);
    const [monthlyBonuses, setMonthlyBonuses] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal & Loading States
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showBonusModal, setShowBonusModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [editingBonus, setEditingBonus] = useState(null);
    const [isSubmittingEmployee, setIsSubmittingEmployee] = useState(false);
    const [isDeletingEmployee, setIsDeletingEmployee] = useState(null);
    const [isSubmittingBonus, setIsSubmittingBonus] = useState(false);
    const [isDeletingBonus, setIsDeletingBonus] = useState(null);

    // Period Navigation
    const [periodType, setPeriodType] = useState('daily');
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

    // Forms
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
        bonus_date: new Date().toISOString().split('T')[0]
    });

    // Formatting Utils
    const formatDateForAPI = useCallback((date) => {
        const normalized = new Date(date);
        normalized.setHours(0, 0, 0, 0);
        const year = normalized.getFullYear();
        const month = (normalized.getMonth() + 1).toString().padStart(2, '0');
        const day = normalized.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }, []);

    // Memoized Values
    const totalBonuses = useMemo(() => (
        bonuses.reduce((sum, bonus) => sum + parseFloat(bonus.amount || 0), 0)
    ), [bonuses]);

    const bonusesByEmployee = useMemo(() => {
        return bonuses.reduce((acc, bonus) => {
            if (!bonus.employee_id) return acc;
            acc[bonus.employee_id] = (acc[bonus.employee_id] || 0) + parseFloat(bonus.amount || 0);
            return acc;
        }, {});
    }, [bonuses]);

    const monthlyBonusesByEmployee = useMemo(() => {
        return monthlyBonuses.reduce((acc, bonus) => {
            if (!bonus.employee_id) return acc;
            acc[bonus.employee_id] = (acc[bonus.employee_id] || 0) + parseFloat(bonus.amount || 0);
            return acc;
        }, {});
    }, [monthlyBonuses]);

    // Data Fetching
    const fetchEmployees = useCallback(async () => {
        const result = await employeeService.getEmployees();
        if (result.success) {
            setEmployees(result.employees);
        } else {
            showError(result.error);
        }
    }, [showError]);

    const fetchBonuses = useCallback(async () => {
        setLoading(true);
        const result = await bonusService.getBonuses({
            startDate: formatDateForAPI(startDate),
            endDate: formatDateForAPI(endDate)
        });
        if (result.success) {
            setBonuses(result.bonuses);
        } else {
            showError(result.error);
        }
        setLoading(false);
    }, [startDate, endDate, formatDateForAPI, showError]);

    const fetchMonthlyBonuses = useCallback(async () => {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        endOfMonth.setHours(23, 59, 59, 999);

        const result = await bonusService.getBonuses({
            startDate: formatDateForAPI(startOfMonth),
            endDate: formatDateForAPI(endOfMonth)
        });
        if (result.success) {
            setMonthlyBonuses(result.bonuses);
        }
    }, [formatDateForAPI]);

    // Period Handlers
    const handlePreviousPeriod = () => {
        const diffTime = endDate.getTime() - startDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const newStartDate = new Date(startDate);
        newStartDate.setDate(newStartDate.getDate() - diffDays);
        const newEndDate = new Date(endDate);
        newEndDate.setDate(newEndDate.getDate() - diffDays);
        setStartDate(newStartDate);
        setEndDate(newEndDate);
    };

    const handleNextPeriod = () => {
        const diffTime = endDate.getTime() - startDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const newStartDate = new Date(startDate);
        newStartDate.setDate(newStartDate.getDate() + diffDays);
        const newEndDate = new Date(endDate);
        newEndDate.setDate(newEndDate.getDate() + diffDays);
        setStartDate(newStartDate);
        setEndDate(newEndDate);
    };

    const handlePeriodTypeChange = (type) => {
        setPeriodType(type);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (type === 'daily') {
            const start = new Date(today);
            const end = new Date(today);
            end.setHours(23, 59, 59, 999);
            setStartDate(start);
            setEndDate(end);
        } else if (type === 'monthly') {
            const start = new Date(today.getFullYear(), today.getMonth(), 1);
            const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
            end.setHours(23, 59, 59, 999);
            setStartDate(start);
            setEndDate(end);
        } else if (type === 'yearly') {
            const start = new Date(today.getFullYear(), 0, 1);
            const end = new Date(today.getFullYear(), 11, 31);
            end.setHours(23, 59, 59, 999);
            setStartDate(start);
            setEndDate(end);
        }
    };

    // Employee Form Handlers
    const handleEmployeeFormChange = (e) => {
        const { name, value } = e.target;
        setEmployeeFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetEmployeeForm = useCallback(() => {
        setEmployeeFormData({
            first_name: '',
            last_name: '',
            phone: '',
            email: '',
            hire_date: new Date().toISOString().split('T')[0]
        });
        setEditingEmployee(null);
    }, []);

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

    const handleEmployeeSubmit = async (e) => {
        e.preventDefault();
        if (isSubmittingEmployee) return;

        setIsSubmittingEmployee(true);
        const result = editingEmployee
            ? await employeeService.updateEmployee(editingEmployee.id, employeeFormData)
            : await employeeService.createEmployee(employeeFormData);

        if (result.success) {
            showSuccess(result.message);
            setShowEmployeeModal(false);
            resetEmployeeForm();
            fetchEmployees();
        } else {
            showError(result.error);
        }
        setIsSubmittingEmployee(false);
    };

    const handleDeleteEmployee = async (employeeId) => {
        if (!window.confirm('Bu çalışanı silmek istediğinizden emin misiniz?')) return;
        setIsDeletingEmployee(employeeId);
        const result = await employeeService.deleteEmployee(employeeId);
        if (result.success) {
            showSuccess(result.message);
            fetchEmployees();
        } else {
            showError(result.error);
        }
        setIsDeletingEmployee(null);
    };

    // Bonus Form Handlers
    const handleBonusFormChange = (e) => {
        const { name, value } = e.target;
        setBonusFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetBonusForm = useCallback(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        setBonusFormData({
            employee_id: '',
            amount: '',
            bonus_date: todayStr
        });
        setEditingBonus(null);
    }, []);

    const handleEditBonus = (bonus) => {
        setEditingBonus(bonus);
        setBonusFormData({
            employee_id: bonus.employee_id,
            amount: bonus.amount,
            bonus_date: bonus.bonus_date
        });
        setShowBonusModal(true);
    };

    const handleBonusSubmit = async (e) => {
        e.preventDefault();
        if (isSubmittingBonus) return;

        if (!bonusFormData.employee_id) return showError('Lütfen bir çalışan seçin');
        if (!bonusFormData.amount || parseFloat(bonusFormData.amount) <= 0) return showError('Lütfen geçerli bir tutar girin');

        setIsSubmittingBonus(true);
        const result = editingBonus
            ? await bonusService.updateBonus(editingBonus.id, bonusFormData)
            : await bonusService.createBonus(bonusFormData);

        if (result.success) {
            showSuccess(result.message);
            setShowBonusModal(false);
            resetBonusForm();
            fetchBonuses();
            fetchMonthlyBonuses();
        } else {
            showError(result.error);
        }
        setIsSubmittingBonus(false);
    };

    const handleDeleteBonus = async (bonusId) => {
        if (!window.confirm('Bu primi silmek istediğinizden emin misiniz?')) return;
        setIsDeletingBonus(bonusId);
        const result = await bonusService.deleteBonus(bonusId);
        if (result.success) {
            showSuccess(result.message);
            fetchBonuses();
            fetchMonthlyBonuses();
        } else {
            showError(result.error);
        }
        setIsDeletingBonus(null);
    };

    // Initial Load
    useEffect(() => {
        if (userRole === 'admin') {
            fetchEmployees();
            fetchMonthlyBonuses();
        }
    }, [userRole, fetchEmployees, fetchMonthlyBonuses]);

    useEffect(() => {
        if (userRole === 'admin') {
            fetchBonuses();
        }
    }, [userRole, fetchBonuses]);

    return {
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
    };
};

export default useBonuses;
