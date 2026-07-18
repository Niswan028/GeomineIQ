export default function GraphInsight() {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="text-xl font-bold text-white">AI Discovery</h2>

      <p className="mt-4 text-slate-300">
        The AI engine discovered a connection between equipment failure history,
        maintenance documents and safety incidents.
      </p>

      <div className="mt-5 rounded-xl bg-red-500/10 p-4">
        <p className="font-bold text-red-400">Potential Failure Pattern</p>
        <p className="mt-2 text-white">
          Pump-04 maintenance delay + abnormal inspection reports = high failure probability
        </p>
      </div>
    </div>
  );
}
