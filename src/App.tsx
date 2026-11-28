import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Download,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  CONSTITUENCY_DOSSIERS,
  DOCUMENT_ARCHIVE_RECORDS,
  ELECTION_CYCLES,
  INITIAL_AUDIT_EVENTS,
  NATIONAL_JURISDICTIONS,
  OFFICIAL_SOURCE_REGISTRY,
  SOCIAL_VS_GROUND_TRACE_ITEMS,
  WHAT_CHANGED_SIGNALS,
} from './domain/eiosSeedData';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  DISTRICT_ENCYCLOPEDIA_RECORDS,
  INITIAL_NEWS_PIPELINE_RECORDS,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from './domain/eiosEncyclopediaData';
import { KNOWLEDGE_ARTICLES } from './domain/knowledgeUniverseData';
import {
  loadRecentlyViewedFromStorage,
  NavigationSectionLink,
  RecentlyViewedItem,
  recordRecentlyViewedItem,
  removeRecentlyViewedItem,
  saveRecentlyViewedToStorage,
} from './domain/recentlyViewedHistory';
import {
  loadRecentSearchQueriesFromStorage,
  recordRecentSearchQuery,
  removeRecentSearchQuery,
  saveRecentSearchQueriesToStorage,
} from './domain/recentSearchQueries';
import {
  AuditLogEvent,
  ConstituencyDossier,
  DocumentArchiveRecord,
  ElectionCycleRecord,
  ProvenanceMetadata,
  RbacRole,
  ScenarioSimulationInput,
  SocialVsGroundTraceItem,
  SourceRegistryEntry,
  StateUtJurisdiction,
  WhatChangedSignal,
} from './domain/eiosTypes';
import {
  enrichConstituencyModuleValidation,
  getPollingIntervalMs,
  INITIAL_MISSING_INFO_TASKS,
  MissingInfoEnrichmentTask,
  PollingIntervalOption,
  ProcessedNewsPipelineRecord,
} from './domain/eiosEngine';
import {
  getNationalConstituencyMasterDatabase,
  NationalConstituencyRecord,
} from './domain/nationalConstituencyRegistry';
import { runUniversalEiosSearch } from './domain/universalSearch';
import {
  BreadcrumbItem,
  EiosBreadcrumbs,
} from './design-system/EiosPrimitives';
import { EiosHomeGateway, PrimarySectionId } from './components/EiosHomeGateway';
import { ProvenanceDrawerModal } from './components/ProvenanceDrawerModal';
import type { CoreSixModuleTab } from './components/NationwideEiosPlatformView';
import type { KnowledgeUniverseSubTab } from './components/KnowledgeUniverseHubView';
import type { EditorialNewsroomSubTab } from './components/EiosEditorialNewsroomView';
import type { EncyclopediaStudioSubTab } from './components/PoliticalEncyclopediaStudioView';
import {
  EditorialArticleRecord,
  EditorialAuditLogEntry,
  INITIAL_EDITORIAL_ARTICLES,
  INITIAL_EDITORIAL_AUDIT_LOG,
  INITIAL_MEDIA_SOURCE_REGISTER,
  INITIAL_MULTI_SOURCE_COMPARISONS,
  MediaPublisherRecord,
  MultiSourceStoryComparison,
} from './domain/editorialNewsroomEngine';
import {
  INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
  INITIAL_WIKI_POLITICIAN_PAGES,
  MultiAgentPipelineRunRecord,
  WikiCivicOrSeatPage,
  WikiPoliticianPage,
} from './domain/multiAgentEncyclopediaEngine';
import { MobileNavigationDrawer } from './components/MobileNavigationDrawer';
import { EiosErrorBoundary } from './components/EiosErrorBoundary';
import { buildEiosUrlSearch, parseEiosUrlSearch } from './domain/urlRouter';

// Route-level code splitting: heavy secondary views load on demand instead of bloating initial bundle
const IndiaAndStatesDiscoveryView = lazy(() =>
  import('./components/IndiaAndStatesDiscoveryView').then((m) => ({
    default: m.IndiaAndStatesDiscoveryView,
  }))
);
const ElectionsArchiveView = lazy(() =>
  import('./components/ElectionsAndPollsViews').then((m) => ({
    default: m.ElectionsArchiveView,
  }))
);
const OpinionPollsView = lazy(() =>
  import('./components/ElectionsAndPollsViews').then((m) => ({
    default: m.OpinionPollsView,
  }))
);
const SourcesAndMethodologyView = lazy(() =>
  import('./components/SourcesAndMethodologyView').then((m) => ({
    default: m.SourcesAndMethodologyView,
  }))
);
const CommandCentreView = lazy(() =>
  import('./components/CommandCentreView').then((m) => ({ default: m.CommandCentreView }))
);
const SocialGroundTraceView = lazy(() =>
  import('./components/SocialGroundTraceView').then((m) => ({
    default: m.SocialGroundTraceView,
  }))
);
const ConstituencyBoothView = lazy(() =>
  import('./components/ConstituencyBoothView').then((m) => ({
    default: m.ConstituencyBoothView,
  }))
);
const AtlasCoverageSourcesView = lazy(() =>
  import('./components/AtlasCoverageSourcesView').then((m) => ({
    default: m.AtlasCoverageSourcesView,
  }))
);
const ScenarioDocumentGovernanceView = lazy(() =>
  import('./components/ScenarioDocumentGovernanceView').then((m) => ({
    default: m.ScenarioDocumentGovernanceView,
  }))
);
const InstitutionalV2KnowledgeView = lazy(() =>
  import('./components/InstitutionalV2KnowledgeView').then((m) => ({
    default: m.InstitutionalV2KnowledgeView,
  }))
);
const LokSabhaEncyclopediaView = lazy(() =>
  import('./components/LokSabhaEncyclopediaView').then((m) => ({
    default: m.LokSabhaEncyclopediaView,
  }))
);
const CurrentIntelligenceNewsAgentView = lazy(() =>
  import('./components/CurrentIntelligenceNewsAgentView').then((m) => ({
    default: m.CurrentIntelligenceNewsAgentView,
  }))
);
const PersonalitiesPartiesHistoryHubView = lazy(() =>
  import('./components/PersonalitiesPartiesHistoryHubView').then((m) => ({
    default: m.PersonalitiesPartiesHistoryHubView,
  }))
);
const NationwideEiosPlatformView = lazy(() =>
  import('./components/NationwideEiosPlatformView').then((m) => ({
    default: m.NationwideEiosPlatformView,
  }))
);
const MissingInfoDashboardPanel = lazy(() =>
  import('./components/MissingInfoDashboardPanel').then((m) => ({
    default: m.MissingInfoDashboardPanel,
  }))
);
const KnowledgeUniverseHubView = lazy(() =>
  import('./components/KnowledgeUniverseHubView').then((m) => ({
    default: m.KnowledgeUniverseHubView,
  }))
);
const GlobalBenchmarkHubView = lazy(() =>
  import('./components/GlobalBenchmarkHubView').then((m) => ({
    default: m.GlobalBenchmarkHubView,
  }))
);
const EiosEditorialNewsroomView = lazy(() =>
  import('./components/EiosEditorialNewsroomView').then((m) => ({
    default: m.EiosEditorialNewsroomView,
  }))
);
const PoliticalEncyclopediaStudioView = lazy(() =>
  import('./components/PoliticalEncyclopediaStudioView').then((m) => ({
    default: m.PoliticalEncyclopediaStudioView,
  }))
);

/**
 * Preserved legacy WorkspaceTab type so existing deep sub-modules continue
 * dispatching cross-links seamlessly into the unified 13-section IA.
 */
export type WorkspaceTab =
  | 'nationwide_6module'
  | 'command'
  | 'loksabha_encyclopedia'
  | 'personalities_hub'
  | 'news_agent'
  | 'trace'
  | 'constituency'
  | 'atlas'
  | 'scenario'
  | 'documents'
  | 'v2knowledge';

const PRIMARY_NAVIGATION: NavigationSectionLink[] = [
  { id: 'home', label: 'Home', keywords: 'gateway overview countdown dashboard' },
  {
    id: 'knowledge',
    label: 'Knowledge',
    keywords: 'universe encyclopedia libraries constitution courts laws timeline graph',
  },
  {
    id: 'encyclopedia',
    label: 'Encyclopedia',
    keywords: 'wikipedia politician rajya sabha city bmc ward panchayat agents fact-check schema',
  },
  {
    id: 'newsroom',
    label: 'Newsroom',
    keywords: 'editorial journalism investigations fact check media comparison publishers regional desk',
  },
  { id: 'india', label: 'India', keywords: 'national overview hemicycle atlas map svg d3' },
  { id: 'states', label: 'States', keywords: 'ut union territories chief minister assemblies' },
  {
    id: 'constituencies',
    label: 'Constituencies',
    keywords: 'seats lok sabha assembly booth 4666 registry',
  },
  { id: 'politicians', label: 'Politicians', keywords: 'leaders mp mla pm cm profiles' },
  { id: 'parties', label: 'Parties', keywords: 'alliances nda india bjp inc manifesto' },
  {
    id: 'parliament',
    label: 'Parliament',
    keywords: 'sansad lok sabha rajya sabha bills legislatures',
  },
  { id: 'elections', label: 'Elections', keywords: 'cycles schedule timeline results turnout' },
  { id: 'archive', label: 'Archive', keywords: 'documents ocr form 21e districts history' },
  { id: 'intelligence', label: 'Live Intel', keywords: 'news sentinel rss social ground trace' },
  { id: 'polls', label: 'Polls', keywords: 'opinion surveys exit polls trackers' },
  {
    id: 'research',
    label: 'Research',
    keywords: 'missing info enrichment audit command centre demography',
  },
  { id: 'forecasts', label: 'Forecasts', keywords: 'scenarios simulation swing model' },
  { id: 'methodology', label: 'Sources', keywords: 'eci official provenance citations' },
];

