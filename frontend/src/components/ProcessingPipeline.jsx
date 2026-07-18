export default function ProcessingPipeline({ activeStep = 0 }) {
  const steps = [
    'Document Upload',
    'AI Text Extraction',
    'Entity Recognition',
    'Knowledge Graph Creation',
    'Risk Intelligence'
  ];

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="mb-6 text-xl font-bold text-white">AI Processing Pipeline</h2>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-4">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${
                index <= activeStep ? 'bg-green-500 text-black' : 'bg-slate-700 text-white'
              }`}
            >
              {index + 1}
            </div>

            <div>
              <p className="font-medium text-white">{step}</p>
              {index <= activeStep && <p className="text-sm text-green-400">Completed</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
