import { useEffect, useMemo, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap, Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../api/client';

const typeColors = {
  equipment: '#3b82f6',
  chemical: '#ef4444',
  regulation: '#facc15',
  procedure: '#22c55e',
  personnel: '#a855f7'
};

function NodeCard({ data }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 shadow-lg">
      <Handle type="target" position={Position.Top} className="!bg-slate-400" />
      <div className="text-sm font-semibold text-white">{data.label}</div>
      <div className="mt-1 text-xs text-slate-400">{data.type}</div>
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
        properties: entity.properties || {}
      },
      style: {
        background: typeColors[entity.type?.toLowerCase()] || '#64748b',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: 12,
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
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-slate-700/60 bg-[#1e293b] p-6 shadow-2xl shadow-black/20 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Knowledge Graph</h1>
          <p className="mt-2 text-slate-400">
            Explore entities, relationships, and linked knowledge from uploaded industrial documents.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-700 bg-[#0f172a] p-2 text-xs text-slate-300">
          {Object.entries(typeColors).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2 rounded-full px-2 py-1">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="capitalize">{type}</span>
            </div>
          ))}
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
      </div>
    </div>
  );
}
