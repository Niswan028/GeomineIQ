export default function ComplianceGapCard() {
  return (
    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
      <h3 className="font-bold text-red-400">Compliance Gap Found</h3>
      <p className="mt-2 text-white">Missing preventive maintenance documentation.</p>

      <div className="mt-3 text-sm text-slate-300">
        AI Recommendation: Create scheduled inspection records.
      </div>
    </div>
  );
}
