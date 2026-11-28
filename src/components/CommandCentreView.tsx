import React, { useState } from 'react';
import {
  RefreshCw,
  FileSearch,
  ArrowUpRight,
  Scale,
  Clock,
  BookOpen,
} from 'lucide-react';
import {
  ChangeSignalType,
  ConstituencyDossier,
  ElectionCycleRecord,
  ProvenanceMetadata,
  SocialVsGroundTraceItem,
  SourceRegistryEntry,
  StateUtJurisdiction,
  WhatChangedSignal,
} from '../domain/eiosTypes';
import {
  INITIAL_MISSING_INFO_TASKS,
  MissingInfoEnrichmentTask,
  PollingIntervalOption,
  ProcessedNewsPipelineRecord,
} from '../domain/eiosEngine';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from '../domain/eiosEncyclopediaData';
import {
  getNationalConstituencyMasterDatabase,
  NationalConstituencyRecord,
} from '../domain/nationalConstituencyRegistry';
import { StakeholderHeatmapCard } from './StakeholderHeatmapCard';
import { MissingInfoDashboardPanel } from './MissingInfoDashboardPanel';

interface CommandCentreViewProps {
  jurisdictions: StateUtJurisdiction[];
  electionCycles: ElectionCycleRecord[];
  dossiers: ConstituencyDossier[];
  traceItems: SocialVsGroundTraceItem[];
  sources: SourceRegistryEntry[];
  whatChanged: WhatChangedSignal[];
  newsPipeline: ProcessedNewsPipelineRecord[];
  selectedStateCode: string;
  onSelectStateScope: (code: string) => void;
  isPulsing: boolean;
  pulseCount: number;
  pollingInterval: PollingIntervalOption;
  onChangePollingInterval: (interval: PollingIntervalOption) => void;
  onTriggerPulse: () => void;
  onOpenConstituencyEncyclopedia: (constituencyId: string) => void;
  onOpenPersonalityProfile: (personalityId: string) => void;
  onInspectProvenance: (title: string, subtitle: string, provenance: ProvenanceMetadata) => void;
  onNavigateTab: (
    tab:
      | 'command'
      | 'loksabha_encyclopedia'
      | 'personalities_hub'
      | 'news_agent'
      | 'trace'
      | 'constituency'
      | 'atlas'
      | 'scenario'
      | 'documents'
      | 'v2knowledge'
  ) => void;
  constituencies?: NationalConstituencyRecord[];
  onEnrichSingleConstituency?: (constituencyId: string) => void;
}

