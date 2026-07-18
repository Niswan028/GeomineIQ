import { useState, useRef } from 'react';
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
  critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
  high:     'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  medium:   'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  low:      'bg-green-500/20 text-green-400 border border-green-500/30'
};

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];

function SeverityBadge({ severity }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[severity] ?? SEVERITY_BADGE.low}`}>
      {severity}
    </span>
  );
}

function ScoreGauge({ score }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#1e293b" strokeWidth="12" />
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
          fill="white" fontSize="28" fontWeight="bold">{score}</text>
        <text x="70" y="92" textAnchor="middle" fill="#94a3b8" fontSize="11">/ 100</text>
      </svg>
      <p className="text-sm font-semibold" style={{ color }}>
        {score >= 80 ? 'Compliant' : score >= 60 ? 'Needs Improvement' : 'Non-Compliant'}
      </p>
    </div>
  );
}

function downloadReport(result) {
  const gaps = Array.isArray(result?.gaps) ? result.gaps : [];
  const lines = [
    `PlantIQ Compliance Report`,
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

  const handleFile = (f) => {
    setFile(f);
    setResult(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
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
      setError(err.response?.data?.error ?? err.message);
    } finally {
      setLoading(false);
    }
  };

  const safeGaps = Array.isArray(result?.gaps) ? result.gaps : [];
  const gapCounts = result
    ? SEVERITY_ORDER.reduce((acc, s) => {
        acc[s] = safeGaps.filter(g => g.severity === s).length;
        return acc;
      }, {})
    : null;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">AI Compliance Intelligence</h1>
        <p className="mt-2 text-slate-400">
          Automatically identify regulatory gaps and recommend corrective actions.
        </p>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Document Intelligence</p>
            <p className="mt-2 text-slate-300">Regulation Mapping → Gap Detection → Corrective Action</p>
          </div>
          <div className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-300">
            AI workflow active
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Compliance Checker</h1>
        <p className="mt-2 text-slate-400">Upload a procedure document to check it against regulatory standards.</p>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <ComplianceScore />
        <ComplianceGapCard />
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        className={`mb-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 transition ${
          dragging ? 'border-green-400 bg-green-500/10' : 'border-slate-700 bg-slate-800/40 hover:border-green-500/50 hover:bg-slate-800/60'
        }`}
      >
        <input ref={inputRef} type="file" className="hidden"
          accept=".pdf,.docx,.png,.jpg,.jpeg,.xlsx"
          onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
        <HiOutlineUpload className="mb-3 text-4xl text-slate-500" />
        {file ? (
          <div className="flex items-center gap-2 text-sm text-green-400">
            <HiOutlineDocumentText className="text-lg" />
            <span className="font-medium">{file.name}</span>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-slate-300">Drag & drop or click to upload</p>
            <p className="mt-1 text-xs text-slate-500">PDF, DOCX, XLSX, PNG, JPG — max 50 MB</p>
          </>
        )}
      </div>

      <button
        onClick={handleSubmit}
        disabled={!file || loading}
        className="mb-8 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-40"
      >
        {loading ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Analyzing compliance…
          </>
        ) : (
          <><HiOutlineCheckCircle className="text-lg" /> Analyze Compliance</>
        )}
      </button>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="flex flex-col gap-6">
          {/* Score + Summary */}
          <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-6 shadow-lg">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              <ScoreGauge score={result.complianceScore} />
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Summary</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{result.summary}</p>

                {/* Severity counts */}
                <div className="mt-4 flex flex-wrap gap-3">
                  {SEVERITY_ORDER.map(s => (
                    <div key={s} className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${SEVERITY_BADGE[s]}`}>
                      <span className="capitalize">{s}</span>
                      <span className="rounded-full bg-white/10 px-1.5">{gapCounts[s]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Gaps */}
          <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
                <HiOutlineExclamationCircle className="text-green-400" />
                Compliance Gaps ({safeGaps.length})
              </h2>
              <button
                onClick={() => downloadReport(result)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-700/40 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-green-500/40 hover:text-green-400"
              >
                <HiOutlineDownload /> Download Report
              </button>
            </div>

            {safeGaps.length === 0 ? (
              <p className="text-sm text-slate-500">No compliance gaps found.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {safeGaps.map((gap, i) => (
                  <li key={i} className="rounded-lg border border-slate-700/40 bg-slate-700/20 p-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={gap.severity} />
                      <span className="text-xs text-slate-500">{gap.regulation}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-200">{gap.description}</p>
                    <p className="mt-1.5 text-xs text-slate-400">
                      <span className="font-semibold text-green-400">Fix: </span>{gap.suggestion}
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
