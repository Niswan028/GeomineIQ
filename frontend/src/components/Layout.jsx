import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { HiOutlineMenu, HiOutlineShieldCheck, HiOutlineSparkles, HiOutlineStatusOnline } from 'react-icons/hi';
import Sidebar from './Sidebar';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const location = useLocation();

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
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen overflow-hidden">
        {/* Top Executive Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-xs transition hover:border-emerald-300 hover:text-emerald-700 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <HiOutlineMenu className="text-xl" />
            </button>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100"></span>
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                CMPDI / Coal India Limited
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-xs font-medium text-slate-500">
                Ministry of Coal Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 rounded-full bg-slate-100/80 px-3 py-1 text-[11px] font-medium text-slate-600 border border-slate-200/70">
              <HiOutlineShieldCheck className="text-emerald-600 text-sm" />
              <span>Air-Gapped Sovereign Engine</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200/60">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              <span>Local ONNX Runtime</span>
            </div>
          </div>
        </header>

        {!online && (
          <div className="bg-amber-500 px-4 py-1.5 text-center text-xs font-semibold text-zinc-950">
            Offline mode active. Sovereign local embeddings & cached intelligence remain available.
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 bg-slate-50/60">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
