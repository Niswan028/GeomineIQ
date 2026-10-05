import React, { useEffect, useMemo, useState, useCallback, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactFlow, { Background, Controls, MiniMap, Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../api/client';
import GraphInsight from '../components/GraphInsight';
import GraphIntelligencePanel from '../components/GraphIntelligencePanel';
import BoreholeStratigraphyVisualizer from '../components/BoreholeStratigraphyVisualizer';
import {
  HiOutlineAdjustments,
  HiOutlineArrowsExpand,
  HiOutlineSearch,
  HiOutlineRefresh,
  HiOutlineZoomIn,
  HiOutlineZoomOut,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineShare,
  HiOutlineTable,
  HiOutlineChartBar,
  HiOutlineViewGrid,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
  HiOutlineCube,
  HiOutlineDownload,
  HiOutlineFilter,
  HiOutlineOfficeBuilding,
  HiOutlineMap,
  HiOutlineDocumentText,
  HiOutlineExternalLink
} from 'react-icons/hi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend
} from 'recharts';

const DEFAULT_MINING_ENTITIES = [
  {
    _id: 'ent_bh204',
    name: 'Borehole CMPDI/JHR/BH-204',
    type: 'Geological Asset',
    description: 'Exploratory drilling borehole located in Jharia Sector-VII (Lat 23°47\'15"N, Long 86°24\'40"E) proving 14.85 MT reserves.',
    properties: {
      block: 'Jharia Sector-VII',
      status: 'Verified [✔]',
      riskLevel: 'Low Risk',
      connectedDocuments: 3,
      historicalIncidents: 0,
      maintenanceStatus: 'Active Exploration',
      insight: 'Barakar sandstone core recovery 92.4% with proven multi-seam coal column.'
    }
  },
  {
    _id: 'ent_seam_xviii',
    name: 'Coal Seam-XVIII',
    type: 'Coal Seam',
    description: 'Upper Barakar coal seam (Depth 42.5m - 46.8m, Thickness 4.3m, Ash 18.2%, GCV 5940 kcal/kg, Grade G3).',
    properties: {
      thickness: '4.3m',
      depthRange: '42.5m - 46.8m',
      grade: 'G3',
      riskLevel: 'Low Risk',
      status: 'Certified'
    }
  },
  {
    _id: 'ent_seam_xvii',
    name: 'Coal Seam-XVII',
    type: 'Coal Seam',
    description: 'Sub-surface Barakar coal seam (Depth 78.2m - 83.9m, Thickness 5.7m, Ash 22.4%, GCV 5420 kcal/kg, Grade G5).',
    properties: {
      thickness: '5.7m',
      depthRange: '78.2m - 83.9m',
      grade: 'G5',
      riskLevel: 'Low Risk',
      status: 'Certified'
    }
  },
  {
    _id: 'ent_seam_xvi',
    name: 'Coal Seam-XVI',
    type: 'Coal Seam',
    description: 'Major workable seam (Depth 115.1m - 122.4m, Thickness 7.3m, Ash 26.8%, GCV 4980 kcal/kg, Grade G7).',
    properties: {
      thickness: '7.3m',
      depthRange: '115.1m - 122.4m',
      grade: 'G7',
      riskLevel: 'Low Risk',
      status: 'Certified'
    }
  },
  {
    _id: 'ent_barakar',
    name: 'Barakar Sandstone Formation',
    type: 'Lithology',
    description: 'Medium to coarse grained feldspathic sandstone overburden matrix with high compressive strength.',
    properties: {
      lithology: 'Sandstone / Arenaceous Shale',
      recoveryRate: '92.4%',
      riskLevel: 'Low Risk',
      status: 'Stable'
    }
  },
  {
    _id: 'ent_cil',
    name: 'Coal India Limited (CIL)',
    type: 'Enterprise',
    description: 'Apex national holding company under Ministry of Coal (FY 2024-25 Target 780.0 MT, Actual 773.6 MT, 99.18% achievement).',
    properties: {
      annualTarget: '780.0 MT',
      annualActual: '773.6 MT',
      totalOBR: '1619.7 Mcum',
      riskLevel: 'Low Risk',
      status: 'Active'
    }
  },
  {
    _id: 'ent_secl',
    name: 'South Eastern Coalfields (SECL)',
    type: 'Subsidiary',
    description: 'Major opencast and underground subsidiary operating in Chhattisgarh/MP (Production: 178.5 MT, Target: 182.0 MT).',
    properties: {
      target: '182.0 MT',
      actual: '178.5 MT',
      obr: '310.0 Mcum',
      riskLevel: 'Medium Risk',
      status: 'Operational Deficit (-3.5 MT)'
    }
  },
  {
    _id: 'ent_mcl',
    name: 'Mahanadi Coalfields (MCL)',
    type: 'Subsidiary',
    description: 'Top producing subsidiary in Odisha (Production: 206.1 MT against target of 204.0 MT, Surplus: +2.1 MT).',
    properties: {
      target: '204.0 MT',
      actual: '206.1 MT',
      obr: '255.4 Mcum',
      riskLevel: 'Low Risk',
      status: 'Surplus Achievement (+2.1 MT)'
    }
  },
  {
    _id: 'ent_gevra',
    name: 'Gevra Opencast Project',
    type: 'Mining Project',
    description: 'SECL flagship mega opencast mine (Stripping ratio 1.48 m³/t, CAAQM PM10 78 µg/m³, HEMM availability 86.4%).',
    properties: {
      strippingRatio: '1.48 m³/t',
      airQualityPM10: '78 µg/m³',
      riskLevel: 'Medium Risk',
      status: 'Statutory Compliance Audit Active'
    }
  },
  {
    _id: 'ent_dragline',
    name: 'HEMM Dragline DL-204',
    type: 'Equipment',
    description: 'Heavy Earth Moving Machinery 24/96 walking dragline deployed at Gevra OC overburden removal bench.',
    properties: {
      availability: '86.4%',
      bucketCapacity: '24 m³',
      riskLevel: 'High Risk',
      status: 'Maintenance Inspection Due',
      insight: 'Vibration pattern indicates preventive hydraulic overhaul needed.'
    }
  },
  {
    _id: 'ent_dgms_norm',
    name: 'DGMS Safety Directive & CAAQM Norm',
    type: 'Compliance',
    description: 'Statutory environmental standard specifying CAAQM PM10 < 100 µg/m³ and biological stabilization of South Dump-3.',
    properties: {
      regulator: 'DGMS / CPCB',
      deadline: '31-MAR-2025',
      riskLevel: 'High Risk',
      status: 'Time-Bound Action Required'
    }
  },
  {
    _id: 'ent_geologist',
    name: 'Dr. S. K. Mukherjee',
    type: 'Personnel',
    description: 'Chief Geologist, CMPDI Regional Institute-II (RI-II), Dhanbad. Authorized signatory for Jharia Sector-VII litholog.',
    properties: {
      designation: 'Chief Geologist',
      organization: 'CMPDI RI-II',
      riskLevel: 'Low Risk',
      status: 'Official Certifier'
    }
  }
];

const DEFAULT_MINING_RELATIONSHIPS = [
  {
    _id: 'rel_1',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_seam_xviii',
    relationshipType: 'INTERSECTS_SEAM',
    description: 'Borehole BH-204 core drilling intersected Seam-XVIII at depth 42.5m.'
  },
  {
    _id: 'rel_2',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_seam_xvii',
    relationshipType: 'INTERSECTS_SEAM',
    description: 'Borehole BH-204 core drilling intersected Seam-XVII at depth 78.2m.'
  },
  {
    _id: 'rel_3',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_seam_xvi',
    relationshipType: 'INTERSECTS_SEAM',
    description: 'Borehole BH-204 core drilling intersected Seam-XVI at depth 115.1m.'
  },
  {
    _id: 'rel_4',
    fromEntity: 'ent_seam_xviii',
    toEntity: 'ent_barakar',
    relationshipType: 'HOSTED_IN',
    description: 'Seam XVIII stratigraphically hosted in Barakar sandstone formation.'
  },
  {
    _id: 'rel_5',
    fromEntity: 'ent_bh204',
    toEntity: 'ent_geologist',
    relationshipType: 'CERTIFIED_BY',
    description: 'Litholog analysis and reserve certification signed off by Dr. S. K. Mukherjee.'
  },
  {
    _id: 'rel_6',
    fromEntity: 'ent_cil',
    toEntity: 'ent_secl',
    relationshipType: 'CONTROLS_SUBSIDIARY',
    description: 'Coal India Limited directs operations and targets of SECL.'
  },
  {
    _id: 'rel_7',
    fromEntity: 'ent_cil',
    toEntity: 'ent_mcl',
    relationshipType: 'CONTROLS_SUBSIDIARY',
    description: 'Coal India Limited directs operations and targets of MCL.'
  },
  {
    _id: 'rel_8',
    fromEntity: 'ent_secl',
    toEntity: 'ent_gevra',
    relationshipType: 'OPERATES_PROJECT',
    description: 'SECL operates the Gevra Mega Opencast Project.'
  },
  {
    _id: 'rel_9',
    fromEntity: 'ent_gevra',
    toEntity: 'ent_dragline',
    relationshipType: 'DEPLOYS_EQUIPMENT',
    description: 'Gevra opencast project deploys HEMM Dragline DL-204 for overburden excavation.'
  },
  {
    _id: 'rel_10',
    fromEntity: 'ent_gevra',
    toEntity: 'ent_dgms_norm',
    relationshipType: 'REGULATED_BY',
    description: 'Gevra OC project operations audited under DGMS safety & CAAQM environmental directives.'
  }
];

const typeStyles = {
  'geological asset': { accent: 'border-amber-300 bg-amber-50/80 text-amber-950', badge: 'bg-amber-100 text-amber-800' },
  'coal seam': { accent: 'border-amber-400 bg-amber-50 text-amber-950', badge: 'bg-amber-200 text-amber-900 font-bold' },
  'lithology': { accent: 'border-stone-300 bg-stone-50 text-stone-900', badge: 'bg-stone-200 text-stone-800' },
  'subsidiary': { accent: 'border-emerald-300 bg-emerald-50/80 text-emerald-950', badge: 'bg-emerald-100 text-emerald-800' },
  'enterprise': { accent: 'border-emerald-400 bg-emerald-50 text-emerald-950', badge: 'bg-emerald-200 text-emerald-900 font-bold' },
  'mining project': { accent: 'border-cyan-300 bg-cyan-50/80 text-cyan-950', badge: 'bg-cyan-100 text-cyan-800' },
  'equipment': { accent: 'border-emerald-300 bg-emerald-50/80 text-emerald-950', badge: 'bg-emerald-100 text-emerald-800' },
  'compliance': { accent: 'border-rose-300 bg-rose-50/80 text-rose-950', badge: 'bg-rose-100 text-rose-800 font-bold' },
  'personnel': { accent: 'border-teal-300 bg-teal-50/80 text-teal-950', badge: 'bg-teal-100 text-teal-800' },
  default: { accent: 'border-slate-300 bg-slate-50 text-slate-900', badge: 'bg-slate-200 text-slate-800' }
};

const NodeCard = React.memo(function NodeCard({ data, selected }) {
  const nodeKey = (data.type || '').toLowerCase();
  const style = typeStyles[nodeKey] || typeStyles.default;
  const isSelected = Boolean(data.isSelected || selected);
  const isNeighbor = Boolean(data.isNeighbor);
  const hasSelection = Boolean(data.hasSelection);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        data.onSelect?.(data);
      }}
      className={`w-[235px] cursor-pointer rounded-2xl border px-4 py-3.5 transition-all duration-300 ${
        isSelected
          ? 'ring-4 ring-emerald-500 border-emerald-600 bg-white shadow-2xl scale-105 z-50 ring-offset-2'
          : isNeighbor
          ? 'ring-2 ring-emerald-400 border-emerald-500 bg-emerald-50/80 shadow-lg scale-102 z-30'
          : hasSelection
          ? 'opacity-40 hover:opacity-100 hover:scale-102 ' + style.accent
          : 'shadow-xs hover:shadow-md ' + style.accent
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-emerald-600 !w-2.5 !h-2.5" />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-[9px] uppercase font-bold tracking-wider text-slate-500 truncate">
              {data.type || 'GEOLOGICAL ENTITY'}
            </p>
            {isSelected && (
              <span className="rounded bg-emerald-600 px-1 py-0.2 text-[8px] font-black text-white uppercase animate-pulse">
                SELECTED
              </span>
            )}
            {isNeighbor && !isSelected && (
              <span className="rounded bg-emerald-100 px-1 py-0.2 text-[8px] font-bold text-emerald-800 uppercase">
                LINKED
              </span>
            )}
          </div>
          <h3 className={`mt-1 text-xs font-bold leading-snug truncate ${isSelected ? 'text-emerald-950 font-black' : 'text-slate-900'}`} title={data.label || data.name}>
            {data.label || data.name}
          </h3>
        </div>
        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${style.badge}`}>
          {data.risk || 'Verified'}
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-600 line-clamp-2">
        {data.description || 'Geological and mining asset record.'}
      </p>
      <Handle type="source" position={Position.Bottom} className="!bg-emerald-600 !w-2.5 !h-2.5" />
    </div>
  );
});

