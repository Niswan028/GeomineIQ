import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineCpuChip, HiOutlineDocumentText, HiOutlineCube, HiOutlineShieldCheck, HiOutlineSparkles } from 'react-icons/hi2';
import AIAgentArchitecture from '../components/AIAgentArchitecture';

const problemCards = ['Industrial knowledge is fragmented', 'Maintenance is reactive', 'Compliance is manual', 'Context is scattered'];
const solutionSteps = ['Documents', 'Assets', 'Operations', 'Compliance'];
const featureCards = [
  { title: 'Document Intelligence', description: 'Convert manuals, reports and engineering content into structured knowledge.' },
  { title: 'Knowledge Graph', description: 'Connect equipment, incidents, evidence and compliance signals into one view.' },
  { title: 'Industrial Copilot', description: 'Ask engineering questions and receive focused operational guidance.' },
  { title: 'Risk Intelligence', description: 'Surface operational risks before they become costly downtime events.' },
  { title: 'Vision Intelligence', description: 'Understand P&ID diagrams and engineering drawings as structured assets.' },
  { title: 'Compliance Intelligence', description: 'Track obligations, evidence and gaps with audit-ready context.' }
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between rounded-full border border-zinc-200 bg-white px-5 py-3 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600">
              <HiOutlineCpuChip className="text-xl" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900">PlantIQ</p>
              <p className="text-xs text-zinc-500">Industrial AI Platform</p>
            </div>
          </div>
          <Link to="/dashboard" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500">
            Enter Platform
          </Link>
        </header>

        <main className="flex-1 pt-8">
          <section className="grid gap-8 rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.06)] lg:grid-cols-[1.05fr_0.95fr] lg:p-12">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Enterprise AI operating system
              </div>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
                PlantIQ
              </h1>
              <p className="mt-3 text-2xl font-medium text-zinc-700 sm:text-3xl">
                Industrial AI Platform for plant operations.
              </p>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-600">
                Connect documents, equipment knowledge, maintenance history and AI reasoning into one intelligent operational system.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500">
                  Enter Platform
                  <HiOutlineArrowRight className="text-base" />
                </Link>
                <a href="#workflow" className="rounded-full border border-zinc-200 bg-zinc-50 px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-emerald-300 hover:text-zinc-900">
                  Explore Intelligence
                </a>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {[{ label: 'Knowledge Sources', value: '4.2K', icon: HiOutlineDocumentText }, { label: 'Active Assets', value: '318', icon: HiOutlineCube }, { label: 'Compliance Coverage', value: '96%', icon: HiOutlineShieldCheck }, { label: 'AI Recommendations', value: '24/7', icon: HiOutlineSparkles }].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="rounded-[1.2rem] border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <Icon className="text-lg" />
                      <span className="text-sm font-medium">{label}</span>
                    </div>
                    <div className="mt-3 text-3xl font-semibold text-zinc-900">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Problem</p>
              <h2 className="mt-3 text-2xl font-semibold text-zinc-900">Industrial knowledge is fragmented.</h2>
              <div className="mt-6 grid gap-3">
                {problemCards.map((item) => (
                  <div key={item} className="rounded-[1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Solution</p>
              <h2 className="mt-3 text-2xl font-semibold text-zinc-900">One AI system connecting documents, assets, operations and compliance.</h2>
              <div className="mt-6 flex flex-wrap gap-3">
                {solutionSteps.map((step, index) => (
                  <div key={step} className="flex items-center gap-3 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-700">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">{index + 1}</span>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="workflow" className="mt-10 rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">AI workflow</p>
            <h2 className="mt-3 text-2xl font-semibold text-zinc-900">From document intelligence to operational decisions.</h2>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
              {['Document Intelligence', 'Knowledge Understanding', 'Risk Discovery', 'Operational Decision'].map((step, index) => (
                <div key={step} className="flex items-center gap-3 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">{index + 1}</span>
                  {step}
                </div>
              ))}
            </div>
          </section>

          <section id="features" className="mt-10 rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Capabilities</p>
            <h2 className="mt-3 text-2xl font-semibold text-zinc-900">Built for engineering and operations teams.</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {featureCards.map((card) => (
                <div key={card.title} className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                  <h3 className="text-lg font-semibold text-zinc-900">{card.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">{card.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <AIAgentArchitecture />
          </section>
        </main>
      </div>
    </div>
  );
}
