import React from 'react';

const PageToolbar = ({ children, right }) => (
  <div className="border-b bg-white px-6 py-4">
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        {children}
      </div>
      {right && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          {right}
        </div>
      )}
    </div>
  </div>
);

export default PageToolbar;
