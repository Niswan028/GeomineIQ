import { Link } from 'react-router-dom';
import { HiOutlineCpuChip, HiOutlineExclamationTriangle, HiOutlineDocumentText, HiOutlineShieldCheck } from 'react-icons/hi2';

export default function EquipmentIntelligence({ equipment = 'HEMM Dragline DL-204', onClose }) {
  const assetId = typeof equipment === 'string' ? equipment : equipment?.name || equipment?.assetId || equipment?.id || 'DL-204';
  const displayName = typeof equipment === 'string' ? equipment : equipment?.name || 'HEMM Dragline DL-204';
  return (
    <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">HEMM Fleet Profile</p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-900">{displayName}</h3>
          <p className="mt-2 text-sm text-zinc-600">SECL Gevra Opencast Project · Overburden Bench #3</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 transition hover:border-emerald-300 hover:text-emerald-700">
            Close
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-emerald-700">
            <HiOutlineCpuChip className="text-lg" />
            <span className="text-sm font-semibold uppercase tracking-[0.24em]">Health Score</span>
          </div>
          <p className="mt-3 text-4xl font-semibold text-zinc-900">72%</p>
          <p className="mt-2 text-sm text-zinc-600">Wear pattern indicates elevated outer strand elongation on hoist wire rope.</p>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-red-600">
            <HiOutlineExclamationTriangle className="text-lg" />
            <span className="text-sm font-semibold uppercase tracking-[0.24em]">Risk</span>
          </div>
          <p className="mt-3 text-4xl font-semibold text-zinc-900">High</p>
          <p className="mt-2 text-sm text-zinc-600">Failure probability increased due to overdue 500-hour DGMS wire rope inspection.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link to={`/equipment/${encodeURIComponent(assetId)}`} className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100">
          Open full intelligence profile
        </Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-amber-700">
            <HiOutlineDocumentText className="text-lg" />
            <span className="text-sm font-semibold uppercase tracking-[0.24em]">Failure History</span>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-zinc-700">
            <li>2024 · Hoist rope surface micro-fracture during heavy monsoon bench extraction</li>
            <li>2025 · Hydraulic crowd motor pressure spike resolved via filter replacement</li>
            <li>2026 · Bucket shear pin deformation noted during 500-hr shift overhaul</li>
          </ul>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-emerald-700">
            <HiOutlineShieldCheck className="text-lg" />
            <span className="text-sm font-semibold uppercase tracking-[0.24em]">DGMS Statutory Action</span>
          </div>
          <p className="mt-4 text-sm leading-7 text-zinc-700">
            Initiate ultrasonic NDT testing on boom hoist rope and calibrate hydraulic tensioners under CMR 2017 Reg 181.
          </p>
          <div className="mt-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600">
            Connected Documents: 6 · DGMS Statutory Action: Overhaul due within 48 operating hours
          </div>
        </div>
      </div>
    </div>
  );
}
