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
    <section className="mb-8 overflow-hidden rounded-[1.75rem] border border-zinc-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.06)]">
      <div className="border-b border-zinc-200 px-6 py-5 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              <HiOutlineSparkles className="text-base" />
              AI Decision Explanation
            </div>
            <h2 className="mt-3 text-xl font-semibold text-zinc-950 sm:text-2xl">Explainable AI reasoning for operational risk</h2>
          </div>
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-zinc-700">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
            AI VERIFIED INSIGHT
            <span className="ml-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] text-zinc-600">
              {dataMode}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[0.92fr_1.08fr]">
        <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Prediction</p>
              <h3 className="mt-2 text-lg font-semibold text-zinc-900">Decision Summary</h3>
            </div>
            <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
              {prediction.risk || 'HIGH'}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Equipment</p>
              <p className="mt-2 text-lg font-semibold text-zinc-900">{prediction.equipment || 'Pump-04'}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Risk</p>
              <p className="mt-2 text-lg font-semibold text-red-600">{prediction.risk || 'HIGH'}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Confidence</p>
              <p className="mt-2 text-lg font-semibold text-emerald-700">{prediction.confidence || '92%'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Reasoning Chain</p>
          <h3 className="mt-2 text-lg font-semibold text-zinc-900">Why AI identified this risk</h3>
          <div className="mt-5 space-y-3">
            {safeReasons.map((reason, index) => {
              const ReasonIcon = iconMap[reason.type] || HiOutlineCheckCircle;
              return (
                <div key={`${reason.title}-${index}`} className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full border border-emerald-200 bg-emerald-50 p-2 text-emerald-700">
                      <ReasonIcon className="text-lg" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{reason.title}</p>
                      <p className="mt-1 text-sm leading-6 text-zinc-600">{reason.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-t border-zinc-200 px-5 py-6 sm:px-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Evidence Sources</p>
          <h3 className="mt-2 text-lg font-semibold text-zinc-900">Evidence documents</h3>
          <div className="mt-5 flex flex-wrap gap-3">
            {safeSources.map((source) => (
              <button
                key={source}
                type="button"
                className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700"
              >
                <span className="mr-2 text-emerald-600">↗</span>
                {source}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">AI Recommendation</p>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Recommended Action</p>
              <p className="mt-2 text-lg font-semibold text-zinc-900">{recommendation.action || 'Schedule preventive inspection.'}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Priority</p>
                <p className="mt-2 text-lg font-semibold text-red-600">{recommendation.priority || 'HIGH'}</p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Expected Outcome</p>
                <p className="mt-2 text-sm font-semibold text-emerald-700">{recommendation.expectedOutcome || 'Reduce probability of unexpected failure.'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-200 px-5 py-6 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">Knowledge Graph Connection</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[1.25rem] border border-zinc-200 bg-zinc-50 px-4 py-4">
          {graphNodes.map((node, index) => (
            <div key={`${node}-${index}`} className="flex items-center gap-2">
              <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700">
                {node}
              </span>
              {index < graphNodes.length - 1 && <HiOutlineArrowDown className="text-zinc-400" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
