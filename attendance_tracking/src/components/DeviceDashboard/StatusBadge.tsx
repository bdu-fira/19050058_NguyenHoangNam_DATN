import React from 'react';

const StatusBadge: React.FC<{ status: 'success' | 'error' | 'warning' | 'info'; children: React.ReactNode }> = ({ status, children }) => {
    const colors = {
        success: 'bg-green-500/20 text-green-300',
        error: 'bg-red-500/20 text-red-300',
        warning: 'bg-yellow-500/20 text-yellow-300',
        info: 'bg-sky-500/20 text-sky-300',
    };
    return <div className={`p-2 rounded-md text-center text-sm ${colors[status]}`}>{children}</div>;
};

export default StatusBadge;
