import { useState } from 'react';
import { api } from '../api/client';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({ totalBookings: 0, revenue: 0 });

  const loadMetrics = async () => setMetrics(await api('/admin/metrics'));
  const exportCsv = async () => {
    const data = await api('/admin/reports/bookings.csv');
    const blob = new Blob([data], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bookings-report.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Admin Dashboard</h2>
      <div className="space-x-2">
        <button className="rounded bg-teal-600 px-3 py-2 text-white" onClick={loadMetrics}>Refresh Metrics</button>
        <button className="rounded bg-slate-700 px-3 py-2 text-white" onClick={exportCsv}>Export CSV</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded bg-white p-4 shadow">Total Bookings: {metrics.totalBookings}</div>
        <div className="rounded bg-white p-4 shadow">Revenue: ₹{metrics.revenue}</div>
      </div>
    </div>
  );
}
