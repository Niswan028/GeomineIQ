import React, { useEffect, useMemo, useState, useCallback, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineSearch, HiOutlineAdjustments, HiOutlineExclamationCircle, HiOutlineMap, HiOutlineSparkles } from 'react-icons/hi';
import api from '../api/client';
import PlantMap from '../components/PlantMap';
import EquipmentIntelligenceCard from '../components/EquipmentIntelligenceCard';
import PageHeader from '../components/ui/PageHeader';

const demoEquipment = [
  {
    id: 'Dragline-DL204',
    name: 'Dragline DL-204 (Marion 8050)',
    assetId: 'HEMM-DL-204',
    zone: 'Zone A',
    state: 'green',
    healthStatus: 'Operational',
    riskScore: 21,
    connectedDocuments: 18,
    previousIncidents: 0,
    maintenanceStatus: 'Within 500h service interval',
    recommendation: 'Maintain walking mechanism and drag rope lubrication.',
    insight: 'Primary overburden stripping workhorse in Gevra Opencast Project.',
    x: 18,
    y: 28
  },
  {
    id: 'RopeShovel-SH102',
    name: 'Electric Rope Shovel SH-102 (P&H 4100XPC)',
    assetId: 'HEMM-SH-102',
    zone: 'Zone A',
    state: 'yellow',
    healthStatus: 'Attention Required',
    riskScore: 54,
    connectedDocuments: 14,
    previousIncidents: 1,
    maintenanceStatus: 'Crowd drive inspection due',
    recommendation: 'Inspect crowd machinery pinion and dipper teeth wear.',
    insight: 'Overburden bench loading unit paired with 240T haulers.',
    x: 18,
    y: 60
  },
  {
    id: 'SurfaceMiner-SM04',
    name: 'Surface Miner SM-04 (Wirtgen 2200 SM)',
    assetId: 'HEMM-SM-004',
    zone: 'Zone B',
    state: 'green',
    healthStatus: 'High Yield',
    riskScore: 16,
    connectedDocuments: 12,
    previousIncidents: 0,
    maintenanceStatus: 'On schedule',
    recommendation: 'Continue standard continuous mining shift monitoring.',
    insight: 'Direct cutting of Seams XVII & XVIII with zero blast vibration.',
    x: 68,
    y: 28
  },
  {
    id: 'HaulDumper-HD88',
    name: 'Haul Dumper HD-88 (CAT 793D 240T)',
    assetId: 'HEMM-HD-088',
    zone: 'Zone B',
    state: 'orange',
    healthStatus: 'Maintenance Due',
    riskScore: 68,
    connectedDocuments: 15,
    previousIncidents: 2,
    maintenanceStatus: 'Brake cooling circuit check',
    recommendation: 'Inspect retarder cooling loop before next pit haulage cycle.',
    insight: 'Critical coal hauler cycling between pit floor and rail siding.',
    x: 68,
    y: 60
  },
  {
    id: 'CoreDrill-DR07',
    name: 'Exploratory Core Drill Rig DR-07',
    assetId: 'CMPDI-RIG-007',
    zone: 'Zone C',
    state: 'green',
    healthStatus: 'Active Exploration',
    riskScore: 12,
    connectedDocuments: 22,
    previousIncidents: 0,
    maintenanceStatus: 'Drilling at 218m MSL',
    recommendation: 'Verify diamond bit core barrel recovery parameters.',
    insight: 'Active exploratory drilling for Jharia Sector-VII litholog audits.',
    x: 44,
    y: 82
  }
];

const demoHeatmap = {
  'Zone A': 'Overburden Stripping (Stable)',
  'Zone B': 'Coal Production Face (Active)',
  'Zone C': 'Exploratory & Despatch (Normal)'
};

