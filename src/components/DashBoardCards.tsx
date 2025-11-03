// src/components/DashboardCard.tsx

import React from 'react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  description,
  icon,
  className = '',
}) => {
  return (
    <div
      className={`relative p-6 bg-white rounded-xl shadow-md border border-gray-100 flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{value}</p>
        </div>
        {icon && <div className="text-indigo-500 text-3xl">{icon}</div>}
      </div>
      {description && (
        <p className="text-sm text-gray-500 mt-2">{description}</p>
      )}
    </div>
  );
};

export default DashboardCard;
