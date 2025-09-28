'use client';

import { useState, useEffect } from 'react';

export default function CustomerDashboard() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<any>({});
  const [formErrors, setFormErrors] = useState<any>({});
  const [dateRangeFilter, setDateRangeFilter] = useState({ start: '', end: '' });
  const [companyFilter, setCompanyFilter] = useState('');
  const [revenueMin, setRevenueMin] = useState('');
  const [revenueMax, setRevenueMax] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);

  useEffect(() => {
    console.log('Fetching customers...');
    fetchCustomers();
  }, []);

  useEffect(() => {
    filterAndSortCustomers();
  }, [searchTerm, statusFilter, sortField, sortOrder, customers, dateRangeFilter, companyFilter, revenueMin, revenueMax, selectedTags]);

  useEffect(() => {
    if (selectAll) {
      setSelectedCustomers(filteredCustomers.map((c: any) => c.id));
    } else {
      setSelectedCustomers([]);
    }
  }, [selectAll, filteredCustomers]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/customers?_limit=100');
      const data = await response.json();
      console.log('Fetched customers:', data);
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setError('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortCustomers = () => {
    let filtered = [...customers];

    if (searchTerm) {
      filtered = filtered.filter((customer: any) =>
        customer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((customer: any) => customer.status === statusFilter);
    }

    if (companyFilter) {
      filtered = filtered.filter((customer: any) =>
        customer.company.toLowerCase().includes(companyFilter.toLowerCase())
      );
    }

    if (dateRangeFilter.start && dateRangeFilter.end) {
      filtered = filtered.filter((customer: any) => {
        const created = new Date(customer.dateCreated);
        const start = new Date(dateRangeFilter.start);
        const end = new Date(dateRangeFilter.end);
        return created >= start && created <= end;
      });
    }

    if (revenueMin || revenueMax) {
      filtered = filtered.filter((customer: any) => {
        const revenue = customer.revenue;
        const min = revenueMin ? parseFloat(revenueMin) : 0;
        const max = revenueMax ? parseFloat(revenueMax) : Infinity;
        return revenue >= min && revenue <= max;
      });
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter((customer: any) =>
        selectedTags.some(tag => customer.tags.includes(tag))
      );
    }

    if (sortField) {
      filtered.sort((a: any, b: any) => {
        if (sortOrder === 'asc') {
          return a[sortField] > b[sortField] ? 1 : -1;
        } else {
          return a[sortField] < b[sortField] ? 1 : -1;
        }
      });
    }

    setFilteredCustomers(filtered);
    setCurrentPage(1);
  };

  const handleEdit = (customer: any) => {
    console.log('Editing customer:', customer);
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
      revenue: customer.revenue
    });
    setShowEditModal(true);
  };

  const handleDelete = (customer: any) => {
    setCustomerToDelete(customer);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`/api/customers/${customerToDelete.id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        console.log('Customer deleted');
        fetchCustomers();
        setShowDeleteModal(false);
        setCustomerToDelete(null);
      }
    } catch (err) {
      console.error('Error deleting customer:', err);
      alert('Failed to delete customer');
    }
  };

  const validateForm = () => {
    const errors: any = {};
    if (!formData.firstName) errors.firstName = 'First name is required';
    if (!formData.lastName) errors.lastName = 'Last name is required';
    if (!formData.email) errors.email = 'Email is required';
    if (formData.email && !formData.email.includes('@')) errors.email = 'Invalid email';
    if (!formData.phone) errors.phone = 'Phone is required';
    if (!formData.company) errors.company = 'Company is required';
    if (!formData.position) errors.position = 'Position is required';
    if (!formData.status) errors.status = 'Status is required';
    if (!formData.street) errors.street = 'Street is required';
    if (!formData.city) errors.city = 'City is required';
    if (!formData.state) errors.state = 'State is required';
    if (!formData.zipCode) errors.zipCode = 'Zip code is required';
    if (formData.revenue && isNaN(formData.revenue)) errors.revenue = 'Revenue must be a number';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveEdit = async () => {
    if (!validateForm()) return;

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
          zipCode: formData.zipCode
        },
        revenue: parseFloat(formData.revenue),
        lastUpdated: new Date().toISOString()
      };

      const response = await fetch(`/api/customers/${editingCustomer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedCustomer)
      });

      if (response.ok) {
        console.log('Customer updated');
        fetchCustomers();
        setShowEditModal(false);
        setEditingCustomer(null);
        setFormData({});
        setFormErrors({});
      }
    } catch (err) {
      console.error('Error updating customer:', err);
      alert('Failed to update customer');
    }
  };

  const handleAddNew = () => {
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
      tags: []
    });
    setFormErrors({});
    setShowAddModal(true);
  };

  const handleSaveNew = async () => {
    if (!validateForm()) return;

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
          zipCode: formData.zipCode
        },
        revenue: parseFloat(formData.revenue),
        tags: formData.tags || [],
        dateCreated: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      };

      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newCustomer)
      });

      if (response.ok) {
        console.log('Customer added');
        fetchCustomers();
        setShowAddModal(false);
        setFormData({});
        setFormErrors({});
      }
    } catch (err) {
      console.error('Error adding customer:', err);
      alert('Failed to add customer');
    }
  };

  const exportToCSV = () => {
    console.log('Export to CSV clicked');
    alert('CSV export not implemented yet');
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCustomers = filteredCustomers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  const handleSelectCustomer = (id: number) => {
    if (selectedCustomers.includes(id)) {
      setSelectedCustomers(selectedCustomers.filter(cId => cId !== id));
    } else {
      setSelectedCustomers([...selectedCustomers, id]);
    }
  };

  if (loading) {
    return <div className="p-5">Loading customers...</div>;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow-md p-6 text-gray-900">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Customer Dashboard</h1>

        <div className="mb-6 flex flex-wrap gap-4">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`px-4 py-2 border border-gray-300 rounded-lg w-80 ${searchTerm ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`px-4 py-2 border border-gray-300 rounded-lg ${statusFilter === 'all' ? 'text-gray-400' : 'text-gray-900'}`}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>

          <input
            type="text"
            placeholder="Filter by company..."
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className={`px-4 py-2 border border-gray-300 rounded-lg ${companyFilter ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
          />

          <input
            type="date"
            value={dateRangeFilter.start}
            onChange={(e) => setDateRangeFilter({ ...dateRangeFilter, start: e.target.value })}
            className={`px-4 py-2 border border-gray-300 rounded-lg ${dateRangeFilter.start ? 'text-gray-900' : 'text-gray-400'}`}
          />

          <input
            type="date"
            value={dateRangeFilter.end}
            onChange={(e) => setDateRangeFilter({ ...dateRangeFilter, end: e.target.value })}
            className={`px-4 py-2 border border-gray-300 rounded-lg ${dateRangeFilter.end ? 'text-gray-900' : 'text-gray-400'}`}
          />

          <input
            type="number"
            placeholder="Min revenue"
            value={revenueMin}
            onChange={(e) => setRevenueMin(e.target.value)}
            className={`px-4 py-2 border border-gray-300 rounded-lg w-36 ${revenueMin ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
          />

          <input
            type="number"
            placeholder="Max revenue"
            value={revenueMax}
            onChange={(e) => setRevenueMax(e.target.value)}
            className={`px-4 py-2 border border-gray-300 rounded-lg w-36 ${revenueMax ? 'text-gray-900' : 'text-gray-400'} placeholder-gray-400`}
          />

          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value)}
            className={`px-4 py-2 border border-gray-300 rounded-lg ${sortField === '' ? 'text-gray-400' : 'text-gray-900'}`}
          >
            <option value="">Sort by...</option>
            <option value="firstName">First Name</option>
            <option value="lastName">Last Name</option>
            <option value="company">Company</option>
            <option value="revenue">Revenue</option>
            <option value="dateCreated">Date Created</option>
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-4 py-2 bg-gray-500 rounded-lg hover:bg-gray-300"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>

          <button
            onClick={handleAddNew}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
          >
            Add Customer
          </button>

          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Export CSV
          </button>
        </div>

        <div className="mb-4 text-sm text-gray-700">
          Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredCustomers.length)} of {filteredCustomers.length} customers
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-gray-900">
            <thead>
              <tr className="bg-gray-50">
                <th className="border p-2 text-left text-gray-900">
                  <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={(e) => setSelectAll(e.target.checked)}
                  />
                </th>
                <th className="border p-2 text-left text-gray-900">Name</th>
                <th className="border p-2 text-left text-gray-900">Email</th>
                <th className="border p-2 text-left text-gray-900">Company</th>
                <th className="border p-2 text-left text-gray-900">Position</th>
                <th className="border p-2 text-left text-gray-900">Status</th>
                <th className="border p-2 text-left text-gray-900">Revenue</th>
                <th className="border p-2 text-left text-gray-900">Location</th>
                <th className="border p-2 text-left text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentCustomers.map((customer: any) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="border p-2 text-gray-900">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.includes(customer.id)}
                      onChange={() => handleSelectCustomer(customer.id)}
                    />
                  </td>
                  <td className="border p-2 text-gray-900">
                    {customer.firstName} {customer.lastName}
                  </td>
                  <td className="border p-2 text-gray-900">{customer.email}</td>
                  <td className="border p-2 text-gray-900">{customer.company}</td>
                  <td className="border p-2 text-gray-900">{customer.position}</td>
                  <td className="border p-2 text-gray-900">
                    <span className={`px-2 py-1 rounded-full text-xs ${customer.status === 'active' ? 'bg-green-100 text-green-800' :
                      customer.status === 'inactive' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="border p-2 text-gray-900">${customer.revenue.toLocaleString()}</td>
                  <td className="border p-2 text-gray-900">{customer.address.city}, {customer.address.state}</td>
                  <td className="border p-2 text-gray-900">
                    <button
                      onClick={() => handleEdit(customer)}
                      className="mr-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(customer)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex justify-between items-center">
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              First
            </button>
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-1">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Last
            </button>
          </div>

          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(parseInt(e.target.value))}
            className="px-3 py-1 border rounded"
          >
            <option value="10">10 per page</option>
            <option value="25">25 per page</option>
            <option value="50">50 per page</option>
            <option value="100">100 per page</option>
          </select>
        </div>
      </div>

      {/* {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Edit Customer</h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-1">First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.firstName && <span className="text-red-500 text-xs">{formErrors.firstName}</span>}
              </div>

              <div>
                <label className="block mb-1">Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.lastName && <span className="text-red-500 text-xs">{formErrors.lastName}</span>}
              </div>

              <div>
                <label className="block mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.email && <span className="text-red-500 text-xs">{formErrors.email}</span>}
              </div>

              <div>
                <label className="block mb-1">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.phone && <span className="text-red-500 text-xs">{formErrors.phone}</span>}
              </div>

              <div>
                <label className="block mb-1">Company</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.company ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.company && <span className="text-red-500 text-xs">{formErrors.company}</span>}
              </div>

              <div>
                <label className="block mb-1">Position</label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.position ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.position && <span className="text-red-500 text-xs">{formErrors.position}</span>}
              </div>

              <div>
                <label className="block mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 ${formErrors.status ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
                {formErrors.status && <span className="text-red-500 text-xs">{formErrors.status}</span>}
              </div>

              <div>
                <label className="block mb-1">Street</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.street ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.street && <span className="text-red-500 text-xs">{formErrors.street}</span>}
              </div>

              <div>
                <label className="block mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.city ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.city && <span className="text-red-500 text-xs">{formErrors.city}</span>}
              </div>

              <div>
                <label className="block mb-1">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.state ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.state && <span className="text-red-500 text-xs">{formErrors.state}</span>}
              </div>

              <div>
                <label className="block mb-1">Zip Code</label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.zipCode ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.zipCode && <span className="text-red-500 text-xs">{formErrors.zipCode}</span>}
              </div>

              <div>
                <label className="block mb-1">Revenue</label>
                <input
                  type="number"
                  value={formData.revenue}
                  onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.revenue ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.revenue && <span className="text-red-500 text-xs">{formErrors.revenue}</span>}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCustomer(null);
                  setFormData({});
                  setFormErrors({});
                }}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )} */}
      {showEditModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 animate-scale-in max-h-[90vh] overflow-y-auto">
            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Edit Customer
            </h2>

            {/* Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.firstName && (
                  <span className="text-red-500 text-xs">{formErrors.firstName}</span>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.lastName && (
                  <span className="text-red-500 text-xs">{formErrors.lastName}</span>
                )}
              </div>

              {/* Email */}
              <div className="md:col-span-2">
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.email && (
                  <span className="text-red-500 text-xs">{formErrors.email}</span>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Phone
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.phone && (
                  <span className="text-red-500 text-xs">{formErrors.phone}</span>
                )}
              </div>

              {/* Company */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Company
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.company ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.company && (
                  <span className="text-red-500 text-xs">{formErrors.company}</span>
                )}
              </div>

              {/* Position */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Position
                </label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.position ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.position && (
                  <span className="text-red-500 text-xs">{formErrors.position}</span>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 ${formErrors.status ? 'border-red-500' : 'border-gray-300'
                    }`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
                {formErrors.status && (
                  <span className="text-red-500 text-xs">{formErrors.status}</span>
                )}
              </div>

              {/* Address Fields */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Street
                </label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.street ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.street && (
                  <span className="text-red-500 text-xs">{formErrors.street}</span>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.city ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.city && (
                  <span className="text-red-500 text-xs">{formErrors.city}</span>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.state ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.state && (
                  <span className="text-red-500 text-xs">{formErrors.state}</span>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Zip Code
                </label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.zipCode ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.zipCode && (
                  <span className="text-red-500 text-xs">{formErrors.zipCode}</span>
                )}
              </div>

              {/* Revenue */}
              <div className="md:col-span-2">
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Revenue
                </label>
                <input
                  type="number"
                  value={formData.revenue}
                  onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition text-gray-900 placeholder-gray-400 ${formErrors.revenue ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.revenue && (
                  <span className="text-red-500 text-xs">{formErrors.revenue}</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCustomer(null);
                  setFormData({});
                  setFormErrors({});
                }}
                className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition text-sm md:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-blue-500 text-white rounded-lg shadow-sm hover:bg-blue-600 transition text-sm md:text-base"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}


      {/* {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Add New Customer</h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-1">First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.firstName && <span className="text-red-500 text-xs">{formErrors.firstName}</span>}
              </div>

              <div>
                <label className="block mb-1">Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.lastName && <span className="text-red-500 text-xs">{formErrors.lastName}</span>}
              </div>

              <div>
                <label className="block mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.email && <span className="text-red-500 text-xs">{formErrors.email}</span>}
              </div>

              <div>
                <label className="block mb-1">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.phone && <span className="text-red-500 text-xs">{formErrors.phone}</span>}
              </div>

              <div>
                <label className="block mb-1">Company</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.company ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.company && <span className="text-red-500 text-xs">{formErrors.company}</span>}
              </div>

              <div>
                <label className="block mb-1">Position</label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.position ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.position && <span className="text-red-500 text-xs">{formErrors.position}</span>}
              </div>

              <div>
                <label className="block mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 ${formErrors.status ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                {formErrors.status && <span className="text-red-500 text-xs">{formErrors.status}</span>}
              </div>

              <div>
                <label className="block mb-1">Street</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.street ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.street && <span className="text-red-500 text-xs">{formErrors.street}</span>}
              </div>

              <div>
                <label className="block mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.city ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.city && <span className="text-red-500 text-xs">{formErrors.city}</span>}
              </div>

              <div>
                <label className="block mb-1">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.state ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.state && <span className="text-red-500 text-xs">{formErrors.state}</span>}
              </div>

              <div>
                <label className="block mb-1">Zip Code</label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.zipCode ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.zipCode && <span className="text-red-500 text-xs">{formErrors.zipCode}</span>}
              </div>

              <div>
                <label className="block mb-1">Revenue</label>
                <input
                  type="number"
                  value={formData.revenue}
                  onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                  className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.revenue ? 'border-red-500' : 'border-gray-300'}`}
                />
                {formErrors.revenue && <span className="text-red-500 text-xs">{formErrors.revenue}</span>}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setFormData({});
                  setFormErrors({});
                }}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNew}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Add Customer
              </button>
            </div>
          </div>
        </div>
      )} */}

      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 animate-scale-in max-h-[90vh] overflow-y-auto">
            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Add New Customer
            </h2>

            {/* Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  First Name
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.firstName && (
                  <span className="text-red-500 text-xs">{formErrors.firstName}</span>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Last Name
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.lastName && (
                  <span className="text-red-500 text-xs">{formErrors.lastName}</span>
                )}
              </div>

              {/* Email */}
              <div className="md:col-span-2">
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.email && (
                  <span className="text-red-500 text-xs">{formErrors.email}</span>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Phone
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.phone && (
                  <span className="text-red-500 text-xs">{formErrors.phone}</span>
                )}
              </div>

              {/* Company */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Company
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.company ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.company && (
                  <span className="text-red-500 text-xs">{formErrors.company}</span>
                )}
              </div>

              {/* Position */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Position
                </label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.position ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.position && (
                  <span className="text-red-500 text-xs">{formErrors.position}</span>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 ${formErrors.status ? 'border-red-500' : 'border-gray-300'
                    }`}
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                {formErrors.status && (
                  <span className="text-red-500 text-xs">{formErrors.status}</span>
                )}
              </div>

              {/* Address */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Street
                </label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.street ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.street && (
                  <span className="text-red-500 text-xs">{formErrors.street}</span>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.city ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.city && (
                  <span className="text-red-500 text-xs">{formErrors.city}</span>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.state ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.state && (
                  <span className="text-red-500 text-xs">{formErrors.state}</span>
                )}
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Zip Code
                </label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.zipCode ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.zipCode && (
                  <span className="text-red-500 text-xs">{formErrors.zipCode}</span>
                )}
              </div>

              {/* Revenue */}
              <div className="md:col-span-2">
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Revenue
                </label>
                <input
                  type="number"
                  value={formData.revenue}
                  onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition text-gray-900 placeholder-gray-400 ${formErrors.revenue ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {formErrors.revenue && (
                  <span className="text-red-500 text-xs">{formErrors.revenue}</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setFormData({});
                  setFormErrors({});
                }}
                className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition text-sm md:text-base"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNew}
                className="px-5 py-2 bg-green-500 text-white rounded-lg shadow-sm hover:bg-green-600 transition text-sm md:text-base"
              >
                Add Customer
              </button>
            </div>
          </div>
        </div>
      )}


      {showDeleteModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-in">
            {/* Title */}
            <h2 className="text-xl font-semibold text-gray-800 mb-3 text-center">
              Confirm Delete
            </h2>

            {/* Message */}
            <p className="text-gray-700 mb-2 text-center">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-red-500">
                {customerToDelete?.firstName} {customerToDelete?.lastName}
              </span>
              ?
            </p>
            <p className="text-sm text-gray-500 text-center mb-6">
              This action cannot be undone.
            </p>

            {/* Actions */}
            <div className="flex justify-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setCustomerToDelete(null);
                }}
                className="px-5 py-2 border text-gray-400 border-gray-300 rounded-lg hover:bg-gray-100 transition text-sm md:text-base"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 bg-red-500 text-white rounded-lg shadow-sm hover:bg-red-600 transition text-sm md:text-base"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}