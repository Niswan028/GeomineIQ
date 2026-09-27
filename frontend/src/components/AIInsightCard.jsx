import { memo } from 'react';

function AIInsightCard({ stats }) {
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
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs min-h-[260px] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">AI Discoveries</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{risk}</h2>
          </div>
          <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            AI Active
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">{message}</p>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Documents</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{stats?.totalDocuments || 0}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Entities</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{stats?.totalEntities || 0}</p>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Alerts</p>
          <p className="mt-1 text-xl font-extrabold text-rose-700">{stats?.activeAlerts || 0}</p>
        </div>
      </div>
    </div>
  );
}

export default memo(AIInsightCard);
