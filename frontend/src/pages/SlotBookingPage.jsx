import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useBooking } from '../context/BookingContext';

export default function SlotBookingPage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { setBooking } = useBooking();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState([]);

  const available = useMemo(() => slots.filter((s) => s.status === 'free'), [slots]);

  useEffect(() => {
    api(`/doctors/${doctorId}/slots?date=${date}`).then(setSlots).catch(console.error);
  }, [doctorId, date]);

  const pickSlot = async (slot) => {
    const lock = await api('/slots/lock', {
      method: 'POST',
      body: JSON.stringify({ doctorId: Number(doctorId), slotId: slot.id, email: 'guest@demo.com' })
    });

    setBooking({ doctorId: Number(doctorId), slot, lockId: lock.id, lockExpiresAt: lock.expires_at });
    navigate('/payment');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Select Date & Time</h2>
      <input className="rounded border px-3 py-2" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {available.map((slot) => (
          <button key={slot.id} onClick={() => pickSlot(slot)} className="rounded border bg-white p-3 hover:border-teal-500">
            {new Date(slot.slot_start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </button>
        ))}
      </div>
    </div>
  );
}
