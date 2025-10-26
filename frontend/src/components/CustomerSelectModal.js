import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, User } from 'lucide-react';
import { customersAPI } from '../utils/api';
import { displayUpperCase } from '../utils/textUtils';

const CustomerSelectModal = ({ isOpen, onClose, onSelectCustomer, selectedCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load all customers on initial load
  const loadInitialCustomers = useCallback(async () => {
    try {
      setInitialLoading(true);

      const response = await customersAPI.getCustomers({
        limit: 50,
        sortBy: 'firstName',
        sortOrder: 'asc'
      });

      if (response.data && response.data.customers) {
        setCustomers(response.data.customers);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error('Customer loading error:', error);
      setCustomers([]);
    } finally {
      setInitialLoading(false);
    }
  }, []);

  // Customer search function
  const searchCustomers = useCallback(async (term) => {
    if (!term || term.length < 2) {
      // If no search term or less than 2 characters, show initial customers
      loadInitialCustomers();
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await customersAPI.getCustomers({ 
        search: term, 
        limit: 50,
        sortBy: 'firstName',
        sortOrder: 'asc'
      });
      
      if (response.data && response.data.customers) {
        setCustomers(response.data.customers);
      } else {
        setCustomers([]);
      }
      
    } catch (error) {
      console.error('Customer search error:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [loadInitialCustomers]);

  // Load customers when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      loadInitialCustomers();
    }
  }, [isOpen, loadInitialCustomers]);

  // Search when search term changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchCustomers(searchTerm);
    }, 500); // 500ms delay

    return () => clearTimeout(timeoutId);
  }, [searchTerm, searchCustomers]);

  // Select customer
  const handleSelectCustomer = (customer) => {
    onSelectCustomer(customer);
    onClose();
  };

  // Don't render if modal is closed
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4" style={{ backdropFilter: 'blur(2px)' }}>
      <div className="bg-white w-full max-w-md rounded-xl max-h-[80vh] overflow-hidden shadow-2xl transform transition-all">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">SELECT CUSTOMER</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="SEARCH BY CUSTOMER NAME, PHONE OR ID..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
          {searchTerm && (
            <p className="text-xs text-gray-500 mt-2">
              SEARCHING FOR "{displayUpperCase(searchTerm)}"...
            </p>
          )}
        </div>

        {/* Selected Customer Info */}
        {selectedCustomer && (
          <div className="p-4 bg-blue-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{displayUpperCase(selectedCustomer.fullName)}</p>
                  <p className="text-sm text-gray-500">{displayUpperCase(selectedCustomer.phone) || 'NO PHONE'}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-600 font-medium">SELECTED</p>
                <p className={`text-sm font-medium ${
                  selectedCustomer.balance > 0 ? 'text-red-600' :
                  selectedCustomer.balance < 0 ? 'text-green-600' : 'text-gray-600'
                }`}>
                  ${selectedCustomer.balance ? selectedCustomer.balance.toFixed(2) : '0.00'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Customer List */}
        <div className="flex-1 overflow-y-auto max-h-96">
          {initialLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Loading customers...</p>
            </div>
          ) : loading ? (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Searching...</p>
            </div>
          ) : customers && customers.length > 0 ? (
            <div className="space-y-1 p-2">
              {customers.map(customer => (
                <div
                  key={customer.id}
                  onClick={() => handleSelectCustomer(customer)}
                  className={`p-3 rounded-lg cursor-pointer hover:bg-gray-50 active:bg-gray-100 border transition-colors ${
                    selectedCustomer?.id === customer.id 
                      ? 'border-blue-300 bg-blue-50' 
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{displayUpperCase(customer.fullName)}</p>
                      <p className="text-sm text-gray-500 truncate">
                        {displayUpperCase(customer.phone) || 'NO PHONE'}
                      </p>
                      {customer.tcNumber && (
                        <p className="text-xs text-gray-400">TC: {displayUpperCase(customer.tcNumber)}</p>
                      )}
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-xs text-gray-500">BALANCE</p>
                      <p className={`text-sm font-medium ${
                        customer.balance > 0 ? 'text-red-600' :
                        customer.balance < 0 ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        ${customer.balance ? customer.balance.toFixed(2) : '0.00'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <User className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500">
                {searchTerm ? 'NO CUSTOMERS FOUND' : 'CUSTOMER LIST IS EMPTY'}
              </p>
              {searchTerm && (
                <p className="text-sm text-gray-400 mt-1">
                  TRY A DIFFERENT SEARCH TERM
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              CANCEL
            </button>
            {selectedCustomer && (
              <button
                onClick={() => handleSelectCustomer(selectedCustomer)}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                SELECT
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSelectModal;