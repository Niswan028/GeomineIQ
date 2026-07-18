export default function RiskPredictionCard() {
  return (
    <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
      <h2 className="text-xl font-bold text-white">AI Risk Prediction</h2>

      <div className="mt-4">
        <p className="text-slate-300">Detected Issue</p>
        <h3 className="text-2xl font-bold text-red-400">Equipment Maintenance Risk</h3>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-black/20 p-4">
          <p className="text-sm text-slate-400">Risk Probability</p>
          <p className="text-xl text-white">87%</p>
        </div>

        <div className="rounded-xl bg-black/20 p-4">
          <p className="text-sm text-slate-400">Recommended Action</p>
          <p className="text-white">Schedule Inspection</p>
        </div>
      </div>
    </div>
  );
}
