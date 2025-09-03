import React from 'react';

const DashboardCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, children, className = '' }) => (
  <div className={`bg-gray-800 rounded-lg shadow-xl p-4 flex flex-col ${className}`}>
    <h2 className="text-lg font-bold text-sky-400 mb-3 flex items-center">
      {icon}
      <span className="ml-2">{title}</span>
    </h2>
    <div className="space-y-3 text-gray-300 flex-grow flex flex-col">{children}</div>
  </div>
);

export default DashboardCard;
