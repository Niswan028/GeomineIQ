import { useMemo, useState } from 'react';
import { HiOutlineCheckCircle, HiOutlineDocumentText, HiOutlineLightBulb, HiOutlineShieldCheck, HiOutlineSparkles } from 'react-icons/hi2';

const steps = [
  'Reading DGMS & operational documents',
  'Extracting HEMM equipment entities',
  'Correlating historical failure records',
  'Checking CMR 2017 compliance context',
  'Building the mining knowledge graph'
];

const scenario = {
  equipment: 'HEMM Dragline DL-204 (Marion 96/24)',
  risk: 'HIGH',
  confidence: '92%',
  reasons: [
    'Boom hoist wire rope surface micro-fracture detected in shift log',
    'Statutory 500-hour DGMS rope inspection window exceeded',
    'Similar rope elongation pattern identified in prior Gevra incident',
    'CMR 2017 Reg 181 safety protocol deviation found in logs'
  ],
  recommendation: 'Perform ultrasonic non-destructive testing (NDT) on hoist wire rope and calibrate hydraulic tensioners before next bench cut.',
  evidence: ['DGMS_Circular_04_2021_HEMM.pdf', 'Gevra_Dragline_Shift_Maintenance_Log.pdf', 'Overburden_Bench3_Inspection.pdf']
};

export default function AIInvestigation({ isOpen = false, onClose }) {
  const [activeStep, setActiveStep] = useState(0);

  const currentTitle = useMemo(() => {
    if (activeStep <= 1) return 'Investigation Started';
    if (activeStep <= 3) return 'AI Discovery Report';
    return 'Recommendation & Audit';
  }, [activeStep]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-zinc-950/20 px-4 py-6">
      <div className="w-full max-w-5xl rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-[0_32px_120px_rgba(15,23,42,0.16)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
              <HiOutlineSparkles className="text-base" />
              AI Investigation Mode
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-zinc-950 sm:text-3xl">HEMM root cause investigation in progress</h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
              GeoMineIQ is tracing the CMPDI/CIL opencast mining scenario around Heavy Earth Moving Machinery (HEMM) Dragline DL-204 to surface the root cause and recommended statutory action.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700">
            Close
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Investigation Flow</p>
            <div className="mt-5 space-y-3">
              {steps.map((step, index) => {
                const status = index < activeStep ? 'done' : index === activeStep ? 'current' : 'pending';
                return (
                  <div key={step} className={`flex items-center gap-3 rounded-2xl border px-3 py-3 ${status === 'done' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : status === 'current' ? 'border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300' : 'border-zinc-200 bg-white text-zinc-600'}`}>
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full ${status === 'done' ? 'bg-emerald-100 text-emerald-700' : status === 'current' ? 'bg-emerald-200 text-emerald-800 font-bold' : 'bg-zinc-100 text-zinc-500'}`}>
                      {status === 'done' ? <HiOutlineCheckCircle className="text-lg" /> : index + 1}
                    </div>
                    <span className="text-sm">{step}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">{currentTitle}</p>
              <div className="mt-4 rounded-[1.25rem] border border-zinc-200 bg-white p-5">
                {activeStep <= 1 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-emerald-700">
                      <HiOutlineDocumentText className="text-lg" />
                      <span className="text-sm font-medium">Analyzing mine & HEMM fleet operational knowledge for the selected asset.</span>
                    </div>
                    {['Reading DGMS & operational documents', 'Extracting HEMM equipment entities', 'Correlating historical failure records'].map((item) => (
                      <div key={item} className="flex items-center gap-2 text-sm text-zinc-700">
                        <HiOutlineCheckCircle className="text-emerald-700" />
                        {item}
                      </div>
                    ))}
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Equipment</p>
                      <p className="mt-1 text-2xl font-semibold text-zinc-900">{scenario.equipment}</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Risk</p>
                        <p className="mt-2 text-lg font-semibold text-red-600">{scenario.risk}</p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Confidence</p>
                        <p className="mt-2 text-lg font-semibold text-zinc-900">{scenario.confidence}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Reasons</p>
                      <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                        {scenario.reasons.map((reason) => (
                          <li key={reason} className="flex items-start gap-2">
                            <span className="mt-1 text-red-600">•</span>
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {activeStep >= 3 && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <HiOutlineLightBulb className="text-lg" />
                        <p className="text-sm font-semibold uppercase tracking-[0.24em]">Recommendation</p>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-zinc-900">{scenario.recommendation}</p>
                    </div>
                    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                      <div className="flex items-center gap-2 text-sky-700">
                        <HiOutlineShieldCheck className="text-lg" />
                        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Evidence</p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {scenario.evidence.map((item) => (
                          <span key={item} className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm text-zinc-700">{item}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
