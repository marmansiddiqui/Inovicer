import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Invoice, Customer, Item, InvoiceType, InvoiceStatus } from '../types';
import { generateDescriptionSuggestions } from '../services/geminiService';
import { useDebounce } from '../hooks/useDebounce';
import { generatePDF } from '../services/pdfService';
import InvoicePreview from './InvoicePreview';

interface InvoiceFormProps {
  customers: Customer[];
  onSave: (invoice: Invoice) => void;
  initialInvoice?: Invoice | null;
  invoices: Invoice[];
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ customers, onSave, initialInvoice, invoices }) => {
  const [invoice, setInvoice] = useState<Invoice>(getInitialState());
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number | null>(null);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  function getInitialState(): Invoice {
    if (initialInvoice) return initialInvoice;
    const newInvoiceNumber = `INV-${(invoices.length + 1).toString().padStart(3, '0')}`;
    return {
      id: `invoice-${Date.now()}`,
      invoiceNumber: newInvoiceNumber,
      type: InvoiceType.Standard,
      status: InvoiceStatus.Draft,
      customer: { id: '', name: '' },
      items: [{ id: `item-${Date.now()}`, name: '', description: '', quantity: 1, rate: 0 }],
      taxRate: 10,
      discount: { type: 'percentage', value: 0 },
      subtotal: 0,
      taxAmount: 0,
      discountAmount: 0,
      grandTotal: 0,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      previousReading: 0,
      currentReading: 0,
      unitRate: 0.15,
      fixedCharges: 10,
    };
  }

  const debouncedInvoice = useDebounce(invoice, 500);

  useEffect(() => {
    if (!initialInvoice) {
      localStorage.setItem('draftInvoice', JSON.stringify(debouncedInvoice));
    }
  }, [debouncedInvoice, initialInvoice]);

  useEffect(() => {
    const draft = localStorage.getItem('draftInvoice');
    if (draft && !initialInvoice) {
      setInvoice(JSON.parse(draft));
    } else if (initialInvoice) {
      setInvoice(initialInvoice);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialInvoice]);

  const calculateTotals = useCallback(() => {
    let subtotal = 0;
    if (invoice.type === InvoiceType.Standard) {
        subtotal = invoice.items.reduce((acc, item) => acc + item.quantity * item.rate, 0);
    } else {
        const unitsUsed = (invoice.currentReading || 0) - (invoice.previousReading || 0);
        subtotal = (unitsUsed * (invoice.unitRate || 0)) + (invoice.fixedCharges || 0);
    }

    const discountAmount = invoice.discount.type === 'percentage'
      ? (subtotal * invoice.discount.value) / 100
      : invoice.discount.value;
    
    const subtotalAfterDiscount = subtotal - discountAmount;
    const taxAmount = (subtotalAfterDiscount * invoice.taxRate) / 100;
    const grandTotal = subtotalAfterDiscount + taxAmount;

    setInvoice(prev => ({ ...prev, subtotal, taxAmount, discountAmount, grandTotal }));
  }, [invoice.items, invoice.taxRate, invoice.discount, invoice.type, invoice.currentReading, invoice.previousReading, invoice.unitRate, invoice.fixedCharges]);

  useEffect(() => {
    calculateTotals();
  }, [calculateTotals]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInvoice(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index: number, field: keyof Item, value: string | number) => {
    const newItems = [...invoice.items];
    (newItems[index] as any)[field] = value;
    setInvoice(prev => ({ ...prev, items: newItems }));
  };

  const handleAddItem = () => {
    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, { id: `item-${Date.now()}`, name: '', description: '', quantity: 1, rate: 0 }],
    }));
  };

  const handleRemoveItem = (index: number) => {
    const newItems = invoice.items.filter((_, i) => i !== index);
    setInvoice(prev => ({ ...prev, items: newItems }));
  };
  
  const handleCustomerSelect = (customerId: string) => {
    const selectedCustomer = customers.find(c => c.id === customerId);
    if(selectedCustomer) {
      setInvoice(prev => ({
        ...prev,
        customer: selectedCustomer,
        previousReading: prev.type === InvoiceType.Electricity ? selectedCustomer.previousReading || 0 : prev.previousReading
      }));
    }
  };

  const handleSuggestionClick = async (itemIndex: number) => {
    const itemName = invoice.items[itemIndex].name;
    if (!itemName) return;
    
    setSuggestionError(null);
    setSuggestions([]);
    setSuggestionLoading(true);
    setActiveSuggestionIndex(itemIndex);

    try {
      const result = await generateDescriptionSuggestions(itemName);
      setSuggestions(result);
      if(result.length === 0 && navigator.onLine) {
        setSuggestionError('No suggestions found.');
      }
    } catch (error: any) {
      console.error("Failed to get suggestions:", error);
      setSuggestionError(error.message || "Could not fetch suggestions.");
      setSuggestions([]);
    } finally {
      setSuggestionLoading(false);
    }
  };

  const applySuggestion = (itemIndex: number, suggestion: string) => {
    handleItemChange(itemIndex, 'description', suggestion);
    setSuggestions([]);
    setSuggestionError(null);
    setActiveSuggestionIndex(null);
  };
  
  const handleSave = (status: InvoiceStatus) => {
    onSave({ ...invoice, status });
    localStorage.removeItem('draftInvoice');
  };
  
  const renderItemRows = () => (
    invoice.items.map((item, index) => (
      <div key={item.id} className="grid grid-cols-12 gap-2 mb-2 p-2 rounded-md bg-slate-100 dark:bg-slate-700/50">
        <div className="col-span-12 md:col-span-3">
            <input type="text" value={item.name} onChange={e => handleItemChange(index, 'name', e.target.value)} placeholder="Item Name" className="w-full form-input"/>
        </div>
        <div className="col-span-12 md:col-span-4 relative">
            <input type="text" value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} placeholder="Description" className="w-full form-input"/>
            <button
              onClick={() => handleSuggestionClick(index)}
              disabled={suggestionLoading && activeSuggestionIndex === index}
              className="absolute right-1 top-1/2 -translate-y-1/2 text-primary-500 hover:text-primary-700 p-1 disabled:opacity-50"
              title="Get AI Suggestions"
            >
              {suggestionLoading && activeSuggestionIndex === index ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
            </button>
            {activeSuggestionIndex === index && (suggestions.length > 0 || suggestionError) && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-lg">
                    {suggestions.map((s, i) => (
                        <p key={i} onClick={() => applySuggestion(index, s)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">{s}</p>
                    ))}
                    {suggestionError && <p className="p-2 text-sm text-yellow-600 dark:text-yellow-400">{suggestionError}</p>}
                </div>
            )}
        </div>
        <div className="col-span-4 md:col-span-1"><input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)} placeholder="Qty" className="w-full form-input"/></div>
        <div className="col-span-4 md:col-span-2"><input type="number" value={item.rate} onChange={e => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)} placeholder="Rate" className="w-full form-input"/></div>
        <div className="col-span-4 md:col-span-1 text-right self-center">
            <p className="font-medium">${(item.quantity * item.rate).toFixed(2)}</p>
        </div>
        <div className="col-span-12 md:col-span-1 flex items-center justify-end">
            <button onClick={() => handleRemoveItem(index)} className="text-red-500 hover:text-red-700"><i className="fa-solid fa-trash-can"></i></button>
        </div>
      </div>
    ))
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-3 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {initialInvoice ? `Edit Invoice #${initialInvoice.invoiceNumber}` : 'Create New Invoice'}
        </h1>
        {/* Invoice Type Selector */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
            <h2 className="font-semibold mb-2">Invoice Type</h2>
            <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="type" value={InvoiceType.Standard} checked={invoice.type === InvoiceType.Standard} onChange={handleInputChange} className="form-radio" />
                    Standard
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="type" value={InvoiceType.Electricity} checked={invoice.type === InvoiceType.Electricity} onChange={handleInputChange} className="form-radio" />
                    Electricity Bill
                </label>
            </div>
        </div>
        
        {/* Customer & Dates */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="customer" className="form-label">Customer</label>
                    <select id="customer" value={invoice.customer.id} onChange={e => handleCustomerSelect(e.target.value)} className="w-full form-input">
                        <option value="">Select a customer</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="invoiceNumber" className="form-label">Invoice Number</label>
                    <input type="text" id="invoiceNumber" name="invoiceNumber" value={invoice.invoiceNumber} onChange={handleInputChange} className="w-full form-input"/>
                </div>
                 <div>
                    <label htmlFor="issueDate" className="form-label">Issue Date</label>
                    <input type="date" id="issueDate" name="issueDate" value={invoice.issueDate} onChange={handleInputChange} className="w-full form-input"/>
                </div>
                <div>
                    <label htmlFor="dueDate" className="form-label">Due Date</label>
                    <input type="date" id="dueDate" name="dueDate" value={invoice.dueDate} onChange={handleInputChange} className="w-full form-input"/>
                </div>
            </div>
        </div>

        {/* Items Section */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md">
           <h2 className="font-semibold mb-3">
                {invoice.type === InvoiceType.Standard ? 'Items' : 'Meter Readings'}
            </h2>
            {invoice.type === InvoiceType.Standard ? (
                <>
                  {renderItemRows()}
                  <button onClick={handleAddItem} className="mt-2 text-sm text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                      <i className="fa-solid fa-plus mr-1"></i> Add Item
                  </button>
                </>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="form-label">Previous Reading (kWh)</label>
                        <input type="number" name="previousReading" value={invoice.previousReading} onChange={e => setInvoice(prev => ({...prev, previousReading: parseFloat(e.target.value) || 0}))} className="w-full form-input"/>
                    </div>
                     <div>
                        <label className="form-label">Current Reading (kWh)</label>
                        <input type="number" name="currentReading" value={invoice.currentReading} onChange={e => setInvoice(prev => ({...prev, currentReading: parseFloat(e.target.value) || 0}))} className="w-full form-input"/>
                    </div>
                     <div>
                        <label className="form-label">Unit Rate ($/kWh)</label>
                        <input type="number" name="unitRate" value={invoice.unitRate} onChange={e => setInvoice(prev => ({...prev, unitRate: parseFloat(e.target.value) || 0}))} className="w-full form-input"/>
                    </div>
                     <div>
                        <label className="form-label">Fixed Charges ($)</label>
                        <input type="number" name="fixedCharges" value={invoice.fixedCharges} onChange={e => setInvoice(prev => ({...prev, fixedCharges: parseFloat(e.target.value) || 0}))} className="w-full form-input"/>
                    </div>
                </div>
            )}
        </div>

      </div>
      <div className="lg:col-span-2">
        <div className="sticky top-24">
          <InvoicePreview invoice={invoice} />
          <div className="mt-6 flex flex-wrap gap-2 justify-end">
            <button onClick={() => generatePDF('invoice-preview')} className="btn btn-secondary">
              <i className="fa-solid fa-file-pdf mr-2"></i>Download PDF
            </button>
            <button onClick={() => handleSave(InvoiceStatus.Draft)} className="btn btn-secondary">
              <i className="fa-solid fa-floppy-disk mr-2"></i>Save as Draft
            </button>
            <button onClick={() => handleSave(InvoiceStatus.Unpaid)} className="btn btn-primary">
              <i className="fa-solid fa-paper-plane mr-2"></i>Save & Send
            </button>
          </div>
        </div>
      </div>
      <style>{`
        .form-input {
            @apply block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 dark:text-white bg-white dark:bg-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 dark:ring-slate-600 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6 transition;
        }
        .form-label {
            @apply block text-sm font-medium leading-6 text-slate-900 dark:text-slate-200 mb-1;
        }
        .form-radio {
            @apply h-4 w-4 border-slate-300 text-primary-600 focus:ring-primary-600;
        }
        .btn {
            @apply inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors;
        }
        .btn-primary {
            @apply bg-primary-600 text-white hover:bg-primary-500;
        }
        .btn-secondary {
            @apply bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600;
        }
      `}</style>
    </div>
  );
};

export default InvoiceForm;