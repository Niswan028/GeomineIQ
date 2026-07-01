import { useEffect, useState } from 'react';
import {
  HiOutlineDocumentText,
  HiOutlineCube,
  HiOutlineBell,
  HiOutlineChatAlt2
} from 'react-icons/hi';
import api from '../api/client';

const statConfig = [
  {
    key: 'totalDocuments',
    label: 'Total Documents',
    icon: HiOutlineDocumentText,
    color: 'text-green-400',
    bg: 'bg-green-500/10'
  },
  {
    key: 'totalEntities',
    label: 'Total Entities',
    icon: HiOutlineCube,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10'
  },
  {
    key: 'activeAlerts',
    label: 'Active Alerts',
    icon: HiOutlineBell,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10'
  },
  {
    key: 'queriesToday',
    label: 'Queries Today',
    icon: HiOutlineChatAlt2,
    color: 'text-sky-400',
    bg: 'bg-sky-500/10'
  }
];

function StatCard({ label, value, icon: Icon, color, bg, loading }) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/40 p-5 shadow-lg backdrop-blur transition hover:border-green-500/30">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {loading ? '—' : value?.toLocaleString() ?? '0'}
          </p>
        </div>
        <div className={`rounded-lg p-3 ${bg}`}>
          <Icon className={`text-2xl ${color}`} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Welcome to PlantIQ
        </h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Industrial safety and knowledge intelligence for Indian heavy industry.
          Monitor documents, entities, alerts, and AI queries from one dashboard.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          Failed to load stats: {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map(({ key, label, icon, color, bg }) => (
          <StatCard
            key={key}
            label={label}
            value={stats?.[key]}
            icon={icon}
            color={color}
            bg={bg}
            loading={loading}
          />
        ))}
      </div>
    </div>
  );
}
