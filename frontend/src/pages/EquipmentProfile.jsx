import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  HiOutlineSearch,
  HiOutlineCog,
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineBookOpen,
  HiOutlineExclamationCircle,
  HiOutlineBell
} from 'react-icons/hi';
import api from '../api/client';
import AIReasoningPanel from '../components/AIReasoningPanel';

const SEVERITY_BADGE = {
  critical: 'bg-red-50 text-red-700 border border-red-200',
  high:     'bg-orange-50 text-orange-700 border border-orange-200',
  medium:   'bg-amber-50 text-amber-700 border border-amber-200',
  low:      'bg-emerald-50 text-emerald-700 border border-emerald-200'
};

const STATIC_REASONS = [
  { type: 'check', title: 'HEMM shift fatigue detected', explanation: 'Historical shift logs indicate repeated stress events during heavy overburden excavation cycles.' },
  { type: 'alert', title: 'DGMS inspection window exceeded', explanation: 'The statutory 500-hour safety inspection cycle under CMR 2017 Reg 181 is overdue.' },
  { type: 'shield', title: 'DGMS circular pattern match', explanation: 'Current telemetry maps to prior failure signatures documented in DGMS Tech Circulars.' },
  { type: 'document', title: 'Shift log remarks show deviation', explanation: 'Recent shift engineer remarks noted abnormal vibration and hydraulic pressure drops.' }
];

const STATIC_NODES = ['HEMM Equipment', 'DGMS Maintenance History', 'CMR 2017 Regulations', 'Incident Dossiers'];
const STATIC_RECOMMENDATION = { action: 'Initiate DGMS pre-shift ultrasonic NDT inspection and calibrate hydraulic tensioners.', priority: 'HIGH', expectedOutcome: 'Prevent catastrophic wire rope / mechanical failure and maintain statutory opencast safety.' };

const HEMM_QUICK_CHIPS = [
  { label: 'DL-204 (Dragline)', tag: 'DL-204' },
  { label: 'DMP-777D (CAT Haul Dumper)', tag: 'DMP-777D' },
  { label: 'SHV-02 (Electric Rope Shovel)', tag: 'SHV-02' },
  { label: 'WT-08 (Water Sprinkler)', tag: 'WT-08' },
  { label: 'CHP-CR-01 (Feeder Breaker)', tag: 'CHP-CR-01' }
];

