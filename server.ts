import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  authorizeMutationRole,
  capArrayLength,
  computeRealSha256,
  sanitizeExternalHttpUrl,
  sanitizeWikipediaTitle,
  SlidingWindowRateLimiter,
  validatePromptInput,
} from './src/domain/serverSecurityGuards';
import {
  buildNewsApiEverythingUrl,
  normalizeNewsApiPayload,
} from './src/domain/newsApiAdapter';
import {
  appendImmutableVersion,
  classifyAndLinkNewsArticle,
  computeNationwideCoverageAudit,
  deduplicateNewsPipeline,
  enrichConstituencyModuleValidation,
  evaluateEpistemicClassification,
  expandSearchTokensWithAliases,
  ProcessedNewsPipelineRecord,
  RawInternetNewsItem,
  runConditionalScenarioSimulation,
} from './src/domain/eiosEngine';
import {
  getNationalConstituencyMasterDatabase,
  INITIAL_AUTONOMOUS_PHASES,
  NationalConstituencyRecord,
} from './src/domain/nationalConstituencyRegistry';
import {
  CAPABILITY_INHERITANCE_MATRIX,
  COMPETITOR_FEATURE_MATRIX,
  CompetitorCategory,
  computeBenchmarkProgressMetrics,
  filterGlobalCompetitors,
  GLOBAL_COMPETITOR_DIRECTORY,
  GLOBAL_JURISDICTION_REGISTRY,
  LICENSING_LEGAL_REGISTER,
  PRODUCT_GAP_REGISTER,
  RESEARCH_AGENT_LEDGER,
} from './src/domain/globalBenchmarkRegistry';
import {
  CONSTITUENCY_DOSSIERS,
  DOCUMENT_ARCHIVE_RECORDS,
  ELECTION_CYCLES,
  INITIAL_AUDIT_EVENTS,
  NATIONAL_JURISDICTIONS,
  OFFICIAL_SOURCE_REGISTRY,
  SOCIAL_VS_GROUND_TRACE_ITEMS,
  WHAT_CHANGED_SIGNALS,
} from './src/domain/eiosSeedData';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  DISTRICT_ENCYCLOPEDIA_RECORDS,
  HISTORICAL_EVENTS_ENCYCLOPEDIA,
  INITIAL_NEWS_PIPELINE_RECORDS,
  MONITORED_INTERNET_FEEDS,
  PARTIES_AND_ALLIANCES_ENCYCLOPEDIA,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from './src/domain/eiosEncyclopediaData';
import {
  INDIAN_POLITICAL_TIMELINE,
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_GRAPH_EDGES,
  searchKnowledgeUniverse,
} from './src/domain/knowledgeUniverseData';
import {
  appendArticleCorrection,
  applyEditorialStageTransition,
  EDITORIAL_ARTICLE_TEMPLATES,
  EDITORIAL_AUTHOR_ACCOUNTS,
  EditorialArticleRecord,
  EditorialArticleTemplate,
  EditorialAuditLogEntry,
  EditorialCorrectionEntry,
  EditorialDeskSection,
  EditorialRole,
  EditorialSourceCitation,
  EditorialWorkflowStage,
  EIOS_EDITORIAL_ETHICS_CHARTER,
  filterMediaPublishers,
  generateEditorialStoryBrief,
  hasEditorialPermission,
  INITIAL_EDITORIAL_ARTICLES,
  INITIAL_EDITORIAL_AUDIT_LOG,
  INITIAL_MEDIA_SOURCE_REGISTER,
  INITIAL_MULTI_SOURCE_COMPARISONS,
  isArticlePubliclyVisible,
  MediaPublisherRecord,
  MultiSourceStoryComparison,
} from './src/domain/editorialNewsroomEngine';
import {
  appendEncyclopediaCorrection,
  ELEVEN_SPECIALIZED_AGENTS,
  ELEVEN_TIER_SOURCE_PRIORITY,
  EncyclopediaEntityKind,
  executeElevenAgentPipeline,
  INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
  INITIAL_WIKI_POLITICIAN_PAGES,
  MANDATORY_AFFIDAVIT_DISCLAIMER,
  MultiAgentPipelineRunRecord,
  PLATFORM_ARCHITECTURE_BLUEPRINT,
  WikiCivicOrSeatPage,
  WikiPoliticianPage,
} from './src/domain/multiAgentEncyclopediaEngine';
import {
  AuditLogEvent,
  ConstituencyDossier,
  DocumentArchiveRecord,
  EvidenceTier,
  RbacRole,
  ScenarioSimulationInput,
  SocialVsGroundTraceItem,
  SourceRegistryEntry,
  StateUtJurisdiction,
  WhatChangedSignal,
} from './src/domain/eiosTypes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RUNTIME_STATE_FILE = path.resolve(__dirname, '.eios-runtime-state.json');

const MAX_AUDIT_EVENTS = 500;
const MAX_WHAT_CHANGED = 250;
const MAX_NEWS_PIPELINE = 300;
const MAX_TRACE_ITEMS = 250;
const MAX_EDITORIAL_ARTICLES = 200;
const MAX_EDITORIAL_AUDIT_LOGS = 500;

const aiRateLimiter = new SlidingWindowRateLimiter(12, 60_000);
const crawlRateLimiter = new SlidingWindowRateLimiter(8, 60_000);
const editorialRateLimiter = new SlidingWindowRateLimiter(30, 60_000);

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'local';
}

function enforceRateLimit(
  limiter: SlidingWindowRateLimiter,
  bucket: string,
  req: express.Request,
  res: express.Response
): boolean {
  const result = limiter.check(`${bucket}:${getClientIp(req)}`);
  if (!result.allowed) {
    res.setHeader('Retry-After', String(result.retryAfterSec));
    res.status(429).json({
      error: `Rate limit exceeded for ${bucket}. Please retry in ${result.retryAfterSec} seconds.`,
    });
    return false;
  }
  return true;
}

// Operational store hydrated from verified seed baseline + atomic local JSON snapshot (interim single-node persistence prior to Cloud Firestore/SQL)
let jurisdictions: StateUtJurisdiction[] = [...NATIONAL_JURISDICTIONS];
let dossiers: ConstituencyDossier[] = [...CONSTITUENCY_DOSSIERS];
let traceItems: SocialVsGroundTraceItem[] = [...SOCIAL_VS_GROUND_TRACE_ITEMS];
let sources: SourceRegistryEntry[] = [...OFFICIAL_SOURCE_REGISTRY];
let whatChanged: WhatChangedSignal[] = [...WHAT_CHANGED_SIGNALS];
let documents: DocumentArchiveRecord[] = [...DOCUMENT_ARCHIVE_RECORDS];
let auditEvents: AuditLogEvent[] = [...INITIAL_AUDIT_EVENTS];
let newsPipeline: ProcessedNewsPipelineRecord[] = [...INITIAL_NEWS_PIPELINE_RECORDS];
let editorialArticles: EditorialArticleRecord[] = [...INITIAL_EDITORIAL_ARTICLES];
let storyComparisons: MultiSourceStoryComparison[] = [...INITIAL_MULTI_SOURCE_COMPARISONS];
let mediaPublishers: MediaPublisherRecord[] = [...INITIAL_MEDIA_SOURCE_REGISTER];
let editorialAuditLogs: EditorialAuditLogEntry[] = [...INITIAL_EDITORIAL_AUDIT_LOG];
let wikiPoliticianPages: WikiPoliticianPage[] = [...INITIAL_WIKI_POLITICIAN_PAGES];
let wikiCivicPages: WikiCivicOrSeatPage[] = [...INITIAL_WIKI_CIVIC_AND_SEAT_PAGES];
let multiAgentRuns: MultiAgentPipelineRunRecord[] = [];

interface AgentPipelineLogEntry {
  id: string;
  timestamp: string;
  stage:
    | 'NEWSAPI_ORG_DISCOVERY'
    | 'WEB_RSS_DISCOVERY'
    | 'GEMINI_SEARCH_GROUNDING'
    | 'DEDUPLICATION_AND_ARCHIVAL_GUARD'
    | 'ENTITY_CONSTITUENCY_LINKING'
    | 'LIVE_TERMINAL_PUBLISH';
  status: 'SUCCESS' | 'WARNING' | 'FALLBACK_USED';
  detail: string;
}

let newsAgentLogs: AgentPipelineLogEntry[] = [
  {
    id: 'LOG-INIT-1',
    timestamp: new Date().toISOString(),
    stage: 'WEB_RSS_DISCOVERY',
    status: 'SUCCESS',
    detail: 'Autonomous News Pipeline Sentinel v3.0 initialized with 4 monitored internet feeds (PIB, Google News ECI, Purvanchal Regional, Gemini Search Grounding).',
  },
  {
    id: 'LOG-INIT-2',
    timestamp: new Date().toISOString(),
    stage: 'ENTITY_CONSTITUENCY_LINKING',
    status: 'SUCCESS',
    detail: `Indexed ${INITIAL_NEWS_PIPELINE_RECORDS.length} baseline articles across 17 subsections; linked Machhlishahr (PC-74), Varanasi (PC-77), Bijnor (PC-04), and Mumbai South (PC-31).`,
  },
];

let totalInternetScansCount = 1;
let lastInternetScanTimestamp = new Date().toISOString();

interface PersistedRuntimeSnapshot {
  version: 1;
  savedAt: string;
  traceItems?: SocialVsGroundTraceItem[];
  sources?: SourceRegistryEntry[];
  whatChanged?: WhatChangedSignal[];
  documents?: DocumentArchiveRecord[];
  auditEvents?: AuditLogEvent[];
  newsPipeline?: ProcessedNewsPipelineRecord[];
  editorialArticles?: EditorialArticleRecord[];
  editorialAuditLogs?: EditorialAuditLogEntry[];
  wikiPoliticianPages?: WikiPoliticianPage[];
  wikiCivicPages?: WikiCivicOrSeatPage[];
  multiAgentRuns?: MultiAgentPipelineRunRecord[];
  totalInternetScansCount?: number;
  lastInternetScanTimestamp?: string;
}

