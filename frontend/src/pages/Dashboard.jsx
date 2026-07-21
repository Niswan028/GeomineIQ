import { useEffect, useState, useCallback } from 'react';
import {
  HiOutlineDocumentText,
  HiOutlineCube,
  HiOutlineDatabase,
  HiOutlineChatAlt2,
  HiOutlineBell,
  HiOutlineExclamationCircle,
  HiOutlineCheckCircle
} from 'react-icons/hi';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import api from '../api/client';
import AIInsightCard from '../components/AIInsightCard';
import RiskPredictionCard from '../components/RiskPredictionCard';
import PlantIQLanding from '../components/PlantIQLanding';
import AIInvestigationPanel from '../components/AIInvestigationPanel';
import AIReasoningPanel from '../components/AIReasoningPanel';
import AIAgentArchitecture from '../components/AIAgentArchitecture';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';

const STAT_CONFIG = [
  { key: 'totalDocuments',  label: 'Total Documents',        icon: HiOutlineDocumentText,    color: 'text-blue-400',   bg: 'bg-blue-500/10' },
  { key: 'totalEntities',   label: 'Entities Extracted',     icon: HiOutlineCube,            color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { key: 'totalChunks',     label: 'Knowledge Chunks',       icon: HiOutlineDatabase,        color: 'text-green-400',  bg: 'bg-green-500/10' },
  { key: 'totalQueries',    label: 'Queries Answered',       icon: HiOutlineChatAlt2,        color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  { key: 'activeAlerts',    label: 'Active Alerts',          icon: HiOutlineBell,            color: 'text-red-400',    bg: 'bg-red-500/10',   pulse: true },
  { key: 'totalIncidents',  label: 'Total Incidents',        icon: HiOutlineExclamationCircle, color: 'text-orange-400', bg: 'bg-orange-500/10' }
];

const SEVERITY_BADGE = {
  critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
  high:     'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  medium:   'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  low:      'bg-green-500/20 text-green-400 border border-green-500/30'
};

const PIE_COLORS = {
  maintenance: '#3b82f6',
  safety:      '#22c55e',
  inspection:  '#a855f7',
  equipment:   '#f59e0b',
  regulation:  '#ef4444',
  general:     '#64748b'
};

const WEEKLY_SAMPLE = [
  { day: 'Mon', queries: 4 },
  { day: 'Tue', queries: 7 },
  { day: 'Wed', queries: 5 },
  { day: 'Thu', queries: 9 },
  { day: 'Fri', queries: 6 },
  { day: 'Sat', queries: 2 },
  { day: 'Sun', queries: 3 }
];

const STATUS_BADGE = {
  verified:  'bg-green-500/20 text-green-400',
  embedded:  'bg-yellow-500/20 text-yellow-400',
  extracted: 'bg-blue-500/20 text-blue-400',
  uploaded:  'bg-blue-500/20 text-blue-400',
  processed: 'bg-blue-500/20 text-blue-400'
};

function Skeleton({ className }) {
  return <div className={`animate-pulse rounded bg-slate-700/60 ${className}`} />;
}

function StatCard({ label, value, icon: Icon, color, bg, loading, pulse, criticalCount }) {
  const showPulse = pulse && criticalCount > 0;
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg transition hover:border-green-500/30">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-slate-400">{label}</p>
            {showPulse && <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />}
          </div>
          {loading
            ? <Skeleton className="mt-3 h-8 w-16" />
            : <p className="mt-2 text-3xl font-bold text-white">{value?.toLocaleString() ?? '0'}</p>
          }
        </div>
        <div className={`rounded-lg p-3 ${bg}`}>
          <Icon className={`text-2xl ${color}`} />
        </div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 shadow-lg">
      <p className="capitalize">{payload[0].name}: <span className="font-bold">{payload[0].value}</span></p>
    </div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [resolvingId, setResolvingId] = useState(null);
  const [showInvestigation, setShowInvestigation] = useState(false);

  const fetchStats = useCallback(() => {
    api.get('/dashboard/stats')
      .then(res => { setStats(res.data); setError(null); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const fetchAlerts = useCallback(() => {
    api.get('/alerts/active')
      .then(res => setAlerts(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  const handleResolve = async (id) => {
    setResolvingId(id);
    try {
      await api.post(`/alerts/resolve/${id}`);
      setAlerts(prev => (prev || []).filter(a => a._id !== id));
      fetchStats();
    } catch {}
    finally { setResolvingId(null); }
  };

  useEffect(() => {
    fetchStats();
    fetchAlerts();
    const interval = setInterval(() => { fetchStats(); fetchAlerts(); }, 30000);
    return () => clearInterval(interval);
  }, [fetchStats, fetchAlerts]);

  const safeAlerts = Array.isArray(alerts) ? alerts : [];
  const criticalCount = safeAlerts.filter(a => a.severity === 'critical').length;
  const safeRecentDocuments = Array.isArray(stats?.recentDocuments) ? stats.recentDocuments : [];
  const safeRecentQueries = Array.isArray(stats?.recentQueries) ? stats.recentQueries : [];

  const pieData = (stats?.documentsByType ?? []).map(d => ({
    name: d.type,
    value: d.count
  }));

  return (
    <div className="mx-auto max-w-7xl">
      <PlantIQLanding />

      <PageHeader
        label="PlantIQ Intelligence Center"
        title="Industrial AI Command Center"
        description="AI-powered operational risk detection, knowledge graph intelligence and real-time industrial insights in one unified command surface."
        actions={(
          <Button type="button" onClick={() => setShowInvestigation(true)}>
            Start AI Investigation
          </Button>
        )}
      />

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          Failed to load stats: {error}
        </div>
      )}

      <div className="mb-8">
        <AIInsightCard stats={{
          totalDocuments: stats?.totalDocuments || 0,
          totalEntities: stats?.totalEntities || 0,
          activeAlerts: safeAlerts.length,
          criticalAlerts: criticalCount
        }} />
        <RiskPredictionCard />
      </div>

      <AIReasoningPanel
        prediction={{ equipment: 'Pump-04', risk: 'HIGH', confidence: '92%' }}
        reasons={[
          { type: 'check', title: 'Failure history detected', explanation: 'Three previous failure records were found in the same operating window.' },
          { type: 'alert', title: 'Maintenance interval exceeded', explanation: 'The asset has exceeded the recommended maintenance interval.' },
          { type: 'shield', title: 'Pattern similarity identified', explanation: 'The current incident profile mirrors an earlier event linked to the same equipment family.' },
          { type: 'document', title: 'Inspection remarks show deviation', explanation: 'Recent inspection notes documented abnormal vibration and temperature readings.' }
        ]}
        evidenceSources={['Maintenance_Report.pdf', 'Inspection_Record.pdf', 'Incident_History.pdf']}
        recommendation={{ action: 'Schedule preventive inspection.', priority: 'HIGH', expectedOutcome: 'Reduce probability of unexpected failure.' }}
        graphNodes={['Equipment', 'Maintenance History', 'Incident Records', 'Compliance Rules']}
        dataMode={stats ? 'Live API data' : 'Demo data'}
      />

      <AIAgentArchitecture />

      <AIInvestigationPanel isOpen={showInvestigation} onClose={() => setShowInvestigation(false)} />

      {/* Stat Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {STAT_CONFIG.map(({ key, label, icon, color, bg, pulse }) => (
          <StatCard key={key} label={label} value={stats?.[key]} icon={icon} color={color} bg={bg} loading={loading} pulse={pulse} criticalCount={criticalCount} />
        ))}
      </div>

      {/* Charts */}
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pie — Documents by Type */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">Documents by Type</h2>
          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : pieData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-slate-500">No documents yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name] ?? '#64748b'} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
          {!loading && pieData.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {pieData.map(d => (
                <span key={d.name} className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[d.name] ?? '#64748b' }} />
                  <span className="capitalize">{d.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bar — Weekly Query Volume */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">Weekly Query Volume</h2>
          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={WEEKLY_SAMPLE} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="queries" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-800/50 p-6">
        <h2 className="text-xl font-bold text-white">How PlantIQ Works</h2>

        <div className="mt-6 grid gap-4 md:grid-cols-5">
          {[
            'Factory Data',
            'AI Extraction',
            'Knowledge Graph',
            'Risk Detection',
            'Actionable Insights'
          ].map((item, index) => (
            <div key={item} className="rounded-xl bg-slate-900 p-4 text-center">
              <div className="text-green-400 font-bold">0{index + 1}</div>
              <p className="mt-2 text-sm text-white">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Live Alerts Panel */}
      <div className="mb-8 rounded-xl border border-slate-700/60 bg-slate-800/40 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-700/60 px-5 py-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <HiOutlineBell className="text-red-400" />
            Active Alerts
            {criticalCount > 0 && <span className="ml-1 animate-pulse rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{criticalCount} critical</span>}
          </h2>
        </div>
        {safeAlerts.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
            <HiOutlineCheckCircle className="text-green-400 text-lg" /> No active alerts
          </div>
        ) : (
          <ul className="divide-y divide-slate-700/40">
            {safeAlerts.map(alert => (
              <li key={alert._id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 hover:bg-slate-700/20">
                <div className="flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[alert.severity]}`}>
                      {alert.severity}
                    </span>
                    <span className="text-sm font-semibold text-white">{alert.alertType}</span>
                    <span className="text-xs text-slate-500">⚙ {alert.equipmentTag}</span>
                  </div>
                  <p className="text-xs text-slate-400">{alert.description}</p>
                </div>
                <button
                  onClick={() => handleResolve(alert._id)}
                  disabled={resolvingId === alert._id}
                  className="shrink-0 rounded-lg border border-slate-600 bg-slate-700/40 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-green-500/40 hover:text-green-400 disabled:opacity-50"
                >
                  {resolvingId === alert._id ? 'Resolving…' : 'Resolve'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Documents */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 shadow-lg">
          <div className="border-b border-slate-700/60 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Recent Documents</h2>
          </div>
          {loading ? (
            <div className="flex flex-col gap-3 p-5">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : !safeRecentDocuments.length ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No documents uploaded yet</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/40 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Filename</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {safeRecentDocuments.map(doc => (
                  <tr key={doc._id} className="border-b border-slate-700/40 hover:bg-slate-700/20">
                    <td className="px-5 py-3 text-slate-200">
                      {doc.originalName?.length > 22 ? doc.originalName.substring(0, 22) + '…' : doc.originalName}
                    </td>
                    <td className="px-5 py-3 capitalize text-slate-400">{doc.documentType}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[doc.status] ?? STATUS_BADGE.uploaded}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {new Date(doc.uploadDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Queries */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 shadow-lg">
          <div className="border-b border-slate-700/60 px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Recent Queries</h2>
          </div>
          {loading ? (
            <div className="flex flex-col gap-3 p-5">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : !safeRecentQueries.length ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No queries yet</p>
          ) : (
            <ul className="divide-y divide-slate-700/40">
              {safeRecentQueries.map(q => (
                <li key={q._id} className="flex items-start justify-between gap-4 px-5 py-3 hover:bg-slate-700/20">
                  <p className="text-sm text-slate-300">
                    {q.question?.length > 50 ? q.question.substring(0, 50) + '…' : q.question}
                  </p>
                  <p className="shrink-0 text-xs text-slate-500">
                    {new Date(q.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
