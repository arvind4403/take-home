'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Customer, 
  FilterState, 
  SortState, 
  PaginationState, 
  TableState,
  CustomerFormData 
} from '../../types';

interface UseCustomersReturn {
  customers: Customer[];
  filteredCustomers: Customer[];
  loading: boolean;
  error: string | null;
  filters: FilterState;
  sort: SortState;
  pagination: PaginationState;
  table: TableState;
  modals: {
    edit: boolean;
    add: boolean;
    delete: boolean;
  };
  editingCustomer: Customer | null;
  customerToDelete: Customer | null;
  formData: CustomerFormData;
  formErrors: Record<string, string>;
  
  // Actions
  setFilters: (filters: Partial<FilterState>) => void;
  setSort: (sort: SortState) => void;
  setPagination: (pagination: Partial<PaginationState>) => void;
  setTable: (table: Partial<TableState>) => void;
  setModals: (modals: Partial<{ edit: boolean; add: boolean; delete: boolean }>) => void;
  setEditingCustomer: (customer: Customer | null) => void;
  setCustomerToDelete: (customer: Customer | null) => void;
  setFormData: (formData: CustomerFormData) => void;
  setFormErrors: (errors: Record<string, string>) => void;
  
  // Business logic
  fetchCustomers: () => Promise<void>;
  handleEdit: (customer: Customer) => void;
  handleDelete: (customer: Customer) => void;
  handleAddNew: () => void;
  handleSaveEdit: () => Promise<void>;
  handleSaveNew: () => Promise<void>;
  handleConfirmDelete: () => Promise<void>;
  handleSelectCustomer: (id: number) => void;
  handleSelectAll: (checked: boolean) => void;
  exportToCSV: () => void;
}

