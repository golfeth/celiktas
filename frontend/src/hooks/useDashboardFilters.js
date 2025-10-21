import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabase';

const useDashboardFilters = (userRole, fetchAdminDashboardData) => {
    // Tarih filtreleme
    const [dateFilter, setDateFilter] = useState('today');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());

    // Haftanın başını ve sonunu hesaplayan yardımcı fonksiyon
    const getWeekRange = (date) => {
        const current = new Date(date);
        const day = current.getDay(); // 0 = Pazar, 1 = Pazartesi, ..., 6 = Cumartesi

        // Pazartesi'yi bulmak için: Pazar ise 6 gün geri, diğerleri (day-1) gün geri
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

    // Tarih değiştirme fonksiyonları
    const handleDateChange = useCallback((direction) => {
        const currentDate = new Date(selectedDate);

        switch (dateFilter) {
            case 'today':
                currentDate.setDate(currentDate.getDate() + direction);
                setSelectedDate(currentDate);
                setStartDate(currentDate);
                setEndDate(currentDate);
                break;
            case 'week':
                // Hafta değiştirirken, seçili tarihi 7 gün ileri/geri al
                currentDate.setDate(currentDate.getDate() + (direction * 7));
                // Yeni haftanın Pazartesi-Pazar aralığını hesapla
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
    }, [dateFilter, selectedDate]);

    // Klavye event handler'ı
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
                return; // Input alanlarındayken çalışmasın
            }

            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                handleDateChange(-1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                handleDateChange(1);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [dateFilter, selectedDate, handleDateChange]);

    // Tarih formatı
    const formatDate = (date) => {
        return date.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const getDateRangeText = () => {
        switch (dateFilter) {
            case 'today':
                return formatDate(selectedDate);
            case 'week':
                return `${formatDate(startDate)} - ${formatDate(endDate)}`;
            case 'month':
                return selectedDate.toLocaleDateString('tr-TR', {
                    month: 'long',
                    year: 'numeric'
                });
            case 'custom':
                return `${formatDate(startDate)} - ${formatDate(endDate)}`;
            default:
                return formatDate(selectedDate);
        }
    };

    // Auto-refresh for admin dashboard
    useEffect(() => {
        if (userRole === 'admin') {
            const interval = setInterval(() => {
                fetchAdminDashboardData(dateFilter, selectedDate, startDate, endDate);
            }, 300000); // 5 minutes

            return () => clearInterval(interval);
        }
    }, [userRole, fetchAdminDashboardData, dateFilter, selectedDate, startDate, endDate]);

    // Realtime updates: refresh dashboard on sales changes
    useEffect(() => {
        if (userRole !== 'admin') return;

        const channel = supabase.channel('realtime-dashboard');

        const subscribeTable = (table) => {
            channel.on('postgres_changes', { event: '*', schema: 'public', table }, async () => {
                try {
                    await fetchAdminDashboardData(dateFilter, selectedDate, startDate, endDate);
                } catch (e) {
                    console.error(`Realtime refresh error for ${table}:`, e);
                }
            });
        };

        subscribeTable('sales');
        subscribeTable('car_sales');
        subscribeTable('balance_transactions');
        subscribeTable('daily_expenses');
        subscribeTable('cash_expenses');
        subscribeTable('service_transactions');

        channel.subscribe();

        return () => {
            try {
                supabase.removeChannel(channel);
            } catch { }
        };
    }, [userRole, dateFilter, selectedDate, startDate, endDate, fetchAdminDashboardData]);

    return {
        dateFilter,
        selectedDate,
        startDate,
        endDate,
        handleDateFilterChange,
        handleDateChange,
        getDateRangeText,
        formatDate
    };
};

export default useDashboardFilters;
