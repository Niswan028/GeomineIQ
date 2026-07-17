import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HiOutlineMenu } from 'react-icons/hi';
import Sidebar from './Sidebar';
import AlertBanner from './AlertBanner';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="lg:pl-64">
        {!online && (
          <div className="sticky top-0 z-40 bg-amber-400 px-4 py-2 text-center text-sm font-semibold text-slate-900 shadow-sm">
            You are offline. Cached data is being shown.
          </div>
        )}

        <AlertBanner />
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-700/60 bg-[#0f172a]/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <HiOutlineMenu className="text-xl" />
          </button>
          <span className="font-semibold text-white">PlantIQ</span>
        </header>

        <main className="min-h-screen p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
