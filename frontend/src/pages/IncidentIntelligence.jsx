import { useEffect, useState, useMemo } from 'react';
import {
  HiOutlineExclamationCircle,
  HiOutlineCog,
  HiOutlineShieldExclamation,
  HiOutlineClipboardList,
  HiOutlineLightBulb,
  HiOutlineFilter,
  HiOutlineRefresh,
  HiOutlineDatabase
} from 'react-icons/hi';
import api from '../api/client';

const SEVERITY_BADGE = {
  critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
  high:     'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  medium:   'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  low:      'bg-green-500/20 text-green-400 border border-green-500/30'
};

const SEVERITY_DOT = {
  critical: 'bg-red-400',
  high:     'bg-orange-400',
  medium:   'bg-yellow-400',
  low:      'bg-green-400'
};

const SAMPLE_INCIDENTS = [
  {
    title: 'Boiler Explosion at Fertilizer Plant',
    date: '2023-08-14',
    description: 'High-pressure boiler B-201 ruptured due to failed pressure relief valve and inadequate maintenance schedule. Two workers sustained burn injuries.',
    equipmentTag: 'B-201',
    regulationViolated: 'OISD-STD-116 Clause 4.3 — Pressure Vessel Inspection',
    severity: 'critical',
    source: 'DGFASLI Annual Report 2023'
  },
  {
    title: 'Chemical Leak from Storage Tank T-105',
    date: '2023-05-22',
    description: 'Ammonia leak from storage tank T-105 due to corroded flange gasket. Area evacuated, no casualties. Leak contained after 40 minutes.',
    equipmentTag: 'T-105',
    regulationViolated: 'Factories Act 1948 Section 41B — Hazardous Process Safety',
    severity: 'high',
    source: 'DGFASLI Incident Database'
  },
  {
    title: 'Pump Seal Failure Causing Fire',
    date: '2023-11-03',
    description: 'Mechanical seal failure on pump P-301 caused hydrocarbon spray ignition. Fire suppressed within 8 minutes by on-site team. Minor structural damage.',
    equipmentTag: 'P-301',
    regulationViolated: 'OISD-STD-105 Clause 7.1 — Pump Seal Integrity',
    severity: 'high',
    source: 'DGFASLI Field Report'
  },
  {
    title: 'Scaffold Collapse During Maintenance',
    date: '2024-01-18',
    description: 'Temporary scaffold erected near heat exchanger HE-402 collapsed during routine maintenance. One worker fractured arm. Scaffold was not inspected before use.',
    equipmentTag: 'HE-402',
    regulationViolated: 'IS 3696 Part 1 — Safety Code for Scaffolds',
    severity: 'medium',
    source: 'Plant Safety Officer Report'
  },
  {
    title: 'Electrical Short Circuit in Control Room',
    date: '2024-03-07',
    description: 'Overloaded electrical panel in DCS control room caused short circuit and partial power loss. Plant operations disrupted for 3 hours. No injuries.',
    equipmentTag: 'DCS-CR-01',
    regulationViolated: 'IE Rules 1956 Rule 51 — Electrical Installation Safety',
    severity: 'medium',
    source: 'DGFASLI Electrical Safety Division'
  }
];

