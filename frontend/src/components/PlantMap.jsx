import { HiOutlineCube, HiOutlineExclamationCircle } from 'react-icons/hi2';

const stateColors = {
  green: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  yellow: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  orange: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  red: 'border-red-500/40 bg-red-500/15 text-red-300'
};

export default function PlantMap({ equipment, selectedEquipment, onSelect, heatmap }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-800/80 bg-[#020617] p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Factory Floor</h2>
          <p className="text-sm text-slate-400">Interactive facility map with linked health intelligence.</p>
        </div>
        <div className="rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs uppercase tracking-[0.24em] text-slate-400">
          Digital Twin
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[1.4rem] border border-slate-800 bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.09),_transparent_45%),linear-gradient(135deg,_rgba(15,23,42,0.95),_rgba(2,6,23,1))] p-4">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="relative grid gap-4 xl:grid-cols-[1fr_1fr]">
          <div className="rounded-[1.25rem] border border-slate-800/80 bg-slate-950/60 p-5">
            <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
              <HiOutlineCube className="text-emerald-400" />
              Zone A
            </div>
            <div className="space-y-3">
              {equipment.filter((item) => item.zone === 'Zone A').map((item) => (
                <button key={item.id} type="button" onClick={() => onSelect(item)} className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${selectedEquipment?.id === item.id ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/70'}`}>
                  <div>
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="text-sm text-slate-400">{item.assetId}</div>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${stateColors[item.state] || stateColors.green}`}>{item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Maintenance' : item.state === 'yellow' ? 'Attention' : 'Normal'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[1.25rem] border border-slate-800/80 bg-slate-950/60 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
                <HiOutlineCube className="text-amber-400" />
                Zone B
              </div>
              <div className="space-y-3">
                {equipment.filter((item) => item.zone === 'Zone B').map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelect(item)} className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${selectedEquipment?.id === item.id ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/70'}`}>
                    <div>
                      <div className="font-semibold text-white">{item.name}</div>
                      <div className="text-sm text-slate-400">{item.assetId}</div>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${stateColors[item.state] || stateColors.green}`}>{item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Maintenance' : item.state === 'yellow' ? 'Attention' : 'Normal'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[1.25rem] border border-slate-800/80 bg-slate-950/60 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
                <HiOutlineExclamationCircle className="text-red-400" />
                Zone C
              </div>
              <div className="space-y-3">
                {equipment.filter((item) => item.zone === 'Zone C').map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelect(item)} className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${selectedEquipment?.id === item.id ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/70'}`}>
                    <div>
                      <div className="font-semibold text-white">{item.name}</div>
                      <div className="text-sm text-slate-400">{item.assetId}</div>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${stateColors[item.state] || stateColors.green}`}>{item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Maintenance' : item.state === 'yellow' ? 'Attention' : 'Normal'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[1rem] border border-slate-800/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-400">
          <span className="font-semibold text-white">Heatmap</span>
          {Object.entries(heatmap || {}).map(([zone, risk]) => (
            <span key={zone} className="rounded-full border border-slate-700 px-2.5 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
              {zone}: {risk}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
