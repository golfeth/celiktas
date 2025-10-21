import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

const Collapsible = ({ title, subtitle, actions, defaultOpen = false, children }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                aria-expanded={isOpen}
            >
                <div className="flex items-center gap-3">
                    <ChevronRight className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    <div className="text-left">
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                    </div>
                </div>
                {actions && (
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        {actions}
                    </div>
                )}
            </button>
            {isOpen && (
                <div className="p-5 bg-white">
                    {children}
                </div>
            )}
        </div>
    );
};

export default Collapsible;
