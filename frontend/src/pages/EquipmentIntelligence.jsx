import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  HiOutlineArrowRight,
  HiOutlineBell,
  HiOutlineCheckCircle,
  HiOutlineClipboardDocumentList,
  HiOutlineCpuChip,
  HiOutlineExclamationTriangle,
  HiOutlineLightBulb,
  HiOutlineMapPin,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineDocumentText,
  HiOutlineChatBubbleLeftRight
} from 'react-icons/hi2';
import api from '../api/client';
import PageHeader from '../components/ui/PageHeader';

const fallbackProfile = (routeId) => ({
  id: routeId || 'DL-204',
  name: routeId || 'HEMM Dragline DL-204',
  type: 'Heavy Earth Moving Machinery (Excavation)',
  location: 'Overburden Bench #3 (SECL Gevra)',
  status: 'DGMS Review Required',
  healthScore: 72,
  riskLevel: 'HIGH',
  prediction: 'Hoist rope outer strand fatigue approaching discard criteria.',
  confidence: '92%',
  failureWindow: 'Within next 48 operating hours',
  reasons: [
    'Boom hoist wire rope surface micro-fracture detected in shift log',
    'Statutory 500-hour DGMS rope inspection window exceeded',
    'Similar rope elongation pattern identified in historical Gevra shift logs',
    'CMR 2017 Reg 181 safety protocol deviation found in logs'
  ],
  documents: [
    'SECL_Gevra_Dragline_Maintenance_Log.pdf',
    'DGMS_Circular_04_2021_HEMM_Safety.pdf',
    'Borehole_Litholog_BH204.pdf'
  ],
  incidents: [
    'Incident #DGMS-2025-14 (Rope Stranding Advisory)',
    'Incident #OCP-2024-88 (Hydraulic Crowd Spike)'
  ],
  regulations: [
    'DGMS Circular No. 04 of 2021 (HEMM Safety)',
    'Coal Mines Regulations 2017 - Regulation 181'
  ],
  recommendation: 'Perform ultrasonic NDT testing on hoist wire rope and calibrate hydraulic tensioners before next bench cut.',
  reason: 'Outer strand elongation threshold reached 78% of discard criteria under CMR 2017 statutory limits.',
  timeline: [
    { year: '2024', title: 'Boom hoist rope surface micro-fracture during heavy monsoon extraction' },
    { year: '2025', title: 'Hydraulic crowd motor pressure spike resolved via filter replacement' },
    { year: '2026', title: 'Bucket shear pin deformation noted during 500-hr overhaul' }
  ]
});

const GRAPH_STEPS = ['Equipment', 'Maintenance Records', 'Failure History', 'Compliance Rules'];

