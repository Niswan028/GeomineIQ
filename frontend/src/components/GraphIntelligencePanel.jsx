import {
  HiOutlineArrowRight,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineShieldCheck,
  HiOutlineSparkles
} from 'react-icons/hi2';

export default function GraphIntelligencePanel({ selectedEntity, selectedEdge, dataMode = 'Demo values' }) {
  if (!selectedEntity && !selectedEdge) {
    return (
      <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2 text-slate-400">
          <HiOutlineSparkles className="text-lg text-emerald-400" />
          <span className="text-sm font-semibold uppercase tracking-[0.24em]">Intelligence panel</span>
        </div>
        <p className="mt-4 text-sm leading-7 text-slate-400">
          Click any node to explore its operational profile, or click a relationship to inspect the AI explanation behind that connection.
        </p>
      </div>
    );
  }

  if (selectedEntity) {
    return (
      <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">EQUIPMENT PROFILE</p>
            <h3 className="mt-2 text-xl font-semibold text-white">{selectedEntity.label || 'Entity'}</h3>
          </div>
          <div className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-300">
            {selectedEntity.status || selectedEntity.risk || 'High Risk'}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Operational Status</p>
            <p className="mt-2 text-sm font-semibold text-white">{selectedEntity.status || 'High Risk'}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Connected Documents</p>
            <p className="mt-2 text-sm font-semibold text-white">{selectedEntity.connectedDocuments || selectedEntity.connectedRecords || '17'}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Historical Incidents</p>
            <p className="mt-2 text-sm font-semibold text-white">{selectedEntity.historicalIncidents || '3'}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Maintenance Status</p>
            <p className="mt-2 text-sm font-semibold text-white">{selectedEntity.maintenanceStatus || 'Overdue'}</p>
          </div>
        </div>

        <div className="mt-5 rounded-[1.25rem] border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <HiOutlineShieldCheck className="text-lg text-emerald-400" />
            <span className="text-xs font-semibold uppercase tracking-[0.24em]">AI Insight</span>
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            {selectedEntity.insight || 'Similar failure pattern detected in previous maintenance records.'}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <HiOutlineDocumentText className="text-lg text-blue-400" />
          <span>{dataMode}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 p-5">
      <div className="flex items-center gap-2 text-slate-400">
        <HiOutlineExclamationTriangle className="text-lg text-red-400" />
        <span className="text-sm font-semibold uppercase tracking-[0.24em]">Relationship Explanation</span>
      </div>
      <h3 className="mt-3 text-xl font-semibold text-white">{selectedEdge?.label || 'Linked intelligence pathway'}</h3>
      <div className="mt-4 rounded-[1.25rem] border border-slate-800 bg-slate-950/60 p-4">
        <div className="flex items-center gap-2 text-emerald-300">
          <HiOutlineArrowRight className="text-base" />
          <span className="text-sm font-semibold">AI discovered this connection</span>
        </div>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          {selectedEdge?.description || 'AI discovered connection based on document evidence, historical records and maintenance context.'}
        </p>
      </div>
    </div>
  );
}
