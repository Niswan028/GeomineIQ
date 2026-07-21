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
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(37,99,235,0.16),_transparent_25%)]" />

      <section className="mx-auto max-w-7xl px-2 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="rounded-[2rem] border border-slate-800/80 bg-slate-950/70 p-6 shadow-[0_0_80px_rgba(2,132,199,0.12)] backdrop-blur-xl sm:p-8 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Industrial intelligence platform
              </div>

              <h1 className="mt-6 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                PlantIQ — The AI Brain for Industrial Operations
              </h1>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-400 sm:text-xl">
                Detect hidden factory risks, predict failures, and transform industrial data into intelligent decisions.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/chat"
                  className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Explore Intelligence
                </Link>
                <Link
                  to="/upload"
                  className="rounded-full border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-white"
                >
                  View Demo
                </Link>
              </div>
            </div>

            <div className="rounded-[1.6rem] border border-slate-800 bg-slate-900/80 p-5 shadow-2xl shadow-slate-950/50">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Plant Status</p>
                  <p className="mt-2 text-lg font-semibold text-white">AI Engine Online</p>
                </div>
                <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-300">
                  92% Health
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Active Risks</p>
                  <p className="mt-2 text-3xl font-semibold text-white">03</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Critical Alert</p>
                  <p className="mt-2 text-xl font-semibold text-red-400">Pump-04</p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-red-400">Failure Probability</p>
                <p className="mt-2 text-3xl font-semibold text-white">87%</p>
                <p className="mt-3 text-sm text-slate-300">
                  Recommendation: Schedule preventive inspection within 48 hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-800/80 bg-slate-950/60 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Industrial Problem</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              Factories lose money because problems are discovered too late.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {problemCards.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:-translate-y-1 hover:border-emerald-500/30">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Icon className="text-xl" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-800/80 bg-slate-900/60 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Solution</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              One AI system connecting the entire factory
            </h2>
          </div>

          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {pipelineSteps.map((step, index) => (
              <div key={step} className="flex flex-1 flex-col items-center text-center">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-4 text-sm font-medium text-slate-200 shadow-lg shadow-slate-950/40">
                  {step}
                </div>
                {index < pipelineSteps.length - 1 && (
                  <div className="mt-3 flex items-center justify-center text-slate-500">
                    <HiOutlineArrowRight className="text-xl" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-800/80 bg-slate-950/60 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">AI Capabilities</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Premium operational intelligence built for industrial teams</h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {capabilities.map(({ title, desc }) => (
              <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-emerald-500/30">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <HiOutlineCpuChip className="text-xl" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AIAgentArchitecture />

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-800/80 bg-slate-900/70 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Product Demo</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">See PlantIQ in Action</h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                <HiOutlineSparkles className="text-emerald-400" /> Demo Flow
              </div>
              <div className="mt-6 space-y-3">
                {['Upload Factory Document', 'AI Processing', 'Knowledge Extraction', 'Risk Detection', 'AI Recommendation'].map((step) => (
                  <div key={step} className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
                    {step}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-400">AI Insight Generated</p>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Equipment</p>
                  <p className="mt-1 text-2xl font-semibold text-white">Pump-04</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Risk Level</p>
                    <p className="mt-2 text-lg font-semibold text-red-400">High</p>
                  </div>
                  <div className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Probability</p>
                    <p className="mt-2 text-lg font-semibold text-white">87%</p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Reason</p>
                  <p className="mt-2 text-sm text-slate-300">Maintenance history + abnormal reports detected</p>
                </div>
                <div className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Recommendation</p>
                  <p className="mt-2 text-sm text-white">Schedule inspection within 48 hours.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-800/80 bg-slate-950/60 p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Architecture</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Technical credibility for industrial-grade deployment</h2>
          </div>

          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
            {architectureLayers.map(([layer, stack], index) => (
              <div key={layer} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-4 text-sm text-slate-300">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                  {index + 1}
                </div>
                <div>
                  <p className="font-semibold text-white">{layer}</p>
                  <p className="text-slate-400">{stack}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2rem] border border-slate-800/80 bg-slate-900/70 p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Why PlantIQ Different</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">From static reports to predictive intelligence</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-lg font-semibold text-white">Traditional Systems</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-400">
                  <li>• Static reports</li>
                  <li>• Manual searching</li>
                  <li>• Isolated information</li>
                  <li>• Reactive decisions</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-lg font-semibold text-white">PlantIQ</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-400">
                  <li>• AI understanding</li>
                  <li>• Natural language interaction</li>
                  <li>• Connected knowledge</li>
                  <li>• Predictive intelligence</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800/80 bg-slate-950/60 p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Impact</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">PlantIQ helps industries</h2>
            <div className="mt-8 space-y-4 text-sm text-slate-300">
              {[
                'Detect operational risks earlier',
                'Reduce manual analysis effort',
                'Improve compliance visibility',
                'Enable explainable AI decisions'
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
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
        <div className="rounded-[2rem] border border-slate-800/80 bg-[linear-gradient(135deg,rgba(5,150,105,0.15),rgba(30,64,175,0.13))] p-8 text-center sm:p-10">
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">Transform industrial data into operational intelligence.</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/chat" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
              Launch Demo
            </Link>
            <Link to="/graph" className="rounded-full border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-white">
              Explore Intelligence
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
