import { Component, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Chat from './pages/Chat';
import Graph from './pages/Graph';
import EquipmentProfile from './pages/EquipmentProfile';
import EquipmentIntelligencePage from './pages/EquipmentIntelligence';
import ComplianceChecker from './pages/ComplianceChecker';
import IncidentIntelligence from './pages/IncidentIntelligence';
import BlockchainAudit from './pages/BlockchainAudit';
import AIMetrics from './pages/AIMetrics';
import IndustrialVision from './pages/IndustrialVision';
import PlantTwin from './pages/PlantTwin';
import ReportGenerator from './pages/ReportGenerator';
import TopicsWordCloud from './pages/TopicsWordCloud';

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
        <>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/reports" element={<ReportGenerator />} />
              <Route path="/topics" element={<TopicsWordCloud />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/graph" element={<Graph />} />
              <Route path="/equipment" element={<EquipmentProfile />} />
              <Route path="/equipment/:id" element={<EquipmentIntelligencePage />} />
              <Route path="/compliance" element={<ComplianceChecker />} />
              <Route path="/incidents" element={<IncidentIntelligence />} />
              <Route path="/blockchain" element={<BlockchainAudit />} />
              <Route path="/metrics" element={<AIMetrics />} />
              <Route path="/vision" element={<IndustrialVision />} />
              <Route path="/plant-twin" element={<PlantTwin />} />
            </Route>
          </Routes>

          {showInstall && (
            <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
              <div className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-2xl bg-emerald-600 px-4 py-3 text-white shadow-lg shadow-emerald-950/30">
                <span>Install GeoMineIQ on your device for offline geological access</span>
                <button
                  type="button"
                  className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-slate-100"
                  onClick={handleInstall}
                >
                  Install
                </button>
              </div>
            </div>
          )}
        </>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
