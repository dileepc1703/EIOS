import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Compass,
  FileText,
  GitBranch,
  Globe,
  Landmark,
  Layers,
  MapPin,
  Radio,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  INDIAN_POLITICAL_TIMELINE,
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_GRAPH_EDGES,
  KNOWLEDGE_LIBRARIES,
} from '../domain/knowledgeUniverseData';
import type { KnowledgeUniverseSubTab } from './KnowledgeUniverseHubView';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  PARTIES_AND_ALLIANCES_ENCYCLOPEDIA,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from '../domain/eiosEncyclopediaData';
import {
  DocumentArchiveRecord,
  ElectionCycleRecord,
  StateUtJurisdiction,
  WhatChangedSignal,
} from '../domain/eiosTypes';
import { NationalConstituencyRecord } from '../domain/nationalConstituencyRegistry';
import { computeNationwideCoverageAudit, ProcessedNewsPipelineRecord } from '../domain/eiosEngine';
import { runUniversalEiosSearch } from '../domain/universalSearch';
import {
  EiosCitationStrip,
  EiosSectionHeader,
  EiosStateNotice,
} from '../design-system/EiosPrimitives';
import { ElectionCountdownCard } from './ElectionCountdownCard';

import {
  detectWireSyndicationDuplicates,
  EditorialArticleRecord,
  INITIAL_EDITORIAL_ARTICLES,
  INITIAL_MEDIA_SOURCE_REGISTER,
  INITIAL_MULTI_SOURCE_COMPARISONS,
  isArticlePubliclyVisible,
  MediaPublisherRecord,
  MultiSourceStoryComparison,
} from '../domain/editorialNewsroomEngine';
import type { EditorialNewsroomSubTab } from './EiosEditorialNewsroomView';

export type PrimarySectionId =
  | 'home'
  | 'knowledge'
  | 'encyclopedia'
  | 'newsroom'
  | 'india'
  | 'states'
  | 'constituencies'
  | 'politicians'
  | 'parties'
  | 'parliament'
  | 'elections'
  | 'archive'
  | 'intelligence'
  | 'polls'
  | 'research'
  | 'forecasts'
  | 'methodology';

interface EiosHomeGatewayProps {
  jurisdictions: StateUtJurisdiction[];
  constituencies: NationalConstituencyRecord[];
  electionCycles: ElectionCycleRecord[];
  documents: DocumentArchiveRecord[];
  newsPipeline: ProcessedNewsPipelineRecord[];
  whatChanged: WhatChangedSignal[];
  editorialArticles?: EditorialArticleRecord[];
  storyComparisons?: MultiSourceStoryComparison[];
  mediaPublishers?: MediaPublisherRecord[];
  asOfTimestamp: string;
  onNavigateSection: (section: PrimarySectionId) => void;
  onOpenStateDiscovery: (stateCode: string) => void;
  onOpenConstituencyFromRegistry: (seat: NationalConstituencyRecord) => void;
  onOpenDeepConstituency: (deepId: string) => void;
  onOpenPolitician: (politicianId: string) => void;
  onOpenParties: () => void;
  onOpenKnowledgeArticle?: (articleId: string) => void;
  onOpenKnowledgeSubTab?: (tab: KnowledgeUniverseSubTab) => void;
  onOpenEditorialArticle?: (articleId: string) => void;
  onOpenEditorialTab?: (tab: EditorialNewsroomSubTab) => void;
}

const EXAMPLE_QUERIES = [
  'Machhlishahr',
  'मछलीशहर',
  'Kesavananda Bharati',
  'Constitution 1950',
  '106th Amendment',
  'Uttar Pradesh',
  'Narendra Modi',
];

