'use client';

import React, { memo, useCallback } from 'react';
import { FilterState, SortState, FilterChangeHandler, SortChangeHandler } from '../../types';

interface CustomerFiltersProps {
  filters: FilterState;
  sort: SortState;
  onFilterChange: FilterChangeHandler;
  onSortChange: SortChangeHandler;
  onAddCustomer: () => void;
  onExportCSV: () => void;
}

const CustomerFilters: React.FC<CustomerFiltersProps> = memo(({
  filters,
  sort,
  onFilterChange,
  onSortChange,
  onAddCustomer,
  onExportCSV,
}) => {
  const handleInputChange = useCallback((field: keyof FilterState, value: string) => {
    onFilterChange({ [field]: value });
  }, [onFilterChange]);

  const handleDateRangeChange = useCallback((field: 'start' | 'end', value: string) => {
    onFilterChange({
      dateRangeFilter: {
        ...filters.dateRangeFilter,
        [field]: value,
      },
    });
  }, [onFilterChange, filters.dateRangeFilter]);

  const handleSortFieldChange = useCallback((field: string) => {
    onSortChange({ field, order: sort.order });
  }, [onSortChange, sort.order]);

  const handleSortOrderChange = useCallback(() => {
    onSortChange({ field: sort.field, order: sort.order === 'asc' ? 'desc' : 'asc' });
  }, [onSortChange, sort.field, sort.order]);

  return (
    <div className="mb-6 flex flex-wrap gap-4">
      <input
        type="text"
        placeholder="Search by name or email..."
        value={filters.searchTerm}
        onChange={(e) => handleInputChange('searchTerm', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg w-80 ${filters.searchTerm ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
      />
      
      <select
        value={filters.statusFilter}
        onChange={(e) => handleInputChange('statusFilter', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg ${filters.statusFilter === 'all' ? 'text-gray-500' : 'text-gray-900'}`}
      >
        <option value="all">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="pending">Pending</option>
      </select>
      
      <input
        type="text"
        placeholder="Filter by company..."
        value={filters.companyFilter}
        onChange={(e) => handleInputChange('companyFilter', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg ${filters.companyFilter ? 'text-gray-900' : 'text-gray-500'} placeholder-gray-400`}
      />
      
      <input
        type="date"
        value={filters.dateRangeFilter.start}
        onChange={(e) => handleDateRangeChange('start', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg ${filters.dateRangeFilter.start ? 'text-gray-900' : 'text-gray-500'}`}
      />
      
      <input
        type="date"
        value={filters.dateRangeFilter.end}
        onChange={(e) => handleDateRangeChange('end', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg ${filters.dateRangeFilter.end ? 'text-gray-900' : 'text-gray-500'}`}
      />
      
      <input
        type="number"
        placeholder="Min revenue"
        value={filters.revenueMin}
        onChange={(e) => handleInputChange('revenueMin', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg w-36 ${filters.revenueMin ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
      />
      
      <input
        type="number"
        placeholder="Max revenue"
        value={filters.revenueMax}
        onChange={(e) => handleInputChange('revenueMax', e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg w-36 ${filters.revenueMax ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
      />
      
      <select
        value={sort.field}
        onChange={(e) => handleSortFieldChange(e.target.value)}
        className={`px-4 py-2 border border-gray-300 rounded-lg ${sort.field === '' ? 'text-gray-500' : 'text-gray-900'}`}
      >
        <option value="">Sort by...</option>
        <option value="firstName">First Name</option>
        <option value="lastName">Last Name</option>
        <option value="company">Company</option>
        <option value="revenue">Revenue</option>
        <option value="dateCreated">Date Created</option>
      </select>
      
      <button
        onClick={handleSortOrderChange}
        className="px-4 py-2 bg-gray-500 rounded-lg hover:bg-gray-300"
      >
        {sort.order === 'asc' ? '↑' : '↓'}
      </button>
      
      <button
        onClick={onAddCustomer}
        className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
      >
        Add Customer
      </button>
      
      <button
        onClick={onExportCSV}
        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
      >
        Export CSV
      </button>
    </div>
  );
});

CustomerFilters.displayName = 'CustomerFilters';

export default CustomerFilters;
