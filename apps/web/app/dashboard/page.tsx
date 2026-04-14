'use client';
import { useState } from 'react';

export default function Dashboard() {
  const [status, setStatus] = useState('');
  async function upload(formData: FormData) {
    const files = (document.getElementById('files') as HTMLInputElement).files;
    if (!files?.length) return;
    const body = new FormData();
    [...files].forEach((f) => body.append('wafers', f));
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/v1/jobs/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${formData.get('token')}` },
      body
    });
    setStatus(res.ok ? 'Queued for analysis' : 'Upload failed');
  }
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Inspection Dashboard</h1>
      <form action={upload} className="space-y-3 p-4 rounded border border-slate-700">
        <input name="token" placeholder="Access token" className="w-full p-2 rounded bg-slate-900 border border-slate-700" />
        <input id="files" type="file" multiple accept="image/png,image/jpeg" className="block" />
        <button className="bg-blue-600 px-4 py-2 rounded">Upload & Analyze</button>
        <p>{status}</p>
      </form>
    </div>
  );
}
