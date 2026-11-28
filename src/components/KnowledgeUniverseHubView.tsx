import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  GitBranch,
  Landmark,
  Layers,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  computeResearchCompleteness,
  filterPoliticalTimeline,
  getConnectedGraphSubgraph,
  INDIAN_POLITICAL_TIMELINE,
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_GRAPH_EDGES,
  KNOWLEDGE_LIBRARIES,
  KnowledgeLibraryId,
  searchKnowledgeUniverse,
} from '../domain/knowledgeUniverseData';
import { StateUtJurisdiction } from '../domain/eiosTypes';
import { NationalConstituencyRecord } from '../domain/nationalConstituencyRegistry';
import {
  EiosCitationStrip,
  EiosPageHeader,
  EiosSectionHeader,
  EiosStateNotice,
} from '../design-system/EiosPrimitives';
import { StandardKnowledgeArticleView } from './StandardKnowledgeArticleView';

export type KnowledgeUniverseSubTab =
  | 'LIBRARIES'
  | 'TIMELINE'
  | 'GRAPH'
  | 'GEMINI_ASSISTANT'
  | 'COMPLETENESS';

interface KnowledgeUniverseHubViewProps {
  mode: 'UNIVERSE' | 'PARLIAMENT_POLICY';
  initialSubTab?: KnowledgeUniverseSubTab;
  initialArticleId?: string | null;
  jurisdictions: StateUtJurisdiction[];
  constituencies: NationalConstituencyRecord[];
  asOfTimestamp: string;
}

interface GeminiKnowledgeResponse {
  directAnswer: string;
  chronologicalExplanation: { periodOrDate: string; detail: string }[];
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
  linkedEntities: { id: string; title: string; entityType: string }[];
  citations: { title: string; publisher: string; url: string; verificationStatus: string }[];
  conflictingEvidence: string[];
  informationGaps: string[];
  epistemicWarning: string;
  modelUsed?: string;
  error?: string;
}

const EXAMPLE_KNOWLEDGE_QUESTIONS = [
  'Compare the 1951–52 First General Election and the 2024 18th Lok Sabha election.',
  'How do the 2008 Delimitation Order and the 106th Women’s Reservation Amendment interact?',
  'Explain the constitutional evolution from Kesavananda Bharati (1973) to the Electoral Bonds judgment (2024).',
  'What changed in Indian federal politics between the 1975 Emergency and the 1991 Economic Reforms?',
];

