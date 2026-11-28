import React, { useEffect, useMemo, useState } from 'react';
import {
  Radio,
  RefreshCw,
  Globe,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  UserCheck,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  NewsIntelligenceSubsection,
  ProcessedNewsPipelineRecord,
} from '../domain/eiosEngine';
import { MONITORED_INTERNET_FEEDS } from '../domain/eiosEncyclopediaData';

interface AgentLogItem {
  id: string;
  timestamp: string;
  stage: string;
  status: 'SUCCESS' | 'WARNING' | 'FALLBACK_USED';
  detail: string;
}

interface CurrentIntelligenceNewsAgentViewProps {
  newsPipeline: ProcessedNewsPipelineRecord[];
  newsAgentLogs: AgentLogItem[];
  totalInternetScansCount: number;
  lastInternetScanTimestamp: string;
  isScanningNews: boolean;
  newsApiConfigured?: boolean;
  onTriggerNewsScan: (queryTopic: string, useGeminiSearchGrounding: boolean) => Promise<void>;
  onOpenConstituencyEncyclopedia: (constituencyId: string) => void;
  onOpenPersonalityArchive: (personalityId: string) => void;
}

const SUBSECTION_LABELS: { id: 'ALL' | NewsIntelligenceSubsection; label: string }[] = [
  { id: 'ALL', label: 'All 17 Subsections' },
  { id: 'NATIONAL_DEVELOPMENTS', label: '01. National' },
  { id: 'STATE_DEVELOPMENTS', label: '02. State' },
  { id: 'DISTRICT_DEVELOPMENTS', label: '03. District' },
  { id: 'CONSTITUENCY_DEVELOPMENTS', label: '04. Constituency' },
  { id: 'ELECTION_ANNOUNCEMENTS', label: '05. Election Notices' },
  { id: 'CANDIDATE_ANNOUNCEMENTS', label: '06. Candidates' },
  { id: 'OFFICIAL_AFFIDAVITS', label: '07. Affidavits' },
  { id: 'PARTY_ANNOUNCEMENTS', label: '08. Parties & Alliances' },
  { id: 'GOVERNMENT_DECISIONS', label: '09. Govt Decisions' },
  { id: 'COURT_AND_LEGAL', label: '10. Court & Legal' },
  { id: 'PUBLIC_POLICY', label: '11. Public Policy' },
  { id: 'PUBLIC_OPINION_POLLS', label: '12. Opinion Polls' },
  { id: 'PUBLIC_DISCOURSE', label: '13. Public Discourse' },
  { id: 'LOCAL_ISSUES', label: '14. Local Issues' },
  { id: 'SPEECHES_AND_INTERVIEWS', label: '15. Speeches' },
  { id: 'OFFICIAL_CORRECTIONS', label: '16. Corrections' },
];

export const CurrentIntelligenceNewsAgentView: React.FC<
  CurrentIntelligenceNewsAgentViewProps