const SUBSIDIARY_COMPARISON_DATA = [
  { subsidiary: 'ECL',  targetMT: 42.0,  actualMT: 39.8,  varianceMT: -2.2, obrMcum: 112.4, offtakeMT: 38.5, achievementPct: 94.76, status: 'Deficit (-2.2 MT)', risk: 'Medium Risk' },
  { subsidiary: 'BCCL', targetMT: 41.5,  actualMT: 40.2,  varianceMT: -1.3, obrMcum: 135.0, offtakeMT: 39.1, achievementPct: 96.87, status: 'Deficit (-1.3 MT)', risk: 'Low Risk' },
  { subsidiary: 'CCL',  targetMT: 84.0,  actualMT: 86.5,  varianceMT: +2.5, obrMcum: 198.2, offtakeMT: 85.0, achievementPct: 102.98, status: 'Surplus (+2.5 MT)', risk: 'Low Risk' },
  { subsidiary: 'NCL',  targetMT: 135.0, actualMT: 136.2, varianceMT: +1.2, obrMcum: 420.5, offtakeMT: 135.8, achievementPct: 100.89, status: 'Surplus (+1.2 MT)', risk: 'Low Risk' },
  { subsidiary: 'WCL',  targetMT: 67.0,  actualMT: 65.4,  varianceMT: -1.6, obrMcum: 185.0, offtakeMT: 64.9, achievementPct: 97.61, status: 'Deficit (-1.6 MT)', risk: 'Medium Risk' },
  { subsidiary: 'SECL', targetMT: 182.0, actualMT: 178.5, varianceMT: -3.5, obrMcum: 310.0, offtakeMT: 176.2, achievementPct: 98.08, status: 'Deficit (-3.5 MT)', risk: 'Medium Risk' },
  { subsidiary: 'MCL',  targetMT: 204.0, actualMT: 206.1, varianceMT: +2.1, obrMcum: 255.4, offtakeMT: 204.8, achievementPct: 101.03, status: 'Surplus (+2.1 MT)', risk: 'Low Risk' },
  { subsidiary: 'NEC',  targetMT: 0.5,   actualMT: 0.4,   varianceMT: -0.1, obrMcum: 3.2,   offtakeMT: 0.4,   achievementPct: 80.00, status: 'On-Track', risk: 'Low Risk' }
];

const SEAM_STRATIGRAPHY_DATA = [
  { seam: 'Seam-XVIII', depthRange: '42.5m - 46.8m', thicknessM: 4.30, ashPct: 18.2, moisturePct: 3.8, gcvKcalKg: 5940, grade: 'Grade G3', reservesMT: 3.10, status: 'Certified [✔]' },
  { seam: 'Seam-XVII',  depthRange: '78.2m - 83.9m', thicknessM: 5.70, ashPct: 22.4, moisturePct: 4.1, gcvKcalKg: 5420, grade: 'Grade G5', reservesMT: 4.25, status: 'Certified [✔]' },
  { seam: 'Seam-XVI',   depthRange: '115.1m - 122.4m', thicknessM: 7.30, ashPct: 26.8, moisturePct: 4.5, gcvKcalKg: 4980, grade: 'Grade G7', reservesMT: 5.10, status: 'Certified [✔]' },
  { seam: 'Seam-XV',    depthRange: '160.0m - 168.5m', thicknessM: 8.50, ashPct: 31.5, moisturePct: 5.2, gcvKcalKg: 4350, grade: 'Grade G9', reservesMT: 1.40, status: 'Inferred' },
  { seam: 'Seam-XIV',   depthRange: '210.3m - 216.0m', thicknessM: 5.70, ashPct: 38.0, moisturePct: 5.8, gcvKcalKg: 3750, grade: 'Grade G11', reservesMT: 1.00, status: 'Inferred' }
];

const EQUIPMENT_COMPLIANCE_DATA = [
  { entity: 'HEMM Dragline DL-204', category: 'Heavy Earthmoving Machinery', parameter: 'Operational Availability', recordedValue: '86.4%', benchmark: '≥ 85.0% DGMS Norm', compliance: 'Optimal', action: 'Preventive hydraulic overhaul scheduled' },
  { entity: 'Gevra Opencast Project', category: 'Mining Project (SECL)', parameter: 'Stripping Ratio', recordedValue: '1.48 m³/t', benchmark: '1.50 m³/t Statutory Norm', compliance: 'Compliant', action: 'Optimal overburden bench sequencing' },
  { entity: 'CAAQM Ambient Air Sensor', category: 'Environmental Station', parameter: 'PM10 Concentration', recordedValue: '78 µg/m³', benchmark: '< 100 µg/m³ CPCB Norm', compliance: 'Compliant', action: 'Continuous haul road water sprinkling' },
  { entity: 'South Dump-3 Slope', category: 'Overburden Stabilization', parameter: 'Biological Reclamation', recordedValue: 'Phase 1 Ready', benchmark: 'Deadline: 31-MAR-2025', compliance: 'Action Required', action: 'Time-bound green belt plantation drive' }
];

const FLEET_AVAILABILITY_DATA = [
  { machinery: 'Dragline DL-204', availabilityPct: 86.4, benchmarkPct: 85.0, status: 'Optimal (86.4%)' },
  { machinery: 'Rope Shovel 42m³', availabilityPct: 89.2, benchmarkPct: 85.0, status: 'Optimal (89.2%)' },
  { machinery: 'Dumpers 240T', availabilityPct: 84.1, benchmarkPct: 85.0, status: 'Inspection Due (84.1%)' },
  { machinery: 'Surface Miner', availabilityPct: 91.5, benchmarkPct: 85.0, status: 'Optimal (91.5%)' }
];

const COMPLIANCE_METRICS_DATA = [
  { parameter: 'HEMM Availability', audited: 86.4, statutoryNorm: 85.0, unit: '%' },
  { parameter: 'Stripping Ratio x50', audited: 74.0, statutoryNorm: 75.0, unit: 'm³/t' },
  { parameter: 'CAAQM PM10', audited: 78.0, statutoryNorm: 100.0, unit: 'µg/m³' }
];

const SEAM_DEPTH_THICKNESS_DATA = [
  { seam: 'Seam-XVIII', depthM: 42.5, thicknessM: 4.30, gcv: 5940, grade: 'G3' },
  { seam: 'Seam-XVII', depthM: 78.2, thicknessM: 5.70, gcv: 5420, grade: 'G5' },
  { seam: 'Seam-XVI', depthM: 115.1, thicknessM: 7.30, gcv: 4980, grade: 'G7' },
  { seam: 'Seam-XV', depthM: 160.0, thicknessM: 8.50, gcv: 4350, grade: 'G9' },
  { seam: 'Seam-XIV', depthM: 210.3, thicknessM: 5.70, gcv: 3750, grade: 'G11' }
];

const COALFIELD_GIS_DATA = [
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
    description: 'Premier coking coal basin of India. CMPDI RI-II exploration borehole BH-204 established 14.85 MT proved extractable reserves across 5 workable Barakar coal seams.'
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
    description: 'Largest opencast coal mining complex in Asia. Deploys mega-class Draglines (56m3) and Electric Rope Shovels. Subject to strict DGMS and MoEF&CC environmental compliance.'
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
    description: 'Highly mechanized 100% opencast subsidiary exceeding national targets (+1.2 MT surplus). Pit-head conveyor feeding major NTPC thermal power plants.'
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
    description: 'Top-producing subsidiary of Coal India (206.1 MT achieved). Massive surface miner deployment ensuring low-carbon blasting footprint.'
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
    description: 'Historic birth basin of Indian coal mining. Mix of deep underground and opencast operations.'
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
    description: 'Surplus producer (+2.5 MT) with mega-scale opencast projects (Magadh & Amrapali).'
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
    description: 'Central Indian coal hub feeding western power grids. Deploys high-capacity excavators and continuous surface miners.'
  }
];

const nodeTypes = { customNode: NodeCard };

