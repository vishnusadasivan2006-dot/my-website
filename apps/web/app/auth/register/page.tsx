'use client';
import { useState } from 'react';

export default function Register() {
  const [message, setMessage] = useState('');
  async function onSubmit(formData: FormData) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: formData.get('email'), password: formData.get('password') })
    });
    setMessage(res.ok ? 'Registered.' : 'Registration failed');
  }
  return (
    <form action={onSubmit} className="space-y-3 max-w-md">
      <h1 className="text-2xl font-bold">Create account</h1>
      <input name="email" type="email" required className="w-full p-2 rounded bg-slate-900 border border-slate-700" />
      <input name="password" type="password" minLength={12} required className="w-full p-2 rounded bg-slate-900 border border-slate-700" />
      <button className="bg-blue-600 px-4 py-2 rounded">Register</button>
      <p>{message}</p>
    </form>
  );
}
