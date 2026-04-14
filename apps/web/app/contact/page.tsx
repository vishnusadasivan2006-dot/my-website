'use client';
import { useState } from 'react';

export default function Contact() {
  const [status, setStatus] = useState('');
  return (
    <form className="space-y-3 max-w-lg" onSubmit={(e) => { e.preventDefault(); setStatus('Request submitted'); }}>
      <h1 className="text-2xl font-bold">Contact Sales</h1>
      <input required placeholder="Work email" className="w-full p-2 rounded bg-slate-900 border border-slate-700" />
      <textarea required placeholder="Use case" className="w-full p-2 rounded bg-slate-900 border border-slate-700" />
      <button className="bg-blue-600 px-4 py-2 rounded">Submit</button>
      <p>{status}</p>
    </form>
  );
}
