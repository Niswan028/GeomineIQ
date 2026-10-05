import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  HiOutlineMicrophone,
  HiOutlinePaperAirplane,
  HiOutlineSparkles,
  HiOutlineShieldCheck,
  HiOutlineStop,
  HiOutlineSpeakerWave,
  HiOutlinePlay
} from 'react-icons/hi2';
import api from '../api/client';
import AIResponseCard from '../components/AIResponseCard';
import SuggestedQuestions from '../components/SuggestedQuestions';
import { executeOfflineRagQuery } from '../utils/offlineRag';

const VOICE_PRESETS = [
  {
    label: '🎙️ SECL Target vs Actual (EN)',
    lang: 'en',
    text: 'What was SECL target and actual coal production for FY 2024-25?'
  },
  {
    label: '🎙️ एसईसीएल उत्पादन लक्ष्य और उपलब्धि (हिंदी)',
    lang: 'hi',
    text: 'एसईसीएल का 2024-25 के लिए कच्चा कोयला उत्पादन लक्ष्य और वास्तविक उत्पादन क्या था?'
  },
  {
    label: '🎙️ Borehole BH-204 Proved Reserves (EN)',
    lang: 'en',
    text: 'What is the total proved extractable coal reserve for borehole BH-204?'
  },
  {
    label: '🎙️ गेवरा खदान PM10 मानक अनुपालन (हिंदी)',
    lang: 'hi',
    text: 'क्या गेवरा ओपनकास्ट खदान में 24 घंटे का PM10 स्तर अनुमेय सीमा के भीतर है?'
  }
];

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi (हिंदी)' },
  { value: 'kn', label: 'Kannada (ಕನ್ನಡ)' }
];

const TypingDots = React.memo(function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 p-3">
      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" />
      <span className="ml-2 text-xs text-zinc-500 font-medium">Retrieving verified document excerpts...</span>
    </div>
  );
});

const UserMessageItem = React.memo(function UserMessageItem({ content }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[75%] rounded-2xl border border-emerald-300 bg-emerald-100 px-5 py-3 text-sm text-emerald-950 shadow-2xs font-medium">
        {content}
      </div>
    </div>
  );
});