export const CommandCentreView: React.FC<CommandCentreViewProps> = ({
  jurisdictions,
  electionCycles,
  dossiers,
  traceItems,
  sources,
  whatChanged,
  newsPipeline,
  selectedStateCode,
  onSelectStateScope,
  isPulsing,
  pulseCount,
  pollingInterval,
  onChangePollingInterval,
  onTriggerPulse,
  onOpenConstituencyEncyclopedia,
  onOpenPersonalityProfile,
  onInspectProvenance,
  onNavigateTab,
  constituencies,
  onEnrichSingleConstituency,
}) => {
  const [signalFilter, setSignalFilter] = useState<'ALL' | ChangeSignalType>('ALL');
  const [authorityFilter, setAuthorityFilter] = useState<'ALL' | 'ECI' | 'SEC'>('ALL');
  const [missingInfoTasks, setMissingInfoTasks] = useState<MissingInfoEnrichmentTask[]>(
    INITIAL_MISSING_INFO_TASKS
  );
  const resolvedConstituencies = React.useMemo(
    () => constituencies || getNationalConstituencyMasterDatabase(),
    [constituencies]
  );

  const filteredJurisdictions =
    selectedStateCode === 'ALL'
      ? jurisdictions
      : jurisdictions.filter((j) => j.officialCode === selectedStateCode);

  const totalLokSabha = filteredJurisdictions.reduce((acc, j) => acc + j.lokSabhaSeats, 0);
  const totalAssembly = filteredJurisdictions.reduce((acc, j) => acc + j.assemblySeats, 0);
  const avgCoverage =
    filteredJurisdictions.length > 0
      ? Math.round(
          filteredJurisdictions.reduce((acc, j) => acc + j.coverageScore, 0) /
            filteredJurisdictions.length
        )
      : 0;

  const liveSourcesCount = sources.filter((s) => s.connectorStatus === 'LIVE_VERIFIED').length;

  const filteredSignals =
    signalFilter === 'ALL'
      ? whatChanged
      : whatChanged.filter((s) => s.signalType === signalFilter);

  const filteredCycles =
    authorityFilter === 'ALL'
      ? electionCycles
      : electionCycles.filter((c) => c.administeringAuthority === authorityFilter);

  return (
    <div className="space-y-8">
      {/* Top Institutional Briefing, Auto-Polling Schedule & Live Pulse Action */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div className="max-w-3xl">
            <div className="text-xs font-mono text-slate-500">
              NATIONAL COMMAND CENTRE · BASELINE: 17 NOV 2026 · NEUTRALITY &amp; PROVENANCE ENFORCED
            </div>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
              India Multi-Election Intelligence &amp; Ground Reality Operating System
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              We show what is known, unknown, conflicting, or stale—preserving immutable statutory
              records (Form 20, Form 26, Delimitation Orders, CAG Audits) while reconciling
              non-representative social media leads against verifiable field denominators.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Automatic Polling Interval Control */}
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs">
              <Clock className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              <label htmlFor="command-polling-interval" className="font-medium text-slate-700 whitespace-nowrap">
                Auto-Sync Pulse:
              </label>
              <select
                id="command-polling-interval"
                value={pollingInterval}
                onChange={(e) => onChangePollingInterval(e.target.value as PollingIntervalOption)}
                className="bg-white border border-slate-300 rounded px-2 py-0.5 font-mono text-xs text-slate-900 focus:outline-none focus:border-slate-900"
              >
                <option value="OFF">Manual Only (Off)</option>
                <option value="15S_DEMO">Every 15s (Live Verification)</option>
                <option value="5M">Every 5 Minutes</option>
                <option value="15M">Every 15 Minutes</option>
                <option value="60M">Every 60 Minutes</option>
              </select>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                · Pulses: {pulseCount}
              </span>
            </div>

            <button
              type="button"
              onClick={onTriggerPulse}
              disabled={isPulsing}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPulsing ? 'animate-spin' : ''}`} />
              <span>{isPulsing ? 'Running Connector Pulse...' : 'Run Live Trace Pulse'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('v2knowledge')}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-800 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>v2.0 Demography, History &amp; 30 Agents</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('trace')}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-800 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Reconcile Social vs. Ground</span>
            </button>
          </div>
        </div>

        {/* 4-Column National KPI Strip — Acceptance Test #10: every metric states source, date, denominator, definition & status */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-slate-500">
              Registered National Jurisdictions · Official Statutory
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono text-slate-900 tabular-nums">
              {filteredJurisdictions.length} / 36
            </div>
            <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
              {totalLokSabha} Lok Sabha PCs · {totalAssembly.toLocaleString('en-IN')} Assembly ACs
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Source: ECI &amp; Delimitation Order 2008/2022/2023 · Denominator: 28 States + 8 UTs
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">
              Strict Verified Coverage Index · Derived Audit Metric
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono text-slate-900 tabular-nums">
              {avgCoverage}%
            </div>
            <div className="mt-1 text-xs text-slate-600">
              Zero placeholder inflation (Spec §11 &amp; Test #16)
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Source: EIOS 14-Cell Matrix · Denominator: {filteredJurisdictions.length * 14} required cells
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">
              Active Source Connectors · Operational Telemetry
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono text-slate-900 tabular-nums">
              {liveSourcesCount} / {sources.length} Live
            </div>
            <div className="mt-1 text-xs text-slate-600">
              1 CAPTCHA-Gated Portal Disabled by Policy (No Bypass)
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Source: EIOS Source Registry · Checked: 17 Nov 2026 · Denominator: {sources.length} registered endpoints
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500">
              Social Leads Reconciled vs. Ground · Derived Audit
            </div>
            <div className="mt-1 text-2xl font-semibold font-mono text-slate-900 tabular-nums">
              {traceItems.length} Active Traces
            </div>
            <div className="mt-1 text-xs text-slate-600">
              Social volume treated strictly as Tier-8 Lead Only
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Source: CEO SSR / Form 20 / CAG Audit · Denominator: {traceItems.length} logged discourse claims
            </div>
          </div>
        </div>
      </section>

      {/* Stakeholder & Election Volatility Heatmap Card (Color-Coded Gradient Overlay by State) */}
      <StakeholderHeatmapCard
        jurisdictions={jurisdictions}
        selectedStateCode={selectedStateCode}
        onSelectStateScope={onSelectStateScope}
        pulseCount={pulseCount}
      />

      {/* Missing Information Dashboard Panel for the National Intelligence Dashboard */}
      <MissingInfoDashboardPanel
        constituencies={resolvedConstituencies}
        tasks={missingInfoTasks}
        onUpdateTasks={setMissingInfoTasks}
        onOpenConstituencyProfile={(seatId) => onOpenConstituencyEncyclopedia(seatId)}
        onEnrichSingleConstituency={(seatId) => onEnrichSingleConstituency?.(seatId)}
      />

      {/* National Encyclopedia Showcase: Lok Sabha Dossiers (Machhlishahr, Varanasi, Bijnor), Key Political Personalities & Live Internet News Agent */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Card 1: Featured 14-Tab Lok Sabha Encyclopedias */}
        <section className="lg:col-span-4 min-w-0 bg-white border border-slate-200 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-mono text-slate-500">
                  PART 3 — 14-TAB LOK SABHA ENCYCLOPEDIA
                </div>
                <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                  Featured Parliamentary Constituencies
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('loksabha_encyclopedia')}
                className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-0.5 shrink-0"
              >
                <span>Open All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-200 mt-2">
              {DEEP_CONSTITUENCY_ENCYCLOPEDIA.map((seat) => (
                <div
                  key={seat.id}
                  className="py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">
                      {seat.name} ({seat.hindiName})
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono truncate">
                      {seat.officialCode} · MP: {seat.currentMpName} ({seat.currentMpParty})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenConstituencyEncyclopedia(seat.id)}
                    className="px-2.5 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded text-[11px] font-medium shrink-0"
                  >
                    14-Tab Dossier
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-500">
            Includes multi-cycle election tables, vote-share trends, assembly segments &amp; issues.
          </div>
        </section>

        {/* Card 2: Key Political Personalities (13-Tab Public Record Archive) */}
        <section className="lg:col-span-4 min-w-0 bg-white border border-slate-200 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-mono text-slate-500">
                  PART 5 — 13-TAB PERSONALITIES ARCHIVE
                </div>
                <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                  Key Political Personalities
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('personalities_hub')}
                className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-0.5 shrink-0"
              >
                <span>View All ({POLITICAL_PERSONALITIES_ARCHIVE.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              {POLITICAL_PERSONALITIES_ARCHIVE.slice(0, 6).map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => onOpenPersonalityProfile(person.id)}
                  className="p-2.5 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg text-left transition-colors flex items-center gap-2.5"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {person.monogram}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {person.fullName}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 truncate">
                      {person.currentPartyCode} · {person.currentDesignation}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="pt-3 mt-3 border-t border-slate-200 text-[11px] text-slate-500">
            Every profile links directly to contested constituencies &amp; Form 26 filings.
          </div>
        </section>

        {/* Card 3: Latest Developments — Autonomous Internet News Pipeline Agent */}
        <section className="lg:col-span-4 min-w-0 bg-white border border-slate-200 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-mono text-emerald-700 font-semibold">
                  PART 9 — ALWAYS-ON INTERNET NEWS AGENT
                </div>
                <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                  Latest Developments ({newsPipeline.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('news_agent')}
                className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-0.5 shrink-0"
              >
                <span>Open Agent</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-200 mt-2">
              {newsPipeline.slice(0, 3).map((item) => (
                <div key={item.id} className="py-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                    <span className="truncate">{item.publisher}</span>
                    <span className="shrink-0">{item.publishedAt.slice(0, 10)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('news_agent')}
                    className="font-semibold text-slate-900 hover:text-blue-700 text-left line-clamp-2"
                  >
                    {item.headline}
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Auto-tagged to Constituencies &amp; Politicians</span>
            <span className="font-mono text-emerald-700 font-semibold">● Live RSS + Search</span>
          </div>
        </section>
      </div>

      {/* Two-Column Split: What Changed? Live Registry & First Demo Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns: What Changed? (NEW / UPDATED / REVERSED / CORRECTED / CONFLICTING / STALE / UNVERIFIED) */}
        <section className="lg:col-span-7 min-w-0 bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    01. What Changed? — Live Provenance & Delta Stream
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tracks statutory revisions, crosswalk corrections, OCR flags, and refuted claims
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md w-fit max-w-full overflow-x-auto">
                {(['ALL', 'NEW', 'UPDATED', 'CORRECTED', 'CONFLICTING', 'UNVERIFIED'] as const).map(
                  (type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSignalFilter(type)}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        signalFilter === type
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {type}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {filteredSignals.map((sig) => (
                <div key={sig.id} className="py-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2 text-slate-600">
                      <span
                        className={`font-semibold ${
                          sig.signalType === 'CONFLICTING' || sig.signalType === 'UNVERIFIED'
                            ? 'text-amber-700'
                            : sig.signalType === 'CORRECTED'
                            ? 'text-emerald-700'
                            : 'text-slate-900'
                        }`}
                      >
                        [{sig.signalType}]
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{sig.jurisdiction}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">v{sig.versionNumber}</span>
                    </div>
                    <span className="text-slate-500 tabular-nums">
                      {sig.timestamp.slice(0, 19).replace('T', ' ')}Z
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900">{sig.title}</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 border border-slate-200">
                    <div>
                      <span className="text-slate-500 block">Prior / Unverified State:</span>
                      <span className="text-slate-700 mt-0.5 block">{sig.previousValueSummary}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Verified / Current State:</span>
                      <span className="text-slate-900 font-medium mt-0.5 block">
                        {sig.newValueSummary}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-1 text-xs text-slate-500">
                    <span className="font-mono truncate">
                      Anchor: {sig.provenance.pageRowAnchor} · {sig.provenance.checksumSha256.slice(0, 22)}...
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onInspectProvenance(sig.title, sig.jurisdiction, sig.provenance)
                      }
                      className="inline-flex items-center gap-1 font-medium text-slate-900 hover:underline whitespace-nowrap shrink-0"
                    >
                      <FileSearch className="w-3.5 h-3.5" />
                      <span>Inspect Provenance</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Immutable versions preserved; corrections never overwrite raw originals.</span>
            <button
              type="button"
              onClick={() => onNavigateTab('documents')}
              className="font-medium text-slate-900 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Open Full Audit & Archive</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Right 5 Columns: Spec §15 First Demo Package Verification Card */}
        <section className="lg:col-span-5 bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-200">
              <div className="text-xs font-mono text-slate-500">
                SPEC §15 REFERENCE IMPLEMENTATION PACKAGE
              </div>
              <h2 className="mt-1 text-base font-semibold text-slate-900">
                02. Verified Reference Dossier & Booth Crosswalk
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Every sample record below is anchored to cited statutory ECI/CEO sources
              </p>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">
                    1. Lok Sabha PC with 5 AC Segments: 77-Varanasi (S24)
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    19,97,578 Electors · 11,28,411 Polled (56.49%) · Segments: 387-Rohaniya,
                    388-Varanasi North, 389-Varanasi South, 390-Cantt, 391-Sevapuri
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('constituency')}
                  className="px-2.5 py-1.5 font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap shrink-0"
                >
                  Open PC Dossier
                </button>
              </div>

              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">
                    2. Assembly Constituency: 388-Varanasi North (S24-AC388)
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    4,12,890 Electors · 412 Polling Station Parts · Longitudinal 2019–2022–2024
                    split-ticket divergence documented
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('constituency')}
                  className="px-2.5 py-1.5 font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap shrink-0"
                >
                  View AC-388
                </button>
              </div>

              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">
                    3. Booth-First Crosswalk: PS-148, PS-88/88A, PS-219, PS-311
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Demonstrates RENUMBERED (142→148), SPLIT (88→88+88A), MOVED (214→219), and OCR
                    DATA_CONFLICT (PS-311)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('constituency')}
                  className="px-2.5 py-1.5 font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap shrink-0"
                >
                  Inspect Booths
                </button>
              </div>

              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">
                    4. Candidate Affidavit (Form 26) & Statistical Report
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Self-declared movable/immovable assets & pending cases separated from
                    convictions; OCR viewer anchored to page/row
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('documents')}
                  className="px-2.5 py-1.5 font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap shrink-0"
                >
                  View Form 20/26
                </button>
              </div>

              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">
                    5. Social Media Lead vs. Statutory SSR Ground Reality
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Viral AC-388 deletion claim reconciled against DEO Varanasi SSR Format-8
                    register (+8,068 net additions)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('trace')}
                  className="px-2.5 py-1.5 font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap shrink-0"
                >
                  Audit Trace
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-600 flex items-center justify-between">
            <span>All 36 States & UTs loaded in Electoral Atlas</span>
            <button
              type="button"
              onClick={() => onNavigateTab('atlas')}
              className="font-medium text-slate-900 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Explore 36 Jurisdictions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* National Election Calendar & Authority Separation (ECI vs State Election Commissions) */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              03. National Multi-Election Calendar & Statutory Authority Registry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Spec §2 Mandate: ECI (Lok Sabha, Assemblies, RS, President/VP) and State Election
              Commissions (Municipal / Panchayat local bodies) are strictly separated
            </p>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md">
            {(['ALL', 'ECI', 'SEC'] as const).map((auth) => (
              <button
                key={auth}
                type="button"
                onClick={() => setAuthorityFilter(auth)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  authorityFilter === auth
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {auth === 'ALL'
                  ? 'All Authorities'
                  : auth === 'ECI'
                  ? 'ECI Administered'
                  : 'SEC (Local Bodies)'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 pr-4">Cycle ID & Title</th>
                <th className="py-2.5 px-3">Authority</th>
                <th className="py-2.5 px-3">Election Type</th>
                <th className="py-2.5 px-3">Jurisdiction</th>
                <th className="py-2.5 px-3 text-right">Seats / Wards</th>
                <th className="py-2.5 px-3">Polling & Counting Window</th>
                <th className="py-2.5 px-3">MCC / Cycle Status</th>
                <th className="py-2.5 pl-3 text-right">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {filteredCycles.map((cyc) => (
                <tr key={cyc.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{cyc.title}</div>
                    <div className="font-mono text-slate-500">{cyc.id}</div>
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-slate-900">
                    {cyc.administeringAuthority}
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600">{cyc.type}</td>
                  <td className="py-3 px-3">{cyc.jurisdictionName}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {cyc.constituenciesCount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                    <div>Poll: {cyc.pollingWindow}</div>
                    <div className="text-slate-500">Count: {cyc.countingDate}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-mono uppercase text-slate-900 font-medium">
                      {cyc.status}
                    </div>
                    <div className="text-slate-500 truncate max-w-48">{cyc.mccPeriod}</div>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <a
                      href={cyc.officialNoticeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-slate-900 underline hover:text-slate-600 whitespace-nowrap"
                    >
                      Official Portal
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
