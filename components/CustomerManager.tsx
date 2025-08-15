
import React, { useState } from 'react';
import { Customer } from '../types';

interface CustomerManagerProps {
  customers: Customer[];
  setCustomers: (customers: Customer[]) => void;
}

const CustomerManager: React.FC<CustomerManagerProps> = ({ customers, setCustomers }) => {
  const [newCustomer, setNewCustomer] = useState<Omit<Customer, 'id'>>({ name: '', email: '', address: '', previousReading: 0 });
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const isNumeric = name === 'previousReading';
    const processedValue = isNumeric ? parseFloat(value) || 0 : value;

    if (editingCustomer) {
      setEditingCustomer({ ...editingCustomer, [name]: processedValue });
    } else {
      setNewCustomer({ ...newCustomer, [name]: processedValue });
    }
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCustomer) {
      if (editingCustomer.name) {
        setCustomers(customers.map(c => c.id === editingCustomer.id ? editingCustomer : c));
        setEditingCustomer(null);
      }
    } else {
      if (newCustomer.name) {
        setCustomers([...customers, { ...newCustomer, id: `cust-${Date.now()}` }]);
        setNewCustomer({ name: '', email: '', address: '', previousReading: 0 });
      }
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
  };
  
  const handleDelete = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
  };
  
  const currentFormData = editingCustomer || newCustomer;
  const formTitle = editingCustomer ? 'Edit Customer' : 'Add New Customer';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-1">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md sticky top-24">
          <h2 className="text-xl font-bold mb-4">{formTitle}</h2>
          <form onSubmit={handleSaveCustomer} className="space-y-4">
            <div>
              <label className="form-label">Name</label>
              <input type="text" name="name" value={currentFormData.name} onChange={handleInputChange} className="form-input" required />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" name="email" value={currentFormData.email || ''} onChange={handleInputChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">Address</label>
              <input type="text" name="address" value={currentFormData.address || ''} onChange={handleInputChange} className="form-input" />
            </div>
            <div>
              <label className="form-label">Previous Meter Reading (for Electricity)</label>
              <input type="number" name="previousReading" value={currentFormData.previousReading || 0} onChange={handleInputChange} className="form-input" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary w-full">{editingCustomer ? 'Update' : 'Add'} Customer</button>
              {editingCustomer && <button type="button" onClick={() => setEditingCustomer(null)} className="btn btn-secondary w-full">Cancel</button>}
            </div>
          </form>
        </div>
      </div>
      <div className="md:col-span-2">
         <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">Customer List</h1>
             <ul className="space-y-3">
              {customers.length > 0 ? customers.map(customer => (
                <li key={customer.id} className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{customer.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-300">{customer.email}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-300">{customer.address}</p>
                  </div>
                  <div className="flex-shrink-0 flex gap-3 self-end sm:self-center">
                    <button onClick={() => handleEdit(customer)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200">
                        <i className="fa-solid fa-pen-to-square"></i> Edit
                    </button>
                    <button onClick={() => handleDelete(customer.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200">
                        <i className="fa-solid fa-trash"></i> Delete
                    </button>
                  </div>
                </li>
              )) : (
                <p className="text-center py-10 text-slate-500">No customers yet. Add one to get started.</p>
              )}
             </ul>
        </div>
      </div>
      <style>{`
        .form-input { @apply block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 dark:text-white bg-white dark:bg-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 dark:ring-slate-600 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 transition; }
        .form-label { @apply block text-sm font-medium leading-6 text-slate-900 dark:text-slate-200 mb-1; }
        .btn { @apply inline-flex justify-center items-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors; }
        .btn-primary { @apply bg-primary-600 text-white hover:bg-primary-500; }
        .btn-secondary { @apply bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600; }
      `}</style>
    </div>
  );
};

export default CustomerManager;
