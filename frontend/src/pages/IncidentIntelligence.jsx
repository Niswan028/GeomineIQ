import React, { useEffect, useState, useMemo, useCallback } from 'react';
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
  critical: 'bg-red-50 text-red-700 border border-red-200',
  high:     'bg-orange-50 text-orange-700 border border-orange-200',
  medium:   'bg-amber-50 text-amber-700 border border-amber-200',
  low:      'bg-emerald-50 text-emerald-700 border border-emerald-200'
};

const SEVERITY_DOT = {
  critical: 'bg-red-400',
  high:     'bg-orange-400',
  medium:   'bg-yellow-400',
  low:      'bg-green-400'
};

const SAMPLE_INCIDENTS = [
  {
    title: 'Slope Displacement & Berm Warning on South Dump-3',
    date: '2024-08-14',
    description: 'Active overburden bench slope angle exceeded 28° following heavy monsoon runoff at Gevra OC. Automated laser slope-radar flagged bench displacement of 4.2mm. Precautionary cordon instituted.',
    equipmentTag: 'OB-BENCH-03',
    regulationViolated: 'DGMS Circular No. 03 of 2026 — Slope Stability Monitoring & Safe Berm Height',
    severity: 'critical',
    source: 'DGMS Technical Safety Review (Quarterly Bulletin)'
  },
  {
    title: 'HEMM CAT 777D Haul Dumper Proximity Alert',
    date: '2024-05-22',
    description: '240T CAT 777D dumper proximity radar triggered warning near intersection of Coal Haul Road #2 and In-pit Ramp. Automatic brake assist engaged to prevent equipment collision with light utility vehicle.',
    equipmentTag: 'DMP-777D',
    regulationViolated: 'CMR 2017 Regulation 85 — Standard Operating Procedure for Heavy Earth Moving Machinery',
    severity: 'high',
    source: 'SECL Safety Directorate Inspection Memo'
  },
  {
    title: 'Dragline DL-204 Boom Hoist Wire Rope Fatigue Anomaly',
    date: '2024-11-03',
    description: 'Ultrasonic non-destructive testing on Dragline DL-204 revealed localized strand fatigue in boom hoist wire rope during deep Barakar sandstone excavation. Standby electric rope shovel deployed immediately.',
    equipmentTag: 'DL-204',
    regulationViolated: 'CMR 2017 Regulation 183 — Maintenance and Examination of Winding Ropes and Machinery',
    severity: 'high',
    source: 'CMPDI Machinery & Equipment Examination Cell'
  },
  {
    title: 'Haul Road Dust Suppression & PM10 Ambient Surge',
    date: '2025-01-18',
    description: 'Haul Road water tanker WT-08 pump strainer clogged, leading to temporary 45-minute pause in water mist sprinkling near Haul Road Junction AAQ-02. CAAQM PM10 transient peak reached 84 µg/m³ before auxiliary tanker restoration.',
    equipmentTag: 'WT-08',
    regulationViolated: 'Environment (Protection) Act 1986 — Coal Mining Environmental Clearance Norms',
    severity: 'medium',
    source: 'Gevra OC Environmental & Safety Cell'
  },
  {
    title: 'Auxiliary Ventilation Velocity Drop at In-Pit Sump',
    date: '2025-03-07',
    description: 'Auxiliary ventilation fan pressure reduction detected during deep seam de-watering maintenance at Kusmunda West Block. Auxiliary standby fan automatically switched online within 90 seconds.',
    equipmentTag: 'VF-SUMP-01',
    regulationViolated: 'CMR 2017 Regulation 153 — Standards of Mine Ventilation',
    severity: 'medium',
    source: 'DGMS Area Safety Inspection Record'
  }
];