const useCustomers = (): UseCustomersReturn => {
  // State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFiltersState] = useState<FilterState>({
    searchTerm: '',
    statusFilter: 'all',
    companyFilter: '',
    dateRangeFilter: { start: '', end: '' },
    revenueMin: '',
    revenueMax: '',
    selectedTags: [],
  });
  
  const [sort, setSortState] = useState<SortState>({
    field: '',
    order: 'asc',
  });
  
  const [pagination, setPaginationState] = useState<PaginationState>({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0,
  });
  
  const [table, setTableState] = useState<TableState>({
    selectedCustomers: [],
    selectAll: false,
  });
  
  const [modals, setModalsState] = useState({
    edit: false,
    add: false,
    delete: false,
  });
  
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    status: 'pending',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    revenue: '',
    tags: [],
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/customers?_limit=100');
      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setError('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  }, []);

  // Filter and sort customers
  const filterAndSortCustomers = useCallback(() => {
    let filtered = [...customers];

    // Apply search filter
    if (filters.searchTerm) {
      filtered = filtered.filter((customer) =>
        customer.firstName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        customer.lastName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(filters.searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filters.statusFilter !== 'all') {
      filtered = filtered.filter((customer) => customer.status === filters.statusFilter);
    }

    // Apply company filter
    if (filters.companyFilter) {
      filtered = filtered.filter((customer) =>
        customer.company.toLowerCase().includes(filters.companyFilter.toLowerCase())
      );
    }

    // Apply date range filter
    if (filters.dateRangeFilter.start && filters.dateRangeFilter.end) {
      filtered = filtered.filter((customer) => {
        const created = new Date(customer.dateCreated);
        const start = new Date(filters.dateRangeFilter.start);
        const end = new Date(filters.dateRangeFilter.end);
        return created >= start && created <= end;
      });
    }

    // Apply revenue filter
    if (filters.revenueMin || filters.revenueMax) {
      filtered = filtered.filter((customer) => {
        const revenue = customer.revenue;
        const min = filters.revenueMin ? parseFloat(filters.revenueMin) : 0;
        const max = filters.revenueMax ? parseFloat(filters.revenueMax) : Infinity;
        return revenue >= min && revenue <= max;
      });
    }

    // Apply tags filter
    if (filters.selectedTags.length > 0) {
      filtered = filtered.filter((customer) =>
        filters.selectedTags.some(tag => customer.tags.includes(tag))
      );
    }

    // Apply sorting
    if (sort.field) {
      filtered.sort((a, b) => {
        const aValue = a[sort.field as keyof Customer];
        const bValue = b[sort.field as keyof Customer];
        
        if (sort.order === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    setFilteredCustomers(filtered);
    setPaginationState(prev => ({
      ...prev,
      currentPage: 1,
      totalItems: filtered.length,
      totalPages: Math.ceil(filtered.length / prev.itemsPerPage),
    }));
  }, [customers, filters, sort]);

  // Effects
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    filterAndSortCustomers();
  }, [filterAndSortCustomers]);

  useEffect(() => {
    if (table.selectAll) {
      setTableState(prev => ({
        ...prev,
        selectedCustomers: filteredCustomers.map(c => c.id),
      }));
    } else {
      setTableState(prev => ({
        ...prev,
        selectedCustomers: [],
      }));
    }
  }, [table.selectAll, filteredCustomers]);

  // Computed values
  const currentCustomers = useMemo(() => {
    const start = (pagination.currentPage - 1) * pagination.itemsPerPage;
    const end = start + pagination.itemsPerPage;
    return filteredCustomers.slice(start, end);
  }, [filteredCustomers, pagination.currentPage, pagination.itemsPerPage]);

  // Actions
  const setFilters = useCallback((newFilters: Partial<FilterState>) => {
    setFiltersState(prev => ({ ...prev, ...newFilters }));
  }, []);

  const setSort = useCallback((newSort: SortState) => {
    setSortState(newSort);
  }, []);

  const setPagination = useCallback((newPagination: Partial<PaginationState>) => {
    setPaginationState(prev => ({ ...prev, ...newPagination }));
  }, []);

  const setTable = useCallback((newTable: Partial<TableState>) => {
    setTableState(prev => ({ ...prev, ...newTable }));
  }, []);

  const setModals = useCallback((newModals: Partial<{ edit: boolean; add: boolean; delete: boolean }>) => {
    setModalsState(prev => ({ ...prev, ...newModals }));
  }, []);

  const handleEdit = useCallback((customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      company: customer.company,
      position: customer.position,
      status: customer.status,
      street: customer.address.street,
      city: customer.address.city,
      state: customer.address.state,
      zipCode: customer.address.zipCode,
      revenue: customer.revenue,
      tags: customer.tags,
    });
    setFormErrors({});
    setModals({ edit: true });
  }, []);

  const handleDelete = useCallback((customer: Customer) => {
    setCustomerToDelete(customer);
    setModals({ delete: true });
  }, []);

  const handleAddNew = useCallback(() => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      position: '',
      status: 'pending',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      revenue: '',
      tags: [],
    });
    setFormErrors({});
    setModals({ add: true });
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editingCustomer) return;

    try {
      const updatedCustomer = {
        ...editingCustomer,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        position: formData.position,
        status: formData.status,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        revenue: parseFloat(formData.revenue.toString()),
        lastUpdated: new Date().toISOString(),
      };

      const response = await fetch(`/api/customers/${editingCustomer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCustomer),
      });

      if (response.ok) {
        await fetchCustomers();
        setModals({ edit: false });
        setEditingCustomer(null);
        setFormData({} as CustomerFormData);
        setFormErrors({});
      }
    } catch (err) {
      console.error('Error updating customer:', err);
      setError('Failed to update customer');
    }
  }, [editingCustomer, formData, fetchCustomers]);

  const handleSaveNew = useCallback(async () => {
    try {
      const newCustomer = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        position: formData.position,
        status: formData.status,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        revenue: parseFloat(formData.revenue.toString()),
        tags: formData.tags || [],
        dateCreated: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      };

      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      });

      if (response.ok) {
        await fetchCustomers();
        setModals({ add: false });
        setFormData({} as CustomerFormData);
        setFormErrors({});
      }
    } catch (err) {
      console.error('Error adding customer:', err);
      setError('Failed to add customer');
    }
  }, [formData, fetchCustomers]);

  const handleConfirmDelete = useCallback(async () => {
    if (!customerToDelete) return;

    try {
      const response = await fetch(`/api/customers/${customerToDelete.id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        await fetchCustomers();
        setModals({ delete: false });
        setCustomerToDelete(null);
      }
    } catch (err) {
      console.error('Error deleting customer:', err);
      setError('Failed to delete customer');
    }
  }, [customerToDelete, fetchCustomers]);

  const handleSelectCustomer = useCallback((id: number) => {
    setTable(prev => ({
      ...prev,
      selectedCustomers: prev.selectedCustomers.includes(id)
        ? prev.selectedCustomers.filter(cId => cId !== id)
        : [...prev.selectedCustomers, id],
    }));
  }, [setTable]);

  const handleSelectAll = useCallback((checked: boolean) => {
    setTable({ selectAll: checked });
  }, [setTable]);

  const exportToCSV = useCallback(() => {
    console.log('Export to CSV clicked');
    alert('CSV export not implemented yet');
  }, []);

  return {
    customers,
    filteredCustomers,
    loading,
    error,
    filters,
    sort,
    pagination,
    table,
    modals,
    editingCustomer,
    customerToDelete,
    formData,
    formErrors,
    setFilters,
    setSort,
    setPagination,
    setTable,
    setModals,
    setEditingCustomer,
    setCustomerToDelete,
    setFormData,
    setFormErrors,
    fetchCustomers,
    handleEdit,
    handleDelete,
    handleAddNew,
    handleSaveEdit,
    handleSaveNew,
    handleConfirmDelete,
    handleSelectCustomer,
    handleSelectAll,
    exportToCSV,
    // Add currentCustomers to the return
    currentCustomers,
  };
};

export default useCustomers;

