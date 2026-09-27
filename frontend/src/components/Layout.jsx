import { useEffect, useState, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { HiOutlineMenu, HiOutlineShieldCheck } from 'react-icons/hi';
import Sidebar from './Sidebar';

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6 p-6">
      <div className="h-20 w-full rounded-2xl bg-slate-200/60" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-28 rounded-xl bg-slate-200/60" />
        <div className="h-28 rounded-xl bg-slate-200/60" />
        <div className="h-28 rounded-xl bg-slate-200/60" />
        <div className="h-28 rounded-xl bg-slate-200/60" />
      </div>
      <div className="h-96 w-full rounded-2xl bg-slate-200/60" />
    </div>
  );
}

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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen overflow-hidden">
        {/* Top Executive Header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-xs transition hover:border-slate-400 hover:text-slate-900 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <HiOutlineMenu className="text-xl" />
            </button>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100"></span>
              <span className="text-xs font-semibold text-slate-800 hidden sm:inline">
                CMPDI / Coal India Limited
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-xs font-medium text-slate-500">
                Ministry of Coal Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-700 border border-slate-200">
              <HiOutlineShieldCheck className="text-emerald-700 text-sm" />
              <span>Air-Gapped Sovereign Engine</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-800 border border-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Local ONNX Runtime</span>
            </div>
          </div>
        </header>

        {!online && (
          <div className="bg-amber-500 px-4 py-1.5 text-center text-xs font-semibold text-slate-950">
            Offline mode active. Sovereign local embeddings & cached intelligence remain available.
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 bg-slate-50">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
