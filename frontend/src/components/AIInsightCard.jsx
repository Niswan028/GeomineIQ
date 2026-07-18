export default function AIInsightCard({ stats }) {
  const risk =
    stats?.criticalAlerts > 0
      ? 'Critical Risk Detected'
      : stats?.activeAlerts > 0
      ? 'Attention Required'
      : 'Plant Operations Stable';

  const message =
    stats?.criticalAlerts > 0
      ? 'AI detected critical industrial risks requiring immediate review.'
      : stats?.activeAlerts > 0
      ? 'AI monitoring system found potential operational issues.'
      : 'No major anomalies detected from available intelligence data.';

  return (
    <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">AI Industrial Intelligence</p>
          <h2 className="mt-2 text-2xl font-bold text-white">{risk}</h2>
        </div>

        <div className="rounded-full bg-green-500/20 px-4 py-2 text-sm text-green-400">
          AI Active
        </div>
      </div>

      <p className="mt-4 text-slate-300">{message}</p>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl bg-slate-900 p-4">
          <p className="text-xs text-slate-400">Documents Analysed</p>
          <p className="mt-2 text-xl font-bold text-white">{stats?.totalDocuments || 0}</p>
        </div>

        <div className="rounded-xl bg-slate-900 p-4">
          <p className="text-xs text-slate-400">Knowledge Entities</p>
          <p className="mt-2 text-xl font-bold text-white">{stats?.totalEntities || 0}</p>
        </div>

        <div className="rounded-xl bg-slate-900 p-4">
          <p className="text-xs text-slate-400">Active Alerts</p>
          <p className="mt-2 text-xl font-bold text-red-400">{stats?.activeAlerts || 0}</p>
        </div>
      </div>
    </div>
  );
}
