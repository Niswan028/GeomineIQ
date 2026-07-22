import { useEffect, useMemo, useState } from 'react';
import {
  HiOutlineChartBar,
  HiOutlineCube,
  HiOutlineExclamationTriangle,
  HiOutlineDocumentText,
  HiOutlineShieldCheck,
  HiOutlineSparkles
} from 'react-icons/hi2';
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import api from '../api/client';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/ui/PageHeader';
import InfoCard from '../components/ui/InfoCard';

const trendData = [
  { name: 'Jan', score: 82 },
  { name: 'Feb', score: 85 },
  { name: 'Mar', score: 87 },
  { name: 'Apr', score: 89 },
  { name: 'May', score: 91 },
  { name: 'Jun', score: 94 }
];

const coverageData = [
  { name: 'Equipment', value: 84 },
  { name: 'Documents', value: 92 },
  { name: 'Incidents', value: 78 },
  { name: 'Compliance', value: 88 }
];

function ProgressBar({ label, value, color }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-zinc-700">
        <span>{label}</span>
        <span className="font-semibold">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-zinc-200">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function AIMetrics() {
  const [stats, setStats] = useState(null);
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, entitiesRes] = await Promise.all([
          api.get('/dashboard/stats').catch(() => ({ data: null })),
          api.get('/entities').catch(() => ({ data: [] }))
        ]);
        setStats(statsRes.data || null);
        setEntities(Array.isArray(entitiesRes.data) ? entitiesRes.data : []);
      } catch {
        setError('Metrics are currently showing demo prototype values.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const metrics = useMemo(() => ({
    documentsProcessed: stats?.totalDocuments || 250,
    entitiesExtracted: stats?.totalEntities || 14820,
    knowledgeRelationships: entities.length * 320 || 42600,
    averageProcessingTime: stats?.averageProcessingTime || '2.4 sec',
    questionsAnswered: stats?.totalQueries || 1240,
    confidence: stats?.averageConfidence || 92,
    sourceVerification: stats?.sourceVerification || 96,
    highRisk: stats?.highRiskAlerts || 23,
    mediumRisk: stats?.mediumRiskAlerts || 48,
    resolved: stats?.resolvedAlerts || 71,
    documentsChecked: stats?.totalDocuments || 350,
    gapsFound: stats?.complianceGaps || 42,
    correctiveActions: stats?.correctiveActions || 38
  }), [stats, entities]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        label="AI Metrics"
        title="Industrial AI Performance Dashboard"
        description="Monitor PlantIQ’s intelligence performance, model confidence, compliance coverage and operational risk posture in a single view."
        badge="Demo prototype values"
      />

      {error && (
        <div className="rounded-[1rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <InfoCard title="Processed Documents" value={`${metrics.documentsProcessed}+`} detail="Operational files analyzed" accent="blue" />
        <InfoCard title="Entities Extracted" value={metrics.entitiesExtracted.toLocaleString()} detail="Operational and compliance entities" accent="emerald" />
        <InfoCard title="Knowledge Relations" value={metrics.knowledgeRelationships.toLocaleString()} detail="Connected insights in graph" accent="purple" />
        <InfoCard title="Avg. Process Time" value={metrics.averageProcessingTime} detail="AI response latency" accent="amber" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-zinc-700">
            <HiOutlineChartBar className="text-lg text-emerald-600" />
            <h2 className="text-lg font-semibold text-zinc-900">AI Query Performance</h2>
          </div>
          <div className="mt-6 space-y-5">
            <div className="rounded-[1.1rem] border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm text-zinc-600">Questions Answered</p>
              <p className="mt-2 text-3xl font-semibold text-zinc-900">{metrics.questionsAnswered.toLocaleString()}</p>
            </div>
            <ProgressBar label="Average Response Confidence" value={metrics.confidence} color="bg-emerald-500" />
            <ProgressBar label="Source Verification" value={metrics.sourceVerification} color="bg-blue-500" />
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-zinc-700">
            <HiOutlineCube className="text-lg text-blue-600" />
            <h2 className="text-lg font-semibold text-zinc-900">Knowledge Coverage</h2>
          </div>
          <div className="mt-6 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coverageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-zinc-700">
            <HiOutlineExclamationTriangle className="text-lg text-rose-600" />
            <h2 className="text-lg font-semibold text-zinc-900">Risk Detection Summary</h2>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <MetricCard title="High Risk" value={metrics.highRisk} description="Identified" accent="red" />
            <MetricCard title="Medium Risk" value={metrics.mediumRisk} description="Monitoring" accent="amber" />
            <MetricCard title="Resolved" value={metrics.resolved} description="Closed" accent="emerald" />
          </div>
          <div className="mt-6 h-56 rounded-[1.1rem] border border-zinc-200 bg-zinc-50 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} domain={[70, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-zinc-700">
            <HiOutlineShieldCheck className="text-lg text-purple-600" />
            <h2 className="text-lg font-semibold text-zinc-900">Compliance Analysis</h2>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <MetricCard title="Documents Checked" value={metrics.documentsChecked} description="Reviewed" accent="blue" />
            <MetricCard title="Gaps Found" value={metrics.gapsFound} description="Compliance issues" accent="amber" />
            <MetricCard title="Actions Generated" value={metrics.correctiveActions} description="Corrective recommendations" accent="emerald" />
          </div>
        </div>
      </section>

      <section className="rounded-[1.5rem] border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-zinc-700">
          <HiOutlineSparkles className="text-lg text-emerald-600" />
          <h2 className="text-lg font-semibold text-zinc-900">How PlantIQ Processes Intelligence</h2>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-6">
          {['Document Input', 'AI Extraction', 'Entity Recognition', 'Knowledge Graph', 'Risk Analysis', 'Recommendation'].map((step, index) => (
            <div key={step} className="rounded-[1rem] border border-zinc-200 bg-zinc-50 p-4 text-center text-sm text-zinc-700">
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">{index + 1}</div>
              <div>{step}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[1.5rem] border border-zinc-200 bg-white p-6">
        <div className="flex items-center gap-2 text-zinc-700">
          <HiOutlineChartBar className="text-lg text-emerald-600" />
          <h2 className="text-lg font-semibold text-zinc-900">PlantIQ Intelligence Score</h2>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[1.2rem] border border-zinc-200 bg-zinc-50 p-5">
            <p className="text-sm text-zinc-600">Overall AI Readiness Score</p>
            <p className="mt-3 text-5xl font-semibold text-zinc-900">94%</p>
          </div>
          <div className="space-y-4">
            <ProgressBar label="Document Intelligence" value={95} color="bg-emerald-600" />
            <ProgressBar label="Knowledge Graph" value={91} color="bg-blue-600" />
            <ProgressBar label="Risk Analysis" value={93} color="bg-amber-600" />
            <ProgressBar label="Compliance" value={90} color="bg-purple-600" />
          </div>
        </div>
      </section>
    </div>
  );
}