export const EiosHomeGateway: React.FC<EiosHomeGatewayProps> = ({
  jurisdictions,
  constituencies,
  electionCycles,
  documents,
  newsPipeline,
  whatChanged,
  editorialArticles = INITIAL_EDITORIAL_ARTICLES,
  storyComparisons = INITIAL_MULTI_SOURCE_COMPARISONS,
  mediaPublishers = INITIAL_MEDIA_SOURCE_REGISTER,
  asOfTimestamp,
  onNavigateSection,
  onOpenStateDiscovery,
  onOpenConstituencyFromRegistry,
  onOpenDeepConstituency,
  onOpenPolitician,
  onOpenParties,
  onOpenKnowledgeArticle,
  onOpenKnowledgeSubTab,
  onOpenEditorialArticle,
  onOpenEditorialTab,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [stateFilterRegion, setStateFilterRegion] = useState<'ALL' | 'STATE' | 'UT'>('ALL');

  const publicEditorialArticles = useMemo(
    () => editorialArticles.filter(isArticlePubliclyVisible),
    [editorialArticles]
  );

  const coverageAudit = useMemo(
    () => computeNationwideCoverageAudit(constituencies),
    [constituencies]
  );

  const heroResults = useMemo(() => {
    if (!heroQuery.trim()) return null;
    return runUniversalEiosSearch(
      heroQuery,
      {
        jurisdictions,
        constituencies,
        electionCycles,
        documents,
        newsPipeline,
        editorialArticles: publicEditorialArticles,
        mediaPublishers,
      },
      8
    );
  }, [
    heroQuery,
    jurisdictions,
    constituencies,
    electionCycles,
    documents,
    newsPipeline,
    publicEditorialArticles,
    mediaPublishers,
  ]);

  const filteredJurisdictions = useMemo(() => {
    return jurisdictions.filter((j) => {
      if (stateFilterRegion === 'STATE') return j.type === 'STATE';
      if (stateFilterRegion === 'UT') return j.type !== 'STATE';
      return true;
    });
  }, [jurisdictions, stateFilterRegion]);

  const fullyVerifiedCount = coverageAudit.byCompletenessStatus.FULLY_VERIFIED;
  const verificationPct = (
    (fullyVerifiedCount / Math.max(1, coverageAudit.totalConstituenciesCount)) *
    100
  ).toFixed(1);

  return (
    <div className="space-y-12">
      {/* Editorial Hero & Universal Search Gateway (Architectural Parliament House Backdrop) */}
      <section className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        {/* Crisp Architectural Sansad Bhavan SVG Backdrop on Right */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-y-0 right-0 w-[56%] pointer-events-none select-none overflow-hidden"
        >
          <svg
            viewBox="0 0 720 420"
            preserveAspectRatio="xMaxYMid slice"
            className="w-full h-full opacity-90 dark:opacity-35"
          >
            <defs>
              <linearGradient id="sansadSky" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="55%" stopColor="#eff6ff" />
                <stop offset="100%" stopColor="#dbeafe" />
              </linearGradient>
              <linearGradient id="sandstoneWarm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f3e8d2" />
                <stop offset="100%" stopColor="#d6bfa0" />
              </linearGradient>
              <linearGradient id="sandstoneDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c7a982" />
                <stop offset="100%" stopColor="#9c7e5a" />
              </linearGradient>
            </defs>
            <rect width="720" height="420" fill="url(#sansadSky)" />
            {/* Subtle cartographic meridian arcs */}
            <circle cx="520" cy="230" r="220" fill="none" stroke="#cbd5e1" strokeWidth="0.7" strokeDasharray="3 5" opacity="0.6" />
            <circle cx="520" cy="230" r="160" fill="none" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.5" />
            {/* Central Sansad Bhavan Dome */}
            <path d="M 445 190 Q 520 112 595 190 Z" fill="url(#sandstoneWarm)" stroke="#b0906a" strokeWidth="1.2" />
            <rect x="514" y="132" width="12" height="18" rx="2" fill="#c7a982" stroke="#9c7e5a" strokeWidth="1" />
            <line x1="520" y1="108" x2="520" y2="132" stroke="#9c7e5a" strokeWidth="1.8" />
            {/* Upper Drum & Cornice */}
            <rect x="330" y="190" width="380" height="24" fill="url(#sandstoneWarm)" stroke="#b0906a" strokeWidth="1" />
            <rect x="295" y="214" width="425" height="14" fill="url(#sandstoneDeep)" />
            {/* Classical Sandstone Colonnade */}
            <rect x="300" y="228" width="420" height="118" fill="#e7d7be" />
            {Array.from({ length: 14 }).map((_, idx) => {
              const x = 314 + idx * 29;
              return (
                <g key={idx}>
                  <rect x={x} y="232" width="11" height="112" fill="url(#sandstoneWarm)" stroke="#b0906a" strokeWidth="0.8" />
                  <rect x={x - 2} y="228" width="15" height="6" fill="#c7a982" />
                  <rect x={x - 2} y="340" width="15" height="6" fill="#c7a982" />
                  <rect x={x + 14} y="242" width="12" height="92" rx="6" fill="#94a3b8" opacity="0.28" />
                </g>
              );
            })}
            {/* Plinth & Ceremonial Forecourt Steps */}
            <rect x="275" y="346" width="445" height="18" fill="url(#sandstoneDeep)" />
            <rect x="255" y="364" width="465" height="14" fill="#b0906a" opacity="0.7" />
            <rect x="220" y="378" width="500" height="42" fill="#e2e8f0" opacity="0.55" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/92 to-white/10 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-900/35" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white dark:from-slate-900 to-transparent" />
        </div>

        <div className="relative z-10 p-6 sm:p-10">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-xs text-blue-700 dark:text-blue-400 uppercase tracking-wider font-semibold">
              Election Intelligence Operating System · Indian Political Knowledge Universe
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold text-slate-900 dark:text-slate-50 leading-[1.14]">
              Understand politics. Preserve history. Discover evidence. Anticipate change.
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
              India&apos;s permanent political encyclopedia, connected knowledge graph, and electoral
              intelligence archive spanning 15 Knowledge Libraries, 28 States, 8 Union Territories,
              543 Lok Sabha seats, and 4,123 Assembly constituencies.
            </p>

            {/* Hero Universal Search */}
            <div className="pt-2 relative max-w-2xl">
              <label htmlFor="eios-home-search" className="sr-only">
                Search states, constituencies, politicians, parties, laws, court judgments, or history
              </label>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  id="eios-home-search"
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search any politician, constituency (English or हिंदी), party, law, judgment, or era..."
                  className="w-full pl-11 pr-10 py-3.5 text-sm bg-white/95 dark:bg-slate-950/95 text-slate-900 dark:text-slate-100 placeholder-slate-400 border border-slate-300 dark:border-slate-700 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-700"
                />
              {heroQuery && (
                <button
                  type="button"
                  onClick={() => setHeroQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Example Links */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>Try:</span>
              {EXAMPLE_QUERIES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setHeroQuery(example)}
                  className="text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-4 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>

            {/* Instant Categorized Search Results Panel */}
            {heroResults && (
              <div className="mt-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-4 space-y-4 max-h-[420px] overflow-y-auto">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800 text-xs">
                  <span className="font-mono text-slate-600 dark:text-slate-400">
                    {heroResults.totalCount.toLocaleString('en-IN')} matching records · Tokens:{' '}
                    {heroResults.expandedTokens.slice(0, 5).join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHeroQuery('')}
                    className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
                  >
                    Dismiss
                  </button>
                </div>

                {heroResults.totalCount === 0 ? (
                  <p className="text-sm text-slate-500 py-3 text-center">
                    No records matched "{heroResults.query}". Try a state name, constituency code,
                    politician name, or Devanagari alias.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {heroResults.states.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                          States &amp; UTs ({heroResults.states.length})
                        </div>
                        {heroResults.states.map((st) => (
                          <button
                            key={st.officialCode}
                            type="button"
                            onClick={() => onOpenStateDiscovery(st.officialCode)}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-slate-100">
                                {st.name}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500">
                                {st.officialCode} · {st.lokSabhaSeats} LS · {st.assemblySeats} AC
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {heroResults.constituencies.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                          Constituencies ({heroResults.totalConstituencyMatches})
                        </div>
                        {heroResults.constituencies.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              if (c.deepEncyclopediaId) {
                                onOpenDeepConstituency(c.deepEncyclopediaId);
                              } else {
                                const found = constituencies.find((seat) => seat.id === c.id);
                                if (found) onOpenConstituencyFromRegistry(found);
                              }
                            }}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {c.name}{' '}
                                <span className="font-normal text-slate-500">
                                  ({c.constituencyType === 'LOK_SABHA' ? 'Lok Sabha' : 'Assembly'})
                                </span>
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 truncate">
                                {c.stateName} · {c.currentRepresentativeName}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {heroResults.politicians.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                          Politicians ({heroResults.politicians.length})
                        </div>
                        {heroResults.politicians.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onOpenPolitician(p.id)}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {p.fullName}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 truncate">
                                {p.currentPartyCode} · {p.currentDesignation}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {heroResults.parties.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
                          Political Parties ({heroResults.parties.length})
                        </div>
                        {heroResults.parties.map((pt) => (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={onOpenParties}
                            className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {pt.officialName} ({pt.code})
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 truncate">
                                {pt.status}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                    {heroResults.knowledgeArticles.length > 0 && (
                      <div className="space-y-1.5 md:col-span-2">
                        <div className="font-mono text-[11px] uppercase text-blue-700 dark:text-blue-400 font-semibold">
                          Knowledge Universe Articles ({heroResults.knowledgeArticles.length})
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                          {heroResults.knowledgeArticles.map((art) => (
                            <button
                              key={art.id}
                              type="button"
                              onClick={() => {
                                if (onOpenKnowledgeArticle) {
                                  onOpenKnowledgeArticle(art.id);
                                } else {
                                  onNavigateSection('knowledge');
                                }
                              }}
                              className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {art.title}
                                </div>
                                <div className="font-mono text-[11px] text-slate-500 truncate">
                                  {art.libraryTitle} · {art.timePeriod}
                                </div>
                              </div>
                              <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          </div>

          {/* Iconic 8-Module Quick Gateway Strip (Aligned with Institutional Blueprint) */}
          <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {[
              {
                label: 'Explore India',
                sub: 'Hemicycle & Map',
                icon: Globe,
                onClick: () => onNavigateSection('india'),
              },
              {
                label: '15 Libraries',
                sub: 'Encyclopedia',
                icon: Layers,
                onClick: () =>
                  onOpenKnowledgeSubTab
                    ? onOpenKnowledgeSubTab('LIBRARIES')
                    : onNavigateSection('knowledge'),
              },
              {
                label: 'Politicians',
                sub: 'Public Records',
                icon: Users,
                onClick: () => onNavigateSection('politicians'),
              },
              {
                label: 'Parties',
                sub: 'Symbols & Blocs',
                icon: Landmark,
                onClick: () => onNavigateSection('parties'),
              },
              {
                label: 'Constituencies',
                sub: '4,666 Seats',
                icon: MapPin,
                onClick: () => onNavigateSection('constituencies'),
              },
              {
                label: 'Parliament',
                sub: 'Laws & Courts',
                icon: Scale,
                onClick: () => onNavigateSection('parliament'),
              },
              {
                label: 'Timeline',
                sub: '1946–2026',
                icon: Calendar,
                onClick: () =>
                  onOpenKnowledgeSubTab
                    ? onOpenKnowledgeSubTab('TIMELINE')
                    : onNavigateSection('elections'),
              },
              {
                label: 'Live Intel',
                sub: 'Press & Ground',
                icon: Radio,
                onClick: () => onNavigateSection('intelligence'),
              },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.label}
                  type="button"
                  onClick={tile.onClick}
                  className="bg-white/95 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-lg px-3 py-3 text-center flex flex-col items-center gap-1 transition-colors group"
                >
                  <Icon className="w-4 h-4 text-blue-700 dark:text-blue-400 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                    {tile.label}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                    {tile.sub}
                  </span>
                </button>
              );
            })}
          </div>

        {/* Honest, Database-Derived National Scope Bar */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Jurisdictions Indexed
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {jurisdictions.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              28 States · 8 Union Territories
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Lok Sabha Constituencies
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {coverageAudit.totalLokSabhaConstituencies}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              100% ECI seat directory indexed
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Assembly Constituencies
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {coverageAudit.totalAssemblyConstituencies.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              28 States · 3 Legislative UTs
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
              Fully Verified Deep Dossiers
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {fullyVerifiedCount}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                ({verificationPct}%)
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Remaining seats transparently tracked in backlog
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* 15 Connected Knowledge Libraries & Historical Timeline Gateway */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-semibold">
              Indian Political Knowledge Universe · {KNOWLEDGE_LIBRARIES.length} Interlinked Libraries
            </div>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50">
              Permanent Encyclopedia, Connected Knowledge Graph &amp; 1946–2026 Political Timeline
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Explore {KNOWLEDGE_ARTICLES.length} standardized 14-section encyclopedia articles,{' '}
              {KNOWLEDGE_GRAPH_EDGES.length} dated provenance-backed graph relationships, and{' '}
              {INDIAN_POLITICAL_TIMELINE.length} constitutional and electoral milestones.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenKnowledgeSubTab
                  ? onOpenKnowledgeSubTab('LIBRARIES')
                  : onNavigateSection('knowledge')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Open 15 Libraries</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenKnowledgeSubTab
                  ? onOpenKnowledgeSubTab('GRAPH')
                  : onNavigateSection('knowledge')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <GitBranch className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>Knowledge Graph</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenKnowledgeSubTab
                  ? onOpenKnowledgeSubTab('GEMINI_ASSISTANT')
                  : onNavigateSection('knowledge')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 rounded-md hover:bg-blue-100/70 dark:hover:bg-blue-900/50 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Knowledge Assistant</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5">
          {KNOWLEDGE_LIBRARIES.map((lib) => {
            const count = KNOWLEDGE_ARTICLES.filter((a) => a.libraryId === lib.id).length;
            return (
              <button
                key={lib.id}
                type="button"
                onClick={() => {
                  const first = KNOWLEDGE_ARTICLES.find((a) => a.libraryId === lib.id);
                  if (first && onOpenKnowledgeArticle) {
                    onOpenKnowledgeArticle(first.id);
                  } else {
                    onNavigateSection('knowledge');
                  }
                }}
                className="text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-slate-50/70 dark:bg-slate-950/50 transition-colors group"
              >
                <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-slate-500">
                  <span>LIB {String(lib.number).padStart(2, '0')}</span>
                  <span className="text-blue-700 dark:text-blue-400">
                    {count} {count === 1 ? 'article' : 'articles'}
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 line-clamp-1">
                  {lib.shortTitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Countdown to Next Major Election Cycle */}
      <ElectionCountdownCard
        electionCycles={electionCycles}
        onOpenElectionsTimeline={() => onNavigateSection('elections')}
        onOpenStateDiscovery={onOpenStateDiscovery}
      />

      {/* Primary Exploration Gateways */}
      <section className="space-y-5">
        <EiosSectionHeader
          title="Explore India's Electoral Landscape"
          description="Navigate from national cartography and statutory archives down to state directories, constituencies, politicians, and live intelligence."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              title: 'Interactive Electoral Atlas of India',
              description:
                'Click any of the 36 States & Union Territories on the D3.js SVG map to drill down into Lok Sabha, Assembly, and polling-station geographies.',
              meta: '36 States & UTs · 4,666 Seat Polygons',
              icon: Globe,
              actionLabel: 'Open India Overview & Map',
              onClick: () => onNavigateSection('india'),
            },
            {
              title: 'Constituency Encyclopedia & Registry',
              description:
                'Browse all 543 Lok Sabha and 4,123 Assembly constituencies with honest verification scoring, historical margins, and booth crosswalks.',
              meta: `${DEEP_CONSTITUENCY_ENCYCLOPEDIA.length} Deep Benchmark Profiles · 4,666 Indexed`,
              icon: MapPin,
              actionLabel: 'Browse Constituencies',
              onClick: () => onNavigateSection('constituencies'),
            },
            {
              title: 'Politicians & Public Record Archive',
              description:
                'Structured biographical records, party trajectories, Form 26 affidavit disclosures, and constituency representation timelines.',
              meta: `${POLITICAL_PERSONALITIES_ARCHIVE.length} Verified Dossiers Indexed`,
              icon: Users,
              actionLabel: 'Explore Politicians',
              onClick: () => onNavigateSection('politicians'),
            },
            {
              title: 'Political Parties & Alliances',
              description:
                'Recognised National and State parties, historical vote-share trajectories, and election-cycle coalition mappings.',
              meta: `${PARTIES_AND_ALLIANCES_ENCYCLOPEDIA.length} Parties & Alliances Indexed`,
              icon: Landmark,
              actionLabel: 'View Parties & Alliances',
              onClick: () => onNavigateSection('parties'),
            },
            {
              title: 'Elections & Historical Archive',
              description:
                'General elections, state assembly cycles, statutory Form 20/26 documents, and immutable OCR correction logs.',
              meta: `${electionCycles.length} Active Cycles · ${documents.length} Statutory Docs`,
              icon: Calendar,
              actionLabel: 'Explore Election Cycles',
              onClick: () => onNavigateSection('elections'),
            },
            {
              title: 'Live Intelligence & Social vs. Ground',
              description:
                'Always-on press monitoring reconciled against statutory records, strictly separating online discourse from ground reality.',
              meta: `${newsPipeline.length} Indexed Reports · Non-Partisan Audit`,
              icon: Radio,
              actionLabel: 'Open Live Intelligence',
              onClick: () => onNavigateSection('intelligence'),
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-800 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {card.meta}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={card.onClick}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline self-start"
                >
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete 36 States & Union Territories Directory */}
      <section className="space-y-5">
        <EiosSectionHeader
          title="States & Union Territories Directory"
          description="Select any Indian State or Union Territory to inspect its Lok Sabha and Assembly constituencies, official CEO/SEC portals, and data verification coverage."
          action={
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
              {(
                [
                  { id: 'ALL', label: 'All (36)' },
                  { id: 'STATE', label: 'States (28)' },
                  { id: 'UT', label: 'UTs (8)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStateFilterRegion(tab.id)}
                  className={`px-2.5 py-1 rounded font-medium transition-colors ${
                    stateFilterRegion === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredJurisdictions.map((j) => (
            <button
              key={j.officialCode}
              type="button"
              onClick={() => onOpenStateDiscovery(j.officialCode)}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-700 rounded-lg px-4 py-3 transition-colors group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 truncate">
                  {j.name}
                </span>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">
                  {j.officialCode}
                </span>
              </div>
              <div className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>
                  {j.lokSabhaSeats} LS · {j.assemblySeats} AC
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  {j.coverageScore}% cov
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Editorial Band: Verified Reference Profiles + Latest Verified Developments */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verified Benchmark Constituencies & Politicians */}
        <div className="lg:col-span-7 space-y-5">
          <EiosSectionHeader
            title="Verified Deep Reference Dossiers"
            description="Benchmark Lok Sabha constituencies with multi-cycle ECI records, assembly crosswalks, and Form 20 provenance."
            action={
              <button
                type="button"
                onClick={() => onNavigateSection('constituencies')}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <span>All 4,666 seats</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            {DEEP_CONSTITUENCY_ENCYCLOPEDIA.map((c) => (
              <div
                key={c.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <span>{c.officialCode}</span>
                    <span>·</span>
                    <span>{c.stateName}</span>
                    <span>·</span>
                    <span>{c.reservationStatus}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDeepConstituency(c.id)}
                    className="text-left font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    {c.name}{' '}
                    <span className="font-sans text-sm font-normal text-slate-500">
                      ({c.hindiName})
                    </span>
                  </button>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Current MP: <strong className="font-semibold">{c.currentMpName}</strong> (
                    {c.currentMpParty}) · 2024 Turnout:{' '}
                    <span className="font-mono tabular-nums">{c.keyStats2024.turnoutPct}%</span> ·
                    Margin:{' '}
                    <span className="font-mono tabular-nums">
                      {c.keyStats2024.victoryMarginVotes.toLocaleString('en-IN')}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDeepConstituency(c.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md shrink-0 self-start sm:self-center"
                >
                  <span>Read Dossier</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Verified Developments */}
        <div className="lg:col-span-5 space-y-5">
          <EiosSectionHeader
            title="Latest Tracked Developments"
            description="Recent statutory changes and verified press signals across constituencies."
            action={
              <button
                type="button"
                onClick={() => onNavigateSection('intelligence')}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Full feed</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            {newsPipeline.slice(0, 4).map((item) => (
              <div key={item.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="truncate">{item.publisher}</span>
                  <span className="shrink-0 tabular-nums">{item.publishedAt.slice(0, 10)}</span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {item.headline}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {item.summary}
                </p>
              </div>
            ))}
            {whatChanged.slice(0, 2).map((sig) => (
              <div key={sig.id} className="p-4 space-y-1 bg-slate-50/60 dark:bg-slate-950/40">
                <div className="font-mono text-[11px] text-blue-700 dark:text-blue-400">
                  STATUTORY DELTA · {sig.jurisdiction}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {sig.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {sig.newValueSummary}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* EIOS INDEPENDENT NEWSROOM & GLOBAL MEDIA INTELLIGENCE — SECTIONS A-J  */}
      {/* ===================================================================== */}
      <section
        className="space-y-6"
        aria-label="EIOS Independent Newsroom and Global Media Intelligence"
        data-testid="home-editorial-sections-a-j"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="px-2 py-0.5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold">
                EIOS ORIGINAL JOURNALISM
              </span>
              <span>·</span>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200 border border-amber-300/70 dark:border-amber-800 font-semibold">
                EXTERNAL MEDIA INTELLIGENCE
              </span>
            </div>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              EIOS Independent Newsroom &amp; Global Media Desk
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Original verified reporting, investigations, and fact-checks produced by EIOS
              journalists are visually separated from multi-source Indian &amp; international
              publisher comparisons. Unapproved drafts never appear publicly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenEditorialTab
                  ? onOpenEditorialTab('PUBLISHED_DESK')
                  : onNavigateSection('newsroom')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <span>Open EIOS Newsroom</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenEditorialTab
                  ? onOpenEditorialTab('STORY_COMPARISON')
                  : onNavigateSection('newsroom')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 rounded-md hover:bg-amber-100/70 dark:hover:bg-amber-950/60 transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare Media Sources ({storyComparisons.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('encyclopedia')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 rounded-md hover:bg-blue-100/70 dark:hover:bg-blue-950/60 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>11-Agent Encyclopedia</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenEditorialTab
                  ? onOpenEditorialTab('PUBLISHER_REGISTER')
                  : onNavigateSection('newsroom')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{mediaPublishers.length} Media Register</span>
            </button>
          </div>
        </div>

        {/* ROW 1: A. EIOS Editorial Picks + E. Across the Media (Side-by-side Original vs External Contrast) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* A. EIOS Editorial Picks */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border-2 border-slate-900/15 dark:border-slate-700 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
                  A · EIOS ORIGINAL
                </span>
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
                  EIOS Editorial Picks
                </h3>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                Fact-verified &amp; editor-approved
              </span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {publicEditorialArticles
                .filter((a) => a.isEditorialPick)
                .slice(0, 3)
                .map((art) => (
                  <div key={art.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        {art.contentKind.replace(/_/g, ' ')}
                      </span>
                      <span>·</span>
                      <span>By {art.authorName}</span>
                      <span>·</span>
                      <span>{(art.publishedAt || art.updatedAt).slice(0, 10)}</span>
                      {art.corrections.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px]">
                          {art.corrections.length} Correction Logged
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEditorialArticle
                          ? onOpenEditorialArticle(art.id)
                          : onNavigateSection('newsroom')
                      }
                      className="text-left font-serif-editorial text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 hover:text-blue-700 dark:hover:text-blue-400 transition-colors leading-snug"
                    >
                      {art.headline}
                    </button>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {art.subtitle}
                    </p>
                  </div>
                ))}
            </div>
          </div>

          {/* E. Across the Media (External Publishers Comparison) */}
          <div className="lg:col-span-5 bg-amber-50/40 dark:bg-amber-950/15 border border-amber-300/70 dark:border-amber-900/70 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 dark:border-amber-900/60 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-950 dark:bg-amber-900 dark:text-amber-100">
                  E · EXTERNAL MEDIA
                </span>
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
                  Across the Media
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenEditorialTab
                    ? onOpenEditorialTab('STORY_COMPARISON')
                    : onNavigateSection('newsroom')
                }
                className="text-xs font-semibold text-amber-900 dark:text-amber-300 hover:underline"
              >
                Full matrix →
              </button>
            </div>
            <div className="space-y-3">
              {storyComparisons.slice(0, 3).map((story) => {
                const dupAudit = detectWireSyndicationDuplicates(story.reports);
                return (
                  <div
                    key={story.id}
                    className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/50 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-500">
                      <span>{story.storyCategory}</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {dupAudit.independentReportCount} independent ·{' '}
                        {dupAudit.syndicatedDuplicateCount} wire dup
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEditorialTab
                          ? onOpenEditorialTab('STORY_COMPARISON')
                          : onNavigateSection('newsroom')
                      }
                      className="text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-amber-800 dark:hover:text-amber-300 leading-snug"
                    >
                      {story.storyTitle}
                    </button>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      Compared:{' '}
                      {story.reports
                        .map((r) => `${r.publisherName} (${r.language})`)
                        .slice(0, 3)
                        .join(' · ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ROW 2: B, C, D, F, G, H, I, J — Complete 8-Desk Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(
            [
              {
                code: 'B',
                title: 'India Political Newsroom',
                desk: 'INDIA_POLITICAL_NEWSROOM' as const,
                originBadge: 'EIOS ORIGINAL',
                tone: 'original' as const,
              },
              {
                code: 'C',
                title: 'Global Political Desk',
                desk: 'GLOBAL_POLITICAL_DESK' as const,
                originBadge: 'EIOS ORIGINAL · GLOBAL',
                tone: 'original' as const,
              },
              {
                code: 'D',
                title: 'Election Watch',
                desk: 'ELECTION_WATCH' as const,
                originBadge: 'EIOS ORIGINAL · ECI',
                tone: 'original' as const,
              },
              {
                code: 'F',
                title: 'EIOS Investigations',
                desk: 'EIOS_INVESTIGATIONS' as const,
                originBadge: 'EIOS INVESTIGATION',
                tone: 'original' as const,
              },
              {
                code: 'G',
                title: 'Fact Check & Verification',
                desk: 'FACT_CHECK_VERIFICATION' as const,
                originBadge: 'EIOS FACT-CHECK',
                tone: 'factcheck' as const,
              },
              {
                code: 'H',
                title: "Editor's Briefing",
                desk: 'EDITORS_BRIEFING' as const,
                originBadge: 'EIOS BRIEFING',
                tone: 'original' as const,
              },
              {
                code: 'I',
                title: 'Regional Spotlight',
                desk: 'REGIONAL_SPOTLIGHT' as const,
                originBadge: 'EIOS REGIONAL DESK',
                tone: 'regional' as const,
              },
              {
                code: 'J',
                title: 'Latest EIOS Research',
                desk: 'LATEST_EIOS_RESEARCH' as const,
                originBadge: 'EIOS DATA RESEARCH',
                tone: 'original' as const,
              },
            ] as const
          ).map((block) => {
            const matched =
              publicEditorialArticles.find((a) => a.deskSection === block.desk) ||
              publicEditorialArticles[0];
            const regionalCount =
              block.code === 'I'
                ? mediaPublishers.filter((p) => p.category === 'REGIONAL_NEWSPAPER').length
                : 0;
            return (
              <div
                key={block.code}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        block.tone === 'factcheck'
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : block.tone === 'regional'
                          ? 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {block.code} · {block.originBadge}
                    </span>
                  </div>
                  <div className="font-serif-editorial text-sm font-bold text-slate-900 dark:text-slate-50">
                    {block.title}
                  </div>
                  {matched && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenEditorialArticle
                            ? onOpenEditorialArticle(matched.id)
                            : onNavigateSection('newsroom')
                        }
                        className="text-left text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 leading-snug line-clamp-3"
                      >
                        {matched.headline}
                      </button>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {block.code === 'I'
                          ? `${matched.stateNames.join(', ') || 'Multi-State'} · Plus ${regionalCount} regional-language outlets tracked in Media Register.`
                          : matched.subtitle}
                      </p>
                    </>
                  )}
                </div>
                {matched && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
                    <span className="truncate">{matched.authorName}</span>
                    <span className="shrink-0">
                      {(matched.publishedAt || matched.updatedAt).slice(0, 10)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Editorial Transparency & Methodology Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Evidence Standards &amp; Coverage Honesty</span>
            </div>
            <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
              Strict separation between statutory records, independent analysis, and online discourse
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              EIOS never fabricates missing constituency data. Where Form 20/21E statutory records
              or candidate affidavits await ingestion, seats are explicitly flagged as pending
              verification rather than filled with estimates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateSection('methodology')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Sources &amp; Methodology</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('research')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Missing Data Audit</span>
            </button>
          </div>
        </div>

        <EiosStateNotice
          tone="neutral"
          title="Coverage Transparency"
          body={`All ${coverageAudit.totalLokSabhaConstituencies} Lok Sabha and ${coverageAudit.totalAssemblyConstituencies.toLocaleString('en-IN')} State Assembly constituencies are indexed in the permanent national registry. ${fullyVerifiedCount} benchmark constituencies currently carry full 3-module statutory verification; remaining seats are tracked transparently inside Research & Analysis → Missing Information Dashboard.`}
        />

        <EiosCitationStrip
          sourceLabel="Election Commission of India (ECI), State CEOs, Delimitation Commission & Verified Public Archives"
          sourceUrl="https://results.eci.gov.in/"
          asOfDate={asOfTimestamp.slice(0, 10)}
          epistemicNote="Non-partisan research platform · Zero voter-level profiling"
        />
      </section>
    </div>
  );
};
