import { useEffect, useMemo, useRef, useState } from 'react';
import { HiOutlineMicrophone, HiOutlinePaperAirplane, HiOutlineExclamationTriangle, HiOutlineSparkles } from 'react-icons/hi2';
import api from '../api/client';
import SuggestedQuestions from '../components/SuggestedQuestions';
import AIResponseCard from '../components/AIResponseCard';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'kn', label: 'Kannada' }
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1">
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-500 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-500" />
    </div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState('');
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecordingError('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsRecording(false);
    };

    recognition.onerror = () => {
      setRecordingError('Could not capture speech. Please try again.');
      setIsRecording(false);
    };

    recognition.onend = () => setIsRecording(false);
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { id: Date.now(), role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setRecordingError('');

    try {
      const response = await api.post('/chat', {
        question: trimmed,
        language: selectedLanguage
      });

      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.data?.answer || response.data?.message || 'No response received.',
        sources: Array.isArray(response.data?.sources) ? response.data.sources : [],
        relatedIncidents: Array.isArray(response.data?.relatedIncidents) ? response.data.relatedIncidents : [],
        confidence: response.data?.confidence || '92%',
        evidence: response.data?.evidence || 'Maintenance_Report.pdf',
        recommendedAction: response.data?.recommendedAction || 'Schedule inspection within 48 hours.',
        graphNodes: response.data?.graphNodes || ['Equipment', 'Documents', 'Historical Incidents', 'Compliance Rules'],
        dataMode: response.data?.answer ? 'Live API response' : 'Demo values'
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: 'assistant',
          content: 'The assistant could not respond right now. Please try again.',
          sources: [],
          relatedIncidents: [],
          confidence: 'Demo',
          evidence: 'Maintenance_Report.pdf',
          recommendedAction: 'Verify connectivity and retry.',
          graphNodes: ['Equipment', 'Documents', 'Historical Incidents', 'Compliance Rules'],
          dataMode: 'Demo values'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      setRecordingError('Speech recognition is not available in this browser.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    setRecordingError('');
    setIsRecording(true);
    recognitionRef.current.start();
  };

  const welcomeMessage = useMemo(
    () => 'Ask me anything about your plant procedures, safety standards, or equipment manuals.',
    []
  );
  const safeMessages = Array.isArray(messages) ? messages : [];

  const handleSuggestedSelect = (question) => {
    setInput(question);
  };

  const demoAnswer = `Compressor-02 failure was associated with:\n\n• Bearing degradation\n• Delayed maintenance cycle\n• Similar historical failures\n\nEvidence:\nMaintenance Report #245\nInspection Record #88\n\nRecommendation:\nReplace bearing assembly before the next operating cycle.`;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-6xl flex-col rounded-[2rem] border border-slate-800/80 bg-[#0f172a] shadow-[0_28px_100px_rgba(0,0,0,0.35)]">
      <header className="flex flex-col gap-4 border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-300">
            <HiOutlineSparkles className="text-xl" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">PlantIQ Industrial Copilot</h1>
            <p className="text-sm text-slate-400">Industrial AI assistant for equipment, maintenance, and compliance intelligence</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-300">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            Knowledge Engine Connected
          </div>
          <select
            value={selectedLanguage}
            onChange={(event) => setSelectedLanguage(event.target.value)}
            className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none"
          >
            {languageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto bg-[#020617] px-4 py-4 sm:px-6">
        <div className="mb-8 rounded-[1.5rem] border border-slate-800/80 bg-slate-900/60 p-6">
          <h1 className="text-3xl font-bold text-white">PlantIQ Industrial Copilot</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Ask questions about factory operations, equipment risks, maintenance history, and compliance intelligence.
          </p>
          <div className="mt-4 inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
            <span className="mr-2 h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            Knowledge Engine Connected
          </div>
        </div>

        {safeMessages.length === 0 && !isLoading && (
          <>
            <SuggestedQuestions onSelect={handleSuggestedSelect} />
            <div className="mx-auto flex max-w-2xl flex-col items-center justify-center text-center">
              <div className="rounded-[1.5rem] border border-slate-800/80 bg-slate-900/70 px-6 py-8 shadow-[0_15px_70px_rgba(0,0,0,0.25)]">
                <p className="text-lg font-semibold text-white">Industrial copilot ready</p>
                <p className="mt-2 text-sm text-slate-400">{welcomeMessage}</p>
              </div>
            </div>
            <div className="mx-auto mt-6 max-w-3xl rounded-[1.4rem] border border-slate-800 bg-slate-900/70 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Demo Flow</p>
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Judge asks</p>
                <p className="mt-2 text-white">Why did Compressor-02 fail?</p>
              </div>
              <div className="mt-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-emerald-400">AI responds</p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{demoAnswer}</p>
              </div>
            </div>
          </>
        )}

        <div className="flex flex-col gap-3">
          {safeMessages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-lg ${
                  message.role === 'user'
                    ? 'bg-green-500 text-slate-950'
                    : 'bg-slate-800 text-slate-100'
                }`}
              >
                <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>

                {message.role === 'assistant' && message.sources?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.sources.map((source, index) => (
                      <span key={`${source}-${index}`} className="rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-1 text-xs font-medium text-green-300">
                        {source.documentName || source.name || source}
                      </span>
                    ))}
                  </div>
                )}

                {message.role === 'assistant' && message.relatedIncidents?.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {message.relatedIncidents.map((incident, index) => (
                      <div key={`${incident.title}-${index}`} className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
                        <div className="flex items-center gap-2">
                          <HiOutlineExclamationTriangle className="h-4 w-4" />
                          <span className="text-sm font-semibold">{incident.title || 'Related incident'}</span>
                        </div>
                        <p className="mt-1 text-sm text-amber-100/90">{incident.summary || incident.description || 'Potentially relevant incident.'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {safeMessages.length > 0 && !isLoading && (
            <div className="mt-2">
              {(() => {
                const latestAssistant = [...safeMessages].reverse().find((message) => message.role === 'assistant');
                return latestAssistant ? (
                  <AIResponseCard
                    answer={latestAssistant.content || demoAnswer}
                    sources={latestAssistant.sources || []}
                    confidence={latestAssistant.confidence}
                    evidence={latestAssistant.evidence}
                    recommendedAction={latestAssistant.recommendedAction}
                    graphNodes={latestAssistant.graphNodes || ['Equipment', 'Documents', 'Historical Incidents', 'Compliance Rules']}
                    dataMode={latestAssistant.dataMode || 'Demo values'}
                  />
                ) : null;
              })()}
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-800 px-4 py-3 text-slate-200">
                <TypingDots />
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </main>

      <footer className="border-t border-slate-700/60 bg-[#0f172a] px-4 py-4 sm:px-6">
        {recordingError && (
          <p className="mb-2 text-sm text-red-300">{recordingError}</p>
        )}

        <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 p-2">
          <button
            type="button"
            onClick={toggleRecording}
            className={`rounded-full p-3 transition ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            aria-label="Toggle voice input"
          >
            <HiOutlineMicrophone className="h-5 w-5" />
          </button>

          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && handleSend()}
            placeholder="Type your question..."
            className="flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none"
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="rounded-full bg-green-500 p-3 text-slate-950 transition hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Send message"
          >
            <HiOutlinePaperAirplane className="h-5 w-5" />
          </button>
        </div>
      </footer>

      <div className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <h2 className="text-xl font-bold text-white">What PlantIQ Understands</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          {[
            'Maintenance Records',
            'Equipment Data',
            'Safety Reports',
            'Compliance Documents'
          ].map((item) => (
            <div key={item} className="rounded-xl bg-slate-800 p-4 text-center text-white">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
