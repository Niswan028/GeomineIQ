export default function MetricCard({ title, value, description, accent = 'emerald' }) {
  const accentClasses = {
    emerald: 'border-emerald-300 bg-emerald-100 text-emerald-800',
    blue: 'border-blue-300 bg-blue-100 text-blue-800',
    amber: 'border-amber-300 bg-amber-100 text-amber-800',
    purple: 'border-emerald-300 bg-emerald-100 text-emerald-800',
    red: 'border-rose-300 bg-rose-100 text-rose-800'
  };

  return (
    <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-5 shadow-sm">
      <div className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${accentClasses[accent] || accentClasses.emerald}`}>
        {title}
      </div>
      <p className="mt-4 text-3xl font-semibold text-zinc-900">{value}</p>
      <p className="mt-2 text-sm leading-6 text-zinc-600">{description}</p>
    </div>
  );
}
