import { Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';

export default function ConfirmationPage() {
  const { booking } = useBooking();
  return (
    <div className="rounded-xl bg-white p-8 shadow">
      <h2 className="text-3xl font-bold text-teal-700">Appointment Confirmed ✅</h2>
      <p className="mt-3">Booking ID: {booking.appointment?.id}</p>
      <p className="text-slate-600">Notification sent via Email + SMS mock service.</p>
      <Link to="/" className="mt-4 inline-block rounded bg-teal-600 px-4 py-2 text-white">Go Home</Link>
    </div>
  );
}