export default function PlantTwin() {
  const [equipment, setEquipment] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(demoEquipment[1]);
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [filter, setFilter] = useState('All Equipment');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        setLoading(true);
        const response = await api.get('/equipment').catch(() => ({ data: [] }));
        const data = Array.isArray(response.data) ? response.data : [];
        if (data.length > 0) {
          const mapped = data.map((item, index) => ({
            id: item.name || item._id || `Asset-${index + 1}`,
            name: item.name || item._id || `Asset-${index + 1}`,
            assetId: item.assetId || item.tag || `A-${index + 1}`,
            zone: item.zone || 'Zone A',
            state: item.state || 'green',
            healthStatus: item.healthStatus || 'Stable',
            riskScore: item.riskScore || 24,
            connectedDocuments: item.connectedDocuments || 8,
            previousIncidents: item.previousIncidents || 1,
            maintenanceStatus: item.maintenanceStatus || 'On schedule',
            recommendation: item.recommendation || 'Continue current monitoring.',
            insight: item.insight || 'Operational intelligence available.',
            x: item.x || 20 + (index % 3) * 24,
            y: item.y || 24 + Math.floor(index / 3) * 24
          }));
          setEquipment(mapped);
          setSelectedEquipment(mapped[0] || demoEquipment[1]);
        } else {
          setEquipment(demoEquipment);
          setSelectedEquipment(demoEquipment[1]);
        }
      } catch {
        setError('Live equipment data unavailable. Showing prototype twin view.');
        setEquipment(demoEquipment);
        setSelectedEquipment(demoEquipment[1]);
      } finally {
        setLoading(false);
      }
    };

    fetchEquipment();
  }, []);

  const handleSelectEquipment = useCallback((item) => {
    setSelectedEquipment(item);
    navigate(`/equipment/${encodeURIComponent(item.name || item.id || 'Pump-04')}`);
  }, [navigate]);

  const filteredEquipment = useMemo(() => {
    const term = deferredSearchTerm.toLowerCase();
    return equipment.filter((item) => {
      const matchesSearch = !term || item.name.toLowerCase().includes(term) || item.assetId.toLowerCase().includes(term) || item.healthStatus.toLowerCase().includes(term);
      const matchesFilter = filter === 'All Equipment' || (filter === 'High Risk' && item.riskScore >= 70) || (filter === 'Maintenance Due' && ['orange', 'red', 'yellow'].includes(item.state)) || (filter === 'Compliance Issue' && item.healthStatus.toLowerCase().includes('risk'));
      return matchesSearch && matchesFilter;
    });
  }, [equipment, deferredSearchTerm, filter]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        label="Mine Operations Digital Twin"
        title="HEMM Fleet & Mine Bench Intelligence"
        description="Monitor Dragline, Shovel, and Haul Dumper fleet availability, pit bench cycle times, and DGMS statutory compliance."
        badge="Live Telemetry Simulation"
      />

      {error && (
        <div className="rounded-[1rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
              <HiOutlineSearch className="text-zinc-500" />
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search equipment, asset ID, risk" className="bg-transparent outline-none" />
            </div>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 outline-none">
              <option>All Equipment</option>
              <option>High Risk</option>
              <option>Maintenance Due</option>
              <option>Compliance Issue</option>
            </select>
          </div>

          <PlantMap equipment={filteredEquipment} selectedEquipment={selectedEquipment} onSelect={handleSelectEquipment} heatmap={demoHeatmap} />
        </div>

        <div className="space-y-6">
          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-zinc-600">
              <HiOutlineExclamationCircle className="text-lg text-red-600" />
              <h2 className="text-lg font-semibold text-zinc-900">AI Risk Heatmap</h2>
            </div>
            <div className="mt-5 space-y-3">
              {Object.entries(demoHeatmap).map(([zone, risk]) => (
                <div key={zone} className="flex items-center justify-between rounded-[1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                  <span>{zone}</span>
                  <span className={`font-semibold ${risk === 'Critical Risk' ? 'text-red-600' : risk === 'Medium Risk' ? 'text-amber-700' : 'text-emerald-700'}`}>{risk}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-zinc-600">
              <HiOutlineSparkles className="text-lg text-emerald-600" />
              <h2 className="text-lg font-semibold text-zinc-900">Intelligence Connection</h2>
            </div>
            <div className="mt-5 space-y-3 text-sm text-zinc-700">
              <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">Maintenance Records</div>
              <div className="text-center text-zinc-400">↓</div>
              <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">Incident History</div>
              <div className="text-center text-zinc-400">↓</div>
              <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">Compliance Rules</div>
              <div className="text-center text-zinc-400">↓</div>
              <div className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">AI Recommendation</div>
            </div>
          </div>

          <EquipmentIntelligenceCard equipment={selectedEquipment} />
        </div>
      </div>
    </div>
  );
}
