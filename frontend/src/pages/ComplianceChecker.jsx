import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  HiOutlineUpload,
  HiOutlineDocumentText,
  HiOutlineDownload,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle
} from 'react-icons/hi';
import api from '../api/client';
import ComplianceScore from '../components/ComplianceScore';
import ComplianceGapCard from '../components/ComplianceGapCard';

const SEVERITY_BADGE = {
  critical: 'bg-rose-100 text-rose-800 border border-rose-300',
  high:     'bg-orange-100 text-orange-800 border border-orange-300',
  medium:   'bg-amber-100 text-amber-800 border border-amber-300',
  low:      'bg-emerald-100 text-emerald-800 border border-emerald-300'
};

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];

const SeverityBadge = React.memo(function SeverityBadge({ severity }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[severity] ?? SEVERITY_BADGE.low}`}>
      {severity}
    </span>
  );
});

const ScoreGauge = React.memo(function ScoreGauge({ score }) {
  const color = score >= 80 ? '#059669' : score >= 60 ? '#d97706' : '#dc2626';
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e5e7eb" strokeWidth="12" />
        <circle
          cx="70" cy="70" r={r}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        <text x="70" y="70" textAnchor="middle" dominantBaseline="central"
          fill="#111827" fontSize="28" fontWeight="bold">{score}</text>
        <text x="70" y="92" textAnchor="middle" fill="#6b7280" fontSize="11">/ 100</text>
      </svg>
      <p className="text-sm font-semibold" style={{ color }}>
        {score >= 80 ? 'Compliant' : score >= 60 ? 'Needs Improvement' : 'Non-Compliant'}
      </p>
    </div>
  );
});

function downloadReport(result) {
  const gaps = Array.isArray(result?.gaps) ? result.gaps : [];
  const lines = [
    `GeoMineIQ Statutory Mining Compliance Report`,
    `Document: ${result.documentName}`,
    `Score: ${result.complianceScore}/100`,
    `Summary: ${result.summary}`,
    '',
    `Gaps (${gaps.length} total):`,
    ...gaps.map((g, i) =>
      `\n[${i + 1}] Severity: ${g.severity.toUpperCase()}\n  Issue: ${g.description}\n  Regulation: ${g.regulation}\n  Fix: ${g.suggestion}`
    )
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `compliance-report-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ComplianceChecker() {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef();

  const handleFile = useCallback((f) => {
    setFile(f);
    setResult(null);
    setError(null);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const handleSubmit = useCallback(async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await api.post('/compliance/check', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
    } catch (err) {
      const apiMessage = err.response?.data?.message || err.response?.data?.error || err.message;
      setError(apiMessage);
    } finally {
      setLoading(false);
    }
  }, [file]);

  const safeGaps = useMemo(() => (Array.isArray(result?.gaps) ? result.gaps : []), [result]);

  const gapCounts = useMemo(() => {
    if (!result) return null;
    return SEVERITY_ORDER.reduce((acc, s) => {
      acc[s] = safeGaps.filter((g) => g.severity === s).length;
      return acc;
    }, {});
  }, [result, safeGaps]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">Compliance intelligence</h1>
        <p className="mt-2 text-zinc-600">
          Identify regulatory gaps and recommend corrective actions with AI-assisted review.
        </p>
      </div>

      <div className="mb-6 rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Document Intelligence</p>
            <p className="mt-2 text-zinc-700">Regulation Mapping → Gap Detection → Corrective Action</p>
          </div>
          <div className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
            AI workflow active
          </div>
        </div>
      </div>

      <div className="mb-8 rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">Compliance Checker</h1>
        <p className="mt-2 text-zinc-600">Upload a procedure document to check it against regulatory standards.</p>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <ComplianceScore />
        <ComplianceGapCard />
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        className={`mb-6 flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed px-6 py-12 transition ${
          dragging ? 'border-emerald-400 bg-emerald-50' : 'border-zinc-200 bg-zinc-50 hover:border-emerald-300 hover:bg-white'
        }`}
      >
        <input ref={inputRef} type="file" className="hidden"
          accept=".pdf,.docx,.png,.jpg,.jpeg,.xlsx"
          onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
        <HiOutlineUpload className="mb-3 text-4xl text-zinc-400" />
        {file ? (
          <div className="flex items-center gap-2 text-sm text-emerald-700">
            <HiOutlineDocumentText className="text-lg" />
            <span className="font-medium text-zinc-900">{file.name}</span>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-zinc-800">Drag & drop or click to upload</p>
            <p className="mt-1 text-xs text-zinc-500">PDF, DOCX, XLSX, PNG, JPG — max 50 MB</p>
          </>
        )}
      </div>

      <button
        onClick={handleSubmit}
        disabled={!file || loading}
        className="mb-8 flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400 bg-emerald-100 py-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:opacity-40"
      >
        {loading ? (
          <>
            <svg className="h-4 w-4 animate-spin text-emerald-800" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Analyzing compliance…
          </>
        ) : (
          <><HiOutlineCheckCircle className="text-lg text-emerald-800" /> Analyze Compliance</>
        )}
      </button>

      {error && (
        <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-36 w-full rounded-xl bg-slate-100" />
          <div className="h-44 w-full rounded-xl bg-slate-100" />
        </div>
      )}

      {!loading && result && (
        <div className="flex flex-col gap-6">
          {/* Score + Summary */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              <ScoreGauge score={result.complianceScore} />
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-600">Summary</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">{result.summary}</p>

                {/* Severity counts */}
                <div className="mt-4 flex flex-wrap gap-3">
                  {SEVERITY_ORDER.map((s) => (
                    <div key={s} className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${SEVERITY_BADGE[s]}`}>
                      <span className="capitalize">{s}</span>
                      <span className="rounded-full bg-emerald-50 px-1.5">{gapCounts ? gapCounts[s] : 0}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Gaps */}
          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-700">
                <HiOutlineExclamationCircle className="text-emerald-600" />
                Compliance Gaps ({safeGaps.length})
              </h2>
              <button
                onClick={() => downloadReport(result)}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700"
              >
                <HiOutlineDownload /> Download Report
              </button>
            </div>

            {safeGaps.length === 0 ? (
              <p className="text-sm text-zinc-600">No compliance gaps found.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {safeGaps.map((gap, i) => (
                  <li key={i} className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={gap.severity} />
                      <span className="text-xs text-zinc-600">{gap.regulation}</span>
                    </div>
                    <p className="text-sm font-medium text-zinc-900">{gap.description}</p>
                    <p className="mt-1.5 text-xs text-zinc-700">
                      <span className="font-semibold text-emerald-700">Fix: </span>{gap.suggestion}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
