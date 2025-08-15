
import React from 'react';
import { View } from '../types';

interface HeaderProps {
  theme: string;
  toggleTheme: () => void;
  currentView: View;
  setView: (view: View) => void;
}

const NavLink: React.FC<{
  currentView: View;
  view: View;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ currentView, view, onClick, children }) => {
  const isActive = currentView === view;
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? 'bg-primary-500 text-white'
          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  );
};

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, currentView, setView }) => {
  return (
    <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <i className="fa-solid fa-file-invoice-dollar text-primary-500 text-2xl"></i>
            </div>
            <span className="ml-3 text-xl font-bold text-slate-800 dark:text-white">AI Invoicer</span>
            <nav className="hidden md:flex items-baseline ml-10 space-x-4">
              <NavLink currentView={currentView} view="dashboard" onClick={() => setView('dashboard')}>Dashboard</NavLink>
              <NavLink currentView={currentView} view="history" onClick={() => setView('history')}>History</NavLink>
              <NavLink currentView={currentView} view="customers" onClick={() => setView('customers')}>Customers</NavLink>
            </nav>
          </div>
          <div className="flex items-center">
             <button
              onClick={() => setView('new-invoice')}
              className="hidden sm:inline-flex items-center gap-x-2 rounded-md bg-primary-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 transition-colors"
            >
              <i className="fa-solid fa-plus -ml-0.5 h-5 w-5"></i>
              New Invoice
            </button>
            <button
              onClick={toggleTheme}
              className="ml-4 p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900 focus:ring-primary-500 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <i className="fa-solid fa-moon h-6 w-6"></i>
              ) : (
                <i className="fa-solid fa-sun h-6 w-6"></i>
              )}
            </button>
          </div>
        </div>
      </div>
       {/* Mobile Nav */}
       <div className="md:hidden border-t border-slate-200 dark:border-slate-700">
        <div className="flex justify-around p-2">
            <NavLink currentView={currentView} view="dashboard" onClick={() => setView('dashboard')}>
                <i className="fa-solid fa-chart-pie"></i> Dashboard
            </NavLink>
            <NavLink currentView={currentView} view="history" onClick={() => setView('history')}>
                <i className="fa-solid fa-clock-rotate-left"></i> History
            </NavLink>
            <NavLink currentView={currentView} view="customers" onClick={() => setView('customers')}>
                <i className="fa-solid fa-users"></i> Customers
            </NavLink>
        </div>
      </div>
    </header>
  );
};

export default Header;