export default function App() {
  const initialRoute = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseEiosUrlSearch(window.location.search)
        : { section: 'home' as PrimarySectionId },
    []
  );
  const isPopStateSyncRef = useRef<boolean>(false);

  // Unified 15-section navigation state hydrated from shareable URL query parameters
  const [activeSection, setActiveSection] = useState<PrimarySectionId>(initialRoute.section);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [mobileDrawerQuery, setMobileDrawerQuery] = useState<string>('');
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>(() =>
    loadRecentlyViewedFromStorage()
  );
  const [researchSettingsOpen, setResearchSettingsOpen] = useState<boolean>(false);

  // Light-first institutional theme with optional Dark mode
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);

  // Contextual sub-tab states within rich multi-tool sections
  const [constituencySubView, setConstituencySubView] = useState<
    'ENCYCLOPEDIA' | 'REGISTRY_4666' | 'BOOTH_LAB'
  >('ENCYCLOPEDIA');
  const [archiveSubView, setArchiveSubView] = useState<'DOCUMENTS_OCR' | 'DISTRICTS_HISTORY'>(
    'DOCUMENTS_OCR'
  );
  const [intelligenceSubView, setIntelligenceSubView] = useState<'PRESS_FEED' | 'SOCIAL_GROUND'>(
    'PRESS_FEED'
  );
  const [researchSubView, setResearchSubView] = useState<
    'MISSING_INFO' | 'GLOBAL_BENCHMARK' | 'COMMAND' | 'DEMOGRAPHY_KG' | 'COVERAGE_ATLAS'
  >('MISSING_INFO');
  const [coreSixModule, setCoreSixModule] = useState<CoreSixModuleTab>('CONSTITUENCIES');

  // Master Data State
  const [nationalConstituencies, setNationalConstituencies] = useState<
    NationalConstituencyRecord[]
  >(() => getNationalConstituencyMasterDatabase());
  const [missingInfoTasks, setMissingInfoTasks] = useState<MissingInfoEnrichmentTask[]>(
    INITIAL_MISSING_INFO_TASKS
  );
  const [selectedStateCode, setSelectedStateCode] = useState<string>(
    initialRoute.stateCode || 'ALL'
  );
  const [activeRole, setActiveRole] = useState<RbacRole>('Verifier');

  // Deep Entity Selection State
  const [selectedEncyclopediaConstituencyId, setSelectedEncyclopediaConstituencyId] =
    useState<string>(initialRoute.constituencyId || 'PC-UP-MACHHLISHAHR');
  const [selectedPersonalityId, setSelectedPersonalityId] = useState<string>(
    initialRoute.personalityId || 'PER-NARENDRA-MODI'
  );
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>('DIST-UP-JAUNPUR');
  const [selectedKnowledgeArticleId, setSelectedKnowledgeArticleId] = useState<string | null>(
    initialRoute.articleId || null
  );
  const [knowledgeInitialSubTab, setKnowledgeInitialSubTab] =
    useState<KnowledgeUniverseSubTab>('LIBRARIES');

  // Header Universal Search State (with persistent last 5 search queries)
  const [universalSearchQuery, setUniversalSearchQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [recentSearchQueries, setRecentSearchQueries] = useState<string[]>(() =>
    loadRecentSearchQueriesFromStorage()
  );
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Operational Polling & News Pipeline State
  const [pollingInterval, setPollingInterval] = useState<PollingIntervalOption>('5M');
  const [pulseCount, setPulseCount] = useState<number>(1);
  const [newsPipeline, setNewsPipeline] = useState<ProcessedNewsPipelineRecord[]>(
    INITIAL_NEWS_PIPELINE_RECORDS
  );
  const [newsAgentLogs, setNewsAgentLogs] = useState<
    {
      id: string;
      timestamp: string;
      stage: string;
      status: 'SUCCESS' | 'WARNING' | 'FALLBACK_USED';
      detail: string;
    }[]
  >([
    {
      id: 'NEWS-AGENT-BOOT-001',
      timestamp: '2026-11-17T06:00:00Z',
      stage: 'AUTONOMOUS_DAEMON_BOOT',
      status: 'SUCCESS',
      detail:
        'Autonomous Internet News Sentinel initialized with 6 live web RSS feeds + Gemini Google Search Grounding.',
    },
  ]);
  const [totalInternetScansCount, setTotalInternetScansCount] = useState<number>(1);
  const [lastInternetScanTimestamp, setLastInternetScanTimestamp] =
    useState<string>('2026-11-17T06:00:00Z');
  const [isScanningInternet, setIsScanningInternet] = useState<boolean>(false);
  const [newsApiConfigured, setNewsApiConfigured] = useState<boolean>(false);
  const [newsAgentInterval, setNewsAgentInterval] = useState<PollingIntervalOption>('5M');

  const [asOfTimestamp, setAsOfTimestamp] = useState<string>('2026-11-17T05:20:00Z');
  const [jurisdictions, setJurisdictions] =
    useState<StateUtJurisdiction[]>(NATIONAL_JURISDICTIONS);
  const [electionCycles, setElectionCycles] =
    useState<ElectionCycleRecord[]>(ELECTION_CYCLES);
  const [dossiers, setDossiers] = useState<ConstituencyDossier[]>(CONSTITUENCY_DOSSIERS);
  const [traceItems, setTraceItems] = useState<SocialVsGroundTraceItem[]>(
    SOCIAL_VS_GROUND_TRACE_ITEMS
  );
  const [sources, setSources] = useState<SourceRegistryEntry[]>(OFFICIAL_SOURCE_REGISTRY);
  const [whatChanged, setWhatChanged] = useState<WhatChangedSignal[]>(WHAT_CHANGED_SIGNALS);
  const [documents, setDocuments] = useState<DocumentArchiveRecord[]>(DOCUMENT_ARCHIVE_RECORDS);
  const [auditEvents, setAuditEvents] = useState<AuditLogEvent[]>(INITIAL_AUDIT_EVENTS);
  const [isPulsing, setIsPulsing] = useState<boolean>(false);

  // EIOS Independent Newsroom, Editorial Desk & Global Media Intelligence State
  const [editorialArticles, setEditorialArticles] = useState<EditorialArticleRecord[]>(
    INITIAL_EDITORIAL_ARTICLES
  );
  const [storyComparisons, setStoryComparisons] = useState<MultiSourceStoryComparison[]>(
    INITIAL_MULTI_SOURCE_COMPARISONS
  );
  const [mediaPublishers, setMediaPublishers] = useState<MediaPublisherRecord[]>(
    INITIAL_MEDIA_SOURCE_REGISTER
  );
  const [editorialAuditLogs, setEditorialAuditLogs] = useState<EditorialAuditLogEntry[]>(
    INITIAL_EDITORIAL_AUDIT_LOG
  );
  const [editorialSubTab, setEditorialSubTab] =
    useState<EditorialNewsroomSubTab>('PUBLISHED_DESK');
  const [selectedEditorialArticleId, setSelectedEditorialArticleId] = useState<string | null>(
    initialRoute.section === 'newsroom' ? initialRoute.articleId || null : null
  );

  // Multi-Agent Wikipedia-Style Political Intelligence & Encyclopedia State
  const [wikiPoliticianPages, setWikiPoliticianPages] = useState<WikiPoliticianPage[]>(
    INITIAL_WIKI_POLITICIAN_PAGES
  );
  const [wikiCivicPages, setWikiCivicPages] = useState<WikiCivicOrSeatPage[]>(
    INITIAL_WIKI_CIVIC_AND_SEAT_PAGES
  );
  const [multiAgentRuns, setMultiAgentRuns] = useState<MultiAgentPipelineRunRecord[]>([]);
  const [encyclopediaSubTab, setEncyclopediaSubTab] =
    useState<EncyclopediaStudioSubTab>('WIKI_POLITICIANS');
  const [selectedWikiPageId, setSelectedWikiPageId] = useState<string | null>(
    initialRoute.section === 'encyclopedia' ? initialRoute.articleId || null : null
  );

  const [inspectedRecord, setInspectedRecord] = useState<{
    title: string;
    subtitle: string;
    provenance: ProvenanceMetadata;
  } | null>(null);

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkTheme]);

  // Persist Recently Viewed navigation history across browser sessions
  useEffect(() => {
    saveRecentlyViewedToStorage(recentlyViewed);
  }, [recentlyViewed]);

  // Persist last 5 Header Universal Search queries across browser sessions
  useEffect(() => {
    saveRecentSearchQueriesToStorage(recentSearchQueries);
  }, [recentSearchQueries]);

  // Synchronize active section & deep entity IDs to shareable browser URL + support Back/Forward history
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isPopStateSyncRef.current) {
      isPopStateSyncRef.current = false;
      return;
    }
    const nextSearch = buildEiosUrlSearch({
      section: activeSection,
      stateCode: selectedStateCode,
      constituencyId:
        activeSection === 'constituencies' ? selectedEncyclopediaConstituencyId : undefined,
      personalityId: activeSection === 'politicians' ? selectedPersonalityId : undefined,
      articleId: selectedKnowledgeArticleId || undefined,
    });
    const targetUrl = `${window.location.pathname}${nextSearch}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (targetUrl !== currentUrl) {
      window.history.pushState({ section: activeSection }, '', targetUrl);
    }
  }, [
    activeSection,
    selectedStateCode,
    selectedEncyclopediaConstituencyId,
    selectedPersonalityId,
    selectedKnowledgeArticleId,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const parsed = parseEiosUrlSearch(window.location.search);
      isPopStateSyncRef.current = true;
      setActiveSection(parsed.section);
      if (parsed.stateCode) setSelectedStateCode(parsed.stateCode);
      else if (parsed.section === 'states') setSelectedStateCode('ALL');
      if (parsed.constituencyId) setSelectedEncyclopediaConstituencyId(parsed.constituencyId);
      if (parsed.personalityId) setSelectedPersonalityId(parsed.personalityId);
      setSelectedKnowledgeArticleId(parsed.articleId || null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Close search dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchFocused(false);
        setMobileMenuOpen(false);
        setResearchSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Bootstrap state & live SSE subscription
  useEffect(() => {
    let mounted = true;
    fetch('/api/v1/bootstrap')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted || !data) return;
        if (data.asOfTimestamp) setAsOfTimestamp(data.asOfTimestamp);
        if (data.jurisdictions) setJurisdictions(data.jurisdictions);
        if (data.electionCycles) setElectionCycles(data.electionCycles);
        if (data.dossiers) setDossiers(data.dossiers);
        if (data.traceItems) setTraceItems(data.traceItems);
        if (data.sources) setSources(data.sources);
        if (data.whatChanged) setWhatChanged(data.whatChanged);
        if (data.documents) setDocuments(data.documents);
        if (data.auditEvents) setAuditEvents(data.auditEvents);
        if (data.newsPipeline) setNewsPipeline(data.newsPipeline);
        if (data.newsAgentLogs) setNewsAgentLogs(data.newsAgentLogs);
        if (typeof data.totalInternetScansCount === 'number') {
          setTotalInternetScansCount(data.totalInternetScansCount);
        }
        if (data.lastInternetScanTimestamp) {
          setLastInternetScanTimestamp(data.lastInternetScanTimestamp);
        }
        if (typeof data.newsApiConfigured === 'boolean') {
          setNewsApiConfigured(data.newsApiConfigured);
        }
      })
      .catch(() => {});

    fetch('/api/v1/editorial/workspace')
      .then((r) => (r.ok ? r.json() : null))
      .then((ed) => {
        if (!mounted || !ed) return;
        if (Array.isArray(ed.articles)) setEditorialArticles(ed.articles);
        if (Array.isArray(ed.storyComparisons)) setStoryComparisons(ed.storyComparisons);
        if (Array.isArray(ed.mediaPublishers)) setMediaPublishers(ed.mediaPublishers);
        if (Array.isArray(ed.editorialAuditLogs)) setEditorialAuditLogs(ed.editorialAuditLogs);
      })
      .catch(() => {});

    fetch('/api/v1/encyclopedia/workspace')
      .then((r) => (r.ok ? r.json() : null))
      .then((enc) => {
        if (!mounted || !enc) return;
        if (Array.isArray(enc.politicianPages)) setWikiPoliticianPages(enc.politicianPages);
        if (Array.isArray(enc.civicPages)) setWikiCivicPages(enc.civicPages);
        if (Array.isArray(enc.agentRuns)) setMultiAgentRuns(enc.agentRuns);
      })
      .catch(() => {});

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/v1/stream');
      es.addEventListener('news_ingested', () => {
        fetch('/api/v1/news-agent/status')
          .then((r) => (r.ok ? r.json() : null))
          .then((statusData) => {
            if (!mounted || !statusData) return;
            if (statusData.newsPipeline) setNewsPipeline(statusData.newsPipeline);
            if (statusData.newsAgentLogs) setNewsAgentLogs(statusData.newsAgentLogs);
            if (typeof statusData.totalInternetScansCount === 'number') {
              setTotalInternetScansCount(statusData.totalInternetScansCount);
            }
            if (statusData.lastInternetScanTimestamp) {
              setLastInternetScanTimestamp(statusData.lastInternetScanTimestamp);
            }
            if (typeof statusData.newsApiConfigured === 'boolean') {
              setNewsApiConfigured(statusData.newsApiConfigured);
            }
          })
          .catch(() => {});
      });
    } catch {
      // Ignore in non-SSE environments
    }

    return () => {
      mounted = false;
      es?.close();
    };
  }, []);

  const handleTriggerPulse = useCallback(async () => {
    setIsPulsing(true);
    try {
      const response = await fetch('/api/v1/sources/pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorRole: activeRole,
          jurisdictionFilter: selectedStateCode,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.sources) setSources(data.sources);
        if (data.whatChanged) setWhatChanged(data.whatChanged);
        if (data.auditEvents) setAuditEvents(data.auditEvents);
        setAsOfTimestamp(new Date().toISOString());
        setPulseCount((prev) => prev + 1);
      }
    } finally {
      setIsPulsing(false);
    }
  }, [activeRole, selectedStateCode]);

  const handleTriggerInternetNewsScan = useCallback(
    async (queryTopic: string, useGeminiWebGrounding: boolean) => {
      setIsScanningInternet(true);
      try {
        const response = await fetch('/api/v1/news-agent/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            queryTopic,
            useGeminiSearchGrounding: useGeminiWebGrounding,
            useNewsApi: true,
            actorRole: activeRole,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          if (data.newsPipeline) setNewsPipeline(data.newsPipeline);
          if (data.newsAgentLogs) setNewsAgentLogs(data.newsAgentLogs);
          const nextScanCount =
            typeof data.totalInternetScansCount === 'number'
              ? data.totalInternetScansCount
              : typeof data.scanCount === 'number'
              ? data.scanCount
              : null;
          if (nextScanCount !== null) {
            setTotalInternetScansCount(nextScanCount);
          }
          if (data.lastInternetScanTimestamp) {
            setLastInternetScanTimestamp(data.lastInternetScanTimestamp);
          }
          if (typeof data.newsApiConfigured === 'boolean') {
            setNewsApiConfigured(data.newsApiConfigured);
          }
          if (data.whatChanged) setWhatChanged(data.whatChanged);
          if (data.auditEvents) setAuditEvents(data.auditEvents);
          setAsOfTimestamp(new Date().toISOString());
        }
      } finally {
        setIsScanningInternet(false);
      }
    },
    [activeRole]
  );

  useEffect(() => {
    const intervalMs = getPollingIntervalMs(pollingInterval);
    if (intervalMs === null) return undefined;
    const timerId = window.setInterval(() => {
      void handleTriggerPulse();
    }, intervalMs);
    return () => window.clearInterval(timerId);
  }, [pollingInterval, handleTriggerPulse]);

  useEffect(() => {
    const intervalMs = getPollingIntervalMs(newsAgentInterval);
    if (intervalMs === null) return undefined;
    const timerId = window.setInterval(() => {
      void handleTriggerInternetNewsScan(
        'Election Commission of India Machhlishahr Varanasi Bijnor Uttar Pradesh',
        false
      );
    }, intervalMs);
    return () => window.clearInterval(timerId);
  }, [newsAgentInterval, handleTriggerInternetNewsScan]);

  const fetchEditorialWorkspace = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/editorial/workspace');
      if (!response.ok) return;
      const ed = await response.json();
      if (Array.isArray(ed.articles)) setEditorialArticles(ed.articles);
      if (Array.isArray(ed.storyComparisons)) setStoryComparisons(ed.storyComparisons);
      if (Array.isArray(ed.mediaPublishers)) setMediaPublishers(ed.mediaPublishers);
      if (Array.isArray(ed.editorialAuditLogs)) setEditorialAuditLogs(ed.editorialAuditLogs);
    } catch {
      // Non-fatal offline guard
    }
  }, []);

  const fetchEncyclopediaWorkspace = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/encyclopedia/workspace');
      if (!response.ok) return;
      const enc = await response.json();
      if (Array.isArray(enc.politicianPages)) setWikiPoliticianPages(enc.politicianPages);
      if (Array.isArray(enc.civicPages)) setWikiCivicPages(enc.civicPages);
      if (Array.isArray(enc.agentRuns)) setMultiAgentRuns(enc.agentRuns);
    } catch {
      // Non-fatal offline guard
    }
  }, []);

  // Cross-entity Universal Search (36 States/UTs + 4,666 Constituencies + Politicians + Parties + Elections + Docs + News + Published EIOS Originals + Media Register + Multi-Agent Wiki Pages)
  const headerSearchResults = useMemo(() => {
    if (!universalSearchQuery.trim()) return null;
    return runUniversalEiosSearch(
      universalSearchQuery,
      {
        jurisdictions,
        constituencies: nationalConstituencies,
        electionCycles,
        documents,
        newsPipeline,
        editorialArticles,
        mediaPublishers,
        wikiPoliticianPages,
        wikiCivicPages,
      },
      8
    );
  }, [
    universalSearchQuery,
    jurisdictions,
    nationalConstituencies,
    electionCycles,
    documents,
    newsPipeline,
    editorialArticles,
    mediaPublishers,
    wikiPoliticianPages,
    wikiCivicPages,
  ]);

  // Mobile Drawer Cross-Entity Quick Search
  const mobileDrawerSearchResults = useMemo(() => {
    if (!mobileDrawerQuery.trim()) return null;
    return runUniversalEiosSearch(
      mobileDrawerQuery,
      {
        jurisdictions,
        constituencies: nationalConstituencies,
        electionCycles,
        documents,
        newsPipeline,
        editorialArticles,
        mediaPublishers,
        wikiPoliticianPages,
        wikiCivicPages,
      },
      5
    );
  }, [
    mobileDrawerQuery,
    jurisdictions,
    nationalConstituencies,
    electionCycles,
    documents,
    newsPipeline,
    editorialArticles,
    mediaPublishers,
    wikiPoliticianPages,
    wikiCivicPages,
  ]);

  const pushRecentlyViewed = useCallback(
    (entry: Omit<RecentlyViewedItem, 'viewedAtIso'>) => {
      setRecentlyViewed((prev) => recordRecentlyViewedItem(prev, entry));
    },
    []
  );

  const handleRemoveRecentlyViewed = useCallback((id: string) => {
    setRecentlyViewed((prev) => removeRecentlyViewedItem(prev, id));
  }, []);

  const handleClearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
  }, []);

  const commitRecentSearchQuery = useCallback((rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) return;
    setRecentSearchQueries((prev) => {
      const next = recordRecentSearchQuery(prev, trimmed);
      saveRecentSearchQueriesToStorage(next);
      return next;
    });
  }, []);

  const handleSelectRecentSearchQuery = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setUniversalSearchQuery(trimmed);
    setRecentSearchQueries((prev) => {
      const next = recordRecentSearchQuery(prev, trimmed);
      saveRecentSearchQueriesToStorage(next);
      return next;
    });
    setSearchFocused(true);
    searchInputRef.current?.focus();
  }, []);

  const handleRemoveRecentSearchQuery = useCallback((query: string) => {
    setRecentSearchQueries((prev) => {
      const next = removeRecentSearchQuery(prev, query);
      saveRecentSearchQueriesToStorage(next);
      return next;
    });
  }, []);

  const handleClearRecentSearchQueries = useCallback(() => {
    setRecentSearchQueries([]);
    saveRecentSearchQueriesToStorage([]);
  }, []);

  // Navigation Handlers
  const navigateToSection = useCallback(
    (section: PrimarySectionId) => {
      if (section === 'knowledge' || section === 'parliament') {
        setSelectedKnowledgeArticleId(null);
        setKnowledgeInitialSubTab('LIBRARIES');
      }
      if (section !== 'home') {
        const nav = PRIMARY_NAVIGATION.find((item) => item.id === section);
        if (nav) {
          pushRecentlyViewed({
            id: `SECTION:${section}`,
            kind: 'SECTION',
            label: nav.label,
            subtitle: 'EIOS Section',
            targetKey: section,
            sectionId: section,
          });
        }
      }
      setActiveSection(section);
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      setSearchFocused(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRecentlyViewed]
  );

  const handleOpenKnowledgeArticle = useCallback(
    (articleId: string) => {
      const article = KNOWLEDGE_ARTICLES.find((a) => a.id === articleId);
      if (article) {
        pushRecentlyViewed({
          id: `KNOWLEDGE_ARTICLE:${article.id}`,
          kind: 'KNOWLEDGE_ARTICLE',
          label: article.title,
          subtitle: `${article.entityType.replace(/_/g, ' ')} · ${article.timePeriod}`,
          targetKey: article.id,
          sectionId: 'knowledge',
        });
      }
      setSelectedKnowledgeArticleId(articleId);
      setKnowledgeInitialSubTab('LIBRARIES');
      setActiveSection('knowledge');
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      setSearchFocused(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRecentlyViewed]
  );

  const handleOpenKnowledgeSubTab = useCallback(
    (tab: KnowledgeUniverseSubTab) => {
      pushRecentlyViewed({
        id: 'SECTION:knowledge',
        kind: 'SECTION',
        label: 'Knowledge Universe',
        subtitle: tab.replace(/_/g, ' '),
        targetKey: 'knowledge',
        sectionId: 'knowledge',
      });
      setSelectedKnowledgeArticleId(null);
      setKnowledgeInitialSubTab(tab);
      setActiveSection('knowledge');
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      setSearchFocused(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRecentlyViewed]
  );

  const handleOpenStateDiscovery = useCallback(
    (stateCode: string) => {
      if (stateCode !== 'ALL') {
        const st = jurisdictions.find((j) => j.officialCode === stateCode);
        if (st) {
          pushRecentlyViewed({
            id: `STATE:${st.officialCode}`,
            kind: 'STATE',
            label: st.name,
            subtitle: `${st.officialCode} · ${st.lokSabhaSeats} LS · ${st.assemblySeats} AC`,
            targetKey: st.officialCode,
            sectionId: 'states',
          });
        }
      }
      setSelectedStateCode(stateCode);
      setActiveSection('states');
      setSearchFocused(false);
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [jurisdictions, pushRecentlyViewed]
  );

  const handleOpenDeepConstituency = useCallback(
    (constituencyId: string) => {
      const deep = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find((c) => c.id === constituencyId);
      if (deep) {
        pushRecentlyViewed({
          id: `CONSTITUENCY:${deep.id}`,
          kind: 'CONSTITUENCY',
          label: `${deep.name} (${deep.officialCode})`,
          subtitle: `${deep.stateName} · Lok Sabha`,
          targetKey: deep.id,
          sectionId: 'constituencies',
        });
      }
      setSelectedEncyclopediaConstituencyId(constituencyId);
      setConstituencySubView('ENCYCLOPEDIA');
      setActiveSection('constituencies');
      setSearchFocused(false);
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRecentlyViewed]
  );

  const handleOpenConstituencyFromRegistry = useCallback(
    (seat: NationalConstituencyRecord) => {
      const deepMatch = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
        (d) =>
          d.stateCode === seat.stateCode &&
          (d.name.toLowerCase() === seat.name.toLowerCase() ||
            d.name.toLowerCase().includes(seat.name.toLowerCase()))
      );
      if (deepMatch) {
        handleOpenDeepConstituency(deepMatch.id);
        return;
      }
      pushRecentlyViewed({
        id: `CONSTITUENCY_REG:${seat.id}`,
        kind: 'CONSTITUENCY',
        label: seat.name,
        subtitle: `${seat.stateName} · ${seat.constituencyType === 'LOK_SABHA' ? 'Lok Sabha' : 'Assembly'}`,
        targetKey: seat.id,
        sectionId: 'constituencies',
      });
      setSelectedStateCode(seat.stateCode);
      setCoreSixModule('CONSTITUENCIES');
      setConstituencySubView('REGISTRY_4666');
      setActiveSection('constituencies');
      setSearchFocused(false);
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleOpenDeepConstituency, pushRecentlyViewed]
  );

  const handleOpenPersonalityProfile = useCallback(
    (personalityId: string) => {
      const person = POLITICAL_PERSONALITIES_ARCHIVE.find((p) => p.id === personalityId);
      if (person) {
        pushRecentlyViewed({
          id: `POLITICIAN:${person.id}`,
          kind: 'POLITICIAN',
          label: person.fullName,
          subtitle: `${person.currentPartyCode} · ${person.currentDesignation}`,
          targetKey: person.id,
          sectionId: 'politicians',
        });
      }
      setSelectedPersonalityId(personalityId);
      setActiveSection('politicians');
      setSearchFocused(false);
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRecentlyViewed]
  );

  const handleOpenDistrictProfile = useCallback(
    (districtNameOrId: string) => {
      const matched = DISTRICT_ENCYCLOPEDIA_RECORDS.find(
        (d) =>
          d.id === districtNameOrId ||
          d.districtName.toLowerCase().includes(districtNameOrId.toLowerCase()) ||
          districtNameOrId.toLowerCase().includes(d.districtName.split(' ')[0].toLowerCase())
      );
      if (matched) {
        setSelectedDistrictId(matched.id);
        pushRecentlyViewed({
          id: `DISTRICT:${matched.id}`,
          kind: 'DISTRICT',
          label: matched.districtName,
          subtitle: `District Archive · ${matched.stateName}`,
          targetKey: matched.id,
          sectionId: 'archive',
        });
      }
      setArchiveSubView('DISTRICTS_HISTORY');
      setActiveSection('archive');
      setSearchFocused(false);
      setMobileMenuOpen(false);
      setMobileDrawerQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRecentlyViewed]
  );

  const handleOpenRecentlyViewedItem = useCallback(
    (item: RecentlyViewedItem) => {
      switch (item.kind) {
        case 'STATE':
          handleOpenStateDiscovery(item.targetKey);
          return;
        case 'CONSTITUENCY': {
          if (item.id.startsWith('CONSTITUENCY_REG:')) {
            const seat = nationalConstituencies.find((s) => s.id === item.targetKey);
            if (seat) {
              handleOpenConstituencyFromRegistry(seat);
              return;
            }
          }
          handleOpenDeepConstituency(item.targetKey);
          return;
        }
        case 'POLITICIAN':
          handleOpenPersonalityProfile(item.targetKey);
          return;
        case 'KNOWLEDGE_ARTICLE':
          handleOpenKnowledgeArticle(item.targetKey);
          return;
        case 'DISTRICT':
          handleOpenDistrictProfile(item.targetKey);
          return;
        case 'SECTION':
        default:
          navigateToSection(item.sectionId);
      }
    },
    [
      handleOpenConstituencyFromRegistry,
      handleOpenDeepConstituency,
      handleOpenDistrictProfile,
      handleOpenKnowledgeArticle,
      handleOpenPersonalityProfile,
      handleOpenStateDiscovery,
      nationalConstituencies,
      navigateToSection,
    ]
  );

  // Bridge legacy WorkspaceTab dispatches cleanly into the 13 unified sections
  const handleLegacyWorkspaceNavigate = useCallback(
    (tab: WorkspaceTab, deepTargetId?: string) => {
      switch (tab) {
        case 'nationwide_6module':
          setConstituencySubView('REGISTRY_4666');
          setActiveSection('constituencies');
          break;
        case 'loksabha_encyclopedia':
          if (deepTargetId) setSelectedEncyclopediaConstituencyId(deepTargetId);
          setConstituencySubView('ENCYCLOPEDIA');
          setActiveSection('constituencies');
          break;
        case 'constituency':
          setConstituencySubView('BOOTH_LAB');
          setActiveSection('constituencies');
          break;
        case 'personalities_hub':
          if (deepTargetId) setSelectedPersonalityId(deepTargetId);
          setActiveSection('politicians');
          break;
        case 'news_agent':
          setIntelligenceSubView('PRESS_FEED');
          setActiveSection('intelligence');
          break;
        case 'trace':
          setIntelligenceSubView('SOCIAL_GROUND');
          setActiveSection('intelligence');
          break;
        case 'atlas':
          setActiveSection('india');
          break;
        case 'command':
          setResearchSubView('COMMAND');
          setActiveSection('research');
          break;
        case 'v2knowledge':
          setResearchSubView('DEMOGRAPHY_KG');
          setActiveSection('research');
          break;
        case 'scenario':
          setActiveSection('forecasts');
          break;
        case 'documents':
          setArchiveSubView('DOCUMENTS_OCR');
          setActiveSection('archive');
          break;
      }
    },
    []
  );

  const handleEnrichConstituencyBatch = useCallback(
    (stateCodeFilter: string, batchSize: number) => {
      setNationalConstituencies((prev) => {
        let enriched = 0;
        return prev.map((seat) => {
          if (enriched >= batchSize) return seat;
          if (stateCodeFilter !== 'ALL' && seat.stateCode !== stateCodeFilter) return seat;
          if (seat.completenessStatus === 'FULLY VERIFIED') return seat;
          enriched += 1;
          return enrichConstituencyModuleValidation(seat, 'ALL');
        });
      });
      void fetch('/api/v1/national-coverage/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stateCodeFilter,
          batchSize,
          targetModule: 'ALL',
          actorRole: activeRole,
        }),
      }).catch(() => {});
    },
    [activeRole]
  );

  const handleEnrichSingleConstituency = useCallback(
    (
      constituencyId: string,
      targetModule:
        | 'history'
        | 'politician'
        | 'intelligence'
        | 'History'
        | 'Politician'
        | 'Intelligence'
        | 'ALL' = 'ALL'
    ) => {
      setNationalConstituencies((prev) =>
        prev.map((seat) =>
          seat.id === constituencyId
            ? enrichConstituencyModuleValidation(seat, targetModule)
            : seat
        )
      );
      void fetch('/api/v1/national-coverage/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ constituencyId, targetModule, actorRole: activeRole }),
      }).catch(() => {});
    },
    [activeRole]
  );

  const handleAddTraceReconciliation = async (payload: {
    jurisdiction: string;
    constituencyName: string;
    constituencyCode: string;
    topicCategory: SocialVsGroundTraceItem['topicCategory'];
    platformSource: string;
    postSummary: string;
    volumeIndicator: string;
    statutoryOrOfficialSource: string;
    fieldOrDocumentFinding: string;
    denominatorAndUnit: string;
    discrepancyStatus: SocialVsGroundTraceItem['groundRealityCheck']['discrepancyStatus'];
    falsifierCondition: string;
    actorRole: RbacRole;
  }) => {
    const response = await fetch('/api/v1/trace/reconcile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to reconcile trace item.');
    }
    if (data.traceItems) setTraceItems(data.traceItems);
    if (data.whatChanged) setWhatChanged(data.whatChanged);
    if (data.auditEvents) setAuditEvents(data.auditEvents);
    setAsOfTimestamp(new Date().toISOString());
  };

  const handleRunScenarioServer = async (
    input: ScenarioSimulationInput & { actorRole: RbacRole }
  ) => {
    const response = await fetch('/api/v1/scenarios/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (response.ok) {
      const data = await response.json();
      if (data.auditEvents) setAuditEvents(data.auditEvents);
    }
  };

  const handleSubmitOcrCorrection = async (payload: {
    docId: string;
    rowAnchor: string;
    correctedCol4: string;
    changeNote: string;
    actorRole: RbacRole;
  }) => {
    const response = await fetch('/api/v1/documents/correct-ocr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to save OCR correction.');
    }
    if (data.documents) setDocuments(data.documents);
    if (data.auditEvents) setAuditEvents(data.auditEvents);
    setAsOfTimestamp(new Date().toISOString());
  };

  const handleExportMasterBrief = () => {
    const brief = {
      reportId: `EIOS-NAT-BRIEF-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      dataAsOf: asOfTimestamp,
      modelVersion: 'eios-india-core-v4.0.0',
      summary: {
        statesAndUtsRegistered: jurisdictions.length,
        totalLokSabhaSeats: 543,
        totalAssemblySeats: 4123,
        deepLokSabhaEncyclopedias: DEEP_CONSTITUENCY_ENCYCLOPEDIA.length,
        liveNewsPipelineItems: newsPipeline.length,
        activeTracesReconciled: traceItems.length,
        verifiedSourcesCount: sources.filter((s) => s.connectorStatus === 'LIVE_VERIFIED').length,
      },
      caveats: [
        'Neutral research platform: zero party endorsement, zero individual voter profiling.',
        'Social media volume is non-representative and treated strictly as Tier-8 leads.',
        'Unverified seats are explicitly marked pending ECI Form 21E verification.',
      ],
    };
    const blob = new Blob([JSON.stringify(brief, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eios-india-national-brief.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Contextual Breadcrumbs
  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    const base: BreadcrumbItem[] = [
      { label: 'Home', onClick: () => navigateToSection('home') },
    ];
    if (activeSection === 'home') return [];
    const currentNav = PRIMARY_NAVIGATION.find((n) => n.id === activeSection);
    if (currentNav) {
      base.push({
        label: currentNav.label,
        onClick:
          activeSection === 'states' && selectedStateCode !== 'ALL'
            ? () => setSelectedStateCode('ALL')
            : undefined,
      });
    }
    if (activeSection === 'states' && selectedStateCode !== 'ALL') {
      const st = jurisdictions.find((j) => j.officialCode === selectedStateCode);
      if (st) base.push({ label: st.name });
    }
    if (activeSection === 'constituencies') {
      if (constituencySubView === 'ENCYCLOPEDIA') {
        const deep = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
          (c) => c.id === selectedEncyclopediaConstituencyId
        );
        if (deep) base.push({ label: `${deep.name} (${deep.officialCode})` });
      } else if (constituencySubView === 'REGISTRY_4666') {
        base.push({ label: '4,666-Seat National Registry' });
      } else {
        base.push({ label: 'Booth Crosswalk Lab' });
      }
    }
    return base;
  }, [
    activeSection,
    selectedStateCode,
    jurisdictions,
    constituencySubView,
    selectedEncyclopediaConstituencyId,
    navigateToSection,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Subtle 2px Institutional Indian Tricolour Top Rule */}
      <div className="eios-tricolour-rule w-full" aria-hidden="true" />

      {/* Unified Institutional Masthead */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('home')}
              className="flex items-baseline gap-2 text-left group"
            >
              <span className="font-serif-editorial text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                EIOS
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 font-medium">
                Election Intelligence Operating System
              </span>
            </button>
          </div>

          {/* Global Cross-Entity Universal Search */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-lg">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Universal Search across India"
                value={universalSearchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setUniversalSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && universalSearchQuery.trim().length >= 2) {
                    commitRecentSearchQuery(universalSearchQuery);
                    setSearchFocused(true);
                  }
                }}
                placeholder="Search states, constituencies, politicians, parties, elections..."
                className="w-full pl-8 pr-8 py-1.5 text-xs bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-500 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600"
              />
              {universalSearchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setUniversalSearchQuery('');
                    setSearchFocused(true);
                  }}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {searchFocused && !headerSearchResults && (
              <div
                aria-label="Recent searches"
                data-testid="recent-searches-panel"
                className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3.5 z-50 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 font-semibold">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Recent Searches ({recentSearchQueries.length}/5)</span>
                  </span>
                  <div className="flex items-center gap-3">
                    {recentSearchQueries.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearRecentSearchQueries}
                        className="text-[11px] font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                      >
                        Clear all
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSearchFocused(false)}
                      className="text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold"
                    >
                      Close
                    </button>
                  </div>
                </div>

                {recentSearchQueries.length === 0 ? (
                  <div className="py-2.5 text-slate-500 dark:text-slate-400 text-xs">
                    Search any state, constituency, politician, or article and press Enter or pick a
                    result. Your last 5 searches will appear here for quick re-access.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {recentSearchQueries.map((recentQuery) => (
                      <li
                        key={recentQuery}
                        className="flex items-center justify-between gap-2 py-1"
                      >
                        <button
                          type="button"
                          data-testid="recent-search-item"
                          onClick={() => handleSelectRecentSearchQuery(recentQuery)}
                          className="flex-1 text-left px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 min-w-0 text-slate-800 dark:text-slate-100"
                        >
                          <Clock
                            className="w-3.5 h-3.5 text-slate-400 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-medium truncate">{recentQuery}</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove recent search "${recentQuery}"`}
                          onClick={() => handleRemoveRecentSearchQuery(recentQuery)}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {searchFocused && headerSearchResults && (
              <div
                data-testid="universal-search-results-dropdown"
                className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-4 max-h-[460px] overflow-y-auto z-50 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    {headerSearchResults.totalCount.toLocaleString('en-IN')} hits · Tokens:{' '}
                    {headerSearchResults.expandedTokens.slice(0, 4).join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchFocused(false)}
                    className="text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold"
                  >
                    Close
                  </button>
                </div>

                {recentSearchQueries.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-slate-500 mr-1">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      Recent:
                    </span>
                    {recentSearchQueries.map((recentQuery) => (
                      <button
                        key={recentQuery}
                        type="button"
                        data-testid="recent-search-chip"
                        onClick={() => handleSelectRecentSearchQuery(recentQuery)}
                        className={`px-2 py-0.5 rounded border text-[11px] transition-colors ${
                          recentQuery.toLowerCase() === universalSearchQuery.trim().toLowerCase()
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100 font-semibold'
                            : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {recentQuery}
                      </button>
                    ))}
                  </div>
                )}

                {headerSearchResults.totalCount === 0 ? (
                  <div className="py-4 text-center text-slate-500">
                    No matching records found. Try a state, constituency, or politician name.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {headerSearchResults.states.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 mb-1">
                          States &amp; UTs ({headerSearchResults.states.length})
                        </div>
                        {headerSearchResults.states.map((st) => (
                          <button
                            key={st.officialCode}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || st.name);
                              handleOpenStateDiscovery(st.officialCode);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                          >
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {st.name}{' '}
                              <span className="font-mono font-normal text-slate-500">
                                ({st.lokSabhaSeats} LS · {st.assemblySeats} AC)
                              </span>
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.constituencies.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 mb-1">
                          Constituencies ({headerSearchResults.totalConstituencyMatches})
                        </div>
                        {headerSearchResults.constituencies.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || c.name);
                              if (c.deepEncyclopediaId) {
                                handleOpenDeepConstituency(c.deepEncyclopediaId);
                              } else {
                                const found = nationalConstituencies.find((s) => s.id === c.id);
                                if (found) handleOpenConstituencyFromRegistry(found);
                              }
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {c.name}
                              </span>
                              <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                                {c.stateName} ·{' '}
                                {c.constituencyType === 'LOK_SABHA' ? 'Lok Sabha' : 'Assembly'}
                              </span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.politicians.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 mb-1">
                          Politicians ({headerSearchResults.politicians.length})
                        </div>
                        {headerSearchResults.politicians.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || p.fullName);
                              handleOpenPersonalityProfile(p.id);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                          >
                            <div>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {p.fullName}
                              </span>
                              <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                                {p.currentPartyCode} · {p.currentDesignation}
                              </span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.parties.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 mb-1">
                          Political Parties ({headerSearchResults.parties.length})
                        </div>
                        {headerSearchResults.parties.map((pt) => (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || pt.code);
                              navigateToSection('parties');
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                          >
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {pt.officialName} ({pt.code})
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.elections.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 mb-1">
                          Elections ({headerSearchResults.elections.length})
                        </div>
                        {headerSearchResults.elections.map((ec) => (
                          <button
                            key={ec.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || ec.title);
                              navigateToSection('elections');
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                          >
                            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {ec.title}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.intelligence.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-500 mb-1">
                          Intelligence &amp; Archive ({headerSearchResults.intelligence.length})
                        </div>
                        {headerSearchResults.intelligence.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || item.headline);
                              navigateToSection(
                                item.kind === 'NEWS' ? 'intelligence' : 'archive'
                              );
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <span className="text-slate-800 dark:text-slate-200 truncate">
                              {item.headline}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500 shrink-0">
                              {item.publisher}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {headerSearchResults.knowledgeArticles.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-blue-700 dark:text-blue-400 mb-1">
                          Knowledge Universe Articles ({headerSearchResults.knowledgeArticles.length})
                        </div>
                        {headerSearchResults.knowledgeArticles.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || art.title);
                              handleOpenKnowledgeArticle(art.id);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {art.title}
                              </span>
                              <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                                {art.libraryTitle} · {art.timePeriod}
                              </span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.editorialArticles.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-slate-800 dark:text-slate-200 mb-1">
                          EIOS Original Journalism ({headerSearchResults.editorialArticles.length})
                        </div>
                        {headerSearchResults.editorialArticles.map((edArt) => (
                          <button
                            key={edArt.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || edArt.headline);
                              setSelectedEditorialArticleId(edArt.id);
                              setEditorialSubTab('PUBLISHED_DESK');
                              navigateToSection('newsroom');
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block">
                                {edArt.headline}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                EIOS ORIGINAL · {edArt.authorName} · {edArt.publishedAt.slice(0, 10)}
                              </span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.mediaPublishers.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-amber-800 dark:text-amber-300 mb-1">
                          Media Source Register ({headerSearchResults.mediaPublishers.length})
                        </div>
                        {headerSearchResults.mediaPublishers.map((pub) => (
                          <button
                            key={pub.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || pub.publisherName);
                              setEditorialSubTab('PUBLISHER_REGISTER');
                              navigateToSection('newsroom');
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {pub.publisherName}
                              </span>
                              <span className="ml-1.5 font-mono text-[10px] text-slate-500">
                                {pub.language} · {pub.stateOrRegion} ({pub.country})
                              </span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {headerSearchResults.wikiEncyclopediaPages.length > 0 && (
                      <div>
                        <div className="font-mono text-[10px] uppercase text-emerald-800 dark:text-emerald-300 mb-1">
                          Political Encyclopedia — Politicians, Rajya Sabha, Cities &amp; Wards (
                          {headerSearchResults.wikiEncyclopediaPages.length})
                        </div>
                        {headerSearchResults.wikiEncyclopediaPages.map((hit) => (
                          <button
                            key={hit.id}
                            type="button"
                            onClick={() => {
                              commitRecentSearchQuery(universalSearchQuery || hit.title);
                              setSelectedWikiPageId(hit.id);
                              setEncyclopediaSubTab(
                                hit.entityKind === 'POLITICIAN'
                                  ? 'WIKI_POLITICIANS'
                                  : 'SEATS_CIVIC_PAGES'
                              );
                              navigateToSection('encyclopedia');
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block">
                                {hit.title}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {hit.entityKind.replace(/_/g, ' ')} · {hit.subtitle} · Confidence{' '}
                                {hit.dataConfidenceScore}/100
                              </span>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Utility Actions: Theme Toggle, Researcher Options, Export Brief */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              aria-label={isDarkTheme ? 'Switch to Light theme' : 'Switch to Dark theme'}
              title={isDarkTheme ? 'Switch to Light theme' : 'Switch to Dark theme'}
              className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDarkTheme ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setResearchSettingsOpen((prev) => !prev)}
              aria-label="Researcher workspace settings"
              title="Researcher workspace settings"
              className="hidden sm:inline-flex p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleExportMasterBrief}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Brief</span>
            </button>
          </div>
        </div>

        {/* Single Unified 13-Section Primary Navigation Bar (Desktop) */}
        <nav
          aria-label="Primary EIOS Navigation"
          className="hidden lg:block border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <div className="max-w-[1440px] mx-auto px-6 flex items-center gap-1 overflow-x-auto">
            {PRIMARY_NAVIGATION.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item.id)}
                  className={`px-2 py-2.5 text-xs whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? 'border-blue-700 dark:border-blue-400 text-blue-700 dark:text-blue-400 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Optional Researcher Settings Bar (Collapsed by default to keep UI serene) */}
        {researchSettingsOpen && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-6 py-2.5">
            <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <span>Jurisdiction Scope:</span>
                  <select
                    value={selectedStateCode}
                    onChange={(e) => setSelectedStateCode(e.target.value)}
                    className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs font-mono text-slate-900 dark:text-slate-100"
                  >
                    <option value="ALL">All India (36 Jurisdictions)</option>
                    {jurisdictions.map((j) => (
                      <option key={j.officialCode} value={j.officialCode}>
                        {j.officialCode} — {j.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <span>Auto-Sync:</span>
                  <select
                    value={pollingInterval}
                    onChange={(e) => setPollingInterval(e.target.value as PollingIntervalOption)}
                    className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs font-mono text-slate-900 dark:text-slate-100"
                  >
                    <option value="OFF">Manual</option>
                    <option value="5M">Every 5 min</option>
                    <option value="15M">Every 15 min</option>
                    <option value="60M">Every 60 min</option>
                  </select>
                </label>

                <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <span>Researcher Role:</span>
                  <select
                    value={activeRole}
                    onChange={(e) => setActiveRole(e.target.value as RbacRole)}
                    className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs font-mono text-slate-900 dark:text-slate-100"
                  >
                    <option value="Viewer">Viewer</option>
                    <option value="Analyst">Analyst</option>
                    <option value="Research Lead">Research Lead</option>
                    <option value="Verifier">Verifier</option>
                    <option value="Publisher">Publisher</option>
                    <option value="Admin">Admin</option>
                    <option value="Auditor">Auditor</option>
                  </select>
                </label>
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                Data baseline: {asOfTimestamp.slice(0, 10)}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Mobile Navigation Drawer with Quick Search & Persistent Recently Viewed */}
        {mobileMenuOpen && (
          <MobileNavigationDrawer
            activeSection={activeSection}
            navigationItems={PRIMARY_NAVIGATION}
            query={mobileDrawerQuery}
            onQueryChange={setMobileDrawerQuery}
            searchResults={mobileDrawerSearchResults}
            recentlyViewed={recentlyViewed}
            onNavigateSection={navigateToSection}
            onOpenRecentlyViewed={handleOpenRecentlyViewedItem}
            onRemoveRecentlyViewed={handleRemoveRecentlyViewed}
            onClearRecentlyViewed={handleClearRecentlyViewed}
            onOpenState={handleOpenStateDiscovery}
            onOpenDeepConstituency={handleOpenDeepConstituency}
            onOpenRegistryConstituency={(constituencyId) => {
              const found = nationalConstituencies.find((s) => s.id === constituencyId);
              if (found) handleOpenConstituencyFromRegistry(found);
            }}
            onOpenPolitician={handleOpenPersonalityProfile}
            onOpenKnowledgeArticle={handleOpenKnowledgeArticle}
          />
        )}
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {breadcrumbs.length > 0 && <EiosBreadcrumbs items={breadcrumbs} />}

        <EiosErrorBoundary
          key={activeSection}
          scopeLabel={`EIOS ${activeSection.toUpperCase()} Section`}
          onReset={() => navigateToSection('home')}
        >
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2"
              >
                <div className="font-mono text-xs uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  Loading EIOS Module
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preparing verified Indian electoral records and interactive visualizations...
                </p>
              </div>
            }
          >
        {/* 1. HOME — National Knowledge Gateway */}
        {activeSection === 'home' && (
          <EiosHomeGateway
            jurisdictions={jurisdictions}
            constituencies={nationalConstituencies}
            electionCycles={electionCycles}
            documents={documents}
            newsPipeline={newsPipeline}
            whatChanged={whatChanged}
            editorialArticles={editorialArticles}
            storyComparisons={storyComparisons}
            mediaPublishers={mediaPublishers}
            asOfTimestamp={asOfTimestamp}
            onNavigateSection={navigateToSection}
            onOpenStateDiscovery={handleOpenStateDiscovery}
            onOpenConstituencyFromRegistry={handleOpenConstituencyFromRegistry}
            onOpenDeepConstituency={handleOpenDeepConstituency}
            onOpenPolitician={handleOpenPersonalityProfile}
            onOpenParties={() => navigateToSection('parties')}
            onOpenKnowledgeArticle={handleOpenKnowledgeArticle}
            onOpenKnowledgeSubTab={handleOpenKnowledgeSubTab}
            onOpenEditorialArticle={(articleId) => {
              setSelectedEditorialArticleId(articleId);
              setEditorialSubTab('PUBLISHED_DESK');
              navigateToSection('newsroom');
            }}
            onOpenEditorialTab={(tab) => {
              setEditorialSubTab(tab);
              navigateToSection('newsroom');
            }}
          />
        )}

        {/* 1B. KNOWLEDGE UNIVERSE — 15 Libraries, 1946–2026 Timeline, Knowledge Graph, Gemini Assistant & Completeness */}
        {activeSection === 'knowledge' && (
          <KnowledgeUniverseHubView
            key="UNIVERSE"
            mode="UNIVERSE"
            initialSubTab={knowledgeInitialSubTab}
            initialArticleId={selectedKnowledgeArticleId}
            jurisdictions={jurisdictions}
            constituencies={nationalConstituencies}
            asOfTimestamp={asOfTimestamp}
          />
        )}

        {/* 1B-2. MULTI-AGENT POLITICAL ENCYCLOPEDIA — 16-Section Politicians, Rajya Sabha, Cities, Wards & 11-Agent Pipeline */}
        {activeSection === 'encyclopedia' && (
          <PoliticalEncyclopediaStudioView
            politicianPages={wikiPoliticianPages}
            civicPages={wikiCivicPages}
            agentRuns={multiAgentRuns}
            initialSubTab={encyclopediaSubTab}
            initialSelectedPageId={selectedWikiPageId}
            onRefreshEncyclopedia={fetchEncyclopediaWorkspace}
            onOpenStateCode={(code) => handleOpenStateDiscovery(code)}
            onOpenConstituency={(constituencyId) => handleOpenDeepConstituency(constituencyId)}
            onOpenParties={() => navigateToSection('parties')}
          />
        )}

        {/* 1C. EIOS INDEPENDENT NEWSROOM — Original Journalism, Multi-Source Media Comparison, Story Lab & Register */}
        {activeSection === 'newsroom' && (
          <EiosEditorialNewsroomView
            articles={editorialArticles}
            storyComparisons={storyComparisons}
            mediaPublishers={mediaPublishers}
            editorialAuditLogs={editorialAuditLogs}
            initialSubTab={editorialSubTab}
            initialSelectedArticleId={selectedEditorialArticleId}
            onRefreshWorkspace={fetchEditorialWorkspace}
            onOpenStateCode={(code) => handleOpenStateDiscovery(code)}
            onOpenConstituencyCode={(codeOrId) => {
              const matched = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
                (c) => c.officialCode === codeOrId || c.id === codeOrId
              );
              if (matched) {
                handleOpenDeepConstituency(matched.id);
              } else {
                setConstituencySubView('ENCYCLOPEDIA');
                navigateToSection('constituencies');
              }
            }}
          />
        )}

        {/* 2. INDIA — National Overview, 18th Lok Sabha Hemicycle & D3.js Interactive Atlas */}
        {activeSection === 'india' && (
          <IndiaAndStatesDiscoveryView
            mode="india"
            jurisdictions={jurisdictions}
            constituencies={nationalConstituencies}
            selectedStateCode={selectedStateCode}
            onSelectStateCode={(code) => handleOpenStateDiscovery(code)}
            onOpenConstituencyFromRegistry={handleOpenConstituencyFromRegistry}
            onEnrichSingleConstituency={handleEnrichSingleConstituency}
            asOfTimestamp={asOfTimestamp}
            onOpenParliamentArticle={() => handleOpenKnowledgeArticle('ART-PARLIAMENT-18LS')}
          />
        )}

        {/* 3. STATES & UTS — 36-Jurisdiction Directory & Deep State Discovery */}
        {activeSection === 'states' && (
          <IndiaAndStatesDiscoveryView
            mode="states"
            jurisdictions={jurisdictions}
            constituencies={nationalConstituencies}
            selectedStateCode={selectedStateCode}
            onSelectStateCode={setSelectedStateCode}
            onOpenConstituencyFromRegistry={handleOpenConstituencyFromRegistry}
            onEnrichSingleConstituency={handleEnrichSingleConstituency}
            asOfTimestamp={asOfTimestamp}
          />
        )}

        {/* 4. CONSTITUENCIES — Deep Encyclopedia, 4,666-Seat Registry & Booth Crosswalk */}
        {activeSection === 'constituencies' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 w-fit text-xs">
              {(
                [
                  { id: 'ENCYCLOPEDIA', label: 'Deep Lok Sabha Encyclopedia' },
                  { id: 'REGISTRY_4666', label: 'All 4,666 Constituencies Registry' },
                  { id: 'BOOTH_LAB', label: 'Booth Crosswalk & Form 20 Lab' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setConstituencySubView(tab.id)}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    constituencySubView === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {constituencySubView === 'ENCYCLOPEDIA' && (
              <LokSabhaEncyclopediaView
                selectedConstituencyId={selectedEncyclopediaConstituencyId}
                onSelectConstituencyId={setSelectedEncyclopediaConstituencyId}
                constituencies={nationalConstituencies}
                newsPipeline={newsPipeline}
                onOpenPersonalityArchive={handleOpenPersonalityProfile}
                onOpenDistrictEncyclopedia={handleOpenDistrictProfile}
                onNavigateWorkspace={(tab) => handleLegacyWorkspaceNavigate(tab)}
              />
            )}

            {constituencySubView === 'REGISTRY_4666' && (
              <NationwideEiosPlatformView
                activeModule={coreSixModule}
                onChangeModule={setCoreSixModule}
                constituencies={nationalConstituencies}
                onEnrichConstituencyBatch={handleEnrichConstituencyBatch}
                onEnrichSingleConstituency={handleEnrichSingleConstituency}
                newsPipeline={newsPipeline}
                isScanningNews={isScanningInternet}
                onTriggerNewsScan={handleTriggerInternetNewsScan}
                onSwitchToClassicWorkspace={(tab, deepTargetId) =>
                  handleLegacyWorkspaceNavigate(tab, deepTargetId)
                }
              />
            )}

            {constituencySubView === 'BOOTH_LAB' && (
              <ConstituencyBoothView
                dossiers={dossiers}
                onInspectProvenance={(title, subtitle, provenance) =>
                  setInspectedRecord({ title, subtitle, provenance })
                }
              />
            )}
          </div>
        )}

        {/* 5. POLITICIANS — 13-Tab Political Personalities Encyclopedia */}
        {activeSection === 'politicians' && (
          <PersonalitiesPartiesHistoryHubView
            key="PERSONALITIES"
            initialMode="PERSONALITIES"
            selectedPersonalityId={selectedPersonalityId}
            onSelectPersonality={setSelectedPersonalityId}
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={setSelectedDistrictId}
            onNavigateConstituency={handleOpenDeepConstituency}
            newsPipeline={newsPipeline}
            activeRole={activeRole}
          />
        )}

        {/* 6. POLITICAL PARTIES — Parties, Symbols & Cycle-Specific Alliances */}
        {activeSection === 'parties' && (
          <PersonalitiesPartiesHistoryHubView
            key="PARTIES_AND_HISTORY"
            initialMode="PARTIES_AND_HISTORY"
            selectedPersonalityId={selectedPersonalityId}
            onSelectPersonality={setSelectedPersonalityId}
            selectedDistrictId={selectedDistrictId}
            onSelectDistrict={setSelectedDistrictId}
            onNavigateConstituency={handleOpenDeepConstituency}
            newsPipeline={newsPipeline}
            activeRole={activeRole}
          />
        )}

        {/* 6B. PARLIAMENT & POLICY — Constitution, Legislatures, Governments, Laws & Courts */}
        {activeSection === 'parliament' && (
          <KnowledgeUniverseHubView
            key="PARLIAMENT_POLICY"
            mode="PARLIAMENT_POLICY"
            initialSubTab={knowledgeInitialSubTab}
            initialArticleId={selectedKnowledgeArticleId}
            jurisdictions={jurisdictions}
            constituencies={nationalConstituencies}
            asOfTimestamp={asOfTimestamp}
          />
        )}

        {/* 7. ELECTIONS — Electoral Calendar & Official Cycles */}
        {activeSection === 'elections' && (
          <ElectionsArchiveView
            electionCycles={electionCycles}
            asOfTimestamp={asOfTimestamp}
            onOpenStateDiscovery={handleOpenStateDiscovery}
          />
        )}

        {/* 8. HISTORICAL ARCHIVE — Statutory OCR Documents + District & Historical Events */}
        {activeSection === 'archive' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 w-fit text-xs">
              <button
                type="button"
                onClick={() => setArchiveSubView('DOCUMENTS_OCR')}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  archiveSubView === 'DOCUMENTS_OCR'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Statutory Documents &amp; OCR Audit
              </button>
              <button
                type="button"
                onClick={() => setArchiveSubView('DISTRICTS_HISTORY')}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  archiveSubView === 'DISTRICTS_HISTORY'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Districts &amp; Political History
              </button>
            </div>

            {archiveSubView === 'DOCUMENTS_OCR' ? (
              <ScenarioDocumentGovernanceView
                mode="documents"
                dossiers={dossiers}
                documents={documents}
                auditEvents={auditEvents}
                activeRole={activeRole}
                onRunScenarioServer={handleRunScenarioServer}
                onSubmitOcrCorrection={handleSubmitOcrCorrection}
                onInspectProvenance={(title, subtitle, provenance) =>
                  setInspectedRecord({ title, subtitle, provenance })
                }
              />
            ) : (
              <PersonalitiesPartiesHistoryHubView
                key="DISTRICTS"
                initialMode="DISTRICTS"
                selectedPersonalityId={selectedPersonalityId}
                onSelectPersonality={setSelectedPersonalityId}
                selectedDistrictId={selectedDistrictId}
                onSelectDistrict={setSelectedDistrictId}
                onNavigateConstituency={handleOpenDeepConstituency}
                newsPipeline={newsPipeline}
                activeRole={activeRole}
              />
            )}
          </div>
        )}

        {/* 9. LIVE INTELLIGENCE — Internet News Pipeline & Social vs. Ground Reconciliation */}
        {activeSection === 'intelligence' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 w-fit text-xs">
              <button
                type="button"
                onClick={() => setIntelligenceSubView('PRESS_FEED')}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  intelligenceSubView === 'PRESS_FEED'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Press &amp; Web News Pipeline ({newsPipeline.length})
              </button>
              <button
                type="button"
                onClick={() => setIntelligenceSubView('SOCIAL_GROUND')}
                className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                  intelligenceSubView === 'SOCIAL_GROUND'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Social Media vs. Ground Reality ({traceItems.length})
              </button>
            </div>

            {intelligenceSubView === 'PRESS_FEED' ? (
              <CurrentIntelligenceNewsAgentView
                newsPipeline={newsPipeline}
                newsAgentLogs={newsAgentLogs}
                totalInternetScansCount={totalInternetScansCount}
                lastInternetScanTimestamp={lastInternetScanTimestamp}
                isScanningNews={isScanningInternet}
                newsApiConfigured={newsApiConfigured}
                onTriggerNewsScan={handleTriggerInternetNewsScan}
                onOpenConstituencyEncyclopedia={(codeOrId: string) => {
                  const matched = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
                    (c) => c.officialCode === codeOrId || c.id === codeOrId
                  );
                  if (matched) {
                    handleOpenDeepConstituency(matched.id);
                  } else {
                    setConstituencySubView('ENCYCLOPEDIA');
                    setActiveSection('constituencies');
                  }
                }}
                onOpenPersonalityArchive={handleOpenPersonalityProfile}
              />
            ) : (
              <SocialGroundTraceView
                traceItems={traceItems}
                activeRole={activeRole}
                onAddTraceReconciliation={handleAddTraceReconciliation}
                onInspectProvenance={(title, subtitle, provenance) =>
                  setInspectedRecord({ title, subtitle, provenance })
                }
              />
            )}
          </div>
        )}

        {/* 10. OPINION POLLS — Strict Epistemic Separation from EIOS Assessments & Social Media */}
        {activeSection === 'polls' && (
          <OpinionPollsView
            traceItems={traceItems}
            asOfTimestamp={asOfTimestamp}
            onNavigateForecasts={() => navigateToSection('forecasts')}
            onNavigateLiveIntelligence={() => {
              setIntelligenceSubView('SOCIAL_GROUND');
              navigateToSection('intelligence');
            }}
          />
        )}

        {/* 11. RESEARCH & ANALYSIS — Missing Info Dashboard, Volatility Command, Knowledge Graph & Connectors */}
        {activeSection === 'research' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 w-fit text-xs">
              {(
                [
                  { id: 'MISSING_INFO', label: 'Missing Information Audit' },
                  { id: 'GLOBAL_BENCHMARK', label: 'Global Benchmark & Expansion' },
                  { id: 'COMMAND', label: 'National Volatility & Command' },
                  { id: 'DEMOGRAPHY_KG', label: 'Demography & Knowledge Graph' },
                  { id: 'COVERAGE_ATLAS', label: 'Source Connectors & Coverage' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setResearchSubView(tab.id)}
                  className={`px-3 py-1.5 rounded font-semibold transition-colors ${
                    researchSubView === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {researchSubView === 'MISSING_INFO' && (
              <MissingInfoDashboardPanel
                constituencies={nationalConstituencies}
                tasks={missingInfoTasks}
                onUpdateTasks={setMissingInfoTasks}
                onOpenConstituencyProfile={(constituencyId) => {
                  const found = nationalConstituencies.find((c) => c.id === constituencyId);
                  if (found) handleOpenConstituencyFromRegistry(found);
                }}
                onEnrichSingleConstituency={(constituencyId) =>
                  handleEnrichSingleConstituency(constituencyId, 'ALL')
                }
              />
            )}

            {researchSubView === 'GLOBAL_BENCHMARK' && <GlobalBenchmarkHubView />}

            {researchSubView === 'COMMAND' && (
              <CommandCentreView
                jurisdictions={jurisdictions}
                electionCycles={electionCycles}
                dossiers={dossiers}
                traceItems={traceItems}
                sources={sources}
                whatChanged={whatChanged}
                newsPipeline={newsPipeline}
                selectedStateCode={selectedStateCode}
                onSelectStateScope={setSelectedStateCode}
                isPulsing={isPulsing}
                pulseCount={pulseCount}
                pollingInterval={pollingInterval}
                onChangePollingInterval={setPollingInterval}
                onTriggerPulse={handleTriggerPulse}
                onOpenConstituencyEncyclopedia={handleOpenDeepConstituency}
                onOpenPersonalityProfile={handleOpenPersonalityProfile}
                onInspectProvenance={(title, subtitle, provenance) =>
                  setInspectedRecord({ title, subtitle, provenance })
                }
                onNavigateTab={(tab) => handleLegacyWorkspaceNavigate(tab)}
                constituencies={nationalConstituencies}
                onEnrichSingleConstituency={handleEnrichSingleConstituency}
              />
            )}

            {researchSubView === 'DEMOGRAPHY_KG' && (
              <InstitutionalV2KnowledgeView
                dossiers={dossiers}
                documents={documents}
                traceItems={traceItems}
                onInspectProvenance={(title, subtitle, provenance) =>
                  setInspectedRecord({ title, subtitle, provenance })
                }
              />
            )}

            {researchSubView === 'COVERAGE_ATLAS' && (
              <AtlasCoverageSourcesView
                jurisdictions={jurisdictions}
                sources={sources}
                onTriggerPulse={handleTriggerPulse}
                isPulsing={isPulsing}
                constituencies={nationalConstituencies}
                onOpenConstituencyDossier={() => {
                  setCoreSixModule('CONSTITUENCIES');
                  setConstituencySubView('REGISTRY_4666');
                  setActiveSection('constituencies');
                }}
              />
            )}
          </div>
        )}

        {/* 12. FORECASTS — Conditional Scenario & Sensitivity Lab */}
        {activeSection === 'forecasts' && (
          <ScenarioDocumentGovernanceView
            mode="scenario"
            dossiers={dossiers}
            documents={documents}
            auditEvents={auditEvents}
            activeRole={activeRole}
            onRunScenarioServer={handleRunScenarioServer}
            onSubmitOcrCorrection={handleSubmitOcrCorrection}
            onInspectProvenance={(title, subtitle, provenance) =>
              setInspectedRecord({ title, subtitle, provenance })
            }
          />
        )}

        {/* 13. SOURCES & METHODOLOGY — Public Transparency & Governance */}
        {activeSection === 'methodology' && (
          <SourcesAndMethodologyView
            sources={sources}
            constituencies={nationalConstituencies}
            asOfTimestamp={asOfTimestamp}
          />
        )}
          </Suspense>
        </EiosErrorBoundary>
      </main>

      {/* Clean Institutional Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              EIOS — Election Intelligence Operating System
            </div>
            <div>
              Non-partisan political knowledge archive &amp; electoral research platform · Data
              baseline: {asOfTimestamp.slice(0, 10)} · DPDP &amp; RP Act 1950/1951 compliant
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateToSection('methodology')}
              className="hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4"
            >
              Sources &amp; Methodology
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('india')}
              className="hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4"
            >
              India Atlas
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('states')}
              className="hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4"
            >
              36 States &amp; UTs
            </button>
            <button
              type="button"
              onClick={() => navigateToSection('research')}
              className="hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4"
            >
              Missing Data Audit
            </button>
          </div>
        </div>
      </footer>

      <ProvenanceDrawerModal
        title={inspectedRecord?.title || ''}
        subtitle={inspectedRecord?.subtitle}
        provenance={inspectedRecord?.provenance || null}
        onClose={() => setInspectedRecord(null)}
      />
    </div>
  );
}
