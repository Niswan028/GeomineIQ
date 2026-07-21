import { HiOutlineArrowRight } from 'react-icons/hi2';

export default function SuggestedQuestions({ onSelect }) {
  const questions = [
    'Why is Pump-04 showing high risk?',
    'Summarize recent equipment failures',
    'Find compliance gaps in maintenance procedures',
    'What maintenance action is recommended?'
  ];

  return (
    <div className="mb-6 grid gap-3 md:grid-cols-2">
      {questions.map((q) => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          className="group rounded-[1.2rem] border border-slate-800 bg-slate-900/80 p-4 text-left text-white transition hover:border-emerald-500/40 hover:bg-slate-800"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-100">{q}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.24em] text-slate-500">Industrial query</p>
            </div>
            <div className="rounded-full border border-slate-700 bg-slate-950/70 p-2 text-slate-400 transition group-hover:text-emerald-300">
              <HiOutlineArrowRight className="text-base" />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
