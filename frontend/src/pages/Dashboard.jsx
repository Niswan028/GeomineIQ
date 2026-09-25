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
import AIReasoningPanel from '../components/AIReasoningPanel';
import AIAgentArchitecture from '../components/AIAgentArchitecture';
import AIInvestigationMode from '../components/AIInvestigationMode';
import EquipmentIntelligence from '../components/EquipmentIntelligence';
import PageHeader from '../components/ui/PageHeader';
import MetricCard from '../components/ui/MetricCard';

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



const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 shadow-sm">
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
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        label="CMPDI / Coal India Limited • Ministry of Coal"
        title="GeoMineIQ Intelligence & Operations Center"
        description="Centralized platform for automated geological document processing, multi-subsidiary production reporting, and statutory compliance."
        actions={(
          <button
            type="button"
            onClick={() => setShowInvestigation(true)}
            className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            Start AI Investigation
          </button>
        )}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Total Documents" value={stats?.totalDocuments?.toLocaleString() ?? '0'} description="Knowledge base coverage" icon={HiOutlineDocumentText} accent="text-blue-600" bg="bg-blue-50" />
        <MetricCard label="Entities Extracted" value={stats?.totalEntities?.toLocaleString() ?? '0'} description="Equipment and compliance entities" icon={HiOutlineCube} accent="text-purple-600" bg="bg-purple-50" />
        <MetricCard label="Knowledge Chunks" value={stats?.totalChunks?.toLocaleString() ?? '0'} description="Chunked intelligence records" icon={HiOutlineDatabase} accent="text-emerald-600" bg="bg-emerald-50" />
        <MetricCard label="Queries Answered" value={stats?.totalQueries?.toLocaleString() ?? '0'} description="Operational question coverage" icon={HiOutlineChatAlt2} accent="text-amber-600" bg="bg-amber-50" />
        <MetricCard label="Active Alerts" value={safeAlerts.length.toLocaleString()} description="Current operational signals" icon={HiOutlineBell} accent="text-rose-600" bg="bg-rose-50" />
        <MetricCard label="Total Incidents" value={stats?.totalIncidents?.toLocaleString() ?? '0'} description="Incident history in the plant timeline" icon={HiOutlineExclamationCircle} accent="text-orange-600" bg="bg-orange-50" />
      </div>

      {error && (
        <div className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Failed to load stats: {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <AIInsightCard stats={{ totalDocuments: stats?.totalDocuments || 0, totalEntities: stats?.totalEntities || 0, activeAlerts: safeAlerts.length, criticalAlerts: criticalCount }} />
        <RiskPredictionCard />
      </div>

      <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Operational intelligence</p>
            <h2 className="mt-2 text-2xl font-semibold text-zinc-950">Recent intelligence and next actions</h2>
          </div>
          <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm text-zinc-700">Live signal stream</div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <EquipmentIntelligence />
          <div className="space-y-4">
            <div className="rounded-[1.35rem] border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Recommended actions</p>
              <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                <li>• Review high-severity alerts before the next operational window.</li>
                <li>• Prioritize preventive inspection for the most connected asset.</li>
                <li>• Cross-reference the latest evidence with compliance obligations.</li>
              </ul>
            </div>
            <div className="rounded-[1.35rem] border border-zinc-200 bg-white p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Asset health</p>
              <p className="mt-3 text-3xl font-semibold text-zinc-950">94%</p>
              <p className="mt-1 text-sm text-zinc-600">Healthy transfer rate across monitored assets.</p>
            </div>
          </div>
        </div>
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

      <AIInvestigationMode isOpen={showInvestigation} onClose={() => setShowInvestigation(false)} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Documents by type</h2>
          {loading ? (
            <Skeleton className="mt-4 h-52 w-full" />
          ) : pieData.length === 0 ? (
            <div className="mt-4 flex h-52 items-center justify-center rounded-[1.25rem] border border-dashed border-zinc-200 text-sm text-zinc-500">Intelligence will appear here after analysis.</div>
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
        </div>

        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Weekly query volume</h2>
          {loading ? (
            <Skeleton className="mt-4 h-52 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={WEEKLY_SAMPLE} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(15,23,42,0.03)' }} />
                <Bar dataKey="queries" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Active alerts</p>
            <h2 className="mt-2 text-xl font-semibold text-zinc-950">Current operational signals</h2>
          </div>
          {criticalCount > 0 && <span className="rounded-full bg-rose-100 px-3 py-1 text-sm font-semibold text-rose-700">{criticalCount} critical</span>}
        </div>

        {safeAlerts.length === 0 ? (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-zinc-200 py-10 text-sm text-zinc-500">
            <HiOutlineCheckCircle className="text-lg text-emerald-600" /> No active alerts
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-200">
            {safeAlerts.map(alert => (
              <li key={alert._id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                <div className="flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[alert.severity]}`}>
                      {alert.severity}
                    </span>
                    <span className="text-sm font-semibold text-zinc-900">{alert.alertType}</span>
                    <span className="text-xs text-zinc-500">⚙ {alert.equipmentTag}</span>
                  </div>
                  <p className="text-sm text-zinc-600">{alert.description}</p>
                </div>
                <button onClick={() => handleResolve(alert._id)} disabled={resolvingId === alert._id} className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50">
                  {resolvingId === alert._id ? 'Resolving…' : 'Resolve'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Recent documents</h2>
          {loading ? (
            <div className="mt-4 flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : !safeRecentDocuments.length ? (
            <p className="mt-4 rounded-[1.25rem] border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-500">Intelligence will appear here after analysis.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {safeRecentDocuments.map(doc => (
                <div key={doc._id} className="flex flex-wrap items-center justify-between gap-3 rounded-[1.1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                  <div>
                    <p className="font-medium text-zinc-900">{doc.originalName?.length > 24 ? doc.originalName.substring(0, 24) + '…' : doc.originalName}</p>
                    <p className="mt-1 text-xs text-zinc-500">{doc.documentType}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[doc.status] ?? STATUS_BADGE.uploaded}`}>
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Recent queries</h2>
          {loading ? (
            <div className="mt-4 flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : !safeRecentQueries.length ? (
            <p className="mt-4 rounded-[1.25rem] border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-500">Intelligence will appear here after analysis.</p>
          ) : (
            <ul className="mt-4 divide-y divide-zinc-200">
              {safeRecentQueries.map(q => (
                <li key={q._id} className="flex items-start justify-between gap-4 py-3">
                  <p className="text-sm text-zinc-700">{q.question?.length > 60 ? q.question.substring(0, 60) + '…' : q.question}</p>
                  <p className="shrink-0 text-xs text-zinc-500">{new Date(q.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
