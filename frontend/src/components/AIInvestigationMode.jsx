import { useEffect, useMemo, useState } from 'react';
import {
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineClipboardDocumentList,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineLightBulb,
  HiOutlineShieldCheck,
  HiOutlineSparkles
} from 'react-icons/hi2';

const investigationSteps = [
  'Reading DGMS statutory & shift documents',
  'Extracting HEMM fleet entities',
  'Finding historical opencast failure logs',
  'Connecting mining knowledge graph',
  'Checking CMR 2017 & DGMS compliance'
];

const scenario = {
  mineSite: 'SECL Gevra Opencast Project (Mega OC)',
  equipment: 'HEMM Dragline DL-204 (Marion 96/24)',
  risk: 'HIGH',
  confidence: '92%',
  reasons: [
    'Three previous boom suspension hoist cable stress alerts detected',
    'Mandatory 500-hour DGMS wire rope inspection interval exceeded',
    'Similar dragline bucket shear-pin failure pattern in historical shift logs',
    'DGMS Circular No. 04 of 2021 compliance gap in linked inspection certificate'
  ],
  sources: ['DGMS_Circular_04_2021_HEMM.pdf', 'Gevra_Dragline_Shift_Maintenance_Log.pdf', 'Overburden_Bench3_Inspection.pdf'],
  recommendation: 'Perform ultrasonic non-destructive testing (NDT) on hoist wire rope and recalibrate hydraulic pressure limiters before next bench cut.',
  complianceStatus: 'DGMS Review Required',
  complianceIssue: 'Wire rope test certificate not countersigned by Certificated Mechanical Engineer under CMR 2017 Reg 181.',
  complianceRecommendation: 'Execute NDT test, record tension elongation metrics, and submit Form IV to DGMS Bilaspur circle.'
};

function StepItem({ label, index, status }) {
  const isDone = status === 'done';
  const isCurrent = status === 'current';

  return (
    <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition ${isDone ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : isCurrent ? 'border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300' : 'border-zinc-300 bg-zinc-50 text-zinc-700'}`}>
      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isDone ? 'bg-emerald-200 text-emerald-700' : isCurrent ? 'bg-emerald-200 text-emerald-800 font-bold' : 'bg-zinc-200 text-zinc-600'}`}>
        {isDone ? <HiOutlineCheckCircle className="text-lg" /> : index + 1}
      </div>
      <span className="text-sm">{label}</span>
    </div>
  );
}

