// Comprehensive TypeScript type definitions for Customer Dashboard

export type CustomerStatus = 'active' | 'inactive' | 'pending';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  position: string;
  status: CustomerStatus;
  address: Address;
  revenue: number;
  tags: string[];
  dateCreated: string;
  lastUpdated: string;
}

export interface CustomerFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  position: string;
  status: CustomerStatus;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  revenue: string | number;
  tags?: string[];
}

export interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  company?: string;
  position?: string;
  status?: string;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  revenue?: string;
}

export interface FilterOptions {
  searchTerm: string;
  statusFilter: CustomerStatus | 'all';
  companyFilter: string;
  dateRangeFilter: {
    start: string;
    end: string;
  };
  revenueMin: string;
  revenueMax: string;
  selectedTags: string[];
}

export interface SortOptions {
  field: string;
  order: 'asc' | 'desc';
}

export interface PaginationParams {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}

export interface CustomerApiResponse extends ApiResponse<Customer[]> {
  data: Customer[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export interface CustomerModalProps extends ModalProps {
  customer?: Customer;
  onSave: (customer: CustomerFormData) => void;
  isLoading?: boolean;
}

export interface DeleteModalProps extends ModalProps {
  customer: Customer;
  onConfirm: () => void;
  isLoading?: boolean;
}

export interface FilterState {
  searchTerm: string;
  statusFilter: CustomerStatus | 'all';
  companyFilter: string;
  dateRangeFilter: {
    start: string;
    end: string;
  };
  revenueMin: string;
  revenueMax: string;
  selectedTags: string[];
}

export interface SortState {
  field: string;
  order: 'asc' | 'desc';
}

export interface PaginationState {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface TableState {
  selectedCustomers: number[];
  selectAll: boolean;
}

export interface CustomerDashboardState {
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
  formErrors: FormErrors;
}

// API endpoint types
export interface CreateCustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  position: string;
  status: CustomerStatus;
  address: Address;
  revenue: number;
  tags: string[];
}

export interface UpdateCustomerRequest extends Partial<CreateCustomerRequest> {
  id: number;
}

export interface CustomerQueryParams {
  _limit?: number;
  _page?: number;
  _sort?: string;
  _order?: 'asc' | 'desc';
  search?: string;
  status?: CustomerStatus;
  company?: string;
  dateFrom?: string;
  dateTo?: string;
  revenueMin?: number;
  revenueMax?: number;
  tags?: string[];
}

// Utility types
export type SortableField = keyof Pick<Customer, 'firstName' | 'lastName' | 'company' | 'revenue' | 'dateCreated'>;

export type FilterField = keyof FilterState;

export type StatusOption = {
  value: CustomerStatus | 'all';
  label: string;
};

export type SortOption = {
  value: string;
  label: string;
};

// Event handler types
export type CustomerEventHandler = (customer: Customer) => void;
export type CustomerFormEventHandler = (formData: CustomerFormData) => void;
export type FilterChangeHandler = (filters: Partial<FilterState>) => void;
export type SortChangeHandler = (sort: SortState) => void;
export type PaginationChangeHandler = (pagination: Partial<PaginationState>) => void;