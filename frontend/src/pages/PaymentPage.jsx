import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useBooking } from '../context/BookingContext';

export default function PaymentPage() {
  const navigate = useNavigate();
  const { booking, setBooking } = useBooking();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [patient, setPatient] = useState({ fullName: '', email: '', phone: '', age: 30 });

  useEffect(() => {
    if (!booking.lockExpiresAt) return;
    const update = () => {
      const left = Math.max(0, Math.floor((new Date(booking.lockExpiresAt) - Date.now()) / 1000));
      setSecondsLeft(left);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [booking.lockExpiresAt]);

  const payAndConfirm = async () => {
    const slotStart = booking.slot?.slot_start;
    const appointment = await api('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        doctorId: booking.doctorId,
        slotStart,
        lockId: booking.lockId,
        paymentRequired: true,
        patient
      })
    });
    setBooking({ ...booking, appointment });
    navigate('/confirmation');
  };

  return (
    <div className="max-w-xl space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-2xl font-bold">Payment & Patient Details</h2>
      <p className="rounded bg-amber-100 p-2 text-amber-800">Slot lock expires in: {secondsLeft}s</p>
      <input className="w-full rounded border p-2" placeholder="Full Name" onChange={(e) => setPatient({ ...patient, fullName: e.target.value })} />
      <input className="w-full rounded border p-2" placeholder="Email" onChange={(e) => setPatient({ ...patient, email: e.target.value })} />
      <input className="w-full rounded border p-2" placeholder="Phone" onChange={(e) => setPatient({ ...patient, phone: e.target.value })} />
      <button onClick={payAndConfirm} disabled={secondsLeft === 0} className="rounded bg-teal-600 px-4 py-2 text-white disabled:bg-slate-300">
        Pay (Sandbox) & Confirm
      </button>
    </div>
  );
}
