import { useEffect, useMemo, useState } from 'react';
import {
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineLightBulb,
  HiOutlineShieldCheck,
  HiOutlineSparkles
} from 'react-icons/hi2';

const demoSteps = [
  'Extracting equipment entities',
  'Understanding maintenance history',
  'Finding incident patterns',
  'Building knowledge relationships',
  'Checking compliance requirements'
];

const demoDiscovery = {
  equipment: 'HEMM Dragline DL-204',
  riskLevel: 'HIGH',
  confidence: '92%',
  reasons: [
    'Boom hoist wire rope surface micro-fracture detected',
    'Mandatory 500-hour DGMS rope inspection overdue',
    'Similar rope elongation pattern identified in historical shift logs',
    'CMR 2017 Reg 181 safety protocol deviation detected'
  ]
};

function StepProgress({ activeStep }) {
  return (
    <div className="space-y-3">
      {demoSteps.map((step, index) => {
        const done = index < activeStep;
        const current = index === activeStep;
        return (
          <div key={step} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition ${done ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : current ? 'border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300' : 'border-zinc-300 bg-zinc-50 text-zinc-700'}`}>
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${done ? 'bg-emerald-200 text-emerald-700' : current ? 'bg-emerald-200 text-emerald-800 font-bold' : 'bg-zinc-200 text-zinc-600'}`}>
              {done ? <HiOutlineCheckCircle className="text-lg" /> : index + 1}
            </div>
            <span className="text-sm">{step}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function AIInvestigationPanel({ isOpen, onClose }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev < 4 ? prev + 1 : 4));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  const currentStepTitle = useMemo(() => {
    switch (activeStep) {
      case 0:
      case 1:
      case 2:
      case 3:
      case 4:
      default:
        return ['Document Analysis', 'AI Discovery', 'AI Recommendation', 'Evidence'][Math.min(activeStep, 3)];
    }
  }, [activeStep]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/20 px-4 py-6">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-auto rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-lg sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
              <HiOutlineSparkles className="text-base" />
              AI Investigation Mode
              <span className="rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] uppercase tracking-[0.24em] text-emerald-700">
                Demo Data
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-zinc-900 sm:text-3xl">Industrial investigation in progress</h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
              GeoMineIQ is investigating geological logs, borehole stratigraphy, maintenance records, statutory compliance, and operational risk patterns across the connected knowledge base.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-zinc-300 bg-zinc-100 px-3 py-2 text-sm text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900">
            Close
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-600">Investigation Flow</p>
            <div className="mt-5">
              <StepProgress activeStep={activeStep} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-600">Step</p>
                  <h3 className="mt-1 text-xl font-semibold text-zinc-900">{currentStepTitle}</h3>
                </div>
                <div className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-sm text-emerald-800">
                  Live AI analysis
                </div>
              </div>

              {activeStep <= 0 && (
                <div className="mt-6 rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-3 text-emerald-600">
                    <HiOutlineDocumentText className="text-lg" />
                    <span className="text-sm font-medium">Analyzing Industrial Documents...</span>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-zinc-700">
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Extracting equipment entities</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Understanding maintenance history</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Finding incident patterns</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Building knowledge relationships</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Checking compliance requirements</div>
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div className="mt-6 rounded-[1.25rem] border border-rose-300 bg-rose-50 p-5">
                  <div className="flex items-center gap-2">
                    <HiOutlineExclamationTriangle className="text-lg text-rose-600" />
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-700">AI Discovery Report</p>
                  </div>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Equipment</p>
                      <p className="mt-1 text-2xl font-semibold text-zinc-900">{demoDiscovery.equipment}</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Risk Level</p>
                        <p className="mt-2 text-lg font-semibold text-rose-600">{demoDiscovery.riskLevel}</p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Confidence</p>
                        <p className="mt-2 text-lg font-semibold text-zinc-900">{demoDiscovery.confidence}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Detected Reasons</p>
                      <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                        {demoDiscovery.reasons.map((reason) => <li key={reason} className="flex items-start gap-2"><span className="mt-1 text-rose-600">•</span><span>{reason}</span></li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="mt-6 rounded-[1.25rem] border border-emerald-300 bg-emerald-50 p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <HiOutlineLightBulb className="text-lg text-emerald-600" />
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">Recommended Action</p>
                  </div>
                  <div className="mt-4">
                    <p className="text-xl font-semibold text-zinc-900">Schedule preventive maintenance within 48 hours.</p>
                    <p className="mt-3 text-sm leading-7 text-zinc-600">
                      Based on equipment history, maintenance records and related incidents.
                    </p>
                  </div>
                </div>
              )}

              {activeStep >= 3 && (
                <div className="mt-6 rounded-[1.25rem] border border-zinc-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <HiOutlineShieldCheck className="text-lg text-emerald-700" />
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-600">Evidence Sources</p>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {['Maintenance_Report.pdf', 'Inspection_Log.pdf', 'Safety_Procedure.pdf'].map((file) => (
                      <div key={file} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700 shadow-sm">
                        {file}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
