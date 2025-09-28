'use client';

import React from 'react';
import useCustomers from '../hooks/useCustomers';
import CustomerFilters from './CustomerFilters';
import CustomerTable from './CustomerTable';
import Pagination from './Pagination';
import CustomerModal from './CustomerModal';
import DeleteModal from './DeleteModal';

const CustomerDashboardRefactored: React.FC = () => {
  const {
    // State
    loading,
    error,
    filters,
    sort,
    pagination,
    table,
    modals,
    editingCustomer,
    customerToDelete,
    currentCustomers,
    
    // Actions
    setFilters,
    setSort,
    setPagination,
    setTable,
    setModals,
    setEditingCustomer,
    setCustomerToDelete,
    
    // Business logic
    handleEdit,
    handleDelete,
    handleAddNew,
    handleSaveEdit,
    handleSaveNew,
    handleConfirmDelete,
    handleSelectCustomer,
    handleSelectAll,
    exportToCSV,
  } = useCustomers();

  const handlePageChange = (page: number) => {
    setPagination({ currentPage: page });
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    setPagination({ itemsPerPage, currentPage: 1 });
  };

  const handleCloseEditModal = () => {
    setModals({ edit: false });
    setEditingCustomer(null);
  };

  const handleCloseAddModal = () => {
    setModals({ add: false });
  };

  const handleCloseDeleteModal = () => {
    setModals({ delete: false });
    setCustomerToDelete(null);
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading customers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Customers</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow-md p-6 text-gray-900">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Customer Dashboard</h1>
        
        <CustomerFilters
          filters={filters}
          sort={sort}
          onFilterChange={setFilters}
          onSortChange={setSort}
          onAddCustomer={handleAddNew}
          onExportCSV={exportToCSV}
        />
        
        <div className="mb-4 text-sm text-gray-700">
          Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1}-
          {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of {pagination.totalItems} customers
        </div>
        
        <CustomerTable
          customers={currentCustomers}
          tableState={table}
          onSelectCustomer={handleSelectCustomer}
          onSelectAll={handleSelectAll}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
        
        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      </div>
      
      {/* Edit Modal */}
      <CustomerModal
        isOpen={modals.edit}
        onClose={handleCloseEditModal}
        onSave={handleSaveEdit}
        customer={editingCustomer}
        title="Edit Customer"
        isLoading={loading}
      />
      
      {/* Add Modal */}
      <CustomerModal
        isOpen={modals.add}
        onClose={handleCloseAddModal}
        onSave={handleSaveNew}
        title="Add New Customer"
        isLoading={loading}
      />
      
      {/* Delete Modal */}
      <DeleteModal
        isOpen={modals.delete}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        customer={customerToDelete}
        isLoading={loading}
      />
    </div>
  );
};

export default CustomerDashboardRefactored;

