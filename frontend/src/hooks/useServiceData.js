import { useState, useCallback } from 'react';
import serviceDataService from '../services/serviceDataService';

/**
 * Custom hook for managing service data (income and expenses)
 * Handles fetching, saving, and state management of service data
 * @param {Function} onError - Error callback function
 * @returns {Object} Service data state and handlers
 */
const useServiceData = (onError) => {
    const [serviceData, setServiceData] = useState({
        income: [],
        expenses: []
    });
    const [loading, setLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    /**
     * Fetches service data for given date range
     */
    const fetchServiceData = useCallback(async (startDate, endDate) => {
        setLoading(true);
        try {
            const result = await serviceDataService.getServiceData({
                startDate: startDate?.toISOString?.() || startDate,
                endDate: endDate?.toISOString?.() || endDate
            });

            if (result.success) {
                setServiceData({
                    income: result.data.income || [],
                    expenses: result.data.expenses || []
                });
            } else {
                onError?.(`Servis verileri yüklenemedi: ${result.error}`);
                setServiceData({ income: [], expenses: [] });
            }
        } catch (error) {
            console.error('Fetch service data error:', error);
            onError?.('Servis verileri yüklenemedi');
            setServiceData({ income: [], expenses: [] });
        } finally {
            setLoading(false);
        }
    }, [onError]);

    /**
     * Saves service data (income and expenses)
     */
    const saveServiceData = useCallback(async (payload, onSuccess) => {
        setIsSaving(true);
        try {
            const result = await serviceDataService.saveServiceData(payload);

            if (result.success) {
                onSuccess?.(result.message);
                // Refetch data to ensure consistency
                if (payload.date) {
                    const date = new Date(payload.date);
                    await fetchServiceData(date, date);
                }
                return { success: true };
            } else {
                onError?.(`Kaydetme başarısız: ${result.error}`);
                return { success: false, error: result.error };
            }
        } catch (error) {
            console.error('Save service data error:', error);
            onError?.('Servis verileri kaydedilemedi');
            return { success: false, error: error.message };
        } finally {
            setIsSaving(false);
        }
    }, [fetchServiceData, onError]);

    /**
     * Gets total amount for a list of items
     */
    const getTotalAmount = useCallback((items = []) => {
        return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    }, []);

    /**
     * Gets summary of service data
     */
    const getSummary = useCallback(() => {
        return {
            totalIncome: getTotalAmount(serviceData.income),
            totalExpenses: getTotalAmount(serviceData.expenses),
            netFlow: getTotalAmount(serviceData.income) - getTotalAmount(serviceData.expenses)
        };
    }, [serviceData, getTotalAmount]);

    return {
        serviceData,
        setServiceData,
        loading,
        isSaving,
        fetchServiceData,
        saveServiceData,
        getTotalAmount,
        getSummary
    };
};

export default useServiceData;
