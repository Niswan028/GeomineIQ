import React, { useEffect, useMemo, useState, useCallback, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineSearch, HiOutlineAdjustments, HiOutlineExclamationCircle, HiOutlineMap, HiOutlineSparkles } from 'react-icons/hi';
import api from '../api/client';
import PlantMap from '../components/PlantMap';
import EquipmentIntelligenceCard from '../components/EquipmentIntelligenceCard';
import PageHeader from '../components/ui/PageHeader';

const demoEquipment = [
  {
    id: 'Pump-01',
    name: 'Pump-01',
    assetId: 'P-101',
    zone: 'Zone A',
    state: 'green',
    healthStatus: 'Stable',
    riskScore: 24,
    connectedDocuments: 12,
    previousIncidents: 1,
    maintenanceStatus: 'Within service interval',
    recommendation: 'Maintain current monitoring cadence.',
    insight: 'Reliable circulation asset with minimal deviation.',
    x: 18,
    y: 28
  },
  {
    id: 'Boiler-01',
    name: 'Boiler-01',
    assetId: 'B-201',
    zone: 'Zone B',
    state: 'red',
    healthStatus: 'High Risk',
    riskScore: 87,
    connectedDocuments: 17,
    previousIncidents: 3,
    maintenanceStatus: 'Overdue',
    recommendation: 'Schedule preventive inspection immediately.',
    insight: 'Critical pressure trend linked to past overheating events.',
    x: 68,
    y: 28
  },
  {
    id: 'Motor-04',
    name: 'Motor-04',
    assetId: 'M-401',
    zone: 'Zone A',
    state: 'green',
    healthStatus: 'Healthy',
    riskScore: 16,
    connectedDocuments: 9,
    previousIncidents: 0,
    maintenanceStatus: 'On schedule',
    recommendation: 'Continue standard operational monitoring.',
    insight: 'Low-risk motor with normal vibration profile.',
    x: 18,
    y: 60
  },
  {
    id: 'Tank-02',
    name: 'Tank-02',
    assetId: 'T-202',
    zone: 'Zone B',
    state: 'yellow',
    healthStatus: 'Attention Required',
    riskScore: 58,
    connectedDocuments: 11,
    previousIncidents: 2,
    maintenanceStatus: 'Inspection due this week',
    recommendation: 'Review level controls and inspect seals.',
    insight: 'Potential degradation in containment instrumentation.',
    x: 68,
    y: 60
  },
  {
    id: 'Compressor-03',
    name: 'Compressor-03',
    assetId: 'C-303',
    zone: 'Zone C',
    state: 'orange',
    healthStatus: 'Maintenance Recommended',
    riskScore: 63,
    connectedDocuments: 14,
    previousIncidents: 2,
    maintenanceStatus: 'Maintenance recommended',
    recommendation: 'Plan maintenance window and confirm lubrication.',
    insight: 'Trending vibration indicates a maintenance intervention window.',
    x: 44,
    y: 82
  }
];

const demoHeatmap = {
  'Zone A': 'Low Risk',
  'Zone B': 'Critical Risk',
  'Zone C': 'Medium Risk'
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
        label="Digital Plant Twin"
        title="Operational Twin Intelligence"
        description="Track equipment health, risk heatmaps and AI-driven operational insights for the full plant floor."
        badge="Prototype simulation data"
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
