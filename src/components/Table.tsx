// src/components/Table.tsx

import React from 'react';

// Export the Column interface
export interface Column<T> {
  header: string;
  accessor: keyof T | ((data: T) => React.ReactNode);
  render?: (data: T) => React.ReactNode; // Optional custom renderer
  className?: string; // Optional class for the column
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyAccessor: keyof T | ((data: T) => string); // Unique key for each row
  className?: string;
  emptyMessage?: string;
}

const Table = <T extends object>({
  data,
  columns,
  keyAccessor,
  className = '',
  emptyMessage = 'No data available',
}: TableProps<T>): React.ReactElement => {
  // Fix: Ensure that `getKeyValue` always returns a `React.ReactNode` by converting non-ReactNode types to string.
  const getKeyValue = (
    item: T,
    accessor: keyof T | ((data: T) => React.ReactNode)
  ): React.ReactNode => {
    if (typeof accessor === 'function') {
      return accessor(item);
    }
    const value = item[accessor];
    // Convert Date objects to locale string or other non-ReactNode types to string for rendering
    if (value instanceof Date) {
      return value.toLocaleDateString();
    }
    if (typeof value === 'object' && value !== null) {
      // If it's an object that isn't a ReactNode, stringify it or handle specifically
      return JSON.stringify(value);
    }
    return String(value);
  };