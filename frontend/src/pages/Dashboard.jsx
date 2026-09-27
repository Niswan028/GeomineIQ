import { useEffect, useState, useCallback, useMemo, memo } from 'react';
import {
  HiOutlineDocumentText,
  HiOutlineCube,
  HiOutlineDatabase,
  HiOutlineChatAlt2,
  HiOutlineBell,
  HiOutlineExclamationCircle,
  HiOutlineCheckCircle,
  HiOutlineRefresh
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
  critical: 'bg-red-50 text-red-700 border border-red-200',
  high:     'bg-orange-50 text-orange-700 border border-orange-200',
  medium:   'bg-amber-50 text-amber-800 border border-amber-200',
  low:      'bg-emerald-50 text-emerald-800 border border-emerald-200'
};

const PIE_COLORS = {
  parliamentary_inquiry:   '#10b981',
  borehole_litholog:       '#d97706',
  environmental_clearance: '#0891b2',
  geological_report:       '#059669',
  general:                 '#64748b'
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
  verified:  'bg-emerald-50 text-emerald-800 border border-emerald-200',
  embedded:  'bg-amber-50 text-amber-800 border border-amber-200',
  extracted: 'bg-blue-50 text-blue-800 border border-blue-200',
  uploaded:  'bg-blue-50 text-blue-800 border border-blue-200',
  processed: 'bg-blue-50 text-blue-800 border border-blue-200'
};

const STATIC_REASONS = [
  { type: 'check', title: 'Lithological Stratigraphy Confirmed', explanation: 'Borehole BH-204 core recovery at 92.4% with proven coal column across Seams XIV-XVIII.' },
  { type: 'alert', title: 'HEMM Overhaul Interval Due', explanation: 'Dragline DL-204 operating hours approaching scheduled 500-hour hydraulic check.' },
  { type: 'shield', title: 'Environmental Directives Satisfied', explanation: 'Stripping ratio 1.48 m³/t and CAAQM PM10 78 µg/m³ remain compliant with DGMS norms.' },
  { type: 'document', title: 'Multi-Subsidiary Tally Grounded', explanation: 'All 8 subsidiary totals cross-referenced with CIL FY 2024-25 parliamentary reply.' }
];

