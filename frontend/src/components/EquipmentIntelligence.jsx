import { Link } from 'react-router-dom';
import { HiOutlineCpuChip, HiOutlineExclamationTriangle, HiOutlineDocumentText, HiOutlineShieldCheck } from 'react-icons/hi2';

export default function EquipmentIntelligence({ equipment = 'Hydraulic Pump P-204', onClose }) {
  const assetId = typeof equipment === 'string' ? equipment : equipment?.name || equipment?.id || 'Pump-04';
  return (
    <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Equipment Profile</p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-900">{equipment}</h3>
          <p className="mt-2 text-sm text-zinc-600">Automotive manufacturing plant · hydraulic circulation line</p>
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
          <p className="mt-2 text-sm text-zinc-600">Wear pattern indicates elevated degradation on the bearing assembly.</p>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-red-600">
            <HiOutlineExclamationTriangle className="text-lg" />
            <span className="text-sm font-semibold uppercase tracking-[0.24em]">Risk</span>
          </div>
          <p className="mt-3 text-4xl font-semibold text-zinc-900">High</p>
          <p className="mt-2 text-sm text-zinc-600">Failure probability increased due to delayed maintenance.</p>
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
            <li>2024 · Bearing failure during peak production window</li>
            <li>2025 · Minor leakage issue traced to seal wear</li>
            <li>2026 · Overheating detected during inspection cycle</li>
          </ul>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
          <div className="flex items-center gap-2 text-emerald-700">
            <HiOutlineShieldCheck className="text-lg" />
            <span className="text-sm font-semibold uppercase tracking-[0.24em]">Recommendation</span>
          </div>
          <p className="mt-4 text-sm leading-7 text-zinc-700">
            Replace the bearing assembly before the next production cycle and verify the related maintenance checklist.
          </p>
          <div className="mt-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600">
            Connected Documents: 18 · AI Prediction: Maintenance required within 48 hours
          </div>
        </div>
      </div>
    </div>
  );
}
