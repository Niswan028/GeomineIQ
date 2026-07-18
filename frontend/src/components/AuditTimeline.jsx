export default function AuditTimeline() {
  const events = [
    {
      title: 'AI Risk Detected',
      desc: 'Pump-04 failure risk identified'
    },
    {
      title: 'Recommendation Generated',
      desc: 'Preventive maintenance suggested'
    },
    {
      title: 'Audit Record Created',
      desc: 'Decision hash stored'
    }
  ];

  return (
    <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="text-xl font-bold text-white">AI Decision History</h2>

      <div className="mt-6 space-y-5">
        {events.map((e, index) => (
          <div key={e.title} className="flex gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
              {index + 1}
            </div>

            <div>
              <h3 className="font-semibold text-white">{e.title}</h3>
              <p className="text-slate-400">{e.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
