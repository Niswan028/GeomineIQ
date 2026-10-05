import { memo } from 'react';

const STEPS = [
  'Document Upload & Ingestion',
  'Dual-Mode OCR & Tabular Clean',
  'Mining Entity Normalization',
  '384-d Dense Vector Embedding',
  'SHA-256 Cryptographic Seal'
];

function ProcessingPipeline({ activeStep = 0 }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="mb-5 text-base font-bold text-slate-900">Autonomous Ingestion Pipeline</h2>

      <div className="space-y-4">
        {STEPS.map((step, index) => {
          const isDone = index <= activeStep;
          return (
            <div key={step} className="flex items-center gap-3.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                  isDone
                    ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {index + 1}
              </div>

              <div className="min-w-0 flex-1">
                <p className={`text-xs font-semibold ${isDone ? 'text-slate-900' : 'text-slate-500'}`}>{step}</p>
                {isDone && <p className="text-[10px] font-bold text-emerald-700">Grounded [✔]</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default memo(ProcessingPipeline);
