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
          className="group rounded-[1.2rem] border border-zinc-300 bg-zinc-50 p-4 text-left text-zinc-900 transition hover:border-emerald-400 hover:bg-emerald-50"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-zinc-900">{q}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.24em] text-zinc-600">Industrial query</p>
            </div>
            <div className="rounded-full border border-zinc-300 bg-zinc-100 p-2 text-zinc-600 transition group-hover:text-emerald-600">
              <HiOutlineArrowRight className="text-base" />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
