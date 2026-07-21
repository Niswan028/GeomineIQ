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
  equipment: 'Pump-04',
  riskLevel: 'HIGH',
  confidence: '92%',
  reasons: [
    'Previous failure pattern detected',
    'Maintenance overdue',
    'Similar incident found in historical records',
    'Compliance procedure gap detected'
  ]
};

function StepProgress({ activeStep }) {
  return (
    <div className="space-y-3">
      {demoSteps.map((step, index) => {
        const done = index < activeStep;
        const current = index === activeStep;
        return (
          <div key={step} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition ${done ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300' : current ? 'border-slate-700 bg-slate-900/70 text-slate-200' : 'border-slate-800 bg-slate-950/70 text-slate-400'}`}>
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${done ? 'bg-emerald-500/20 text-emerald-400' : current ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-500'}`}>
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
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/85 px-4 py-6 backdrop-blur">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-auto rounded-[2rem] border border-slate-800 bg-slate-950/95 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-300">
              <HiOutlineSparkles className="text-base" />
              AI Investigation Mode
              <span className="rounded-full border border-emerald-400/20 bg-slate-950/60 px-2 py-0.5 text-[11px] uppercase tracking-[0.24em] text-emerald-200">
                Demo Data
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">Industrial investigation in progress</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              PlantIQ is investigating equipment history, failures, maintenance records, compliance requirements, and hidden risk patterns across the connected knowledge base.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white">
            Close
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Investigation Flow</p>
            <div className="mt-5">
              <StepProgress activeStep={activeStep} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Step</p>
                  <h3 className="mt-1 text-xl font-semibold text-white">{currentStepTitle}</h3>
                </div>
                <div className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-sm text-blue-300">
                  Live AI analysis
                </div>
              </div>

              {activeStep <= 0 && (
                <div className="mt-6 rounded-[1.25rem] border border-slate-800 bg-slate-950/60 p-5">
                  <div className="flex items-center gap-3 text-emerald-400">
                    <HiOutlineDocumentText className="text-lg" />
                    <span className="text-sm font-medium">Analyzing Industrial Documents...</span>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-slate-300">
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-400" /> Extracting equipment entities</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-400" /> Understanding maintenance history</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-400" /> Finding incident patterns</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-400" /> Building knowledge relationships</div>
                    <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-400" /> Checking compliance requirements</div>
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div className="mt-6 rounded-[1.25rem] border border-red-500/20 bg-red-500/10 p-5">
                  <div className="flex items-center gap-2">
                    <HiOutlineExclamationTriangle className="text-lg text-red-400" />
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-400">AI Discovery Report</p>
                  </div>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Equipment</p>
                      <p className="mt-1 text-2xl font-semibold text-white">{demoDiscovery.equipment}</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Risk Level</p>
                        <p className="mt-2 text-lg font-semibold text-red-400">{demoDiscovery.riskLevel}</p>
                      </div>
                      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Confidence</p>
                        <p className="mt-2 text-lg font-semibold text-white">{demoDiscovery.confidence}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Detected Reasons</p>
                      <ul className="mt-3 space-y-2 text-sm text-slate-300">
                        {demoDiscovery.reasons.map((reason) => <li key={reason} className="flex items-start gap-2"><span className="mt-1 text-red-400">•</span><span>{reason}</span></li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="mt-6 rounded-[1.25rem] border border-emerald-500/20 bg-emerald-500/10 p-5">
                  <div className="flex items-center gap-2">
                    <HiOutlineLightBulb className="text-lg text-emerald-400" />
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-400">Recommended Action</p>
                  </div>
                  <div className="mt-4">
                    <p className="text-xl font-semibold text-white">Schedule preventive maintenance within 48 hours.</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      Based on equipment history, maintenance records and related incidents.
                    </p>
                  </div>
                </div>
              )}

              {activeStep >= 3 && (
                <div className="mt-6 rounded-[1.25rem] border border-slate-800 bg-slate-950/60 p-5">
                  <div className="flex items-center gap-2">
                    <HiOutlineShieldCheck className="text-lg text-blue-400" />
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Evidence Sources</p>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {['Maintenance_Report.pdf', 'Inspection_Log.pdf', 'Safety_Procedure.pdf'].map((file) => (
                      <div key={file} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-300">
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
