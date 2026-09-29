import React from 'react';

const DEFAULT_EVENTS = [
  {
    title: 'Risk Identified',
    desc: 'HEMM Dragline DL-204 hoist cable strain detected'
  },
  {
    title: 'Recommendation Generated',
    desc: 'Preventive maintenance suggested'
  },
  {
    title: 'Audit Record Created',
    desc: 'Decision fingerprint stored securely'
  }
];

const AuditTimeline = React.memo(function AuditTimeline({ events = DEFAULT_EVENTS }) {
  return (
    <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <div className="mb-5 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 ring-1 ring-emerald-100">
          <span className="text-sm font-semibold text-emerald-600">AI</span>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-zinc-900">AI Decision Timeline</h2>
          <p className="text-sm text-zinc-600">Audit lineage for the latest decision trace</p>
        </div>
      </div>

      <div className="relative ml-2 pl-6">
        <div className="absolute left-[14px] top-1 h-[calc(100%-0.5rem)] w-px bg-zinc-200" />

        <div className="space-y-5">
          {events.map((event, index) => (
            <div key={event.title} className="relative flex gap-4">
              <div className="absolute -left-[24px] top-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-white shadow-sm">
                {String(index + 1).padStart(2, '0')}
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                <h3 className="text-sm font-semibold text-zinc-900">{event.title}</h3>
                <p className="mt-1 text-sm text-zinc-600">{event.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default AuditTimeline;