function SeverityBadge({ severity }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[severity] ?? SEVERITY_BADGE.low}`}>
      {severity}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, color, bg }) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold text-white" title={value}>{value ?? '—'}</p>
        </div>
        <div className={`rounded-lg p-3 ${bg}`}>
          <Icon className={`text-2xl ${color}`} />
        </div>
      </div>
    </div>
  );
}

export default function IncidentIntelligence() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ingestLoading, setIngestLoading] = useState(false);
  const [patterns, setPatterns] = useState([]);
  const [patternLoading, setPatternLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterTag, setFilterTag] = useState('');

  const fetchIncidents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/incidents');
      setIncidents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIncidents(); }, []);

  const handleIngest = async () => {
    setIngestLoading(true);
    setError(null);
    try {
      await api.post('/incidents/ingest', { incidents: SAMPLE_INCIDENTS });
      await fetchIncidents();
    } catch (err) {
      setError(err.response?.data?.error ?? err.message);
    } finally {
      setIngestLoading(false);
    }
  };

  const handlePatterns = async () => {
    setPatternLoading(true);
    setError(null);
    try {
      const res = await api.get('/incidents/patterns');
      setPatterns(Array.isArray(res.data?.patterns) ? res.data.patterns : []);
    } catch (err) {
      setError(err.response?.data?.error ?? err.message);
    } finally {
      setPatternLoading(false);
    }
  };

  const safeIncidents = Array.isArray(incidents) ? incidents : [];

  // Stats
  const totalIncidents = safeIncidents.length;
  const criticalCount = safeIncidents.filter(i => i.severity === 'critical').length;

  const mostAffectedEquipment = useMemo(() => {
    const freq = {};
    safeIncidents.forEach(i => { if (i.equipmentTag) freq[i.equipmentTag] = (freq[i.equipmentTag] || 0) + 1; });
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'N/A';
  }, [safeIncidents]);

  const mostViolatedReg = useMemo(() => {
    const freq = {};
    safeIncidents.forEach(i => { if (i.regulationViolated) freq[i.regulationViolated] = (freq[i.regulationViolated] || 0) + 1; });
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'N/A';
    return top.length > 30 ? top.substring(0, 30) + '…' : top;
  }, [safeIncidents]);

  // Filters
  const filtered = useMemo(() => safeIncidents.filter(i => {
    const bySeverity = filterSeverity === 'all' || i.severity === filterSeverity;
    const byTag = !filterTag.trim() || (i.equipmentTag ?? '').toLowerCase().includes(filterTag.toLowerCase());
    return bySeverity && byTag;
  }), [safeIncidents, filterSeverity, filterTag]);

  const uniqueTags = useMemo(() => [...new Set(safeIncidents.map(i => i.equipmentTag).filter(Boolean))], [safeIncidents]);
  const safeFiltered = Array.isArray(filtered) ? filtered : [];
  const safePatterns = Array.isArray(patterns) ? patterns : [];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Incident Intelligence</h1>
          <p className="mt-2 text-slate-400">Search and analyze historical incidents across equipment and sites.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleIngest}
            disabled={ingestLoading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-green-500/40 hover:text-green-400 disabled:opacity-50"
          >
            <HiOutlineDatabase className={ingestLoading ? 'animate-pulse' : ''} />
            {ingestLoading ? 'Loading…' : 'Load Sample DGFASLI Incidents'}
          </button>
          <button
            onClick={fetchIncidents}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-400 transition hover:text-slate-200 disabled:opacity-50"
            title="Refresh"
          >
            <HiOutlineRefresh className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      {/* Stat Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Incidents" value={totalIncidents} icon={HiOutlineExclamationCircle} color="text-sky-400" bg="bg-sky-500/10" />
        <StatCard label="Critical Incidents" value={criticalCount} icon={HiOutlineShieldExclamation} color="text-red-400" bg="bg-red-500/10" />
        <StatCard label="Most Affected Equipment" value={mostAffectedEquipment} icon={HiOutlineCog} color="text-orange-400" bg="bg-orange-500/10" />
        <StatCard label="Most Violated Regulation" value={mostViolatedReg} icon={HiOutlineClipboardList} color="text-yellow-400" bg="bg-yellow-500/10" />
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
        <HiOutlineFilter className="text-slate-500" />
        <select
          value={filterSeverity}
          onChange={e => setFilterSeverity(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-300 outline-none focus:border-green-500/60"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={filterTag}
          onChange={e => setFilterTag(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-300 outline-none focus:border-green-500/60"
        >
          <option value="">All Equipment</option>
          {uniqueTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
        </select>
        {(filterSeverity !== 'all' || filterTag) && (
          <button
            onClick={() => { setFilterSeverity('all'); setFilterTag(''); }}
            className="text-xs text-slate-500 hover:text-slate-300"
          >
            Clear filters
          </button>
        )}
        <span className="ml-auto text-xs text-slate-500">{safeFiltered.length} incident{safeFiltered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Timeline */}
      <div className="mb-8 rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
        <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
          <HiOutlineExclamationCircle className="text-green-400" /> Incident Timeline
        </h2>

        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Loading incidents…
          </div>
        ) : safeFiltered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <HiOutlineExclamationCircle className="mb-3 text-5xl text-slate-600" />
            <p className="text-slate-300 font-semibold">No incidents found</p>
            <p className="mt-1 text-sm text-slate-500">Load sample data or adjust filters.</p>
          </div>
        ) : (
          <ol className="relative border-l border-slate-700 pl-6">
            {safeFiltered.map(inc => (
              <li key={inc._id} className="mb-6 last:mb-0">
                <span className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-slate-900 ${SEVERITY_DOT[inc.severity] ?? 'bg-slate-500'}`} />
                <div className="rounded-lg border border-slate-700/40 bg-slate-700/20 p-4 transition hover:border-slate-600/60">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-white">{inc.title}</p>
                    <SeverityBadge severity={inc.severity} />
                  </div>
                  <div className="mb-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>{new Date(inc.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    {inc.equipmentTag && <span className="text-slate-400">⚙ {inc.equipmentTag}</span>}
                    {inc.source && <span>📄 {inc.source}</span>}
                  </div>
                  <p className="line-clamp-2 text-sm text-slate-400">{inc.description}</p>
                  {inc.regulationViolated && (
                    <p className="mt-2 text-xs text-orange-400/80">⚠ {inc.regulationViolated}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Pattern Intelligence */}
      <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <HiOutlineLightBulb className="text-green-400" /> Pattern Intelligence
          </h2>
          <button
            onClick={handlePatterns}
            disabled={patternLoading || safeIncidents.length === 0}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-40"
          >
            {patternLoading ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Analyzing…
              </>
            ) : 'Analyze Patterns'}
          </button>
        </div>

        {!patterns && !patternLoading && (
          <p className="py-6 text-center text-sm text-slate-500">
            Click "Analyze Patterns" to run AI pattern detection on all incidents.
          </p>
        )}

        {patternLoading && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Analyzing incident patterns with AI…
          </div>
        )}

        {patterns && !patternLoading && (
          safePatterns.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No patterns identified.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {safePatterns.map((p, i) => (
                <div key={i} className="rounded-lg border border-slate-700/40 bg-slate-700/20 p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{p.pattern}</p>
                    <span className="shrink-0 rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-400">
                      ×{p.frequency}
                    </span>
                  </div>
                  {Array.isArray(p.equipmentInvolved) && p.equipmentInvolved.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {(p.equipmentInvolved || []).map(eq => (
                        <span key={eq} className="rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                          {eq}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-green-400">
                    <span className="font-semibold">Recommendation: </span>{p.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
