import Link from 'next/link';

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-slate-900 p-8 border border-slate-700">
        <h1 className="text-4xl font-bold">AI-Driven Defect Detection for Semiconductor Wafer Inspection</h1>
        <p className="mt-4 text-slate-300">Enterprise-grade SaaS by EagleSpark for high-throughput wafer inspection automation.</p>
        <div className="mt-4 flex gap-3">
          <Link className="bg-blue-600 px-4 py-2 rounded" href="/auth/register">Get Started</Link>
          <Link className="border border-slate-600 px-4 py-2 rounded" href="/dashboard">Try Sample Detection</Link>
        </div>
      </section>
      <section className="grid md:grid-cols-3 gap-4">
        {['Secure upload pipeline', 'Model-versioned inference', 'Audit-ready reporting'].map((feature) => (
          <div key={feature} className="p-4 rounded border border-slate-700 bg-slate-900">{feature}</div>
        ))}
      </section>
    </div>
  );
}
