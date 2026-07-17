import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineExclamation, HiOutlineX } from 'react-icons/hi';
import api from '../api/client';

export default function AlertBanner() {
  const [criticalCount, setCriticalCount] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = () => {
      api.get('/alerts/active')
        .then(res => {
          const count = res.data.filter(a => a.severity === 'critical').length;
          setCriticalCount(count);
          if (count > 0) setDismissed(false);
        })
        .catch(() => {});
    };
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, []);

  if (criticalCount === 0 || dismissed) return null;

  return (
    <div className="flex items-center justify-between gap-3 bg-red-600 px-4 py-2.5">
      <button
        onClick={() => navigate('/')}
        className="flex flex-1 items-center gap-2 text-left"
      >
        <HiOutlineExclamation className="shrink-0 text-xl text-white" />
        <p className="text-sm font-semibold text-white">
          {criticalCount} critical alert{criticalCount > 1 ? 's' : ''} require immediate attention
          <span className="ml-2 text-xs font-normal text-red-200">Click to view dashboard →</span>
        </p>
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded p-1 text-white hover:bg-red-700"
        aria-label="Dismiss"
      >
        <HiOutlineX className="text-lg" />
      </button>
    </div>
  );
}
