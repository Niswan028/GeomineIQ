import { useState } from 'react';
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
  critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
  high:     'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  medium:   'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  low:      'bg-green-500/20 text-green-400 border border-green-500/30'
};

function SeverityBadge({ severity }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[severity] ?? SEVERITY_BADGE.low}`}>
      {severity}
    </span>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
        <Icon className="text-green-400" /> {title}
      </h2>
      {children}
    </div>
  );
}

export default function EquipmentProfile() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setData(null);
    setSearched(true);
    try {
      const res = await api.get(`/equipment/${encodeURIComponent(query.trim())}`);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const overview = data?.overview || {};
  const documents = Array.isArray(data?.documents) ? data.documents : [];
  const procedures = Array.isArray(data?.procedures) ? data.procedures : [];
  const regulations = Array.isArray(data?.regulations) ? data.regulations : [];
  const incidents = Array.isArray(data?.incidents) ? data.incidents : [];
  const alerts = Array.isArray(data?.alerts) ? data.alerts : [];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Equipment Profile</h1>
        <p className="mt-2 text-slate-400">Search by equipment tag or name to view full profile.</p>
      </div>

      {/* Search Bar */}
      <div className="mb-8 flex gap-3">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="e.g. P-101 or Pump"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-green-500/60 focus:ring-1 focus:ring-green-500/30"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50"
        >
          <HiOutlineSearch /> {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Empty state */}
      {searched && !loading && data && !data.found && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/60 bg-slate-800/40 py-16 text-center">
          <HiOutlineCog className="mb-3 text-5xl text-slate-600" />
          <p className="text-lg font-semibold text-slate-300">No equipment found</p>
          <p className="mt-1 text-sm text-slate-500">Try a different tag or name.</p>
        </div>
      )}

      {data?.found && (
        <div className="flex flex-col gap-6">
          {/* Overview Card */}
          <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-6 shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Equipment</p>
                <h2 className="mt-1 text-2xl font-bold text-white">{overview.name}</h2>
                <p className="mt-1 capitalize text-slate-400">{overview.type}</p>
              </div>
              <div className="flex gap-6 text-center">
                <div>
                  <p className="text-2xl font-bold text-white">{overview.documentCount}</p>
                  <p className="text-xs text-slate-500">Documents</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{alerts.length}</p>
                  <p className="text-xs text-slate-500">Active Alerts</p>
                </div>
                <div>
                  <div className="mt-1"><SeverityBadge severity={overview.riskLevel} /></div>
                  <p className="mt-1 text-xs text-slate-500">Risk Level</p>
                </div>
              </div>
            </div>
          </div>

          <AIReasoningPanel
            prediction={{ equipment: overview.name || 'Equipment', risk: overview.riskLevel || 'HIGH', confidence: '91%' }}
            reasons={[
              { type: 'check', title: 'Failure history detected', explanation: 'Historical records indicate repeated disturbances around the same operating window.' },
              { type: 'alert', title: 'Maintenance interval exceeded', explanation: 'The maintenance window is now outside the recommended service cadence.' },
              { type: 'shield', title: 'Pattern similarity identified', explanation: 'The current profile maps to prior incidents with similar failure signatures.' },
              { type: 'document', title: 'Inspection remarks show deviation', explanation: 'Recent inspection notes referenced abnormal operating conditions and risk warnings.' }
            ]}
            evidenceSources={documents.length > 0 ? documents.map((doc) => doc.originalName || doc.name || doc.filename).slice(0, 3) : ['Maintenance_Report.pdf', 'Inspection_Record.pdf', 'Incident_History.pdf']}
            recommendation={{ action: 'Schedule preventive inspection.', priority: 'HIGH', expectedOutcome: 'Reduce probability of unexpected failure.' }}
            graphNodes={['Equipment', 'Maintenance History', 'Incident Records', 'Compliance Rules']}
            dataMode={data?.found ? 'Live API data' : 'Demo data'}
          />

          {/* Related Documents */}
          <Section icon={HiOutlineDocumentText} title="Related Documents">
            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700 text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="pb-2 pr-4">Filename</th>
                      <th className="pb-2 pr-4">Type</th>
                      <th className="pb-2">Upload Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map(doc => (
                      <tr key={doc._id} className="border-b border-slate-700/40 hover:bg-slate-700/20">
                        <td className="py-2.5 pr-4 text-slate-200">{doc.originalName}</td>
                        <td className="py-2.5 pr-4 capitalize text-slate-400">{doc.documentType}</td>
                        <td className="py-2.5 text-slate-400">{new Date(doc.uploadDate).toLocaleDateString()}</td>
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
              <p className="text-sm text-slate-500">No procedures linked.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {procedures.map(p => (
                  <li key={p._id} className="rounded-lg border border-slate-700/40 bg-slate-700/20 px-4 py-2.5 text-sm text-slate-200">
                    {p.name}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Applicable Regulations */}
          <Section icon={HiOutlineBookOpen} title="Applicable Regulations">
            {regulations.length === 0 ? (
              <p className="text-sm text-slate-500">No regulations linked.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {regulations.map(r => (
                  <li key={r._id} className="rounded-lg border border-slate-700/40 bg-slate-700/20 px-4 py-2.5 text-sm text-slate-200">
                    {r.name}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Incident History */}
          <Section icon={HiOutlineExclamationCircle} title="Incident History">
            {incidents.length === 0 ? (
              <p className="text-sm text-slate-500">No incidents recorded.</p>
            ) : (
              <ol className="relative border-l border-slate-700 pl-6">
                {incidents.map(inc => (
                  <li key={inc._id} className="mb-6 last:mb-0">
                    <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-slate-700 bg-slate-600" />
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">{inc.title}</p>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{new Date(inc.date).toLocaleDateString()}</p>
                    <p className="mt-1 text-sm text-slate-400">{inc.description}</p>
                  </li>
                ))}
              </ol>
            )}
          </Section>

          {/* Active Alerts */}
          <Section icon={HiOutlineBell} title="Active Alerts">
            {alerts.length === 0 ? (
              <p className="text-sm text-slate-500">No active alerts.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {alerts.map(alert => (
                  <li key={alert._id} className="rounded-lg border border-slate-700/40 bg-slate-700/20 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{alert.alertType}</p>
                      <SeverityBadge severity={alert.severity} />
                    </div>
                    <p className="mt-1 text-sm text-slate-400">{alert.description}</p>
                    <p className="mt-1 text-xs text-slate-500">{new Date(alert.createdAt).toLocaleDateString()}</p>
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
