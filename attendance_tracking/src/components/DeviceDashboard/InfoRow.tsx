import React from 'react';

const InfoRow: React.FC<{ label: string; value: React.ReactNode; valueClassName?: string }> = ({ label, value, valueClassName = 'text-teal-300' }) => (
  <div className="flex justify-between items-start py-1.5 border-b border-gray-700/50 last:border-b-0">
    <dt className="text-sm font-medium text-gray-400 whitespace-nowrap mr-2">{label}</dt>
    <dd className={`text-sm font-mono ml-2 text-right break-words ${valueClassName}`}>{value ?? 'N/A'}</dd>
  </div>
);

export default InfoRow;
