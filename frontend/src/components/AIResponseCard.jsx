import { HiOutlineArrowDown, HiOutlineCheckCircle, HiOutlineDocumentText, HiOutlineExclamationCircle, HiOutlineShieldCheck } from 'react-icons/hi2';

const defaultSources = ['Maintenance Manual.pdf', 'Inspection Report.pdf', 'Safety Procedure.pdf'];
const defaultGraphNodes = ['Equipment', 'Documents', 'Historical Incidents', 'Compliance Rules'];

function normalizeSource(source) {
  if (typeof source === 'string') return source;
  if (source?.documentName) return source.documentName;
  if (source?.name) return source.name;
  if (source?.filename) return source.filename;
  return 'Evidence source';
}

export default function AIResponseCard({
  answer,
  sources = [],
  confidence = '92%',
  evidence = 'Maintenance_Report.pdf',
  recommendedAction = 'Schedule inspection within 48 hours.',
  graphNodes = defaultGraphNodes,
  dataMode = 'Demo values'
}) {
  const safeSources = Array.isArray(sources) && sources.length > 0 ? sources : defaultSources;
  const normalizedSources = safeSources.map(normalizeSource);

  return (
    <div className="rounded-[1.6rem] border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.3)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">AI Analysis</p>
          <h2 className="mt-2 text-xl font-semibold text-white">Operational intelligence summary</h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-300">
          <HiOutlineCheckCircle className="text-base" />
          Verified Intelligence
        </div>
      </div>

      <div className="mt-6 rounded-[1.25rem] border border-slate-800 bg-slate-950/60 p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Answer</p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-200">{answer}</p>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <HiOutlineDocumentText className="text-lg text-blue-400" />
            <span className="text-xs uppercase tracking-[0.24em]">Evidence Used</span>
          </div>
          <p className="mt-3 text-sm text-slate-200">{evidence || 'Maintenance_Report.pdf'}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <HiOutlineExclamationCircle className="text-lg text-amber-400" />
            <span className="text-xs uppercase tracking-[0.24em]">Confidence</span>
          </div>
          <p className="mt-3 text-sm font-semibold text-emerald-300">{confidence || '92%'}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <HiOutlineShieldCheck className="text-lg text-purple-400" />
            <span className="text-xs uppercase tracking-[0.24em]">Recommended Action</span>
          </div>
          <p className="mt-3 text-sm text-slate-200">{recommendedAction || 'Schedule inspection within 48 hours.'}</p>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Sources</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {normalizedSources.map((source, index) => (
            <button
              key={`${source}-${index}`}
              type="button"
              className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-300 transition hover:border-emerald-500/40 hover:text-white"
            >
              <span className="mr-2 text-emerald-400">✓</span>
              {source}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[1.25rem] border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">AI Connected</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {graphNodes.map((node, index) => (
            <div key={`${node}-${index}`} className="flex items-center gap-2">
              <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-sm text-slate-200">
                {node}
              </span>
              {index < graphNodes.length - 1 && <HiOutlineArrowDown className="text-slate-500" />}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs uppercase tracking-[0.24em] text-slate-600">{dataMode}</p>
      </div>
    </div>
  );
}
