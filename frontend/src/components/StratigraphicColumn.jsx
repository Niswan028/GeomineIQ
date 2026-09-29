import React, { useState, useMemo } from 'react';
import {
  HiOutlineCube,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineInformationCircle,
  HiOutlineSparkles,
  HiOutlineTable
} from 'react-icons/hi';

const DEFAULT_SEAMS = [
  { seam: 'Seam-XVIII', depthFromM: 42.50,  depthToM: 46.80,  thicknessM: 4.30, ashPct: 18.2, moisturePct: 3.8, gcvKcalKg: 5940, grade: 'G3', lithology: 'Clean Bituminous Coal' },
  { seam: 'Seam-XVII',  depthFromM: 78.20,  depthToM: 83.90,  thicknessM: 5.70, ashPct: 22.4, moisturePct: 4.1, gcvKcalKg: 5420, grade: 'G5', lithology: 'Semi-coking Coal' },
  { seam: 'Seam-XVI',   depthFromM: 115.10, depthToM: 122.40, thicknessM: 7.30, ashPct: 26.8, moisturePct: 4.5, gcvKcalKg: 4980, grade: 'G7', lithology: 'Non-coking Coal' },
  { seam: 'Seam-XV',    depthFromM: 160.00, depthToM: 168.50, thicknessM: 8.50, ashPct: 31.5, moisturePct: 5.2, gcvKcalKg: 4350, grade: 'G9', lithology: 'Power Grade Coal' },
  { seam: 'Seam-XIV',   depthFromM: 210.30, depthToM: 216.00, thicknessM: 5.70, ashPct: 38.0, moisturePct: 5.8, gcvKcalKg: 3750, grade: 'G11', lithology: 'High Ash Thermal Coal' }
];

const GRADE_COLORS = {
  G1: 'bg-emerald-600 text-white',
  G2: 'bg-emerald-700 text-white',
  G3: 'bg-teal-700 text-white',
  G4: 'bg-cyan-700 text-white',
  G5: 'bg-blue-700 text-white',
  G6: 'bg-indigo-700 text-white',
  G7: 'bg-purple-700 text-white',
  G8: 'bg-fuchsia-700 text-white',
  G9: 'bg-amber-600 text-white',
  G10: 'bg-amber-700 text-white',
  G11: 'bg-orange-700 text-white',
  G12: 'bg-rose-700 text-white'
};

