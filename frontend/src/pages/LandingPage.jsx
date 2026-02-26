import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <section className="rounded-2xl bg-white p-10 shadow">
      <h1 className="text-4xl font-bold text-teal-700">Online Doctor Appointment Booking</h1>
      <p className="mt-4 max-w-2xl text-slate-600">Book trusted doctors in minutes with live slot availability, secure checkout, and instant notifications.</p>
      <div className="mt-6">
        <Link to="/doctors" className="rounded-lg bg-teal-600 px-5 py-3 font-semibold text-white">Book Appointment</Link>
      </div>
    </section>
  );
}
