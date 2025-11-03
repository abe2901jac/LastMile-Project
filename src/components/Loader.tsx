// src/components/Loader.tsx

import React from 'react';

interface LoaderProps {
  message?: string;
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({
  message = 'Loading...',
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-4 ${className}`}
    >
      <div
        className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"
        role="status"
        aria-label="loading"
      ></div>
      <p className="mt-3 text-lg text-gray-600">{message}</p>
    </div>
  );
};

export default Loader;
