import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { HiOutlineMenu } from 'react-icons/hi';
import Sidebar from './Sidebar';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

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
    <div className="min-h-screen bg-[#fafafa] text-zinc-900">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="lg:pl-72">
        {!online && (
          <div className="sticky top-0 z-40 bg-amber-500 px-4 py-2 text-center text-sm font-semibold text-zinc-900 shadow-sm">
            Offline mode is active. Cached intelligence remains available.
          </div>
        )}

        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-zinc-200 bg-[#fafafa] px-4 py-3 lg:hidden">
          <button
            type="button"
            className="rounded-xl border border-zinc-200 bg-white p-2 text-zinc-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <HiOutlineMenu className="text-xl" />
          </button>
          <span className="font-semibold text-zinc-900">GeoMineIQ</span>
        </header>

        <main className="h-screen overflow-y-auto px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
