
import React from 'react';
import { Invoice, InvoiceType, InvoiceStatus } from '../types';

interface InvoicePreviewProps {
  invoice: Invoice;
}

const statusColorMap: Record<InvoiceStatus, string> = {
    [InvoiceStatus.Paid]: 'text-green-500 border-green-500',
    [InvoiceStatus.Unpaid]: 'text-yellow-500 border-yellow-500',
    [InvoiceStatus.Overdue]: 'text-red-500 border-red-500',
    [InvoiceStatus.Draft]: 'text-slate-500 border-slate-500',
};

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice }) => {
  const isElectricity = invoice.type === InvoiceType.Electricity;

  return (
    <div id="invoice-preview" className="bg-white dark:bg-slate-800 p-8 rounded-lg shadow-lg">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">INVOICE</h1>
          <p className="text-slate-500 dark:text-slate-400">{invoice.invoiceNumber}</p>
        </div>
        <div className={`text-2xl font-bold uppercase border-2 p-2 rounded-lg ${statusColorMap[invoice.status] || statusColorMap.Draft}`}>
          {invoice.status}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="font-semibold text-slate-600 dark:text-slate-300 mb-2">Billed To</h2>
          <p className="font-bold text-slate-800 dark:text-slate-100">{invoice.customer.name || 'N/A'}</p>
          <p className="text-slate-500 dark:text-slate-400">{invoice.customer.email}</p>
          <p className="text-slate-500 dark:text-slate-400">{invoice.customer.address}</p>
        </div>
        <div className="text-right">
          <h2 className="font-semibold text-slate-600 dark:text-slate-300 mb-2">Invoice Details</h2>
          <p><span className="font-semibold">Issue Date:</span> {invoice.issueDate}</p>
          <p><span className="font-semibold">Due Date:</span> {invoice.dueDate}</p>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-700">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase">Description</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase">Qty</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase">Rate</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase">Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
            {isElectricity ? (
              <>
                <tr>
                  <td className="px-4 py-2">Energy Consumption</td>
                  <td className="px-4 py-2 text-right">{(invoice.currentReading || 0) - (invoice.previousReading || 0)} kWh</td>
                  <td className="px-4 py-2 text-right">${(invoice.unitRate || 0).toFixed(3)}</td>
                  <td className="px-4 py-2 text-right">${(((invoice.currentReading || 0) - (invoice.previousReading || 0)) * (invoice.unitRate || 0)).toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">Fixed Charges</td>
                  <td className="px-4 py-2 text-right">1</td>
                  <td className="px-4 py-2 text-right">${(invoice.fixedCharges || 0).toFixed(2)}</td>
                  <td className="px-4 py-2 text-right">${(invoice.fixedCharges || 0).toFixed(2)}</td>
                </tr>
              </>
            ) : (
              invoice.items.map(item => (
                <tr key={item.id}>
                  <td className="px-4 py-2">
                    <p className="font-medium text-slate-800 dark:text-slate-100">{item.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
                  </td>
                  <td className="px-4 py-2 text-right">{item.quantity}</td>
                  <td className="px-4 py-2 text-right">${item.rate.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right">${(item.quantity * item.rate).toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end mt-8">
        <div className="w-full max-w-xs space-y-2 text-slate-700 dark:text-slate-300">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">${invoice.subtotal.toFixed(2)}</span>
          </div>
          {invoice.discountAmount > 0 && (
              <div className="flex justify-between">
                  <span>Discount ({invoice.discount.type === 'percentage' ? `${invoice.discount.value}%` : 'Flat'})</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">-${invoice.discountAmount.toFixed(2)}</span>
              </div>
          )}
          <div className="flex justify-between">
            <span>Tax ({invoice.taxRate}%)</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">${invoice.taxAmount.toFixed(2)}</span>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-600 my-2"></div>
          <div className="flex justify-between text-xl font-bold text-slate-900 dark:text-white">
            <span>Grand Total</span>
            <span>${invoice.grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>Thank you for your business!</p>
      </div>
    </div>
  );
};

export default InvoicePreview;