export default function StratigraphicColumn({
  boreholeId = 'CMPDI/JHR/BH-204',
  block = 'Jharia Coalfield, Sector-VII',
  collarElevation = '218.45 m MSL',
  coordinates = '23°47\'15" N, 86°24\'40" E',
  coreRecovery = '92.4% (Barakar Sandstone)',
  seams = DEFAULT_SEAMS
}) {
  const [activeSeam, setActiveSeam] = useState(seams[0] || null);
  const [viewMode, setViewMode] = useState('column'); // 'column' | 'table'

  const maxDepth = useMemo(() => {
    if (!seams || seams.length === 0) return 230;
    const deepest = Math.max(...seams.map(s => s.depthToM));
    return Math.ceil((deepest + 15) / 20) * 20; // round up to multiple of 20
  }, [seams]);

  // Construct complete stratigraphic column including interburden layers
  const fullColumnLayers = useMemo(() => {
    const layers = [];
    let currentDepth = 0;

    const sortedSeams = [...seams].sort((a, b) => a.depthFromM - b.depthFromM);

    sortedSeams.forEach((seam, idx) => {
      // Interburden / Overburden sandstone above seam
      if (seam.depthFromM > currentDepth) {
        layers.push({
          type: 'overburden',
          label: idx === 0 ? 'Overburden (Barakar Sandstone)' : `Interburden Sandstone / Shale`,
          fromM: currentDepth,
          toM: seam.depthFromM,
          thicknessM: Math.round((seam.depthFromM - currentDepth) * 100) / 100,
          color: idx === 0 ? 'bg-amber-100 border-amber-200 text-amber-900' : 'bg-slate-200/90 border-slate-300 text-slate-700'
        });
      }
      // Coal Seam
      layers.push({
        type: 'coal',
        label: seam.seam,
        fromM: seam.depthFromM,
        toM: seam.depthToM,
        thicknessM: seam.thicknessM,
        color: 'bg-zinc-950 border-zinc-800 text-amber-400 font-bold',
        data: seam
      });
      currentDepth = seam.depthToM;
    });

    // Basal basement stratum below bottom seam
    if (currentDepth < maxDepth) {
      layers.push({
        type: 'overburden',
        label: 'Basement Barakar Sandstone',
        fromM: currentDepth,
        toM: maxDepth,
        thicknessM: Math.round((maxDepth - currentDepth) * 100) / 100,
        color: 'bg-amber-100 border-amber-200 text-amber-900'
      });
    }

    return layers;
  }, [seams, maxDepth]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      {/* Header & Metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-600 animate-pulse" />
            <h3 className="text-base font-bold text-slate-900">
              2D Stratigraphic Borehole Litholog Visualizer
            </h3>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
              CMPDI RI-II Certified
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Automated vertical drill-hole cross-section reconstructed from scanned borehole logs.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            onClick={() => setViewMode('column')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
              viewMode === 'column'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            2D Drill Column
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
              viewMode === 'table'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Seams Table
          </button>
        </div>
      </div>

      {/* Borehole Parameter Strip */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-xl bg-slate-50/80 p-3 border border-slate-200/80 text-[11px]">
        <div>
          <span className="text-slate-400 block font-medium">Borehole ID</span>
          <span className="font-bold text-slate-800">{boreholeId}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Sector & Block</span>
          <span className="font-bold text-slate-800 truncate block">{block}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Collar Elevation / GPS</span>
          <span className="font-bold text-slate-800 truncate block">{collarElevation}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Core Recovery Rate</span>
          <span className="font-bold text-emerald-700">{coreRecovery}</span>
        </div>
      </div>

      {viewMode === 'column' ? (
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Stratigraphic Vertical Column Section */}
          <div className="lg:col-span-6 flex gap-4">
            {/* Depth Scale (Y-Axis in meters) */}
            <div className="flex flex-col justify-between py-2 text-[10px] font-mono font-semibold text-slate-400 w-12 text-right pr-2 border-r border-slate-200 select-none">
              <span>0.0 m</span>
              <span>50.0 m</span>
              <span>100.0 m</span>
              <span>150.0 m</span>
              <span>200.0 m</span>
              <span>{maxDepth}.0 m</span>
            </div>

            {/* The Visual Drill Column */}
            <div className="flex-1 flex flex-col rounded-xl overflow-hidden border-2 border-slate-300 shadow-inner min-h-[380px] relative bg-slate-100">
              {fullColumnLayers.map((layer, index) => {
                const heightPercent = Math.max(4, ((layer.toM - layer.fromM) / maxDepth) * 100);
                const isSelected = layer.type === 'coal' && activeSeam?.seam === layer.label;

                if (layer.type === 'coal') {
                  return (
                    <div
                      key={index}
                      onClick={() => setActiveSeam(layer.data)}
                      style={{ height: `${heightPercent}%` }}
                      className={`relative flex items-center justify-between px-3 cursor-pointer transition-all border-y border-zinc-700 ${layer.color} ${
                        isSelected ? 'ring-2 ring-emerald-400 z-10 brightness-110' : 'hover:brightness-125'
                      }`}
                      title={`${layer.label}: ${layer.fromM}m - ${layer.toM}m (${layer.thicknessM}m)`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
                        <span className="text-[11px] font-black tracking-wider text-amber-300">
                          {layer.label}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-zinc-300 shrink-0">
                        {layer.thicknessM.toFixed(1)}m ({layer.fromM.toFixed(1)}m - {layer.toM.toFixed(1)}m)
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={index}
                    style={{ height: `${heightPercent}%` }}
                    className={`flex items-center justify-between px-3 border-y border-dashed border-slate-300/60 ${layer.color} opacity-80`}
                  >
                    <span className="text-[9px] font-medium text-slate-600 truncate">
                      {layer.label}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 shrink-0">
                      {layer.thicknessM.toFixed(1)}m
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Seam Inspector Panel */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            {activeSeam ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                <div className="flex items-center justify-between border-b border-emerald-200/80 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-3 w-3 rounded-full bg-zinc-950 ring-2 ring-amber-400" />
                    <h4 className="text-sm font-black text-slate-900">
                      {activeSeam.seam} Stratigraphic Analysis
                    </h4>
                  </div>
                  <span className={`rounded-md px-2 py-0.5 text-xs font-black shadow-xs ${GRADE_COLORS[activeSeam.grade] || 'bg-slate-700 text-white'}`}>
                    Grade: {activeSeam.grade}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Depth Interval</span>
                    <span className="text-slate-900 font-bold font-mono">
                      {activeSeam.depthFromM.toFixed(2)} m &rarr; {activeSeam.depthToM.toFixed(2)} m
                    </span>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Seam Thickness</span>
                    <span className="text-slate-900 font-bold font-mono">
                      {activeSeam.thicknessM.toFixed(2)} meters
                    </span>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Gross Calorific Value (GCV)</span>
                    <span className="text-emerald-700 font-black font-mono">
                      {activeSeam.gcvKcalKg} kcal/kg
                    </span>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-100 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Ash & Moisture Content</span>
                    <span className="text-slate-800 font-bold font-mono">
                      Ash: {activeSeam.ashPct}% | Moist: {activeSeam.moisturePct}%
                    </span>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-white/80 p-2.5 border border-emerald-200/60 text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-800">Geological Lithology: </span>
                  {activeSeam.lithology || 'Barakar formation coal seam with intermittent carbonaceous shale bands.'}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
                Click on any coal seam in the vertical drill column to inspect chemical properties and depth metrics.
              </div>
            )}

            {/* Quick Seam Selector Buttons */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Quick Seam Jump
              </p>
              <div className="flex flex-wrap gap-1.5">
                {seams.map(s => (
                  <button
                    key={s.seam}
                    onClick={() => setActiveSeam(s)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      activeSeam?.seam === s.seam
                        ? 'bg-zinc-900 text-amber-300 ring-2 ring-amber-400 shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {s.seam} ({s.grade})
                  </button>
                ))}
              </div>
            </div>

            {/* Lithological Legend */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-[11px]">
              <span className="font-bold text-slate-700 block mb-1.5">Lithological Legend</span>
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-zinc-950 border border-amber-400 inline-block" />
                  <span>Coal Seam (Bituminous)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-300 inline-block" />
                  <span>Barakar Sandstone</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-slate-300 border border-slate-400 inline-block" />
                  <span>Carbonaceous Shale</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-emerald-600 inline-block" />
                  <span>Core Recovery (92.4%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Seams Table View */
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5">Coal Seam</th>
                <th className="px-3 py-2.5">Depth From (m)</th>
                <th className="px-3 py-2.5">Depth To (m)</th>
                <th className="px-3 py-2.5">Thickness (m)</th>
                <th className="px-3 py-2.5">Ash %</th>
                <th className="px-3 py-2.5">Moisture %</th>
                <th className="px-3 py-2.5">GCV (kcal/kg)</th>
                <th className="px-3 py-2.5">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {seams.map((s, idx) => (
                <tr
                  key={s.seam}
                  onClick={() => { setActiveSeam(s); setViewMode('column'); }}
                  className={`cursor-pointer transition hover:bg-emerald-50/50 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}
                >
                  <td className="px-3 py-2 font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-zinc-950" />
                    {s.seam}
                  </td>
                  <td className="px-3 py-2 font-mono">{s.depthFromM.toFixed(2)}</td>
                  <td className="px-3 py-2 font-mono">{s.depthToM.toFixed(2)}</td>
                  <td className="px-3 py-2 font-bold font-mono text-emerald-700">{s.thicknessM.toFixed(2)}</td>
                  <td className="px-3 py-2 font-mono">{s.ashPct}%</td>
                  <td className="px-3 py-2 font-mono">{s.moisturePct}%</td>
                  <td className="px-3 py-2 font-bold font-mono text-slate-900">{s.gcvKcalKg}</td>
                  <td className="px-3 py-2">
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${GRADE_COLORS[s.grade] || 'bg-slate-700 text-white'}`}>
                      {s.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
