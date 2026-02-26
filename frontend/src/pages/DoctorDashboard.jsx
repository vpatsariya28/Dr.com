import { useState } from 'react';
import { api } from '../api/client';

export default function DoctorDashboard() {
  const [token, setToken] = useState('');
  const [appointments, setAppointments] = useState([]);

  const setSchedule = async () => {
    await api('/doctor/schedule', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ dayOfWeek: 1, startTime: '09:00', endTime: '14:00', slotDuration: 30 })
    });
    alert('Schedule saved');
  };

  const loadAppointments = async () => {
    const data = await api('/doctor/appointments', { headers: { Authorization: `Bearer ${token}` } });
    setAppointments(data);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Doctor Dashboard</h2>
      <input className="w-full rounded border p-2" placeholder="JWT token" onChange={(e) => setToken(e.target.value)} />
      <div className="space-x-2">
        <button className="rounded bg-teal-600 px-3 py-2 text-white" onClick={setSchedule}>Set Availability</button>
        <button className="rounded bg-slate-800 px-3 py-2 text-white" onClick={loadAppointments}>View Upcoming</button>
      </div>
      {appointments.map((a) => <div key={a.id} className="rounded bg-white p-3 shadow">#{a.id} - {a.full_name} - {new Date(a.slot_start).toLocaleString()}</div>)}
    </div>
  );
}