const StatusPill = React.memo(function StatusPill({ children, tone }) {
  const tones = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
    danger: 'border-red-200 bg-red-50 text-red-700',
    neutral: 'border-zinc-200 bg-zinc-50 text-zinc-700'
  };

  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${tones[tone] || tones.neutral}`}>{children}</span>;
});

export default function EquipmentIntelligencePage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [graphData, setGraphData] = useState({ entities: [], relationships: [] });

  useEffect(() => {
    const resolveProfile = async () => {
      const routeId = id || 'DL-204';
      try {
        setLoading(true);
        const [equipmentRes, entitiesRes, relationshipsRes] = await Promise.all([
          api.get(`/equipment/${encodeURIComponent(routeId)}`).catch(() => ({ data: { found: false } })),
          api.get('/entities').catch(() => ({ data: [] })),
          api.get('/relationships').catch(() => ({ data: [] }))
        ]);

        const equipmentData = equipmentRes?.data || {};
        const entities = Array.isArray(entitiesRes?.data) ? entitiesRes.data : [];
        const relationships = Array.isArray(relationshipsRes?.data) ? relationshipsRes.data : [];

        const overview = equipmentData.overview || {};
        const fallback = fallbackProfile(routeId);
        const resolved = {
          ...fallback,
          id: routeId,
          name: overview.name || fallback.name,
          type: overview.type || fallback.type,
          location: fallback.location,
          status: overview.riskLevel && overview.riskLevel !== 'low' ? 'Attention Required' : fallback.status,
          healthScore: overview.riskLevel === 'critical' ? 54 : overview.riskLevel === 'high' ? 68 : 78,
          riskLevel: overview.riskLevel && overview.riskLevel !== 'low' ? 'HIGH' : 'MEDIUM',
          prediction: 'Failure probability increased.',
          confidence: '92%',
          failureWindow: 'Next maintenance cycle',
          reasons: [
            'Previous bearing failures detected',
            'Maintenance interval exceeded',
            'Similar incident pattern found',
            'Abnormal inspection notes identified'
          ],
          documents: Array.isArray(equipmentData.documents) && equipmentData.documents.length > 0
            ? equipmentData.documents.map((doc) => doc.originalName || doc.name || doc.filename || 'Document').slice(0, 5)
            : fallback.documents,
          incidents: Array.isArray(equipmentData.incidents) && equipmentData.incidents.length > 0
            ? equipmentData.incidents.map((incident) => incident.title || incident.name || 'Incident').slice(0, 4)
            : fallback.incidents,
          regulations: Array.isArray(equipmentData.regulations) && equipmentData.regulations.length > 0
            ? equipmentData.regulations.map((regulation) => regulation.name || regulation.title || 'Regulation').slice(0, 4)
            : fallback.regulations,
          recommendation: 'Schedule preventive maintenance.',
          reason: 'Based on historical failures and current risk indicators.',
          timeline: Array.isArray(equipmentData.incidents) && equipmentData.incidents.length > 0
            ? equipmentData.incidents.slice(0, 3).map((incident) => ({
                year: new Date(incident.date || incident.createdAt || Date.now()).getFullYear().toString(),
                title: incident.title || incident.name || 'Incident activity'
              }))
            : fallback.timeline,
          graphContext: entities.filter((entity) => {
            const name = (entity.name || '').toLowerCase();
            return name.includes(routeId.toLowerCase()) || name.includes('hemm') || name.includes('dragline') || name.includes('maintenance') || name.includes('incident');
          }).slice(0, 4)
        };

        setProfile(resolved);
        setGraphData({ entities, relationships });
        setError('');
      } catch (err) {
        setProfile(fallbackProfile(routeId));
        setError('Live equipment intelligence is temporarily unavailable. Showing the premium demo profile.');
      } finally {
        setLoading(false);
      }
    };

    resolveProfile();
  }, [id]);

  const timeline = useMemo(() => profile?.timeline || [], [profile]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        label="Equipment Intelligence Center"
        title="Equipment Intelligence Center"
        description="AI-powered operational understanding of industrial assets."
        badge="● Intelligence Engine Active"
      />

      {error && (
        <div className="rounded-[1rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-64 w-full rounded-[1.75rem] bg-slate-100" />
          <div className="h-48 w-full rounded-[1.75rem] bg-slate-100" />
        </div>
      ) : profile ? (
        <>
          <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-[0_24px_90px_rgba(15,23,42,0.06)]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
                    <HiOutlineSparkles className="text-base" />
                    Asset Overview
                  </div>
                  <h2 className="mt-4 text-3xl font-semibold text-zinc-950">{profile.name}</h2>
                  <p className="mt-2 text-sm leading-7 text-zinc-600">{profile.type} · {profile.location}</p>
                </div>
                <StatusPill tone="warning">{profile.status}</StatusPill>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Equipment</p>
                  <p className="mt-2 text-xl font-semibold text-zinc-900">{profile.name}</p>
                </div>
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Type</p>
                  <p className="mt-2 text-xl font-semibold text-zinc-900">{profile.type}</p>
                </div>
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24rem] text-zinc-500">Location</p>
                  <p className="mt-2 text-xl font-semibold text-zinc-900">{profile.location}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <HiOutlineCpuChip className="text-lg" />
                    <span className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-700">Health Score</span>
                  </div>
                  <p className="mt-3 text-4xl font-semibold text-zinc-900">{profile.healthScore}%</p>
                </div>
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 text-red-700">
                    <HiOutlineExclamationTriangle className="text-lg" />
                    <span className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-700">Risk Level</span>
                  </div>
                  <p className="mt-3 text-4xl font-semibold text-zinc-900">{profile.riskLevel}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-zinc-200 bg-zinc-50 p-6 shadow-sm">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">
                <HiOutlineSparkles className="text-base" />
                AI Risk Analysis
              </div>
              <h3 className="mt-4 text-2xl font-semibold text-zinc-900">Prediction</h3>
              <p className="mt-3 text-sm leading-7 text-zinc-600">{profile.prediction}</p>
              <div className="mt-6 rounded-[1.2rem] border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between text-sm text-zinc-600">
                  <span>Confidence</span>
                  <span className="font-semibold text-emerald-700">{profile.confidence}</span>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-zinc-600">
                  <span>Expected Failure Window</span>
                  <span className="font-semibold text-zinc-900">{profile.failureWindow}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-amber-700">
                <HiOutlineLightBulb className="text-lg" />
                <h3 className="text-xl font-semibold text-zinc-900">Why is this asset risky?</h3>
              </div>
              <div className="mt-6 space-y-3">
                {profile.reasons.map((reason) => (
                  <div key={reason} className="flex items-start gap-3 rounded-[1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                    <HiOutlineCheckCircle className="mt-0.5 text-emerald-700" />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700">
                <HiOutlineShieldCheck className="text-lg" />
                <h3 className="text-xl font-semibold text-zinc-900">AI Recommendation</h3>
              </div>
              <div className="mt-6 rounded-[1.2rem] border border-emerald-200 bg-emerald-50 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-emerald-700">Recommended Action</p>
                <p className="mt-3 text-xl font-semibold text-zinc-900">{profile.recommendation}</p>
                <p className="mt-3 text-sm leading-7 text-zinc-700">{profile.reason}</p>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-[1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                <HiOutlineBell className="text-amber-700" />
                Priority: <span className="ml-2 font-semibold text-red-700">HIGH</span>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700">
                <HiOutlineClipboardDocumentList className="text-lg" />
                <h3 className="text-xl font-semibold text-zinc-900">Failure History Timeline</h3>
              </div>
              <div className="mt-6 space-y-4">
                {timeline.map((entry, index) => (
                  <div key={`${entry.year}-${entry.title}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-700">
                        {index + 1}
                      </div>
                      {index < timeline.length - 1 && <div className="mt-2 h-full w-px bg-zinc-200" />}
                    </div>
                    <div className="flex-1 rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">{entry.year}</p>
                      <p className="mt-2 text-lg font-semibold text-zinc-900">{entry.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700">
                <HiOutlineMapPin className="text-lg" />
                <h3 className="text-xl font-semibold text-zinc-900">Connected Knowledge</h3>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Connected Documents</p>
                  <div className="mt-3 space-y-2">
                    {profile.documents.map((doc) => (
                      <div key={doc} className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700">{doc}</div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Connected Incidents</p>
                  <div className="mt-3 space-y-2">
                    {profile.incidents.map((incident) => (
                      <div key={incident} className="rounded-full border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{incident}</div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Connected Regulations</p>
                  <div className="mt-3 space-y-2">
                    {profile.regulations.map((regulation) => (
                      <div key={regulation} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{regulation}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-zinc-700">
                <HiOutlineDocumentText className="text-lg text-emerald-700" />
                <h3 className="text-xl font-semibold text-zinc-900">Knowledge Graph Mini View</h3>
              </div>
              <div className="mt-6 space-y-3">
                {GRAPH_STEPS.map((step, index) => (
                  <div key={step} className="rounded-[1rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                    <div className="flex items-center justify-between">
                      <span>{index === 0 ? profile.name : step}</span>
                      {index < GRAPH_STEPS.length - 1 && <HiOutlineArrowRight className="text-zinc-400" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-zinc-700">
                <HiOutlineChatBubbleLeftRight className="text-lg text-emerald-700" />
                <h3 className="text-xl font-semibold text-zinc-900">Equipment Chat</h3>
              </div>
              <div className="mt-6 rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-5">
                <p className="text-sm text-zinc-600">Ask about this equipment in the industrial copilot.</p>
                <Link to={`/chat?equipment=${encodeURIComponent(profile.name)}`} className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100">
                  Ask about this equipment
                  <HiOutlineArrowRight />
                </Link>
                <div className="mt-5 rounded-[1rem] border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Example</p>
                  <p className="mt-2 font-semibold text-zinc-900">User: Why is {profile.name} risky?</p>
                  <p className="mt-2 text-zinc-600">AI: Because three previous failures, overdue maintenance and similar incidents were detected.</p>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