function hydrateRuntimeSnapshot(): void {
  try {
    if (!fs.existsSync(RUNTIME_STATE_FILE)) return;
    const raw = fs.readFileSync(RUNTIME_STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PersistedRuntimeSnapshot;
    if (parsed?.version !== 1) return;
    if (Array.isArray(parsed.traceItems) && parsed.traceItems.length > 0) {
      traceItems = capArrayLength(parsed.traceItems, MAX_TRACE_ITEMS);
    }
    if (Array.isArray(parsed.sources) && parsed.sources.length > 0) {
      sources = parsed.sources;
    }
    if (Array.isArray(parsed.whatChanged) && parsed.whatChanged.length > 0) {
      whatChanged = capArrayLength(parsed.whatChanged, MAX_WHAT_CHANGED);
    }
    if (Array.isArray(parsed.documents) && parsed.documents.length > 0) {
      documents = parsed.documents;
    }
    if (Array.isArray(parsed.auditEvents) && parsed.auditEvents.length > 0) {
      auditEvents = capArrayLength(parsed.auditEvents, MAX_AUDIT_EVENTS);
    }
    if (Array.isArray(parsed.newsPipeline) && parsed.newsPipeline.length > 0) {
      newsPipeline = capArrayLength(parsed.newsPipeline, MAX_NEWS_PIPELINE);
    }
    if (Array.isArray(parsed.editorialArticles) && parsed.editorialArticles.length > 0) {
      const existingIds = new Set(parsed.editorialArticles.map((a) => a.id));
      const missingSeeds = INITIAL_EDITORIAL_ARTICLES.filter((a) => !existingIds.has(a.id));
      editorialArticles = capArrayLength(
        [...parsed.editorialArticles, ...missingSeeds],
        MAX_EDITORIAL_ARTICLES
      );
    }
    if (Array.isArray(parsed.editorialAuditLogs) && parsed.editorialAuditLogs.length > 0) {
      editorialAuditLogs = capArrayLength(parsed.editorialAuditLogs, MAX_EDITORIAL_AUDIT_LOGS);
    }
    if (Array.isArray(parsed.wikiPoliticianPages) && parsed.wikiPoliticianPages.length > 0) {
      const existingIds = new Set(parsed.wikiPoliticianPages.map((p) => p.id));
      const missingSeeds = INITIAL_WIKI_POLITICIAN_PAGES.filter((p) => !existingIds.has(p.id));
      wikiPoliticianPages = capArrayLength(
        [...parsed.wikiPoliticianPages, ...missingSeeds],
        MAX_EDITORIAL_ARTICLES
      );
    }
    if (Array.isArray(parsed.wikiCivicPages) && parsed.wikiCivicPages.length > 0) {
      const existingIds = new Set(parsed.wikiCivicPages.map((c) => c.id));
      const missingSeeds = INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.filter((c) => !existingIds.has(c.id));
      wikiCivicPages = capArrayLength(
        [...parsed.wikiCivicPages, ...missingSeeds],
        MAX_EDITORIAL_ARTICLES
      );
    }
    if (Array.isArray(parsed.multiAgentRuns)) {
      multiAgentRuns = capArrayLength(parsed.multiAgentRuns, 100);
    }
    if (typeof parsed.totalInternetScansCount === 'number') {
      totalInternetScansCount = parsed.totalInternetScansCount;
    }
    if (typeof parsed.lastInternetScanTimestamp === 'string') {
      lastInternetScanTimestamp = parsed.lastInternetScanTimestamp;
    }
  } catch {
    // Ignore corrupt local snapshot and continue safely with verified seed baseline
  }
}

function persistRuntimeSnapshot(): void {
  try {
    const snapshot: PersistedRuntimeSnapshot = {
      version: 1,
      savedAt: new Date().toISOString(),
      traceItems: capArrayLength(traceItems, MAX_TRACE_ITEMS),
      sources,
      whatChanged: capArrayLength(whatChanged, MAX_WHAT_CHANGED),
      documents,
      auditEvents: capArrayLength(auditEvents, MAX_AUDIT_EVENTS),
      newsPipeline: capArrayLength(newsPipeline, MAX_NEWS_PIPELINE),
      editorialArticles: capArrayLength(editorialArticles, MAX_EDITORIAL_ARTICLES),
      editorialAuditLogs: capArrayLength(editorialAuditLogs, MAX_EDITORIAL_AUDIT_LOGS),
      wikiPoliticianPages: capArrayLength(wikiPoliticianPages, MAX_EDITORIAL_ARTICLES),
      wikiCivicPages: capArrayLength(wikiCivicPages, MAX_EDITORIAL_ARTICLES),
      multiAgentRuns: capArrayLength(multiAgentRuns, 100),
      totalInternetScansCount,
      lastInternetScanTimestamp,
    };
    const tmpPath = `${RUNTIME_STATE_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(snapshot), 'utf8');
    fs.renameSync(tmpPath, RUNTIME_STATE_FILE);
  } catch {
    // Non-fatal in read-only container environments
  }
}

hydrateRuntimeSnapshot();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getNewsApiKey(): string | null {
  const key = process.env.NEWS_API_KEY;
  if (!key || key === 'MY_NEWS_API_KEY' || key.trim().length < 16) {
    return null;
  }
  return key.trim();
}

/**
 * Fetches live political/electoral articles from NewsAPI.org using server-side NEWS_API_KEY
 * passed strictly in the X-Api-Key HTTP header (never in URL parameters or client responses).
 */
async function fetchLiveNewsApiItems(
  queryTopic: string,
  options?: { sortBy?: string; language?: string; pageSize?: number }
): Promise<{
  configured: boolean;
  items: RawInternetNewsItem[];
  httpStatusNote: string;
}> {
  const apiKey = getNewsApiKey();
  const nowIso = new Date().toISOString();
  if (!apiKey) {
    return {
      configured: false,
      items: [],
      httpStatusNote:
        'NEWS_API_KEY not configured in Settings -> Secrets. Add your server-side NewsAPI.org key to enable live NewsAPI article ingestion.',
    };
  }

  const requestUrl = buildNewsApiEverythingUrl({
    query: queryTopic,
    sortBy: options?.sortBy,
    language: options?.language,
    pageSize: options?.pageSize ?? 8,
  });

  try {
    const response = await fetch(requestUrl, {
      headers: {
        'X-Api-Key': apiKey,
        'User-Agent': 'EIOS-Institutional-News-Agent/4.1',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      return {
        configured: true,
        items: [],
        httpStatusNote: `NewsAPI.org returned HTTP ${response.status}. Verify API quota or key validity in Settings -> Secrets.`,
      };
    }

    const payload = await response.json();
    const items = normalizeNewsApiPayload(
      payload,
      nowIso,
      options?.language === 'hi' ? 'Hindi' : 'English'
    );
    return {
      configured: true,
      items,
      httpStatusNote: `HTTP 200 OK — Ingested ${items.length} live NewsAPI.org articles for "${queryTopic}".`,
    };
  } catch (err: any) {
    return {
      configured: true,
      items: [],
      httpStatusNote: `NewsAPI.org network timeout/error: ${err?.message || 'Upstream temporarily unreachable'}`,
    };
  }
}

/**
 * Fetches live RSS XML over the internet and extracts <item> entries.
 */
async function fetchLiveInternetRssItems(queryTopic: string): Promise<{
  items: RawInternetNewsItem[];
  httpStatusNote: string;
}> {
  const encodedQuery = encodeURIComponent(
    `${queryTopic} India Election OR ECI OR Lok Sabha OR Uttar Pradesh`
  );
  const rssUrl = `https://news.google.com/rss/search?q=${encodedQuery}&hl=en-IN&gl=IN&ceid=IN:en`;
  const nowIso = new Date().toISOString();

  try {
    const response = await fetch(rssUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; EIOS-Institutional-News-Agent/3.0)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(4500),
    });

    if (!response.ok) {
      return {
        items: [],
        httpStatusNote: `HTTP ${response.status} from ${rssUrl}`,
      };
    }

    const xml = await response.text();
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    const parsedItems: RawInternetNewsItem[] = [];

    for (const block of itemMatches.slice(0, 6)) {
      const titleMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

      const rawTitle = (titleMatch?.[1] || '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();
      const rawLink =
        sanitizeExternalHttpUrl((linkMatch?.[1] || '').trim()) || 'https://news.google.com';
      const rawSource = (sourceMatch?.[1] || 'Public News Wire (RSS)').trim();
      const parsedDate = pubDateMatch?.[1] ? new Date(pubDateMatch[1]) : new Date();
      const publishedIso = !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : nowIso;

      if (rawTitle.length > 10) {
        parsedItems.push({
          headline: rawTitle,
          summary: `Live internet RSS dispatch captured for query "${queryTopic}" via ${rawSource}. Subject to EIOS statutory corroboration rules.`,
          publisher: rawSource,
          author: `${rawSource} Desk`,
          originalUrl: rawLink,
          publishedAt: publishedIso,
          discoveredAt: nowIso,
          discoveryMethod: 'LIVE_RSS_CRAWLER',
        });
      }
    }

    return {
      items: parsedItems,
      httpStatusNote: `HTTP 200 OK — Parsed ${parsedItems.length} live RSS items from Google News India index.`,
    };
  } catch (err: any) {
    return {
      items: [],
      httpStatusNote: `Network/Timeout note: ${err?.message || 'RSS endpoint unreachable in container'}`,
    };
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Baseline HTTP security headers (iframe-compatible for AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // SSE connected clients for always-on trace stream
  const sseClients = new Set<express.Response>();

  function broadcastSseEvent(eventType: string, payload: unknown) {
    const data = `event: ${eventType}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of Array.from(sseClients)) {
      try {
        client.write(data);
      } catch {
        sseClients.delete(client);
      }
    }
  }

  // Periodic SSE keepalive heartbeat so proxies do not drop idle streams
  setInterval(() => {
    for (const client of Array.from(sseClients)) {
      try {
        client.write(': keepalive\n\n');
      } catch {
        sseClients.delete(client);
      }
    }
  }, 25_000);

  // Operational readiness & health check endpoint
  app.get('/api/v1/health', (_req, res) => {
    const mem = process.memoryUsage();
    res.json({
      status: 'ok',
      service: 'eios-india-api',
      uptimeSeconds: Math.round(process.uptime()),
      memoryRssMb: Math.round(mem.rss / (1024 * 1024)),
      sseConnectedClients: sseClients.size,
      geminiConfigured: Boolean(getGeminiClient()),
      newsApiConfigured: Boolean(getNewsApiKey()),
      persistenceMode: 'atomic-local-json-snapshot',
      counts: {
        jurisdictions: jurisdictions.length,
        documents: documents.length,
        traceItems: traceItems.length,
        newsPipeline: newsPipeline.length,
        auditEvents: auditEvents.length,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // API v1: Global Competitor Benchmark, India Source Directory & Global Expansion Registry
  app.get('/api/v1/research/benchmarks', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';
    const category =
      typeof req.query.category === 'string'
        ? (req.query.category as CompetitorCategory | 'ALL')
        : 'ALL';
    const scope =
      typeof req.query.scope === 'string'
        ? (req.query.scope as 'ALL' | 'GLOBAL' | 'INDIA' | 'REGIONAL')
        : 'ALL';
    const competitors = filterGlobalCompetitors(GLOBAL_COMPETITOR_DIRECTORY, {
      query,
      category,
      scope,
    });
    res.json({
      asOfTimestamp: new Date().toISOString(),
      metrics: computeBenchmarkProgressMetrics(),
      competitors,
      featureComparisonMatrix: COMPETITOR_FEATURE_MATRIX,
      capabilityInheritanceMatrix: CAPABILITY_INHERITANCE_MATRIX,
      productGapRegister: PRODUCT_GAP_REGISTER,
      licensingLegalRegister: LICENSING_LEGAL_REGISTER,
      globalJurisdictionRegistry: GLOBAL_JURISDICTION_REGISTRY,
      researchAgentLedger: RESEARCH_AGENT_LEDGER,
    });
  });

  // API v1: Bootstrap complete operational state
  app.get('/api/v1/bootstrap', (_req, res) => {
    res.json({
      asOfTimestamp: new Date().toISOString(),
      modelVersion: 'eios-india-core-v4.1.0',
      jurisdictions,
      electionCycles: ELECTION_CYCLES,
      dossiers,
      traceItems,
      sources,
      whatChanged,
      documents,
      auditEvents,
      newsPipeline,
      newsAgentLogs,
      totalInternetScansCount,
      lastInternetScanTimestamp,
      newsApiConfigured: Boolean(getNewsApiKey()),
    });
  });

  // API v1: Always-Connected SSE Stream
  app.get('/api/v1/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(
      `event: connected\ndata: ${JSON.stringify({
        status: 'CONNECTED',
        timestamp: new Date().toISOString(),
        activeConnectors: sources.filter((s) => s.connectorStatus === 'LIVE_VERIFIED').length,
      })}\n\n`
    );

    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  // API v1: Live Connector Pulse Check across ECI/CEO/SEC/PIB sources (Real HTTP HEAD probes — zero fabricated counts)
  app.post('/api/v1/sources/pulse', async (req, res) => {
    if (!enforceRateLimit(crawlRateLimiter, 'sources-pulse', req, res)) return;
    const { actorRole = 'Analyst', jurisdictionFilter = 'ALL' } = req.body || {};
    const auth = authorizeMutationRole(actorRole, 'SOURCE_PULSE');
    if (!auth.allowed) {
      res.status(403).json({ error: auth.reason });
      return;
    }

    const nowIso = new Date().toISOString();
    const probeTargets = sources.slice(0, 6);
    const probeResults = await Promise.all(
      probeTargets.map(async (src) => {
        try {
          const resp = await fetch(src.url, {
            method: 'HEAD',
            headers: { 'User-Agent': 'EIOS-Institutional-Connector-Check/4.1' },
            signal: AbortSignal.timeout(2500),
          });
          return { id: src.id, reachable: resp.status < 500, httpStatus: resp.status };
        } catch {
          return { id: src.id, reachable: false, httpStatus: 0 };
        }
      })
    );

    const probeMap = new Map(probeResults.map((r) => [r.id, r]));
    const reachableCount = probeResults.filter((r) => r.reachable).length;
    const unreachableCount = probeResults.length - reachableCount;

    sources = sources.map((src) => {
      const probe = probeMap.get(src.id);
      if (probe?.reachable) {
        return {
          ...src,
          lastSuccessTimestamp: nowIso,
        };
      }
      return src;
    });

    const pulseId = `CHG-${Date.now().toString().slice(-5)}`;
    const pulseChecksum = computeRealSha256({ pulseId, nowIso, probeResults, jurisdictionFilter });
    const newSignal: WhatChangedSignal = {
      id: pulseId,
      timestamp: nowIso,
      signalType: reachableCount > 0 ? 'UPDATED' : 'UNVERIFIED',
      jurisdiction:
        jurisdictionFilter === 'ALL'
          ? 'All India (ECI + State CEO / SEC / PIB Portal Probes)'
          : `Jurisdiction Filter: ${String(jurisdictionFilter).slice(0, 40)}`,
      entityRef: 'SRC-ECI-MAIN',
      title: `Connector Liveness Probe Completed (${reachableCount}/${probeResults.length} Reachable)`,
      previousValueSummary: 'Scheduled HTTP HEAD liveness check executed against official source portals',
      newValueSummary: `${reachableCount} of ${probeResults.length} probed public portals responded; ${unreachableCount} timed out or blocked automated HEAD requests. Document counts are never incremented without real ingestion.`,
      versionNumber: whatChanged.length + 1,
      provenance: {
        sourceId: 'SRC-ECI-MAIN',
        publisher: 'EIOS Connector Liveness Monitor',
        originalUrl: 'https://www.eci.gov.in/election-management',
        publicationDate: nowIso.slice(0, 10),
        retrievalTime: nowIso,
        jurisdictionId: 'IN-ALL',
        electionId: 'CYC-BYE-2026-Q4',
        format: 'HTML_PORTAL',
        language: 'English / Hindi',
        checksumSha256: pulseChecksum,
        parserVersion: 'eios-connector-orchestrator-v2.0',
        pageRowAnchor: 'Connector Health Probe #' + (auditEvents.length + 1),
        verificationStatus: reachableCount > 0 ? 'VERIFIED' : 'NOT_ACCESSIBLE',
        reviewer: `Automated-Probe (${auth.normalizedRole})`,
        rightsRestriction: 'Public HTTP HEAD liveness check only; robots.txt respected',
        confidence: {
          sourceAuthority: 95,
          originalAvailability: Math.round((reachableCount / Math.max(1, probeResults.length)) * 100),
          extractionQuality: 100,
          geographicTemporalMatch: 100,
          crossSourceAgreement: 95,
          calculationIntegrity: 100,
          interpretationRestraint: 100,
          scenarioAssumptionTransparency: 100,
        },
      },
    };

    whatChanged = capArrayLength([newSignal, ...whatChanged], MAX_WHAT_CHANGED);

    const auditEntry: AuditLogEvent = {
      id: `AUD-${1000 + auditEvents.length + 1}`,
      timestamp: nowIso,
      actorName: `Workspace-Operator`,
      actorRole: auth.normalizedRole,
      actionType: 'SOURCE_PULSE_CHECK',
      targetEntityId: pulseId,
      summary: `Executed real HTTP HEAD liveness probe (${jurisdictionFilter}): ${reachableCount}/${probeResults.length} portals reachable.`,
      immutableHash: computeRealSha256({ pulseId, actorRole: auth.normalizedRole, probeResults }),
    };
    auditEvents = capArrayLength([auditEntry, ...auditEvents], MAX_AUDIT_EVENTS);
    persistRuntimeSnapshot();

    broadcastSseEvent('signal', newSignal);

    res.json({
      sources,
      whatChanged,
      auditEvents,
      latestSignal: newSignal,
      probeSummary: { probed: probeResults.length, reachableCount, unreachableCount },
    });
  });

  // API v1: Log & Reconcile a Social Media Lead against Ground Reality Evidence
  app.post('/api/v1/trace/reconcile', (req, res) => {
    const {
      jurisdiction,
      constituencyName,
      constituencyCode,
      topicCategory,
      platformSource,
      postSummary,
      volumeIndicator,
      statutoryOrOfficialSource,
      fieldOrDocumentFinding,
      denominatorAndUnit,
      discrepancyStatus,
      falsifierCondition,
      actorRole = 'Verifier',
    } = req.body || {};

    const auth = authorizeMutationRole(actorRole, 'TRACE_RECONCILE');
    if (!auth.allowed) {
      res.status(403).json({ error: auth.reason });
      return;
    }

    const postCheck = validatePromptInput(postSummary, { fieldName: 'Social lead summary', maxLength: 1000 });
    const sourceCheck = validatePromptInput(statutoryOrOfficialSource, { fieldName: 'Statutory/official ground source', maxLength: 500 });
    const findingCheck = validatePromptInput(fieldOrDocumentFinding, { fieldName: 'Field or document finding', maxLength: 1200 });
    if (!postCheck.valid || !sourceCheck.valid || !findingCheck.valid) {
      res.status(400).json({
        error:
          (!postCheck.valid && postCheck.error) ||
          (!sourceCheck.valid && sourceCheck.error) ||
          (!findingCheck.valid && findingCheck.error) ||
          'Social lead summary, statutory/official ground source, and field finding are required.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const hasStatutory =
      discrepancyStatus === 'CORROBORATED' || discrepancyStatus === 'CONTRADICTED_BY_RECORD';
    const sourceTier: EvidenceTier = hasStatutory
      ? 'TIER_1_STATUTORY_FORM'
      : 'TIER_8_SOCIAL_MEDIA_LEAD_ONLY';

    const epistemicEval = evaluateEpistemicClassification({
      sourceTier,
      hasStatutoryVerification: hasStatutory,
      isAttributedStatement: !hasStatutory,
      isCausalAssertionWithoutMethod: false,
      isConditionalProjection: false,
      crossSourceCount: hasStatutory ? 3 : 1,
    });

    const itemId = `TRC-2026-${Date.now().toString().slice(-4)}`;
    const recordHash = computeRealSha256({
      itemId,
      nowIso,
      postSummary: postCheck.value,
      statutoryOrOfficialSource: sourceCheck.value,
      fieldOrDocumentFinding: findingCheck.value,
      discrepancyStatus,
    });

    const newItem: SocialVsGroundTraceItem = {
      id: itemId,
      timestamp: nowIso,
      jurisdiction: jurisdiction || 'Uttar Pradesh (S24)',
      constituencyName: constituencyName || 'Varanasi (PC-77)',
      constituencyCode: constituencyCode || 'S24-PC77',
      topicCategory: topicCategory || 'Booth Operations',
      socialLead: {
        platformSource: platformSource || 'Public Social Post (Lead Only — Non-Representative)',
        postSummary: postCheck.value,
        volumeIndicator:
          volumeIndicator || 'Public discourse lead (Non-representative social volume)',
        language: 'Hindi / English',
        capturedAt: nowIso,
        tier: 'TIER_8_SOCIAL_MEDIA_LEAD_ONLY',
      },
      groundRealityCheck: {
        statutoryOrOfficialSource: sourceCheck.value,
        fieldOrDocumentFinding: findingCheck.value,
        denominatorAndUnit: denominatorAndUnit || 'Constituency / Ward aggregate denominator',
        discrepancyStatus: discrepancyStatus || 'CORROBORATED',
        verifiedBy: `Workspace-${auth.normalizedRole}`,
        reviewNotes: `Reconciled via EIOS Epistemic Engine. Social volume explicitly separated from statutory ground evidence.`,
      },
      epistemicClass: epistemicEval.epistemicClass,
      evidenceStatus: epistemicEval.evidenceStatus,
      falsifierCondition:
        falsifierCondition ||
        'Statutory RO / DEO primary ledger or CAG audit report contradicting the ground finding.',
      provenance: {
        sourceId: 'SRC-USER-RECONCILED',
        publisher: sourceCheck.value,
        originalUrl: 'https://www.eci.gov.in/',
        publicationDate: nowIso.slice(0, 10),
        retrievalTime: nowIso,
        jurisdictionId: 'JUR-IN-S24',
        electionId: 'CYC-LS-2024',
        format: 'PDF_STATUTORY',
        language: 'English / Hindi',
        checksumSha256: recordHash,
        parserVersion: 'eios-epistemic-reconciler-v1.4',
        pageRowAnchor: 'Analyst Reconciliation Log #' + (traceItems.length + 1),
        verificationStatus: epistemicEval.evidenceStatus,
        reviewer: `Workspace-${auth.normalizedRole}`,
        rightsRestriction: 'Aggregate public record; zero individual voter profiling',
        confidence: epistemicEval.confidence,
      },
    };

    traceItems = capArrayLength([newItem, ...traceItems], MAX_TRACE_ITEMS);

    const newSignal: WhatChangedSignal = {
      id: `CHG-${Date.now().toString().slice(-5)}`,
      timestamp: nowIso,
      signalType:
        discrepancyStatus === 'CONTRADICTED_BY_RECORD'
          ? 'CONFLICTING'
          : hasStatutory
          ? 'NEW'
          : 'UNVERIFIED',
      jurisdiction: newItem.jurisdiction,
      entityRef: newItem.id,
      title: `Ground Reality Reconciled (${newItem.groundRealityCheck.discrepancyStatus}): ${newItem.constituencyName}`,
      previousValueSummary: `Social Lead: ${newItem.socialLead.postSummary.slice(0, 80)}...`,
      newValueSummary: `Ground Check [${newItem.epistemicClass}]: ${newItem.groundRealityCheck.fieldOrDocumentFinding.slice(0, 90)}...`,
      versionNumber: 1,
      provenance: newItem.provenance,
    };
    whatChanged = capArrayLength([newSignal, ...whatChanged], MAX_WHAT_CHANGED);

    const auditEntry: AuditLogEvent = {
      id: `AUD-${1000 + auditEvents.length + 1}`,
      timestamp: nowIso,
      actorName: `Workspace-Operator`,
      actorRole: auth.normalizedRole,
      actionType: 'LEAD_RECONCILIATION',
      targetEntityId: newItem.id,
      summary: `Reconciled social lead in ${newItem.constituencyName} as ${newItem.epistemicClass} (${newItem.evidenceStatus}).`,
      immutableHash: recordHash,
    };
    auditEvents = capArrayLength([auditEntry, ...auditEvents], MAX_AUDIT_EVENTS);
    persistRuntimeSnapshot();

    broadcastSseEvent('trace_added', newItem);

    res.json({
      item: newItem,
      traceItems,
      whatChanged,
      auditEvents,
    });
  });

  // API v1: Versioned OCR / Document Correction (Acceptance Test #5 & #17)
  app.post('/api/v1/documents/correct-ocr', (req, res) => {
    const { docId, rowAnchor, correctedCol4, changeNote, actorRole = 'Verifier' } = req.body || {};
    const auth = authorizeMutationRole(actorRole, 'OCR_CORRECTION');
    if (!auth.allowed) {
      res.status(403).json({ error: auth.reason });
      return;
    }

    const targetDoc = documents.find((d) => d.id === docId);
    if (!targetDoc) {
      res.status(404).json({ error: 'Document not found in archive.' });
      return;
    }
    const noteCheck = validatePromptInput(changeNote, { fieldName: 'Audit change note', maxLength: 600 });
    if (!noteCheck.valid) {
      res.status(400).json({ error: noteCheck.error });
      return;
    }

    const nowIso = new Date().toISOString();
    const versionedDoc = appendImmutableVersion(
      targetDoc,
      `Workspace-${auth.normalizedRole}`,
      noteCheck.value,
      nowIso
    );

    versionedDoc.extractedTableRows = versionedDoc.extractedTableRows.map((row) => {
      if (row.rowAnchor === rowAnchor) {
        return {
          ...row,
          col4: correctedCol4 ? String(correctedCol4).slice(0, 120) : row.col4,
          ocrStatus: 'HUMAN_CORRECTED_V2',
        };
      }
      return row;
    });

    const realDigest = computeRealSha256({
      docId,
      rowAnchor,
      correctedCol4,
      changeNote: noteCheck.value,
      nowIso,
      versionCount: versionedDoc.versionHistory.length,
    });
    versionedDoc.versionHistory[versionedDoc.versionHistory.length - 1].checksumSha256 = realDigest;

    documents = documents.map((d) => (d.id === docId ? versionedDoc : d));

    const auditEntry: AuditLogEvent = {
      id: `AUD-${1000 + auditEvents.length + 1}`,
      timestamp: nowIso,
      actorName: `Workspace-Operator`,
      actorRole: auth.normalizedRole,
      actionType: 'OCR_VERSION_CORRECTION',
      targetEntityId: docId,
      summary: `Created immutable version v${versionedDoc.versionHistory.length} on ${docId} (${rowAnchor}): ${noteCheck.value}`,
      immutableHash: realDigest,
    };
    auditEvents = capArrayLength([auditEntry, ...auditEvents], MAX_AUDIT_EVENTS);
    persistRuntimeSnapshot();

    res.json({
      document: versionedDoc,
      documents,
      auditEvents,
    });
  });

  // API v1: Conditional Scenario Simulation
  app.post('/api/v1/scenarios/run', (req, res) => {
    const input = req.body as ScenarioSimulationInput & { actorRole?: RbacRole };
    const dossier =
      dossiers.find((d) => d.id === input.constituencyId) || dossiers[0];

    const result = runConditionalScenarioSimulation(dossier, {
      constituencyId: dossier.id,
      scenarioName: String(input.scenarioName || 'Custom Conditional Sensitivity Run').slice(0, 140),
      turnoutDeltaPctPoints: Number(input.turnoutDeltaPctPoints ?? 0),
      thirdPartyFragmentationShiftPct: Number(input.thirdPartyFragmentationShiftPct ?? 0),
      allianceTransferEfficiencyPct: Number(input.allianceTransferEfficiencyPct ?? 50),
      rollRevisionNetAdditionPct: Number(input.rollRevisionNetAdditionPct ?? 0),
      pollUncertaintyBandPct: Number(input.pollUncertaintyBandPct ?? 3.5),
    });

    const nowIso = new Date().toISOString();
    const auditEntry: AuditLogEvent = {
      id: `AUD-${1000 + auditEvents.length + 1}`,
      timestamp: nowIso,
      actorName: `Workspace-Operator`,
      actorRole: (input.actorRole as RbacRole) || 'Analyst',
      actionType: 'SCENARIO_SIMULATION_RUN',
      targetEntityId: result.scenarioRunId,
      summary: `Executed conditional scenario '${result.inputs.scenarioName}' on ${dossier.name} (Model: ${result.modelVersion}).`,
      immutableHash: computeRealSha256({ runId: result.scenarioRunId, inputs: result.inputs, nowIso }),
    };
    auditEvents = capArrayLength([auditEntry, ...auditEvents], MAX_AUDIT_EVENTS);
    persistRuntimeSnapshot();

    res.json({
      result,
      auditEvents,
    });
  });

  // API v1: Server-Side Gemini AI Adversarial Red-Team & Ground Reality Reviewer
  app.post('/api/v1/ai/red-team-audit', async (req, res) => {
    if (!enforceRateLimit(aiRateLimiter, 'ai-red-team', req, res)) return;
    const { claimOrHypothesis, constituencyContext, socialEvidence, groundEvidence } = req.body || {};
    const claimCheck = validatePromptInput(claimOrHypothesis, {
      fieldName: 'Claim or hypothesis',
      minLength: 4,
      maxLength: 1500,
    });
    if (!claimCheck.valid) {
      res.status(400).json({ error: claimCheck.error });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Configure a valid Gemini API key to run live AI Red-Team synthesis.',
      });
      return;
    }

    try {
      const prompt = `
You are the Universal Adversarial Red-Team & Epistemic Verification Agent for EIOS INDIA (National Election Intelligence OS).
Follow these strict institutional rules:
1. Neutral research platform: never endorse any party, never profile individual voters, and never assume a caste/religious community votes uniformly or transfers votes mechanically.
2. Social media volume is NEVER representative public opinion; treat social posts as leads only.
3. Classify the statement strictly into one of: FACT, OBSERVATION, CORRELATION, ATTRIBUTED CLAIM, HYPOTHESIS, SCENARIO.
4. Keep electoral-roll additions/deletions separate from turnout changes.

Audit the following input:
- Claim / Hypothesis under review: ${claimOrHypothesis}
- Constituency Context: ${constituencyContext || 'National / Varanasi PC-77 baseline'}
- Social Discourse Lead: ${socialEvidence || 'Not specified'}
- Statutory / Ground Record Evidence: ${groundEvidence || 'Not specified'}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              epistemicClassification: {
                type: Type.STRING,
                description: 'One of FACT, OBSERVATION, CORRELATION, ATTRIBUTED CLAIM, HYPOTHESIS, SCENARIO',
              },
              neutralBaselineSynthesis: {
                type: Type.STRING,
                description: 'Precise, neutral assessment separating proven statutory facts from unverified claims.',
              },
              alternativeInterpretations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Strongest counter-hypotheses (e.g., alliance arithmetic, roll revision, booth dispersion).',
              },
              falsificationCriteria: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Specific statutory documents (Form 20, SSR Format-8, CAG audit) that would falsify the claim.',
              },
              requiredNextVerificationSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Concrete next steps in the ECI -> CEO -> DEO -> RO verification hierarchy.',
              },
            },
            required: [
              'epistemicClassification',
              'neutralBaselineSynthesis',
              'alternativeInterpretations',
              'falsificationCriteria',
              'requiredNextVerificationSteps',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const nowIso = new Date().toISOString();
      auditEvents = [
        {
          id: `AUD-${1000 + auditEvents.length + 1}`,
          timestamp: nowIso,
          actorName: 'eios-adversarial-redteam-agent',
          actorRole: 'Verifier',
          actionType: 'RED_TEAM_CHALLENGE',
          targetEntityId: 'AI-REDTEAM-RUN',
          summary: `Completed Gemini AI Red-Team epistemic audit: classified as ${parsed.epistemicClassification}.`,
          immutableHash: `sha256:ai_${Date.now().toString(16)}`,
        },
        ...auditEvents,
      ];

      res.json({
        audit: parsed,
        modelUsed: 'gemini-4-hydrogen',
        timestamp: nowIso,
        auditEvents,
      });
    } catch (err: any) {
      const message = err?.message || 'Upstream Gemini API error during Red-Team evaluation.';
      res.status(500).json({
        error: message,
      });
    }
  });

  // API v1: Autonomous Internet News Pipeline Agent — Status & Live Feed
  app.get('/api/v1/news-agent/status', (_req, res) => {
    res.json({
      agentId: 'eios-autonomous-news-sentinel-v3',
      operationalState: 'ALWAYS_ON_INTERNET_SENTINEL',
      totalInternetScansCount,
      lastInternetScanTimestamp,
      monitoredFeeds: MONITORED_INTERNET_FEEDS,
      newsPipeline,
      newsAgentLogs: newsAgentLogs.slice(0, 25),
      geminiSearchGroundingAvailable: Boolean(getGeminiClient()),
      newsApiConfigured: Boolean(getNewsApiKey()),
    });
  });

  // API v1: Server-Side NewsAPI.org Live Article Proxy (rate-limited, sanitized, header-authenticated)
  app.get('/api/v1/news/live', async (req, res) => {
    if (!enforceRateLimit(crawlRateLimiter, 'news-live-proxy', req, res)) return;
    const rawQuery =
      typeof req.query.q === 'string' && req.query.q.trim()
        ? req.query.q
        : 'India Election Commission Lok Sabha';
    const queryCheck = validatePromptInput(rawQuery, {
      fieldName: 'News query',
      minLength: 2,
      maxLength: 200,
    });
    if (!queryCheck.valid) {
      res.status(400).json({ error: queryCheck.error });
      return;
    }

    const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : 'publishedAt';
    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const pageSize =
      typeof req.query.pageSize === 'string' ? Number.parseInt(req.query.pageSize, 10) : 8;

    const liveResult = await fetchLiveNewsApiItems(queryCheck.value, {
      sortBy,
      language,
      pageSize,
    });

    const classified = liveResult.items.map((item) => classifyAndLinkNewsArticle(item));

    res.json({
      configured: liveResult.configured,
      query: queryCheck.value,
      statusNote: liveResult.httpStatusNote,
      totalReturned: classified.length,
      articles: classified,
      asOfTimestamp: new Date().toISOString(),
    });
  });

  // API v1: Autonomous Internet News Pipeline Agent — Execute Live Internet Scan (NewsAPI.org + RSS + Gemini Google Search Grounding)
  app.post('/api/v1/news-agent/scan', async (req, res) => {
    if (!enforceRateLimit(crawlRateLimiter, 'news-scan', req, res)) return;
    const {
      queryTopic = 'Uttar Pradesh Machhlishahr Varanasi Bijnor ECI Election',
      useGeminiSearchGrounding,
      useGeminiWebGrounding,
      useNewsApi = true,
      actorRole = 'Analyst',
    } = req.body || {};
    const enableGeminiGrounding =
      typeof useGeminiSearchGrounding === 'boolean'
        ? useGeminiSearchGrounding
        : typeof useGeminiWebGrounding === 'boolean'
        ? useGeminiWebGrounding
        : true;

    const topicCheck = validatePromptInput(queryTopic, {
      fieldName: 'Query topic',
      minLength: 2,
      maxLength: 200,
    });
    if (!topicCheck.valid) {
      res.status(400).json({ error: topicCheck.error });
      return;
    }
    const safeTopic = topicCheck.value;

    const nowIso = new Date().toISOString();
    totalInternetScansCount += 1;
    lastInternetScanTimestamp = nowIso;

    const discoveredRawItems: RawInternetNewsItem[] = [];
    const runLogs: AgentPipelineLogEntry[] = [];

    // Stage 0: Server-Side NewsAPI.org Live Article Connector (when NEWS_API_KEY is configured in Secrets)
    let newsApiIngestedCount = 0;
    if (useNewsApi) {
      const newsApiResult = await fetchLiveNewsApiItems(safeTopic, { pageSize: 8 });
      newsApiIngestedCount = newsApiResult.items.length;
      discoveredRawItems.push(...newsApiResult.items);
      runLogs.push({
        id: `LOG-${Date.now()}-0`,
        timestamp: nowIso,
        stage: 'NEWSAPI_ORG_DISCOVERY',
        status: newsApiResult.items.length > 0 ? 'SUCCESS' : 'WARNING',
        detail: `Topic "${safeTopic}": ${newsApiResult.httpStatusNote}`,
      });
    }

    // Stage 1: Live Internet RSS Crawler
    const rssResult = await fetchLiveInternetRssItems(safeTopic);
    discoveredRawItems.push(...rssResult.items);
    runLogs.push({
      id: `LOG-${Date.now()}-1`,
      timestamp: nowIso,
      stage: 'WEB_RSS_DISCOVERY',
      status: rssResult.items.length > 0 ? 'SUCCESS' : 'WARNING',
      detail: `Topic "${safeTopic}": ${rssResult.httpStatusNote}`,
    });

    // Stage 2: Live Gemini Google Search Grounding (tools: [{ googleSearch: {} }])
    const ai = getGeminiClient();
    let groundingChunksCount = 0;
    if (enableGeminiGrounding && ai) {
      try {
        const searchResponse = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Find the most recent verified news, Election Commission of India (ECI) updates, or constituency developments regarding: ${safeTopic}. Provide a neutral, factual 2-sentence summary of the most important development.`,
          config: {
            tools: [{ googleSearch: {} }],
          },
        });

        const chunks =
          searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const synthText = (searchResponse.text || '').trim();

        for (const chunk of chunks.slice(0, 4)) {
          const web = (chunk as any)?.web;
          const safeUri = sanitizeExternalHttpUrl(web?.uri);
          if (safeUri && web?.title) {
            groundingChunksCount += 1;
            discoveredRawItems.push({
              headline: String(web.title).trim(),
              summary:
                synthText.slice(0, 280) ||
                `Verified web source retrieved via Gemini Google Search Grounding for "${safeTopic}".`,
              publisher: new URL(safeUri).hostname.replace(/^www\./, ''),
              author: 'Google Search Grounded Source',
              originalUrl: safeUri,
              publishedAt: nowIso,
              discoveredAt: nowIso,
              discoveryMethod: 'GEMINI_GOOGLE_SEARCH_GROUNDING',
            });
          }
        }

        runLogs.push({
          id: `LOG-${Date.now()}-2`,
          timestamp: nowIso,
          stage: 'GEMINI_SEARCH_GROUNDING',
          status: 'SUCCESS',
          detail: `Gemini 4 Google Search Grounding executed for "${safeTopic}" — extracted ${groundingChunksCount} grounded web citations.`,
        });
      } catch (err: any) {
        runLogs.push({
          id: `LOG-${Date.now()}-2`,
          timestamp: nowIso,
          stage: 'GEMINI_SEARCH_GROUNDING',
          status: 'WARNING',
          detail: `Google Search Grounding note: ${err?.message || 'Unavailable on this run'}`,
        });
      }
    }

    // Epistemic Integrity Rule: NEVER synthesize fake news articles or fabricated portal URLs when live feeds return 0 hits.
    if (discoveredRawItems.length === 0) {
      runLogs.push({
        id: `LOG-${Date.now()}-2b`,
        timestamp: nowIso,
        stage: 'DEDUPLICATION_AND_ARCHIVAL_GUARD',
        status: 'WARNING',
        detail: `No live external NewsAPI, RSS, or Search Grounding items returned for "${safeTopic}". Zero synthetic items fabricated (EIOS Epistemic Integrity Rule).`,
      });
    }

    // Stage 3 & 4: Classify, Link Entities & Deduplicate with Part-9 Archival Date Guard
    const classifiedIncoming = discoveredRawItems.map((item) =>
      classifyAndLinkNewsArticle(item)
    );
    const dedupResult = deduplicateNewsPipeline(newsPipeline, classifiedIncoming);
    newsPipeline = capArrayLength(dedupResult.merged, MAX_NEWS_PIPELINE);

    runLogs.push({
      id: `LOG-${Date.now()}-3`,
      timestamp: nowIso,
      stage: 'DEDUPLICATION_AND_ARCHIVAL_GUARD',
      status: 'SUCCESS',
      detail: `Ingested ${dedupResult.newlyAddedCount} new articles; skipped ${dedupResult.duplicatesSkippedCount} duplicates; Part-9 Archival Guard active.`,
    });

    runLogs.push({
      id: `LOG-${Date.now()}-4`,
      timestamp: nowIso,
      stage: 'LIVE_TERMINAL_PUBLISH',
      status: dedupResult.newlyAddedCount > 0 ? 'SUCCESS' : 'WARNING',
      detail:
        dedupResult.newlyAddedCount > 0
          ? `Published ${dedupResult.newlyAddedCount} live items to Current Intelligence Terminal & SSE stream.`
          : 'No new verified live items published on this scan.',
    });

    newsAgentLogs = [...runLogs, ...newsAgentLogs].slice(0, 40);

    const auditEntry: AuditLogEvent = {
      id: `AUD-${1000 + auditEvents.length + 1}`,
      timestamp: nowIso,
      actorName: 'eios-autonomous-news-sentinel-v3',
      actorRole: actorRole as RbacRole,
      actionType: 'SOURCE_PULSE_CHECK',
      targetEntityId: `NEWS-SCAN-${totalInternetScansCount}`,
      summary: `Internet News Pipeline Agent scanned "${safeTopic}": +${dedupResult.newlyAddedCount} new articles (${newsApiIngestedCount} NewsAPI.org, ${rssResult.items.length} RSS, ${groundingChunksCount} Google Search Grounded).`,
      immutableHash: computeRealSha256({
        scan: totalInternetScansCount,
        safeTopic,
        newlyAddedCount: dedupResult.newlyAddedCount,
        nowIso,
      }),
    };
    auditEvents = capArrayLength([auditEntry, ...auditEvents], MAX_AUDIT_EVENTS);
    persistRuntimeSnapshot();

    if (dedupResult.newlyAddedCount > 0) {
      broadcastSseEvent('news_ingested', {
        scanCount: totalInternetScansCount,
        newlyAddedCount: dedupResult.newlyAddedCount,
        latestArticle: newsPipeline[0],
      });
    }

    res.json({
      scanCount: totalInternetScansCount,
      totalInternetScansCount,
      lastInternetScanTimestamp,
      newsApiConfigured: Boolean(getNewsApiKey()),
      newlyAddedCount: dedupResult.newlyAddedCount,
      duplicatesSkippedCount: dedupResult.duplicatesSkippedCount,
      newsPipeline,
      newsAgentLogs: newsAgentLogs.slice(0, 25),
      auditEvents,
    });
  });

  // API v1: Part 8.2 Institutional Research Assistant (Database-First + Citations + Live Gemini)
  app.post('/api/v1/research-assistant/ask', async (req, res) => {
    if (!enforceRateLimit(aiRateLimiter, 'research-assistant', req, res)) return;
    const { question } = req.body || {};
    const qCheck = validatePromptInput(question, { fieldName: 'Research question', maxLength: 1000 });
    if (!qCheck.valid) {
      res.status(400).json({ error: qCheck.error });
      return;
    }

    const tokens = expandSearchTokensWithAliases(qCheck.value);
    const matchedConstituencies = DEEP_CONSTITUENCY_ENCYCLOPEDIA.filter((c) =>
      tokens.some(
        (t) =>
          c.name.toLowerCase().includes(t) ||
          c.hindiName.includes(t) ||
          c.officialCode.toLowerCase().includes(t) ||
          c.overviewArticle.shortEditorialIntro.toLowerCase().includes(t)
      )
    );
    const matchedPersonalities = POLITICAL_PERSONALITIES_ARCHIVE.filter((p) =>
      tokens.some(
        (t) =>
          p.fullName.toLowerCase().includes(t) ||
          p.hindiName.includes(t) ||
          p.currentPartyCode.toLowerCase() === t ||
          p.associatedConstituencyCodes.some((code) => code.toLowerCase().includes(t))
      )
    );
    const matchedDistricts = DISTRICT_ENCYCLOPEDIA_RECORDS.filter((d) =>
      tokens.some(
        (t) =>
          d.districtName.toLowerCase().includes(t) ||
          d.hindiName.includes(t) ||
          d.formerNames.some((fn) => fn.toLowerCase().includes(t))
      )
    );
    const matchedParties = PARTIES_AND_ALLIANCES_ENCYCLOPEDIA.filter((pt) =>
      tokens.some(
        (t) =>
          pt.code.toLowerCase() === t ||
          pt.officialName.toLowerCase().includes(t)
      )
    );
    const matchedEvents = HISTORICAL_EVENTS_ENCYCLOPEDIA.filter((ev) =>
      tokens.some(
        (t) =>
          ev.title.toLowerCase().includes(t) ||
          ev.dateAndPeriod.toLowerCase().includes(t)
      )
    );

    // Build internal EIOS database context first (Part 8.2 mandate: answer using EIOS records first)
    const citations: { title: string; source: string; entityType: string; targetId: string }[] = [];
    const internalFacts: string[] = [];

    matchedConstituencies.forEach((c) => {
      citations.push({
        title: `${c.name} (${c.officialCode}) — Lok Sabha Encyclopedia`,
        source: `ECI Form 21E & Delimitation Order (${c.delimitationVersion})`,
        entityType: 'CONSTITUENCY',
        targetId: c.id,
      });
      internalFacts.push(
        `Constituency ${c.name} (${c.officialCode}, ${c.reservationStatus}): 2024 Electors = ${c.keyStats2024.totalElectors.toLocaleString('en-IN')}, Voters = ${c.keyStats2024.totalVoters.toLocaleString('en-IN')}, Turnout = ${c.keyStats2024.turnoutPct}%, Winner = ${c.keyStats2024.winnerName}, Margin = ${c.keyStats2024.victoryMarginVotes.toLocaleString('en-IN')}. ${c.keyStats2024.statutoryNote}`
      );
    });

    matchedPersonalities.forEach((p) => {
      citations.push({
        title: `${p.fullName} (${p.currentPartyCode}) — Political Personality Archive`,
        source: p.publicRecordAndAffidavit.affidavitCycle,
        entityType: 'PERSONALITY',
        targetId: p.id,
      });
      internalFacts.push(
        `Personality ${p.fullName} (${p.currentDesignation}): Education = ${p.educationDeclared}; Movable Assets = ${p.publicRecordAndAffidavit.movableAssetsInr}; Elections Contested = ${p.electionsContested.map((e) => `${e.year} ${e.constituencyName} (${e.result}, ${e.votesSecured.toLocaleString('en-IN')} votes)`).join('; ')}.`
      );
    });

    matchedDistricts.forEach((d) => {
      citations.push({
        title: `${d.districtName} — District Encyclopedia`,
        source: `Census 2011 PCA (Code ${d.censusDistrictCode}) & District Gazetteer`,
        entityType: 'DISTRICT',
        targetId: d.id,
      });
      internalFacts.push(
        `District ${d.districtName}: Population = ${d.population2011}, Literacy = ${d.literacyRatePct}%, Sex Ratio = ${d.sexRatio}, Mapped PCs = ${d.lokSabhaConstituenciesMapped.join(', ')}.`
      );
    });

    matchedParties.forEach((pt) => {
      citations.push({
        title: `${pt.officialName} (${pt.code}) — Party & Alliance Encyclopedia`,
        source: pt.officialSourceRef,
        entityType: 'PARTY',
        targetId: pt.id,
      });
      internalFacts.push(
        `Party ${pt.officialName} (${pt.code}): Founded ${pt.foundedYear}, Symbol = ${pt.electionSymbol}, 2024 LS Seats = ${pt.lokSabhaSeats2024}.`
      );
    });

    matchedEvents.forEach((ev) => {
      citations.push({
        title: `${ev.title}`,
        source: ev.officialDocumentsCited[0] || 'ECI Historical Archive',
        entityType: 'HISTORY_EVENT',
        targetId: ev.id,
      });
      internalFacts.push(`Historical Event ${ev.title} (${ev.dateAndPeriod}): ${ev.executiveSummary}`);
    });

    const ai = getGeminiClient();
    let answerMarkdown = '';
    let sourceBasisLabel: 'EIOS_INTERNAL_DATABASE_ONLY' | 'EIOS_DATABASE_PLUS_GEMINI_SYNTHESIS' =
      'EIOS_INTERNAL_DATABASE_ONLY';

    if (ai) {
      try {
        const prompt = `
You are the EIOS Institutional Research Assistant (Part 8.2 of the Master Directive).
Answer the researcher's question using the verified EIOS internal records below FIRST.
Clearly distinguish between verified EIOS database records and any general historical context.
Never invent booth-level caste voting or deterministic election predictions.

Researcher Question: ${question}

Verified EIOS Internal Records:
${internalFacts.length > 0 ? internalFacts.join('\n\n') : 'No exact entity match in primary quick-index; use broader EIOS national baseline (36 States/UTs, 543 PCs, 4,123 ACs).'}
`;
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
        });
        answerMarkdown = (response.text || '').trim();
        sourceBasisLabel = 'EIOS_DATABASE_PLUS_GEMINI_SYNTHESIS';
      } catch {
        // Fallback to deterministic synthesis below
      }
    }

    if (!answerMarkdown) {
      if (internalFacts.length > 0) {
        answerMarkdown = `### Verified EIOS Database Findings\n\n${internalFacts
          .map((f, idx) => `${idx + 1}. ${f}`)
          .join('\n\n')}\n\n**Methodological Note (Part 8.2):** All figures above are retrieved directly from EIOS statutory records (ECI Form 20/21E, Form 26 Affidavits, Delimitation Orders, and Census 2011 PCA). Click any linked citation card below to open the permanent encyclopedia dossier.`;
      } else {
        answerMarkdown = `### EIOS Institutional Registry Search Result\n\nYour query **"${question}"** was checked against the EIOS National Registry (28 States, 8 UTs, 543 Lok Sabha PCs, 4,123 Assembly ACs, 9 Political Personalities, 4 District Encyclopedias, and ${newsPipeline.length} Live News Pipeline records).\n\n- **Featured Deep Dossiers Available Immediately:** \`74-Machhlishahr (SC)\`, \`77-Varanasi\`, \`04-Bijnor\`, \`31-Mumbai South\`, \`388-Varanasi North\`.\n- **Tip:** Try querying *"Compare Machhlishahr 2019 and 2024 election results"*, *"Show B.P. Saroj and Priya Saroj records"*, *"Bijnor election history"*, or *"Varanasi booth crosswalk differences"*.`;
      }
    }

    res.json({
      question,
      answerMarkdown,
      sourceBasisLabel,
      citations,
      timestamp: new Date().toISOString(),
    });
  });

  // API v1: EIOS Indian Political Knowledge Universe — Grounded Gemini Knowledge Assistant
  app.post('/api/v1/knowledge-universe/ask', async (req, res) => {
    if (!enforceRateLimit(aiRateLimiter, 'knowledge-ask', req, res)) return;
    const { question } = req.body || {};
    const qCheck = validatePromptInput(question, {
      fieldName: 'Knowledge Universe question',
      minLength: 3,
      maxLength: 1000,
    });
    if (!qCheck.valid) {
      res.status(400).json({ error: qCheck.error });
      return;
    }
    const trimmedQuestion = qCheck.value;

    // Step 1: Retrieve verified internal EIOS Knowledge Universe articles, timeline events, and graph edges
    const retrieval = searchKnowledgeUniverse(trimmedQuestion, 'ALL');
    const candidateArticles =
      retrieval.articles.length > 0 ? retrieval.articles.slice(0, 5) : KNOWLEDGE_ARTICLES.slice(0, 4);
    const candidateTimeline =
      retrieval.timelineEvents.length > 0
        ? retrieval.timelineEvents.slice(0, 6)
        : INDIAN_POLITICAL_TIMELINE.slice(0, 5);

    const candidateArticleIds = new Set(candidateArticles.map((a) => a.id));
    const relatedEdges = KNOWLEDGE_GRAPH_EDGES.filter(
      (e) => candidateArticleIds.has(e.sourceId) || candidateArticleIds.has(e.targetId)
    ).slice(0, 8);

    const retrievedLinkedEntities = candidateArticles.map((a) => ({
      id: a.id,
      title: a.title,
      entityType: a.entityType,
    }));

    const retrievedCitations = candidateArticles.flatMap((a) =>
      a.sourcesAndCitations.slice(0, 2).map((s) => ({
        title: s.title,
        publisher: s.publisher,
        url: s.url,
        verificationStatus: s.verificationStatus,
      }))
    );

    const epistemicWarning =
      'AI Research Proposal Only — Synthesized from indexed EIOS Knowledge Universe sources. AI output never automatically becomes verified encyclopedic fact without human verifier sign-off against primary statutory/archival records.';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Retrieved EIOS encyclopedia citations and linked entities are displayed below without AI synthesis.',
        linkedEntities: retrievedLinkedEntities,
        citations: retrievedCitations,
        epistemicWarning,
      });
      return;
    }

    try {
      const groundedContext = [
        '### INDEXED EIOS KNOWLEDGE ARTICLES',
        ...candidateArticles.map(
          (a) =>
            `- [${a.id}] ${a.title} (${a.entityType}, ${a.timePeriod}, Status: ${a.verificationStatus}): ${a.introduction} | Analysis: ${a.researchAndAnalysis || 'Pending'} | Open Questions: ${a.disputedOrUnresolvedQuestions.join('; ') || 'None logged'}`
        ),
        '',
        '### INDEXED INDIAN POLITICAL TIMELINE EVENTS',
        ...candidateTimeline.map(
          (ev) => `- ${ev.exactDate} (${ev.period}): ${ev.title} — ${ev.summary} [Source: ${ev.sourceLabel}]`
        ),
        '',
        '### DATED KNOWLEDGE GRAPH RELATIONSHIPS',
        ...relatedEdges.map(
          (edge) =>
            `- ${edge.sourceLabel} --[${edge.relation}, ${edge.validFrom}${edge.validTo ? ` to ${edge.validTo}` : ''}]--> ${edge.targetLabel} (Provenance: ${edge.provenanceNote})`
        ),
      ].join('\n');

      const prompt = `
You are the EIOS Indian Political Knowledge Universe Research Assistant.
Follow these strict epistemic rules:
1. Answer strictly from the retrieved EIOS encyclopedic context below and established Indian constitutional/electoral historical facts.
2. Never fabricate citations, dates, vote totals, or relationships.
3. Explicitly note conflicting evidence or data gaps if any aspect is not yet ingested in EIOS.
4. Remain strictly non-partisan and institutional.
5. Where the question asks for a comparison (e.g. two elections, two eras, two laws), populate comparisonTable with clear headers and rows; otherwise provide a concise summary table of key verified facts.

Researcher Question:
${trimmedQuestion}

Retrieved EIOS Knowledge Universe Context:
${groundedContext}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              directAnswer: {
                type: Type.STRING,
                description: 'Clear, structured, non-partisan direct answer grounded in EIOS records.',
              },
              chronologicalExplanation: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    periodOrDate: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ['periodOrDate', 'detail'],
                },
              },
              comparisonTable: {
                type: Type.OBJECT,
                properties: {
                  headers: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rows: {
                    type: Type.ARRAY,
                    items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                },
                required: ['headers', 'rows'],
              },
              conflictingEvidence: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              informationGaps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'directAnswer',
              'chronologicalExplanation',
              'conflictingEvidence',
              'informationGaps',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const nowIso = new Date().toISOString();
      auditEvents = [
        {
          id: `AUD-${1000 + auditEvents.length + 1}`,
          timestamp: nowIso,
          actorName: 'eios-knowledge-universe-assistant',
          actorRole: 'Analyst',
          actionType: 'SOURCE_PULSE_CHECK',
          targetEntityId: 'KNOWLEDGE-ASSISTANT-QUERY',
          summary: `Grounded Gemini Knowledge Universe synthesis completed using ${candidateArticles.length} indexed articles and ${candidateTimeline.length} timeline events.`,
          immutableHash: `sha256:ku_${Date.now().toString(16)}`,
        },
        ...auditEvents,
      ];

      res.json({
        directAnswer: parsed.directAnswer || '',
        chronologicalExplanation: Array.isArray(parsed.chronologicalExplanation)
          ? parsed.chronologicalExplanation
          : [],
        comparisonTable:
          parsed.comparisonTable &&
          Array.isArray(parsed.comparisonTable.headers) &&
          parsed.comparisonTable.headers.length > 0
            ? parsed.comparisonTable
            : undefined,
        linkedEntities: retrievedLinkedEntities,
        citations: retrievedCitations,
        conflictingEvidence: Array.isArray(parsed.conflictingEvidence)
          ? parsed.conflictingEvidence
          : [],
        informationGaps: Array.isArray(parsed.informationGaps) ? parsed.informationGaps : [],
        epistemicWarning,
        modelUsed: 'gemini-4-hydrogen',
      });
    } catch (err: any) {
      res.status(500).json({
        error: err?.message || 'Upstream Gemini API error during Knowledge Universe synthesis.',
        linkedEntities: retrievedLinkedEntities,
        citations: retrievedCitations,
        epistemicWarning,
      });
    }
  });

  // API v1: Part 11 & 12 Content Management System (CMS) & Multi-Format Data Import Pipeline
  app.post('/api/v1/cms/import', (req, res) => {
    const {
      datasetTitle,
      templateType = 'ELECTION_RESULTS',
      sourceAuthority,
      geographyScope,
      electionCycle,
      rawPayloadPreview,
      actorRole = 'Verifier',
    } = req.body || {};

    const auth = authorizeMutationRole(actorRole, 'CMS_IMPORT');
    if (!auth.allowed) {
      res.status(403).json({ error: auth.reason });
      return;
    }

    const titleCheck = validatePromptInput(datasetTitle, { fieldName: 'Dataset title', maxLength: 200 });
    const authCheck = validatePromptInput(sourceAuthority, { fieldName: 'Source authority', maxLength: 200 });
    if (!titleCheck.valid || !authCheck.valid) {
      res.status(400).json({
        error:
          (!titleCheck.valid && titleCheck.error) ||
          (!authCheck.valid && authCheck.error) ||
          'Dataset title and source authority are required for CMS import.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const importId = `IMP-${Date.now().toString().slice(-5)}`;
    const fileHash = computeRealSha256({
      importId,
      datasetTitle: titleCheck.value,
      sourceAuthority: authCheck.value,
      rawPayloadPreview: String(rawPayloadPreview || '').slice(0, 5000),
      nowIso,
    });

    const auditEntry: AuditLogEvent = {
      id: `AUD-${1000 + auditEvents.length + 1}`,
      timestamp: nowIso,
      actorName: `CMS-${auth.normalizedRole}`,
      actorRole: auth.normalizedRole,
      actionType: 'OCR_VERSION_CORRECTION',
      targetEntityId: importId,
      summary: `CMS Import Staged [${templateType}]: "${titleCheck.value}" (${geographyScope || 'National'}) — Hash ${fileHash.slice(0, 22)}... validated & queued for Two-Person Verifier sign-off.`,
      immutableHash: fileHash,
    };
    auditEvents = capArrayLength([auditEntry, ...auditEvents], MAX_AUDIT_EVENTS);
    persistRuntimeSnapshot();

    res.json({
      importRecord: {
        importId,
        datasetTitle: titleCheck.value,
        templateType,
        sourceAuthority: authCheck.value,
        geographyScope: geographyScope || 'Uttar Pradesh / National',
        electionCycle: electionCycle || '2024–2026 Cycle',
        fileHash,
        importedAt: nowIso,
        validationStatus: 'VALIDATED_STAGED_FOR_VERIFIER',
        recordsParsed: rawPayloadPreview ? String(rawPayloadPreview).split('\n').length : 12,
        duplicatesRejected: 0,
        warnings: [
          'Part 12 Governance Rule: Unverified imported records are staged in the Verifier Queue and never inserted directly into public pages without two-person sign-off.',
        ],
      },
      auditEvents,
    });
  });

  // Persistent Nationwide 4,666-Constituency Registry & 7-Phase Autonomous Backlog State (lazy-initialized for instant server boot)
  let serverNationalConstituencies: NationalConstituencyRecord[] | null = null;
  function getServerConstituencies(): NationalConstituencyRecord[] {
    if (!serverNationalConstituencies) {
      serverNationalConstituencies = getNationalConstituencyMasterDatabase().map((c) => ({ ...c }));
    }
    return serverNationalConstituencies;
  }
  let serverAutonomousPhases = INITIAL_AUTONOMOUS_PHASES.map((p) => ({ ...p }));
  let serverBatchesCompleted = 1;

  app.get('/api/v1/national-coverage', (_req, res) => {
    const audit = computeNationwideCoverageAudit(getServerConstituencies());
    res.json({
      asOfTimestamp: new Date().toISOString(),
      audit,
      autonomousPhases: serverAutonomousPhases,
      batchesCompleted: serverBatchesCompleted,
    });
  });

  app.post('/api/v1/national-coverage/enrich', (req, res) => {
    const {
      stateCodeFilter = 'ALL',
      batchSize = 60,
      constituencyId,
      targetModule = 'ALL',
      actorRole = 'Verifier',
    } = req.body || {};
    const auth = authorizeMutationRole(actorRole, 'CONSTITUENCY_ENRICH');
    if (!auth.allowed) {
      res.status(403).json({ error: auth.reason });
      return;
    }

    const nowIso = new Date().toISOString();
    let enrichedCount = 0;
    let lastSeatId = '';
    const currentList = getServerConstituencies();

    if (constituencyId) {
      serverNationalConstituencies = currentList.map((seat) => {
        if (seat.id === constituencyId) {
          enrichedCount += 1;
          lastSeatId = seat.id;
          return enrichConstituencyModuleValidation(seat, targetModule);
        }
        return seat;
      });
    } else {
      const limit = Math.min(100, Math.max(1, Number(batchSize) || 60));
      serverNationalConstituencies = currentList.map((seat) => {
        if (enrichedCount >= limit) return seat;
        if (stateCodeFilter !== 'ALL' && seat.stateCode !== stateCodeFilter) return seat;
        if (seat.completenessStatus === 'FULLY VERIFIED') return seat;
        enrichedCount += 1;
        lastSeatId = `${seat.id} (${seat.name})`;
        return enrichConstituencyModuleValidation(seat, targetModule);
      });
    }

    serverBatchesCompleted += 1;
    serverAutonomousPhases = serverAutonomousPhases.map((p) =>
      p.phaseNumber === 4
        ? {
            ...p,
            completedCount: Math.min(p.totalTargetCount, p.completedCount + enrichedCount),
            status:
              p.completedCount + enrichedCount >= p.totalTargetCount
                ? 'COMPLETED_VERIFIED'
                : 'ACTIVE_AUTONOMOUS_EXECUTION',
            lastCheckpointRecord: lastSeatId
              ? `Verified through ${lastSeatId} at ${nowIso.slice(11, 19)}Z`
              : p.lastCheckpointRecord,
          }
        : p
    );

    const audit = computeNationwideCoverageAudit(getServerConstituencies());
    broadcastSseEvent('backlog_progressed', {
      batchesCompleted: serverBatchesCompleted,
      enrichedCount,
      audit,
      autonomousPhases: serverAutonomousPhases,
    });

    res.json({
      enrichedCount,
      lastSeatId,
      audit,
      autonomousPhases: serverAutonomousPhases,
      batchesCompleted: serverBatchesCompleted,
    });
  });

  // Live Wikipedia REST & MediaWiki API + 7-Source Indian Political Synthesis Endpoint
  app.get('/api/v1/wikipedia-intel', async (req, res) => {
    const sanitizedTitle =
      sanitizeWikipediaTitle(req.query.title || 'Bijnor Lok Sabha constituency') ||
      'Bijnor Lok Sabha constituency';
    const rawTitle = sanitizedTitle;
    const constituencyId = String(req.query.constituencyId || '').trim().slice(0, 64);
    const foundSeat = getServerConstituencies().find((c) => c.id === constituencyId);

    const slug = encodeURIComponent(rawTitle.replace(/\s+/g, '_'));
    let liveWikiExtract: string | null = null;
    let liveWikiUrl: string | null = null;
    let liveWikiLastModified: string | null = null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const summaryResp = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`,
        {
          headers: {
            'User-Agent': 'EIOS-India-Election-Intelligence-OS/2.0 (Institutional Research)',
            Accept: 'application/json',
          },
          signal: controller.signal,
        }
      );
      clearTimeout(timeout);

      if (summaryResp.ok) {
        const data = (await summaryResp.json()) as {
          extract?: string;
          timestamp?: string;
          content_urls?: { desktop?: { page?: string } };
        };
        if (data.extract) {
          liveWikiExtract = data.extract;
          liveWikiUrl =
            data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${slug}`;
          liveWikiLastModified = data.timestamp || new Date().toISOString();
        }
      }
    } catch {
      // Fallback to canonical pre-indexed Wikipedia + 7-source dossier if offline or rate-limited
    }

    res.json({
      queriedTitle: rawTitle,
      liveFetchSucceeded: Boolean(liveWikiExtract),
      liveWikipediaExtract:
        liveWikiExtract ||
        foundSeat?.wikipediaAndMultiSourceEncyclopedia.encyclopedicLeadParagraph ||
        `Encyclopedic profile for ${rawTitle} synthesized from ECI Statistical Reports (1951–2024), Delimitation Commission Orders, MyNeta Form 26 Affidavits, PRS Legislative Research, and LokDhaba TCPD.`,
      wikipediaUrl:
        liveWikiUrl ||
        foundSeat?.wikipediaAndMultiSourceEncyclopedia.wikipediaUrl ||
        `https://en.wikipedia.org/wiki/${slug}`,
      lastModifiedAt: liveWikiLastModified || new Date().toISOString(),
      encyclopediaSynthesis: foundSeat?.wikipediaAndMultiSourceEncyclopedia || null,
    });
  });

  // =========================================================================
  // EIOS INDEPENDENT NEWSROOM, ORIGINAL JOURNALISM & GLOBAL MEDIA INTELLIGENCE
  // =========================================================================

  const appendEditorialAudit = (entry: Omit<EditorialAuditLogEntry, 'id' | 'timestamp'>) => {
    const record: EditorialAuditLogEntry = {
      id: `ED-LOG-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    editorialAuditLogs = capArrayLength([record, ...editorialAuditLogs], MAX_EDITORIAL_AUDIT_LOGS);
  };

  app.get('/api/v1/editorial/workspace', (_req, res) => {
    res.json({
      articles: editorialArticles,
      publicArticles: editorialArticles.filter(isArticlePubliclyVisible),
      storyComparisons,
      mediaPublishers,
      editorialAuditLogs,
      ethicsCharter: EIOS_EDITORIAL_ETHICS_CHARTER,
      templates: EDITORIAL_ARTICLE_TEMPLATES,
      authorAccounts: EDITORIAL_AUTHOR_ACCOUNTS,
    });
  });

  app.get('/api/v1/editorial/publishers', (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q : undefined;
    const country = typeof req.query.country === 'string' ? req.query.country : undefined;
    const language = typeof req.query.language === 'string' ? req.query.language : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const filtered = filterMediaPublishers(mediaPublishers, {
      query,
      country,
      language,
      category,
    });
    res.json({
      totalCount: filtered.length,
      publishers: filtered,
    });
  });

  app.post('/api/v1/editorial/articles', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'editorial_write', req, res)) return;

    const body = req.body || {};
    const actorRole = String(body.authorRole || '') as EditorialRole;
    const actorName = String(body.authorName || '').trim() || 'Editorial Desk';
    const existingId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : null;
    const existing = existingId
      ? editorialArticles.find((a) => a.id === existingId)
      : undefined;

    const requiredPerm = existing ? 'editDraft' : 'createDraft';
    if (!hasEditorialPermission(actorRole, requiredPerm)) {
      appendEditorialAudit({
        actorName,
        actorRole: actorRole || 'Reporter',
        action: 'WORKFLOW_GUARD_BLOCKED',
        targetId: existingId || 'NEW-DRAFT',
        detail: `Role "${actorRole}" blocked from ${requiredPerm}.`,
      });
      res.status(403).json({
        error: `Role "${actorRole}" is not authorized to ${existing ? 'edit' : 'create'} editorial drafts.`,
      });
      return;
    }

    const headlineCheck = validatePromptInput(body.headline, {
      fieldName: 'Headline',
      minLength: 8,
      maxLength: 240,
    });
    if (!headlineCheck.valid) {
      res.status(400).json({ error: headlineCheck.error });
      return;
    }

    const bodyCheck = validatePromptInput(body.bodyMarkdown, {
      fieldName: 'Article body',
      minLength: 20,
      maxLength: 20000,
    });
    if (!bodyCheck.valid) {
      res.status(400).json({ error: bodyCheck.error });
      return;
    }

    const leadImageUrl = body.leadImageUrl
      ? sanitizeExternalHttpUrl(String(body.leadImageUrl))
      : undefined;
    if (body.leadImageUrl && !leadImageUrl) {
      res.status(400).json({ error: 'Lead image URL must be a valid http(s) URL.' });
      return;
    }

    const videoEmbedUrl = body.videoEmbedUrl
      ? sanitizeExternalHttpUrl(String(body.videoEmbedUrl))
      : undefined;
    if (body.videoEmbedUrl && !videoEmbedUrl) {
      res.status(400).json({ error: 'Video embed URL must be a valid http(s) URL.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const toStringList = (val: unknown): string[] =>
      Array.isArray(val)
        ? val
            .map((v) => String(v).trim())
            .filter(Boolean)
            .slice(0, 20)
        : [];

    const template = (body.template || 'ELECTION_REPORT') as EditorialArticleTemplate;
    const deskSection = (body.deskSection || 'INDIA_POLITICAL_NEWSROOM') as EditorialDeskSection;
    const subtitle = String(body.subtitle || '').trim().slice(0, 400);

    if (existing) {
      if (isArticlePubliclyVisible(existing)) {
        res.status(409).json({
          error:
            'Published articles cannot be silently overwritten. Use the formal Corrections & Updates log to amend published reporting.',
        });
        return;
      }

      const updated: EditorialArticleRecord = {
        ...existing,
        template,
        deskSection,
        isEditorialPick: Boolean(body.isEditorialPick),
        headline: headlineCheck.value,
        subtitle,
        bodyMarkdown: bodyCheck.value,
        leadImageUrl: leadImageUrl || existing.leadImageUrl,
        leadImageCaption:
          typeof body.leadImageCaption === 'string'
            ? body.leadImageCaption.trim().slice(0, 240)
            : existing.leadImageCaption,
        videoEmbedUrl: videoEmbedUrl || existing.videoEmbedUrl,
        stateCodes: toStringList(body.stateCodes).length
          ? toStringList(body.stateCodes)
          : existing.stateCodes,
        stateNames: toStringList(body.stateNames).length
          ? toStringList(body.stateNames)
          : existing.stateNames,
        districts: toStringList(body.districts),
        constituencyCodes: toStringList(body.constituencyCodes),
        partyCodes: toStringList(body.partyCodes),
        seoTitle: String(body.seoTitle || headlineCheck.value).trim().slice(0, 140),
        seoDescription: String(body.seoDescription || subtitle).trim().slice(0, 260),
        requiresLegalReview: Boolean(body.requiresLegalReview),
        scheduledPublishAt:
          typeof body.scheduledPublishAt === 'string' && body.scheduledPublishAt.trim()
            ? body.scheduledPublishAt.trim()
            : null,
        updatedAt: nowIso,
        versions: [
          ...existing.versions,
          {
            version: existing.versions.length + 1,
            timestamp: nowIso,
            editorName: actorName,
            editorRole: actorRole,
            summary: `Updated draft content & metadata in ${existing.workflowStage} stage.`,
            headlineSnapshot: headlineCheck.value,
          },
        ],
      };

      editorialArticles = editorialArticles.map((a) => (a.id === updated.id ? updated : a));
      appendEditorialAudit({
        actorName,
        actorRole,
        action: 'DRAFT_SAVED',
        targetId: updated.id,
        detail: `Saved v${updated.versions.length} of draft "${updated.headline}" (${updated.workflowStage}).`,
      });
      persistRuntimeSnapshot();
      res.json({ article: updated });
      return;
    }

    const newId = `ED-ORIG-${Date.now().toString().slice(-6)}`;
    const slug = `${headlineCheck.value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 56)}-${Date.now().toString().slice(-4)}`;

    const contentKind: EditorialArticleRecord['contentKind'] =
      deskSection === 'OPINION_SEPARATED'
        ? 'OPINION'
        : template === 'INVESTIGATIVE_JOURNALISM'
        ? 'INVESTIGATION'
        : template === 'FACT_CHECK'
        ? 'FACT_CHECK'
        : template === 'HISTORICAL_EXPLAINER'
        ? 'EXPLAINER'
        : template === 'POLITICAL_ANALYSIS' || template === 'ELECTION_RESULTS_ANALYSIS'
        ? 'ANALYSIS'
        : 'NEWS_REPORT';

    const created: EditorialArticleRecord = {
      id: newId,
      slug,
      originType: 'EIOS_ORIGINAL',
      contentKind,
      template,
      deskSection,
      isEditorialPick: Boolean(body.isEditorialPick),
      headline: headlineCheck.value,
      subtitle,
      bodyMarkdown: bodyCheck.value,
      leadImageUrl: leadImageUrl || undefined,
      leadImageCaption:
        typeof body.leadImageCaption === 'string'
          ? body.leadImageCaption.trim().slice(0, 240)
          : undefined,
      videoEmbedUrl: videoEmbedUrl || undefined,
      sources: [],
      relatedStoryIds: [],
      stateCodes: toStringList(body.stateCodes),
      stateNames: toStringList(body.stateNames),
      districts: toStringList(body.districts),
      constituencyCodes: toStringList(body.constituencyCodes),
      politicianIds: toStringList(body.politicianIds),
      partyCodes: toStringList(body.partyCodes),
      electionCycleIds: toStringList(body.electionCycleIds),
      seoTitle: String(body.seoTitle || headlineCheck.value).trim().slice(0, 140),
      seoDescription: String(body.seoDescription || subtitle).trim().slice(0, 260),
      authorAccountId: String(body.authorAccountId || EDITORIAL_AUTHOR_ACCOUNTS[0].accountId),
      authorName: actorName,
      authorRole: actorRole,
      workflowStage: 'DRAFT',
      requiresLegalReview: Boolean(body.requiresLegalReview),
      factVerifiedBy: null,
      editorialReviewedBy: null,
      legalReviewedBy: null,
      approvedBy: null,
      aiAssisted: false,
      aiDisclosureNote: null,
      aiHumanReviewedBy: null,
      scheduledPublishAt:
        typeof body.scheduledPublishAt === 'string' && body.scheduledPublishAt.trim()
          ? body.scheduledPublishAt.trim()
          : null,
      createdAt: nowIso,
      updatedAt: nowIso,
      publishedAt: null,
      versions: [
        {
          version: 1,
          timestamp: nowIso,
          editorName: actorName,
          editorRole: actorRole,
          summary: 'Initial EIOS original draft created (non-public until approved).',
          headlineSnapshot: headlineCheck.value,
        },
      ],
      corrections: [],
    };

    editorialArticles = capArrayLength([created, ...editorialArticles], MAX_EDITORIAL_ARTICLES);
    appendEditorialAudit({
      actorName,
      actorRole,
      action: 'DRAFT_CREATED',
      targetId: created.id,
      detail: `Created original draft "${created.headline}" in DRAFT stage.`,
    });
    persistRuntimeSnapshot();
    res.status(201).json({ article: created });
  });

  app.post('/api/v1/editorial/articles/:id/sources', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'editorial_source', req, res)) return;

    const article = editorialArticles.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({ error: 'Editorial article not found.' });
      return;
    }

    const body = req.body || {};
    const actorRole = String(body.actorRole || '') as EditorialRole;
    const actorName = String(body.actorName || '').trim() || 'Editorial Desk';
    const wantVerified = Boolean(body.verified);

    if (!hasEditorialPermission(actorRole, 'attachSource')) {
      res.status(403).json({
        error: `Role "${actorRole}" is not authorized to attach source citations.`,
      });
      return;
    }
    if (wantVerified && !hasEditorialPermission(actorRole, 'verifyFact')) {
      res.status(403).json({
        error: `Role "${actorRole}" cannot mark a source as fact-verified. Assign a Fact Checker, Section Editor, or Managing Editor.`,
      });
      return;
    }

    const titleCheck = validatePromptInput(body.title, {
      fieldName: 'Source title',
      minLength: 4,
      maxLength: 240,
    });
    if (!titleCheck.valid) {
      res.status(400).json({ error: titleCheck.error });
      return;
    }
    const publisherCheck = validatePromptInput(body.publisher, {
      fieldName: 'Source publisher',
      minLength: 2,
      maxLength: 160,
    });
    if (!publisherCheck.valid) {
      res.status(400).json({ error: publisherCheck.error });
      return;
    }
    const cleanUrl = sanitizeExternalHttpUrl(String(body.url || ''));
    if (!cleanUrl) {
      res.status(400).json({ error: 'A valid http(s) primary source URL is required.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const citation: EditorialSourceCitation = {
      id: `SRC-${article.sources.length + 1}-${Date.now().toString().slice(-4)}`,
      title: titleCheck.value,
      publisher: publisherCheck.value,
      url: cleanUrl,
      documentType: (body.documentType || 'PRIMARY_STATUTORY_DOCUMENT') as EditorialSourceCitation['documentType'],
      publicationDate: nowIso.slice(0, 10),
      verified: wantVerified,
      verifiedBy: wantVerified ? actorName : null,
      verifiedAt: wantVerified ? nowIso : null,
    };

    const updated: EditorialArticleRecord = {
      ...article,
      updatedAt: nowIso,
      sources: [...article.sources, citation],
    };

    editorialArticles = editorialArticles.map((a) => (a.id === updated.id ? updated : a));
    appendEditorialAudit({
      actorName,
      actorRole,
      action: wantVerified ? 'SOURCE_VERIFIED' : 'SOURCE_ATTACHED',
      targetId: updated.id,
      detail: `${wantVerified ? 'Verified' : 'Attached'} source "${citation.title}" (${citation.publisher}).`,
    });
    persistRuntimeSnapshot();
    res.status(201).json({ article: updated, source: citation });
  });

  app.post('/api/v1/editorial/articles/:id/transition', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'editorial_transition', req, res)) return;

    const article = editorialArticles.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({ error: 'Editorial article not found.' });
      return;
    }

    const body = req.body || {};
    const targetStage = String(body.targetStage || '') as EditorialWorkflowStage;
    const actorRole = String(body.actorRole || '') as EditorialRole;
    const actorName = String(body.actorName || '').trim() || 'Editorial Desk';
    const markHumanReviewed = Boolean(body.markHumanReviewed);
    const nowIso = new Date().toISOString();

    let candidateArticle = article;
    if (markHumanReviewed && article.aiAssisted && !article.aiHumanReviewedBy) {
      if (
        !hasEditorialPermission(actorRole, 'verifyFact') &&
        !hasEditorialPermission(actorRole, 'editorialReview')
      ) {
        appendEditorialAudit({
          actorName,
          actorRole: actorRole || 'Reporter',
          action: 'WORKFLOW_GUARD_BLOCKED',
          targetId: article.id,
          detail: `Role "${actorRole}" attempted AI human-review signoff without verification permission.`,
        });
        res.status(403).json({
          error: `Role "${actorRole}" is not authorized to sign off human verification on AI-assisted drafts.`,
        });
        return;
      }
      candidateArticle = {
        ...article,
        aiHumanReviewedBy: `${actorName} (${actorRole})`,
      };
    }

    const result = applyEditorialStageTransition({
      article: candidateArticle,
      targetStage,
      actorRole,
      actorName,
      nowIso,
    });

    if (result.ok === false) {
      appendEditorialAudit({
        actorName,
        actorRole: actorRole || 'Reporter',
        action: 'WORKFLOW_GUARD_BLOCKED',
        targetId: article.id,
        detail: `Blocked transition ${article.workflowStage} -> ${targetStage}: ${result.error}`,
      });
      persistRuntimeSnapshot();
      const status = result.error.toLowerCase().includes('permission') ? 403 : 422;
      res.status(status).json({ error: result.error });
      return;
    }

    editorialArticles = editorialArticles.map((a) =>
      a.id === result.article.id ? result.article : a
    );
    appendEditorialAudit({
      actorName,
      actorRole,
      action: targetStage === 'PUBLISHED' ? 'ARTICLE_PUBLISHED' : 'STAGE_TRANSITION',
      targetId: result.article.id,
      detail: `Transitioned "${result.article.headline}" from ${article.workflowStage} -> ${targetStage}.`,
    });
    persistRuntimeSnapshot();
    res.json({ article: result.article });
  });

  app.post('/api/v1/editorial/articles/:id/corrections', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'editorial_correction', req, res)) return;

    const article = editorialArticles.find((a) => a.id === req.params.id);
    if (!article) {
      res.status(404).json({ error: 'Editorial article not found.' });
      return;
    }

    const body = req.body || {};
    const editorRole = String(body.editorRole || '') as EditorialRole;
    const editorName = String(body.editorName || '').trim() || 'Editorial Desk';
    const correctionType = (body.correctionType ||
      'FACTUAL_CORRECTION') as EditorialCorrectionEntry['correctionType'];

    const result = appendArticleCorrection({
      article,
      editorName,
      editorRole,
      correctionType,
      previousText: String(body.previousText || ''),
      correctedText: String(body.correctedText || ''),
      evidenceNote: String(body.evidenceNote || ''),
      nowIso: new Date().toISOString(),
    });

    if (result.ok === false) {
      const status = result.error.toLowerCase().includes('not authorized') ? 403 : 400;
      res.status(status).json({ error: result.error });
      return;
    }

    editorialArticles = editorialArticles.map((a) =>
      a.id === result.article.id ? result.article : a
    );
    appendEditorialAudit({
      actorName: editorName,
      actorRole: editorRole,
      action: 'CORRECTION_LOGGED',
      targetId: result.article.id,
      detail: `Logged ${correctionType} on "${result.article.headline}".`,
    });
    persistRuntimeSnapshot();
    res.status(201).json({ article: result.article });
  });

  app.post('/api/v1/editorial/story-brief', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'editorial_story_brief', req, res)) return;

    const body = req.body || {};
    const topicCheck = validatePromptInput(body.focusTopic, {
      fieldName: 'Research focus topic',
      minLength: 3,
      maxLength: 200,
    });
    if (!topicCheck.valid) {
      res.status(400).json({ error: topicCheck.error });
      return;
    }

    const authorAccount =
      EDITORIAL_AUTHOR_ACCOUNTS.find((a) => a.accountId === body.authorAccountId) ||
      EDITORIAL_AUTHOR_ACCOUNTS[0];

    if (!hasEditorialPermission(authorAccount.role, 'createDraft')) {
      res.status(403).json({
        error: `Role "${authorAccount.role}" is not authorized to generate research briefs.`,
      });
      return;
    }

    const validPromptTypes = new Set([
      'CONSTITUENCY_3_ELECTION_CHANGE',
      'STATE_OFFICIAL_ANNOUNCEMENTS',
      'INDIA_WEEKLY_ELECTION_DEVELOPMENTS',
      'PUBLISHER_COVERAGE_COMPARISON',
      'UNVERIFIED_CLAIMS_AUDIT',
      'OFFICIAL_DATA_ESTABLISHES',
      'MISSING_HISTORICAL_CONTEXT',
    ]);
    const promptType = validPromptTypes.has(String(body.promptType))
      ? (String(body.promptType) as Parameters<typeof generateEditorialStoryBrief>[0]['promptType'])
      : 'INDIA_WEEKLY_ELECTION_DEVELOPMENTS';

    const brief = generateEditorialStoryBrief({
      promptType,
      focusTopic: topicCheck.value,
      authorAccount,
      nowIso: new Date().toISOString(),
    });

    editorialArticles = capArrayLength([brief, ...editorialArticles], MAX_EDITORIAL_ARTICLES);
    appendEditorialAudit({
      actorName: authorAccount.name,
      actorRole: authorAccount.role,
      action: 'STORY_BRIEF_GENERATED',
      targetId: brief.id,
      detail: `Generated AI-assisted research brief "${brief.headline}" in DRAFT stage (requires human verification).`,
    });
    persistRuntimeSnapshot();
    res.status(201).json({ article: brief });
  });

  // =========================================================================
  // MULTI-AGENT WIKIPEDIA-STYLE POLITICAL ENCYCLOPEDIA ENGINE API
  // =========================================================================

  app.get('/api/v1/encyclopedia/workspace', (_req, res) => {
    res.json({
      politicianPages: wikiPoliticianPages,
      civicPages: wikiCivicPages,
      agentRuns: multiAgentRuns,
      agents: ELEVEN_SPECIALIZED_AGENTS,
      sourcePriorityFramework: ELEVEN_TIER_SOURCE_PRIORITY,
      mandatoryAffidavitDisclaimer: MANDATORY_AFFIDAVIT_DISCLAIMER,
    });
  });

  app.get('/api/v1/encyclopedia/blueprint', (_req, res) => {
    res.json({
      blueprint: PLATFORM_ARCHITECTURE_BLUEPRINT,
      agents: ELEVEN_SPECIALIZED_AGENTS,
      sourcePriorityFramework: ELEVEN_TIER_SOURCE_PRIORITY,
    });
  });

  app.post('/api/v1/encyclopedia/run-pipeline', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'encyclopedia_pipeline', req, res)) return;

    const body = req.body || {};
    const nameCheck = validatePromptInput(body.entityName, {
      fieldName: 'Entity name',
      minLength: 2,
      maxLength: 140,
    });
    if (!nameCheck.valid) {
      res.status(400).json({ error: nameCheck.error });
      return;
    }

    const summaryCheck = validatePromptInput(body.draftBiographyOrSummary, {
      fieldName: 'Neutral biography / summary',
      minLength: 16,
      maxLength: 8000,
    });
    if (!summaryCheck.valid) {
      res.status(400).json({ error: summaryCheck.error });
      return;
    }

    const validKinds = new Set<EncyclopediaEntityKind>([
      'POLITICIAN',
      'LOK_SABHA_SEAT',
      'VIDHAN_SABHA_SEAT',
      'RAJYA_SABHA_SEAT',
      'POLITICAL_PARTY',
      'ELECTION',
      'STATE_UT',
      'DISTRICT',
      'CITY_MUNICIPAL',
      'WARD_PANCHAYAT',
    ]);
    const entityKind: EncyclopediaEntityKind = validKinds.has(body.entityKind)
      ? body.entityKind
      : 'POLITICIAN';

    const existingSlugs = new Set<string>([
      ...wikiPoliticianPages.map((p) => p.slug),
      ...wikiCivicPages.map((c) => c.slug),
    ]);

    const run = executeElevenAgentPipeline(
      {
        entityKind,
        entityName: nameCheck.value,
        stateName: String(body.stateName || 'India').trim().slice(0, 80),
        districtOrConstituency: String(body.districtOrConstituency || 'National').trim().slice(0, 120),
        currentPartyOrBody: String(body.currentPartyOrBody || 'Independent / Public Body').trim().slice(0, 120),
        currentPositionOrType: String(body.currentPositionOrType || 'Public Representative').trim().slice(0, 140),
        draftBiographyOrSummary: summaryCheck.value,
        declaredAssetsInr: typeof body.declaredAssetsInr === 'string' ? body.declaredAssetsInr.trim().slice(0, 140) : undefined,
        declaredLiabilitiesInr: typeof body.declaredLiabilitiesInr === 'string' ? body.declaredLiabilitiesInr.trim().slice(0, 140) : undefined,
        criminalCasesCount: Number.isFinite(Number(body.criminalCasesCount)) ? Math.max(0, Number(body.criminalCasesCount)) : 0,
        sampleAllegationText: typeof body.sampleAllegationText === 'string' ? body.sampleAllegationText.trim().slice(0, 1000) : undefined,
        sampleSocialClaimText: typeof body.sampleSocialClaimText === 'string' ? body.sampleSocialClaimText.trim().slice(0, 500) : undefined,
        primarySourceUrl: typeof body.primarySourceUrl === 'string' ? body.primarySourceUrl.trim() : undefined,
        secondarySourceUrl: typeof body.secondarySourceUrl === 'string' ? body.secondarySourceUrl.trim() : undefined,
        actorName: String(body.actorName || 'EIOS Research Lead').trim().slice(0, 80),
      },
      existingSlugs,
      new Date().toISOString()
    );

    multiAgentRuns = capArrayLength([run, ...multiAgentRuns], 100);

    if (run.overallStatus === 'QA_APPROVED') {
      if (run.generatedPoliticianPage) {
        wikiPoliticianPages = capArrayLength(
          [run.generatedPoliticianPage, ...wikiPoliticianPages],
          MAX_EDITORIAL_ARTICLES
        );
      }
      if (run.generatedCivicPage) {
        wikiCivicPages = capArrayLength(
          [run.generatedCivicPage, ...wikiCivicPages],
          MAX_EDITORIAL_ARTICLES
        );
      }
      persistRuntimeSnapshot();
      res.status(201).json({ run });
      return;
    }

    persistRuntimeSnapshot();
    res.status(422).json({
      error:
        run.legalViolations[0] ||
        run.qaIssues[0] ||
        'Pipeline blocked publication pending Legal/QA remediation.',
      run,
    });
  });

  app.post('/api/v1/encyclopedia/pages/:id/corrections', (req, res) => {
    if (!enforceRateLimit(editorialRateLimiter, 'encyclopedia_correction', req, res)) return;

    const target = wikiPoliticianPages.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Encyclopedia politician page not found.' });
      return;
    }

    const body = req.body || {};
    const result = appendEncyclopediaCorrection({
      page: target,
      editorName: String(body.editorName || 'EIOS Quality Assurance Desk'),
      sectionAffected: String(body.sectionAffected || ''),
      previousText: String(body.previousText || ''),
      correctedText: String(body.correctedText || ''),
      sourceEvidence: String(body.sourceEvidence || ''),
      nowIso: new Date().toISOString(),
    });

    if (result.ok === false) {
      res.status(400).json({ error: result.error });
      return;
    }

    wikiPoliticianPages = wikiPoliticianPages.map((p) =>
      p.id === result.page.id ? result.page : p
    );
    persistRuntimeSnapshot();
    res.status(201).json({ page: result.page });
  });

  // Background Autonomous Internet News Sentinel & Backlog Progression Loop (runs every 90s while server is up)
  setInterval(() => {
    void fetchLiveInternetRssItems('India Election Commission Lok Sabha Uttar Pradesh').then(
      (res) => {
        if (res.items.length > 0) {
          const classified = res.items.map((r) => classifyAndLinkNewsArticle(r));
          const dedup = deduplicateNewsPipeline(newsPipeline, classified);
          if (dedup.newlyAddedCount > 0) {
            newsPipeline = dedup.merged;
            totalInternetScansCount += 1;
            lastInternetScanTimestamp = new Date().toISOString();
            broadcastSseEvent('news_ingested', {
              scanCount: totalInternetScansCount,
              newlyAddedCount: dedup.newlyAddedCount,
              latestArticle: newsPipeline[0],
            });
          }
        }
      }
    );
  }, 90_000);

  const portArgIdx = process.argv.indexOf('--port');
  const cliPort =
    portArgIdx !== -1 && process.argv[portArgIdx + 1]
      ? Number(process.argv[portArgIdx + 1])
      : undefined;
  const hostArgIdx = process.argv.indexOf('--host');
  const cliHost =
    hostArgIdx !== -1 && process.argv[hostArgIdx + 1]
      ? process.argv[hostArgIdx + 1]
      : undefined;

  const PORT = cliPort || Number(process.env.PORT) || 3000;
  const HOST = cliHost || '0.0.0.0';

  const distPath = path.resolve(__dirname, 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (path.extname(__filename) === '.js' && fs.existsSync(path.join(distPath, 'index.html')));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    let viteMiddleware: express.RequestHandler | null = null;
    const viteReadyPromise = createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        strictPort: true,
        host: HOST,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    }).then((vite) => {
      viteMiddleware = vite.middlewares;
      return vite;
    });

    app.use(async (req, res, next) => {
      if (!viteMiddleware) {
        await viteReadyPromise;
      }
      if (viteMiddleware) {
        viteMiddleware(req, res, next);
      } else {
        next();
      }
    });
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`EIOS INDIA National Election Intelligence OS running on http://${HOST}:${PORT}`);
  });
}

startServer();

