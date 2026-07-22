export default function ProcessingPipeline({ activeStep = 0 }) {
  const steps = [
    'Document Upload',
    'AI Text Extraction',
    'Entity Recognition',
    'Knowledge Graph Creation',
    'Risk Intelligence'
  ];

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-xl font-bold text-zinc-900">AI Processing Pipeline</h2>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-4">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${index <= activeStep ? 'bg-emerald-600 text-white' : 'bg-zinc-200 text-zinc-700'
                }`}
            >
              {index + 1}
            </div>

            <div>
              <p className="font-medium text-zinc-900">{step}</p>
              {index <= activeStep && <p className="text-sm text-emerald-600">Completed</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
