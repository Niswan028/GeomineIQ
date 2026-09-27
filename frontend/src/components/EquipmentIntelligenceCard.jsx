import {
  HiOutlineBell,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineSparkles,
  HiOutlineClipboardDocument
} from 'react-icons/hi2';

const stateStyles = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  yellow: 'border-amber-200 bg-amber-50 text-amber-700',
  orange: 'border-orange-200 bg-orange-50 text-orange-700',
  red: 'border-red-200 bg-red-50 text-red-700'
};

function StatusBadge({ state }) {
  const label = {
    green: 'Normal Operation',
    yellow: 'Attention Required',
    orange: 'Maintenance Recommended',
    red: 'Critical Risk'
  }[state] || 'Normal Operation';

  return (
    <div className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${stateStyles[state] || stateStyles.green}`}>
      {label}
    </div>
  );
}

export default function EquipmentIntelligenceCard({ equipment }) {
  if (!equipment) {
    return (
      <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
        Select an asset to reveal the digital twin intelligence panel.
      </div>
    );
  }

  const riskScore = equipment.riskScore || 72;
  const healthLabel = equipment.healthStatus || 'High Risk';

  return (
    <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.05)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Equipment Intelligence</p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-900">{equipment.name}</h2>
          <p className="mt-2 text-sm text-zinc-600">Asset ID: {equipment.assetId || equipment.id}</p>
        </div>
        <StatusBadge state={equipment.state} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Health Status</div>
          <div className="mt-2 text-xl font-semibold text-zinc-900">{healthLabel}</div>
        </div>
        <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Risk Score</div>
          <div className="mt-2 text-xl font-semibold text-zinc-900">{riskScore}%</div>
        </div>
        <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Connected Documents</div>
          <div className="mt-2 text-xl font-semibold text-zinc-900">{equipment.connectedDocuments || 17}</div>
        </div>
        <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Previous Incidents</div>
          <div className="mt-2 text-xl font-semibold text-zinc-900">{equipment.previousIncidents || 3}</div>
        </div>
      </div>

      <div className="mt-6 rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
        <div className="flex items-center gap-2 text-zinc-600">
          <HiOutlineBell className="text-lg text-amber-600" />
          <span className="font-semibold text-zinc-900">Maintenance</span>
        </div>
        <p className="mt-3 text-sm text-zinc-700">{equipment.maintenanceStatus || 'Overdue'}</p>
      </div>

      <div className="mt-6 rounded-[1rem] border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center gap-2 text-emerald-700">
          <HiOutlineSparkles className="text-lg" />
          <span className="font-semibold">AI Recommendation</span>
        </div>
        <p className="mt-2 text-sm text-emerald-900">{equipment.recommendation || 'Schedule preventive inspection.'}</p>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
          <div className="flex items-center gap-2 text-zinc-600">
            <HiOutlineDocumentText className="text-lg text-sky-600" />
            <span className="font-semibold text-zinc-900">Evidence Sources</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-zinc-700">
            <li>Maintenance records</li>
            <li>Incident history</li>
            <li>Compliance rules</li>
          </ul>
        </div>
        <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
          <div className="flex items-center gap-2 text-zinc-600">
            <HiOutlineClipboardDocument className="text-lg text-emerald-600" />
            <span className="font-semibold text-zinc-900">Operational Insight</span>
          </div>
          <p className="mt-3 text-sm text-zinc-700">{equipment.insight || 'The asset is connected to a high-impact process chain with a recent reliability deviation.'}</p>
        </div>
      </div>
    </div>
  );
}
