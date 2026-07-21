import { useMemo, useState } from 'react';
import api from '../api/client';
import VisionIntelligencePanel from '../components/VisionIntelligencePanel';

const demoAnalysis = {
  source: 'demo',
  pipeline: [
    { title: 'Image Received', description: 'Engineering drawing ingested into the workspace.' },
    { title: 'Object Detection', description: 'Symbols and equipment silhouettes are recognized.' },
    { title: 'Equipment Identification', description: 'Pumps, valves, and process lines are labeled.' },
    { title: 'Relationship Extraction', description: 'Connections between assets are inferred.' },
    { title: 'Knowledge Graph Update', description: 'New nodes and relationships are prepared.' }
  ],
  components: [
    { name: 'Pump P-101', type: 'Centrifugal Pump', status: 'Identified', details: 'Primary process circulation unit' },
    { name: 'Valve V-202', type: 'Control Valve', status: 'Identified', details: 'Pressure regulation element' },
    { name: 'Pipeline L-55', type: 'Process Line', status: 'Identified', details: 'Interconnects upstream and downstream units' }
  ],
  relationships: [
    {
      label: 'Pump P-101 → Pipeline L-55 → Storage Tank T-01',
      explanation: 'AI identified connected equipment based on drawing symbols, labels and continuity.'
    }
  ],
  insights: [
    {
      title: 'AI Discovery',
      description: 'Pump P-101 is connected to a pressure valve with no recent maintenance record found.',
      recommendation: 'Review maintenance history.'
    }
  ],
  integration: {
    nodesAdded: 12,
    relationshipsAdded: 25,
    documentsLinked: 5
  },
  summary: 'Vision intelligence mapped the piping diagram into structured operational knowledge and highlighted a probable maintenance gap.'
};

export default function IndustrialVision() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');

  const handleFileSelect = (file) => {
    if (!file) return;
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setAnalysis(null);
    setCurrentStep(0);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setError('');
    setIsProcessing(true);
    setCurrentStep(0);
    setAnalysis(null);

    try {
      const response = await api.post('/vision/analyze', {
        filename: selectedFile.name,
        type: selectedFile.type || 'image/png'
      }).catch(() => null);

      if (response?.data) {
        setAnalysis(response.data);
        setCurrentStep(4);
      } else {
        setAnalysis(demoAnalysis);
        setCurrentStep(4);
      }
    } catch {
      setAnalysis(demoAnalysis);
      setCurrentStep(4);
    } finally {
      setIsProcessing(false);
    }
  };

  const memoizedAnalysis = useMemo(() => analysis, [analysis]);

  return (
    <div className="mx-auto max-w-7xl">
      <VisionIntelligencePanel
        selectedFile={selectedFile}
        previewUrl={previewUrl}
        analysis={memoizedAnalysis}
        isProcessing={isProcessing}
        currentStep={currentStep}
        onAnalyze={handleAnalyze}
        onFileSelect={handleFileSelect}
        error={error}
      />
    </div>
  );
}
