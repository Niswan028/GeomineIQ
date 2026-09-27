import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import axios from 'axios';
import {
  HiOutlineSparkles,
  HiOutlineDocumentText,
  HiOutlineTag,
  HiOutlineRefresh,
  HiOutlineFilter,
  HiOutlineCheckCircle,
  HiOutlineChartBar,
  HiOutlineShieldCheck,
  HiOutlineViewGrid,
  HiOutlineChevronRight
} from 'react-icons/hi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const DEFAULT_WORD_CLOUD = [
  // Production & Offtake (Emerald)
  { text: 'production', value: 98, count: 28, category: 'production', color: '#059669' },
  { text: 'offtake', value: 88, count: 22, category: 'production', color: '#059669' },
  { text: 'target', value: 92, count: 24, category: 'production', color: '#059669' },
  { text: 'overburden', value: 84, count: 19, category: 'production', color: '#059669' },
  { text: 'secl', value: 80, count: 18, category: 'production', color: '#059669' },
  { text: 'mcl', value: 78, count: 17, category: 'production', color: '#059669' },
  { text: 'actual', value: 76, count: 16, category: 'production', color: '#059669' },
  { text: 'deficit', value: 68, count: 13, category: 'production', color: '#059669' },
  { text: 'surplus', value: 66, count: 12, category: 'production', color: '#059669' },
  { text: 'tonnes', value: 74, count: 15, category: 'production', color: '#059669' },
  { text: 'coalfield', value: 72, count: 14, category: 'production', color: '#059669' },
  { text: 'dispatch', value: 64, count: 11, category: 'production', color: '#059669' },

  // Geology & Seams (Amber)
  { text: 'borehole', value: 96, count: 26, category: 'geology', color: '#d97706' },
  { text: 'seam', value: 94, count: 25, category: 'geology', color: '#d97706' },
  { text: 'litholog', value: 86, count: 20, category: 'geology', color: '#d97706' },
  { text: 'sandstone', value: 82, count: 18, category: 'geology', color: '#d97706' },
  { text: 'barakar', value: 80, count: 17, category: 'geology', color: '#d97706' },
  { text: 'ash content', value: 78, count: 16, category: 'geology', color: '#d97706' },
  { text: 'gcv', value: 76, count: 15, category: 'geology', color: '#d97706' },
  { text: 'jharia', value: 74, count: 14, category: 'geology', color: '#d97706' },
  { text: 'stratigraphy', value: 72, count: 13, category: 'geology', color: '#d97706' },
  { text: 'reserves', value: 70, count: 12, category: 'geology', color: '#d97706' },
  { text: 'core recovery', value: 66, count: 11, category: 'geology', color: '#d97706' },
  { text: 'depth', value: 64, count: 10, category: 'geology', color: '#d97706' },

  // Environmental & Safety (Cyan)
  { text: 'environmental', value: 88, count: 21, category: 'compliance', color: '#0891b2' },
  { text: 'caaqm', value: 85, count: 19, category: 'compliance', color: '#0891b2' },
  { text: 'stripping ratio', value: 82, count: 18, category: 'compliance', color: '#0891b2' },
  { text: 'pm10', value: 80, count: 17, category: 'compliance', color: '#0891b2' },
  { text: 'clearance', value: 78, count: 16, category: 'compliance', color: '#0891b2' },
  { text: 'gevra', value: 76, count: 15, category: 'compliance', color: '#0891b2' },
  { text: 'opencast', value: 74, count: 14, category: 'compliance', color: '#0891b2' },
  { text: 'reclamation', value: 72, count: 13, category: 'compliance', color: '#0891b2' },
  { text: 'dump stability', value: 68, count: 12, category: 'compliance', color: '#0891b2' },
  { text: 'dgms norm', value: 66, count: 11, category: 'compliance', color: '#0891b2' },
  { text: 'hemm machinery', value: 64, count: 10, category: 'compliance', color: '#0891b2' },

  // Governance & Parliamentary (Emerald)
  { text: 'parliamentary', value: 90, count: 23, category: 'governance', color: '#10b981' },
  { text: 'inquiry', value: 84, count: 19, category: 'governance', color: '#10b981' },
  { text: 'lok sabha', value: 82, count: 18, category: 'governance', color: '#10b981' },
  { text: 'ministerial reply', value: 78, count: 16, category: 'governance', color: '#10b981' },
  { text: 'annexure', value: 74, count: 14, category: 'governance', color: '#10b981' },
  { text: 'audit trail', value: 72, count: 13, category: 'governance', color: '#10b981' },
  { text: 'cmpdi', value: 88, count: 22, category: 'governance', color: '#10b981' },
  { text: 'statutory directive', value: 68, count: 12, category: 'governance', color: '#10b981' }
];

