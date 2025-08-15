
import React, { useState } from 'react';
import { Invoice, InvoiceStatus } from '../types';

interface InvoiceHistoryProps {
  invoices: Invoice[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: InvoiceStatus) => void;
}

const statusColorMap: Record<InvoiceStatus, string> = {
  [InvoiceStatus.Paid]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  [InvoiceStatus.Unpaid]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [InvoiceStatus.Overdue]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  [InvoiceStatus.Draft]: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
};

const InvoiceHistory: React.FC<InvoiceHistoryProps> = ({ invoices, onEdit, onDelete, onUpdateStatus }) => {
  const [filter, setFilter] = useState('');

  const filteredInvoices = invoices.filter(invoice => 
    invoice.invoiceNumber.toLowerCase().includes(filter.toLowerCase()) ||
    invoice.customer.name.toLowerCase().includes(filter.toLowerCase())
  ).sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Invoice History</h1>
        <div className="w-full sm:w-auto">
            <input 
                type="text"
                placeholder="Search by Invoice # or Customer..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="w-full sm:w-64 block rounded-md border-0 py-1.5 px-2 text-slate-900 dark:text-white bg-white dark:bg-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 dark:ring-slate-600 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 transition"
            />
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Invoice #</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Customer</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Amount</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Status</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
            {filteredInvoices.length > 0 ? filteredInvoices.map(invoice => (
              <tr key={invoice.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600 dark:text-primary-400">{invoice.invoiceNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200">{invoice.customer.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{invoice.issueDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200">${invoice.grandTotal.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <select
                    value={invoice.status}
                    onChange={(e) => onUpdateStatus(invoice.id, e.target.value as InvoiceStatus)}
                    className={`rounded-full px-2 py-1 text-xs font-semibold leading-5 border-none outline-none focus:ring-0 ${statusColorMap[invoice.status]}`}
                  >
                    {Object.values(InvoiceStatus).map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                  <button onClick={() => onEdit(invoice.id)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200">
                    <i className="fa-solid fa-pen-to-square"></i>
                  </button>
                  <button onClick={() => onDelete(invoice.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200">
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-500">
                  <i className="fa-solid fa-folder-open text-4xl mb-2"></i>
                  <p>No invoices found.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvoiceHistory;
