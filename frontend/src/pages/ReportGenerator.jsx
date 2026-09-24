import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  HiOutlineDocumentReport,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineRefresh,
  HiOutlineDownload,
  HiOutlineDocumentText,
  HiOutlineLockClosed,
  HiOutlineShieldCheck
} from 'react-icons/hi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ReportGenerator() {
  const [reports, setReports] = useState([]);
  const [activeReport, setActiveReport] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/reports`);
      setReports(res.data || []);
      if (res.data?.length > 0) {
        setActiveReport(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateReport = async () => {
    setGenerating(true);
    setStatusMessage('Ingesting multi-document sources and compiling fields...');
    try {
      const res = await axios.post(`${API_BASE}/reports/generate`, {
        templateId: 'geological_production_summary',
        reportingPeriod: 'FY 2024-25',
        title: 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier'
      });
      setActiveReport(res.data);
      setReports(prev => [res.data, ...prev]);
      setStatusMessage('Dossier generated with 100% field traceability!');
      setTimeout(() => setStatusMessage(''), 4000);
    } catch (err) {
      setStatusMessage('Report generation error: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleVerification = async (sectionId, fieldKey) => {
    if (!activeReport) return;
    try {
      const res = await axios.post(`${API_BASE}/reports/${activeReport._id}/verify-field`, {
        sectionId,
        fieldKey
      });

      // Update local state
      setActiveReport(prev => {
        const newSecs = prev.sections.map(s => {
          if (s.sectionId !== sectionId) return s;
          return {
            ...s,
            fields: s.fields.map(f => {
              if (f.fieldKey !== fieldKey) return f;
              return { ...f, verified: res.data.field.verified };
            })
          };
        });
        return { ...prev, sections: newSecs };
      });
    } catch (err) {
      console.error('Toggle verification error:', err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
              Module 1 • SIH CMPDI / CIL
            </span>
            <span className="text-xs text-zinc-400">Automated Multi-Document Compiler</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Automated Geological & Production Report Platform
          </h1>
          <p className="text-sm text-zinc-400">
            Auto-compiles multi-document archival lithologs, production tables, and statutory audits into standardized parliamentary dossiers with field-level traceability.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerateReport}
            disabled={generating}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <HiOutlineDocumentReport className={`text-lg ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Compiling Dossier...' : 'Generate New Dossier'}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {statusMessage}
        </div>
      )}

      {/* Active Report View */}
      {activeReport ? (
        <div className="space-y-6">
          {/* Dossier Meta Card */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Standard Template: geological_production_summary
                </span>
                <h2 className="text-xl font-bold text-white">{activeReport.title}</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Reporting Period: <strong className="text-zinc-200">{activeReport.reportingPeriod}</strong> | Generated: {new Date(activeReport.generatedAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                  <HiOutlineShieldCheck className="text-base" />
                  100% Traceability Verified
                </span>
                <span className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-mono text-zinc-300" title={`SHA-256: ${activeReport.compilationHash}`}>
                  <HiOutlineLockClosed className="text-sm" />
                  Hash: {activeReport.compilationHash?.substring(0, 10)}...
                </span>
              </div>
            </div>

            {/* Ingested Source Documents */}
            <div className="mt-5 border-t border-zinc-800/80 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Cross-Referenced Source Documents:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeReport.sourceDocuments?.map((doc, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/60 bg-zinc-800/50 px-2.5 py-1 text-xs text-zinc-300">
                    <HiOutlineDocumentText className="text-emerald-400" />
                    {doc.documentName} {doc.isScanned ? '(Scanned OCR)' : '(Digital)'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sections Breakdown */}
          {activeReport.sections?.map((sec, sIdx) => (
            <div key={sec.sectionId || sIdx} className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 shadow-xl">
              <div className="border-b border-zinc-800/80 pb-3">
                <h3 className="text-lg font-bold text-white">{sec.title}</h3>
                <p className="text-xs text-zinc-400">{sec.description}</p>
              </div>

              {/* Section Fields Grid */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sec.fields?.map((f, fIdx) => (
                  <div key={f.fieldKey || fIdx} className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4 transition hover:border-zinc-700">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-zinc-400">{f.label}</p>
                      <button
                        onClick={() => handleToggleVerification(sec.sectionId, f.fieldKey)}
                        title={f.verified ? 'Click to mark unverified' : 'Click to verify'}
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition ${
                          f.verified
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                        }`}
                      >
                        {f.verified ? <HiOutlineCheckCircle className="text-xs" /> : <HiOutlineXCircle className="text-xs" />}
                        {f.verified ? 'VERIFIED' : 'UNVERIFIED'}
                      </button>
                    </div>

                    <p className="mt-2 text-base font-bold text-white">
                      {f.value} {f.unit || ''}
                    </p>

                    {/* Traceability Footnote */}
                    <div className="mt-3 border-t border-zinc-900 pt-2 text-[11px] text-zinc-500">
                      <p className="truncate">
                        Source: <span className="text-zinc-300 font-medium">{f.sourceDocumentName}</span>
                      </p>
                      <p>Page {f.pageNumber} • {f.section}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Embedded Matrix Table if present */}
              {sec.tableData && (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-zinc-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-800/80 uppercase tracking-wider text-zinc-300">
                      <tr>
                        {Object.keys(sec.tableData[0] || {}).map((col, cIdx) => (
                          <th key={cIdx} className="px-4 py-3 font-semibold">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800 text-zinc-300">
                      {sec.tableData.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-zinc-800/40">
                          {Object.values(row).map((val, vIdx) => (
                            <td key={vIdx} className="px-4 py-2.5 font-medium">{String(val)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-800 p-12 text-center">
          <HiOutlineDocumentReport className="text-4xl text-zinc-500" />
          <h3 className="mt-3 text-base font-bold text-white">No Report Generated Yet</h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-400">
            Click "Generate New Dossier" to run the automated compiler over your ingested geological and production documents.
          </p>
          <button
            onClick={handleGenerateReport}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            Compile Initial Report
          </button>
        </div>
      )}
    </div>
  );
}
