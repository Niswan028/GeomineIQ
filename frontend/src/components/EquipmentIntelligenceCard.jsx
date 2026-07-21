import {
  HiOutlineBell,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineSparkles,
  HiOutlineClipboardDocument
} from 'react-icons/hi2';

const stateStyles = {
  green: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
  yellow: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
  orange: 'border-orange-500/20 bg-orange-500/10 text-orange-300',
  red: 'border-red-500/20 bg-red-500/10 text-red-300'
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
      <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-6 text-sm text-slate-400">
        Select an asset to reveal the digital twin intelligence panel.
      </div>
    );
  }

  const riskScore = equipment.riskScore || 72;
  const healthLabel = equipment.healthStatus || 'High Risk';

  return (
    <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.28)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Equipment Intelligence</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{equipment.name}</h2>
          <p className="mt-2 text-sm text-slate-400">Asset ID: {equipment.assetId || equipment.id}</p>
        </div>
        <StatusBadge state={equipment.state} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Health Status</div>
          <div className="mt-2 text-xl font-semibold text-white">{healthLabel}</div>
        </div>
        <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Risk Score</div>
          <div className="mt-2 text-xl font-semibold text-white">{riskScore}%</div>
        </div>
        <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Connected Documents</div>
          <div className="mt-2 text-xl font-semibold text-white">{equipment.connectedDocuments || 17}</div>
        </div>
        <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Previous Incidents</div>
          <div className="mt-2 text-xl font-semibold text-white">{equipment.previousIncidents || 3}</div>
        </div>
      </div>

      <div className="mt-6 rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
        <div className="flex items-center gap-2 text-slate-400">
          <HiOutlineBell className="text-lg text-amber-400" />
          <span className="font-semibold text-white">Maintenance</span>
        </div>
        <p className="mt-3 text-sm text-slate-400">{equipment.maintenanceStatus || 'Overdue'}</p>
      </div>

      <div className="mt-6 rounded-[1rem] border border-emerald-500/20 bg-emerald-500/10 p-4">
        <div className="flex items-center gap-2 text-emerald-300">
          <HiOutlineSparkles className="text-lg" />
          <span className="font-semibold">AI Recommendation</span>
        </div>
        <p className="mt-2 text-sm text-emerald-100">{equipment.recommendation || 'Schedule preventive inspection.'}</p>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <HiOutlineDocumentText className="text-lg text-blue-400" />
            <span className="font-semibold text-white">Evidence Sources</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li>Maintenance records</li>
            <li>Incident history</li>
            <li>Compliance rules</li>
          </ul>
        </div>
        <div className="rounded-[1rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <HiOutlineClipboardDocument className="text-lg text-purple-400" />
            <span className="font-semibold text-white">Operational Insight</span>
          </div>
          <p className="mt-3 text-sm text-slate-400">{equipment.insight || 'The asset is connected to a high-impact process chain with a recent reliability deviation.'}</p>
        </div>
      </div>
    </div>
  );
}
