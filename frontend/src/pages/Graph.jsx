import { useEffect, useMemo, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap, Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../api/client';
import GraphInsight from '../components/GraphInsight';

const typeColors = {
  equipment: '#3b82f6',
  chemical: '#ef4444',
  regulation: '#facc15',
  procedure: '#22c55e',
  personnel: '#a855f7'
};

function NodeCard({ data }) {
  const nodeStyle = {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '16px',
    padding: '15px',
    color: 'white',
    width: 180
  };

  return (
    <div style={nodeStyle} className="shadow-lg">
      <Handle type="target" position={Position.Top} className="!bg-slate-400" />
      <div>
        <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">{data.type?.toUpperCase() || 'ENTITY'}</p>
        <h3 className="mt-1 font-bold text-white">{data.label}</h3>
        <span className="mt-1 text-sm text-red-400">{data.risk || 'Stable'}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-slate-400" />
    </div>
  );
}

const nodeTypes = { customNode: NodeCard };

export default function Graph() {
  const [entities, setEntities] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    return safeEntities.map((entity, index) => ({
      id: entity._id || `${entity.name}-${index}`,
      type: 'customNode',
      position: { x: 120 + (index % 3) * 260, y: 70 + Math.floor(index / 3) * 180 },
      data: {
        label: entity.name,
        type: entity.type,
        description: entity.description,
        properties: entity.properties || {},
        risk: entity.type?.toLowerCase() === 'equipment' ? 'High Risk' : 'Stable'
      },
      style: {
        background: '#0f172a',
        border: '1px solid #334155',
        borderRadius: '16px',
        padding: 0,
        width: 180
      }
    }));
  }, [entities]);

  const flowEdges = useMemo(() => {
    return safeRelationships.map((rel, index) => ({
      id: rel._id || `${rel.fromEntity}-${rel.toEntity}-${index}`,
      source: rel.fromEntity?._id || rel.fromEntity,
      target: rel.toEntity?._id || rel.toEntity,
      label: rel.relationshipType || rel.type || 'related',
      animated: true,
      style: { stroke: '#64748b', strokeWidth: 2 },
      labelStyle: { fill: '#e2e8f0', fontSize: 12 }
    }));
  }, [relationships]);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Industrial Knowledge Graph</h1>
        <p className="mt-2 text-slate-400">
          AI-generated map connecting equipment, maintenance records, safety issues, and operational risks.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Entities Detected</p>
          <h2 className="text-3xl font-bold text-white">248</h2>
          <p className="text-sm text-green-400">AI Extracted</p>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Relationships Found</p>
          <h2 className="text-3xl font-bold text-white">532</h2>
          <p className="text-sm text-blue-400">Knowledge Links</p>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Risk Connections</p>
          <h2 className="text-3xl font-bold text-red-400">12</h2>
          <p className="text-sm text-red-400">Requires Review</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_0.7fr]">
        <div className="overflow-hidden rounded-3xl border border-slate-700/60 bg-[#0f172a] p-3 shadow-2xl shadow-black/20">
          {loading ? (
            <div className="flex h-[520px] items-center justify-center text-slate-400">Loading graph…</div>
          ) : error ? (
            <div className="flex h-[520px] items-center justify-center text-red-300">{error}</div>
          ) : (
            <div className="h-[520px] rounded-2xl bg-[#111827]">
              <ReactFlow
                nodes={flowNodes}
                edges={flowEdges}
                nodeTypes={nodeTypes}
                fitView
                onNodeClick={(_, node) => setSelectedEntity(node.data)}
                proOptions={{ hideAttribution: true }}
              >
                <Background gap={16} color="#334155" />
                <Controls />
                <MiniMap nodeColor={(node) => node.style?.background || '#64748b'} pannable zoomable />
              </ReactFlow>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-700/60 bg-[#1e293b] p-5 shadow-2xl shadow-black/20">
            <h2 className="text-lg font-semibold text-white">Entity details</h2>
            <p className="mt-2 text-sm text-slate-400">Select a node to inspect its metadata.</p>

            {selectedEntity ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-700/60 bg-[#0f172a] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Name</p>
                  <p className="mt-1 font-semibold text-white">{selectedEntity.label}</p>
                </div>
                <div className="rounded-2xl border border-slate-700/60 bg-[#0f172a] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Type</p>
                  <p className="mt-1 font-semibold text-white">{selectedEntity.type}</p>
                </div>
                <div className="rounded-2xl border border-slate-700/60 bg-[#0f172a] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Description</p>
                  <p className="mt-1 text-sm text-slate-300">{selectedEntity.description || 'No description available.'}</p>
                </div>
                <div className="rounded-2xl border border-slate-700/60 bg-[#0f172a] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Properties</p>
                  <pre className="mt-2 overflow-x-auto text-sm text-slate-300">
                    {JSON.stringify(selectedEntity.properties || {}, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-dashed border-slate-700 bg-[#0f172a] p-6 text-sm text-slate-400">
                Click a node in the graph to view entity details.
              </div>
            )}
          </div>

          <GraphInsight />
        </div>
      </div>
    </div>
  );
}
