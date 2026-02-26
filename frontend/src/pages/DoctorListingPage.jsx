import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function DoctorListingPage() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    api('/doctors').then(setDoctors).catch(console.error);
  }, []);

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold">Select Doctor</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {doctors.map((doctor) => (
          <article key={doctor.id} className="rounded-xl bg-white p-5 shadow">
            <h3 className="text-lg font-semibold">Dr. {doctor.name}</h3>
            <p className="text-slate-600">{doctor.specialization}</p>
            <p className="text-sm">Experience: {doctor.experience_years} yrs • Fee: ₹{doctor.consultation_fee}</p>
            <Link to={`/book/${doctor.id}`} className="mt-3 inline-block rounded bg-teal-600 px-4 py-2 text-white">View Slots</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
