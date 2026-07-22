import { Link } from 'react-router-dom';
import {
  HiOutlineArrowRight,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCpuChip,
  HiOutlineDocumentCheck,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineLink,
  HiOutlineShieldCheck,
  HiOutlineSparkles
} from 'react-icons/hi2';
import AIAgentArchitecture from './AIAgentArchitecture';

const problemCards = [
  {
    icon: HiOutlineExclamationTriangle,
    title: 'Hidden Equipment Failures',
    desc: 'Critical maintenance signals remain buried in reports until failures are already underway.'
  },
  {
    icon: HiOutlineDocumentText,
    title: 'Scattered Industrial Knowledge',
    desc: 'Procedures, manuals, and field observations sit in disconnected systems and never become shared intelligence.'
  },
  {
    icon: HiOutlineDocumentCheck,
    title: 'Manual Compliance Tracking',
    desc: 'Regulatory evidence is hard to audit when compliance gaps are discovered too late.'
  },
  {
    icon: HiOutlineChatBubbleLeftRight,
    title: 'Delayed Decision Making',
    desc: 'Operators need answers in minutes, not hours spent searching across fragmented data sources.'
  }
];

const capabilities = [
  {
    title: 'Document Intelligence',
    desc: 'Understands manuals, reports, maintenance records, and industrial documents.'
  },
  {
    title: 'Knowledge Graph',
    desc: 'Connects equipment, incidents, regulations, and operational relationships.'
  },
  {
    title: 'Risk Intelligence',
    desc: 'Detects hidden patterns and identifies potential failures.'
  },
  {
    title: 'Industrial AI Copilot',
    desc: 'Answers operational questions using factory knowledge.'
  },
  {
    title: 'Blockchain Audit',
    desc: 'Creates trustworthy and traceable AI decision history.'
  }
];

const pipelineSteps = [
  'Industrial Documents',
  'AI Extraction Engine',
  'Knowledge Graph',
  'Risk Intelligence',
  'Actionable Recommendations'
];

const architectureLayers = [
  ['Frontend', 'React'],
  ['Backend', 'Node.js + Express'],
  ['AI Layer', 'LLM + NLP + Embeddings'],
  ['Knowledge Intelligence', 'Entity Extraction + Graph Relationships'],
  ['Database', 'MongoDB'],
  ['Trust Layer', 'Blockchain Audit']
];

export default function PlantIQLanding() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(0,168,107,0.12),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.12),_transparent_28%)]" />

      <section className="mx-auto max-w-7xl px-2 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.06)] sm:p-8 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Industrial intelligence platform
              </div>

              <h1 className="mt-6 text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl lg:text-6xl">
                PlantIQ — The AI Brain for Industrial Operations
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-600 sm:text-xl">
                Detect hidden factory risks, predict failures, and transform industrial data into intelligent decisions.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/chat"
                  className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  Explore Intelligence
                </Link>
                <Link
                  to="/upload"
                  className="rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700"
                >
                  View Demo
                </Link>
              </div>
            </div>

            <div className="rounded-[1.6rem] border border-zinc-200 bg-zinc-50 p-5 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Plant Status</p>
                  <p className="mt-2 text-lg font-semibold text-zinc-900">AI Engine Online</p>
                </div>
                <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                  92% Health
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Active Risks</p>
                  <p className="mt-2 text-3xl font-semibold text-zinc-900">03</p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Critical Alert</p>
                  <p className="mt-2 text-xl font-semibold text-red-600">Pump-04</p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-red-600">Failure Probability</p>
                <p className="mt-2 text-3xl font-semibold text-zinc-900">87%</p>
                <p className="mt-3 text-sm text-zinc-700">
                  Recommendation: Schedule preventive inspection within 48 hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Industrial Problem</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-950 sm:text-4xl">
              Factories lose money because problems are discovered too late.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {problemCards.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 transition hover:-translate-y-1 hover:border-emerald-300">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon className="text-xl" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zinc-900">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-zinc-200 bg-zinc-50 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Solution</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-950 sm:text-4xl">
              One AI system connecting the entire factory
            </h2>
          </div>

          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {pipelineSteps.map((step, index) => (
              <div key={step} className="flex flex-1 flex-col items-center text-center">
                <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 text-sm font-medium text-zinc-700 shadow-sm">
                  {step}
                </div>
                {index < pipelineSteps.length - 1 && (
                  <div className="mt-3 flex items-center justify-center text-zinc-400">
                    <HiOutlineArrowRight className="text-xl" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">AI Capabilities</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-950 sm:text-4xl">Premium operational intelligence built for industrial teams</h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {capabilities.map(({ title, desc }) => (
              <div key={title} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 transition hover:border-emerald-300">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <HiOutlineCpuChip className="text-xl" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-zinc-900">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AIAgentArchitecture />

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Product Demo</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-950 sm:text-4xl">See PlantIQ in Action</h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">
                <HiOutlineSparkles className="text-emerald-600" /> Demo Flow
              </div>
              <div className="mt-6 space-y-3">
                {['Upload Factory Document', 'AI Processing', 'Knowledge Extraction', 'Risk Detection', 'AI Recommendation'].map((step) => (
                  <div key={step} className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                    {step}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">AI Insight Generated</p>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Equipment</p>
                  <p className="mt-1 text-2xl font-semibold text-zinc-900">Pump-04</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200 bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Risk Level</p>
                    <p className="mt-2 text-lg font-semibold text-red-600">High</p>
                  </div>
                  <div className="rounded-xl border border-zinc-200 bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Probability</p>
                    <p className="mt-2 text-lg font-semibold text-zinc-900">87%</p>
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Reason</p>
                  <p className="mt-2 text-sm text-zinc-700">Maintenance history + abnormal reports detected</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Recommendation</p>
                  <p className="mt-2 text-sm text-zinc-900">Schedule inspection within 48 hours.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Architecture</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">Technical credibility for industrial-grade deployment</h2>
          </div>

          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
            {architectureLayers.map(([layer, stack], index) => (
              <div key={layer} className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-4 text-sm text-zinc-700">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  {index + 1}
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">{layer}</p>
                  <p className="text-zinc-600">{stack}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Why PlantIQ Different</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">From static reports to predictive intelligence</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-lg font-semibold text-zinc-900">Traditional Systems</p>
                <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                  <li>• Static reports</li>
                  <li>• Manual searching</li>
                  <li>• Isolated information</li>
                  <li>• Reactive decisions</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-lg font-semibold text-zinc-900">PlantIQ</p>
                <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                  <li>• AI understanding</li>
                  <li>• Natural language interaction</li>
                  <li>• Connected knowledge</li>
                  <li>• Predictive intelligence</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Impact</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">PlantIQ helps industries</h2>
            <div className="mt-8 space-y-4 text-sm text-zinc-700">
              {[
                'Detect operational risks earlier',
                'Reduce manual analysis effort',
                'Improve compliance visibility',
                'Enable explainable AI decisions'
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <HiOutlineShieldCheck className="text-lg" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 pb-12 pt-6 sm:px-6 lg:px-8 lg:pb-16">
        <div className="rounded-[2rem] border border-zinc-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <h2 className="text-3xl font-semibold text-zinc-900 sm:text-4xl">Transform industrial data into operational intelligence.</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/chat" className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500">
              Launch Demo
            </Link>
            <Link to="/graph" className="rounded-full border border-zinc-200 bg-zinc-50 px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-zinc-900">
              Explore Intelligence
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