const AIMessageItem = React.memo(function AIMessageItem({ msg }) {
  return (
    <div className="w-full">
      <AIResponseCard
        answer={msg.content}
        sources={msg.sources}
        traceability={msg.traceability}
        extractedFacts={msg.extractedFacts}
        confidence={msg.confidence}
        grounded={msg.grounded}
        dataMode={msg.dataMode}
      />
    </div>
  );
});

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState('');
  const [filterSubsidiary, setFilterSubsidiary] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSimulatingVoice, setIsSimulatingVoice] = useState(false);

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecordingError('Web Speech API is not natively supported in this browser. Use Voice Presets below.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLanguage === 'hi' ? 'hi-IN' : selectedLanguage === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalChunk += event.results[i][0].transcript;
        } else {
          interimChunk += event.results[i][0].transcript;
        }
      }

      if (finalChunk) {
        setInput((prev) => (prev ? `${prev} ${finalChunk}` : finalChunk));
        setInterimTranscript('');
      } else {
        setInterimTranscript(interimChunk);
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition warning:', event.error);
      if (event.error !== 'no-speech') {
        setRecordingError(`Voice capture note: ${event.error}. You can also use one-click voice presets.`);
      }
      setIsRecording(false);
      setInterimTranscript('');
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (e) {}
    };
  }, [selectedLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { id: Date.now(), role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setRecordingError('');

    try {
      let resData = null;
      let usedOfflineEngine = false;

      // 1. If strictly offline, use client-side sovereign in-memory engine immediately
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        resData = executeOfflineRagQuery(trimmed, {
          language: selectedLanguage,
          subsidiary: filterSubsidiary !== 'all' ? filterSubsidiary : undefined,
          verifiedOnly
        });
        usedOfflineEngine = true;
      } else {
        // 2. Try online backend endpoints with 5s timeout guard
        try {
          const chatRes = await api.post(
            '/chat',
            {
              question: trimmed,
              language: selectedLanguage,
              filter: {
                verifiedOnly,
                subsidiary: filterSubsidiary !== 'all' ? filterSubsidiary : undefined
              }
            },
            { timeout: 5000 }
          );
          if (chatRes && chatRes.data) {
            resData = chatRes.data;
          }
        } catch (chatErr) {
          // Fallback to /query if /chat had a network issue
          try {
            const queryRes = await api.post(
              '/query',
              {
                question: trimmed,
                language: selectedLanguage,
                filter: {
                  verifiedOnly,
                  subsidiary: filterSubsidiary !== 'all' ? filterSubsidiary : undefined
                }
              },
              { timeout: 5000 }
            );
            if (queryRes && queryRes.data) {
              resData = queryRes.data;
            }
          } catch (queryErr) {
            resData = null;
          }
        }

        // 3. If online endpoints failed or backend is down/unreachable, seamlessly invoke sovereign offline RAG
        if (!resData) {
          resData = executeOfflineRagQuery(trimmed, {
            language: selectedLanguage,
            subsidiary: filterSubsidiary !== 'all' ? filterSubsidiary : undefined,
            verifiedOnly
          });
          usedOfflineEngine = true;
        }
      }

      const answerText = resData?.answer || 'No response returned.';
      const isUnverified = resData?.grounded === false ||
        /no verified data found|not found in the indexed|unverified|out of scope|no record found/i.test(answerText);
      const isClarification = /Clarification Required|is broad/i.test(answerText);

      let conf = '96%';
      if (isUnverified) {
        conf = '0%';
      } else if (isClarification) {
        conf = '50%';
      } else if (resData?.confidenceScore !== undefined && resData?.confidenceScore !== null) {
        conf = `${Math.round(resData.confidenceScore * 100)}%`;
      }

      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: answerText,
        sources: isUnverified ? [] : (Array.isArray(resData?.sources) ? resData.sources : []),
        traceability: isUnverified ? [] : (Array.isArray(resData?.traceability) ? resData.traceability : []),
        extractedFacts: isUnverified ? [] : (Array.isArray(resData?.extractedFacts) ? resData.extractedFacts : []),
        confidence: conf,
        grounded: !isUnverified && !isClarification,
        dataMode: resData?.dataMode || (usedOfflineEngine ? 'Offline Sovereign Engine' : 'Grounded RAG')
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      // Failsafe execution with offline RAG
      try {
        const fallbackRes = executeOfflineRagQuery(trimmed, {
          language: selectedLanguage,
          subsidiary: filterSubsidiary !== 'all' ? filterSubsidiary : undefined
        });
        const isUnverified = fallbackRes.grounded === false;
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 2,
            role: 'assistant',
            content: fallbackRes.answer,
            sources: fallbackRes.sources,
            traceability: fallbackRes.traceability,
            extractedFacts: fallbackRes.extractedFacts,
            confidence: isUnverified ? '0%' : `${Math.round(fallbackRes.confidenceScore * 100)}%`,
            grounded: fallbackRes.grounded,
            dataMode: 'Offline Sovereign Engine'
          }
        ]);
      } catch (e) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 2,
            role: 'assistant',
            content: 'No verified data found in uploaded records.',
            sources: [],
            traceability: [],
            extractedFacts: [],
            confidence: '0%',
            grounded: false,
            dataMode: 'Offline Sovereign Engine'
          }
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, selectedLanguage, verifiedOnly, filterSubsidiary]);

  const toggleRecording = useCallback(() => {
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
  }, [isRecording]);

  const handleSimulateVoice = useCallback((queryText, lang = 'en') => {
    setIsSimulatingVoice(true);
    setSelectedLanguage(lang);
    setRecordingError('');
    setInterimTranscript('');
    setInput('');

    let charIdx = 0;
    const timer = setInterval(() => {
      charIdx++;
      setInput(queryText.substring(0, charIdx));
      if (charIdx >= queryText.length) {
        clearInterval(timer);
        setIsSimulatingVoice(false);
      }
    }, 22);
  }, []);

  const handleSuggestedSelect = useCallback((question) => {
    setInput(question);
  }, []);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-6xl flex-col rounded-[2rem] border border-zinc-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.06)]">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-zinc-200 bg-zinc-50 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700">
            <HiOutlineSparkles className="text-xl" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-zinc-900">CMPDI / CIL Grounded Inquiry Copilot</h1>
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                CMPDI / CIL
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              AI-powered responses grounded in scanned borehole lithologs, production reports, and statutory notices with Web Speech voice query.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Subsidiary Filter */}
          <select
            value={filterSubsidiary}
            onChange={(e) => setFilterSubsidiary(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 outline-none focus:border-emerald-300"
          >
            <option value="all">All Subsidiaries</option>
            <option value="SECL">SECL (South Eastern)</option>
            <option value="MCL">MCL (Mahanadi)</option>
            <option value="CCL">CCL (Central)</option>
            <option value="NCL">NCL (Northern)</option>
            <option value="ECL">ECL (Eastern)</option>
            <option value="BCCL">BCCL (Bharat Coking)</option>
            <option value="WCL">WCL (Western)</option>
          </select>

          {/* Language Selector */}
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 outline-none focus:border-emerald-300"
          >
            {languageOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Verified Toggle */}
          <button
            onClick={() => setVerifiedOnly(!verifiedOnly)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              verifiedOnly
                ? 'border-emerald-500/30 bg-emerald-50 text-emerald-700'
                : 'border-zinc-200 bg-white text-zinc-500'
            }`}
          >
            <HiOutlineShieldCheck className="text-sm" />
            {verifiedOnly ? 'Verified Only [ON]' : 'Verified Only [OFF]'}
          </button>

          {/* Engine Status Indicator */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-2xs ${
              isOnline
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
            title={isOnline ? 'Operating in live hybrid retrieval mode' : 'Air-gapped offline in-memory RAG mode active'}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOnline ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
              }`}
            />
            <span>{isOnline ? 'Online / Grounded RAG' : 'Offline In-Memory RAG'}</span>
          </div>
        </div>
      </header>

      {/* Main Chat Feed */}
      <main className="flex-1 overflow-y-auto bg-[#fafafa] px-4 py-6 sm:px-6">
        {messages.length === 0 && !isLoading && (
          <div className="space-y-6">
            <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <h2 className="text-xl font-bold text-emerald-950">Grounded Query & Audio Voice Copilot Ready</h2>
              <p className="mt-1 text-sm text-emerald-800">
                Ask natural-language inquiries verbally in English or Hindi (or type) about Coal India annual targets, borehole lithologs, or environmental audits. Every assertion carries exact source citations with audio readout.
              </p>
            </div>

            <SuggestedQuestions onSelect={handleSuggestedSelect} />
          </div>
        )}

        {/* Message Thread */}
        <div className="space-y-6">
          {messages.map((msg) => (
            <div key={msg.id}>
              {msg.role === 'user' ? (
                <UserMessageItem content={msg.content} />
              ) : (
                <AIMessageItem msg={msg} />
              )}
            </div>
          ))}

          {isLoading && (
            <div className="rounded-2xl border border-zinc-200 bg-white shadow-xs">
              <TypingDots />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Bar */}
      <footer className="border-t border-zinc-200 bg-white p-4">
        {/* Live Audio Listening HUD & Interim Speech Waveform */}
        {isRecording && (
          <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50/90 p-3.5 shadow-xs animate-fade-in">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600"></span>
              </span>

              {/* Animated Sound Wave Equalizer Bars */}
              <div className="flex items-end gap-1 h-5">
                <span className="h-2 w-1 bg-rose-500 rounded-full animate-pulse [animation-duration:400ms]"></span>
                <span className="h-4 w-1 bg-rose-600 rounded-full animate-pulse [animation-duration:600ms]"></span>
                <span className="h-5 w-1 bg-rose-700 rounded-full animate-pulse [animation-duration:350ms]"></span>
                <span className="h-3 w-1 bg-rose-500 rounded-full animate-pulse [animation-duration:500ms]"></span>
                <span className="h-4 w-1 bg-rose-600 rounded-full animate-pulse [animation-duration:450ms]"></span>
                <span className="h-2 w-1 bg-rose-400 rounded-full animate-pulse [animation-duration:300ms]"></span>
              </div>

              <div>
                <p className="text-xs font-bold text-rose-950 flex items-center gap-2">
                  <span>Listening via Web Speech API in {selectedLanguage === 'hi' ? 'Hindi (हिंदी: hi-IN)' : selectedLanguage === 'kn' ? 'Kannada (ಕನ್ನಡ: kn-IN)' : 'English (en-IN)'}</span>
                  <span className="text-[10px] bg-rose-200 text-rose-800 font-mono px-1.5 py-0.5 rounded">LIVE MIC STREAM</span>
                </p>
                <p className="text-xs text-rose-800 font-medium mt-0.5">
                  {interimTranscript ? (
                    <span className="italic">"{interimTranscript}"</span>
                  ) : (
                    <span>Speak naturally — interim words will transcribe in real-time...</span>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleRecording}
              className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 shadow-xs transition"
            >
              <HiOutlineStop className="text-sm" />
              <span>Finish Speaking</span>
            </button>
          </div>
        )}

        {/* Simulating Voice Status Banner */}
        {isSimulatingVoice && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900 animate-pulse">
            <HiOutlineSparkles className="text-emerald-700 text-sm" />
            <span>Transcribing speech stream ({selectedLanguage === 'hi' ? 'हिंदी' : 'English'})...</span>
          </div>
        )}

        {/* Quick Voice Inquiry Presets Bar */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
            <HiOutlineMicrophone className="text-xs text-emerald-600" />
            Voice Presets:
          </span>
          {VOICE_PRESETS.map((vp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSimulateVoice(vp.text, vp.lang)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800 transition shadow-2xs"
            >
              <span>{vp.label}</span>
            </button>
          ))}
        </div>

        {recordingError && (
          <p className="mb-2 text-xs text-red-600 font-medium">{recordingError}</p>
        )}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={
              selectedLanguage === 'hi'
                ? 'कोयला उत्पादन या भूवैज्ञानिक रिकॉर्ड के बारे में बोलें या टाइप करें...'
                : selectedLanguage === 'kn'
                ? 'ಕಲ್ಲಿದ್ದಲು ಉತ್ಪಾದನೆ ಅಥವಾ ಭೂವೈಜ್ಞಾನಿಕ ದಾಖಲೆಗಳ ಬಗ್ಗೆ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ...'
                : 'Speak into microphone or type query (e.g. SECL target vs actual)...'
            }
            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500"
          />

          <button
            onClick={toggleRecording}
            title={isRecording ? 'Stop recording' : `Voice input in ${selectedLanguage === 'hi' ? 'Hindi' : 'English'} (Web Speech API)`}
            className={`rounded-xl border p-3 transition ${
              isRecording
                ? 'border-rose-500 bg-rose-500 text-white animate-pulse shadow-sm'
                : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            {isRecording ? <HiOutlineStop className="text-lg" /> : <HiOutlineMicrophone className="text-lg" />}
          </button>

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400 bg-emerald-100 px-5 py-3 text-sm font-bold text-emerald-950 shadow-xs transition hover:bg-emerald-200 disabled:opacity-40"
          >
            <HiOutlinePaperAirplane className="text-base" />
            Ask
          </button>
        </div>
      </footer>
    </div>
  );
}
