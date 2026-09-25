import {
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineClipboardDocumentList,
  HiOutlineCube,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineWrench
} from 'react-icons/hi2';

const agentCards = [
  {
    title: 'Document Intelligence Agent',
    icon: HiOutlineDocumentText,
    purpose: 'Understands industrial documents.',
    capabilities: ['PDF analysis', 'OCR extraction', 'entity recognition', 'information extraction'],
    input: 'Manuals, reports, procedures',
    output: 'Structured industrial knowledge'
  },
  {
    title: 'Knowledge Graph Agent',
    icon: HiOutlineCube,
    purpose: 'Creates relationships between industrial entities.',
    capabilities: ['asset mapping', 'relationship discovery', 'knowledge linking'],
    input: 'Extracted information',
    output: 'Industrial knowledge graph'
  },
  {
    title: 'Risk Intelligence Agent',
    icon: HiOutlineExclamationTriangle,
    purpose: 'Detects hidden operational risks.',
    capabilities: ['failure pattern detection', 'anomaly analysis', 'risk scoring'],
    input: 'Equipment history',
    output: 'Predictive insights'
  },
  {
    title: 'Maintenance Agent',
    icon: HiOutlineWrench,
    purpose: 'Supports maintenance decisions.',
    capabilities: ['root cause analysis', 'failure investigation', 'recommendations'],
    input: 'Maintenance records',
    output: 'Corrective actions'
  },
  {
    title: 'Compliance Agent',
    icon: HiOutlineShieldCheck,
    purpose: 'Verifies industrial compliance.',
    capabilities: ['requirement mapping', 'gap detection', 'evidence generation'],
    input: 'Rules + documents',
    output: 'Compliance intelligence'
  },
  {
    title: 'Audit Agent',
    icon: HiOutlineClipboardDocumentList,
    purpose: 'Creates trustworthy decision records.',
    capabilities: ['evidence tracking', 'decision history', 'verification'],
    input: 'AI decisions',
    output: 'Immutable audit trail'
  }
];

const workflowSteps = [
  { title: 'Understand', description: 'AI reads industrial knowledge' },
  { title: 'Connect', description: 'Knowledge graph finds relationships' },
  { title: 'Reason', description: 'Agents analyze problems' },
  { title: 'Recommend', description: 'AI suggests actions' },
  { title: 'Verify', description: 'Audit records decisions' }
];

function FlowNode({ label, tone }) {
  const tones = {
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    blue: 'border-sky-200 bg-sky-50 text-sky-800',
    slate: 'border-zinc-200 bg-zinc-50 text-zinc-900'
  };

  return <div className={`rounded-2xl border px-4 py-3 text-center text-sm font-semibold ${tones[tone] || tones.slate}`}>{label}</div>;
}

export default function AIAgentArchitecture() {
  return (
    <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-[0_24px_90px_rgba(15,23,42,0.06)] sm:p-8 lg:p-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            GeoMineIQ Multi-Agent Intelligence System
          </div>
          <h2 className="mt-4 text-3xl font-semibold text-zinc-950 sm:text-4xl">GeoMineIQ Multi-Agent Intelligence System</h2>
          <p className="mt-3 text-lg leading-8 text-zinc-600">
            Specialized AI agents collaborate to transform industrial data into operational intelligence.
          </p>
        </div>

        <div className="mt-8 rounded-[1.6rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Architecture Overview</p>
            <h3 className="mt-3 text-xl font-semibold text-zinc-900">A coordinated system built for explainable industrial decisions.</h3>
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <FlowNode label="USER QUERY" tone="slate" />
            <HiOutlineArrowRight className="text-zinc-400" />
            <FlowNode label="INTELLIGENCE ORCHESTRATOR" tone="emerald" />
            <div className="grid w-full gap-3 md:grid-cols-2 xl:grid-cols-4">
              <FlowNode label="Document Agent" tone="blue" />
              <FlowNode label="Knowledge Agent" tone="blue" />
              <FlowNode label="Risk Agent" tone="blue" />
              <FlowNode label="Compliance Agent" tone="blue" />
            </div>
            <div className="grid w-full gap-3 md:grid-cols-2">
              <FlowNode label="Maintenance Agent" tone="blue" />
              <FlowNode label="Audit Agent" tone="blue" />
            </div>
            <HiOutlineArrowRight className="text-zinc-400" />
            <FlowNode label="UNIFIED INDUSTRIAL KNOWLEDGE" tone="emerald" />
            <HiOutlineArrowRight className="text-zinc-400" />
            <FlowNode label="ACTIONABLE RECOMMENDATIONS" tone="emerald" />
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agentCards.map(({ title, icon: Icon, purpose, capabilities, input, output }) => (
            <div key={title} className="rounded-[1.3rem] border border-zinc-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-emerald-300">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Icon className="text-xl" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-zinc-900">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{purpose}</p>
              <div className="mt-4 space-y-2">
                {capabilities.map((item) => (
                  <div key={item} className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-600">
                <p><span className="text-zinc-500">Input:</span> {input}</p>
                <p className="mt-2"><span className="text-zinc-500">Output:</span> {output}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-emerald-600">
            <HiOutlineSparkles className="text-lg" />
            <h3 className="text-xl font-semibold text-zinc-900">How GeoMineIQ Thinks</h3>
          </div>
          <div className="mt-6 grid gap-3 lg:grid-cols-5">
            {workflowSteps.map((step, index) => (
              <div key={step.title} className="rounded-[1.1rem] border border-zinc-200 bg-white p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700">
                  {index + 1}
                </div>
                <p className="mt-3 text-sm font-semibold text-zinc-900">{step.title}</p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Comparison</p>
            <div className="mt-5 space-y-3">
              <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                <p className="font-semibold text-zinc-900">Traditional Industrial Systems</p>
                <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                  <li>✕ Search manually</li>
                  <li>✕ Separate databases</li>
                  <li>✕ Reactive decisions</li>
                  <li>✕ Limited reasoning</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">GeoMineIQ</p>
            <div className="mt-5 space-y-3">
              {[
                '✓ AI understanding',
                '✓ Connected knowledge',
                '✓ Predictive intelligence',
                '✓ Explainable decisions'
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-[1rem] border border-emerald-200 bg-white px-3 py-3 text-sm text-zinc-700">
                  <HiOutlineCheckCircle className="text-emerald-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
