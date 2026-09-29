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
    name: 'Dragline DL-204',
    assetId: 'DL-204',
    zone: 'Overburden Bench #3',
    state: 'orange',
    healthStatus: 'Overhaul Active',
    riskScore: 62,
    connectedDocuments: 14,
    previousIncidents: 2,
    maintenanceStatus: 'Boom hoist wire rope overhaul',
    recommendation: 'Deploy standby electric rope shovel to sustain overburden removal quota.',
    insight: 'Operating hours approaching 500-hour planned hydraulic cycle per DGMS guidelines.',
    x: 24,
    y: 28
  },
  {
    id: 'Dumper-CAT777D',
    name: 'CAT 777D Heavy Haul Dumper',
    assetId: 'DMP-777D',
    zone: 'Coal Face Seam-XIV',
    state: 'green',
    healthStatus: 'Nominal',
    riskScore: 18,
    connectedDocuments: 11,
    previousIncidents: 0,
    maintenanceStatus: 'Active duty — within service interval',
    recommendation: 'Maintain continuous shift tyre pressure telemetry and brake checks.',
    insight: 'Cycle time 14.2 min on 1.48 m3/t overburden stripping profile.',
    x: 68,
    y: 28
  },
  {
    id: 'Shovel-PH1900AL',
    name: 'P&H 1900AL Electric Rope Shovel',
    assetId: 'SHV-02',
    zone: 'Coal Face Seam-XIV',
    state: 'green',
    healthStatus: 'Healthy',
    riskScore: 22,
    connectedDocuments: 9,
    previousIncidents: 1,
    maintenanceStatus: 'On schedule — 98.4% availability',
    recommendation: 'Inspect dipper trip latch clearance at shift changeover.',
    insight: 'Primary loading unit sustaining SECL 178.5 MT raw coal production target.',
    x: 18,
    y: 60
  },
  {
    id: 'WaterTanker-WT08',
    name: 'Mobile Dust Sprinkler Tanker (70 kL)',
    assetId: 'WT-08',
    zone: 'Haul Road AAQ-02 Junction',
    state: 'yellow',
    healthStatus: 'Attention Required',
    riskScore: 48,
    connectedDocuments: 12,
    previousIncidents: 1,
    maintenanceStatus: 'Sprinkler pump strainer inspection due',
    recommendation: 'Clean intake strainer to guarantee CAAQM PM10 remains < 100 µg/m³.',
    insight: 'Continuous haul road dust suppression maintaining PM10 at 78 µg/m³.',
    x: 68,
    y: 60
  },
  {
    id: 'FeederBreaker-CHP01',
    name: 'In-Pit Feeder Breaker & Sizing Unit',
    assetId: 'CHP-CR-01',
    zone: 'CHP Rail Siding',
    state: 'green',
    healthStatus: 'Optimal',
    riskScore: 15,
    connectedDocuments: 16,
    previousIncidents: 0,
    maintenanceStatus: 'Operational — within calibration tolerances',
    recommendation: 'Monitor conveyor belt tension and tramp iron magnet separator.',
    insight: 'Continuous 2,400 TPH sizing rate feeding Coal India 773.6 MT offtake.',
    x: 44,
    y: 82
  }
];

const demoHeatmap = {
  'Overburden Bench #3': 'Medium Risk (Overhaul in Progress)',
  'Coal Face Seam-XIV': 'Low Risk (Nominal Production)',
  'CHP Rail Siding': 'Optimal (Despatch Active)'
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
    navigate(`/equipment/${encodeURIComponent(item.assetId || item.name || item.id || 'DL-204')}`);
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
        label="Mine Operations & Geospatial Twin"
        title="National Coalfield GIS & Opencast Mine Operations Twin"
        description="Spatial plotting of Coal India subsidiary basins (CMPDI RI-I to RI-VII), borehole exploration coordinates, and real-time open-cast HEMM fleet health intelligence."
        badge="Live Sovereign GIS Data"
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
