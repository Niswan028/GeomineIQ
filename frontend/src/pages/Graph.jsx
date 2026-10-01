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
  HiOutlineCube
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

      {/* 4 Dynamic Executive Metric Cards */}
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
            BH-204 Core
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
                        ? 'bg-emerald-700 text-white shadow-md ring-2 ring-emerald-600 scale-105'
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
        <div className="space-y-8">
          {/* 4 Scorecards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-5 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">CIL National Target Achievement</p>
              <p className="mt-2 text-3xl font-black text-slate-900">99.18%</p>
              <p className="mt-1 text-xs text-emerald-700 font-semibold">773.6 MT Actual / 780.0 MT Target</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/70 to-white p-5 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Proved Sector-VII Reserves</p>
              <p className="mt-2 text-3xl font-black text-slate-900">14.85 MT</p>
              <p className="mt-1 text-xs text-amber-700 font-semibold">CMPDI/JHR/BH-204 (Seams XIV-XVIII)</p>
            </div>
            <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50/70 to-white p-5 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">HEMM Dragline Availability</p>
              <p className="mt-2 text-3xl font-black text-slate-900">86.4%</p>
              <p className="mt-1 text-xs text-cyan-700 font-semibold">Exceeds 85% DGMS Statutory Norm</p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 to-white p-5 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Gevra CAAQM Air Quality</p>
              <p className="mt-2 text-3xl font-black text-slate-900">78 µg/m³</p>
              <p className="mt-1 text-xs text-emerald-700 font-semibold">Compliant (&lt; 100 µg/m³ Norm)</p>
            </div>
          </div>

          {/* KPI Chart 1: Full-Width Subsidiary Production vs Target */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <HiOutlineChartBar className="text-emerald-700 text-base" />
                  <span>Subsidiary Production vs Target Quota (MT) & Overburden Removal</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparison of all 8 Coal India operational subsidiaries showing actual production against ministry targets.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-emerald-800">
                  <span className="h-3 w-3 rounded-sm bg-emerald-600 inline-block" /> Actual Yield (MT)
                </span>
                <span className="flex items-center gap-1.5 text-amber-800">
                  <span className="h-3 w-3 rounded-sm bg-amber-500 inline-block" /> Target Quota (MT)
                </span>
                <span className="flex items-center gap-1.5 text-cyan-800">
                  <span className="h-3 w-3 rounded-sm bg-cyan-600 inline-block" /> OBR (Mcum)
                </span>
              </div>
            </div>

            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SUBSIDIARY_COMPARISON_DATA} margin={{ top: 15, right: 15, left: -5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subsidiary" tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} unit=" MT" />
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                            <p className="font-extrabold text-slate-900 text-sm">{d.subsidiary}</p>
                            <p className="text-emerald-700 font-bold mt-1">Actual: {d.actualMT} MT</p>
                            <p className="text-amber-700 font-bold">Target: {d.targetMT} MT</p>
                            <p className="text-cyan-700 font-semibold">OBR: {d.obrMcum} Mcum</p>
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
                  <Bar dataKey="actualMT" name="Actual (MT)" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="targetMT" name="Target (MT)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="obrMcum" name="OBR (Mcum)" fill="#0891b2" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* KPI Chart 2: Borehole Seam GCV vs Ash Profile */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                  <HiOutlineChartBar className="text-amber-700 text-base" />
                  <span>Borehole Seam Stratigraphy: Calorific Value (GCV) vs Ash Content Profile</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Thermal quality degradation and ash enrichment curve descending through Barakar formation depth columns.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-amber-800">
                  <span className="h-3 w-3 rounded-sm bg-amber-600 inline-block" /> GCV (kcal/kg)
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="h-3 w-3 rounded-sm bg-slate-500 inline-block" /> Ash Content (%)
                </span>
              </div>
            </div>

            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SEAM_STRATIGRAPHY_DATA} margin={{ top: 15, right: 15, left: -5, bottom: 5 }}>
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
              </ResponsiveContainer>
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