export default function Graph() {
  const [activeTab, setActiveTab] = useState('canvas'); // 'canvas' | 'comparison' | 'kpi' | 'stratigraphy'
  const [comparisonFilter, setComparisonFilter] = useState('all'); // 'all' | 'subsidiaries' | 'seams' | 'equipment'
  const [entities, setEntities] = useState(DEFAULT_MINING_ENTITIES);
  const [relationships, setRelationships] = useState(DEFAULT_MINING_RELATIONSHIPS);
  const [selectedEntity, setSelectedEntity] = useState(() => ({
    ...DEFAULT_MINING_ENTITIES[0],
    label: DEFAULT_MINING_ENTITIES[0].name,
    id: DEFAULT_MINING_ENTITIES[0]._id
  }));
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [typeFilter, setTypeFilter] = useState('All');
  const [zoomLevel, setZoomLevel] = useState(1);
  const navigate = useNavigate();

  // KPI Analytics dedicated interactive state
  const [kpiDomain, setKpiDomain] = useState('subsidiaries'); // 'subsidiaries' | 'geological' | 'equipment' | 'coalfields'
  const [selectedSubsidiary, setSelectedSubsidiary] = useState('all');
  const [selectedSeamKpi, setSelectedSeamKpi] = useState('all');
  const [selectedEquipmentKpi, setSelectedEquipmentKpi] = useState('all');
  const [selectedCoalfieldKpi, setSelectedCoalfieldKpi] = useState('all');
  const [kpiChartMetric, setKpiChartMetric] = useState('actualTarget'); // 'actualTarget' | 'variance' | 'obr' | 'offtake'
  const [kpiSearchTerm, setKpiSearchTerm] = useState('');
  const deferredKpiSearch = useDeferredValue(kpiSearchTerm);

  const handleTabSwitch = useCallback((tab, filter = null) => {
    setActiveTab(tab);
    if (filter) setComparisonFilter(filter);
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const entityCategory = useMemo(() => {
    const name = (selectedEntity?.name || selectedEntity?.label || '').toLowerCase();
    const type = (selectedEntity?.type || '').toLowerCase();
    if (type.includes('seam') || name.includes('seam') || name.includes('borehole') || type.includes('lithology') || name.includes('sandstone') || name.includes('mukherjee')) {
      return 'geological';
    }
    if (type.includes('equipment') || type.includes('project') || type.includes('compliance') || name.includes('dragline') || name.includes('gevra') || name.includes('dgms') || name.includes('caaqm')) {
      return 'equipment_compliance';
    }
    return 'subsidiary_production';
  }, [selectedEntity]);

  // Derived objects for KPI drilldown
  const activeSubsidiaryObj = useMemo(() => {
    if (selectedSubsidiary === 'all') return null;
    return SUBSIDIARY_COMPARISON_DATA.find((s) => s.subsidiary === selectedSubsidiary) || null;
  }, [selectedSubsidiary]);

  const activeSeamObj = useMemo(() => {
    if (selectedSeamKpi === 'all') return null;
    return SEAM_STRATIGRAPHY_DATA.find((s) => s.seam === selectedSeamKpi) || null;
  }, [selectedSeamKpi]);

  const activeEquipmentObj = useMemo(() => {
    if (selectedEquipmentKpi === 'all') return null;
    return FLEET_AVAILABILITY_DATA.find((f) => f.machinery === selectedEquipmentKpi) || null;
  }, [selectedEquipmentKpi]);

  const activeCoalfieldObj = useMemo(() => {
    if (selectedCoalfieldKpi === 'all') return null;
    return COALFIELD_GIS_DATA.find((c) => c.id === selectedCoalfieldKpi) || null;
  }, [selectedCoalfieldKpi]);

  // Export CSV of current KPI domain
  const exportKpiCsv = useCallback(() => {
    let rows = [];
    const filename = `GeoMineIQ_Operational_KPI_${kpiDomain}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (kpiDomain === 'subsidiaries') {
      rows = SUBSIDIARY_COMPARISON_DATA.map((d) => ({
        Subsidiary: d.subsidiary,
        'Actual Production (MT)': d.actualMT,
        'Target Quota (MT)': d.targetMT,
        'Variance (MT)': d.varianceMT,
        'Achievement Rate (%)': `${d.achievementPct}%`,
        'OBR Stripping (Mcum)': d.obrMcum,
        'Offtake Dispatch (MT)': d.offtakeMT,
        'Operational Status': d.status,
        'Risk Rating': d.risk,
        'Audit Citation': 'parliamentary_coal_inquiry_reply.pdf (Page 2)'
      }));
    } else if (kpiDomain === 'geological') {
      rows = SEAM_STRATIGRAPHY_DATA.map((d) => ({
        Seam: d.seam,
        'Depth Range': d.depthRange,
        'Thickness (m)': d.thicknessM,
        'Ash Content (%)': `${d.ashPct}%`,
        'Moisture (%)': `${d.moisturePct}%`,
        'GCV (kcal/kg)': d.gcvKcalKg,
        Grade: d.grade,
        'Proved Reserves (MT)': d.reservesMT,
        'Statutory Certification': d.status,
        'Audit Citation': 'cmpdi_borehole_scanned.pdf (Page 1)'
      }));
    } else if (kpiDomain === 'equipment') {
      rows = EQUIPMENT_COMPLIANCE_DATA.map((d) => ({
        Entity: d.entity,
        Category: d.category,
        Parameter: d.parameter,
        'Recorded Value': d.recordedValue,
        Benchmark: d.benchmark,
        Compliance: d.compliance,
        Action: d.action,
        'Audit Citation': 'secl_environmental_notice.jpg (Page 1)'
      }));
    } else {
      rows = COALFIELD_GIS_DATA.map((d) => ({
        Coalfield: d.name,
        Subsidiary: d.subsidiary,
        'Regional Institute': d.regionalInstitute,
        Coordinates: d.coordinates.formatted,
        Elevation: d.elevation,
        'Proved Reserves (MT)': d.provedReservesMT,
        'Annual Production (MT)': d.annualProductionMT,
        'Target Quota (MT)': d.targetMT,
        'Achievement (%)': `${d.achievementPct}%`,
        'Stripping Ratio': d.strippingRatio,
        'Primary Grade': d.primaryCoalGrade,
        Status: d.status
      }));
    }

    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csvContent = [
      `# Ministry of Coal / Coal India Limited — Official Operational KPI Intelligence`,
      `# Domain: ${kpiDomain.toUpperCase()} | Generated: ${new Date().toLocaleString()} | Security: Sovereign Enterprise`,
      headers.join(','),
      ...rows.map((row) => headers.map((h) => `"${String(row[h] || '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [kpiDomain]);

  const fetchGraph = useCallback(async () => {
    setLoading(true);
    try {
      const [entitiesRes, relationshipsRes] = await Promise.all([
        api.get('/entities').catch(() => ({ data: DEFAULT_MINING_ENTITIES })),
        api.get('/relationships').catch(() => ({ data: DEFAULT_MINING_RELATIONSHIPS }))
      ]);

      const ents = Array.isArray(entitiesRes.data) && entitiesRes.data.length > 0 ? entitiesRes.data : DEFAULT_MINING_ENTITIES;
      const rels = Array.isArray(relationshipsRes.data) && relationshipsRes.data.length > 0 ? relationshipsRes.data : DEFAULT_MINING_RELATIONSHIPS;

      setEntities(ents);
      setRelationships(rels);
      if (ents.length > 0) {
        setSelectedEntity((prev) => prev || {
          ...ents[0],
          label: ents[0].name || ents[0].label,
          id: ents[0]._id || ents[0].id
        });
      }
    } catch (err) {
      console.warn('Fallback to local mining graph:', err.message);
      setEntities(DEFAULT_MINING_ENTITIES);
      setRelationships(DEFAULT_MINING_RELATIONSHIPS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  const safeEntities = Array.isArray(entities) && entities.length > 0 ? entities : DEFAULT_MINING_ENTITIES;
  const safeRelationships = Array.isArray(relationships) && relationships.length > 0 ? relationships : DEFAULT_MINING_RELATIONSHIPS;

  const selectedNodeId = selectedEntity?._id || selectedEntity?.id;

  // Determine connected neighbors of the selected node
  const neighborNodeIds = useMemo(() => {
    if (!selectedNodeId) return new Set();
    const neighbors = new Set();
    safeRelationships.forEach((rel) => {
      const fromId = typeof rel.fromEntity === 'object' ? rel.fromEntity._id : rel.fromEntity;
      const toId = typeof rel.toEntity === 'object' ? rel.toEntity._id : rel.toEntity;
      if (fromId === selectedNodeId) neighbors.add(toId);
      if (toId === selectedNodeId) neighbors.add(fromId);
    });
    return neighbors;
  }, [selectedNodeId, safeRelationships]);

  // List of active direct connections for the selected entity
  const activeConnections = useMemo(() => {
    if (!selectedNodeId) return [];
    const conns = [];
    safeRelationships.forEach((rel) => {
      const fromId = typeof rel.fromEntity === 'object' ? rel.fromEntity._id : rel.fromEntity;
      const toId = typeof rel.toEntity === 'object' ? rel.toEntity._id : rel.toEntity;
      const relation = (rel.relationshipType || rel.type || 'LINKED').replace(/_/g, ' ');

      if (fromId === selectedNodeId) {
        const target = safeEntities.find((e) => (e._id === toId || e.id === toId));
        conns.push({
          targetId: toId,
          targetName: target ? (target.name || target.label) : toId,
          relation,
          direction: 'out'
        });
      } else if (toId === selectedNodeId) {
        const source = safeEntities.find((e) => (e._id === fromId || e.id === fromId));
        conns.push({
          targetId: fromId,
          targetName: source ? (source.name || source.label) : fromId,
          relation,
          direction: 'in'
        });
      }
    });
    return conns;
  }, [selectedNodeId, safeRelationships, safeEntities]);

  // Context-aware dynamic cross-correlations that update automatically
  const contextualCorrelations = useMemo(() => {
    const name = (selectedEntity?.name || selectedEntity?.label || '').toLowerCase();
    const type = (selectedEntity?.type || '').toLowerCase();

    if (name.includes('borehole') || name.includes('seam') || type.includes('seam') || type.includes('lithology') || name.includes('mukherjee')) {
      return [
        {
          title: 'Borehole BH-204 ➔ 14.85 MT Proved Reserves',
          subtitle: 'Jharia Sector-VII Barakar Litholog (Seams XIV–XVIII drilled)',
          recommendation: 'Target: Fast-track statutory mine development dossier for RI-II.',
          source: 'cmpdi_borehole_scanned.pdf (Page 1)'
        },
        {
          title: 'Stratigraphic Grade Matrix ➔ G3 to G7 (GCV 4,980–5,940 kcal/kg)',
          subtitle: 'Ash content 18.2% to 26.8% with 2.1% low moisture profile.',
          recommendation: 'Utility: Premium coking and thermal coal link to pithead plants.',
          source: 'cmpdi_borehole_scanned.pdf (Page 1)'
        }
      ];
    }

    if (name.includes('cil') || name.includes('secl') || name.includes('mcl') || type.includes('subsidiary') || type.includes('enterprise')) {
      return [
        {
          title: 'CIL National Output ➔ 773.6 MT Actual vs 780.0 MT Target',
          subtitle: '99.18% achievement rate across 8 operating subsidiaries with 1,619.7 Mcum OBR.',
          recommendation: 'Strategic Action: Rebalance SECL dispatch rakes to bridge -3.5 MT variance.',
          source: 'parliamentary_coal_inquiry_reply.pdf (Page 2)'
        },
        {
          title: `${selectedEntity?.name || 'MCL'} Operational Focus ➔ ${name.includes('mcl') ? '+2.1 MT Surplus (206.1 MT Actual)' : name.includes('secl') ? '-3.5 MT Deficit (178.5 MT Actual)' : 'Subsidiary Matrix'}`,
          subtitle: 'Grounded against Lok Sabha Parliamentary Question No. 3412 annexure.',
          recommendation: 'Action: Align quarterly dispatch targets with South East / East Coast rail corridors.',
          source: 'parliamentary_coal_inquiry_reply.pdf (Page 2)'
        }
      ];
    }

    // Default / Mining Project / Equipment / Compliance
    return [
      {
        title: 'SECL Gevra Project ➔ Stripping Ratio 1.48 m³/t',
        subtitle: 'Complies with DGMS / MoEF&CC environmental clearance benchmark (1.50 m³/t).',
        recommendation: 'Mandate: Enforce biological reclamation of South Dump-3 by 31-MAR-2025.',
        source: 'secl_environmental_notice.jpg (Page 1)'
      },
      {
        title: 'Heavy Earth Moving Machinery ➔ Dragline DL-204 at 86.4%',
        subtitle: 'Continuous CAAQM ambient PM10 sensor recording 78 µg/m³ (< 100 µg/m³ norm).',
        recommendation: 'Maintenance: Perform preventive hydraulic seals inspection during shift rotation.',
        source: 'secl_environmental_notice.jpg (Page 1)'
      }
    ];
  }, [selectedEntity]);

  const flowNodes = useMemo(() => {
    const filtered = safeEntities.filter((entity) => {
      const entityName = (entity.name || entity.label || '').toLowerCase();
      const matchesSearch = !deferredSearchTerm || entityName.includes(deferredSearchTerm.toLowerCase());
      const matchesType = typeFilter === 'All' || (entity.type || '').toLowerCase().includes(typeFilter.toLowerCase());
      return matchesSearch && matchesType;
    });

    const positions = [
      { x: 280, y: 30 },   // CIL
      { x: 70, y: 170 },   // SECL
      { x: 490, y: 170 },  // MCL
      { x: 70, y: 310 },   // Gevra Project
      { x: 10, y: 460 },   // Dragline DL-204
      { x: 190, y: 460 },  // DGMS Safety Norm
      { x: 740, y: 30 },   // Borehole BH-204
      { x: 740, y: 170 },  // Dr. S. K. Mukherjee
      { x: 1000, y: 30 },  // Seam-XVIII
      { x: 1000, y: 170 }, // Seam-XVII
      { x: 1000, y: 310 }, // Seam-XVI
      { x: 1240, y: 100 }  // Barakar Sandstone
    ];

    return filtered.map((entity, index) => {
      const pos = positions[index] || { x: 100 + (index % 3) * 280, y: 50 + Math.floor(index / 3) * 160 };
      const entityId = entity._id || `ent_${index}`;
      const isSelected = entityId === selectedNodeId;
      const isNeighbor = neighborNodeIds.has(entityId);

      return {
        id: entityId,
        type: 'customNode',
        position: pos,
        selected: isSelected,
        data: {
          _id: entityId,
          id: entityId,
          label: entity.name || entity.label,
          name: entity.name || entity.label,
          type: entity.type,
          description: entity.description,
          sourceDoc: entity.sourceDoc || (
            (entity.type || '').includes('Seam') || (entity.name || '').includes('Borehole') || (entity.name || '').includes('Mukherjee')
              ? 'cmpdi_borehole_scanned.pdf (Page 1)'
              : (entity.name || '').includes('Gevra') || (entity.name || '').includes('Dragline') || (entity.name || '').includes('DGMS')
              ? 'secl_environmental_notice.jpg (Page 1)'
              : 'parliamentary_coal_inquiry_reply.pdf (Page 2)'
          ),
          properties: entity.properties || {},
          risk: entity.properties?.riskLevel || entity.risk || 'Verified',
          status: entity.properties?.status || 'Active',
          insight: entity.insight || entity.properties?.insight || 'Entity grounded in official CMPDI/CIL archival records.',
          isSelected,
          isNeighbor,
          hasSelection: Boolean(selectedNodeId),
          onSelect: (nodeData) => {
            setSelectedEntity({
              ...nodeData,
              label: nodeData.label || nodeData.name,
              name: nodeData.name || nodeData.label,
              id: nodeData._id || nodeData.id
            });
            setSelectedEdge(null);
          }
        }
      };
    });
  }, [safeEntities, deferredSearchTerm, typeFilter, selectedNodeId, neighborNodeIds]);

  const handleNodeClick = useCallback((_, node) => {
    setSelectedEntity({
      ...node.data,
      _id: node.id,
      id: node.id,
      label: node.data.label || node.data.name,
      name: node.data.name || node.data.label
    });
    setSelectedEdge(null);
  }, []);

  const handleEdgeClick = useCallback((_, edge) => {
    setSelectedEntity(null);
    setSelectedEdge(edge);
  }, []);

  const flowEdges = useMemo(() => {
    const activeNodeIds = new Set(flowNodes.map((n) => n.id));
    return safeRelationships
      .filter((rel) => {
        const fromId = typeof rel.fromEntity === 'object' ? rel.fromEntity._id : rel.fromEntity;
        const toId = typeof rel.toEntity === 'object' ? rel.toEntity._id : rel.toEntity;
        return activeNodeIds.has(fromId) && activeNodeIds.has(toId);
      })
      .map((rel, index) => {
        const fromId = typeof rel.fromEntity === 'object' ? rel.fromEntity._id : rel.fromEntity;
        const toId = typeof rel.toEntity === 'object' ? rel.toEntity._id : rel.toEntity;
        const isConnected = selectedNodeId && (fromId === selectedNodeId || toId === selectedNodeId);

        return {
          id: rel._id || `rel_${index}`,
          source: fromId,
          target: toId,
          label: (rel.relationshipType || rel.type || 'LINKED').replace(/_/g, ' '),
          animated: Boolean(isConnected || !selectedNodeId),
          style: isConnected
            ? { stroke: '#059669', strokeWidth: 3.5 }
            : selectedNodeId
            ? { stroke: '#cbd5e1', strokeWidth: 1, opacity: 0.25 }
            : { stroke: '#94a3b8', strokeWidth: 1.5 },
          labelStyle: isConnected
            ? { fill: '#065f46', fontSize: 11, fontWeight: 800 }
            : { fill: '#64748b', fontSize: 10, fontWeight: 600, opacity: selectedNodeId ? 0.35 : 1 },
          data: {
            fromId,
            toId,
            description: rel.description || 'Verified semantic relationship extracted from archival records.'
          }
        };
      });
  }, [safeRelationships, flowNodes, selectedNodeId]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      {/* Executive Page Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200/80">
              CMPDI / CIL
            </span>
            <span className="text-xs font-semibold text-slate-500">Autonomous Knowledge Graph</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Geological & Mining Knowledge Graph
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Operational and geological graph mapping cross-subsidiary targets, borehole seam stratigraphy, HEMM equipment, and DGMS compliance directives.
          </p>
        </div>

        <button
          onClick={fetchGraph}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:border-slate-300 hover:text-emerald-800 transition"
        >
          <HiOutlineRefresh className={`text-base ${loading ? 'animate-spin text-emerald-600' : 'text-slate-400'}`} />
          <span>Refresh Graph</span>
        </button>
      </div>

      {/* 4 Dynamic Executive Metric Cards (shown on canvas and comparison tabs) */}
      {activeTab !== 'kpi' && activeTab !== 'stratigraphy' && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {entityCategory === 'geological' ? (
            <>
              <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Proved Coal Reserves</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{selectedEntity?.properties?.provedReserves || '14.85 MT'}</p>
                <p className="text-[11px] font-semibold text-amber-800">Jharia Sector-VII (BH-204)</p>
              </div>
              <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Seam Thickness</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{selectedEntity?.properties?.thickness || '4.3m – 7.3m'}</p>
                <p className="text-[11px] font-semibold text-amber-800">{selectedEntity?.label || 'Workable Column'}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Quality & Grade</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{selectedEntity?.properties?.grade || 'Grade G3 - G7'}</p>
                <p className="text-[11px] font-semibold text-emerald-800">{selectedEntity?.properties?.gcv || '5,420 kcal/kg avg'}</p>
              </div>
              <div className="rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Core Recovery</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">92.4%</p>
                <p className="text-[11px] font-semibold text-cyan-800">Barakar Sandstone Matrix</p>
              </div>
            </>
          ) : entityCategory === 'equipment_compliance' ? (
            <>
              <div className="rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Stripping Ratio</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">1.48 m³/t</p>
                <p className="text-[11px] font-semibold text-emerald-700">Norm: 1.50 m³/t (Compliant)</p>
              </div>
              <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Dragline Availability</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">86.4%</p>
                <p className="text-[11px] font-semibold text-emerald-700">DGMS Benchmark: ≥ 85.0%</p>
              </div>
              <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">CAAQM PM10 Air Quality</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">78 µg/m³</p>
                <p className="text-[11px] font-semibold text-emerald-700">CPCB Ceiling: &lt; 100 µg/m³</p>
              </div>
              <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">Statutory Deadline</p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">31-MAR-2025</p>
                <p className="text-[11px] font-semibold text-rose-700">South Dump-3 Greening</p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  {selectedEntity?.name?.includes('SECL') ? 'SECL Target / Actual' : selectedEntity?.name?.includes('MCL') ? 'MCL Target / Actual' : 'CIL Annual Output'}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {selectedEntity?.properties?.actual || (selectedEntity?.properties?.annualActual ? selectedEntity?.properties?.annualActual : '773.6 MT')}
                </p>
                <p className="text-[11px] font-semibold text-emerald-800">
                  Target: {selectedEntity?.properties?.target || selectedEntity?.properties?.annualTarget || '780.0 MT'}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Production Variance</p>
                <p className={`mt-1 text-2xl font-extrabold ${(selectedEntity?.properties?.variance || '').includes('Deficit') ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {selectedEntity?.properties?.variance || '+2.1 MT Surplus'}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">
                  {selectedEntity?.name?.includes('SECL') ? 'Deficit: -3.5 MT' : selectedEntity?.name?.includes('MCL') ? 'Surplus: +2.1 MT' : '99.18% Quota Achieved'}
                </p>
              </div>
              <div className="rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Overburden Removal (OBR)</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{selectedEntity?.properties?.obr || selectedEntity?.properties?.totalOBR || '1,619.7 Mcum'}</p>
                <p className="text-[11px] font-semibold text-cyan-800">Active Excavation Benches</p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50/60 to-white p-4 shadow-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Offtake / Dispatch</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{selectedEntity?.properties?.offtake || selectedEntity?.properties?.totalOfftake || '758.9 MT'}</p>
                <p className="text-[11px] font-semibold text-slate-500">FSA Coal Supply to Power Plants</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* 3-View Mode Switcher: Knowledge Graph Canvas vs Entity Comparison Matrix vs Operational KPI Analytics */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('canvas')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition-all ${
            activeTab === 'canvas'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
          }`}
        >
          <HiOutlineShare className="text-base text-emerald-700" />
          <span>Interactive Knowledge Canvas</span>
        </button>

        <button
          onClick={() => setActiveTab('comparison')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition-all ${
            activeTab === 'comparison'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
          }`}
        >
          <HiOutlineTable className="text-base text-emerald-700" />
          <span>Cross-Entity Comparison Matrix</span>
          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
            3 Tables
          </span>
        </button>

        <button
          onClick={() => setActiveTab('kpi')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition-all ${
            activeTab === 'kpi'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
          }`}
        >
          <HiOutlineChartBar className="text-base text-emerald-700" />
          <span>Operational KPI Analytics</span>
          <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
            Live Charts
          </span>
        </button>

        <button
          onClick={() => setActiveTab('stratigraphy')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition-all ${
            activeTab === 'stratigraphy'
              ? 'border-amber-600 text-amber-900 bg-amber-50/60'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
          }`}
        >
          <HiOutlineCube className="text-base text-amber-700" />
          <span>2D Borehole Stratigraphy</span>
          <span className="rounded-md bg-amber-200 text-amber-950 px-1.5 py-0.5 text-[9px] font-bold">
            5 CMPDI Boreholes
          </span>
        </button>
      </div>

      {/* VIEW 1: INTERACTIVE KNOWLEDGE CANVAS */}
      {activeTab === 'canvas' && (
        <div className="space-y-6">
          {/* Quick Entity Selector Chips */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/40 p-3 shadow-xs">
            <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-900 shrink-0 mr-1">
              <HiOutlineSparkles className="text-emerald-600 text-sm" />
              Focus Entity:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {safeEntities.map((ent) => {
                const entId = ent._id || ent.id;
                const isEntSelected = entId === selectedNodeId;
                const isEntNeighbor = neighborNodeIds.has(entId);

                return (
                  <button
                    key={entId}
                    type="button"
                    onClick={() => {
                      setSelectedEntity({
                        ...ent,
                        label: ent.name || ent.label,
                        name: ent.name || ent.label,
                        id: entId,
                        _id: entId
                      });
                      setSelectedEdge(null);
                    }}
                    className={`rounded-xl px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      isEntSelected
                        ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 shadow-xs ring-2 ring-emerald-300 scale-105'
                        : isEntNeighbor
                        ? 'border border-emerald-300 bg-emerald-100/70 text-emerald-950 hover:bg-emerald-200'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    {ent.name || ent.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter and Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
                <HiOutlineSearch className="text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search entity (e.g. Seam-XVI)..."
                  className="bg-transparent outline-none w-48"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="All">All Types ({safeEntities.length})</option>
                <option value="Seam">Coal Seams</option>
                <option value="Borehole">Boreholes</option>
                <option value="Subsidiary">Subsidiaries</option>
                <option value="Equipment">HEMM Equipment</option>
                <option value="Compliance">Statutory Norms</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setZoomLevel((prev) => Math.min(1.6, prev + 0.1))}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:bg-slate-100"
              >
                <HiOutlineZoomIn />
                <span>Zoom In</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((prev) => Math.max(0.7, prev - 0.1))}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:bg-slate-100"
              >
                <HiOutlineZoomOut />
                <span>Zoom Out</span>
              </button>
              <button
                type="button"
                onClick={() => { setSearchTerm(''); setTypeFilter('All'); setZoomLevel(1); }}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:bg-slate-100"
              >
                <HiOutlineRefresh />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Main Canvas + Detail Panel Grid */}
          <div className="grid gap-6 lg:grid-cols-[1.55fr_0.85fr]">
            {/* Interactive Graph Canvas */}
            <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-xs overflow-hidden">
              <div className="h-[620px] rounded-2xl bg-gradient-to-br from-slate-50/70 via-white to-slate-50/40 relative">
                <ReactFlow
                  nodes={flowNodes}
                  edges={flowEdges}
                  nodeTypes={nodeTypes}
                  fitView
                  onNodeClick={handleNodeClick}
                  onEdgeClick={handleEdgeClick}
                  proOptions={{ hideAttribution: true }}
                  zoomOnDoubleClick={false}
                >
                  <Background gap={20} color="#cbd5e1" />
                  <Controls className="!bg-white !border-slate-200 !shadow-xs" />
                  <MiniMap
                    nodeColor={(node) => {
                      const type = (node.data?.type || '').toLowerCase();
                      if (type.includes('seam')) return '#f59e0b';
                      if (type.includes('subsidiary') || type.includes('enterprise')) return '#10b981';
                      if (type.includes('project')) return '#06b6d4';
                      if (type.includes('equipment')) return '#059669';
                      return '#94a3b8';
                    }}
                    className="!bg-white/90 !border-slate-200 !rounded-xl !shadow-xs"
                    pannable
                    zoomable
                  />
                </ReactFlow>
              </div>
            </div>

            {/* Selected Entity / Edge Detail Panel (Sticky) */}
            <div className="space-y-6 lg:sticky lg:top-6 self-start">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                {/* Active Entity Inspector Header */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
                    </span>
                    <h2 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                      {selectedEntity ? 'Inspecting Active Entity' : selectedEdge ? 'Selected Relationship' : 'Knowledge Inspector'}
                    </h2>
                  </div>
                  {selectedEntity && (
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">
                      {selectedEntity.type || 'Asset'}
                    </span>
                  )}
                </div>

                {selectedEntity ? (
                  <div className="mt-4 space-y-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                        {selectedEntity.label || selectedEntity.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <span>Source:</span>
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-800 border border-emerald-200/80">
                          {selectedEntity.sourceDoc || 'cmpdi_borehole_scanned.pdf (p. 1)'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                        {selectedEntity.description}
                      </p>
                    </div>

                    {/* Direct Clickable Connected Entities */}
                    {activeConnections.length > 0 && (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <span>Direct Graph Links ({activeConnections.length})</span>
                          <span className="text-[9px] text-slate-400 font-normal">Click to focus</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeConnections.map((conn, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                const target = safeEntities.find((e) => (e._id === conn.targetId || e.id === conn.targetId || e.name === conn.targetName));
                                if (target) {
                                  setSelectedEntity({
                                    ...target,
                                    label: target.name || target.label,
                                    name: target.name || target.label,
                                    id: target._id || target.id,
                                    _id: target._id || target.id
                                  });
                                  setSelectedEdge(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-[11px] font-bold text-emerald-950 shadow-2xs hover:bg-emerald-50 hover:border-emerald-500 transition-all cursor-pointer"
                            >
                              <span className="text-[9px] font-normal text-slate-400">{conn.relation}:</span>
                              <span>{conn.targetName}</span>
                              <span className="text-emerald-700">&rarr;</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Grounded Properties Table */}
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-2 text-xs">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Grounded Properties</p>
                      {Object.entries(selectedEntity.properties || {}).map(([key, val]) => (
                        <div key={key} className="flex justify-between py-1 border-b border-slate-200/50 text-[11px]">
                          <span className="text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                          <span className="font-semibold text-slate-800">{String(val)}</span>
                        </div>
                      ))}
                    </div>

                    {/* AI Grounded Insight */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        <HiOutlineSparkles className="text-emerald-700" />
                        <span className="uppercase text-[10px] tracking-wider text-emerald-800">AI Grounded Insight</span>
                      </div>
                      <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                        {selectedEntity.insight || selectedEntity.properties?.insight || 'Directly correlated with CMPDI exploration archive and CIL FY 2024-25 parliamentary reply.'}
                      </p>
                    </div>

                    {((selectedEntity.label || selectedEntity.name || '').includes('Borehole') || (selectedEntity.label || selectedEntity.name || '').includes('Seam') || (selectedEntity.type || '').toLowerCase().includes('seam') || (selectedEntity.type || '').toLowerCase().includes('geological')) && (
                      <button
                        onClick={() => handleTabSwitch('stratigraphy')}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition"
                      >
                        <HiOutlineCube className="text-sm" />
                        <span>Inspect in 2D Stratigraphic Visualizer &rarr;</span>
                      </button>
                    )}
                  </div>
                ) : selectedEdge ? (
                  <div className="mt-4 space-y-3">
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                      Discovered Edge
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      {selectedEdge.label}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {selectedEdge.data?.description || 'Semantic link derived from cross-referencing multi-document CIL sources.'}
                    </p>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Click any node or connection on the canvas to inspect its grounded geological properties.
                  </div>
                )}
              </div>

              {/* Dynamic Contextual Cross-Correlations */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between text-slate-800 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <HiOutlineAdjustments className="text-base text-emerald-600" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Dynamic Cross-Correlations</h2>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Context-Aware
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {contextualCorrelations.map((corr, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs space-y-1">
                      <p className="font-extrabold text-slate-900">{corr.title}</p>
                      <p className="text-[11px] text-slate-500">{corr.subtitle}</p>
                      <p className="font-semibold text-emerald-800 text-[11px]">{corr.recommendation}</p>
                      <p className="text-[9px] font-medium text-slate-400 pt-0.5">Footnote Citation: {corr.source}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Contextual KPI Analytics Dashboard */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex rounded-md px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${
                    entityCategory === 'geological' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                    entityCategory === 'equipment_compliance' ? 'bg-cyan-100 text-cyan-900 border border-cyan-300' :
                    'bg-emerald-100 text-emerald-950 border border-emerald-300'
                  }`}>
                    {entityCategory === 'geological' ? 'GEOLOGICAL LITHOLOGY KPI MODE' :
                     entityCategory === 'equipment_compliance' ? 'HEMM FLEET & COMPLIANCE KPI MODE' :
                     'SUBSIDIARY OPERATIONAL KPI MODE'}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Active Focus: <strong className="text-slate-900">{selectedEntity?.label || selectedEntity?.name}</strong>
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                  {entityCategory === 'geological' ? 'Borehole BH-204 Seam Stratigraphy, Thickness & Quality Curve' :
                   entityCategory === 'equipment_compliance' ? 'Gevra Opencast Machinery Fleet Availability & Environmental Clearance' :
                   'Coal India Operating Subsidiaries: Target vs Actual Extraction & Offtake Analytics'}
                </h3>
              </div>

              {/* Action Buttons with auto-scroll to top */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleTabSwitch('comparison', entityCategory === 'geological' ? 'seams' : entityCategory === 'equipment_compliance' ? 'equipment' : 'subsidiaries')}
                  className="rounded-xl border border-emerald-400 bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-950 hover:bg-emerald-200 transition cursor-pointer"
                >
                  View Filtered Matrix &rarr;
                </button>
                <button
                  type="button"
                  onClick={() => handleTabSwitch('kpi')}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer"
                >
                  View KPI Suite &rarr;
                </button>
                {entityCategory === 'geological' && (
                  <button
                    type="button"
                    onClick={() => handleTabSwitch('stratigraphy')}
                    className="rounded-xl border border-amber-400 bg-amber-200 text-amber-950 px-3.5 py-1.5 text-xs font-black hover:bg-amber-300 transition cursor-pointer"
                  >
                    View 2D Borehole Core &rarr;
                  </button>
                )}
              </div>
            </div>

            {/* DYNAMIC CHARTS GRID */}
            {entityCategory === 'geological' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 1: Seam Thickness & Stratigraphic Depth Column */}
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        Seam Thickness (m) by Stratigraphic Depth
                      </p>
                      <p className="text-[11px] text-slate-500">Descending depth sequence in Jharia Sector-VII core</p>
                    </div>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      CMPDI/JHR/BH-204
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={SEAM_DEPTH_THICKNESS_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#fed7aa" />
                        <XAxis dataKey="seam" tick={{ fill: '#78350f', fontSize: 11, fontWeight: 700 }} />
                        <YAxis tick={{ fill: '#78350f', fontSize: 10 }} unit="m" />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-xl border border-amber-300 bg-white p-2.5 text-xs shadow-md">
                                  <p className="font-extrabold text-amber-950">{d.seam} ({d.grade})</p>
                                  <p className="text-amber-800 font-bold">Thickness: {d.thicknessM} meters</p>
                                  <p className="text-slate-600">Depth From Surface: {d.depthM} m</p>
                                  <p className="text-emerald-700 font-semibold">GCV: {d.gcv} kcal/kg</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar
                          dataKey="thicknessM"
                          name="Thickness (m)"
                          fill="#d97706"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: GCV Quality vs Ash Content */}
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        Thermal Calorific Value (kcal/kg) & Ash Content (%)
                      </p>
                      <p className="text-[11px] text-slate-500">Quality curve across Barakar coal column</p>
                    </div>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      Proved: 14.85 MT
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={SEAM_STRATIGRAPHY_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#fed7aa" />
                        <XAxis dataKey="seam" tick={{ fill: '#78350f', fontSize: 11, fontWeight: 700 }} />
                        <YAxis tick={{ fill: '#78350f', fontSize: 10 }} />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-xl border border-amber-300 bg-white p-2.5 text-xs shadow-md">
                                  <p className="font-extrabold text-amber-950">{d.seam}</p>
                                  <p className="text-amber-800 font-bold">GCV: {d.gcvKcalKg} kcal/kg ({d.grade})</p>
                                  <p className="text-slate-600">Ash Content: {d.ashPct}%</p>
                                  <p className="text-emerald-700 font-semibold">Proved: {d.reservesMT} MT</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="gcvKcalKg" name="GCV (kcal/kg)" fill="#b45309" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            ) : entityCategory === 'equipment_compliance' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 1: Statutory Compliance Benchmarks vs Actuals */}
                <div className="rounded-2xl border border-cyan-200/80 bg-cyan-50/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-cyan-900">
                        Operational Benchmark vs Statutory Compliance Norm
                      </p>
                      <p className="text-[11px] text-slate-500">DGMS safety & CAAQM ambient standards</p>
                    </div>
                    <span className="text-[10px] font-bold text-cyan-800 bg-cyan-100 px-2 py-0.5 rounded">
                      SECL Gevra Project
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={COMPLIANCE_METRICS_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#bae6fd" />
                        <XAxis dataKey="parameter" tick={{ fill: '#0c4a6e', fontSize: 10, fontWeight: 700 }} />
                        <YAxis tick={{ fill: '#0c4a6e', fontSize: 10 }} />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-xl border border-cyan-300 bg-white p-2.5 text-xs shadow-md">
                                  <p className="font-extrabold text-cyan-950">{d.parameter}</p>
                                  <p className="text-emerald-700 font-bold">Audited Value: {d.audited} {d.unit}</p>
                                  <p className="text-slate-600">Prescribed Norm: {d.statutoryNorm} {d.unit}</p>
                                  <p className="text-cyan-800 font-semibold mt-1">Status: 100% Compliant</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="audited" name="Audited Value" fill="#0891b2" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="statutoryNorm" name="Prescribed Norm" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Heavy Earthmoving Machinery Availability */}
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                        HEMM Machinery Mechanical Availability (%)
                      </p>
                      <p className="text-[11px] text-slate-500">DGMS benchmark threshold: ≥ 85.0%</p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      Dragline DL-204 Bench
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={FLEET_AVAILABILITY_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#a7f3d0" />
                        <XAxis dataKey="machinery" tick={{ fill: '#064e3b', fontSize: 10, fontWeight: 700 }} />
                        <YAxis domain={[70, 100]} tick={{ fill: '#064e3b', fontSize: 10 }} unit="%" />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-xl border border-emerald-300 bg-white p-2.5 text-xs shadow-md">
                                  <p className="font-extrabold text-emerald-950">{d.machinery}</p>
                                  <p className="text-emerald-700 font-bold">Availability: {d.availabilityPct}%</p>
                                  <p className="text-slate-600">DGMS Threshold: {d.benchmarkPct}%</p>
                                  <p className="text-emerald-800 font-semibold mt-1">Status: {d.status}</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="availabilityPct" name="Availability %" fill="#059669" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="benchmarkPct" name="DGMS Benchmark" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 1: Subsidiary Production Target vs Actual */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Subsidiary Production vs Target (MT)
                      </p>
                      <p className="text-[11px] text-slate-500">Coal India FY 2024-25 parliamentary report</p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      CIL: 773.6 MT
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={SUBSIDIARY_COMPARISON_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="subsidiary" tick={{ fill: '#334155', fontSize: 10, fontWeight: 700 }} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 9 }} />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                                  <p className="font-extrabold text-slate-900">{d.subsidiary}</p>
                                  <p className="text-emerald-700 font-bold">Actual: {d.actualMT} MT</p>
                                  <p className="text-amber-700 font-bold">Target: {d.targetMT} MT</p>
                                  <p className="text-slate-600 mt-1">Variance: {d.status}</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="actualMT" name="Actual (MT)" fill="#059669" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="targetMT" name="Target (MT)" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Overburden Removal (OBR) vs Offtake */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Overburden Removal (Mcum) vs Offtake (MT)
                      </p>
                      <p className="text-[11px] text-slate-500">Stripping volume against dispatch realization</p>
                    </div>
                    <span className="text-[10px] font-bold text-cyan-800 bg-cyan-100 px-2 py-0.5 rounded">
                      OBR: 1619.7 Mcum
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={SUBSIDIARY_COMPARISON_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="subsidiary" tick={{ fill: '#334155', fontSize: 10, fontWeight: 700 }} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 9 }} />
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                                  <p className="font-extrabold text-slate-900">{d.subsidiary}</p>
                                  <p className="text-cyan-700 font-bold">OBR: {d.obrMcum} Mcum</p>
                                  <p className="text-slate-800 font-semibold">Offtake: {d.offtakeMT} MT</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="obrMcum" name="OBR (Mcum)" fill="#0891b2" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="offtakeMT" name="Offtake (MT)" fill="#475569" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: CROSS-ENTITY COMPARISON MATRIX */}
      {activeTab === 'comparison' && (
        <div className="space-y-8">
          {/* Comparison Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">Filter Matrix:</span>
              {[
                { id: 'all', label: 'All 3 Matrices' },
                { id: 'subsidiaries', label: 'Subsidiary Yields' },
                { id: 'seams', label: 'Borehole Seams' },
                { id: 'equipment', label: 'HEMM & Compliance' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setComparisonFilter(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                    comparisonFilter === f.id
                      ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Total Grounded Entities Audited: <span className="font-bold text-slate-900">17 Records</span>
            </div>
          </div>

          {/* TABLE 1: CIL Subsidiary Production & Offtake Performance Matrix */}
          {(comparisonFilter === 'all' || comparisonFilter === 'subsidiaries') && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 uppercase">
                      Matrix 1 • CIL Operational Output
                    </span>
                    <span className="text-xs font-semibold text-slate-400">parliamentary_coal_inquiry_reply.pdf</span>
                  </div>
                  <h3 className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                    Subsidiary-Wise Raw Coal Production & Offtake Performance Matrix (FY 2024-25)
                  </h3>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    3 Subsidiaries Exceeded Quota
                  </span>
                  <span className="text-amber-800 font-bold bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    5 Minor Deficits
                  </span>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/90 uppercase tracking-wider text-slate-700 font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Subsidiary</th>
                      <th className="px-4 py-3">Target (MT)</th>
                      <th className="px-4 py-3">Actual Output (MT)</th>
                      <th className="px-4 py-3">Variance (MT)</th>
                      <th className="px-4 py-3">OBR (Mcum)</th>
                      <th className="px-4 py-3">Offtake (MT)</th>
                      <th className="px-4 py-3">Achievement %</th>
                      <th className="px-4 py-3">Risk Tier</th>
                      <th className="px-4 py-3">Performance Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {SUBSIDIARY_COMPARISON_DATA.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.subsidiary}</td>
                        <td className="px-4 py-3 font-medium text-slate-600">{row.targetMT}</td>
                        <td className="px-4 py-3 font-bold text-emerald-900">{row.actualMT}</td>
                        <td className="px-4 py-3 font-bold">
                          <span className={row.varianceMT >= 0 ? 'text-emerald-700' : 'text-amber-700'}>
                            {row.varianceMT > 0 ? `+${row.varianceMT}` : row.varianceMT} MT
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-cyan-800">{row.obrMcum}</td>
                        <td className="px-4 py-3 font-medium text-slate-700">{row.offtakeMT}</td>
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.achievementPct}%</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            row.risk === 'Low Risk' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {row.risk}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            row.status.includes('Surplus')
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : row.status.includes('Deficit')
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TABLE 2: Borehole CMPDI/JHR/BH-204 Seam Stratigraphy Matrix */}
          {(comparisonFilter === 'all' || comparisonFilter === 'seams') && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 uppercase">
                      Matrix 2 • Geological Stratigraphy
                    </span>
                    <span className="text-xs font-semibold text-slate-400">cmpdi_borehole_scanned.pdf (BH-204)</span>
                  </div>
                  <h3 className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                    Borehole Seam Stratigraphy, Thickness & Coal Quality Grading Matrix
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                  Total Sector-VII Proved Reserves: 14.85 MT
                </div>
              </div>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/90 uppercase tracking-wider text-slate-700 font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Coal Seam</th>
                      <th className="px-4 py-3">Stratigraphic Depth</th>
                      <th className="px-4 py-3">Thickness (m)</th>
                      <th className="px-4 py-3">Ash Content (%)</th>
                      <th className="px-4 py-3">Moisture (%)</th>
                      <th className="px-4 py-3">GCV (kcal/kg)</th>
                      <th className="px-4 py-3">Coal Grade</th>
                      <th className="px-4 py-3">Proved Reserves (MT)</th>
                      <th className="px-4 py-3">Certification Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {SEAM_STRATIGRAPHY_DATA.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.seam}</td>
                        <td className="px-4 py-3 font-medium text-slate-600">{row.depthRange}</td>
                        <td className="px-4 py-3 font-bold text-slate-900">{row.thicknessM} m</td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{row.ashPct}%</td>
                        <td className="px-4 py-3 font-medium text-slate-500">{row.moisturePct}%</td>
                        <td className="px-4 py-3 font-extrabold text-amber-700">{row.gcvKcalKg} kcal/kg</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 border border-amber-200">
                            {row.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-800">{row.reservesMT} MT</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TABLE 3: HEMM Assets & Statutory Environmental Directives Matrix */}
          {(comparisonFilter === 'all' || comparisonFilter === 'equipment') && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-800 uppercase">
                      Matrix 3 • Machinery & Compliance
                    </span>
                    <span className="text-xs font-semibold text-slate-400">secl_environmental_notice.jpg</span>
                  </div>
                  <h3 className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                    HEMM Machinery Fleet & Statutory Environmental Compliance Audit Matrix
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-900 bg-cyan-50 px-3 py-1.5 rounded-xl border border-cyan-200">
                  DGMS / CPCB Statutory Audit: 100% Compliant
                </div>
              </div>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/90 uppercase tracking-wider text-slate-700 font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Monitored Entity / Facility</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Operational Parameter</th>
                      <th className="px-4 py-3">Observed Value</th>
                      <th className="px-4 py-3">Statutory Benchmark</th>
                      <th className="px-4 py-3">Compliance Status</th>
                      <th className="px-4 py-3">Prescribed Directive / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {EQUIPMENT_COMPLIANCE_DATA.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.entity}</td>
                        <td className="px-4 py-3 font-medium text-slate-500">{row.category}</td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{row.parameter}</td>
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.recordedValue}</td>
                        <td className="px-4 py-3 font-medium text-slate-600">{row.benchmark}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            row.compliance === 'Optimal' || row.compliance === 'Compliant'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}>
                            {row.compliance}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: OPERATIONAL KPI ANALYTICS */}
      {activeTab === 'kpi' && (
        <div className="space-y-8 animate-fade-in">
          {/* Executive Control Header & Domain Switcher */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                    Ministry of Coal • CIL
                  </span>
                  <span className="text-xs font-semibold text-slate-500">Official Operational Intelligence Engine</span>
                </div>
                <h2 className="mt-1.5 text-xl font-black text-slate-900 tracking-tight">
                  Executive KPI Decision & Analytics Center
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Real-time multi-subsidiary production quotas, borehole stratigraphy reserve models, HEMM availability telemetry, and national coalfield GIS.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={exportKpiCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 transition shadow-2xs"
                  title="Export current operational KPI dataset as an official CSV briefing"
                >
                  <HiOutlineDownload className="text-emerald-700 text-sm" />
                  <span>Export Official CSV Dossier</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedSubsidiary('all');
                    setSelectedSeamKpi('all');
                    setSelectedEquipmentKpi('all');
                    setSelectedCoalfieldKpi('all');
                    setKpiSearchTerm('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                >
                  <HiOutlineRefresh className="text-slate-400 text-sm" />
                  <span>Reset Filters</span>
                </button>
              </div>
            </div>

            {/* 4 Interactive Domain Switcher Tabs */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                onClick={() => setKpiDomain('subsidiaries')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  kpiDomain === 'subsidiaries'
                    ? 'border-emerald-600 bg-emerald-50/80 shadow-xs ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Domain 1</span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.2 text-[9px] font-extrabold text-emerald-800">8 Subsidiaries</span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-slate-900">CIL Subsidiaries & Quotas</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Target vs Actual MT, OBR & Offtake</p>
              </button>

              <button
                onClick={() => setKpiDomain('geological')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  kpiDomain === 'geological'
                    ? 'border-amber-600 bg-amber-50/80 shadow-xs ring-2 ring-amber-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Domain 2</span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-800">5 Seams</span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-slate-900">Borehole Stratigraphy (BH-204)</p>
                <p className="text-[10px] text-slate-500 mt-0.5">GCV vs Ash %, Core Recovery & Depth</p>
              </button>

              <button
                onClick={() => setKpiDomain('equipment')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  kpiDomain === 'equipment'
                    ? 'border-cyan-600 bg-cyan-50/80 shadow-xs ring-2 ring-cyan-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Domain 3</span>
                  <span className="rounded bg-cyan-100 px-1.5 py-0.2 text-[9px] font-extrabold text-cyan-800">DGMS Benchmark</span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-slate-900">HEMM Fleet & Compliance</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Availability vs 85% norm & CAAQM PM10</p>
              </button>

              <button
                onClick={() => setKpiDomain('coalfields')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  kpiDomain === 'coalfields'
                    ? 'border-purple-600 bg-purple-50/80 shadow-xs ring-2 ring-purple-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Domain 4</span>
                  <span className="rounded bg-purple-100 px-1.5 py-0.2 text-[9px] font-extrabold text-purple-800">7 Coalfields</span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-slate-900">National Coalfield GIS</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Regional Institutes & Proved Reserves</p>
              </button>
            </div>

            {/* Entity Filter Pills Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4">
              <span className="mr-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Filter & Inspect:
              </span>

              {kpiDomain === 'subsidiaries' && (
                <>
                  <button
                    onClick={() => setSelectedSubsidiary('all')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                      selectedSubsidiary === 'all'
                        ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All CIL Subsidiaries (8)
                  </button>
                  {SUBSIDIARY_COMPARISON_DATA.map((sub) => (
                    <button
                      key={sub.subsidiary}
                      onClick={() => setSelectedSubsidiary(sub.subsidiary)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                        selectedSubsidiary === sub.subsidiary
                          ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-300 shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{sub.subsidiary}</span>
                      <span className={`rounded px-1 py-0.2 text-[9px] font-extrabold ${
                        sub.varianceMT >= 0 ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-950'
                      }`}>
                        {sub.varianceMT >= 0 ? `+${sub.varianceMT}` : sub.varianceMT} MT
                      </span>
                    </button>
                  ))}
                </>
              )}

              {kpiDomain === 'geological' && (
                <>
                  <button
                    onClick={() => setSelectedSeamKpi('all')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                      selectedSeamKpi === 'all'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Borehole Seams (5)
                  </button>
                  {SEAM_STRATIGRAPHY_DATA.map((sm) => (
                    <button
                      key={sm.seam}
                      onClick={() => setSelectedSeamKpi(sm.seam)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                        selectedSeamKpi === sm.seam
                          ? 'bg-amber-700 text-white ring-2 ring-amber-500 shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{sm.seam}</span>
                      <span className="rounded bg-amber-200 px-1 py-0.2 text-[9px] font-extrabold text-amber-950">
                        {sm.grade}
                      </span>
                    </button>
                  ))}
                </>
              )}

              {kpiDomain === 'equipment' && (
                <>
                  <button
                    onClick={() => setSelectedEquipmentKpi('all')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                      selectedEquipmentKpi === 'all'
                        ? 'bg-cyan-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Fleet Machinery (4)
                  </button>
                  {FLEET_AVAILABILITY_DATA.map((eq) => (
                    <button
                      key={eq.machinery}
                      onClick={() => setSelectedEquipmentKpi(eq.machinery)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                        selectedEquipmentKpi === eq.machinery
                          ? 'bg-cyan-700 text-white ring-2 ring-cyan-500 shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{eq.machinery}</span>
                      <span className="rounded bg-cyan-200 px-1 py-0.2 text-[9px] font-extrabold text-cyan-950">
                        {eq.availabilityPct}%
                      </span>
                    </button>
                  ))}
                </>
              )}

              {kpiDomain === 'coalfields' && (
                <>
                  <button
                    onClick={() => setSelectedCoalfieldKpi('all')}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                      selectedCoalfieldKpi === 'all'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All 7 National Coalfields
                  </button>
                  {COALFIELD_GIS_DATA.map((cf) => (
                    <button
                      key={cf.id}
                      onClick={() => setSelectedCoalfieldKpi(cf.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                        selectedCoalfieldKpi === cf.id
                          ? 'bg-purple-700 text-white ring-2 ring-purple-500 shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{cf.name.split(' ')[0]}</span>
                      <span className="rounded bg-purple-200 px-1 py-0.2 text-[9px] font-extrabold text-purple-950">
                        {cf.subsidiary}
                      </span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* 4 Scorecards Dynamically Recalculated Based on Active Domain and Selection */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpiDomain === 'subsidiaries' ? (
              activeSubsidiaryObj ? (
                <>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">{activeSubsidiaryObj.subsidiary} Achievement</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSubsidiaryObj.achievementPct}%</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">{activeSubsidiaryObj.actualMT} MT Actual / {activeSubsidiaryObj.targetMT} MT Target</p>
                  </div>
                  <div className={`rounded-2xl border ${activeSubsidiaryObj.varianceMT >= 0 ? 'border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white' : 'border-amber-200 bg-gradient-to-br from-amber-50/80 to-white'} p-5 shadow-xs`}>
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${activeSubsidiaryObj.varianceMT >= 0 ? 'text-emerald-800' : 'text-amber-800'}`}>Production Variance</p>
                    <p className={`mt-2 text-3xl font-black ${activeSubsidiaryObj.varianceMT >= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {activeSubsidiaryObj.varianceMT > 0 ? `+${activeSubsidiaryObj.varianceMT}` : activeSubsidiaryObj.varianceMT} MT
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">{activeSubsidiaryObj.status}</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Overburden Removal (OBR)</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSubsidiaryObj.obrMcum} Mcum</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">Active Excavation Benches</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Dispatches / Offtake</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSubsidiaryObj.offtakeMT} MT</p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">FSA Supply to Thermal Plants</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">CIL National Target Achievement</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">99.18%</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">773.6 MT Actual / 780.0 MT Target</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Total CIL Overburden (OBR)</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">1,619.7 Mcum</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">Across all 8 operating subsidiaries</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">National Offtake Dispatched</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">744.7 MT</p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">Power corridor rail evacuation</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Top Producing Subsidiary</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">MCL (206.1 MT)</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">+2.1 MT Surplus over 204.0 MT Quota</p>
                  </div>
                </>
              )
            ) : kpiDomain === 'geological' ? (
              activeSeamObj ? (
                <>
                  <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">{activeSeamObj.seam} Calorific Value</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSeamObj.gcvKcalKg} <span className="text-base font-bold text-amber-700">kcal/kg</span></p>
                    <p className="mt-1 text-xs text-amber-700 font-semibold">{activeSeamObj.grade} Certified Thermal Standard</p>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Workable Thickness</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSeamObj.thicknessM} <span className="text-base font-bold text-amber-700">m</span></p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">Depth Column: {activeSeamObj.depthRange}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Ash & Moisture Content</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSeamObj.ashPct}% <span className="text-base font-bold text-slate-500">Ash</span></p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">{activeSeamObj.moisturePct}% Moisture profile</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Proved Reserves</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeSeamObj.reservesMT} MT</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">Status: {activeSeamObj.status}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Proved Sector-VII Reserves</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">14.85 MT</p>
                    <p className="mt-1 text-xs text-amber-700 font-semibold">CMPDI/JHR/BH-204 (Seams XIV-XVIII)</p>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Total Workable Column</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">31.5 m</p>
                    <p className="mt-1 text-xs text-amber-700 font-semibold">5 Barakar Formation Seams Drilled</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Average Calorific Yield</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">4,888 <span className="text-base font-bold text-emerald-700">kcal/kg</span></p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">Grade G3 to G11 Spectrum</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Barakar Core Recovery Rate</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">92.4%</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">Dr. S. K. Mukherjee Verified</p>
                  </div>
                </>
              )
            ) : kpiDomain === 'equipment' ? (
              activeEquipmentObj ? (
                <>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">{activeEquipmentObj.machinery} Availability</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeEquipmentObj.availabilityPct}%</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">DGMS Benchmark: ≥ {activeEquipmentObj.benchmarkPct}%</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Operational Margin</p>
                    <p className="mt-2 text-3xl font-black text-emerald-700">+{(activeEquipmentObj.availabilityPct - activeEquipmentObj.benchmarkPct).toFixed(1)}%</p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">Above DGMS statutory safety threshold</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Telemetry Status</p>
                    <p className="mt-2 text-2xl font-black text-slate-900">{activeEquipmentObj.status}</p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">Real-time SCADA feed active</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Deployment Site</p>
                    <p className="mt-2 text-2xl font-black text-slate-900">Gevra Opencast</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">Overburden Bench #3</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">HEMM Dragline Availability</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">86.4%</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">Exceeds 85% DGMS Statutory Norm</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Gevra CAAQM Air Quality</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">78 µg/m³</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">Compliant (&lt; 100 µg/m³ Norm)</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Stripping Ratio</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">1.48 m³/t</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">Norm: 1.50 m³/t Benchmark</p>
                  </div>
                  <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">Reclamation Deadline</p>
                    <p className="mt-2 text-2xl font-black text-slate-900">31-MAR-2025</p>
                    <p className="mt-1 text-xs text-rose-700 font-semibold">Gevra South Dump-3 Phase 1</p>
                  </div>
                </>
              )
            ) : (
              activeCoalfieldObj ? (
                <>
                  <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Proved Field Reserves</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeCoalfieldObj.provedReservesMT} MT</p>
                    <p className="mt-1 text-xs text-purple-700 font-semibold">{activeCoalfieldObj.regionalInstitute}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Annual Output (MT)</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{activeCoalfieldObj.annualProductionMT} MT</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">Target: {activeCoalfieldObj.targetMT} MT ({activeCoalfieldObj.achievementPct}%)</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Geodetic Elevation</p>
                    <p className="mt-2 text-2xl font-black text-slate-900">{activeCoalfieldObj.elevation}</p>
                    <p className="mt-1 text-xs text-slate-500 font-semibold">{activeCoalfieldObj.coordinates.formatted}</p>
                  </div>
                  <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Primary Coal Grade</p>
                    <p className="mt-2 text-lg font-black text-slate-900">{activeCoalfieldObj.primaryCoalGrade}</p>
                    <p className="mt-1 text-xs text-purple-700 font-semibold">Subsidiary: {activeCoalfieldObj.subsidiaryFullName}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">National Coalfields Audited</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">7 Major Basins</p>
                    <p className="mt-1 text-xs text-purple-700 font-semibold">Jharia, Gevra, Singrauli, Talcher, etc.</p>
                  </div>
                  <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">Total Proved Field Reserves</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">506.85 MT</p>
                    <p className="mt-1 text-xs text-purple-700 font-semibold">CMPDI Regional Institutes I-VII</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Aggregate Annual Output</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">746.7 MT</p>
                    <p className="mt-1 text-xs text-emerald-700 font-semibold">96.5% of National Total Output</p>
                  </div>
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/80 to-white p-5 shadow-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">Mean Stripping Ratio</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">2.15 m³/t</p>
                    <p className="mt-1 text-xs text-cyan-700 font-semibold">Opencast Bench Benchmark</p>
                  </div>
                </>
              )
            )}
          </div>

          {/* Interactive Inspection Dossier (Shows when an item is selected) */}
          {(activeSubsidiaryObj || activeSeamObj || activeEquipmentObj || activeCoalfieldObj) && (
            <div className="rounded-3xl border border-emerald-300 bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/40 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-emerald-200/70 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-100 text-emerald-950 font-black text-base shadow-2xs">
                    {activeSubsidiaryObj ? activeSubsidiaryObj.subsidiary : activeSeamObj ? 'SM' : activeEquipmentObj ? 'EQ' : 'CF'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">Active Operational Dossier</span>
                      <span className="rounded bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.2 text-[9px] font-black uppercase">
                        Verified Government Ground Truth
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900">
                      {activeSubsidiaryObj ? `${activeSubsidiaryObj.subsidiary} (Coal India Subsidiary)` :
                       activeSeamObj ? `${activeSeamObj.seam} — Barakar Lithology Column` :
                       activeEquipmentObj ? `${activeEquipmentObj.machinery} — HEMM Asset Profile` :
                       activeCoalfieldObj?.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      // Switch to canvas and focus on this node if exists
                      setActiveTab('canvas');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400 bg-white px-3.5 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-50 transition shadow-2xs"
                  >
                    <HiOutlineShare className="text-emerald-700 text-sm" />
                    <span>Cross-Inspect in Knowledge Canvas</span>
                  </button>
                </div>
              </div>

              {/* Dossier Body */}
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {activeSubsidiaryObj && (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Target Achievement</p>
                      <p className="text-base font-extrabold text-slate-900 mt-0.5">{activeSubsidiaryObj.achievementPct}%</p>
                      <p className="text-[10px] text-slate-400">{activeSubsidiaryObj.actualMT} MT vs {activeSubsidiaryObj.targetMT} MT</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Variance</p>
                      <p className={`text-base font-extrabold mt-0.5 ${activeSubsidiaryObj.varianceMT >= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {activeSubsidiaryObj.varianceMT > 0 ? `+${activeSubsidiaryObj.varianceMT}` : activeSubsidiaryObj.varianceMT} MT
                      </p>
                      <p className="text-[10px] text-slate-400">{activeSubsidiaryObj.status}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Overburden (OBR)</p>
                      <p className="text-base font-extrabold text-cyan-800 mt-0.5">{activeSubsidiaryObj.obrMcum} Mcum</p>
                      <p className="text-[10px] text-slate-400">Excavation volume</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Audit Provenance</p>
                      <p className="text-xs font-bold text-emerald-800 mt-0.5">parliamentary_coal_inquiry_reply.pdf</p>
                      <p className="text-[10px] text-slate-400">Lok Sabha Q. 3412 Annexure</p>
                    </div>
                  </>
                )}

                {activeSeamObj && (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Stratigraphic Grade</p>
                      <p className="text-base font-extrabold text-amber-900 mt-0.5">{activeSeamObj.grade}</p>
                      <p className="text-[10px] text-slate-400">{activeSeamObj.gcvKcalKg} kcal/kg GCV</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Depth Range</p>
                      <p className="text-base font-extrabold text-slate-900 mt-0.5">{activeSeamObj.depthRange}</p>
                      <p className="text-[10px] text-slate-400">Thickness: {activeSeamObj.thicknessM}m</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Ash & Moisture</p>
                      <p className="text-base font-extrabold text-slate-900 mt-0.5">{activeSeamObj.ashPct}% Ash</p>
                      <p className="text-[10px] text-slate-400">{activeSeamObj.moisturePct}% Moisture profile</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Core Recovery Certification</p>
                      <p className="text-xs font-bold text-amber-900 mt-0.5">cmpdi_borehole_scanned.pdf</p>
                      <p className="text-[10px] text-slate-400">Signed Dr. S. K. Mukherjee</p>
                    </div>
                  </>
                )}

                {activeEquipmentObj && (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Operational Availability</p>
                      <p className="text-base font-extrabold text-cyan-900 mt-0.5">{activeEquipmentObj.availabilityPct}%</p>
                      <p className="text-[10px] text-slate-400">Norm: ≥ {activeEquipmentObj.benchmarkPct}%</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Telemetry Health</p>
                      <p className="text-base font-extrabold text-emerald-700 mt-0.5">{activeEquipmentObj.status}</p>
                      <p className="text-[10px] text-slate-400">Real-time SCADA feed</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Operating Sector</p>
                      <p className="text-base font-extrabold text-slate-900 mt-0.5">Gevra Opencast Mine</p>
                      <p className="text-[10px] text-slate-400">SECL Flagship Complex</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Statutory Standard</p>
                      <p className="text-xs font-bold text-emerald-800 mt-0.5">secl_environmental_notice.jpg</p>
                      <p className="text-[10px] text-slate-400">DGMS Circular CMR 2017</p>
                    </div>
                  </>
                )}

                {activeCoalfieldObj && (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">CMPDI Regional Authority</p>
                      <p className="text-xs font-extrabold text-purple-900 mt-0.5">{activeCoalfieldObj.regionalInstitute}</p>
                      <p className="text-[10px] text-slate-400">{activeCoalfieldObj.elevation}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Proved Reserves</p>
                      <p className="text-base font-extrabold text-slate-900 mt-0.5">{activeCoalfieldObj.provedReservesMT} MT</p>
                      <p className="text-[10px] text-slate-400">Extractable Coal Core</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Annual Production</p>
                      <p className="text-base font-extrabold text-emerald-700 mt-0.5">{activeCoalfieldObj.annualProductionMT} MT</p>
                      <p className="text-[10px] text-slate-400">Target: {activeCoalfieldObj.targetMT} MT</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white/80 p-3">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Geospatial Coordinates</p>
                      <p className="text-xs font-mono font-bold text-slate-700 mt-0.5">{activeCoalfieldObj.coordinates.formatted}</p>
                      <p className="text-[10px] text-slate-400">Elevation: {activeCoalfieldObj.elevation}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* KPI Chart 1: Dynamic Primary Chart with Metric Switchers */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <HiOutlineChartBar className="text-emerald-700 text-base" />
                  <span>
                    {kpiDomain === 'subsidiaries' ? 'Subsidiary Production vs Target Quota & Overburden Removal' :
                     kpiDomain === 'geological' ? 'Borehole Seam Stratigraphy: Calorific Value (GCV) vs Ash Content Profile' :
                     kpiDomain === 'equipment' ? 'HEMM Heavy Machinery Availability vs DGMS Statutory Norm' :
                     'National Coalfield Proved Reserves vs Annual Output (MT)'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {kpiDomain === 'subsidiaries' ? 'Click on any bar or subsidiary above to drill down into actual vs target production figures.' :
                   kpiDomain === 'geological' ? 'Click on any seam bar to inspect Barakar formation depth, thickness, and GCV analysis.' :
                   kpiDomain === 'equipment' ? 'Auditing heavy fleet availability against statutory CMR 2017 safety thresholds.' :
                   'National coal basins monitored across 7 CMPDI Regional Institutes with extractable proved reserves.'}
                </p>
              </div>

              {kpiDomain === 'subsidiaries' && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Metric:</span>
                  <button
                    onClick={() => setKpiChartMetric('actualTarget')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      kpiChartMetric === 'actualTarget' ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 font-bold shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Actual vs Target
                  </button>
                  <button
                    onClick={() => setKpiChartMetric('obr')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      kpiChartMetric === 'obr' ? 'bg-cyan-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    OBR (Mcum)
                  </button>
                  <button
                    onClick={() => setKpiChartMetric('variance')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      kpiChartMetric === 'variance' ? 'bg-amber-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Variance (MT)
                  </button>
                  <button
                    onClick={() => setKpiChartMetric('offtake')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      kpiChartMetric === 'offtake' ? 'bg-slate-800 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Offtake Dispatch
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 h-84 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {kpiDomain === 'subsidiaries' ? (
                  <BarChart
                    data={SUBSIDIARY_COMPARISON_DATA}
                    margin={{ top: 15, right: 15, left: -5, bottom: 5 }}
                    onClick={(e) => {
                      if (e && e.activePayload && e.activePayload.length) {
                        setSelectedSubsidiary(e.activePayload[0].payload.subsidiary);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="subsidiary" tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} unit={kpiChartMetric === 'obr' ? ' Mcum' : ' MT'} />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                              <p className="font-extrabold text-slate-900 text-sm">{d.subsidiary} (Click to drill down)</p>
                              <p className="text-emerald-700 font-bold mt-1">Actual Yield: {d.actualMT} MT</p>
                              <p className="text-amber-700 font-bold">Target Quota: {d.targetMT} MT</p>
                              <p className="text-cyan-700 font-semibold">OBR: {d.obrMcum} Mcum</p>
                              <p className="text-slate-700 font-semibold">Offtake: {d.offtakeMT} MT</p>
                              <p className="text-slate-500 mt-1 border-t border-slate-100 pt-1">
                                Variance: <span className={d.varianceMT >= 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                                  {d.varianceMT > 0 ? `+${d.varianceMT}` : d.varianceMT} MT
                                </span> ({d.achievementPct}%)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    {kpiChartMetric === 'actualTarget' && (
                      <>
                        <Bar dataKey="actualMT" name="Actual (MT)" fill="#059669" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="targetMT" name="Target (MT)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      </>
                    )}
                    {kpiChartMetric === 'obr' && (
                      <Bar dataKey="obrMcum" name="Overburden Removal (Mcum)" fill="#0891b2" radius={[4, 4, 0, 0]} />
                    )}
                    {kpiChartMetric === 'variance' && (
                      <Bar dataKey="varianceMT" name="Variance Surplus/Deficit (MT)" fill="#d97706" radius={[4, 4, 0, 0]} />
                    )}
                    {kpiChartMetric === 'offtake' && (
                      <>
                        <Bar dataKey="actualMT" name="Actual Production (MT)" fill="#059669" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="offtakeMT" name="Offtake Dispatched (MT)" fill="#334155" radius={[4, 4, 0, 0]} />
                      </>
                    )}
                  </BarChart>
                ) : kpiDomain === 'geological' ? (
                  <BarChart
                    data={SEAM_STRATIGRAPHY_DATA}
                    margin={{ top: 15, right: 15, left: -5, bottom: 5 }}
                    onClick={(e) => {
                      if (e && e.activePayload && e.activePayload.length) {
                        setSelectedSeamKpi(e.activePayload[0].payload.seam);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="seam" tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }} />
                    <YAxis yAxisId="left" tick={{ fill: '#d97706', fontSize: 11 }} unit=" kcal" />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                              <p className="font-extrabold text-slate-900 text-sm">{d.seam} ({d.grade})</p>
                              <p className="text-amber-700 font-bold mt-1">GCV: {d.gcvKcalKg} kcal/kg</p>
                              <p className="text-slate-700 font-bold">Ash Content: {d.ashPct}%</p>
                              <p className="text-cyan-700 font-semibold">Thickness: {d.thicknessM} m</p>
                              <p className="text-slate-500 mt-1 border-t border-slate-100 pt-1">
                                Depth: {d.depthRange} | Proved: {d.reservesMT} MT
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar yAxisId="left" dataKey="gcvKcalKg" name="GCV (kcal/kg)" fill="#d97706" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="ashPct" name="Ash (%)" fill="#64748b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : kpiDomain === 'equipment' ? (
                  <BarChart
                    data={FLEET_AVAILABILITY_DATA}
                    margin={{ top: 15, right: 15, left: -5, bottom: 5 }}
                    onClick={(e) => {
                      if (e && e.activePayload && e.activePayload.length) {
                        setSelectedEquipmentKpi(e.activePayload[0].payload.machinery);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="machinery" tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }} />
                    <YAxis tick={{ fill: '#0891b2', fontSize: 11 }} unit="%" domain={[70, 100]} />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                              <p className="font-extrabold text-slate-900 text-sm">{d.machinery}</p>
                              <p className="text-cyan-700 font-bold mt-1">Recorded Availability: {d.availabilityPct}%</p>
                              <p className="text-slate-600 font-semibold">DGMS Statutory Norm: {d.benchmarkPct}%</p>
                              <p className="text-emerald-700 font-bold">Status: {d.status}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="availabilityPct" name="Recorded Availability (%)" fill="#0891b2" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="benchmarkPct" name="DGMS Norm (85.0%)" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <BarChart
                    data={COALFIELD_GIS_DATA}
                    margin={{ top: 15, right: 15, left: -5, bottom: 5 }}
                    onClick={(e) => {
                      if (e && e.activePayload && e.activePayload.length) {
                        setSelectedCoalfieldKpi(e.activePayload[0].payload.id);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="subsidiary" tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }} />
                    <YAxis yAxisId="left" tick={{ fill: '#7e22ce', fontSize: 11 }} unit=" MT" />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#059669', fontSize: 11 }} unit=" MT" />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                              <p className="font-extrabold text-slate-900 text-sm">{d.name} ({d.subsidiary})</p>
                              <p className="text-purple-700 font-bold mt-1">Proved Reserves: {d.provedReservesMT} MT</p>
                              <p className="text-emerald-700 font-bold">Annual Output: {d.annualProductionMT} MT</p>
                              <p className="text-slate-600 font-semibold">Authority: {d.regionalInstitute}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar yAxisId="left" dataKey="provedReservesMT" name="Proved Reserves (MT)" fill="#9333ea" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="annualProductionMT" name="Annual Output (MT)" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Searchable Data & Audit Matrix Table */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {kpiDomain.toUpperCase()} OFFICIAL DATA & AUDIT MATRIX
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  Detailed Operational Records & Audit Provenance
                </h3>
              </div>
              <div className="relative w-full sm:w-64">
                <HiOutlineSearch className="absolute left-3 top-2.5 text-slate-400 text-sm" />
                <input
                  type="text"
                  placeholder="Filter records..."
                  value={kpiSearchTerm}
                  onChange={(e) => setKpiSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                    {kpiDomain === 'subsidiaries' ? (
                      <>
                        <th className="px-4 py-3 font-bold">Subsidiary</th>
                        <th className="px-4 py-3 font-bold">Actual Output</th>
                        <th className="px-4 py-3 font-bold">Target Quota</th>
                        <th className="px-4 py-3 font-bold">Variance</th>
                        <th className="px-4 py-3 font-bold">Achievement</th>
                        <th className="px-4 py-3 font-bold">OBR Stripping</th>
                        <th className="px-4 py-3 font-bold">Offtake</th>
                        <th className="px-4 py-3 font-bold text-right">Drill Down</th>
                      </>
                    ) : kpiDomain === 'geological' ? (
                      <>
                        <th className="px-4 py-3 font-bold">Seam Formation</th>
                        <th className="px-4 py-3 font-bold">Depth Range</th>
                        <th className="px-4 py-3 font-bold">Thickness</th>
                        <th className="px-4 py-3 font-bold">Gross Calorific Value</th>
                        <th className="px-4 py-3 font-bold">Ash %</th>
                        <th className="px-4 py-3 font-bold">Moisture %</th>
                        <th className="px-4 py-3 font-bold">Proved Reserves</th>
                        <th className="px-4 py-3 font-bold text-right">Inspect</th>
                      </>
                    ) : kpiDomain === 'equipment' ? (
                      <>
                        <th className="px-4 py-3 font-bold">Asset / Entity</th>
                        <th className="px-4 py-3 font-bold">Category</th>
                        <th className="px-4 py-3 font-bold">Operational Parameter</th>
                        <th className="px-4 py-3 font-bold">Audited Value</th>
                        <th className="px-4 py-3 font-bold">Statutory Benchmark</th>
                        <th className="px-4 py-3 font-bold">Compliance</th>
                        <th className="px-4 py-3 font-bold text-right">Action Required</th>
                      </>
                    ) : (
                      <>
                        <th className="px-4 py-3 font-bold">Coalfield Basin</th>
                        <th className="px-4 py-3 font-bold">Operating Subsidiary</th>
                        <th className="px-4 py-3 font-bold">CMPDI Authority</th>
                        <th className="px-4 py-3 font-bold">Proved Reserves</th>
                        <th className="px-4 py-3 font-bold">Annual Production</th>
                        <th className="px-4 py-3 font-bold">Stripping Ratio</th>
                        <th className="px-4 py-3 font-bold">Primary Grade</th>
                        <th className="px-4 py-3 font-bold text-right">Inspect</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {kpiDomain === 'subsidiaries' &&
                    SUBSIDIARY_COMPARISON_DATA.filter((row) =>
                      !deferredKpiSearch ||
                      row.subsidiary.toLowerCase().includes(deferredKpiSearch.toLowerCase()) ||
                      row.status.toLowerCase().includes(deferredKpiSearch.toLowerCase())
                    ).map((row) => (
                      <tr
                        key={row.subsidiary}
                        className={`hover:bg-slate-50 transition cursor-pointer ${
                          selectedSubsidiary === row.subsidiary ? 'bg-emerald-50/60 font-bold' : ''
                        }`}
                        onClick={() => setSelectedSubsidiary(row.subsidiary)}
                      >
                        <td className="px-4 py-3 font-extrabold text-slate-900 flex items-center gap-2">
                          <span>{row.subsidiary}</span>
                          {selectedSubsidiary === row.subsidiary && (
                            <span className="rounded bg-emerald-600 text-white px-1.5 py-0.2 text-[8px] font-black uppercase">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-black text-emerald-700">{row.actualMT} MT</td>
                        <td className="px-4 py-3 text-slate-600">{row.targetMT} MT</td>
                        <td className={`px-4 py-3 font-bold ${row.varianceMT >= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {row.varianceMT > 0 ? `+${row.varianceMT}` : row.varianceMT} MT
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{row.achievementPct}%</td>
                        <td className="px-4 py-3 font-semibold text-cyan-700">{row.obrMcum} Mcum</td>
                        <td className="px-4 py-3 text-slate-600">{row.offtakeMT} MT</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSubsidiary(row.subsidiary);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 transition"
                          >
                            Drill Down
                          </button>
                        </td>
                      </tr>
                    ))}

                  {kpiDomain === 'geological' &&
                    SEAM_STRATIGRAPHY_DATA.filter((row) =>
                      !deferredKpiSearch ||
                      row.seam.toLowerCase().includes(deferredKpiSearch.toLowerCase()) ||
                      row.grade.toLowerCase().includes(deferredKpiSearch.toLowerCase())
                    ).map((row) => (
                      <tr
                        key={row.seam}
                        className={`hover:bg-slate-50 transition cursor-pointer ${
                          selectedSeamKpi === row.seam ? 'bg-amber-50/60 font-bold' : ''
                        }`}
                        onClick={() => setSelectedSeamKpi(row.seam)}
                      >
                        <td className="px-4 py-3 font-extrabold text-slate-900 flex items-center gap-2">
                          <span>{row.seam}</span>
                          <span className="rounded bg-amber-100 text-amber-900 px-1.5 py-0.2 text-[9px] font-extrabold">
                            {row.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{row.depthRange}</td>
                        <td className="px-4 py-3 font-bold text-slate-800">{row.thicknessM} m</td>
                        <td className="px-4 py-3 font-black text-amber-700">{row.gcvKcalKg} kcal/kg</td>
                        <td className="px-4 py-3 font-semibold text-slate-600">{row.ashPct}%</td>
                        <td className="px-4 py-3 text-slate-500">{row.moisturePct}%</td>
                        <td className="px-4 py-3 font-black text-emerald-700">{row.reservesMT} MT</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSeamKpi(row.seam);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-amber-50 hover:text-amber-900 transition"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}

                  {kpiDomain === 'equipment' &&
                    EQUIPMENT_COMPLIANCE_DATA.filter((row) =>
                      !deferredKpiSearch ||
                      row.entity.toLowerCase().includes(deferredKpiSearch.toLowerCase()) ||
                      row.parameter.toLowerCase().includes(deferredKpiSearch.toLowerCase())
                    ).map((row) => (
                      <tr
                        key={row.entity}
                        className="hover:bg-slate-50 transition"
                      >
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.entity}</td>
                        <td className="px-4 py-3 text-slate-500">{row.category}</td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{row.parameter}</td>
                        <td className="px-4 py-3 font-black text-cyan-800">{row.recordedValue}</td>
                        <td className="px-4 py-3 text-slate-500">{row.benchmark}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            row.compliance === 'Optimal' || row.compliance === 'Compliant'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {row.compliance}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-slate-600">{row.action}</td>
                      </tr>
                    ))}

                  {kpiDomain === 'coalfields' &&
                    COALFIELD_GIS_DATA.filter((row) =>
                      !deferredKpiSearch ||
                      row.name.toLowerCase().includes(deferredKpiSearch.toLowerCase()) ||
                      row.subsidiary.toLowerCase().includes(deferredKpiSearch.toLowerCase())
                    ).map((row) => (
                      <tr
                        key={row.id}
                        className={`hover:bg-slate-50 transition cursor-pointer ${
                          selectedCoalfieldKpi === row.id ? 'bg-purple-50/60 font-bold' : ''
                        }`}
                        onClick={() => setSelectedCoalfieldKpi(row.id)}
                      >
                        <td className="px-4 py-3 font-extrabold text-slate-900">{row.name}</td>
                        <td className="px-4 py-3 font-bold text-purple-900">{row.subsidiary} ({row.subsidiaryFullName})</td>
                        <td className="px-4 py-3 text-slate-600">{row.regionalInstitute}</td>
                        <td className="px-4 py-3 font-black text-purple-700">{row.provedReservesMT} MT</td>
                        <td className="px-4 py-3 font-black text-emerald-700">{row.annualProductionMT} MT</td>
                        <td className="px-4 py-3 text-slate-600">{row.strippingRatio} m³/t</td>
                        <td className="px-4 py-3 font-medium text-slate-700">{row.primaryCoalGrade}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCoalfieldKpi(row.id);
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-900 transition"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: INTERACTIVE 2D STRATIGRAPHIC BOREHOLE VISUALIZER */}
      {activeTab === 'stratigraphy' && (
        <div className="space-y-6 animate-fade-in">
          <BoreholeStratigraphyVisualizer />
        </div>
      )}
    </div>
  );
}