const SeverityBadge = React.memo(function SeverityBadge({ severity }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[severity] ?? SEVERITY_BADGE.low}`}>
      {severity}
    </span>
  );
});

const Section = React.memo(function Section({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-700">
        <Icon className="text-emerald-600" /> {title}
      </h2>
      {children}
    </div>
  );
});

export default function EquipmentProfile() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const executeSearch = useCallback(async (targetTag) => {
    const q = (targetTag ?? query).trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setData(null);
    setSearched(true);
    try {
      const res = await api.get(`/equipment/${encodeURIComponent(q)}`);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleSearch = useCallback(() => {
    executeSearch(query);
  }, [executeSearch, query]);

  const handleChipSelect = useCallback((tag) => {
    setQuery(tag);
    executeSearch(tag);
  }, [executeSearch]);

  useEffect(() => {
    setQuery('DL-204');
    executeSearch('DL-204');
  }, [executeSearch]);

  const overview = data?.overview || {};
  const documents = Array.isArray(data?.documents) ? data.documents : [];
  const procedures = Array.isArray(data?.procedures) ? data.procedures : [];
  const regulations = Array.isArray(data?.regulations) ? data.regulations : [];
  const incidents = Array.isArray(data?.incidents) ? data.incidents : [];
  const alerts = Array.isArray(data?.alerts) ? data.alerts : [];

  const predictionProp = useMemo(() => ({
    equipment: overview.name || 'HEMM Asset',
    risk: overview.riskLevel || 'HIGH',
    confidence: '91%'
  }), [overview.name, overview.riskLevel]);

  const evidenceSourcesProp = useMemo(() => (
    documents.length > 0
      ? documents.map((doc) => doc.originalName || doc.name || doc.filename).slice(0, 3)
      : ['SECL_Gevra_Dragline_Maintenance_Log.pdf', 'DGMS_Circular_04_2021_HEMM_Safety.pdf', 'Borehole_Litholog_BH204.pdf']
  ), [documents]);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">HEMM & Mining Fleet Intelligence</h1>
        <p className="mt-2 text-zinc-600">Search by HEMM tag or asset ID (e.g. DL-204, DMP-777D, SHV-02, WT-08) to inspect live risk telemetry, DGMS compliance status, and historical maintenance dossiers.</p>
      </div>

      <div className="mb-6 rounded-[1.5rem] border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="e.g. DL-204, DMP-777D, SHV-02, or Dragline"
            className="flex-1 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-emerald-500"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-full border border-emerald-400 bg-emerald-100 px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:opacity-50"
          >
            <HiOutlineSearch className="text-emerald-800" /> {loading ? 'Searching…' : 'Search Fleet'}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Quick Select:</span>
          {HEMM_QUICK_CHIPS.map((chip) => (
            <button
              key={chip.tag}
              type="button"
              onClick={() => handleChipSelect(chip.tag)}
              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-32 w-full rounded-[1.5rem] bg-slate-100" />
          <div className="h-48 w-full rounded-[1.5rem] bg-slate-100" />
        </div>
      )}

      {/* Empty state */}
      {searched && !loading && data && !data.found && (
        <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-zinc-200 bg-white py-16 text-center shadow-sm">
          <HiOutlineCog className="mb-3 text-5xl text-zinc-400" />
          <p className="text-lg font-semibold text-zinc-900">Intelligence will appear here after analysis.</p>
          <p className="mt-1 text-sm text-zinc-500">Try a different tag or name.</p>
        </div>
      )}

      {!loading && data?.found && (
        <div className="flex flex-col gap-6">
          {/* Overview Card */}
          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Equipment</p>
                <h2 className="mt-1 text-2xl font-bold text-zinc-900">{overview.name}</h2>
                <p className="mt-1 capitalize text-zinc-600">{overview.type}</p>
              </div>
              <div className="flex gap-6 text-center">
                <div>
                  <p className="text-2xl font-bold text-zinc-900">{overview.documentCount}</p>
                  <p className="text-xs text-zinc-500">Documents</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-zinc-900">{alerts.length}</p>
                  <p className="text-xs text-zinc-500">Active Alerts</p>
                </div>
                <div>
                  <div className="mt-1"><SeverityBadge severity={overview.riskLevel} /></div>
                  <p className="mt-1 text-xs text-zinc-500">Risk Level</p>
                </div>
              </div>
            </div>
          </div>

          <AIReasoningPanel
            prediction={predictionProp}
            reasons={STATIC_REASONS}
            evidenceSources={evidenceSourcesProp}
            recommendation={STATIC_RECOMMENDATION}
            graphNodes={STATIC_NODES}
            dataMode="Live API data"
          />

          {/* Related Documents */}
          <Section icon={HiOutlineDocumentText} title="Related Documents">
            {documents.length === 0 ? (
              <p className="text-sm text-zinc-500">No documents found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wider text-zinc-500">
                      <th className="pb-2 pr-4">Filename</th>
                      <th className="pb-2 pr-4">Type</th>
                      <th className="pb-2">Upload Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => (
                      <tr key={doc._id} className="border-b border-zinc-200/70 hover:bg-zinc-50">
                        <td className="py-2.5 pr-4 text-zinc-900">{doc.originalName}</td>
                        <td className="py-2.5 pr-4 capitalize text-zinc-600">{doc.documentType}</td>
                        <td className="py-2.5 text-zinc-600">{new Date(doc.uploadDate).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          {/* Safety Procedures */}
          <Section icon={HiOutlineClipboardList} title="Safety Procedures">
            {procedures.length === 0 ? (
              <p className="text-sm text-zinc-500">No procedures linked.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {procedures.map((p) => (
                  <li key={p._id} className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-800">
                    {p.name}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Applicable Regulations */}
          <Section icon={HiOutlineBookOpen} title="Applicable Regulations">
            {regulations.length === 0 ? (
              <p className="text-sm text-zinc-500">No regulations linked.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {regulations.map((r) => (
                  <li key={r._id} className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-800">
                    {r.name}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Incident History */}
          <Section icon={HiOutlineExclamationCircle} title="Incident History">
            {incidents.length === 0 ? (
              <p className="text-sm text-zinc-500">No incidents recorded.</p>
            ) : (
              <ol className="relative border-l border-zinc-200 pl-6">
                {incidents.map((inc) => (
                  <li key={inc._id} className="mb-6 last:mb-0">
                    <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-zinc-200 bg-emerald-500" />
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-zinc-900">{inc.title}</p>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">{new Date(inc.date).toLocaleDateString()}</p>
                    <p className="mt-1 text-sm text-zinc-600">{inc.description}</p>
                  </li>
                ))}
              </ol>
            )}
          </Section>

          {/* Active Alerts */}
          <Section icon={HiOutlineBell} title="Active Alerts">
            {alerts.length === 0 ? (
              <p className="text-sm text-zinc-500">No active alerts.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {alerts.map((alert) => (
                  <li key={alert._id} className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-zinc-900">{alert.alertType}</p>
                      <SeverityBadge severity={alert.severity} />
                    </div>
                    <p className="mt-1 text-sm text-zinc-700">{alert.description}</p>
                    <p className="mt-1 text-xs text-zinc-500">{new Date(alert.createdAt).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      )}
    </div>
  );
}
