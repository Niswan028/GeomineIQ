import {
  HiOutlineArrowRight,
  HiOutlineCamera,
  HiOutlineCheckCircle,
  HiOutlineCpuChip,
  HiOutlineCube,
  HiOutlineLink,
  HiOutlineSparkles,
  HiOutlinePhoto
} from 'react-icons/hi2';

const defaultPipeline = [
  { title: 'Image Received', description: 'Engineering drawing ingested into the workspace.' },
  { title: 'Object Detection', description: 'Symbols and equipment silhouettes are recognized.' },
  { title: 'Equipment Identification', description: 'Pumps, valves, and process lines are labeled.' },
  { title: 'Relationship Extraction', description: 'Connections between assets are inferred.' },
  { title: 'Knowledge Graph Update', description: 'New nodes and relationships are prepared.' }
];

export default function VisionIntelligencePanel({
  selectedFile,
  previewUrl,
  analysis,
  isProcessing,
  currentStep,
  onAnalyze,
  onFileSelect,
  error
}) {
  const pipeline = analysis?.pipeline || defaultPipeline;
  const components = analysis?.components || [];
  const relationships = analysis?.relationships || [];
  const insights = analysis?.insights || [];
  const integration = analysis?.integration || {};
  const source = analysis?.source || 'demo';

  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-slate-800/80 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 shadow-[0_24px_90px_rgba(0,0,0,0.28)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-300">
              <HiOutlineCpuChip className="text-base" />
              Industrial Vision Intelligence
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">Convert engineering drawings into operational knowledge</h1>
            <p className="mt-3 max-w-2xl text-slate-400">
              PlantIQ interprets P&ID diagrams, equipment layouts, and maintenance drawings into structured asset intelligence for faster operations review.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
            <div className="font-semibold text-white">Supported inputs</div>
            <div className="mt-1 flex flex-wrap gap-2 text-xs uppercase tracking-[0.22em] text-slate-500">
              <span className="rounded-full border border-slate-700/80 px-2 py-1">P&ID</span>
              <span className="rounded-full border border-slate-700/80 px-2 py-1">Equipment Layout</span>
              <span className="rounded-full border border-slate-700/80 px-2 py-1">Engineering Drawing</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[1.4rem] border border-slate-800/80 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Upload Industrial Drawing</h2>
                <p className="mt-1 text-sm text-slate-400">Drop a plant layout or engineering image to start the vision workflow.</p>
              </div>
              <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-300">
                <HiOutlineCamera className="text-xl" />
              </div>
            </div>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-slate-700 bg-slate-950/50 p-8 text-center transition hover:border-emerald-500/70 hover:bg-slate-950">
              <HiOutlinePhoto className="text-4xl text-slate-500" />
              <span className="mt-3 text-base font-medium text-white">{selectedFile ? selectedFile.name : 'Factory_Piping_Diagram.png'}</span>
              <span className="mt-2 text-sm text-slate-500">PNG, JPG, or engineering image upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={(event) => onFileSelect(event.target.files?.[0])} />
            </label>

            {previewUrl && (
              <div className="mt-5 overflow-hidden rounded-[1.2rem] border border-slate-800">
                <img src={previewUrl} alt="Engineering drawing preview" className="h-56 w-full object-cover" />
              </div>
            )}

            <button
              type="button"
              onClick={onAnalyze}
              disabled={!selectedFile || isProcessing}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? 'Analyzing drawing…' : 'Analyze Drawing'}
              <HiOutlineArrowRight className="text-base" />
            </button>

            {error && (
              <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                {error}
              </div>
            )}
          </div>

          <div className="rounded-[1.4rem] border border-slate-800/80 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">AI Vision Engine Active</h2>
                <p className="mt-1 text-sm text-slate-400">The pipeline below mirrors how the system interprets the drawing.</p>
              </div>
              <div className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${source === 'live' ? 'bg-blue-500/10 text-blue-300' : 'bg-amber-500/10 text-amber-300'}`}>
                {source === 'live' ? 'Realtime backend' : 'Demo simulation'}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {pipeline.map((step, index) => {
                const isActive = index === currentStep;
                const isComplete = index < currentStep;
                return (
                  <div key={step.title} className={`rounded-[1rem] border px-4 py-3 transition ${isActive ? 'border-emerald-500/40 bg-emerald-500/10' : isComplete ? 'border-slate-700 bg-slate-950/60' : 'border-slate-800 bg-slate-950/30'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                        {isComplete ? <HiOutlineCheckCircle className="text-lg" /> : <HiOutlineSparkles className="text-lg" />}
                      </div>
                      <div>
                        <div className="font-medium text-white">{step.title}</div>
                        <div className="text-sm text-slate-400">{step.description}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {analysis && (
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-slate-400">
                <HiOutlineCube className="text-lg text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">Detected Components</h2>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {components.map((component) => (
                  <div key={component.name} className="rounded-[1.1rem] border border-slate-800 bg-slate-950/60 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">{component.name}</h3>
                      <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.22em] text-emerald-300">{component.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">Type: {component.type}</p>
                    {component.details && <p className="mt-2 text-sm text-slate-500">{component.details}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-slate-400">
                <HiOutlineLink className="text-lg text-blue-400" />
                <h2 className="text-lg font-semibold text-white">AI Discovered Connections</h2>
              </div>
              <div className="mt-4 space-y-3">
                {relationships.map((relationship) => (
                  <div key={relationship.label} className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
                    <div className="font-medium text-white">{relationship.label}</div>
                    <div className="mt-2 text-sm text-slate-400">{relationship.explanation}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-slate-400">
                <HiOutlineSparkles className="text-lg text-purple-400" />
                <h2 className="text-lg font-semibold text-white">Vision Intelligence Result</h2>
              </div>
              <p className="mt-4 text-sm text-slate-400">{analysis.summary}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Equipment Nodes</div>
                  <div className="mt-2 text-2xl font-semibold text-white">+{integration.nodesAdded || 12}</div>
                </div>
                <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Relationships</div>
                  <div className="mt-2 text-2xl font-semibold text-white">+{integration.relationshipsAdded || 25}</div>
                </div>
                <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Documents Linked</div>
                  <div className="mt-2 text-2xl font-semibold text-white">+{integration.documentsLinked || 5}</div>
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-slate-400">
                <HiOutlineCpuChip className="text-lg text-amber-400" />
                <h2 className="text-lg font-semibold text-white">AI Insight Panel</h2>
              </div>
              <div className="mt-4 space-y-3">
                {insights.map((insight) => (
                  <div key={insight.title} className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
                    <div className="font-semibold text-white">{insight.title}</div>
                    <div className="mt-2 text-sm text-slate-400">{insight.description}</div>
                    <div className="mt-3 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-sm text-slate-300">{insight.recommendation}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