> = ({
  newsPipeline,
  newsAgentLogs,
  totalInternetScansCount,
  lastInternetScanTimestamp,
  isScanningNews,
  newsApiConfigured = false,
  onTriggerNewsScan,
  onOpenConstituencyEncyclopedia,
  onOpenPersonalityArchive,
}) => {
  const [selectedSubsection, setSelectedSubsection] = useState<
    'ALL' | NewsIntelligenceSubsection
  >('ALL');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [partyFilter, setPartyFilter] = useState<string>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [agentQueryTopic, setAgentQueryTopic] = useState<string>(
    'Machhlishahr Jaunpur Varanasi Bijnor ECI Election'
  );
  const [useGeminiGrounding, setUseGeminiGrounding] = useState<boolean>(true);
  const [autoSentinelCadence, setAutoSentinelCadence] = useState<
    'OFF' | '30S' | '60S' | '300S'
  >('60S');

  // Client-side autonomous sentinel loop that keeps checking the internet at the chosen cadence
  useEffect(() => {
    if (autoSentinelCadence === 'OFF') return undefined;
    const ms =
      autoSentinelCadence === '30S'
        ? 30_000
        : autoSentinelCadence === '60S'
        ? 60_000
        : 300_000;

    const timer = window.setInterval(() => {
      void onTriggerNewsScan(agentQueryTopic, useGeminiGrounding);
    }, ms);

    return () => window.clearInterval(timer);
  }, [autoSentinelCadence, agentQueryTopic, useGeminiGrounding, onTriggerNewsScan]);

  const filteredNews = useMemo(() => {
    return newsPipeline.filter((item) => {
      if (selectedSubsection !== 'ALL' && item.subsection !== selectedSubsection) {
        return false;
      }
      if (
        stateFilter !== 'ALL' &&
        !item.relatedStates.some((s) => s.includes(stateFilter)) &&
        !item.geographyScope.includes(stateFilter)
      ) {
        return false;
      }
      if (partyFilter !== 'ALL' && !item.relatedParties.includes(partyFilter)) {
        return false;
      }
      if (searchFilter.trim() !== '') {
        const q = searchFilter.trim().toLowerCase();
        const hay = `${item.headline} ${item.summary} ${item.publisher} ${item.geographyScope} ${item.relatedConstituencies.join(' ')} ${item.relatedPersonalities.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [newsPipeline, selectedSubsection, stateFilter, partyFilter, searchFilter]);

  const resolveConstituencyTargetId = (label: string): string => {
    if (label.toLowerCase().includes('machhlishahr')) return 'PC-UP-MACHHLISHAHR';
    if (label.toLowerCase().includes('bijnor')) return 'PC-UP-BIJNOR';
    return 'PC-UP-77';
  };

  const resolvePersonalityTargetId = (name: string): string => {
    const n = name.toLowerCase();
    if (n.includes('priya saroj')) return 'PER-PRIYA-SAROJ';
    if (n.includes('b.p. saroj')) return 'PER-BP-SAROJ';
    if (n.includes('rahul')) return 'PER-RAHUL-GANDHI';
    if (n.includes('yogi')) return 'PER-YOGI-ADITYANATH';
    if (n.includes('akhilesh')) return 'PER-AKHILESH-YADAV';
    if (n.includes('mamata')) return 'PER-MAMATA-BANERJEE';
    if (n.includes('sawant')) return 'PER-ARVIND-SAWANT';
    if (n.includes('ambedkar')) return 'PER-AMBEDKAR';
    return 'PER-NARENDRA-MODI';
  };

  return (
    <div className="space-y-6">
      {/* Top Autonomous Internet News Pipeline Sentinel Control Deck */}
      <section className="bg-white border border-slate-300 p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              <span>
                AUTONOMOUS INTERNET NEWS PIPELINE AGENT · SENTINEL v3.0 · PART 9 CURRENT
                INTELLIGENCE
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 tracking-tight">
              Always-On Internet News Sentinel &amp; Current Political Intelligence Terminal
            </h1>
            <p className="mt-1 text-xs text-slate-600 max-w-4xl leading-relaxed">
              Continuously crawls public RSS/XML news wires, PIB releases, ECI/CEO notifications,
              and live Google Search Grounding (`gemini-4-hydrogen`), deduplicating by SHA-256
              fingerprint, linking constituencies and political personalities, and enforcing the
              Part 9 Archival Date Guard (preventing old articles from appearing as breaking
              developments).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-300 rounded text-xs">
              <Clock className="w-3.5 h-3.5 text-slate-700" />
              <label htmlFor="sentinel-cadence-select" className="font-medium text-slate-700">
                Internet Check Loop:
              </label>
              <select
                id="sentinel-cadence-select"
                value={autoSentinelCadence}
                onChange={(e) =>
                  setAutoSentinelCadence(e.target.value as 'OFF' | '30S' | '60S' | '300S')
                }
                className="bg-white border border-slate-300 rounded px-2 py-0.5 font-mono text-xs text-slate-900"
              >
                <option value="30S">Every 30 Seconds (Always-On)</option>
                <option value="60S">Every 60 Seconds (Default)</option>
                <option value="300S">Every 5 Minutes</option>
                <option value="OFF">Manual Trigger Only</option>
              </select>
            </div>

            <div className="px-3 py-2 bg-slate-100 border border-slate-300 rounded text-xs font-mono text-slate-800 tabular-nums">
              Scans: {totalInternetScansCount} · Indexed: {newsPipeline.length} · Last Check:{' '}
              {lastInternetScanTimestamp.slice(11, 19)}Z
            </div>
          </div>
        </div>

        {/* Interactive Internet Topic Crawl Bar + Quick Topic Presets */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7">
            <label
              htmlFor="news-agent-topic-input"
              className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 mb-1"
            >
              Target Internet Crawl Query (Constituency, Politician, Election Cycle, or Policy
              Topic)
            </label>
            <div className="flex gap-2">
              <input
                id="news-agent-topic-input"
                type="text"
                value={agentQueryTopic}
                onChange={(e) => setAgentQueryTopic(e.target.value)}
                placeholder="e.g. Machhlishahr Jaunpur, Varanasi Form 20, Bijnor election, ECI Delimitation..."
                className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
              />
              <button
                type="button"
                disabled={isScanningNews}
                onClick={() => void onTriggerNewsScan(agentQueryTopic, useGeminiGrounding)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanningNews ? 'animate-spin' : ''}`} />
                <span>
                  {isScanningNews
                    ? 'Scanning Internet & Grounding...'
                    : 'Scan Internet & Ingest News Now'}
                </span>
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
              <span className="text-slate-500">Quick Crawl Targets:</span>
              {[
                'Machhlishahr Jaunpur B.P. Saroj Priya Saroj',
                'Varanasi Lok Sabha Narendra Modi',
                'Bijnor Lok Sabha Sugarcane Election',
                'Election Commission of India Delimitation 2027',
                'Uttar Pradesh 2027 Assembly Poll Seat Sharing',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAgentQueryTopic(preset);
                    void onTriggerNewsScan(preset, useGeminiGrounding);
                  }}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 transition-colors"
                >
                  {preset.split(' ').slice(0, 2).join(' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-2 p-3 bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-semibold text-slate-900">
                Gemini 4 Google Search Grounding
              </span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-mono text-[11px]">
                <input
                  type="checkbox"
                  checked={useGeminiGrounding}
                  onChange={(e) => setUseGeminiGrounding(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Enable `tools: [googleSearch]`</span>
              </label>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
              <span className="font-mono font-semibold text-slate-900">
                NewsAPI.org Server Connector
              </span>
              <span
                data-testid="newsapi-connector-status"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold border ${
                  newsApiConfigured
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}
              >
                {newsApiConfigured ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    <span>LIVE CONNECTED (SERVER SECRET)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3" />
                    <span>SET NEWS_API_KEY IN SECRETS</span>
                  </>
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Combines server-side NewsAPI.org live articles (`NEWS_API_KEY`), public RSS/XML wires
              (`news.google.com/rss`, `pib.gov.in`), and real-time Gemini web-search grounding.
            </p>
          </div>
        </div>

        {/* 2-Column Pipeline Telemetry: Monitored Internet Feeds + 5-Stage Agent Execution Log */}
        <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 border border-slate-200 p-3 bg-slate-50/60">
            <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-800 mb-2 flex items-center justify-between">
              <span>Monitored Internet Feeds ({MONITORED_INTERNET_FEEDS.length} Active)</span>
              <span className="text-emerald-800">NewsAPI + RSS + Grounded</span>
            </div>
            <div className="divide-y divide-slate-200 text-xs">
              {MONITORED_INTERNET_FEEDS.map((feed) => (
                <div key={feed.feedId} className="py-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{feed.name}</div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">{feed.url}</div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-700 shrink-0">
                    {feed.pollCadence}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 border border-slate-200 p-3 bg-slate-50/60">
            <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-800 mb-2 flex items-center justify-between">
              <span>Autonomous Pipeline Stage Execution Log</span>
              <span className="text-slate-600">
                Discovery → Dedup → Archival Guard → Entity Link → Publish
              </span>
            </div>
            <div className="divide-y divide-slate-200 max-h-36 overflow-y-auto text-xs font-mono">
              {newsAgentLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-1.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      className={`font-semibold ${
                        log.status === 'SUCCESS' ? 'text-emerald-800' : 'text-amber-800'
                      }`}
                    >
                      [{log.stage}]
                    </span>{' '}
                    <span className="text-slate-800">{log.detail}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0 tabular-nums">
                    {log.timestamp.slice(11, 19)}Z
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Part 9 — 17 Subsections Filter Bar & Multi-Faceted Search */}
      <section className="bg-white border border-slate-300 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
            Part 9 — Current Intelligence Stream ({filteredNews.length} Verified Pipeline Records)
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter news by constituency, person, issue..."
                className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-300 text-xs font-mono text-slate-900"
              />
            </div>

            <select
              aria-label="Filter news by State"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-300 font-mono text-xs text-slate-900"
            >
              <option value="ALL">All States / National</option>
              <option value="Uttar Pradesh">Uttar Pradesh (S24)</option>
              <option value="Maharashtra">Maharashtra (S13)</option>
              <option value="Bihar">Bihar (S04)</option>
              <option value="West Bengal">West Bengal (S25)</option>
            </select>

            <select
              aria-label="Filter news by Party"
              value={partyFilter}
              onChange={(e) => setPartyFilter(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-300 font-mono text-xs text-slate-900"
            >
              <option value="ALL">All Parties</option>
              <option value="BJP">BJP</option>
              <option value="SP">SP</option>
              <option value="INC">INC</option>
              <option value="BSP">BSP</option>
              <option value="SS-UBT">SS-UBT</option>
            </select>
          </div>
        </div>

        {/* 17 Subsections Selector */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUBSECTION_LABELS.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubsection(sub.id)}
              className={`px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                selectedSubsection === sub.id
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>

        {/* News Pipeline Articles List */}
        <div className="mt-4 divide-y divide-slate-200">
          {filteredNews.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-slate-600">
              No pipeline records match the selected filters. Click &ldquo;Scan Internet &amp;
              Ingest News Now&rdquo; above to crawl live sources.
            </div>
          ) : (
            filteredNews.map((item) => (
              <article key={item.id} className="py-4 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">[{item.subsection}]</span>
                    <span>·</span>
                    <span
                      className={`font-semibold ${
                        item.epistemicCategory === 'OFFICIAL_STATEMENT'
                          ? 'text-emerald-800'
                          : item.epistemicCategory === 'PUBLIC_DISCOURSE'
                          ? 'text-amber-800'
                          : 'text-slate-800'
                      }`}
                    >
                      {item.epistemicCategory}
                    </span>
                    <span>·</span>
                    <span>Evidence: {item.evidenceStatus}</span>
                    <span>·</span>
                    <span>Via: {item.discoveryMethod}</span>
                    {item.isArchivalDiscovery && (
                      <>
                        <span>·</span>
                        <span className="text-amber-800 font-semibold">
                          [ARCHIVAL DATE GUARD: HISTORICAL RECORD]
                        </span>
                      </>
                    )}
                  </div>
                  <div className="tabular-nums text-slate-500">
                    Event Date: {item.eventDate} · Published:{' '}
                    {item.publishedAt.slice(0, 16).replace('T', ' ')}Z
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">{item.headline}</h3>
                <p className="text-xs text-slate-700 leading-relaxed">{item.summary}</p>

                {/* Connected Entities & Source Metadata Strip */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-600">
                      Publisher: <strong className="text-slate-900">{item.publisher}</strong> (
                      {item.author}) · Scope: {item.geographyScope}
                    </span>

                    {item.relatedConstituencies.map((cLabel) => (
                      <button
                        key={cLabel}
                        type="button"
                        onClick={() =>
                          onOpenConstituencyEncyclopedia(resolveConstituencyTargetId(cLabel))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Open {cLabel}</span>
                      </button>
                    ))}

                    {item.relatedPersonalities.map((pName) => (
                      <button
                        key={pName}
                        type="button"
                        onClick={() =>
                          onOpenPersonalityArchive(resolvePersonalityTargetId(pName))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900"
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>Profile: {pName}</span>
                      </button>
                    ))}
                  </div>

                  <a
                    href={item.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-900 underline hover:text-slate-600 shrink-0"
                  >
                    <span>Original Source URL</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
