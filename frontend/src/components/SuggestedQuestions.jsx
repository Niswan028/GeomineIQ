import React from 'react';
import { HiOutlineArrowRight } from 'react-icons/hi2';

const QUESTIONS = [
  {
    q: "What was SECL's raw coal production and target achievement for FY 2024-25?",
    category: 'Parliamentary Production Inquiry'
  },
  {
    q: 'What are the coal seam thicknesses, ash %, and GCV for borehole CMPDI/JHR/BH-204?',
    category: 'Geological Litholog & Stratigraphy'
  },
  {
    q: 'What is the CAAQM PM10 ambient air quality monitoring status at Gevra opencast project?',
    category: 'Statutory Environmental Clearance'
  },
  {
    q: 'Which Coal India subsidiaries met or exceeded their production targets in FY 2024-25?',
    category: 'Subsidiary Comparative Analysis'
  }
];

function SuggestedQuestions({ onSelect }) {
  return (
    <div className="mb-6 grid gap-3 md:grid-cols-2">
      {QUESTIONS.map((item) => (
        <button
          key={item.q}
          onClick={() => onSelect(item.q)}
          className="group rounded-2xl border border-zinc-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-500/50 hover:bg-emerald-50/40 hover:shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                {item.category}
              </span>
              <p className="mt-1 text-sm font-semibold text-zinc-900 group-hover:text-emerald-950">
                {item.q}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2 text-zinc-400 transition group-hover:border-emerald-200 group-hover:bg-emerald-100/60 group-hover:text-emerald-700">
              <HiOutlineArrowRight className="text-sm" />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

export default React.memo(SuggestedQuestions);

