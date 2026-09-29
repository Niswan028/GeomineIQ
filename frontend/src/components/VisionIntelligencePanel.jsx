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
  { title: 'Image Received', description: 'Mine plan / geological drawing ingested into workspace.' },
  { title: 'Object Detection', description: 'Bench crests, drill collars, and haul roads recognized.' },
  { title: 'Feature Identification', description: 'Coal seam outcrops, HEMM equipment, and buffer zones labeled.' },
  { title: 'Relationship Extraction', description: 'Spatial proximities and slope clearances inferred.' },
  { title: 'Knowledge Graph Update', description: 'Mine plan layers integrated into operational graph.' }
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
      <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.06)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
              <HiOutlineCpuChip className="text-base" />
              Mine Plan & Geological Vision Intelligence
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-zinc-950 sm:text-4xl">Convert mine plans & geological drawings into operational knowledge</h1>
            <p className="mt-3 max-w-2xl text-zinc-600">
              GeoMineIQ interprets geological maps, mine working plans, borehole litholog diagrams, and HEMM layouts into structured intelligence for faster operational and statutory review.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
            <div className="font-semibold text-zinc-900">Supported inputs</div>
            <div className="mt-1 flex flex-wrap gap-2 text-xs uppercase tracking-[0.22em] text-zinc-500">
              <span className="rounded-full border border-zinc-200 bg-white px-2 py-1">Mine Working Plan</span>
              <span className="rounded-full border border-zinc-200 bg-white px-2 py-1">Geological Outcrop Map</span>
              <span className="rounded-full border border-zinc-200 bg-white px-2 py-1">Borehole Litholog</span>
              <span className="rounded-full border border-zinc-200 bg-white px-2 py-1">HEMM Fleet Layout</span>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[1.4rem] border border-zinc-200 bg-zinc-50 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">Upload Mine Plan or Geological Map</h2>
                <p className="mt-1 text-sm text-zinc-600">Drop an opencast bench layout, borehole plan, or geological section to start the vision workflow.</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <HiOutlineCamera className="text-xl" />
              </div>
            </div>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-zinc-300 bg-white p-8 text-center transition hover:border-emerald-400 hover:bg-emerald-50">
              <HiOutlinePhoto className="text-4xl text-zinc-400" />
              <span className="mt-3 text-base font-medium text-zinc-900">{selectedFile ? selectedFile.name : 'Rajmahal_OCP_Bench_Layout.png'}</span>
              <span className="mt-2 text-sm text-zinc-500">PNG, JPG, or high-res mine plan upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={(event) => onFileSelect(event.target.files?.[0])} />
            </label>

            {previewUrl && (
              <div className="mt-5 overflow-hidden rounded-[1.2rem] border border-zinc-200">
                <img src={previewUrl} alt="Mine plan drawing preview" className="h-56 w-full object-cover" />
              </div>
            )}

            <button
              type="button"
              onClick={onAnalyze}
              disabled={!selectedFile || isProcessing}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400 bg-emerald-100 px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? 'Analyzing drawing…' : 'Analyze Drawing'}
              <HiOutlineArrowRight className="text-base text-emerald-800" />
            </button>

            {error && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                {error}
              </div>
            )}
          </div>

          <div className="rounded-[1.4rem] border border-zinc-200 bg-zinc-50 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">AI Vision Engine Active</h2>
                <p className="mt-1 text-sm text-zinc-600">The pipeline below mirrors how the system interprets the drawing.</p>
              </div>
              <div className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${source === 'live' ? 'bg-sky-50 text-sky-700' : 'bg-amber-50 text-amber-700'}`}>
                {source === 'live' ? 'Realtime backend' : 'Demo simulation'}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {pipeline.map((step, index) => {
                const isActive = index === currentStep;
                const isComplete = index < currentStep;
                return (
                  <div key={step.title} className={`rounded-[1rem] border px-4 py-3 transition ${isActive ? 'border-emerald-300 bg-emerald-50' : isComplete ? 'border-zinc-200 bg-white' : 'border-zinc-200 bg-zinc-50'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-500'}`}>
                        {isComplete ? <HiOutlineCheckCircle className="text-lg" /> : <HiOutlineSparkles className="text-lg" />}
                      </div>
                      <div>
                        <div className="font-medium text-zinc-900">{step.title}</div>
                        <div className="text-sm text-zinc-600">{step.description}</div>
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
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-zinc-600">
                <HiOutlineCube className="text-lg text-emerald-700" />
                <h2 className="text-lg font-semibold text-zinc-900">Detected Components</h2>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {components.map((component) => (
                  <div key={component.name} className="rounded-[1.1rem] border border-zinc-200 bg-zinc-50 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-zinc-900">{component.name}</h3>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] uppercase tracking-[0.22em] text-emerald-700">{component.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-zinc-600">Type: {component.type}</p>
                    {component.details && <p className="mt-2 text-sm text-zinc-500">{component.details}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-zinc-600">
                <HiOutlineLink className="text-lg text-sky-600" />
                <h2 className="text-lg font-semibold text-zinc-900">AI Discovered Connections</h2>
              </div>
              <div className="mt-4 space-y-3">
                {relationships.map((relationship) => (
                  <div key={relationship.label} className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                    <div className="font-medium text-zinc-900">{relationship.label}</div>
                    <div className="mt-2 text-sm text-zinc-600">{relationship.explanation}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-zinc-600">
                <HiOutlineSparkles className="text-lg text-emerald-600" />
                <h2 className="text-lg font-semibold text-zinc-900">Vision Intelligence Result</h2>
              </div>
              <p className="mt-4 text-sm text-zinc-600">{analysis.summary}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Equipment Nodes</div>
                  <div className="mt-2 text-2xl font-semibold text-zinc-900">+{integration.nodesAdded || 12}</div>
                </div>
                <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Relationships</div>
                  <div className="mt-2 text-2xl font-semibold text-zinc-900">+{integration.relationshipsAdded || 25}</div>
                </div>
                <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                  <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Documents Linked</div>
                  <div className="mt-2 text-2xl font-semibold text-zinc-900">+{integration.documentsLinked || 5}</div>
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 text-zinc-600">
                <HiOutlineCpuChip className="text-lg text-amber-600" />
                <h2 className="text-lg font-semibold text-zinc-900">AI Insight Panel</h2>
              </div>
              <div className="mt-4 space-y-3">
                {insights.map((insight) => (
                  <div key={insight.title} className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                    <div className="font-semibold text-zinc-900">{insight.title}</div>
                    <div className="mt-2 text-sm text-zinc-600">{insight.description}</div>
                    <div className="mt-3 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700">{insight.recommendation}</div>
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
