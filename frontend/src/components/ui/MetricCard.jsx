export default function MetricCard({ label, value, icon: Icon, accent = 'text-emerald-600', bg = 'bg-emerald-50', description }) {
  return (
    <div className="rounded-[1.4rem] border border-zinc-200 bg-white p-5 shadow-[0_16px_45px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">{value}</p>
          {description && <p className="mt-2 text-sm text-zinc-500">{description}</p>}
        </div>
        {Icon && (
          <div className={`rounded-2xl p-3 ${bg}`}>
            <Icon className={`text-2xl ${accent}`} />
          </div>
        )}
      </div>
    </div>
  );
}
