import React from 'react';

function ComplianceScore() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <p className="text-sm text-zinc-500">Compliance Health Score</p>
      <h2 className="mt-3 text-4xl font-bold text-emerald-600">86%</h2>
      <p className="mt-3 text-sm text-zinc-700">
        Most requirements satisfied. 3 improvement areas detected.
      </p>
    </div>
  );
}

export default React.memo(ComplianceScore);
