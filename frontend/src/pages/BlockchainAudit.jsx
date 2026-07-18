import { useEffect, useState } from 'react';
import {
  HiOutlineLink,
  HiOutlineRefresh,
  HiOutlineSearch,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineExternalLink,
  HiOutlineShieldCheck
} from 'react-icons/hi';
import api from '../api/client';
import AuditTimeline from '../components/AuditTimeline';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

const STATUS_BADGE = {
  verified:  'bg-green-500/20 text-green-400 border border-green-500/30',
  embedded:  'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  extracted: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  uploaded:  'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  processed: 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
};

function trunc(str, n) {
  if (!str) return '';
  return str.length > n ? str.substring(0, n) + '…' : str;
}

function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[status] ?? STATUS_BADGE.uploaded}`}>
      {status}
    </span>
  );
}

export default function BlockchainAudit() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [verifyHash, setVerifyHash] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [tooltip, setTooltip] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/blockchain/logs');
      setDocs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  const handleVerify = async () => {
    if (!verifyHash.trim()) return;
    setVerifyLoading(true);
    setVerifyResult(null);
    try {
      const res = await api.get(`/blockchain/verify/${verifyHash.trim()}`);
      setVerifyResult(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setVerifyResult({ found: false });
      } else {
        setError(err.message);
      }
    } finally {
      setVerifyLoading(false);
    }
  };

  const safeDocs = Array.isArray(docs) ? docs : [];
  const verifiedCount = safeDocs.filter(d => d.blockchainTx).length;
  const contractDisplay = CONTRACT_ADDRESS
    ? CONTRACT_ADDRESS.substring(0, 10) + '…'
    : 'Pending Deployment';

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Immutable AI Audit Trail</h1>
        <p className="mt-2 text-slate-400">
          Every critical AI-generated insight can be verified through tamper-resistant audit records.
        </p>
        <div className="mt-4 inline-flex rounded-full bg-blue-500/10 px-4 py-2">
          <span className="text-sm text-blue-400">● Blockchain Verification Active</span>
        </div>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Blockchain Audit Trail</h1>
        <p className="mt-2 text-slate-400">Every document verified on Polygon Amoy testnet</p>
      </div>

      {/* Stats Row */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5">
          <p className="text-sm text-slate-400">Total Documents Verified</p>
          <p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : verifiedCount}</p>
        </div>
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5">
          <p className="text-sm text-slate-400">Blockchain Network</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
            <p className="text-lg font-bold text-white">Polygon Amoy</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5">
          <p className="text-sm text-slate-400">Smart Contract</p>
          <p className={`mt-2 font-mono text-lg font-bold ${CONTRACT_ADDRESS ? 'text-green-400' : 'text-orange-400'}`}>
            {contractDisplay}
          </p>
        </div>
      </div>

      {/* Manual Verify */}
      <div className="mb-8 rounded-xl border border-slate-700/60 bg-slate-800/40 p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
          <HiOutlineShieldCheck className="text-green-400" /> Verify Document Hash
        </h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={verifyHash}
            onChange={e => { setVerifyHash(e.target.value); setVerifyResult(null); }}
            onKeyDown={e => e.key === 'Enter' && handleVerify()}
            placeholder="Paste SHA-256 hash here…"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 font-mono text-sm text-white placeholder-slate-500 outline-none focus:border-green-500/60 focus:ring-1 focus:ring-green-500/30"
          />
          <button
            onClick={handleVerify}
            disabled={verifyLoading || !verifyHash.trim()}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50"
          >
            <HiOutlineSearch /> {verifyLoading ? 'Checking…' : 'Verify'}
          </button>
        </div>

        {verifyResult && (
          <div className={`mt-4 rounded-lg border p-4 ${
            verifyResult.found
              ? 'border-green-500/30 bg-green-500/10'
              : 'border-red-500/30 bg-red-500/10'
          }`}>
            {verifyResult.found ? (
              <div className="flex items-start gap-3">
                <HiOutlineCheckCircle className="mt-0.5 shrink-0 text-xl text-green-400" />
                <div>
                  <p className="font-semibold text-green-300">Document found in registry</p>
                  <p className="mt-1 text-sm text-slate-300">{verifyResult.document.originalName}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Uploaded {new Date(verifyResult.document.uploadDate).toLocaleDateString()} · Status: {verifyResult.document.status}
                  </p>
                  {verifyResult.document.blockchainTx && (
                    <a
                      href={`https://amoy.polygonscan.com/tx/${verifyResult.document.blockchainTx}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs text-green-400 hover:underline"
                    >
                      View on PolygonScan <HiOutlineExternalLink />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <HiOutlineXCircle className="shrink-0 text-xl text-red-400" />
                <p className="font-semibold text-red-300">Hash not found in registry</p>
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      <AuditTimeline />

      {/* Documents Table */}
      <div className="mt-8 rounded-xl border border-slate-700/60 bg-slate-800/40 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-700/60 px-5 py-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
            <HiOutlineLink className="text-green-400" /> Document Registry ({safeDocs.length})
          </h2>
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-700/40 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-green-500/40 hover:text-green-400 disabled:opacity-50"
          >
            <HiOutlineRefresh className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Loading documents…
          </div>
        ) : safeDocs.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <HiOutlineLink className="mb-3 text-5xl text-slate-600" />
            <p className="font-semibold text-slate-300">No documents uploaded yet</p>
            <p className="mt-1 text-sm text-slate-500">Upload documents to see their blockchain audit trail.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/60 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Filename</th>
                  <th className="px-5 py-3">SHA-256 Hash</th>
                  <th className="px-5 py-3">Blockchain TX</th>
                  <th className="px-5 py-3">Upload Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Verify</th>
                </tr>
              </thead>
              <tbody>
                {safeDocs.map(doc => (
                  <tr key={doc._id} className="border-b border-slate-700/40 transition hover:bg-slate-700/20">
                    <td className="px-5 py-3 font-medium text-slate-200">{trunc(doc.originalName, 30)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-400">{trunc(doc.hash, 16)}</td>
                    <td className="px-5 py-3 font-mono text-xs">
                      {doc.blockchainTx
                        ? <span className="text-green-400">{trunc(doc.blockchainTx, 16)}</span>
                        : <span className="text-orange-400">Pending</span>
                      }
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {new Date(doc.uploadDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={doc.status} />
                    </td>
                    <td className="px-5 py-3">
                      {doc.blockchainTx ? (
                        <a
                          href={`https://amoy.polygonscan.com/tx/${doc.blockchainTx}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-xs font-semibold text-green-400 hover:underline"
                        >
                          View TX <HiOutlineExternalLink />
                        </a>
                      ) : (
                        <div className="relative inline-block">
                          <button
                            onMouseEnter={() => setTooltip(doc._id)}
                            onMouseLeave={() => setTooltip(null)}
                            className="text-xs text-slate-500 hover:text-slate-300"
                          >
                            Not on chain
                          </button>
                          {tooltip === doc._id && (
                            <div className="absolute bottom-full left-0 mb-1 w-40 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300 shadow-lg">
                              Not yet registered on blockchain
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
