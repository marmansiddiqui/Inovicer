
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  totalSales: number;
  outstandingDues: number;
  totalInvoices: number;
  paidInvoices: number;
}

interface DashboardProps {
  stats: DashboardStats;
  onCreateNew: () => void;
}

const StatCard: React.FC<{ icon: string; title: string; value: string; color: string }> = ({ icon, title, value, color }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md flex items-center">
    <div className={`p-3 rounded-full ${color}`}>
      <i className={`fa-solid ${icon} text-2xl text-white`}></i>
    </div>
    <div className="ml-4">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ stats, onCreateNew }) => {
  const chartData = [
    { name: 'Invoices', Paid: stats.paidInvoices, Unpaid: stats.totalInvoices - stats.paidInvoices },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Welcome back! Here's a summary of your business.</p>
        </div>
        <button
          onClick={onCreateNew}
          className="inline-flex items-center gap-x-2 rounded-md bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 transition-colors"
        >
          <i className="fa-solid fa-plus -ml-0.5 h-5 w-5"></i>
          Create New Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon="fa-dollar-sign" title="Total Sales" value={`$${stats.totalSales.toFixed(2)}`} color="bg-green-500" />
        <StatCard icon="fa-file-invoice-dollar" title="Outstanding Dues" value={`$${stats.outstandingDues.toFixed(2)}`} color="bg-yellow-500" />
        <StatCard icon="fa-file-invoice" title="Total Invoices" value={stats.totalInvoices.toString()} color="bg-blue-500" />
        <StatCard icon="fa-check-circle" title="Paid Invoices" value={stats.paidInvoices.toString()} color="bg-purple-500" />
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md h-96">
        <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">Invoice Status Overview</h2>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
            <XAxis type="number" stroke="rgb(100 116 139)" />
            <YAxis type="category" dataKey="name" stroke="rgb(100 116 139)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(30, 41, 59, 0.8)',
                borderColor: 'rgba(128, 128, 128, 0.5)',
                borderRadius: '0.5rem',
                color: '#fff',
              }}
              cursor={{ fill: 'rgba(128, 128, 128, 0.1)' }}
            />
            <Legend />
            <Bar dataKey="Paid" stackId="a" fill="#22c55e" />
            <Bar dataKey="Unpaid" stackId="a" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
