import { Link } from 'react-router-dom';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-teal-700 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold">MediCare Booking</Link>
          <nav className="space-x-4 text-sm">
            <Link to="/doctors">Doctors</Link>
            <Link to="/doctor-dashboard">Doctor Panel</Link>
            <Link to="/admin-dashboard">Admin</Link>
            <Link to="/login">Login</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
