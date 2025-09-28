'use client';

import React, { useState, useEffect } from 'react';
import { Customer, CustomerFormData, FormErrors, CustomerFormEventHandler } from '../../types';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: CustomerFormEventHandler;
  customer?: Customer;
  title: string;
  isLoading?: boolean;
}

const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customer,
  title,
  isLoading = false,
}) => {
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

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (customer) {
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
    } else {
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
    }
    setFormErrors({});
  }, [customer, isOpen]);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    
    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (formData.email && !formData.email.includes('@')) errors.email = 'Invalid email';
    if (!formData.phone.trim()) errors.phone = 'Phone is required';
    if (!formData.company.trim()) errors.company = 'Company is required';
    if (!formData.position.trim()) errors.position = 'Position is required';
    if (!formData.status) errors.status = 'Status is required';
    if (!formData.street.trim()) errors.street = 'Street is required';
    if (!formData.city.trim()) errors.city = 'City is required';
    if (!formData.state.trim()) errors.state = 'State is required';
    if (!formData.zipCode.trim()) errors.zipCode = 'Zip code is required';
    if (formData.revenue && isNaN(Number(formData.revenue))) errors.revenue = 'Revenue must be a number';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
    }
  };

  const handleInputChange = (field: keyof CustomerFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (formErrors[field as keyof FormErrors]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 max-h-screen overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block mb-1">First Name</label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.firstName && <span className="text-red-500 text-xs">{formErrors.firstName}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Last Name</label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.lastName && <span className="text-red-500 text-xs">{formErrors.lastName}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.email && <span className="text-red-500 text-xs">{formErrors.email}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Phone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.phone && <span className="text-red-500 text-xs">{formErrors.phone}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Company</label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => handleInputChange('company', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.company ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.company && <span className="text-red-500 text-xs">{formErrors.company}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Position</label>
            <input
              type="text"
              value={formData.position}
              onChange={(e) => handleInputChange('position', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.position ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.position && <span className="text-red-500 text-xs">{formErrors.position}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Status</label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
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
              onChange={(e) => handleInputChange('street', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.street ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.street && <span className="text-red-500 text-xs">{formErrors.street}</span>}
          </div>
          
          <div>
            <label className="block mb-1">City</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.city ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.city && <span className="text-red-500 text-xs">{formErrors.city}</span>}
          </div>
          
          <div>
            <label className="block mb-1">State</label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.state ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.state && <span className="text-red-500 text-xs">{formErrors.state}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Zip Code</label>
            <input
              type="text"
              value={formData.zipCode}
              onChange={(e) => handleInputChange('zipCode', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.zipCode ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.zipCode && <span className="text-red-500 text-xs">{formErrors.zipCode}</span>}
          </div>
          
          <div>
            <label className="block mb-1">Revenue</label>
            <input
              type="number"
              value={formData.revenue}
              onChange={(e) => handleInputChange('revenue', e.target.value)}
              className={`w-full px-3 py-2 border rounded text-gray-900 placeholder-gray-400 ${formErrors.revenue ? 'border-red-500' : 'border-gray-300'}`}
            />
            {formErrors.revenue && <span className="text-red-500 text-xs">{formErrors.revenue}</span>}
          </div>
        </div>
        
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-100"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerModal;