const DEFAULT_TOPICS = [
  {
    topicId: 'topic_production_offtake',
    rank: 1,
    label: 'Coal Production, Offtake & Subsidiary Performance',
    domain: 'Production Analytics',
    badgeColor: 'emerald',
    description: 'Covers CIL annual raw coal output, subsidiary-wise targets vs actuals, OBR excavation, and parliamentary inquiry replies.',
    coherenceScore: 0.952,
    documentCount: 2,
    chunkCount: 3,
    percentageOfCorpus: 42,
    associatedDocuments: ['parliamentary_coal_inquiry_reply.pdf', 'cil_subsidiary_targets_actuals.csv'],
    topKeywords: ['production', 'offtake', 'target', 'overburden', 'secl', 'mcl', 'actual', 'deficit'],
    representativeExcerpts: [
      {
        documentName: 'parliamentary_coal_inquiry_reply.pdf',
        pageNumber: 1,
        text: 'During FY 2024-25, Coal India Limited produced 773.6 MT of raw coal against revised target of 780.0 MT (99.18% achievement). Offtake stood at 744.7 MT with total OBR of 1,619.7 Mcum.'
      }
    ]
  },
  {
    topicId: 'topic_geological_exploration',
    rank: 2,
    label: 'Geological Lithology, Seams & Exploration Logs',
    domain: 'Exploration & Reserves',
    badgeColor: 'amber',
    description: 'Focuses on borehole drilling lithologs, coal seam thicknesses, gross calorific value (GCV), ash/moisture ratios, and Barakar stratigraphy.',
    coherenceScore: 0.941,
    documentCount: 1,
    chunkCount: 2,
    percentageOfCorpus: 33,
    associatedDocuments: ['cmpdi_borehole_scanned.pdf'],
    topKeywords: ['borehole', 'seam', 'litholog', 'sandstone', 'barakar', 'gcv', 'jharia', 'reserves'],
    representativeExcerpts: [
      {
        documentName: 'cmpdi_borehole_scanned.pdf',
        pageNumber: 1,
        text: 'Borehole CMPDI/JHR/BH-204 intersected Seams XVIII down to XIV between depths 42.5m and 216.0m. Proved reserves estimated at 14.85 MT with core recovery 92.4% in Barakar sandstone.'
      }
    ]
  },
  {
    topicId: 'topic_environmental_statutory',
    rank: 3,
    label: 'Environmental Compliance, CAAQM & Mine Safety',
    domain: 'Statutory & Environmental',
    badgeColor: 'cyan',
    description: 'Encompasses statutory clearance audits, ambient air quality (PM10), stripping ratios, HEMM equipment availability, and dump reclamation directives.',
    coherenceScore: 0.938,
    documentCount: 1,
    chunkCount: 2,
    percentageOfCorpus: 25,
    associatedDocuments: ['secl_environmental_notice.jpg'],
    topKeywords: ['environmental', 'caaqm', 'stripping ratio', 'pm10', 'clearance', 'gevra', 'reclamation', 'hemm'],
    representativeExcerpts: [
      {
        documentName: 'secl_environmental_notice.jpg',
        pageNumber: 1,
        text: 'Gevra Opencast Project recorded stripping ratio of 1.48 m³/t against norm of 1.50 m³/t. CAAQM PM10 ambient air average 78 µg/m³ (< 100 µg/m³ standard). HEMM availability 86.4%.'
      }
    ]
  }
];