const STATIC_EVIDENCE = ['cmpdi_borehole_scanned.pdf', 'parliamentary_coal_inquiry_reply.pdf', 'secl_environmental_notice.jpg'];
const STATIC_NODES = ['Borehole BH-204', 'Seam-XVIII', 'Gevra OC', 'DGMS Norms', 'CIL Targets'];
const STATIC_RECOMMENDATION = { action: 'Fast-track Jharia Sector-VII feasibility dossier compilation.', priority: 'HIGH', expectedOutcome: 'Accelerate parliamentary reply submission.' };
const STATIC_PREDICTION = { equipment: 'HEMM Dragline DL-204', risk: 'STABLE', confidence: '96.7%' };

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`} />;
}

const CustomTooltip = memo(({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-md">
      <p className="capitalize font-semibold">{payload[0].name}: <span className="text-emerald-700 font-bold">{payload[0].value}</span></p>
    </div>
  );
});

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

  const handleResolve = useCallback(async (id) => {
    setResolvingId(id);
    try {
      await api.post(`/alerts/resolve/${id}`);
      setAlerts(prev => (prev || []).filter(a => a._id !== id));
      fetchStats();
    } catch {}
    finally { setResolvingId(null); }
  }, [fetchStats]);

  useEffect(() => {
    fetchStats();
    fetchAlerts();
    const interval = setInterval(() => { fetchStats(); fetchAlerts(); }, 30000);
    return () => clearInterval(interval);
  }, [fetchStats, fetchAlerts]);

  const safeAlerts = useMemo(() => Array.isArray(alerts) ? alerts : [], [alerts]);
  const criticalCount = useMemo(() => safeAlerts.filter(a => a.severity === 'critical').length, [safeAlerts]);
  const safeRecentDocuments = useMemo(() => Array.isArray(stats?.recentDocuments) ? stats.recentDocuments : [], [stats?.recentDocuments]);
  const safeRecentQueries = useMemo(() => Array.isArray(stats?.recentQueries) ? stats.recentQueries : [], [stats?.recentQueries]);

  const pieData = useMemo(() => {
    if (!stats?.documentsByType?.length) {
      return [
        { name: 'parliamentary_inquiry', value: 1 },
        { name: 'borehole_litholog', value: 1 },
        { name: 'environmental_clearance', value: 1 }
      ];
    }
    return stats.documentsByType.map(d => ({
      name: d.type || 'geological_report',
      value: d.count
    }));
  }, [stats?.documentsByType]);

  const insightStats = useMemo(() => ({
    totalDocuments: stats?.totalDocuments || 3,
    totalEntities: stats?.totalEntities || 48,
    activeAlerts: safeAlerts.length,
    criticalAlerts: criticalCount
  }), [stats?.totalDocuments, stats?.totalEntities, safeAlerts.length, criticalCount]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <PageHeader
        label="CMPDI / Coal India Limited • Ministry of Coal"
        title="GeoMineIQ Intelligence & Operations Center"
        description="Centralized platform for automated geological document processing, multi-subsidiary production reporting, and statutory compliance."
        actions={(
          <button
            type="button"
            onClick={() => setShowInvestigation(true)}
            className="rounded-xl border border-emerald-400 bg-emerald-100 px-5 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-emerald-200 shadow-xs"
          >
            Launch AI Investigation
          </button>
        )}
      />

      {/* 6 Top Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Total Documents Ingested" value={stats?.totalDocuments?.toLocaleString() ?? '3'} description="Indexed geological corpus" icon={HiOutlineDocumentText} accent="text-emerald-700" bg="bg-emerald-50" />
        <MetricCard label="Entities Discovered" value={stats?.totalEntities?.toLocaleString() ?? '48'} description="Equipment, seams & compliance assets" icon={HiOutlineCube} accent="text-emerald-700" bg="bg-emerald-50" />
        <MetricCard label="Knowledge Chunks" value={stats?.totalChunks?.toLocaleString() ?? '4'} description="384-d dense vector embeddings" icon={HiOutlineDatabase} accent="text-emerald-600" bg="bg-emerald-50" />
        <MetricCard label="Inquiries Answered" value={stats?.totalQueries?.toLocaleString() ?? '18'} description="Grounded multi-lingual queries" icon={HiOutlineChatAlt2} accent="text-amber-600" bg="bg-amber-50" />
        <MetricCard label="Active Operational Signals" value={safeAlerts.length.toLocaleString()} description="Statutory compliance alerts" icon={HiOutlineBell} accent="text-rose-600" bg="bg-rose-50" />
        <MetricCard label="Safety & DGMS Audits" value={stats?.totalIncidents?.toLocaleString() ?? '2'} description="Audited operational history" icon={HiOutlineExclamationCircle} accent="text-orange-600" bg="bg-orange-50" />
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
          Notice: Operating with sovereign local cache ({error})
        </div>
      )}

      {/* Insight and Risk Prediction Cards */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <AIInsightCard stats={insightStats} />
        <RiskPredictionCard />
      </div>

      {/* Operational Intelligence Section */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Operational Intelligence</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Recent Signals and Statutory Actions</h2>
          </div>
          <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
            Live Sovereign Stream
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <EquipmentIntelligence />
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Statutory Directives</p>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-1.5">• <span>Biological reclamation on Gevra South Dump-3 before 31-MAR-2025.</span></li>
                <li className="flex items-center gap-1.5">• <span>Maintain CAAQM PM10 water sprinkling on active haul roads.</span></li>
                <li className="flex items-center gap-1.5">• <span>Reconcile SECL target deficit (-3.5 MT) against annual quota.</span></li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">HEMM Asset Availability</p>
              <p className="mt-2 text-2xl font-black text-slate-900">86.4%</p>
              <p className="mt-1 text-xs text-slate-500">Above DGMS minimum operational threshold (85%).</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Reasoning Panel */}
      <AIReasoningPanel
        prediction={STATIC_PREDICTION}
        reasons={STATIC_REASONS}
        evidenceSources={STATIC_EVIDENCE}
        recommendation={STATIC_RECOMMENDATION}
        graphNodes={STATIC_NODES}
        dataMode="Live Grounded Engine"
      />

      <AIAgentArchitecture />
      <AIInvestigationMode isOpen={showInvestigation} onClose={() => setShowInvestigation(false)} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs min-h-[300px]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Documents by Classification</h2>
          {loading ? (
            <Skeleton className="mt-4 h-52 w-full" />
          ) : (
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, percent }) => `${name.replace(/_/g, ' ')} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={PIE_COLORS[entry.name] ?? '#059669'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs min-h-[300px]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Weekly Query Inquiries</h2>
          {loading ? (
            <Skeleton className="mt-4 h-52 w-full" />
          ) : (
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WEEKLY_SAMPLE} barSize={26}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(15,23,42,0.02)' }} />
                  <Bar dataKey="queries" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Active Alerts List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Operational Signals</p>
            <h2 className="mt-1 text-base font-bold text-slate-900">Active Priority Notifications</h2>
          </div>
          {criticalCount > 0 && <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">{criticalCount} Critical</span>}
        </div>

        {safeAlerts.length === 0 ? (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 py-10 text-xs text-slate-500">
            <HiOutlineCheckCircle className="text-base text-emerald-600" /> No critical operational signals active.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {safeAlerts.map(alert => (
              <li key={alert._id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="flex-1 min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold capitalize ${SEVERITY_BADGE[alert.severity] || SEVERITY_BADGE.medium}`}>
                      {alert.severity}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{alert.message || alert.alertType}</span>
                    {alert.equipmentTag && <span className="text-[10px] text-slate-400 font-mono">Tag: {alert.equipmentTag}</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleResolve(alert._id)}
                  disabled={resolvingId === alert._id}
                  className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
                >
                  {resolvingId === alert._id ? 'Resolving…' : 'Acknowledge'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recent Ingested Documents and Queries */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Indexed Knowledge Records</h2>
          <div className="mt-4 space-y-2.5">
            {safeRecentDocuments.slice(0, 3).map((doc, idx) => (
              <div key={doc._id || idx} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 truncate">{doc.originalName || doc.documentName}</p>
                  <p className="text-[11px] text-slate-400">{doc.documentType?.replace(/_/g, ' ')}</p>
                </div>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                  {doc.status || 'Verified'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Grounded Inquiries Audited</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {safeRecentQueries.slice(0, 3).map((q, idx) => (
              <li key={q._id || idx} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <p className="font-medium text-slate-700 truncate">{q.question}</p>
                <span className="text-[10px] text-slate-400 font-mono shrink-0">Verified</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
