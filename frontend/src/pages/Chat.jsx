import { useEffect, useMemo, useRef, useState } from 'react';
import { HiOutlineMicrophone, HiOutlinePaperAirplane, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import api from '../api/client';
import SuggestedQuestions from '../components/SuggestedQuestions';
import AIResponseCard from '../components/AIResponseCard';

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
  const [selectedLanguage, setSelectedLanguage] = useState('English');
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
        sources: response.data?.sources || [],
        relatedIncidents: response.data?.relatedIncidents || []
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
          relatedIncidents: []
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

  const demoAnswer = `Compressor-02 has elevated failure probability.\n\nDetected reasons:\n• 3 abnormal maintenance records\n• repeated overheating reports\n• delayed inspection schedule\n\nRecommended action:\nPerform preventive inspection within 72 hours.`;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-6xl flex-col rounded-3xl border border-slate-700/60 bg-[#1e293b] shadow-2xl shadow-black/20">
      <header className="flex items-center justify-between border-b border-slate-700/60 bg-[#0f172a] px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/15 text-green-400">
            <span className="text-lg font-semibold">PI</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">PlantIQ Industrial Copilot</h1>
            <p className="text-sm text-slate-400">Industrial knowledge copilot</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5 text-sm text-green-300">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-green-500" /> Online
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

      <main className="flex-1 overflow-y-auto bg-[#111827] px-4 py-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">PlantIQ Industrial Copilot</h1>
          <p className="mt-2 text-slate-400">
            Ask questions about factory operations, equipment risks, compliance issues, and maintenance intelligence.
          </p>
          <div className="mt-4 inline-flex rounded-full bg-green-500/10 px-4 py-2">
            <span className="text-sm text-green-400">● AI Knowledge Engine Connected</span>
          </div>
        </div>

        {safeMessages.length === 0 && !isLoading && (
          <>
            <SuggestedQuestions onSelect={handleSuggestedSelect} />
            <div className="mx-auto flex max-w-2xl flex-col items-center justify-center text-center">
              <div className="rounded-3xl border border-slate-700/60 bg-slate-900/70 px-6 py-8">
                <p className="text-lg font-semibold text-white">Welcome to PlantIQ</p>
                <p className="mt-2 text-sm text-slate-400">{welcomeMessage}</p>
              </div>
            </div>
            <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-slate-700 bg-slate-900/70 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">Demo Flow</p>
              <div className="mt-4 rounded-xl bg-slate-800 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Judge asks</p>
                <p className="mt-2 text-white">Why is Compressor-02 risky?</p>
              </div>
              <div className="mt-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-green-400">AI responds</p>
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
              <AIResponseCard answer={safeMessages[safeMessages.length - 1].role === 'assistant' ? safeMessages[safeMessages.length - 1].content : demoAnswer} />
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
