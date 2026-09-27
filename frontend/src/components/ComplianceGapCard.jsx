import React from 'react';

function ComplianceGapCard() {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
      <h3 className="font-semibold text-rose-700">Compliance Gap Found</h3>
      <p className="mt-2 text-sm text-rose-600">Missing preventive maintenance documentation.</p>

      <div className="mt-3 text-xs text-rose-500">
        AI Recommendation: Create scheduled inspection records.
      </div>
    </div>
  );
}

export default React.memo(ComplianceGapCard);
