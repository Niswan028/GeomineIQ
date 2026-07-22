import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactFlow, { Background, Controls, MiniMap, Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../api/client';
import GraphInsight from '../components/GraphInsight';
import GraphIntelligencePanel from '../components/GraphIntelligencePanel';
import { HiOutlineAdjustments, HiOutlineArrowsExpand, HiOutlineSearch, HiOutlineRefresh, HiOutlineZoomIn, HiOutlineZoomOut } from 'react-icons/hi';

const typeStyles = {
  equipment: {
    accent: 'border-cyan-300 bg-cyan-50 text-cyan-900',
    badge: 'bg-cyan-100 text-cyan-800'
  },
  document: {
    accent: 'border-blue-300 bg-blue-50 text-blue-900',
    badge: 'bg-blue-100 text-blue-800'
  },
  incident: {
    accent: 'border-rose-300 bg-rose-50 text-rose-900',
    badge: 'bg-rose-100 text-rose-800'
  },
  compliance: {
    accent: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    badge: 'bg-emerald-100 text-emerald-800'
  },
  default: {
    accent: 'border-zinc-300 bg-zinc-50 text-zinc-900',
    badge: 'bg-zinc-200 text-zinc-800'
  }
};

function NodeCard({ data }) {
  const style = typeStyles[data.nodeType] || typeStyles.default;

  return (
    <div className={`w-[220px] rounded-[18px] border px-4 py-4 shadow-sm ${style.accent}`}>
      <Handle type="target" position={Position.Top} className="!bg-zinc-400" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-zinc-600">{(data.type || 'ENTITY').toUpperCase()}</p>
          <h3 className="mt-2 text-sm font-semibold text-zinc-900">{data.label}</h3>
        </div>
        <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${style.badge}`}>{data.risk || 'Stable'}</span>
      </div>
      <div className="mt-3 text-xs leading-5 text-zinc-700">
        {data.description || 'Industrial intelligence record'}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-zinc-400" />
    </div>
  );
}

const nodeTypes = { customNode: NodeCard };

export default function Graph() {
  const [entities, setEntities] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [zoomLevel, setZoomLevel] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const [entitiesRes, relationshipsRes] = await Promise.all([
          api.get('/entities'),
          api.get('/relationships')
        ]);

        setEntities(entitiesRes.data || []);
        setRelationships(relationshipsRes.data || []);
      } catch (err) {
        setError('Unable to load graph data.');
      } finally {
        setLoading(false);
      }
    };

    fetchGraph();
  }, []);

  const safeEntities = Array.isArray(entities) ? entities : [];
  const safeRelationships = Array.isArray(relationships) ? relationships : [];

  const flowNodes = useMemo(() => {
    const filtered = safeEntities.filter((entity) => {
      const entityName = (entity.name || '').toLowerCase();
      const matchesSearch = !searchTerm || entityName.includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'All' || (entity.type || '').toLowerCase() === typeFilter.toLowerCase();
      const riskValue = (entity.properties?.riskLevel || entity.risk || 'stable').toString().toLowerCase();
      const matchesRisk = riskFilter === 'All' || (riskFilter === 'High Risk' && riskValue.includes('high')) || (riskFilter === 'Medium Risk' && riskValue.includes('medium')) || (riskFilter === 'Low Risk' && riskValue.includes('low'));
      return matchesSearch && matchesType && matchesRisk;
    });

    return filtered.map((entity, index) => ({
      id: entity._id || `${entity.name}-${index}`,
      type: 'customNode',
      position: { x: 120 + (index % 3) * 260, y: 70 + Math.floor(index / 3) * 180 },
      data: {
        label: entity.name,
        type: entity.type,
        description: entity.description,
        properties: entity.properties || {},
        risk: entity.properties?.riskLevel || entity.risk || 'Stable',
        status: entity.properties?.status || (entity.type?.toLowerCase() === 'equipment' ? 'High Risk' : 'Verified'),
        connectedDocuments: entity.properties?.connectedDocuments || '17',
        historicalIncidents: entity.properties?.historicalIncidents || '3',
        maintenanceStatus: entity.properties?.maintenanceStatus || 'Overdue',
        insight: entity.properties?.insight || 'Similar failure pattern detected in previous maintenance records.',
        nodeType: (entity.type || '').toLowerCase().includes('document') ? 'document' : (entity.type || '').toLowerCase().includes('incident') ? 'incident' : (entity.type || '').toLowerCase().includes('compliance') ? 'compliance' : 'equipment'
      },
      style: {
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        padding: 0,
        width: 220
      }
    }));
  }, [entities, searchTerm, typeFilter, riskFilter]);

  const flowEdges = useMemo(() => {
    return safeRelationships.map((rel, index) => ({
      id: rel._id || `${rel.fromEntity}-${rel.toEntity}-${index}`,
      source: rel.fromEntity?._id || rel.fromEntity,
      target: rel.toEntity?._id || rel.toEntity,
      label: rel.relationshipType || rel.type || 'related',
      animated: true,
      style: { stroke: '#d1d5db', strokeWidth: 2 },
      labelStyle: { fill: '#374151', fontSize: 12 },
      data: {
        description: rel.description || 'AI discovered connection based on document evidence and historical records.'
      }
    }));
  }, [relationships]);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              Knowledge engine active
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">Industrial digital brain</h1>
            <p className="mt-2 max-w-2xl text-zinc-600">
              An operational map connecting equipment, failures, documents and compliance intelligence.
            </p>
          </div>
          <div className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-700">
            Knowledge Intelligence Graph
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Entities detected</p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-900">{safeEntities.length || '12,450'}</h2>
          <p className="mt-2 text-sm text-emerald-600">AI extracted</p>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Relationships discovered</p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-900">{safeRelationships.length || '38,900'}</h2>
          <p className="mt-2 text-sm text-blue-600">Knowledge links</p>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Risk connections</p>
          <h2 className="mt-2 text-3xl font-semibold text-rose-600">47</h2>
          <p className="mt-2 text-sm text-rose-600">Requires review</p>
        </div>
        <div className="rounded-[1.25rem] border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Documents linked</p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-900">320</h2>
          <p className="mt-2 text-sm text-purple-600">Evidence context</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-3 rounded-[1.25rem] border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
          <HiOutlineSearch className="text-zinc-400" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search entity"
            className="bg-transparent outline-none"
          />
        </div>
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 outline-none">
          <option value="All">All</option>
          <option value="Equipment">Equipment</option>
          <option value="Document">Document</option>
          <option value="Incident">Incident</option>
          <option value="Compliance">Compliance</option>
        </select>
        <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 outline-none">
          <option value="All">All Risks</option>
          <option value="High Risk">High Risk</option>
          <option value="Medium Risk">Medium Risk</option>
          <option value="Low Risk">Low Risk</option>
        </select>
        <button type="button" onClick={() => setZoomLevel((prev) => Math.min(1.6, prev + 0.1))} className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
          <HiOutlineZoomIn />
          Zoom In
        </button>
        <button type="button" onClick={() => setZoomLevel((prev) => Math.max(0.8, prev - 0.1))} className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
          <HiOutlineZoomOut />
          Zoom Out
        </button>
        <button type="button" onClick={() => { setSearchTerm(''); setTypeFilter('All'); setRiskFilter('All'); setZoomLevel(1); }} className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
          <HiOutlineRefresh />
          Reset View
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_0.7fr]">
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-3 shadow-sm">
          {loading ? (
            <div className="flex h-[560px] items-center justify-center text-zinc-600">Loading graph…</div>
          ) : error ? (
            <div className="flex h-[560px] items-center justify-center text-rose-600">{error}</div>
          ) : (
            <div className="h-[560px] rounded-[1.25rem] bg-emerald-50">
              <ReactFlow
                nodes={flowNodes}
                edges={flowEdges}
                nodeTypes={nodeTypes}
                fitView
                onNodeClick={(_, node) => {
                  setSelectedEntity(node.data);
                  setSelectedEdge(null);
                  if ((node.data?.nodeType || '').toLowerCase() === 'equipment' || (node.data?.type || '').toLowerCase() === 'equipment') {
                    navigate(`/equipment/${encodeURIComponent(node.data?.label || node.id)}`);
                  }
                }}
                onEdgeClick={(_, edge) => { setSelectedEntity(null); setSelectedEdge(edge); }}
                proOptions={{ hideAttribution: true }}
                zoomOnDoubleClick={false}
              >
                <Background gap={16} color="#1f2937" />
                <Controls />
                <MiniMap nodeColor={(node) => node.style?.background || '#d1d5db'} pannable zoomable />
              </ReactFlow>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <GraphIntelligencePanel selectedEntity={selectedEntity} selectedEdge={selectedEdge} dataMode={safeEntities.length > 0 ? 'Live API data' : 'Demo values'} />
          <GraphInsight />
        </div>
      </div>

      <div className="mt-6 rounded-[1.4rem] border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-zinc-700">
          <HiOutlineAdjustments className="text-lg text-emerald-600" />
          <h2 className="text-lg font-semibold text-zinc-900">AI Discoveries</h2>
        </div>
        <div className="mt-5 space-y-4">
          {[
            {
              title: 'Pump-04 has a repeated failure pattern.',
              evidence: '3 maintenance reports · 2 incident records',
              action: 'Preventive inspection required.'
            },
            {
              title: 'Maintenance procedure linked to compliance gap.',
              evidence: '1 safety document · 2 regulatory standards',
              action: 'Review procedural control before next shift.'
            }
          ].map((discovery) => (
            <div key={discovery.title} className="rounded-[1.1rem] border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm font-semibold text-zinc-900">{discovery.title}</p>
              <p className="mt-2 text-sm text-zinc-600">Evidence: {discovery.evidence}</p>
              <p className="mt-2 text-sm text-emerald-600">Recommended action: {discovery.action}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
