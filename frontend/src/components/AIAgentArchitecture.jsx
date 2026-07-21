import { HiOutlineCube, HiOutlineDocumentText, HiOutlineExclamationTriangle, HiOutlineShieldCheck, HiOutlineSparkles, HiOutlineArrowRight } from 'react-icons/hi2';

const agentCards = [
  {
    title: 'Document Intelligence Agent',
    icon: HiOutlineDocumentText,
    responsibilities: ['PDF processing', 'OCR extraction', 'entity identification', 'document understanding'],
    input: 'Industrial Documents',
    output: 'Structured Knowledge'
  },
  {
    title: 'Knowledge Graph Agent',
    icon: HiOutlineCube,
    responsibilities: ['entity relationships', 'equipment mapping', 'knowledge discovery'],
    input: 'Extracted Information',
    output: 'Industrial Knowledge Graph'
  },
  {
    title: 'Risk Intelligence Agent',
    icon: HiOutlineExclamationTriangle,
    responsibilities: ['anomaly detection', 'failure pattern discovery', 'risk scoring'],
    input: 'Equipment + History Data',
    output: 'Predictive Risk Insights'
  },
  {
    title: 'Maintenance Intelligence Agent',
    icon: HiOutlineSparkles,
    responsibilities: ['failure analysis', 'RCA support', 'maintenance recommendations'],
    input: 'Maintenance Records',
    output: 'Recommended Actions'
  },
  {
    title: 'Compliance Intelligence Agent',
    icon: HiOutlineShieldCheck,
    responsibilities: ['regulatory mapping', 'gap detection', 'audit preparation'],
    input: 'Rules + Documents',
    output: 'Compliance Report'
  },
  {
    title: 'Audit Intelligence Agent',
    icon: HiOutlineSparkles,
    responsibilities: ['decision tracking', 'evidence preservation', 'verification'],
    input: 'AI Decisions',
    output: 'Audit Trail'
  }
];

export default function AIAgentArchitecture() {
  return (
    <section className="mx-auto max-w-7xl px-2 py-6 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-slate-800/80 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 shadow-[0_24px_90px_rgba(0,0,0,0.3)] sm:p-8 lg:p-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            PlantIQ AI Agent Intelligence
          </div>
          <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">Multi-agent industrial intelligence architecture</h2>
          <p className="mt-3 text-lg leading-8 text-slate-400">
            PlantIQ coordinates specialized AI agents to analyze documents, connect knowledge, assess risk, recommend actions, and preserve audit-ready evidence.
          </p>
        </div>

        <div className="mt-8 rounded-[1.6rem] border border-slate-800/80 bg-slate-900/70 p-5">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">PlantIQ Intelligence Orchestrator</p>
            <h3 className="mt-3 text-xl font-semibold text-white">Coordinates specialized AI agents to analyze industrial operations.</h3>
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="rounded-2xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-sm font-semibold text-slate-200">
              User Query
            </div>
            <HiOutlineArrowRight className="text-slate-500" />
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-300">
              AI Intelligence Orchestrator
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {['Document Agent', 'Risk Agent', 'Compliance Agent', 'Maintenance Agent', 'Knowledge Agent', 'Audit Agent'].map((name) => (
                <div key={name} className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-slate-300">
                  {name}
                </div>
              ))}
            </div>
            <HiOutlineArrowRight className="text-slate-500" />
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 px-5 py-3 text-sm font-semibold text-blue-300">
              Unified Industrial Intelligence
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agentCards.map(({ title, icon: Icon, responsibilities, input, output }) => (
            <div key={title} className="rounded-[1.3rem] border border-slate-800/80 bg-slate-900/70 p-5 transition hover:-translate-y-1 hover:border-emerald-500/30">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Icon className="text-xl" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
              <div className="mt-4 space-y-2">
                {responsibilities.map((item) => (
                  <div key={item} className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-400">
                <p><span className="text-slate-500">Input:</span> {input}</p>
                <p className="mt-2"><span className="text-slate-500">Output:</span> {output}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[1.3rem] border border-slate-800/80 bg-slate-950/60 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Execution Flow</p>
            <div className="mt-4 space-y-3">
              {[
                'User Question',
                'Orchestrator Understands Intent',
                'Relevant Agents Activated',
                'Knowledge Retrieved',
                'AI Reasoning Generated',
                'Action Recommendation'
              ].map((step, index) => (
                <div key={step} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-3 py-3 text-sm text-slate-300">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300">{index + 1}</div>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.3rem] border border-slate-800/80 bg-slate-950/60 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Why Multi-Agent?</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-lg font-semibold text-white">Traditional AI</p>
                <p className="mt-2 text-sm leading-7 text-slate-400">One model answering everything with limited explainability and weaker specialization.</p>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-lg font-semibold text-emerald-300">PlantIQ</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">Specialized agents collaborating for better accuracy, traceability, and explainable decisions.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
