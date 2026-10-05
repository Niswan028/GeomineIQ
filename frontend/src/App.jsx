import React, { Component, useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

// Lazy-loaded page chunks for instant initial render and minimal bundle footprint
const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ReportGenerator = lazy(() => import('./pages/ReportGenerator'));
const TopicsWordCloud = lazy(() => import('./pages/TopicsWordCloud'));
const Upload = lazy(() => import('./pages/Upload'));
const Chat = lazy(() => import('./pages/Chat'));
const Graph = lazy(() => import('./pages/Graph'));
const EquipmentProfile = lazy(() => import('./pages/EquipmentProfile'));
const EquipmentIntelligencePage = lazy(() => import('./pages/EquipmentIntelligence'));
const Compliance = lazy(() => import('./pages/Compliance'));
const IncidentIntelligence = lazy(() => import('./pages/IncidentIntelligence'));
const BlockchainAudit = lazy(() => import('./pages/BlockchainAudit'));
const AIMetrics = lazy(() => import('./pages/AIMetrics'));
const IndustrialVision = lazy(() => import('./pages/IndustrialVision'));
const PlantTwin = lazy(() => import('./pages/PlantTwin'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6 p-6">
      <div className="h-20 w-full rounded-2xl bg-zinc-100/80" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-28 rounded-xl bg-zinc-100/80" />
        <div className="h-28 rounded-xl bg-zinc-100/80" />
        <div className="h-28 rounded-xl bg-zinc-100/80" />
        <div className="h-28 rounded-xl bg-zinc-100/80" />
      </div>
      <div className="h-96 w-full rounded-2xl bg-zinc-100/80" />
    </div>
  );
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f7f7f7 100%)', color: '#111827', padding: '2rem', minHeight: '100vh' }}>
          <h1 style={{ color: '#10b981' }}>GeoMineIQ</h1>
          <p>Something went wrong. Please refresh the page.</p>
          <pre style={{ color: '#ef4444', fontSize: '12px', marginTop: '1rem' }}>
            {this.state.error?.message}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      return;
    }

    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowInstall(false);
  };

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Suspense fallback={<PageFallback />}><Landing /></Suspense>} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reports" element={<ReportGenerator />} />
            <Route path="/topics" element={<TopicsWordCloud />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/graph" element={<Graph />} />
            <Route path="/equipment" element={<EquipmentProfile />} />
            <Route path="/equipment/:id" element={<EquipmentIntelligencePage />} />
            <Route path="/compliance" element={<Compliance />} />
            <Route path="/incidents" element={<IncidentIntelligence />} />
            <Route path="/blockchain" element={<BlockchainAudit />} />
            <Route path="/metrics" element={<AIMetrics />} />
            <Route path="/vision" element={<IndustrialVision />} />
            <Route path="/plant-twin" element={<PlantTwin />} />
          </Route>
        </Routes>

        {showInstall && (
          <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
            <div className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-100 px-4 py-3 text-emerald-950 shadow-md">
              <span className="font-semibold text-xs sm:text-sm">Install GeoMineIQ on your device for offline geological access</span>
              <button
                type="button"
                className="rounded-lg border border-emerald-400 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
                onClick={handleInstall}
              >
                Install
              </button>
            </div>
          </div>
        )}
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
