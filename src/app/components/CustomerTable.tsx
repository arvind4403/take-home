'use client';

import React, { memo } from 'react';
import { Customer, TableState, CustomerEventHandler } from '../../types';

interface CustomerTableProps {
  customers: Customer[];
  tableState: TableState;
  onSelectCustomer: (id: number) => void;
  onSelectAll: (checked: boolean) => void;
  onEdit: CustomerEventHandler;
  onDelete: CustomerEventHandler;
}

const CustomerTable: React.FC<CustomerTableProps> = memo(({
  customers,
  tableState,
  onSelectCustomer,
  onSelectAll,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-gray-900">
        <thead>
          <tr className="bg-gray-50">
            <th className="border p-2 text-left text-gray-900">
              <input
                type="checkbox"
                checked={tableState.selectAll}
                onChange={(e) => onSelectAll(e.target.checked)}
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
          {customers.map((customer) => (
            <tr key={customer.id} className="hover:bg-gray-50">
              <td className="border p-2 text-gray-900">
                <input
                  type="checkbox"
                  checked={tableState.selectedCustomers.includes(customer.id)}
                  onChange={() => onSelectCustomer(customer.id)}
                />
              </td>
              <td className="border p-2 text-gray-900">
                {customer.firstName} {customer.lastName}
              </td>
              <td className="border p-2 text-gray-900">{customer.email}</td>
              <td className="border p-2 text-gray-900">{customer.company}</td>
              <td className="border p-2 text-gray-900">{customer.position}</td>
              <td className="border p-2 text-gray-900">
                <span className={`px-2 py-1 rounded-full text-xs ${
                  customer.status === 'active' ? 'bg-green-100 text-green-800' :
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
                  onClick={() => onEdit(customer)}
                  className="mr-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(customer)}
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
  );
});

CustomerTable.displayName = 'CustomerTable';

export default CustomerTable;