export const KnowledgeUniverseHubView: React.FC<KnowledgeUniverseHubViewProps> = ({
  mode,
  initialSubTab = 'LIBRARIES',
  initialArticleId = null,
  jurisdictions,
  constituencies,
  asOfTimestamp,
}) => {
  const [subTab, setSubTab] = useState<KnowledgeUniverseSubTab>(initialSubTab);
  const [activeLibraryFilter, setActiveLibraryFilter] = useState<KnowledgeLibraryId | 'ALL'>(
    'ALL'
  );
  const [libraryQuery, setLibraryQuery] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(initialArticleId);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    setSelectedArticleId(initialArticleId);
  }, [initialArticleId]);

  // Timeline filter & comparison states
  const [tlSearch, setTlSearch] = useState('');
  const [tlPeriod, setTlPeriod] = useState('ALL');
  const [tlCategory, setTlCategory] = useState('ALL');
  const [compareMode, setCompareMode] = useState(false);
  const [compareLeftPeriod, setCompareLeftPeriod] = useState(
    'Foundational Democratic Era (1951–1966)'
  );
  const [compareRightPeriod, setCompareRightPeriod] = useState(
    'Contemporary Electoral Era (2014–2026)'
  );

  // Knowledge Graph active node state
  const [graphCenterId, setGraphCenterId] = useState<string>('ART-CONSTITUTION-1950');

  // Gemini Grounded Knowledge Assistant state
  const [assistantQuery, setAssistantQuery] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [assistantResult, setAssistantResult] = useState<GeminiKnowledgeResponse | null>(null);

  const scopedLibraries = useMemo(() => {
    if (mode === 'PARLIAMENT_POLICY') {
      return KNOWLEDGE_LIBRARIES.filter((l) => l.parliamentaryHubGroup);
    }
    return KNOWLEDGE_LIBRARIES;
  }, [mode]);

  const scopedLibraryIds = useMemo(
    () => new Set(scopedLibraries.map((l) => l.id)),
    [scopedLibraries]
  );

  const completeness = useMemo(
    () =>
      computeResearchCompleteness({
        constituencies,
        jurisdictions,
      }),
    [constituencies, jurisdictions]
  );

  const searchResults = useMemo(
    () => searchKnowledgeUniverse(libraryQuery, activeLibraryFilter),
    [libraryQuery, activeLibraryFilter]
  );

  const visibleArticles = useMemo(() => {
    if (mode === 'PARLIAMENT_POLICY' && activeLibraryFilter === 'ALL') {
      return searchResults.articles.filter((a) => scopedLibraryIds.has(a.libraryId));
    }
    return searchResults.articles;
  }, [searchResults.articles, mode, activeLibraryFilter, scopedLibraryIds]);

  const selectedArticle = useMemo(
    () => KNOWLEDGE_ARTICLES.find((a) => a.id === selectedArticleId) || null,
    [selectedArticleId]
  );

  const filteredTimeline = useMemo(
    () =>
      filterPoliticalTimeline(INDIAN_POLITICAL_TIMELINE, {
        searchQuery: tlSearch,
        period: tlPeriod,
        category: tlCategory,
      }),
    [tlSearch, tlPeriod, tlCategory]
  );

  const uniquePeriods = useMemo(
    () => Array.from(new Set(INDIAN_POLITICAL_TIMELINE.map((e) => e.period))),
    []
  );
  const uniqueCategories = useMemo(
    () => Array.from(new Set(INDIAN_POLITICAL_TIMELINE.map((e) => e.category))),
    []
  );

  const graphSubgraph = useMemo(() => getConnectedGraphSubgraph(graphCenterId), [graphCenterId]);

  const handleOpenArticle = (articleId: string) => {
    const exists = KNOWLEDGE_ARTICLES.some((a) => a.id === articleId);
    if (exists) {
      setSelectedArticleId(articleId);
      setSubTab('LIBRARIES');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAskGeminiAssistant = async (overrideQuestion?: string) => {
    const q = (overrideQuestion ?? assistantQuery).trim();
    if (!q) return;
    if (overrideQuestion) setAssistantQuery(overrideQuestion);
    setAssistantLoading(true);
    setAssistantError(null);
    try {
      const resp = await fetch('/api/v1/knowledge-universe/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = (await resp.json()) as GeminiKnowledgeResponse & { error?: string };
      if (!resp.ok) {
        setAssistantError(data.error || `Request failed with HTTP ${resp.status}`);
        // Still show retrieved citations/entities if backend returned them
        if (data.citations || data.linkedEntities) {
          setAssistantResult(data);
        }
        return;
      }
      setAssistantResult(data);
    } catch (err: any) {
      setAssistantError(err?.message || 'Unable to reach EIOS Knowledge Assistant endpoint.');
    } finally {
      setAssistantLoading(false);
    }
  };

  // If user is currently reading a specific 14-section Standard Encyclopedia Article
  if (selectedArticle) {
    return (
      <StandardKnowledgeArticleView
        article={selectedArticle}
        onBackToDirectory={() => setSelectedArticleId(null)}
        onOpenArticleById={handleOpenArticle}
        onInspectInGraph={(id) => {
          setGraphCenterId(id);
          setSelectedArticleId(null);
          setSubTab('GRAPH');
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <EiosPageHeader
        kicker={
          mode === 'PARLIAMENT_POLICY'
            ? 'Constitutional, Parliamentary & Legal Research Centre'
            : 'Permanent Encyclopedia · 15 Connected Knowledge Libraries'
        }
        title={
          mode === 'PARLIAMENT_POLICY'
            ? 'Parliament, Constitution, Governments, Laws & Courts'
            : 'EIOS Indian Political Knowledge Universe'
        }
        subtitle={
          mode === 'PARLIAMENT_POLICY'
            ? 'Source-backed institutional profiles for the Constitution of India, Election Commission, Parliament & 18th Lok Sabha, Union Council of Ministers, electoral statutes, and Supreme Court Constitution Bench rulings.'
            : 'Explore all 15 interlinked political knowledge libraries, traverse dated provenance-backed Knowledge Graph relationships, search India’s 1946–2026 Political History Timeline, query the grounded Gemini Knowledge Assistant, and audit dynamically computed research completeness.'
        }
        metadataLine={`${scopedLibraries.length} Libraries Active · ${KNOWLEDGE_ARTICLES.length} 14-Section Encyclopedia Articles · ${INDIAN_POLITICAL_TIMELINE.length} Timeline Events (1946–2026) · ${KNOWLEDGE_GRAPH_EDGES.length} Provenance-Backed Graph Edges`}
      />

      {/* Sub-Workspace Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs w-fit">
        {(
          [
            {
              id: 'LIBRARIES',
              label:
                mode === 'PARLIAMENT_POLICY'
                  ? `Institutional Libraries (${scopedLibraries.length})`
                  : '15 Knowledge Libraries',
              icon: Layers,
            },
            { id: 'TIMELINE', label: 'Political History Timeline (1946–2026)', icon: Calendar },
            { id: 'GRAPH', label: 'Connected Knowledge Graph', icon: GitBranch },
            { id: 'GEMINI_ASSISTANT', label: 'Gemini Knowledge Assistant', icon: Sparkles },
            { id: 'COMPLETENESS', label: 'Research Completeness', icon: CheckCircle2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-semibold transition-colors ${
                subTab === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 15 CONNECTED KNOWLEDGE LIBRARIES & ARTICLES */}
      {subTab === 'LIBRARIES' && (
        <div className="space-y-8">
          {/* Library Filter Grid */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <EiosSectionHeader
                title={
                  mode === 'PARLIAMENT_POLICY'
                    ? 'Constitutional, Parliamentary, Executive & Judicial Libraries'
                    : 'All 15 Connected Political Knowledge Libraries'
                }
                description="Select a library to filter standardised 14-section articles, or search across every domain."
              />
              {activeLibraryFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setActiveLibraryFilter('ALL')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline self-start sm:self-center shrink-0"
                >
                  Show All Libraries
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {scopedLibraries.map((lib) => {
                const metric = completeness.byLibrary.find((m) => m.libraryId === lib.id);
                const isSelected = activeLibraryFilter === lib.id;
                return (
                  <button
                    key={lib.id}
                    type="button"
                    onClick={() =>
                      setActiveLibraryFilter(isSelected ? 'ALL' : lib.id)
                    }
                    className={`text-left rounded-xl p-4 border transition-colors space-y-2 ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-600 dark:border-blue-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <span>LIBRARY {String(lib.number).padStart(2, '0')}</span>
                      <span>
                        {lib.coverageStartYear}–{lib.coverageEndYear}
                      </span>
                    </div>
                    <div className="font-serif-editorial text-base font-semibold text-slate-900 dark:text-slate-50">
                      {lib.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {lib.description}
                    </p>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between font-mono text-[11px] text-slate-500">
                      <span>
                        {metric?.recordsAvailable.toLocaleString('en-IN') ?? 0} records
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {metric?.computedVerificationPct ?? 0}% verified
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Search & Standard 14-Section Articles List */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <EiosSectionHeader
                title="Standard 14-Section Encyclopedia Articles"
                description="Every article follows EIOS’s 14-section source-backed schema with explicit research-pending notices where archival records await ingestion."
              />
              <div className="relative w-full sm:w-80">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={libraryQuery}
                  onChange={(e) => setLibraryQuery(e.target.value)}
                  placeholder="Filter articles by topic, law, court, year..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {visibleArticles.length === 0 ? (
              <EiosStateNotice
                tone="neutral"
                title="No matching articles in this filter"
                body="Clear the search query or select 'Show All Libraries' to inspect all indexed 14-section encyclopedia records."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleArticles.map((art) => {
                  const lib = KNOWLEDGE_LIBRARIES.find((l) => l.id === art.libraryId);
                  return (
                    <article
                      key={art.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-blue-400 dark:hover:border-blue-700 transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="text-blue-700 dark:text-blue-400 font-semibold">
                            L{String(lib?.number ?? 0).padStart(2, '0')} · {lib?.shortTitle}
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400">
                            ● {art.verificationStatus}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(art.id)}
                          className="text-left font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 hover:text-blue-700 dark:hover:text-blue-400 leading-snug"
                        >
                          {art.title}
                        </button>
                        <div className="font-mono text-[11px] text-slate-500">
                          {art.timePeriod} · {art.geography}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                          {art.introduction}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="font-mono text-[11px] text-slate-500">
                          {art.sourcesAndCitations.length} primary citation(s) · Reviewed{' '}
                          {art.lastReviewedDate}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(art.id)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                        >
                          <span>Read 14-Section Article</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: SEARCHABLE INDIAN POLITICAL HISTORY TIMELINE (1946–2026) */}
      {subTab === 'TIMELINE' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
                  Indian Political History Timeline (1946–2026)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Search and filter by era, category, government, Prime Minister, President, party,
                  institution, or statute — or compare two historical eras side-by-side.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareMode((prev) => !prev)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors self-start ${
                  compareMode
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {compareMode ? 'Exit Side-by-Side Comparison' : 'Compare Two Periods Side-by-Side'}
              </button>
            </div>

            {!compareMode ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tlSearch}
                    onChange={(e) => setTlSearch(e.target.value)}
                    placeholder="Search year, PM, law, party, state..."
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                  />
                </div>
                <select
                  value={tlPeriod}
                  onChange={(e) => setTlPeriod(e.target.value)}
                  className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                >
                  <option value="ALL">All Historical Periods (1946–2026)</option>
                  {uniquePeriods.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={tlCategory}
                  onChange={(e) => setTlCategory(e.target.value)}
                  className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                >
                  <option value="ALL">All Event Categories</option>
                  {uniqueCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1">
                  <span className="font-mono uppercase text-[10px] text-slate-500">
                    Left Comparison Period
                  </span>
                  <select
                    value={compareLeftPeriod}
                    onChange={(e) => setCompareLeftPeriod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                  >
                    {uniquePeriods.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-mono uppercase text-[10px] text-slate-500">
                    Right Comparison Period
                  </span>
                  <select
                    value={compareRightPeriod}
                    onChange={(e) => setCompareRightPeriod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                  >
                    {uniquePeriods.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {!compareMode ? (
            <div className="space-y-3">
              {filteredTimeline.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-blue-700 dark:text-blue-400">
                        {ev.exactDate}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-300">{ev.category}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">{ev.period}</span>
                    </div>
                    <span className="text-emerald-700 dark:text-emerald-400">
                      ● {ev.verificationStatus}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {ev.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ev.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                    <div>
                      <strong>PM / Govt:</strong> {ev.primeMinister} ({ev.government})
                    </div>
                    <div>
                      <strong>Institution:</strong> {ev.institution}
                    </div>
                    <div>
                      <strong>Legislation:</strong> {ev.relatedLegislation}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {ev.linkedArticleIds.map((artId) => {
                        const art = KNOWLEDGE_ARTICLES.find((a) => a.id === artId);
                        if (!art) return null;
                        return (
                          <button
                            key={artId}
                            type="button"
                            onClick={() => handleOpenArticle(artId)}
                            className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                          >
                            <span>{art.title.slice(0, 40)}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        );
                      })}
                    </div>
                    <a
                      href={ev.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 font-mono text-[11px]"
                    >
                      <span>{ev.sourceLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[compareLeftPeriod, compareRightPeriod].map((periodTitle, colIdx) => {
                const colEvents = INDIAN_POLITICAL_TIMELINE.filter((e) => e.period === periodTitle);
                return (
                  <div
                    key={`${periodTitle}-${colIdx}`}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                  >
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
                      <div className="font-mono text-[11px] uppercase text-blue-700 dark:text-blue-400">
                        {colIdx === 0 ? 'Period A' : 'Period B'} · {colEvents.length} Documented
                        Events
                      </div>
                      <h3 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50">
                        {periodTitle}
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {colEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                        >
                          <div className="font-mono text-[11px] text-blue-700 dark:text-blue-400 font-semibold">
                            {ev.exactDate} · {ev.category}
                          </div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {ev.title}
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            {ev.summary}
                          </p>
                          <div className="font-mono text-[10px] text-slate-500">
                            PM: {ev.primeMinister} · Statute: {ev.relatedLegislation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INTERACTIVE CONNECTED KNOWLEDGE GRAPH EXPLORER */}
      {subTab === 'GRAPH' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
                  Provenance-Backed Political Knowledge Graph
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Every relationship is explicitly typed, dated, and verified from statutory or
                  archival records — never inferred from text co-occurrence. Click any connected
                  node to re-center the graph.
                </p>
              </div>
              <select
                value={graphCenterId}
                onChange={(e) => setGraphCenterId(e.target.value)}
                aria-label="Select central Knowledge Graph entity"
                className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
              >
                {KNOWLEDGE_ARTICLES.map((art) => (
                  <option key={art.id} value={art.id}>
                    {art.entityType}: {art.title.slice(0, 55)}
                  </option>
                ))}
              </select>
            </div>

            {/* Radial Interactive SVG Knowledge Graph */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/70 dark:bg-slate-950/60 overflow-x-auto p-3">
              <svg
                viewBox="0 0 880 390"
                className="w-full min-w-[680px] h-auto block"
                role="img"
                aria-label="Interactive Knowledge Graph visualization of connected Indian political entities"
              >
                {(() => {
                  const cx = 440;
                  const cy = 195;
                  const connectedEdges = [...graphSubgraph.outgoing, ...graphSubgraph.incoming];
                  const radiusX = 305;
                  const radiusY = 142;

                  return (
                    <>
                      {connectedEdges.map((edge, idx) => {
                        const angle =
                          (idx / Math.max(1, connectedEdges.length)) * Math.PI * 2 - Math.PI / 2;
                        const nx = cx + Math.cos(angle) * radiusX;
                        const ny = cy + Math.sin(angle) * radiusY;
                        const isOut = edge.sourceId === graphCenterId;
                        const neighborId = isOut ? edge.targetId : edge.sourceId;
                        const neighborLabel = isOut ? edge.targetLabel : edge.sourceLabel;
                        const neighborType = isOut ? edge.targetType : edge.sourceType;
                        const midX = (cx + nx) / 2;
                        const midY = (cy + ny) / 2;

                        return (
                          <g key={edge.id}>
                            <line
                              x1={cx}
                              y1={cy}
                              x2={nx}
                              y2={ny}
                              stroke={isOut ? '#1d4ed8' : '#0f766e'}
                              strokeWidth={1.6}
                              strokeOpacity={0.55}
                              strokeDasharray={isOut ? undefined : '4 3'}
                            />
                            <rect
                              x={midX - 58}
                              y={midY - 9}
                              width={116}
                              height={18}
                              rx={4}
                              fill="#ffffff"
                              stroke="#cbd5e1"
                              className="dark:fill-slate-900 dark:stroke-slate-700"
                            />
                            <text
                              x={midX}
                              y={midY + 3}
                              textAnchor="middle"
                              fontSize={8.5}
                              className="fill-slate-700 dark:fill-slate-300"
                              style={{ fontFamily: 'var(--font-mono)' }}
                            >
                              {edge.relation.replace(/_/g, ' ').slice(0, 18)}
                            </text>

                            <g
                              onClick={() => setGraphCenterId(neighborId)}
                              className="cursor-pointer"
                            >
                              <rect
                                x={nx - 88}
                                y={ny - 22}
                                width={176}
                                height={44}
                                rx={8}
                                fill="#ffffff"
                                stroke={isOut ? '#1d4ed8' : '#0f766e'}
                                strokeWidth={1.5}
                                className="dark:fill-slate-900"
                              />
                              <text
                                x={nx}
                                y={ny - 5}
                                textAnchor="middle"
                                fontSize={8.5}
                                fontWeight={600}
                                className="fill-blue-700 dark:fill-blue-400"
                                style={{ fontFamily: 'var(--font-mono)' }}
                              >
                                {neighborType} · {edge.validFrom.slice(0, 4)}
                              </text>
                              <text
                                x={nx}
                                y={ny + 10}
                                textAnchor="middle"
                                fontSize={10}
                                fontWeight={600}
                                className="fill-slate-900 dark:fill-slate-100"
                                style={{ fontFamily: 'var(--font-sans)' }}
                              >
                                {neighborLabel.length > 26
                                  ? `${neighborLabel.slice(0, 25)}…`
                                  : neighborLabel}
                              </text>
                            </g>
                          </g>
                        );
                      })}

                      {/* Center Entity Node */}
                      <g
                        onClick={() => handleOpenArticle(graphCenterId)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={cx - 104}
                          y={cy - 30}
                          width={208}
                          height={60}
                          rx={10}
                          fill="#0f172a"
                          stroke="#1d4ed8"
                          strokeWidth={2.5}
                        />
                        <text
                          x={cx}
                          y={cy - 8}
                          textAnchor="middle"
                          fontSize={9}
                          fill="#93c5fd"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {graphSubgraph.centerArticle?.entityType ?? 'ENTITY'} · CLICK TO READ
                        </text>
                        <text
                          x={cx}
                          y={cy + 10}
                          textAnchor="middle"
                          fontSize={11}
                          fontWeight={700}
                          fill="#ffffff"
                          style={{ fontFamily: 'var(--font-sans)' }}
                        >
                          {(graphSubgraph.centerArticle?.title || graphCenterId).slice(0, 28)}
                        </text>
                      </g>
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Dated Provenance Edges Register */}
            <div className="space-y-2">
              <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                Explicit Dated Relationships ({graphSubgraph.outgoing.length} Outgoing ·{' '}
                {graphSubgraph.incoming.length} Incoming)
              </div>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Source Entity</th>
                      <th className="py-2.5 px-3">Relationship</th>
                      <th className="py-2.5 px-3">Target Entity</th>
                      <th className="py-2.5 px-3">Valid Dates</th>
                      <th className="py-2.5 px-3">Provenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {[...graphSubgraph.outgoing, ...graphSubgraph.incoming].map((edge) => (
                      <tr key={edge.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                          <button
                            type="button"
                            onClick={() => handleOpenArticle(edge.sourceId)}
                            className="hover:text-blue-700 dark:hover:text-blue-400 text-left"
                          >
                            {edge.sourceLabel}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-blue-700 dark:text-blue-400">
                          {edge.relation}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                          <button
                            type="button"
                            onClick={() => handleOpenArticle(edge.targetId)}
                            className="hover:text-blue-700 dark:hover:text-blue-400 text-left"
                          >
                            {edge.targetLabel}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                          {edge.validFrom}
                          {edge.validTo ? ` → ${edge.validTo}` : '+'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                          {edge.provenanceNote}{' '}
                          <a
                            href={edge.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-700 dark:text-blue-400 underline ml-1"
                          >
                            Verify
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GEMINI GROUNDED KNOWLEDGE ASSISTANT (SECTION L) */}
      {subTab === 'GEMINI_ASSISTANT' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] uppercase text-blue-700 dark:text-blue-400 font-semibold">
                Section L · Grounded Cross-Library Synthesis (Server-Side Gemini API)
              </div>
              <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
                EIOS Knowledge Research Assistant
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Ask complex historical, constitutional, parliamentary, or electoral questions. Every
                response retrieves matching EIOS records first and returns structured chronology,
                comparisons, source citations, conflicting evidence, and explicit information gaps.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAskGeminiAssistant();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={assistantQuery}
                onChange={(e) => setAssistantQuery(e.target.value)}
                placeholder="Ask a historical, constitutional, parliamentary, or electoral question across all 15 libraries..."
                className="flex-1 px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700"
              />
              <button
                type="submit"
                disabled={assistantLoading || !assistantQuery.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{assistantLoading ? 'Synthesising...' : 'Synthesise Evidence'}</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[11px] text-slate-500">Research Prompts:</span>
              {EXAMPLE_KNOWLEDGE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void handleAskGeminiAssistant(q)}
                  className="text-left px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {assistantError && (
              <EiosStateNotice
                tone="warning"
                title="Gemini API Response Notice"
                body={assistantError}
              />
            )}
          </div>

          {assistantResult && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              {/* Mandatory Epistemic Guardrail Banner */}
              <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">AI Research Proposal Guardrail:</strong>{' '}
                  {assistantResult.epistemicWarning ||
                    'AI-generated synthesis is grounded in retrieved EIOS records and must never automatically become verified historical fact without human editorial review.'}
                </div>
              </div>

              {assistantResult.directAnswer && (
                <div className="space-y-1.5">
                  <div className="font-mono text-[11px] uppercase text-blue-700 dark:text-blue-400 font-semibold">
                    Direct Grounded Answer{' '}
                    {assistantResult.modelUsed ? `· ${assistantResult.modelUsed}` : ''}
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                    {assistantResult.directAnswer}
                  </p>
                </div>
              )}

              {assistantResult.chronologicalExplanation?.length > 0 && (
                <div className="space-y-2">
                  <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                    Chronological Explanation
                  </div>
                  <ul className="space-y-2 text-xs">
                    {assistantResult.chronologicalExplanation.map((step, i) => (
                      <li
                        key={i}
                        className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      >
                        <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                          {step.periodOrDate}:
                        </span>{' '}
                        <span className="text-slate-700 dark:text-slate-300">{step.detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {assistantResult.comparisonTable &&
                assistantResult.comparisonTable.headers?.length > 0 &&
                assistantResult.comparisonTable.rows?.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                      Structured Comparison
                    </div>
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            {assistantResult.comparisonTable.headers.map((h, i) => (
                              <th key={i} className="py-2 px-3">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {assistantResult.comparisonTable.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="py-2 px-3 text-slate-700 dark:text-slate-300"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="font-mono text-[10px] uppercase text-amber-700 dark:text-amber-400 font-semibold">
                    Conflicting Evidence / Caveats
                  </div>
                  {assistantResult.conflictingEvidence?.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                      {assistantResult.conflictingEvidence.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500">No conflicting primary records flagged.</p>
                  )}
                </div>

                <div className="space-y-1.5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                    Explicit Information Gaps
                  </div>
                  {assistantResult.informationGaps?.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                      {assistantResult.informationGaps.map((gap, i) => (
                        <li key={i}>{gap}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-500">No material archive gaps identified for this query.</p>
                  )}
                </div>
              </div>

              {/* Linked Articles & Citations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="space-y-2">
                  <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                    Linked EIOS Knowledge Articles ({assistantResult.linkedEntities?.length || 0})
                  </div>
                  <div className="space-y-1.5">
                    {(assistantResult.linkedEntities || []).map((ent) => (
                      <button
                        key={ent.id}
                        type="button"
                        onClick={() => handleOpenArticle(ent.id)}
                        className="w-full text-left px-3 py-2 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-400 flex items-center justify-between gap-2"
                      >
                        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {ent.title}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                    Preserved Source Citations ({assistantResult.citations?.length || 0})
                  </div>
                  <div className="space-y-1.5">
                    {(assistantResult.citations || []).map((cit, i) => (
                      <a
                        key={i}
                        href={cit.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block px-3 py-2 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-400"
                      >
                        <div className="font-semibold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1">
                          <span>{cit.title}</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          {cit.publisher} · {cit.verificationStatus}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DYNAMICALLY COMPUTED RESEARCH COMPLETENESS (SECTION M) */}
      {subTab === 'COMPLETENESS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Connected Libraries',
                value: String(completeness.totalLibraries),
                note: 'All 15 libraries live-audited',
              },
              {
                label: '14-Section Articles',
                value: String(completeness.totalKnowledgeArticles),
                note: `${completeness.overallArticleVerificationPct}% verified from primary sources`,
              },
              {
                label: 'Timeline & Graph Links',
                value: `${completeness.totalTimelineEvents} / ${completeness.totalKnowledgeGraphEdges}`,
                note: '1946–2026 events · explicit dated edges',
              },
              {
                label: 'National Seat Deep Verification',
                value: `${completeness.overallConstituencyVerificationPct}%`,
                note: `Computed from ${completeness.totalNationalConstituencies.toLocaleString('en-IN')} indexed seats`,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
              >
                <div className="font-mono text-[11px] uppercase text-slate-500">{kpi.label}</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                  {kpi.value}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{kpi.note}</div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Computed Research Completeness Across All 15 Libraries
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Zero manually entered percentages — every metric is computed directly from stored
                  and validated database records.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Knowledge Library</th>
                    <th className="py-3 px-4">Years Covered</th>
                    <th className="py-3 px-4 text-right">Records</th>
                    <th className="py-3 px-4 text-right">Verified</th>
                    <th className="py-3 px-4 text-right">Pending / Gaps</th>
                    <th className="py-3 px-4 text-right">Sources</th>
                    <th className="py-3 px-4 text-right">Computed %</th>
                    <th className="py-3 px-4 text-right">Last Reviewed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {completeness.byLibrary.map((row) => (
                    <tr
                      key={row.libraryId}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2.5 px-4 font-mono text-slate-500">
                        L{String(row.libraryNumber).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLibraryFilter(row.libraryId);
                            setSubTab('LIBRARIES');
                          }}
                          className="hover:text-blue-700 dark:hover:text-blue-400 text-left"
                        >
                          {row.libraryTitle}
                        </button>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">
                        {row.yearsCoveredLabel}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                        {row.recordsAvailable.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                        {(row.officiallyVerifiedCount + row.corroboratedCount).toLocaleString(
                          'en-IN'
                        )}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-amber-700 dark:text-amber-400">
                        {row.unverifiedOrPendingCount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums">
                        {row.sourcesCollected}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right font-semibold tabular-nums">
                        {row.computedVerificationPct}%
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right text-slate-500">
                        {row.lastResearchDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <EiosCitationStrip
        sourceLabel="Election Commission of India, Parliament of India (Digital Sansad), IndiaCode, Supreme Court e-SCR & Census of India"
        sourceUrl="https://sansad.in/ls"
        asOfDate={asOfTimestamp.slice(0, 10)}
        epistemicNote="All relationships require explicit provenance · Zero co-occurrence inference"
      />
    </div>
  );
};
