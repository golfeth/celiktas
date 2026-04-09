import React from 'react';
import { Users as UsersIcon } from 'lucide-react';

const CustomerStats = ({ totalCustomers }) => {
    return (
        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100/50">
            <UsersIcon className="w-3.5 h-3.5" />
            <span className="text-xs font-bold leading-none">{totalCustomers}</span>
        </div>
    );
};

export default CustomerStats;
