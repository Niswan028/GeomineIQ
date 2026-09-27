import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  HiOutlineLink,
  HiOutlineRefresh,
  HiOutlineSearch,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineExternalLink,
  HiOutlineShieldCheck,
  HiOutlineDocumentSearch,
  HiOutlineServer,
  HiOutlineCube
} from 'react-icons/hi';
import api from '../api/client';
import AuditTimeline from '../components/AuditTimeline';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

const STATUS_BADGE = {
  verified: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  failed: 'bg-rose-50 text-rose-700 border border-rose-200'
};

function trunc(str, n) {
  if (!str) return '';
  return str.length > n ? str.substring(0, n) + '…' : str;
}

const StatusBadge = React.memo(function StatusBadge({ status }) {
  const normalized = status === 'processed' || status === 'verified' || status === 'secured'
    ? 'verified'
    : status === 'pending' || status === 'uploaded' || status === 'embedded' || status === 'extracted'
      ? 'pending'
      : 'failed';

  const displayStatus = normalized === 'verified' ? 'Verified' : normalized === 'pending' ? 'Pending' : 'Failed';

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_BADGE[normalized] ?? STATUS_BADGE.pending}`}>
      {displayStatus}
    </span>
  );
});

const DocumentRow = React.memo(function DocumentRow({ doc }) {
  return (
    <tr className="border-b border-zinc-100 transition hover:bg-zinc-50">
      <td className="px-5 py-3 font-medium text-zinc-900">{trunc(doc.originalName, 28)}</td>
      <td className="px-5 py-3 font-mono text-[11px] text-zinc-700">{trunc(doc.hash, 24)}</td>
      <td className="px-5 py-3">
        <StatusBadge status={doc.status} />
      </td>
      <td className="px-5 py-3 text-zinc-700">
        {doc.uploadDate
          ? new Date(doc.uploadDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
          : '—'}
      </td>
    </tr>
  );
});

const MetricCard = React.memo(function MetricCard({ title, value, subtitle, icon }) {
  return (
    <article className="group h-[140px] rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">{title}</p>
          <p className="mt-3 text-2xl font-semibold text-zinc-900">{value}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 ring-1 ring-emerald-100">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-sm text-zinc-600">{subtitle}</p>
    </article>
  );
});

const TableSkeleton = React.memo(function TableSkeleton() {
  return (
    <div className="divide-y divide-zinc-100 animate-pulse">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center justify-between px-5 py-3.5">
          <div className="h-4 w-48 rounded bg-slate-100" />
          <div className="h-4 w-32 rounded bg-slate-100" />
          <div className="h-5 w-16 rounded-full bg-slate-100" />
          <div className="h-4 w-24 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
});

export default function BlockchainAudit() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [verifyHash, setVerifyHash] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleVerify = useCallback(async () => {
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
  }, [verifyHash]);

  const safeDocs = useMemo(() => (Array.isArray(docs) ? docs : []), [docs]);
  const verifiedCount = useMemo(() => safeDocs.filter((d) => d.blockchainTx).length, [safeDocs]);

  const metrics = useMemo(() => [
    {
      title: 'Verified Records',
      value: loading ? '—' : verifiedCount,
      subtitle: 'Documents secured',
      icon: <HiOutlineShieldCheck className="text-emerald-600" />
    },
    {
      title: 'Network',
      value: 'Polygon Amoy',
      subtitle: 'Blockchain verification layer',
      icon: <HiOutlineServer className="text-emerald-600" />
    },
    {
      title: 'Verification Engine',
      value: 'Active',
      subtitle: 'Document integrity verification enabled',
      icon: <HiOutlineCube className="text-emerald-600" />
    }
  ], [loading, verifiedCount]);

  return (
    <div className="mx-auto max-w-6xl px-1 pb-8">
      <section className="mb-8 rounded-3xl border border-zinc-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Integrity Layer Active
            </div>
            <h1 className="max-w-3xl text-[42px] font-semibold leading-none text-zinc-900">AI Trust & Audit Layer</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600">
              Secure verification of AI-generated decisions through tamper-resistant document records.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
            <span className="font-semibold text-zinc-900">AI Trust Infrastructure</span>
            <div className="mt-1 text-xs text-zinc-500">Secure decision tracking and document authenticity</div>
          </div>
        </div>
      </section>

      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.title}
            title={metric.title}
            value={metric.value}
            subtitle={metric.subtitle}
            icon={metric.icon}
          />
        ))}
      </section>

      <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <div className="mb-4 flex items-center gap-2">
          <HiOutlineDocumentSearch className="text-xl text-emerald-600" />
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">Document Authenticity Check</h2>
            <p className="text-sm text-zinc-600">Validate document integrity using cryptographic fingerprints.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            value={verifyHash}
            onChange={(e) => {
              setVerifyHash(e.target.value);
              setVerifyResult(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
            placeholder="Enter SHA-256 fingerprint"
            className="h-12 flex-1 rounded-xl border border-zinc-300 bg-white px-4 text-sm text-zinc-900 placeholder-zinc-500 outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
          />
          <button
            onClick={handleVerify}
            disabled={verifyLoading || !verifyHash.trim()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#00A86B] px-5 text-sm font-semibold text-white transition hover:bg-[#009761] disabled:opacity-50"
          >
            <HiOutlineSearch /> {verifyLoading ? 'Verifying…' : 'Verify Record'}
          </button>
        </div>

        {verifyResult && (
          <div className={`mt-4 rounded-xl border p-4 ${
            verifyResult.found
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-rose-200 bg-rose-50'
          }`}>
            {verifyResult.found ? (
              <div className="flex items-start gap-3">
                <HiOutlineCheckCircle className="mt-0.5 shrink-0 text-xl text-emerald-600" />
                <div>
                  <p className="font-semibold text-emerald-900">Document Verified</p>
                  <p className="mt-1 text-sm text-emerald-700">Integrity check passed successfully.</p>
                  <p className="mt-2 text-sm text-emerald-700">{verifyResult.document.originalName}</p>
                  <p className="mt-0.5 text-xs text-emerald-600">
                    Uploaded {new Date(verifyResult.document.uploadDate).toLocaleDateString()} · Status: {verifyResult.document.status}
                  </p>
                  {verifyResult.document.blockchainTx && (
                    <a
                      href={`https://amoy.polygonscan.com/tx/${verifyResult.document.blockchainTx}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      View transaction <HiOutlineExternalLink />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <HiOutlineXCircle className="mt-0.5 shrink-0 text-xl text-rose-600" />
                <div>
                  <p className="font-semibold text-rose-900">Verification record unavailable</p>
                  <p className="mt-1 text-sm text-rose-700">This document has not been registered in the integrity layer.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <AuditTimeline />

      <section className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <HiOutlineLink className="text-lg text-emerald-600" />
            <h2 className="text-lg font-semibold text-zinc-900">Verified Document Registry</h2>
          </div>
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50"
          >
            <HiOutlineRefresh className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : safeDocs.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <HiOutlineLink className="mb-3 text-5xl text-zinc-400" />
            <p className="font-semibold text-zinc-900">No documents uploaded yet</p>
            <p className="mt-1 text-sm text-zinc-600">Upload a document to generate an audit trail.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-left text-[11px] uppercase tracking-[0.24em] text-zinc-500">
                  <th className="px-5 py-3">Document</th>
                  <th className="px-5 py-3">Hash</th>
                  <th className="px-5 py-3">Integrity Status</th>
                  <th className="px-5 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {safeDocs.map((doc) => (
                  <DocumentRow key={doc._id || doc.hash} doc={doc} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
