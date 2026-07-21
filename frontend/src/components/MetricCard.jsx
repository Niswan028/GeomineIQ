export default function MetricCard({ title, value, description, accent = 'emerald' }) {
  const accentClasses = {
    emerald: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
    blue: 'border-blue-500/20 bg-blue-500/10 text-blue-300',
    amber: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
    purple: 'border-purple-500/20 bg-purple-500/10 text-purple-300',
    red: 'border-red-500/20 bg-red-500/10 text-red-300'
  };

  return (
    <div className="rounded-[1.25rem] border border-slate-800/80 bg-slate-900/70 p-5 shadow-[0_10px_35px_rgba(0,0,0,0.18)]">
      <div className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${accentClasses[accent] || accentClasses.emerald}`}>
        {title}
      </div>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}
