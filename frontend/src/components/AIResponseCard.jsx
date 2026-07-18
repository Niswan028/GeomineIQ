export default function AIResponseCard({ answer }) {
  return (
    <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6">
      <div className="flex justify-between">
        <h2 className="font-bold text-white">AI Analysis</h2>
        <span className="text-sm text-green-400">Verified Intelligence</span>
      </div>

      <p className="mt-4 text-slate-200">{answer}</p>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-black/20 p-3">
          <p className="text-xs text-slate-400">Sources</p>
          <p className="text-white">Documents</p>
        </div>

        <div className="rounded-lg bg-black/20 p-3">
          <p className="text-xs text-slate-400">Reasoning</p>
          <p className="text-white">AI + Graph</p>
        </div>

        <div className="rounded-lg bg-black/20 p-3">
          <p className="text-xs text-slate-400">Confidence</p>
          <p className="text-green-400">High</p>
        </div>
      </div>
    </div>
  );
}
