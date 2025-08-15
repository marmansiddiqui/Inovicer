
import React, { useState, useEffect, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Invoice, Customer, View, InvoiceStatus } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import InvoiceForm from './components/InvoiceForm';
import InvoiceHistory from './components/InvoiceHistory';
import CustomerManager from './components/CustomerManager';

const App: React.FC = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [view, setView] = useState<View>('dashboard');
  
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('invoices', []);
  const [customers, setCustomers] = useLocalStorage<Customer[]>('customers', []);
  const [invoiceToEdit, setInvoiceToEdit] = useState<Invoice | null>(null);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleCreateNew = () => {
    setInvoiceToEdit(null);
    setView('new-invoice');
  };

  const handleEditInvoice = (invoiceId: string) => {
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (invoice) {
      setInvoiceToEdit(invoice);
      setView('new-invoice');
    }
  };

  const handleSaveInvoice = (invoice: Invoice) => {
    const existingIndex = invoices.findIndex(inv => inv.id === invoice.id);
    if (existingIndex > -1) {
      const updatedInvoices = [...invoices];
      updatedInvoices[existingIndex] = invoice;
      setInvoices(updatedInvoices);
    } else {
      setInvoices([...invoices, invoice]);
    }
    setView('history');
  };
  
  const handleDeleteInvoice = (invoiceId: string) => {
    setInvoices(invoices.filter(inv => inv.id !== invoiceId));
  };

  const handleUpdateInvoiceStatus = (invoiceId: string, status: InvoiceStatus) => {
    const updatedInvoices = invoices.map(inv => 
      inv.id === invoiceId ? { ...inv, status } : inv
    );
    setInvoices(updatedInvoices);
  };
  
  const dashboardStats = useMemo(() => {
    const totalSales = invoices
      .filter(inv => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.grandTotal, 0);
    const outstandingDues = invoices
      .filter(inv => inv.status === 'Unpaid' || inv.status === 'Overdue')
      .reduce((sum, inv) => sum + inv.grandTotal, 0);
    return {
      totalSales,
      outstandingDues,
      totalInvoices: invoices.length,
      paidInvoices: invoices.filter(inv => inv.status === 'Paid').length,
    };
  }, [invoices]);

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard stats={dashboardStats} onCreateNew={handleCreateNew} />;
      case 'new-invoice':
        return (
          <InvoiceForm 
            customers={customers} 
            onSave={handleSaveInvoice}
            initialInvoice={invoiceToEdit}
            invoices={invoices}
          />
        );
      case 'history':
        return <InvoiceHistory invoices={invoices} onEdit={handleEditInvoice} onDelete={handleDeleteInvoice} onUpdateStatus={handleUpdateInvoiceStatus} />;
      case 'customers':
        return <CustomerManager customers={customers} setCustomers={setCustomers} />;
      default:
        return <Dashboard stats={dashboardStats} onCreateNew={handleCreateNew} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <Header 
        theme={theme} 
        toggleTheme={toggleTheme}
        currentView={view}
        setView={setView}
      />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