const SeverityBadge = React.memo(function SeverityBadge({ severity }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[severity] ?? SEVERITY_BADGE.low}`}>
      {severity}
    </span>
  );
});

const StatCard = React.memo(function StatCard({ label, value, icon: Icon, color, bg }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-zinc-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 break-words">{value ?? '—'}</p>
        </div>
        <div className={`rounded-lg p-3 ${bg}`}>
          <Icon className={`text-2xl ${color}`} />
        </div>
      </div>
    </div>
  );
});

const IncidentTimelineItem = React.memo(function IncidentTimelineItem({ inc }) {
  return (
    <li className="mb-6 last:mb-0">
      <span className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white ${SEVERITY_DOT[inc.severity] ?? 'bg-zinc-400'}`} />
      <div className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-zinc-900 break-words">{inc.title}</p>
          <SeverityBadge severity={inc.severity} />
        </div>
        <div className="mb-2 flex flex-wrap gap-3 text-xs text-zinc-600">
          <span>{new Date(inc.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          {inc.equipmentTag && <span className="text-zinc-700">⚙ {inc.equipmentTag}</span>}
          {inc.source && <span>📄 {inc.source}</span>}
        </div>
        <p className="line-clamp-2 text-sm text-zinc-700">{inc.description}</p>
        {inc.regulationViolated && (
          <p className="mt-2 text-xs text-orange-700">⚠ {inc.regulationViolated}</p>
        )}
      </div>
    </li>
  );
});

const PatternCard = React.memo(function PatternCard({ p }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-zinc-900 break-words">{p.pattern}</p>
        <span className="shrink-0 rounded-full bg-zinc-300 px-2 py-0.5 text-xs text-zinc-700">
          ×{p.frequency}
        </span>
      </div>
      {Array.isArray(p.equipmentInvolved) && p.equipmentInvolved.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {p.equipmentInvolved.map((eq) => (
            <span key={eq} className="rounded border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">
              {eq}
            </span>
          ))}
        </div>
      )}
      <p className="text-xs text-emerald-700">
        <span className="font-semibold">Recommendation: </span>{p.recommendation}
      </p>
    </div>
  );
});

const TimelineSkeleton = React.memo(function TimelineSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <div className="h-4 w-1/3 rounded bg-slate-200 mb-2" />
          <div className="h-3 w-1/4 rounded bg-slate-200 mb-2" />
          <div className="h-3 w-full rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
});

