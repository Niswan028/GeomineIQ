import {
  HiOutlineArrowDown,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineShieldCheck,
  HiOutlineSparkles
} from 'react-icons/hi2';

const iconMap = {
  check: HiOutlineCheckCircle,
  alert: HiOutlineExclamationTriangle,
  shield: HiOutlineShieldCheck,
  document: HiOutlineDocumentText
};

const defaultReasons = [
  {
    type: 'check',
    title: 'Failure history detected',
    explanation: 'Three prior failures were found within the same operating window.'
  },
  {
    type: 'alert',
    title: 'Maintenance interval exceeded',
    explanation: 'The maintenance cadence is now outside the recommended inspection window.'
  },
  {
    type: 'shield',
    title: 'Pattern similarity identified',
    explanation: 'The incident profile mirrors a prior event linked to the same equipment family.'
  },
  {
    type: 'document',
    title: 'Inspection remarks show deviation',
    explanation: 'The latest inspection notes contain abnormal readings and operator warnings.'
  }
];

export default function AIReasoningPanel({
  prediction = { equipment: 'Pump-04', risk: 'HIGH', confidence: '92%' },
  reasons = defaultReasons,
  evidenceSources = ['Maintenance_Report.pdf', 'Inspection_Record.pdf', 'Incident_History.pdf'],
  recommendation = {
    action: 'Schedule preventive inspection.',
    priority: 'HIGH',
    expectedOutcome: 'Reduce probability of unexpected failure.'
  },
  graphNodes = ['Equipment', 'Maintenance History', 'Incident Records', 'Compliance Rules'],
  dataMode = 'Demo data'
}) {
  const safeReasons = Array.isArray(reasons) && reasons.length > 0 ? reasons : defaultReasons;
  const safeSources = Array.isArray(evidenceSources) && evidenceSources.length > 0 ? evidenceSources : ['Maintenance_Report.pdf'];

  return (
    <section className="mb-8 overflow-hidden rounded-[1.75rem] border border-slate-800/80 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 shadow-[0_24px_90px_rgba(0,0,0,0.35)]">
      <div className="border-b border-slate-800/80 px-6 py-5 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-300">
              <HiOutlineSparkles className="text-base" />
              AI Decision Explanation
            </div>
            <h2 className="mt-3 text-xl font-semibold text-white sm:text-2xl">Explainable AI reasoning for operational risk</h2>
          </div>
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            AI VERIFIED INSIGHT
            <span className="ml-1 rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-400">
              {dataMode}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[0.92fr_1.08fr]">
        <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Prediction</p>
              <h3 className="mt-2 text-lg font-semibold text-white">Decision Summary</h3>
            </div>
            <div className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-300">
              {prediction.risk || 'HIGH'}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Equipment</p>
              <p className="mt-2 text-lg font-semibold text-white">{prediction.equipment || 'Pump-04'}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Risk</p>
              <p className="mt-2 text-lg font-semibold text-red-400">{prediction.risk || 'HIGH'}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Confidence</p>
              <p className="mt-2 text-lg font-semibold text-emerald-300">{prediction.confidence || '92%'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Reasoning Chain</p>
          <h3 className="mt-2 text-lg font-semibold text-white">Why AI identified this risk</h3>
          <div className="mt-5 space-y-3">
            {safeReasons.map((reason, index) => {
              const ReasonIcon = iconMap[reason.type] || HiOutlineCheckCircle;
              return (
                <div key={`${reason.title}-${index}`} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full border border-slate-700 bg-slate-900 p-2 text-emerald-300">
                      <ReasonIcon className="text-lg" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{reason.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-400">{reason.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-t border-slate-800/80 px-5 py-6 sm:px-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Evidence Sources</p>
          <h3 className="mt-2 text-lg font-semibold text-white">Evidence documents</h3>
          <div className="mt-5 flex flex-wrap gap-3">
            {safeSources.map((source) => (
              <button
                key={source}
                type="button"
                className="rounded-full border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-500/40 hover:text-white"
              >
                <span className="mr-2 text-emerald-400">↗</span>
                {source}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">AI Recommendation</p>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Recommended Action</p>
              <p className="mt-2 text-lg font-semibold text-white">{recommendation.action || 'Schedule preventive inspection.'}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Priority</p>
                <p className="mt-2 text-lg font-semibold text-red-400">{recommendation.priority || 'HIGH'}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Expected Outcome</p>
                <p className="mt-2 text-sm font-semibold text-emerald-300">{recommendation.expectedOutcome || 'Reduce probability of unexpected failure.'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800/80 px-5 py-6 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Knowledge Graph Connection</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[1.25rem] border border-slate-800 bg-slate-900/70 px-4 py-4">
          {graphNodes.map((node, index) => (
            <div key={`${node}-${index}`} className="flex items-center gap-2">
              <span className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-sm font-medium text-slate-200">
                {node}
              </span>
              {index < graphNodes.length - 1 && <HiOutlineArrowDown className="text-slate-500" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
