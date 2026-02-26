import { useState } from 'react';
import { api } from '../api/client';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [token, setToken] = useState('');

  const login = async () => {
    const data = await api('/auth/doctor/login', { method: 'POST', body: JSON.stringify(form) });
    setToken(data.token);
  };

  return (
    <div className="max-w-md space-y-3 rounded-xl bg-white p-6 shadow">
      <h2 className="text-2xl font-bold">Doctor Login</h2>
      <input className="w-full rounded border p-2" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="w-full rounded border p-2" placeholder="Password" type="password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button className="rounded bg-teal-600 px-4 py-2 text-white" onClick={login}>Login</button>
      {token && <p className="break-all text-xs text-slate-600">JWT: {token}</p>}
    </div>
  );
}
