import React from 'react';
import { HiOutlineCube, HiOutlineExclamationCircle } from 'react-icons/hi2';

const stateColors = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  yellow: 'border-amber-200 bg-amber-50 text-amber-700',
  orange: 'border-orange-200 bg-orange-50 text-orange-700',
  red: 'border-red-200 bg-red-50 text-red-700'
};

function PlantMap({ equipment, selectedEquipment, onSelect, heatmap }) {
  return (
    <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Mine Operations & HEMM Fleet Layout</h2>
          <p className="text-sm text-zinc-600">Spatial telemetry and statutory health monitoring of Heavy Earth Moving Machinery.</p>
        </div>
        <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs uppercase tracking-[0.24em] text-zinc-600">
          Mine Twin
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[1.4rem] border border-zinc-200 bg-[radial-gradient(circle_at_top_left,_rgba(0,168,107,0.08),_transparent_45%),linear-gradient(135deg,_rgba(255,255,255,1),_rgba(244,247,245,1))] p-4">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="relative grid gap-4 xl:grid-cols-[1fr_1fr]">
          <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
            <div className="mb-4 flex items-center gap-2 text-sm text-zinc-600 font-bold">
              <HiOutlineCube className="text-emerald-700" />
              Pit Bench 3 (Overburden Stripping)
            </div>
            <div className="space-y-3">
              {equipment.filter((item) => item.zone === 'Zone A').map((item) => (
                <button key={item.id} type="button" onClick={() => onSelect(item)} className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${selectedEquipment?.id === item.id ? 'border-emerald-300 bg-emerald-50' : 'border-zinc-200 bg-white'}`}>
                  <div>
                    <div className="font-semibold text-zinc-900">{item.name}</div>
                    <div className="text-sm text-zinc-600">{item.assetId}</div>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${stateColors[item.state] || stateColors.green}`}>{item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Maintenance' : item.state === 'yellow' ? 'Attention' : 'Normal'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm text-zinc-600 font-bold">
                <HiOutlineCube className="text-amber-700" />
                Coal Seam Working Face (Seams XIV-XVIII)
              </div>
              <div className="space-y-3">
                {equipment.filter((item) => item.zone === 'Zone B').map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelect(item)} className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${selectedEquipment?.id === item.id ? 'border-emerald-300 bg-emerald-50' : 'border-zinc-200 bg-white'}`}>
                    <div>
                      <div className="font-semibold text-zinc-900">{item.name}</div>
                      <div className="text-sm text-zinc-600">{item.assetId}</div>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${stateColors[item.state] || stateColors.green}`}>{item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Maintenance' : item.state === 'yellow' ? 'Attention' : 'Normal'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm text-zinc-600 font-bold">
                <HiOutlineExclamationCircle className="text-red-600" />
                Coal Handling Plant (CHP) & Siding
              </div>
              <div className="space-y-3">
                {equipment.filter((item) => item.zone === 'Zone C').map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelect(item)} className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${selectedEquipment?.id === item.id ? 'border-emerald-300 bg-emerald-50' : 'border-zinc-200 bg-white'}`}>
                    <div>
                      <div className="font-semibold text-zinc-900">{item.name}</div>
                      <div className="text-sm text-zinc-600">{item.assetId}</div>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${stateColors[item.state] || stateColors.green}`}>{item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Maintenance' : item.state === 'yellow' ? 'Attention' : 'Normal'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[1rem] border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
          <span className="font-semibold text-zinc-900">Heatmap</span>
          {Object.entries(heatmap || {}).map(([zone, risk]) => (
            <span key={zone} className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs uppercase tracking-[0.24em] text-zinc-600">
              {zone}: {risk}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default React.memo(PlantMap);

