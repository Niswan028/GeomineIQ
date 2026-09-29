import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  HiOutlineGlobeAsiaAustralia,
  HiOutlineMapPin,
  HiOutlineDocumentText,
  HiOutlineScale,
  HiOutlineShieldCheck,
  HiOutlineCube,
  HiOutlineTruck,
  HiOutlineSparkles,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineChevronRight
} from 'react-icons/hi2';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const stateColors = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  yellow: 'border-amber-200 bg-amber-50 text-amber-700',
  orange: 'border-orange-200 bg-orange-50 text-orange-700',
  red: 'border-red-200 bg-red-50 text-red-700'
};

const DEFAULT_COALFIELDS = [
  {
    id: 'cf-jharia',
    name: 'Jharia Coalfield (Sector-VII)',
    subsidiary: 'BCCL',
    subsidiaryFullName: 'Bharat Coking Coal Limited',
    regionalInstitute: 'CMPDI RI-II (Dhanbad, Jharkhand)',
    coordinates: { lat: 23.7875, lng: 86.4111, formatted: '23°47\'15" N, 86°24\'40" E' },
    elevation: '218.45 m MSL',
    keyAssets: ['Borehole CMPDI/JHR/BH-204', 'Barakar Seams XIV-XVIII'],
    provedReservesMT: 14.85,
    annualProductionMT: 40.2,
    targetMT: 41.5,
    achievementPct: 96.87,
    strippingRatio: 1.48,
    status: 'ACTIVE_EXPLORATION',
    primaryCoalGrade: 'Coking / High GCV (G3 - G7)',
    linkedDocuments: [
      { name: 'cmpdi_borehole_scanned.pdf', type: 'Archival Scanned Litholog', pageCount: 1 },
      { name: 'parliamentary_coal_inquiry_reply.pdf', type: 'Parliamentary Starred Inquiry', pageCount: 2 }
    ],
    description: 'Premier coking coal basin of India. CMPDI RI-II exploration borehole BH-204 established 14.85 MT proved extractable reserves across 5 workable Barakar coal seams.',
    svgX: 470,
    svgY: 260
  },
  {
    id: 'cf-gevra',
    name: 'Gevra & Korba Coalfield',
    subsidiary: 'SECL',
    subsidiaryFullName: 'South Eastern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-V (Bilaspur, Chhattisgarh)',
    coordinates: { lat: 22.3383, lng: 82.5867, formatted: '22°20\'18" N, 82°35\'12" E' },
    elevation: '294.00 m MSL',
    keyAssets: ['Gevra Opencast Project', 'Dipka OC', 'Kusmunda OC', 'Dragline DL-204'],
    provedReservesMT: 105.4,
    annualProductionMT: 178.5,
    targetMT: 182.0,
    achievementPct: 98.08,
    strippingRatio: 1.48,
    status: 'ACTIVE_EXCAVATION',
    primaryCoalGrade: 'Non-Coking Power Grade (G11 - G13)',
    linkedDocuments: [
      { name: 'secl_environmental_notice.jpg', type: 'Statutory Notice Scan', pageCount: 1 },
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Largest opencast coal mining complex in Asia. Deploys mega-class Draglines (56m3) and Electric Rope Shovels. Subject to strict DGMS and MoEF&CC environmental compliance.',
    svgX: 380,
    svgY: 330
  },
  {
    id: 'cf-singrauli',
    name: 'Singrauli Coalfield (Jayant & Dudhichua)',
    subsidiary: 'NCL',
    subsidiaryFullName: 'Northern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VI (Singrauli, MP)',
    coordinates: { lat: 24.1250, lng: 82.6292, formatted: '24°07\'30" N, 82°37\'45" E' },
    elevation: '320.50 m MSL',
    keyAssets: ['Jayant Opencast Mine', 'Dudhichua OC', 'Nigahi OC'],
    provedReservesMT: 88.2,
    annualProductionMT: 136.2,
    targetMT: 135.0,
    achievementPct: 100.89,
    strippingRatio: 2.19,
    status: 'SURPLUS_PRODUCTION',
    primaryCoalGrade: 'Non-Coking Thermal Grade (G9 - G11)',
    linkedDocuments: [
      { name: 'parliamentary_coal_inquiry_reply.pdf', type: 'Parliamentary Starred Inquiry', pageCount: 2 }
    ],
    description: 'Highly mechanized 100% opencast subsidiary exceeding national targets (+1.2 MT surplus). Pit-head conveyor feeding major NTPC thermal power plants.',
    svgX: 375,
    svgY: 225
  },
  {
    id: 'cf-talcher',
    name: 'Talcher & Ib Valley Coalfields',
    subsidiary: 'MCL',
    subsidiaryFullName: 'Mahanadi Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VII (Bhubaneswar, Odisha)',
    coordinates: { lat: 20.9500, lng: 85.2167, formatted: '20°57\'00" N, 85°13\'00" E' },
    elevation: '138.00 m MSL',
    keyAssets: ['Bhubaneswari OC', 'Lakhanpur OC', 'Kaniha OC'],
    provedReservesMT: 142.0,
    annualProductionMT: 206.1,
    targetMT: 204.0,
    achievementPct: 101.03,
    strippingRatio: 1.62,
    status: 'SURPLUS_PRODUCTION',
    primaryCoalGrade: 'Thermal Power Grade (G12 - G14)',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Top-producing subsidiary of Coal India (206.1 MT achieved). Massive surface miner deployment ensuring low-carbon blasting footprint.',
    svgX: 450,
    svgY: 375
  },
  {
    id: 'cf-raniganj',
    name: 'Raniganj Coalfield (Asansol Basin)',
    subsidiary: 'ECL',
    subsidiaryFullName: 'Eastern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-I (Asansol, West Bengal)',
    coordinates: { lat: 23.6167, lng: 86.9833, formatted: '23°37\'00" N, 86°59\'00" E' },
    elevation: '110.00 m MSL',
    keyAssets: ['Rajmahal OC', 'Sonepur Bazari OC'],
    provedReservesMT: 45.6,
    annualProductionMT: 39.8,
    targetMT: 42.0,
    achievementPct: 94.76,
    strippingRatio: 3.58,
    status: 'ACTIVE_MINING',
    primaryCoalGrade: 'High Volatile Superior Grade (G4 - G8)',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Historic birth basin of Indian coal mining. Mix of deep underground and opencast operations.',
    svgX: 510,
    svgY: 275
  },
  {
    id: 'cf-karanpura',
    name: 'North Karanpura & Bokaro Coalfields',
    subsidiary: 'CCL',
    subsidiaryFullName: 'Central Coalfields Limited',
    regionalInstitute: 'CMPDI RI-III (Ranchi, Jharkhand)',
    coordinates: { lat: 23.8333, lng: 85.0833, formatted: '23°50\'00" N, 85°05\'00" E' },
    elevation: '380.00 m MSL',
    keyAssets: ['Magadh OC', 'Amrapali OC', 'Piparwar Washery'],
    provedReservesMT: 72.8,
    annualProductionMT: 86.5,
    targetMT: 84.0,
    achievementPct: 102.98,
    strippingRatio: 2.14,
    status: 'SURPLUS_PRODUCTION',
    primaryCoalGrade: 'Medium Coking & Non-Coking',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Surplus producer (+2.5 MT) with mega-scale opencast projects (Magadh & Amrapali).',
    svgX: 435,
    svgY: 260
  },
  {
    id: 'cf-wardha',
    name: 'Wardha Valley & Nagpur Coalfields',
    subsidiary: 'WCL',
    subsidiaryFullName: 'Western Coalfields Limited',
    regionalInstitute: 'CMPDI RI-IV (Nagpur, Maharashtra)',
    coordinates: { lat: 19.9667, lng: 79.3000, formatted: '19°58\'00" N, 79°18\'00" E' },
    elevation: '195.00 m MSL',
    keyAssets: ['Chandrapur OC', 'Umrer OC', 'Penganga OC'],
    provedReservesMT: 38.4,
    annualProductionMT: 65.4,
    targetMT: 67.0,
    achievementPct: 97.61,
    strippingRatio: 2.67,
    status: 'ACTIVE_MINING',
    primaryCoalGrade: 'Non-Coking Thermal Grade (G8 - G10)',
    linkedDocuments: [
      { name: 'cil_subsidiary_targets_actuals.csv', type: 'Operational Performance Spreadsheet', pageCount: 1 }
    ],
    description: 'Central Indian coal hub feeding western power grids. Deploys high-capacity excavators and continuous surface miners.',
    svgX: 290,
    svgY: 410
  }
];

function PlantMap({ equipment, selectedEquipment, onSelect, heatmap }) {
  const [viewMode, setViewMode] = useState('gis'); // 'gis' | 'pit'
  const [coalfields, setCoalfields] = useState(DEFAULT_COALFIELDS);
  const [selectedCoalfield, setSelectedCoalfield] = useState(DEFAULT_COALFIELDS[0]);

  // Fetch live coalfield data from backend
  useEffect(() => {
    axios.get(`${API_BASE}/coalfields`)
      .then(res => {
        if (Array.isArray(res.data?.coalfields) && res.data.coalfields.length > 0) {
          const merged = res.data.coalfields.map((cf, idx) => {
            const fallback = DEFAULT_COALFIELDS.find(d => d.id === cf.id) || DEFAULT_COALFIELDS[idx] || {};
            return { ...fallback, ...cf, svgX: fallback.svgX || 300, svgY: fallback.svgY || 300 };
          });
          setCoalfields(merged);
          setSelectedCoalfield(merged[0]);
        }
      })
      .catch(() => {
        // Keep DEFAULT_COALFIELDS
      });
  }, []);

  return (
    <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-5 shadow-sm space-y-4">
      {/* Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200">
        <div>
          <h2 className="text-base sm:text-lg font-black text-zinc-900 tracking-tight flex items-center gap-2">
            <HiOutlineGlobeAsiaAustralia className="w-5 h-5 text-emerald-700" />
            {viewMode === 'gis' ? 'National Coalfield GIS & CMPDI Regional Institutes' : 'Opencast Pit Cross-Section & Fleet Telematics'}
          </h2>
          <p className="text-xs text-zinc-600">
            {viewMode === 'gis'
              ? 'Spatial plotting of Coal India subsidiary basins, GPS coordinates, and linked borehole dossiers.'
              : 'Interactive 2D topographical open-cast mining zone layout with linked HEMM fleet health intelligence.'}
          </p>
        </div>

        {/* Segmented View Switcher */}
        <div className="flex items-center bg-zinc-100 p-1 rounded-xl border border-zinc-200 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('gis')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'gis'
                ? 'bg-white text-emerald-800 shadow-xs border border-zinc-200'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <HiOutlineMapPin className="w-3.5 h-3.5" />
            National GIS
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pit')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'pit'
                ? 'bg-white text-emerald-800 shadow-xs border border-zinc-200'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <HiOutlineCube className="w-3.5 h-3.5" />
            Pit Layout (Gevra)
          </button>
        </div>
      </div>

      {/* VIEW 1: NATIONAL COALFIELD GIS MAP */}
      {viewMode === 'gis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Interactive GIS SVG Map Canvas (7 Cols) */}
          <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-gradient-to-br from-slate-900 via-zinc-900 to-emerald-950 p-4 text-white relative overflow-hidden flex flex-col justify-between min-h-[420px]">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between text-xs text-emerald-300 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                SOVEREIGN GEOSPATIAL RADAR (CMPDI RI-I TO RI-VII)
              </span>
              <span className="text-[10px] text-zinc-400">EPSG:4326 (WGS 84)</span>
            </div>

            {/* SVG India Coal Basin Schematic */}
            <div className="relative z-10 my-auto flex items-center justify-center">
              <svg viewBox="180 160 380 300" className="w-full max-w-[500px] h-auto overflow-visible select-none">
                {/* Indicative Geological Coal Belt Polygon (Gondwana Basin outline) */}
                <path
                  d="M 270 280 Q 320 220 380 210 Q 450 220 520 250 Q 530 300 480 350 Q 420 420 310 430 Q 260 380 270 280 Z"
                  fill="rgba(4, 120, 87, 0.12)"
                  stroke="rgba(52, 211, 153, 0.25)"
                  strokeWidth="1.5"
                  strokeDasharray="4,4"
                />

                {/* Sub-basin connecting fault lines */}
                <line x1="375" y1="225" x2="435" y2="260" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="435" y1="260" x2="470" y2="260" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="470" y1="260" x2="510" y2="275" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="380" y1="330" x2="450" y2="375" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="290" y1="410" x2="380" y2="330" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,2" />

                {/* Coalfield Geo-Pins */}
                {coalfields.map((cf) => {
                  const isSelected = selectedCoalfield?.id === cf.id;
                  const isSurplus = cf.achievementPct >= 100;
                  const isExploration = cf.status === 'ACTIVE_EXPLORATION';

                  return (
                    <g
                      key={cf.id}
                      className="cursor-pointer transition-transform duration-200 hover:scale-110"
                      onClick={() => setSelectedCoalfield(cf)}
                    >
                      {/* Pulsing ring for selected pin */}
                      {isSelected && (
                        <circle
                          cx={cf.svgX}
                          cy={cf.svgY}
                          r="18"
                          fill="none"
                          stroke="#34d399"
                          strokeWidth="1.5"
                          opacity="0.8"
                          className="animate-ping"
                        />
                      )}

                      {/* Outer Pin Halo */}
                      <circle
                        cx={cf.svgX}
                        cy={cf.svgY}
                        r={isSelected ? "11" : "8"}
                        fill={isSelected ? '#047857' : '#1e293b'}
                        stroke={isExploration ? '#38bdf8' : isSurplus ? '#34d399' : '#fbbf24'}
                        strokeWidth="2.5"
                      />

                      {/* Pin Center Core */}
                      <circle
                        cx={cf.svgX}
                        cy={cf.svgY}
                        r="3.5"
                        fill={isExploration ? '#38bdf8' : isSurplus ? '#34d399' : '#fbbf24'}
                      />

                      {/* Subsidiary Code Label */}
                      <text
                        x={cf.svgX}
                        y={cf.svgY - 14}
                        textAnchor="middle"
                        fontSize={isSelected ? "11" : "9"}
                        fontWeight={isSelected ? "800" : "600"}
                        fill={isSelected ? "#ffffff" : "#cbd5e1"}
                        className="drop-shadow-md pointer-events-none"
                      >
                        {cf.subsidiary}
                      </text>

                      {/* Coalfield Name Subtext */}
                      {isSelected && (
                        <text
                          x={cf.svgX}
                          y={cf.svgY + 22}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          fill="#34d399"
                          className="drop-shadow-md pointer-events-none"
                        >
                          {cf.name.split(' ')[0]} ({cf.provedReservesMT} MT)
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* GIS Legend & Coordinate Anchor */}
            <div className="relative z-10 pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between text-[11px] text-zinc-400 gap-2">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                  Surplus / On-Track
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                  Deficit / Active
                </span>
                <span className="flex items-center gap-1.5 text-sky-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                  CMPDI Exploration
                </span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">
                Click pin to inspect Regional Institute dossier
              </span>
            </div>
          </div>

          {/* Coalfield Inspector Drawer (5 Cols) */}
          <div className="lg:col-span-5 bg-zinc-50 rounded-2xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                    {selectedCoalfield?.subsidiary} Basin
                  </span>
                  <h3 className="text-base font-black text-zinc-900 mt-1">
                    {selectedCoalfield?.name}
                  </h3>
                  <p className="text-xs text-zinc-500 font-medium">
                    {selectedCoalfield?.subsidiaryFullName}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-emerald-700 shadow-xs">
                  <HiOutlineMapPin className="w-5 h-5" />
                </div>
              </div>

              {/* Geo-Spatial Coordinates & Regional Institute */}
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-zinc-200">
                  <span className="text-zinc-500 font-semibold">CMPDI Regional Hub:</span>
                  <span className="font-bold text-zinc-800 text-right">{selectedCoalfield?.regionalInstitute}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-zinc-200">
                  <span className="text-zinc-500 font-semibold">GPS Coordinates:</span>
                  <span className="font-mono font-bold text-emerald-800">{selectedCoalfield?.coordinates.formatted}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-zinc-200">
                  <span className="text-zinc-500 font-semibold">Collar Elevation:</span>
                  <span className="font-bold text-zinc-800">{selectedCoalfield?.elevation}</span>
                </div>
              </div>

              {/* Production & Exploration Metrics Grid */}
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl bg-white border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Proved Reserves</span>
                  <div className="text-base font-black text-zinc-900 mt-0.5">
                    {selectedCoalfield?.provedReservesMT} <span className="text-xs font-normal text-zinc-500">MT</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Actual Production</span>
                  <div className="text-base font-black text-emerald-700 mt-0.5">
                    {selectedCoalfield?.annualProductionMT} <span className="text-xs font-normal text-zinc-500">MT</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Stripping Ratio</span>
                  <div className="text-base font-black text-zinc-900 mt-0.5">
                    {selectedCoalfield?.strippingRatio} <span className="text-xs font-normal text-zinc-500">m³/t</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Satisfaction Rate</span>
                  <div className={`text-base font-black mt-0.5 ${selectedCoalfield?.achievementPct >= 100 ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {selectedCoalfield?.achievementPct}%
                  </div>
                </div>
              </div>

              {/* Linked Ingested Documents */}
              <div className="mt-4">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-600 mb-2 flex items-center gap-1.5">
                  <HiOutlineDocumentText className="w-3.5 h-3.5 text-emerald-700" />
                  Linked Ingested Document Dossiers ({selectedCoalfield?.linkedDocuments?.length || 0})
                </h4>
                <div className="space-y-1.5">
                  {selectedCoalfield?.linkedDocuments?.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white border border-zinc-200 flex items-center justify-between text-xs hover:border-emerald-300 transition"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                        <span className="font-mono font-bold text-zinc-800 truncate">{doc.name}</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 shrink-0">
                        {doc.pageCount} page(s)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-zinc-600 italic bg-white p-3 rounded-xl border border-zinc-200/80">
              "{selectedCoalfield?.description}"
            </p>
          </div>
        </div>
      )}

      {/* VIEW 2: OPENCAST PIT TOPOGRAPHICAL LAYOUT (GEVRA OC) */}
      {viewMode === 'pit' && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-[1.4rem] border border-zinc-200 bg-[radial-gradient(circle_at_top_left,_rgba(0,168,107,0.08),_transparent_45%),linear-gradient(135deg,_rgba(255,255,255,1),_rgba(244,247,245,1))] p-4">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
            <div className="relative grid gap-4 xl:grid-cols-[1fr_1fr]">
              {/* Zone A: Overburden & Excavation */}
              <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                <div className="mb-4 flex items-center justify-between text-sm text-zinc-700">
                  <span className="flex items-center gap-2 font-bold">
                    <HiOutlineCube className="text-emerald-700" />
                    Zone A: Overburden Bench #1 - #3
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Stripping 1.48 m³/t
                  </span>
                </div>
                <div className="space-y-3">
                  {equipment.filter((item) => item.zone === 'Zone A' || item.zone?.includes('Overburden')).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelect(item)}
                      className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${
                        selectedEquipment?.id === item.id ? 'border-emerald-400 bg-emerald-50 ring-1 ring-emerald-300' : 'border-zinc-200 bg-white'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-zinc-900 text-xs sm:text-sm">{item.name}</div>
                        <div className="text-xs text-zinc-500 font-mono">{item.assetId} • {item.zone}</div>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${stateColors[item.state] || stateColors.green}`}>
                        {item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Overhaul' : item.state === 'yellow' ? 'Attention' : 'Nominal'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Zone B: Coal Face Extraction */}
              <div className="space-y-4">
                <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                  <div className="mb-4 flex items-center justify-between text-sm text-zinc-700">
                    <span className="flex items-center gap-2 font-bold">
                      <HiOutlineCube className="text-amber-700" />
                      Zone B: Coal Face (Seams XIV - XVIII)
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      G3 - G7 Grade
                    </span>
                  </div>
                  <div className="space-y-3">
                    {equipment.filter((item) => item.zone === 'Zone B' || item.zone?.includes('Coal Face')).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelect(item)}
                        className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${
                          selectedEquipment?.id === item.id ? 'border-emerald-400 bg-emerald-50 ring-1 ring-emerald-300' : 'border-zinc-200 bg-white'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-zinc-900 text-xs sm:text-sm">{item.name}</div>
                          <div className="text-xs text-zinc-500 font-mono">{item.assetId} • {item.zone}</div>
                        </div>
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${stateColors[item.state] || stateColors.green}`}>
                          {item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Overhaul' : item.state === 'yellow' ? 'Attention' : 'Nominal'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zone C: Haul Road & South Dump-3 Bio-Reclamation */}
                <div className="rounded-[1.25rem] border border-zinc-200 bg-zinc-50 p-5">
                  <div className="mb-4 flex items-center justify-between text-sm text-zinc-700">
                    <span className="flex items-center gap-2 font-bold">
                      <HiOutlineTruck className="text-blue-700" />
                      Zone C: Haul Road & South Dump-3
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      CAAQM PM10: 78 µg/m³
                    </span>
                  </div>
                  <div className="space-y-3">
                    {equipment.filter((item) => item.zone === 'Zone C' || item.zone?.includes('Haul Road') || item.zone?.includes('CHP')).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelect(item)}
                        className={`flex w-full items-center justify-between rounded-[1rem] border px-4 py-3 text-left transition hover:-translate-y-0.5 ${
                          selectedEquipment?.id === item.id ? 'border-emerald-400 bg-emerald-50 ring-1 ring-emerald-300' : 'border-zinc-200 bg-white'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-zinc-900 text-xs sm:text-sm">{item.name}</div>
                          <div className="text-xs text-zinc-500 font-mono">{item.assetId} • {item.zone}</div>
                        </div>
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${stateColors[item.state] || stateColors.green}`}>
                          {item.state === 'red' ? 'Critical' : item.state === 'orange' ? 'Overhaul' : item.state === 'yellow' ? 'Attention' : 'Nominal'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default React.memo(PlantMap);
