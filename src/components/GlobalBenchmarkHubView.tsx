import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Globe2,
  Layers,
  Scale,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CAPABILITY_INHERITANCE_MATRIX,
  COMPETITOR_CATEGORY_LABELS,
  COMPETITOR_FEATURE_MATRIX,
  CompetitorAuditRecord,
  CompetitorCategory,
  computeBenchmarkProgressMetrics,
  filterGlobalCompetitors,
  GLOBAL_COMPETITOR_DIRECTORY,
  GLOBAL_JURISDICTION_REGISTRY,
  LICENSING_LEGAL_REGISTER,
  PRODUCT_GAP_REGISTER,
  RESEARCH_AGENT_LEDGER,
  ResearchTaskState,
} from '../domain/globalBenchmarkRegistry';

type BenchmarkSubTab =
  | 'DASHBOARD'
  | 'DIRECTORY'
  | 'FEATURE_MATRIX'
  | 'INHERITANCE_GAPS'
  | 'GLOBAL_EXPANSION';

function formatResearchState(state: ResearchTaskState): string {
  return state.replace(/_/g, ' ');
}

function getResearchStateTone(state: ResearchTaskState): string {
  switch (state) {
    case 'RESEARCH_COMPLETED':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'RESEARCH_IN_PROGRESS':
      return 'text-blue-700 dark:text-blue-400';
    case 'LICENSING_APPROVAL_REQUIRED':
    case 'CREDENTIALS_REQUIRED':
    case 'API_UNAVAILABLE':
      return 'text-amber-700 dark:text-amber-400';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

export const GlobalBenchmarkHubView: React.FC = () => {
  const [subTab, setSubTab] = useState<BenchmarkSubTab>('DASHBOARD');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<CompetitorCategory | 'ALL'>('ALL');
  const [scopeFilter, setScopeFilter] = useState<'ALL' | 'GLOBAL' | 'INDIA' | 'REGIONAL'>('ALL');
  const [apiFilter, setApiFilter] = useState<'ALL' | CompetitorAuditRecord['apiAvailable']>('ALL');
  const [selectedCompetitorId, setSelectedCompetitorId] = useState<string>(
    GLOBAL_COMPETITOR_DIRECTORY[0].id
  );
  const [featureStatusFilter, setFeatureStatusFilter] = useState<
    'ALL' | 'IMPLEMENTED_AND_TESTED' | 'PARTIAL_SEED_DEPTH' | 'GAP_PLANNED'
  >('ALL');
  const [selectedCountryIso, setSelectedCountryIso] = useState<string>('IN');

  const metrics = useMemo(() => computeBenchmarkProgressMetrics(), []);

  const filteredCompetitors = useMemo(
    () =>
      filterGlobalCompetitors(GLOBAL_COMPETITOR_DIRECTORY, {
        query: searchQuery,
        category: categoryFilter,
        scope: scopeFilter,
        apiFilter,
      }),
    [searchQuery, categoryFilter, scopeFilter, apiFilter]
  );

  const selectedCompetitor = useMemo(
    () =>
      filteredCompetitors.find((c) => c.id === selectedCompetitorId) ||
      filteredCompetitors[0] ||
      GLOBAL_COMPETITOR_DIRECTORY[0],
    [filteredCompetitors, selectedCompetitorId]
  );

  const filteredFeatures = useMemo(
    () =>
      featureStatusFilter === 'ALL'
        ? COMPETITOR_FEATURE_MATRIX
        : COMPETITOR_FEATURE_MATRIX.filter((f) => f.eiosCurrentState === featureStatusFilter),
    [featureStatusFilter]
  );

  const selectedJurisdiction = useMemo(
    () =>
      GLOBAL_JURISDICTION_REGISTRY.find((c) => c.isoCode === selectedCountryIso) ||
      GLOBAL_JURISDICTION_REGISTRY[0],
    [selectedCountryIso]
  );

  const handleExportBenchmarkLedger = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      title: 'EIOS Global Competitor Benchmark, India Source Directory & Global Expansion Registry',
      metrics,
      competitorDirectory: GLOBAL_COMPETITOR_DIRECTORY,
      featureComparisonMatrix: COMPETITOR_FEATURE_MATRIX,
      capabilityInheritanceMatrix: CAPABILITY_INHERITANCE_MATRIX,
      productGapRegister: PRODUCT_GAP_REGISTER,
      licensingLegalRegister: LICENSING_LEGAL_REGISTER,
      globalJurisdictionRegistry: GLOBAL_JURISDICTION_REGISTRY,
      researchAgentLedger: RESEARCH_AGENT_LEDGER,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eios-global-competitor-benchmark-ledger.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-mono uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Global Competitor Benchmark &amp; Product Architecture Research Database
            </div>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Global Benchmark, India Source Directory &amp; Expansion Registry
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Evidence-backed audit of {metrics.totalPlatforms} global and Indian electoral,
              parliamentary, democracy, archival, and news platforms across 30 core capabilities,
              paired with EIOS&apos;s honest readiness assessment and 6-continent expansion schema.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportBenchmarkLedger}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 self-start"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Research Ledger (JSON)</span>
          </button>
        </div>

        {/* Sub-view Switcher */}
        <div
          role="tablist"
          aria-label="Global Benchmark Research Views"
          className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs"
        >
          {(
            [
              { id: 'DASHBOARD', label: 'Progress & Ledger' },
              {
                id: 'DIRECTORY',
                label: `Competitor Directory (${metrics.totalPlatforms})`,
              },
              {
                id: 'FEATURE_MATRIX',
                label: `30-Feature Matrix (${metrics.totalFeaturesAudited})`,
              },
              {
                id: 'INHERITANCE_GAPS',
                label: `Inheritance, Gaps & Legal (${metrics.totalGaps})`,
              },
              {
                id: 'GLOBAL_EXPANSION',
                label: `Global Expansion Registry (${metrics.continentsCovered} Continents)`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                subTab === tab.id
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: PROGRESS & 15-AGENT RESEARCH LEDGER */}
      {subTab === 'DASHBOARD' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Audited Platforms (25-Field)
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {metrics.totalPlatforms}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.globalOrRegionalPlatforms} Global/Regional · {metrics.indiaPlatforms} India
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                EIOS 30-Feature Readiness
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {metrics.featuresImplemented} / {metrics.totalFeaturesAudited}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.featuresPartial} Partial Seed · {metrics.featuresGap} Planned Gaps
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                API Availability Across Sources
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {metrics.openApiCount} Open/Key
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.noApiCount} Lack Public REST API (incl. ECI, MyNeta, PRS)
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Global Expansion Schema
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {metrics.globalJurisdictionsReady} Countries
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {metrics.continentsCovered} Continents · {metrics.p0Gaps} P0 Gaps Tracked
              </div>
            </div>
          </div>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  15-Agent Research Automation Ledger
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Explicit distinction between completed audits, credentials-required sources, and
                  licensing-restricted feeds. No continuous background workers claimed until Stage B
                  Cloud Scheduler deployment.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {metrics.completedAgents} / {metrics.totalResearchAgents} Completed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 px-3">Research Agent</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Verified Outputs Stored</th>
                    <th className="py-2 pl-3">Next Follow-Up Task</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {RESEARCH_AGENT_LEDGER.map((agent) => (
                    <tr
                      key={agent.agentNumber}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-500">
                        {String(agent.agentNumber).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                        <div>{agent.agentName}</div>
                        <div className="text-[11px] font-normal text-slate-500">{agent.scope}</div>
                      </td>
                      <td
                        className={`py-2.5 px-3 font-mono text-[11px] font-semibold whitespace-nowrap ${getResearchStateTone(
                          agent.status
                        )}`}
                      >
                        {formatResearchState(agent.status)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        {agent.outputsStored}
                      </td>
                      <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-400">
                        {agent.nextFollowUpTask}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: COMPETITOR MASTER AUDIT DIRECTORY */}
      {subTab === 'DIRECTORY' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-wrap items-center gap-3 text-xs">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Filter competitor directory"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search platform, API, coverage, India source, methodology..."
                className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
              />
            </div>

            <select
              aria-label="Filter by competitor category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CompetitorCategory | 'ALL')}
              className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">All Categories (A–F)</option>
              {(Object.keys(COMPETITOR_CATEGORY_LABELS) as CompetitorCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {COMPETITOR_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by geographic scope"
              value={scopeFilter}
              onChange={(e) =>
                setScopeFilter(e.target.value as 'ALL' | 'GLOBAL' | 'INDIA' | 'REGIONAL')
              }
              className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">All Scopes</option>
              <option value="INDIA">India-Specific</option>
              <option value="GLOBAL">Global</option>
              <option value="REGIONAL">Regional (EU/OECD/OSCE)</option>
            </select>

            <select
              aria-label="Filter by API availability"
              value={apiFilter}
              onChange={(e) =>
                setApiFilter(e.target.value as 'ALL' | CompetitorAuditRecord['apiAvailable'])
              }
              className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Any API Status</option>
              <option value="PUBLIC_OPEN">Public Open API</option>
              <option value="TOKEN_OR_KEY">Token / Key API</option>
              <option value="LIMITED_OR_UNOFFICIAL">Limited / Unofficial</option>
              <option value="NONE">No Public API</option>
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Platform List */}
            <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800 max-h-[680px] overflow-y-auto">
              {filteredCompetitors.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No platforms match the current filters.
                </div>
              ) : (
                filteredCompetitors.map((comp) => {
                  const isActive = comp.id === selectedCompetitor.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setSelectedCompetitorId(comp.id)}
                      className={`w-full text-left p-3.5 transition-colors space-y-1 ${
                        isActive
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold truncate">{comp.platform}</span>
                        <span
                          className={`font-mono text-[10px] shrink-0 ${
                            isActive ? 'opacity-80' : 'text-slate-500'
                          }`}
                        >
                          {comp.scope}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isActive ? 'opacity-85' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {comp.organisation} · {comp.historicalDepth}
                      </div>
                    </button>
                  );
                })
              )}
            </aside>

            {/* Right 25-Field Mandatory Audit Dossier */}
            <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    {COMPETITOR_CATEGORY_LABELS[selectedCompetitor.category]} ·{' '}
                    {selectedCompetitor.country}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedCompetitor.platform}
                  </h2>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Organisation: <strong>{selectedCompetitor.organisation}</strong> · Audit Status:{' '}
                    <span
                      className={`font-mono font-semibold ${getResearchStateTone(
                        selectedCompetitor.researchState
                      )}`}
                    >
                      {formatResearchState(selectedCompetitor.researchState)}
                    </span>
                  </div>
                </div>
                <a
                  href={selectedCompetitor.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                {[
                  ['Main Purpose', selectedCompetitor.mainPurpose],
                  ['Main Users', selectedCompetitor.mainUsers],
                  ['Data Coverage', selectedCompetitor.dataCoverage],
                  ['Historical Depth', selectedCompetitor.historicalDepth],
                  ['Data Granularity', selectedCompetitor.dataGranularity],
                  ['Candidate Records', selectedCompetitor.candidateRecords],
                  ['Political Biographies', selectedCompetitor.politicalBiographies],
                  ['Party Records', selectedCompetitor.partyRecords],
                  ['News Integration', selectedCompetitor.newsIntegration],
                  ['Multimedia', selectedCompetitor.multimedia],
                  ['Search', selectedCompetitor.search],
                  ['Visualisation', selectedCompetitor.visualisation],
                  ['API Availability', selectedCompetitor.api],
                  ['Download Formats', selectedCompetitor.download],
                  ['Update Frequency', selectedCompetitor.updateFrequency],
                  ['Methodology', selectedCompetitor.methodology],
                  ['Access Model', selectedCompetitor.accessModel],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="pb-2.5 border-b border-slate-100 dark:border-slate-800/80"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      {label}
                    </dt>
                    <dd className="mt-1 text-slate-800 dark:text-slate-200 leading-relaxed">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-xs">
                <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">
                  <div className="font-mono text-[10px] uppercase font-semibold text-emerald-800 dark:text-emerald-300">
                    Demonstrated Strengths
                  </div>
                  <p className="mt-1.5 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedCompetitor.strengths}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60">
                  <div className="font-mono text-[10px] uppercase font-semibold text-amber-800 dark:text-amber-300">
                    Evidence-Backed Limitations
                  </div>
                  <p className="mt-1.5 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedCompetitor.limitations}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60">
                  <div className="font-mono text-[10px] uppercase font-semibold text-blue-800 dark:text-blue-300">
                    EIOS Improvement Opportunity
                  </div>
                  <p className="mt-1.5 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedCompetitor.eiosOpportunity}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: 30-FEATURE COMPARISON MATRIX */}
      {subTab === 'FEATURE_MATRIX' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                30-Feature Global vs. India vs. EIOS Comparison Matrix
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Honest separation of features implemented &amp; verified in EIOS today vs. partial
                seed-depth prototypes vs. planned infrastructure gaps.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'ALL', label: 'All 30' },
                  {
                    id: 'IMPLEMENTED_AND_TESTED',
                    label: `Implemented (${metrics.featuresImplemented})`,
                  },
                  { id: 'PARTIAL_SEED_DEPTH', label: `Partial Seed (${metrics.featuresPartial})` },
                  { id: 'GAP_PLANNED', label: `Planned Gap (${metrics.featuresGap})` },
                ] as const
              ).map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  onClick={() => setFeatureStatusFilter(flt.id)}
                  className={`px-2.5 py-1 rounded font-mono text-[11px] font-semibold ${
                    featureStatusFilter === flt.id
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {flt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 px-2">Capability</th>
                  <th className="py-2 px-2">Global Leaders</th>
                  <th className="py-2 px-2">India Sources</th>
                  <th className="py-2 px-2">EIOS Status</th>
                  <th className="py-2 px-2">Priority</th>
                  <th className="py-2 pl-2">Observed Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredFeatures.map((row) => (
                  <tr
                    key={row.number}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 align-top"
                  >
                    <td className="py-2.5 pr-2 font-mono tabular-nums text-slate-500">
                      {String(row.number).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-2 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.feature}
                    </td>
                    <td className="py-2.5 px-2 text-slate-700 dark:text-slate-300">
                      {row.globalLeaders}
                    </td>
                    <td className="py-2.5 px-2 text-slate-700 dark:text-slate-300">
                      {row.indiaSources}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] font-semibold whitespace-nowrap">
                      <span
                        className={
                          row.eiosCurrentState === 'IMPLEMENTED_AND_TESTED'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : row.eiosCurrentState === 'PARTIAL_SEED_DEPTH'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }
                      >
                        {row.eiosCurrentState.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {row.eiosPriority}
                    </td>
                    <td className="py-2.5 pl-2 text-slate-600 dark:text-slate-400">
                      {row.evidenceNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: CAPABILITY INHERITANCE, PRODUCT GAPS & LICENSING RISK REGISTER */}
      {subTab === 'INHERITANCE_GAPS' && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <Layers className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Best-in-Class Capability Inheritance Blueprints ({CAPABILITY_INHERITANCE_MATRIX.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {CAPABILITY_INHERITANCE_MATRIX.map((cap) => (
                <article
                  key={cap.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {cap.eiosModule}
                    </h3>
                    <span className="font-mono text-[10px] text-slate-500">{cap.id}</span>
                  </div>
                  <div className="font-mono text-[11px] text-blue-700 dark:text-blue-400">
                    Sources: {cap.referencePlatforms.join(' + ')}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>EIOS Synthesis:</strong> {cap.proposedImplementation}
                  </p>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    <strong>DB Tables:</strong>{' '}
                    <code className="font-mono">{cap.requiredDatabaseStructures}</code>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    <strong>Acceptance Criteria:</strong> {cap.testingCriteria}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Prioritised Product Gap &amp; Backlog Register ({PRODUCT_GAP_REGISTER.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {PRODUCT_GAP_REGISTER.map((gap) => (
                <div key={gap.id} className="py-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900 dark:text-white">
                      <span className="font-mono text-blue-700 dark:text-blue-400 mr-2">
                        [{gap.priority} · {gap.id}]
                      </span>
                      {gap.title}
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      {gap.domain} · Complexity: {gap.estimatedComplexity}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{gap.reason}</p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    <strong>Dependencies:</strong> {gap.dependencies} · <strong>Acceptance:</strong>{' '}
                    {gap.acceptanceCriteria}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <Scale className="w-4 h-4 text-slate-700 dark:text-slate-300" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Data Licensing &amp; Legal Compliance Risk Register ({LICENSING_LEGAL_REGISTER.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {LICENSING_LEGAL_REGISTER.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {item.sourceGroup}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold shrink-0 ${
                        item.riskLevel === 'HIGH'
                          ? 'text-red-700 dark:text-red-400'
                          : item.riskLevel === 'MEDIUM'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {item.riskLevel} RISK
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">{item.licenceOrTerms}</div>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong>EIOS Control:</strong> {item.eiosComplianceControl}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: GLOBAL EXPANSION JURISDICTION REGISTRY */}
      {subTab === 'GLOBAL_EXPANSION' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800">
            <div className="p-3.5 text-xs font-mono uppercase text-slate-500">
              Configurable Country Schemas (6 Continents)
            </div>
            {GLOBAL_JURISDICTION_REGISTRY.map((country) => {
              const isSelected = country.isoCode === selectedJurisdiction.isoCode;
              return (
                <button
                  key={country.isoCode}
                  type="button"
                  onClick={() => setSelectedCountryIso(country.isoCode)}
                  className={`w-full text-left p-3.5 flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">
                      {country.countryName} ({country.isoCode})
                    </div>
                    <div
                      className={`text-[11px] ${
                        isSelected ? 'opacity-80' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {country.continent} ·{' '}
                      {country.operationalStatus === 'PRIMARY_OPERATIONAL_INDIA'
                        ? 'Primary Operational'
                        : 'Schema Validated'}
                    </div>
                  </div>
                  {country.operationalStatus === 'PRIMARY_OPERATIONAL_INDIA' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <Globe2 className="w-4 h-4 opacity-60 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-mono text-blue-700 dark:text-blue-400">
                  ISO {selectedJurisdiction.isoCode} · {selectedJurisdiction.continent} ·{' '}
                  {selectedJurisdiction.operationalStatus.replace(/_/g, ' ')}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedJurisdiction.countryName} — Configurable Electoral Architecture
                </h2>
              </div>
              <a
                href={selectedJurisdiction.officialPortal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>Authority Portal</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                ['Election Authority', selectedJurisdiction.electionAuthority],
                ['Electoral System', selectedJurisdiction.electoralSystem],
                ['Legislature Structure', selectedJurisdiction.legislatureStructure],
                ['Administrative Hierarchy', selectedJurisdiction.administrativeHierarchy.join(' → ')],
                ['Supported Election Types', selectedJurisdiction.electionTypes.join(', ')],
                ['Disclosure Regime', selectedJurisdiction.disclosureRegime],
                ['Official Languages', selectedJurisdiction.languages.join(', ')],
                ['Geographic / Data Standard', selectedJurisdiction.dataStandard],
                ['Legal & Privacy Restrictions', selectedJurisdiction.legalRestrictions],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="p-3 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800"
                >
                  <dt className="font-mono text-[10px] uppercase text-slate-500">{label}</dt>
                  <dd className="mt-1 text-slate-800 dark:text-slate-200 leading-relaxed">{val}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
};