export default function IncidentIntelligence() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ingestLoading, setIngestLoading] = useState(false);
  const [patterns, setPatterns] = useState(null);
  const [patternLoading, setPatternLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterTag, setFilterTag] = useState('');

  const fetchIncidents = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const handleIngest = useCallback(async () => {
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
  }, [fetchIncidents]);

  const handlePatterns = useCallback(async () => {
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
  }, []);

  const safeIncidents = useMemo(() => (Array.isArray(incidents) ? incidents : []), [incidents]);

  // Stats
  const totalIncidents = safeIncidents.length;
  const criticalCount = useMemo(
    () => safeIncidents.filter((i) => i.severity === 'critical').length,
    [safeIncidents]
  );

  const mostAffectedEquipment = useMemo(() => {
    const freq = {};
    safeIncidents.forEach((i) => {
      if (i.equipmentTag) freq[i.equipmentTag] = (freq[i.equipmentTag] || 0) + 1;
    });
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'N/A';
  }, [safeIncidents]);

  const mostViolatedReg = useMemo(() => {
    const freq = {};
    safeIncidents.forEach((i) => {
      if (i.regulationViolated) freq[i.regulationViolated] = (freq[i.regulationViolated] || 0) + 1;
    });
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'N/A';
    return top.length > 30 ? top.substring(0, 30) + '…' : top;
  }, [safeIncidents]);

  // Filters
  const filtered = useMemo(() => safeIncidents.filter((i) => {
    const bySeverity = filterSeverity === 'all' || i.severity === filterSeverity;
    const byTag = !filterTag.trim() || (i.equipmentTag ?? '').toLowerCase().includes(filterTag.toLowerCase());
    return bySeverity && byTag;
  }), [safeIncidents, filterSeverity, filterTag]);

  const uniqueTags = useMemo(
    () => [...new Set(safeIncidents.map((i) => i.equipmentTag).filter(Boolean))],
    [safeIncidents]
  );

  const safeFiltered = filtered;
  const safePatterns = useMemo(() => (Array.isArray(patterns) ? patterns : []), [patterns]);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 sm:text-4xl">Mine Safety & DGMS Incident Intelligence</h1>
          <p className="mt-2 text-zinc-600">Search, audit, and analyze statutory mining safety incidents, DGMS circular violations, and root-cause CAPA records across CIL opencast and underground blocks.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleIngest}
            disabled={ingestLoading}
            className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-slate-300 hover:text-emerald-700 disabled:opacity-50"
          >
            <HiOutlineDatabase className={ingestLoading ? 'animate-pulse' : ''} />
            {ingestLoading ? 'Loading…' : 'Load Sample DGMS Mining Incidents'}
          </button>
          <button
            onClick={fetchIncidents}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-600 transition hover:text-zinc-900 disabled:opacity-50"
            title="Refresh"
          >
            <HiOutlineRefresh className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {/* Stat Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Incidents" value={totalIncidents} icon={HiOutlineExclamationCircle} color="text-sky-400" bg="bg-sky-500/10" />
        <StatCard label="Critical Incidents" value={criticalCount} icon={HiOutlineShieldExclamation} color="text-red-400" bg="bg-red-500/10" />
        <StatCard label="Most Affected Equipment" value={mostAffectedEquipment} icon={HiOutlineCog} color="text-orange-400" bg="bg-orange-500/10" />
        <StatCard label="Most Violated Regulation" value={mostViolatedReg} icon={HiOutlineClipboardList} color="text-yellow-400" bg="bg-yellow-500/10" />
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <HiOutlineFilter className="text-zinc-500" />
        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 outline-none focus:border-emerald-300 focus:ring-1 focus:ring-emerald-200"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={filterTag}
          onChange={(e) => setFilterTag(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 outline-none focus:border-emerald-300 focus:ring-1 focus:ring-emerald-200"
        >
          <option value="">All Equipment</option>
          {uniqueTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
        </select>
        {(filterSeverity !== 'all' || filterTag) && (
          <button
            onClick={() => { setFilterSeverity('all'); setFilterTag(''); }}
            className="text-xs text-zinc-600 hover:text-zinc-900"
          >
            Clear filters
          </button>
        )}
        <span className="ml-auto text-xs text-zinc-500">{safeFiltered.length} incident{safeFiltered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Timeline */}
      <div className="mb-8 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-700">
          <HiOutlineExclamationCircle className="text-emerald-600" /> Incident Timeline
        </h2>

        {loading ? (
          <TimelineSkeleton />
        ) : safeFiltered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <HiOutlineExclamationCircle className="mb-3 text-5xl text-zinc-400" />
            <p className="text-zinc-700 font-semibold">No incidents found</p>
            <p className="mt-1 text-sm text-zinc-600">Load sample data or adjust filters.</p>
          </div>
        ) : (
          <ol className="relative border-l border-zinc-300 pl-6">
            {safeFiltered.map((inc) => (
              <IncidentTimelineItem key={inc._id || inc.title} inc={inc} />
            ))}
          </ol>
        )}
      </div>

      {/* Pattern Intelligence */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-700">
            <HiOutlineLightBulb className="text-emerald-600" /> Pattern Intelligence
          </h2>
          <button
            onClick={handlePatterns}
            disabled={patternLoading || safeIncidents.length === 0}
            className="flex items-center gap-2 rounded-lg border border-emerald-400 bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:opacity-40"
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

        {patterns === null && !patternLoading && (
          <p className="py-6 text-center text-sm text-zinc-600">
            Click "Analyze Patterns" to run AI pattern detection on all incidents.
          </p>
        )}

        {patternLoading && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-zinc-700">
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Analyzing incident patterns with AI…
          </div>
        )}

        {patterns !== null && !patternLoading && (
          safePatterns.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-600">No patterns identified.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {safePatterns.map((p, i) => (
                <PatternCard key={p.pattern || i} p={p} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
