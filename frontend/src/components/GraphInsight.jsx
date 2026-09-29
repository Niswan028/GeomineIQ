export default function GraphInsight() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-zinc-900">AI Discovery</h2>

      <p className="mt-4 text-zinc-600">
        The AI engine discovered a connection between equipment failure history,
        maintenance documents and safety incidents.
      </p>

      <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
        <p className="font-bold text-red-700">Potential Failure Pattern</p>
        <p className="mt-2 text-zinc-900">
          Dragline DL-204 hoist rope fatigue + delayed 500-hr DGMS inspection = elevated catastrophic risk
        </p>
      </div>
    </div>
  );
}
