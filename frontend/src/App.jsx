import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Chat from './pages/Chat';
import Graph from './pages/Graph';
import Equipment from './pages/Equipment';
import Compliance from './pages/Compliance';
import Incidents from './pages/Incidents';
import Blockchain from './pages/Blockchain';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/blockchain" element={<Blockchain />} />
      </Route>
    </Routes>
  );
}

export default App;
