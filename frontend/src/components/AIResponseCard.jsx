import { useState } from 'react';
import {
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlineShieldCheck,
  HiOutlineExclamationCircle,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineClock
} from 'react-icons/hi2';

export default function AIResponseCard({
  answer,
  sources = [],
  traceability = [],
  extractedFacts = [],
  confidence = '94%',
  grounded = true,
  dataMode = 'Live Retrieval'
}) {
  const [expandedTrace, setExpandedTrace] = useState(false);

  return (
    <div className="rounded-[1.6rem] border border-zinc-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.06)]">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-500/20">
              Module 3 • Grounded Response
            </span>
            <span className="text-xs text-zinc-500">Ministry of Coal Intelligence</span>
          </div>
          <h2 className="mt-1 text-lg font-semibold text-zinc-900">Grounded Inquiry Response</h2>
        </div>

        <div className="flex items-center gap-2">
          {grounded && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <HiOutlineShieldCheck className="text-sm text-emerald-600" />
              100% Grounded
            </span>
          )}
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-600">
            Confidence: <strong className="text-emerald-700">{confidence}</strong>
          </span>
        </div>
      </div>

      {/* Grounded Answer Text */}
      <div className="mt-5 rounded-[1.25rem] border border-zinc-200 bg-zinc-50/70 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Verified Answer</p>
        <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-800 font-normal">
          {answer}
        </div>
      </div>

      {/* Discrete Extracted Facts (if available) */}
      {extractedFacts && extractedFacts.length > 0 && (
        <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 mb-2">
            Grounded Atomic Facts & Assertions
          </p>
          <div className="space-y-1.5">
            {extractedFacts.slice(0, 4).map((f, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-zinc-700">
                <span className="text-emerald-600 mt-0.5 font-bold">✓</span>
                <span>
                  <strong>{f.fact}</strong>
                  <span className="text-zinc-400 ml-2 font-mono">
                    [{f.sourceDocumentName || 'Doc'}, Page {f.pageNumber}]
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Immutable Traceability & Source Citation Layer (Hard Requirement) */}
      <div className="mt-5 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HiOutlineDocumentText className="text-lg text-emerald-600" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-700">
              Source Traceability & Verification Layer
            </p>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
              {traceability.length || sources.length} Citations
            </span>
          </div>

          {traceability.length > 0 && (
            <button
              onClick={() => setExpandedTrace(!expandedTrace)}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              {expandedTrace ? 'Hide Excerpts' : 'View Excerpts & Hashes'}
              {expandedTrace ? <HiOutlineChevronUp /> : <HiOutlineChevronDown />}
            </button>
          )}
        </div>

        {/* Traceability Items */}
        <div className="mt-3 space-y-2.5">
          {traceability.length > 0 ? (
            traceability.map((t, index) => (
              <div
                key={index}
                className="rounded-xl border border-zinc-200 bg-white p-3 shadow-xs transition hover:border-zinc-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-900">
                      {t.sourceDocumentName}
                    </span>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                      Page {t.pageNumber}
                    </span>
                    {t.section && (
                      <span className="text-[11px] text-zinc-500">
                        • {t.section}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {t.relevanceScore && (
                      <span className="text-[11px] text-zinc-500">
                        Score: <strong>{(t.relevanceScore * 100).toFixed(0)}%</strong>
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        t.verified !== false
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      <HiOutlineCheckCircle className="text-xs" />
                      {t.verified !== false ? 'VERIFIED' : 'UNVERIFIED'}
                    </span>
                  </div>
                </div>

                {/* Excerpt Snippet (visible when expanded) */}
                {expandedTrace && t.excerpt && (
                  <div className="mt-2.5 rounded-lg border border-zinc-100 bg-zinc-50 p-2.5 text-xs text-zinc-600 italic">
                    "{t.excerpt}"
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-zinc-400 font-mono not-italic">
                      <HiOutlineClock className="text-xs" />
                      Extracted: {new Date(t.extractionTimestamp || Date.now()).toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            // Fallback for simple sources array
            <div className="flex flex-wrap gap-2">
              {sources.map((src, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-700"
                >
                  <span className="text-emerald-600 font-bold">✓</span>
                  {typeof src === 'string' ? src : src.sourceDocumentName || src.name}
                  <span className="rounded-full bg-emerald-50 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-700">VERIFIED</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
