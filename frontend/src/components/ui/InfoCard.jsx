export default function InfoCard({ title, value, detail, accent = 'emerald', className = '' }) {
  const accentClasses = {
    emerald: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
    blue: 'border-blue-500/20 bg-blue-500/10 text-blue-300',
    amber: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
    red: 'border-red-500/20 bg-red-500/10 text-red-300',
    purple: 'border-purple-500/20 bg-purple-500/10 text-purple-300'
  };

  return (
    <div className={`rounded-[1.25rem] border px-5 py-5 shadow-[0_12px_30px_rgba(0,0,0,0.16)] ${accentClasses[accent] || accentClasses.emerald} ${className}`}>
      <p className="text-sm uppercase tracking-[0.24em] text-slate-300">{title}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
      {detail && <p className="mt-2 text-sm text-slate-200">{detail}</p>}
    </div>
  );
}