export default function AIInvestigationMode({ isOpen = false, onClose }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedSource, setSelectedSource] = useState(scenario.sources[0]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setInterval(() => {
      setCurrentStep((prev) => (prev >= 6 ? 6 : prev + 1));
    }, 1200);

    return () => window.clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(0);
      setSelectedSource(scenario.sources[0]);
    }
  }, [isOpen]);

  const progressPercent = useMemo(() => Math.min(100, (currentStep / 6) * 100), [currentStep]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-zinc-950/20 px-3 py-4 sm:px-6">
      <div className="relative h-[92vh] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-lg">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.06),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.04),_transparent_25%)]" />

        <div className="relative flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-6 sm:px-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
                <HiOutlineSparkles className="text-base" />
                AI Investigation Mode
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-zinc-900 sm:text-3xl">Industrial investigation workspace</h2>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-zinc-600 sm:text-base">
                GeoMineIQ is tracing the CMPDI/CIL opencast mining scenario around Heavy Earth Moving Machinery (HEMM) Dragline DL-204 to surface root causes, statutory evidence, and the right operational response.
              </p>
            </div>
            <button type="button" onClick={onClose} className="rounded-full border border-zinc-300 bg-zinc-100 px-3 py-2 text-sm text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900">
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
            <div className="mb-6 rounded-[1.4rem] border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-600">Investigation Progress</p>
                  <p className="mt-2 text-lg font-semibold text-zinc-900">{currentStep === 0 ? 'AI Investigation Started' : currentStep === 6 ? 'Audit confirmation complete' : 'Analyzing industrial knowledge...'}</p>
                </div>
                <div className="rounded-full border border-zinc-300 bg-zinc-100 px-3 py-2 text-sm text-zinc-700">
                  {Math.round(progressPercent)}% complete
                </div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-200">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-blue-500 transition-all duration-700" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-600">Investigation Workflow</p>
                <div className="mt-5 space-y-3">
                  {investigationSteps.map((step, index) => {
                    const status = index < currentStep ? 'done' : index === currentStep ? 'current' : 'pending';
                    return <StepItem key={step} label={step} index={index} status={status} />;
                  })}
                </div>
              </div>

              <div className="space-y-6">
                <section className="rounded-[1.5rem] border border-zinc-200 bg-white p-5 shadow-sm">
                  {currentStep <= 1 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-600">
                        <HiOutlineDocumentText className="text-lg" />
                        <span className="text-sm font-semibold uppercase tracking-[0.24em]">Investigation Started</span>
                      </div>
                      <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                        <p className="text-sm text-zinc-600">GeoMineIQ is now reading the mining and geological knowledge base for the selected operational scenario.</p>
                        <div className="mt-4 space-y-3 text-sm text-zinc-700">
                          <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Processing maintenance manual</div>
                          <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Extracting equipment entities</div>
                          <div className="flex items-center gap-2"><HiOutlineCheckCircle className="text-emerald-600" /> Identifying historical failures</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <HiOutlineLightBulb className="text-lg" />
                        <span className="text-sm font-semibold uppercase tracking-[0.24em]">Intelligence discovery complete</span>
                      </div>
                      <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Mine Site</p>
                            <p className="mt-2 text-xl font-semibold text-zinc-900">{scenario.mineSite}</p>
                          </div>
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Equipment</p>
                            <p className="mt-2 text-xl font-semibold text-zinc-900">{scenario.equipment}</p>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4">
                            <p className="text-xs uppercase tracking-[0.24em] text-rose-700">Risk Level</p>
                            <p className="mt-2 text-2xl font-semibold text-rose-700">{scenario.risk}</p>
                          </div>
                          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                            <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">Confidence</p>
                            <p className="mt-2 text-2xl font-semibold text-emerald-700">{scenario.confidence}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-amber-600">
                        <HiOutlineExclamationTriangle className="text-lg" />
                        <span className="text-sm font-semibold uppercase tracking-[0.24em]">Why did AI identify this risk?</span>
                      </div>
                      <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                        <ul className="space-y-3 text-sm text-zinc-700">
                          {scenario.reasons.map((reason) => (
                            <li key={reason} className="flex items-start gap-2">
                              <HiOutlineCheckCircle className="mt-0.5 text-emerald-600" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <HiOutlineClipboardDocumentList className="text-lg" />
                        <span className="text-sm font-semibold uppercase tracking-[0.24em]">Evidence panel</span>
                      </div>
                      <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                        <p className="text-sm text-zinc-600">Sources analyzed by the investigation engine</p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          {scenario.sources.map((source) => (
                            <button
                              key={source}
                              type="button"
                              onClick={() => setSelectedSource(source)}
                              className={`rounded-full border px-3 py-2 text-sm transition ${selectedSource === source ? 'border-emerald-300 bg-emerald-100 text-emerald-800' : 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:border-zinc-400'}`}
                            >
                              {source}
                            </button>
                          ))}
                        </div>
                        <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
                          <p className="font-semibold text-zinc-900">Focused source</p>
                          <p className="mt-2">{selectedSource}</p>
                          <p className="mt-2 text-zinc-600">The investigation engine linked this evidence to the dragline hoist rope fatigue pattern and the delayed 500-hour DGMS maintenance cycle.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 5 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-600">
                        <HiOutlineLightBulb className="text-lg" />
                        <span className="text-sm font-semibold uppercase tracking-[0.24em]">AI recommendation</span>
                      </div>
                      <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
                          <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">Recommended Action</p>
                          <p className="mt-2 text-xl font-semibold text-zinc-900">{scenario.recommendation}</p>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                            <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Priority</p>
                            <p className="mt-2 text-lg font-semibold text-rose-600">HIGH</p>
                          </div>
                          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                            <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Expected Outcome</p>
                            <p className="mt-2 text-sm font-semibold text-emerald-600">Reduce unexpected equipment failure risk.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep >= 6 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-amber-600">
                        <HiOutlineShieldCheck className="text-lg" />
                        <span className="text-sm font-semibold uppercase tracking-[0.24em]">Compliance check</span>
                      </div>
                      <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
                          <p className="text-xs uppercase tracking-[0.24em] text-amber-700">Compliance Status</p>
                          <p className="mt-2 text-xl font-semibold text-zinc-900">{scenario.complianceStatus}</p>
                        </div>
                        <div className="mt-4 space-y-3 text-sm text-zinc-700">
                          <p><span className="font-semibold text-zinc-900">Issue:</span> {scenario.complianceIssue}</p>
                          <p><span className="font-semibold text-zinc-900">Recommendation:</span> {scenario.complianceRecommendation}</p>
                        </div>
                      </div>
                      <div className="rounded-[1.25rem] border border-emerald-300 bg-emerald-50 p-5 shadow-sm">
                        <div className="flex items-center gap-2">
                          <HiOutlineCheckCircle className="text-lg text-emerald-600" />
                          <span className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">Decision Recorded</span>
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Audit ID</p>
                            <p className="mt-2 text-xl font-semibold text-zinc-900">AUD-2026-001</p>
                          </div>
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">Verification</p>
                            <p className="mt-2 text-xl font-semibold text-zinc-900">Completed</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
