import React from 'react';

const Section = ({ id, title, subtitle, actions, children }) => (
    <section id={id} className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
                <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
                {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
            </div>
            {actions && (
                <div className="flex flex-wrap gap-2">
                    {actions}
                </div>
            )}
        </div>
        <div className="p-6">
            {children}
        </div>
    </section>
);

export default Section;
