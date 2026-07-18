export default function SuggestedQuestions({ onSelect }) {
  const questions = [
    'Why is Pump-04 showing high risk?',
    'Summarize recent safety incidents',
    'Find compliance gaps in documents',
    'What equipment needs maintenance?'
  ];

  return (
    <div className="mb-6 grid gap-3 md:grid-cols-2">
      {questions.map((q) => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-left text-white transition hover:border-green-400"
        >
          {q}
        </button>
      ))}
    </div>
  );
}