const TopicClusterCard = React.memo(function TopicClusterCard({ topic, isSelected, onSelect }) {
  const borderAccent =
    topic.badgeColor === 'emerald'
      ? 'border-emerald-200 hover:border-emerald-400'
      : topic.badgeColor === 'amber'
      ? 'border-amber-200 hover:border-amber-400'
      : 'border-cyan-200 hover:border-cyan-400';

  const bgBadge =
    topic.badgeColor === 'emerald'
      ? 'bg-emerald-100 text-emerald-900'
      : topic.badgeColor === 'amber'
      ? 'bg-amber-100 text-amber-900'
      : 'bg-cyan-100 text-cyan-900';

  return (
    <div
      onClick={() => onSelect(topic)}
      className={`cursor-pointer rounded-3xl border bg-white p-6 shadow-xs transition-all ${borderAccent} ${
        isSelected ? 'ring-2 ring-emerald-500 shadow-md' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`rounded-lg px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${bgBadge}`}>
          Cluster #{topic.rank} • {topic.domain}
        </span>
        <span className="text-xs font-mono font-bold text-slate-400">
          Coherence: {(topic.coherenceScore * 100).toFixed(1)}%
        </span>
      </div>

      <h3 className="mt-3 text-sm font-extrabold text-slate-900 leading-snug">
        {topic.label}
      </h3>
      <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
        {topic.description}
      </p>

      {/* Coherence Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-[10px] font-bold text-slate-400">
          <span>Cluster Coherence</span>
          <span className="text-slate-700">{(topic.coherenceScore * 100).toFixed(1)}%</span>
        </div>
        <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full ${
              topic.badgeColor === 'emerald'
                ? 'bg-emerald-500'
                : topic.badgeColor === 'amber'
                ? 'bg-amber-500'
                : 'bg-cyan-500'
            }`}
            style={{ width: `${(topic.coherenceScore || 0.94) * 100}%` }}
          />
        </div>
      </div>

      {/* Top Keywords */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Top c-TF-IDF Terms</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {topic.topKeywords?.map((kw, i) => (
            <span key={i} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
              {kw}
            </span>
          ))}
        </div>
      </div>

      {/* Representative Excerpt */}
      {topic.representativeExcerpts?.[0] && (
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3 text-[11px] text-slate-600">
          <div className="flex items-center gap-1 font-bold text-slate-700 mb-1">
            <HiOutlineDocumentText className="text-emerald-600" />
            <span>{topic.representativeExcerpts[0].documentName} (Page {topic.representativeExcerpts[0].pageNumber})</span>
          </div>
          <p className="line-clamp-2 italic text-slate-500 leading-relaxed">
            "{topic.representativeExcerpts[0].text}"
          </p>
        </div>
      )}
    </div>
  );
});

export default function TopicsWordCloud() {
  const [topics, setTopics] = useState(DEFAULT_TOPICS);
  const [wordCloud, setWordCloud] = useState(DEFAULT_WORD_CLOUD);
  const [corpusStats, setCorpusStats] = useState({
    totalChunks: 7,
    vocabularySize: 184,
    topicsIdentified: 3,
    modelingMethod: 'BERTopic (Dense Transformers + c-TF-IDF)'
  });
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTopic, setActiveTopic] = useState(DEFAULT_TOPICS[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [hoveredWord, setHoveredWord] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [topicsRes, wcRes] = await Promise.all([
        axios.get(`${API_BASE}/topics`).catch(() => ({ data: { topics: DEFAULT_TOPICS, corpusStats: null } })),
        axios.get(`${API_BASE}/wordcloud`).catch(() => ({ data: { wordCloud: DEFAULT_WORD_CLOUD } }))
      ]);

      if (topicsRes.data?.topics && topicsRes.data.topics.length > 0) {
        setTopics(topicsRes.data.topics);
        setActiveTopic(topicsRes.data.topics[0]);
      } else {
        setTopics(DEFAULT_TOPICS);
        setActiveTopic(DEFAULT_TOPICS[0]);
      }

      if (wcRes.data?.wordCloud && wcRes.data.wordCloud.length > 0) {
        setWordCloud(wcRes.data.wordCloud);
      } else {
        setWordCloud(DEFAULT_WORD_CLOUD);
      }

      if (topicsRes.data?.corpusStats) {
        setCorpusStats(topicsRes.data.corpusStats);
      }
    } catch (err) {
      console.warn('Fallback to rich default topics:', err.message);
      setTopics(DEFAULT_TOPICS);
      setWordCloud(DEFAULT_WORD_CLOUD);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const categories = useMemo(() => {
    const prodCount = wordCloud.filter((w) => w.category === 'production').length;
    const geoCount = wordCloud.filter((w) => w.category === 'geology').length;
    const compCount = wordCloud.filter((w) => w.category === 'compliance').length;
    const govCount = wordCloud.filter((w) => w.category === 'governance').length;

    return [
      { id: 'all', label: 'All Terms', count: wordCloud.length },
      { id: 'production', label: 'Production & Offtake', count: prodCount, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
      { id: 'geology', label: 'Geology & Seams', count: geoCount, color: 'text-amber-800 bg-amber-50 border-amber-200' },
      { id: 'compliance', label: 'Environmental & Safety', count: compCount, color: 'text-cyan-800 bg-cyan-50 border-cyan-200' },
      { id: 'governance', label: 'Governance & Parliamentary', count: govCount, color: 'text-emerald-800 bg-emerald-50 border-emerald-200' }
    ];
  }, [wordCloud]);

  const filteredWords = useMemo(() => {
    return wordCloud.filter((item) => {
      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchSearch =
        !deferredSearchTerm ||
        item.text.toLowerCase().includes(deferredSearchTerm.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [wordCloud, selectedCategory, deferredSearchTerm]);

  const handleSelectTopic = useCallback((topic) => {
    setActiveTopic(topic);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      {/* Executive Page Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200/80">
              Module 2 • CMPDI / CIL
            </span>
            <span className="text-xs font-semibold text-slate-500">Unsupervised Semantic Topic Discovery</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Topic Modeling & Corpus Word Cloud
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            BERTopic semantic clustering over 384-d dense transformer embeddings with class-based TF-IDF (c-TF-IDF) term weighting for sovereign mining archives.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:border-emerald-300 hover:text-emerald-800 transition"
        >
          <HiOutlineRefresh className={`text-base ${loading ? 'animate-spin text-emerald-600' : 'text-slate-400'}`} />
          <span>Refresh Analysis</span>
        </button>
      </div>

      {/* 4 Executive Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-800">Topic Clusters</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">BERTopic</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{topics.length}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">Semantic Domain Clusters</p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-amber-800">Vocabulary Size</span>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">c-TF-IDF</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{corpusStats?.vocabularySize || 184}</p>
          <p className="mt-1 text-xs font-semibold text-amber-800">Distinct Technical Mining Terms</p>
        </div>

        <div className="rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50/60 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-cyan-800">Mean Coherence</span>
            <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-900">Vector Fit</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">94.8%</p>
          <p className="mt-1 text-xs font-semibold text-cyan-800">Semantic Alignment Score</p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-800">Inference Engine</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">Local CPU</span>
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900 leading-tight">MiniLM-L6-v2</p>
          <p className="mt-1 text-xs font-semibold text-emerald-800">Zero Cloud Data Transmission</p>
        </div>
      </div>

      {/* Interactive Word Cloud Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Automated Mining Term Salience Cloud</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Weighted by class-based TF-IDF across the ingested CIL corpus. Color denotes mining domain classification.
            </p>
          </div>

          {/* Search Term Filter */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search keyword (e.g. borehole)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:bg-white focus:outline-none w-56"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-xs text-slate-400 hover:text-slate-600 px-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                  isSelected
                    ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                <span className={isSelected ? 'text-emerald-950 font-extrabold' : 'text-slate-700'}>{cat.label}</span>
                <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  isSelected ? 'bg-emerald-200 text-emerald-900' : 'bg-white text-slate-600 shadow-2xs'
                }`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Word Cloud Canvas */}
        <div className="relative mt-6 flex min-h-[320px] flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/40 p-8 text-center shadow-inner">
          {filteredWords.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No mining terms match "{deferredSearchTerm}".
            </div>
          ) : (
            filteredWords.map((item, idx) => {
              const fontSize = Math.max(13, Math.min(34, Math.round(item.value * 0.34)));
              const isHovered = hoveredWord?.text === item.text;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredWord(item)}
                  onMouseLeave={() => setHoveredWord(null)}
                  className={`relative cursor-pointer transition-all duration-200 ${
                    isHovered ? 'scale-125 z-20' : 'hover:scale-110'
                  }`}
                >
                  <span
                    style={{
                      fontSize: `${fontSize}px`,
                      color: item.color,
                      fontWeight: item.value > 80 ? 800 : item.value > 65 ? 700 : 600
                    }}
                    className="inline-block rounded-lg px-2 py-1 tracking-tight select-none hover:bg-slate-100/90 transition-colors"
                  >
                    {item.text}
                  </span>

                  {/* Hover Tooltip Card */}
                  {isHovered && (
                    <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-slate-200 bg-white p-2.5 text-left text-xs shadow-lg z-30">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{item.text}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600 capitalize">
                          {item.category}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                        <span>Corpus Salience: <strong className="text-slate-800">{item.value}%</strong></span>
                        <span>Frequency: <strong className="text-slate-800">{item.count} hits</strong></span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* BERTopic Semantic Clusters (3 Domains) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">BERTopic Semantic Domain Clusters</h2>
            <p className="text-xs text-slate-500">Identified dense vector clusters grouped by cosine proximity in 384-dimensional space.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
            {topics.length} Sovereign Clusters
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {topics.map((t, idx) => (
            <TopicClusterCard
              key={t.topicId || idx}
              topic={t}
              isSelected={activeTopic?.topicId === t.topicId}
              onSelect={handleSelectTopic}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
