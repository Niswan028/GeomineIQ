import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Chat from './pages/Chat';
import Graph from './pages/Graph';
import EquipmentProfile from './pages/EquipmentProfile';
import ComplianceChecker from './pages/ComplianceChecker';
import IncidentIntelligence from './pages/IncidentIntelligence';
import Blockchain from './pages/Blockchain';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/equipment" element={<EquipmentProfile />} />
        <Route path="/compliance" element={<ComplianceChecker />} />
        <Route path="/incidents" element={<IncidentIntelligence />} />
        <Route path="/blockchain" element={<Blockchain />} />
      </Route>
    </Routes>
  );
}

export default App;
