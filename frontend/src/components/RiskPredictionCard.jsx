export default function RiskPredictionCard() {
  return (
    <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-6 shadow-[0_16px_45px_rgba(15,23,42,0.04)]">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-700">Recommended Action</p>
      <h2 className="mt-2 text-2xl font-semibold text-zinc-950">Equipment maintenance risk</h2>
      <p className="mt-3 text-sm leading-7 text-zinc-600">Historical failure patterns point to a likely service gap that could escalate without timely intervention.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[1.1rem] border border-amber-200 bg-white p-4">
          <p className="text-sm text-zinc-500">Risk probability</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900">87%</p>
        </div>
        <div className="rounded-[1.1rem] border border-amber-200 bg-white p-4">
          <p className="text-sm text-zinc-500">Next step</p>
          <p className="mt-2 text-sm font-medium text-zinc-900">Schedule inspection</p>
        </div>
      </div>
    </div>
  );
}
