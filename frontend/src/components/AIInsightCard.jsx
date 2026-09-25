export default function AIInsightCard({ stats }) {
  const risk =
    stats?.criticalAlerts > 0
      ? 'Critical issues surfaced'
      : stats?.activeAlerts > 0
        ? 'Attention required'
        : 'Operations appear stable';

  const message =
    stats?.criticalAlerts > 0
      ? 'The system identified high-priority industrial signals that merit immediate review.'
      : stats?.activeAlerts > 0
        ? 'GeoMineIQ flagged operational signals requiring contextual follow-up.'
        : 'No significant anomalies were detected from the current knowledge set.';

  return (
    <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">AI Discoveries</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{risk}</h2>
        </div>
        <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
          AI active
        </div>
      </div>

      <p className="mt-4 text-sm leading-7 text-zinc-600">{message}</p>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-[1.1rem] border border-zinc-200 bg-zinc-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Documents</p>
          <p className="mt-2 text-xl font-semibold text-zinc-900">{stats?.totalDocuments || 0}</p>
        </div>

        <div className="rounded-[1.1rem] border border-zinc-200 bg-zinc-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Entities</p>
          <p className="mt-2 text-xl font-semibold text-zinc-900">{stats?.totalEntities || 0}</p>
        </div>

        <div className="rounded-[1.1rem] border border-zinc-200 bg-rose-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Alerts</p>
          <p className="mt-2 text-xl font-semibold text-rose-600">{stats?.activeAlerts || 0}</p>
        </div>
      </div>
    </div>
  );
}
