import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileCheck2,
  Globe,
  History,
  Landmark,
  Layers,
  MapPin,
  Play,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ELEVEN_SPECIALIZED_AGENTS,
  ELEVEN_TIER_SOURCE_PRIORITY,
  EncyclopediaEntityKind,
  EpistemicClaimCategory,
  MANDATORY_AFFIDAVIT_DISCLAIMER,
  MultiAgentPipelineRunRecord,
  PLATFORM_ARCHITECTURE_BLUEPRINT,
  WikiCivicOrSeatPage,
  WikiPoliticianPage,
  EncyclopediaCitation,
} from '../domain/multiAgentEncyclopediaEngine';
import {
  buildCandidateComparisonMatrix,
  buildNeutralMediaCoverageSummary,
  filterWikiPoliticians,
  PoliticianFilterCriteria,
  UNIVERSAL_21_SECTION_ENCYCLOPEDIA_TEMPLATE,
} from '../domain/deepPlatformStandards';

export type EncyclopediaStudioSubTab =
  | 'WIKI_POLITICIANS'
  | 'CANDIDATE_COMPARE'
  | 'SEATS_CIVIC_PAGES'
  | 'AGENT_PIPELINE_STUDIO'
  | 'ARCHITECTURE_SCHEMA';

interface PoliticalEncyclopediaStudioViewProps {
  politicianPages: WikiPoliticianPage[];
  civicPages: WikiCivicOrSeatPage[];
  agentRuns: MultiAgentPipelineRunRecord[];
  initialSubTab?: EncyclopediaStudioSubTab;
  initialSelectedPageId?: string | null;
  onRefreshEncyclopedia: () => Promise<void>;
  onOpenStateCode?: (stateCode: string) => void;
  onOpenConstituency?: (constituencyId: string) => void;
  onOpenParties?: () => void;
}

const EPISTEMIC_BADGE_STYLE: Record<EpistemicClaimCategory, string> = {
  VERIFIED_FACT: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  OFFICIAL_RECORD: 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  SELF_DECLARED_AFFIDAVIT: 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  MEDIA_REPORT: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  ALLEGATION: 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  OPINION: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
  RUMOR_UNVERIFIED: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
};

export const PoliticalEncyclopediaStudioView: React.FC<PoliticalEncyclopediaStudioViewProps> = ({
  politicianPages,
  civicPages,
  agentRuns,
  initialSubTab = 'WIKI_POLITICIANS',
  initialSelectedPageId = null,
  onRefreshEncyclopedia,
  onOpenStateCode,
  onOpenConstituency,
  onOpenParties,
}) => {
  const [activeTab, setActiveTab] = useState<EncyclopediaStudioSubTab>(initialSubTab);
  const [polSearch, setPolSearch] = useState('');
  const [polStateFilter, setPolStateFilter] = useState<string>('ALL');
  const [polPartyFilter, setPolPartyFilter] = useState<string>('ALL');
  const [polRoleFilter, setPolRoleFilter] = useState<NonNullable<PoliticianFilterCriteria['positionRole']>>('ALL');
  const [polCasesFilter, setPolCasesFilter] = useState<NonNullable<PoliticianFilterCriteria['criminalCases']>>('ALL');
  const [polAssetFilter, setPolAssetFilter] = useState<NonNullable<PoliticianFilterCriteria['assetBand']>>('ALL');
  const [polYearFilter, setPolYearFilter] = useState<string>('ALL');
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    politicianPages.slice(0, 3).map((p) => p.id)
  );
  const [activeCitationPopup, setActiveCitationPopup] = useState<EncyclopediaCitation | null>(null);

  const [selectedPolId, setSelectedPolId] = useState<string>(
    initialSelectedPageId && politicianPages.some((p) => p.id === initialSelectedPageId)
      ? initialSelectedPageId
      : politicianPages[0]?.id || ''
  );

  const [civicFilter, setCivicFilter] = useState<
    'ALL' | 'RAJYA_SABHA_SEAT' | 'CITY_MUNICIPAL' | 'WARD_PANCHAYAT' | 'POLICY_SCHEME' | 'COURT_CASE'
  >('ALL');
  const [selectedCivicId, setSelectedCivicId] = useState<string>(
    initialSelectedPageId && civicPages.some((c) => c.id === initialSelectedPageId)
      ? initialSelectedPageId
      : civicPages[0]?.id || ''
  );

  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (!initialSelectedPageId) return;
    if (politicianPages.some((p) => p.id === initialSelectedPageId)) {
      setSelectedPolId(initialSelectedPageId);
      setActiveTab('WIKI_POLITICIANS');
    } else if (civicPages.some((c) => c.id === initialSelectedPageId)) {
      setSelectedCivicId(initialSelectedPageId);
      setCivicFilter('ALL');
      setActiveTab('SEATS_CIVIC_PAGES');
    }
  }, [initialSelectedPageId, politicianPages, civicPages]);

  // Correction Log form state
  const [corrSection, setCorrSection] = useState('Electoral History');
  const [corrPrev, setCorrPrev] = useState('');
  const [corrNext, setCorrNext] = useState('');
  const [corrEvidence, setCorrEvidence] = useState('');
  const [corrStatus, setCorrStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isSubmittingCorr, setIsSubmittingCorr] = useState(false);

  // 11-Agent Pipeline Runner state
  const [pipeKind, setPipeKind] = useState<EncyclopediaEntityKind>('POLITICIAN');
  const [pipeName, setPipeName] = useState('Yogi Adityanath');
  const [pipeState, setPipeState] = useState('Uttar Pradesh');
  const [pipeSeat, setPipeSeat] = useState('Gorakhpur Urban (AC-322)');
  const [pipeParty, setPipeParty] = useState('Bharatiya Janata Party (BJP)');
  const [pipeRole, setPipeRole] = useState('Chief Minister of Uttar Pradesh & MLA');
  const [pipeBio, setPipeBio] = useState(
    'Serving as the 21st Chief Minister of Uttar Pradesh since March 2017 and MLA from Gorakhpur Urban (AC-322) since March 2022; previously represented Gorakhpur Lok Sabha seat for five consecutive terms (1998–2017).'
  );
  const [pipeAssets, setPipeAssets] = useState('₹1,54,94,054 (2022 Form 26)');
  const [pipeLiabilities, setPipeLiabilities] = useState('₹0 (Nil declared)');
  const [pipeCases, setPipeCases] = useState('0');
  const [pipeAllegation, setPipeAllegation] = useState(
    'Opposition parties have raised disputed policy allegations regarding state administrative demolitions, which the state government maintains follow municipal encroachment law and Supreme Court guidelines.'
  );
  const [pipeSocial, setPipeSocial] = useState('');
  const [pipePrimaryUrl, setPipePrimaryUrl] = useState('https://results.eci.gov.in/');
  const [pipeSecondaryUrl, setPipeSecondaryUrl] = useState('https://uplegisassembly.gov.in/');
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [latestRun, setLatestRun] = useState<MultiAgentPipelineRunRecord | null>(
    agentRuns[0] || null
  );
  const [pipelineError, setPipelineError] = useState<string | null>(null);

  const uniqueStates = useMemo(
    () => Array.from(new Set(politicianPages.map((p) => p.stateName))).sort(),
    [politicianPages]
  );

  const uniqueParties = useMemo(
    () => Array.from(new Set(politicianPages.map((p) => p.currentParty))).sort(),
    [politicianPages]
  );

  const filteredPoliticians = useMemo(
    () =>
      filterWikiPoliticians(politicianPages, {
        query: polSearch,
        stateName: polStateFilter,
        party: polPartyFilter,
        positionRole: polRoleFilter,
        criminalCases: polCasesFilter,
        assetBand: polAssetFilter,
        electionYear: polYearFilter,
      }),
    [
      politicianPages,
      polSearch,
      polStateFilter,
      polPartyFilter,
      polRoleFilter,
      polCasesFilter,
      polAssetFilter,
      polYearFilter,
    ]
  );

  const activePol = useMemo(
    () =>
      filteredPoliticians.find((p) => p.id === selectedPolId) ||
      politicianPages.find((p) => p.id === selectedPolId) ||
      filteredPoliticians[0] ||
      politicianPages[0],
    [filteredPoliticians, politicianPages, selectedPolId]
  );

  const activeMediaCoverage = useMemo(
    () => (activePol ? buildNeutralMediaCoverageSummary(activePol) : null),
    [activePol]
  );

  const comparisonMatrix = useMemo(() => {
    const selected = compareIds
      .map((id) => politicianPages.find((p) => p.id === id))
      .filter((p): p is WikiPoliticianPage => Boolean(p));
    return buildCandidateComparisonMatrix(
      selected.length >= 2 ? selected : politicianPages.slice(0, 2)
    );
  }, [compareIds, politicianPages]);

  const toggleCompareCandidate = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const filteredCivic = useMemo(
    () =>
      civicPages.filter((c) => (civicFilter === 'ALL' ? true : c.entityKind === civicFilter)),
    [civicPages, civicFilter]
  );

  const activeCivic = useMemo(
    () =>
      filteredCivic.find((c) => c.id === selectedCivicId) ||
      filteredCivic[0] ||
      civicPages.find((c) => c.id === selectedCivicId) ||
      civicPages[0],
    [filteredCivic, civicPages, selectedCivicId]
  );

  const electionChartData = useMemo(() => {
    if (!activePol) return [];
    return [...activePol.electoralHistory]
      .filter((e) => typeof e.votesReceived === 'number' && e.votesReceived > 0)
      .sort((a, b) => a.year - b.year)
      .map((e) => ({
        label: `${e.year} ${e.seatName.split(' ')[0]}`,
        votes: e.votesReceived,
        voteSharePct: e.voteSharePct ?? 0,
      }));
  }, [activePol]);

  const handleRunElevenAgents = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunningPipeline(true);
    setPipelineError(null);
    try {
      const response = await fetch('/api/v1/encyclopedia/run-pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityKind: pipeKind,
          entityName: pipeName,
          stateName: pipeState,
          districtOrConstituency: pipeSeat,
          currentPartyOrBody: pipeParty,
          currentPositionOrType: pipeRole,
          draftBiographyOrSummary: pipeBio,
          declaredAssetsInr: pipeAssets || undefined,
          declaredLiabilitiesInr: pipeLiabilities || undefined,
          criminalCasesCount: Number(pipeCases) || 0,
          sampleAllegationText: pipeAllegation || undefined,
          sampleSocialClaimText: pipeSocial || undefined,
          primarySourceUrl: pipePrimaryUrl || undefined,
          secondarySourceUrl: pipeSecondaryUrl || undefined,
          actorName: 'EIOS Research Lead',
        }),
      });
      const data = await response.json();
      if (!response.ok && !data.run) {
        setPipelineError(data.error || 'Could not execute 11-agent pipeline.');
      } else if (data.run) {
        setLatestRun(data.run);
        await onRefreshEncyclopedia();
        if (data.run.generatedPageId && data.run.overallStatus === 'QA_APPROVED') {
          if (data.run.entityKind === 'POLITICIAN') {
            setSelectedPolId(data.run.generatedPageId);
          } else {
            setSelectedCivicId(data.run.generatedPageId);
          }
        }
      }
    } catch {
      setPipelineError('Network error while executing 11-agent orchestration pipeline.');
    } finally {
      setIsRunningPipeline(false);
    }
  };

  const handleLogCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePol) return;
    setIsSubmittingCorr(true);
    setCorrStatus(null);
    try {
      const response = await fetch(`/api/v1/encyclopedia/pages/${activePol.id}/corrections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          editorName: 'EIOS Fact-Check & QA Desk',
          sectionAffected: corrSection,
          previousText: corrPrev,
          correctedText: corrNext,
          sourceEvidence: corrEvidence,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setCorrStatus({ type: 'err', text: data.error || 'Failed to record correction.' });
      } else {
        setCorrPrev('');
        setCorrNext('');
        setCorrEvidence('');
        setCorrStatus({
          type: 'ok',
          text: 'Correction logged permanently in public version history.',
        });
        await onRefreshEncyclopedia();
      }
    } catch {
      setCorrStatus({ type: 'err', text: 'Network error while saving correction.' });
    } finally {
      setIsSubmittingCorr(false);
    }
  };

  const handleExportBlueprint = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      architecture: PLATFORM_ARCHITECTURE_BLUEPRINT,
      agents: ELEVEN_SPECIALIZED_AGENTS,
      sourcePriorityFramework: ELEVEN_TIER_SOURCE_PRIORITY,
      mandatoryAffidavitDisclaimer: MANDATORY_AFFIDAVIT_DISCLAIMER,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eios-india-political-encyclopedia-blueprint.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRelatedClick = (rel: { label: string; kind: EncyclopediaEntityKind; targetHint: string }) => {
    if (rel.targetHint.startsWith('WIKI-POL-')) {
      setSelectedPolId(rel.targetHint);
      setActiveTab('WIKI_POLITICIANS');
      return;
    }
    if (rel.targetHint.startsWith('WIKI-CIV-')) {
      setSelectedCivicId(rel.targetHint);
      setActiveTab('SEATS_CIVIC_PAGES');
      return;
    }
    if (rel.kind === 'STATE_UT' && onOpenStateCode) {
      onOpenStateCode(rel.targetHint);
      return;
    }
    if (rel.kind === 'LOK_SABHA_SEAT' && onOpenConstituency) {
      onOpenConstituency(rel.targetHint);
      return;
    }
    if (rel.kind === 'POLITICAL_PARTY' && onOpenParties) {
      onOpenParties();
    }
  };

  return (
    <div className="space-y-6" data-testid="political-encyclopedia-studio">
      {/* Masthead Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>INDIA POLITICAL ENCYCLOPEDIA · 11-AGENT INTELLIGENCE PLATFORM</span>
            </div>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              Wikipedia-Style Political Knowledge Base &amp; Multi-Agent Research Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Dedicated, source-cited, neutral encyclopedia pages for India’s MPs, MLAs, Ministers,
              Mayors, Rajya Sabha seats, Municipal Corporations, Districts, and Local Wards/Panchayats—governed
              by an 11-agent research, 7-tier epistemic fact-check, legal/PII compliance, and QA approval pipeline.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0 font-mono text-xs">
            <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">AGENTS ACTIVE</div>
              <div className="text-base font-bold text-slate-900 dark:text-white">11 / 11</div>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">SOURCE TIERS</div>
              <div className="text-base font-bold text-blue-700 dark:text-blue-400">11 Tiers</div>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">WIKI PAGES</div>
              <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                {politicianPages.length + civicPages.length} QA Live
              </div>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500">CLAIM TIERS</div>
              <div className="text-base font-bold text-slate-900 dark:text-white">7 Epistemic</div>
            </div>
          </div>
        </div>

        {/* Sub-tab Selector */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          {(
            [
              {
                id: 'WIKI_POLITICIANS' as const,
                label: `Politician Encyclopedia (${politicianPages.length})`,
                icon: UserCheck,
              },
              {
                id: 'CANDIDATE_COMPARE' as const,
                label: 'Candidate Comparison',
                icon: Scale,
              },
              {
                id: 'SEATS_CIVIC_PAGES' as const,
                label: `Rajya Sabha, Cities, Wards, Policies & Courts (${civicPages.length})`,
                icon: Building2,
              },
              {
                id: 'AGENT_PIPELINE_STUDIO' as const,
                label: '11-Agent Pipeline Studio',
                icon: Cpu,
              },
              {
                id: 'ARCHITECTURE_SCHEMA' as const,
                label: 'Architecture, Schema & Checklists',
                icon: Database,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* TAB 1: 16-SECTION WIKIPEDIA-STYLE POLITICIAN ENCYCLOPEDIA             */}
      {/* ===================================================================== */}
      {activeTab === 'WIKI_POLITICIANS' && activePol && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Directory + 16-Section Contents */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold flex items-center justify-between">
                <span>Politician Directory ({filteredPoliticians.length}/{politicianPages.length})</span>
                {(polStateFilter !== 'ALL' ||
                  polPartyFilter !== 'ALL' ||
                  polRoleFilter !== 'ALL' ||
                  polCasesFilter !== 'ALL' ||
                  polAssetFilter !== 'ALL' ||
                  polYearFilter !== 'ALL' ||
                  polSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setPolSearch('');
                      setPolStateFilter('ALL');
                      setPolPartyFilter('ALL');
                      setPolRoleFilter('ALL');
                      setPolCasesFilter('ALL');
                      setPolAssetFilter('ALL');
                      setPolYearFilter('ALL');
                    }}
                    className="text-[10px] text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={polSearch}
                  onChange={(e) => setPolSearch(e.target.value)}
                  placeholder="Filter MP, MLA, CM, Mayor..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Multi-Faceted Filter Bar (State, Party, Position, Assets, Cases, Year) */}
              <div className="grid grid-cols-2 gap-1.5 text-[11px]" data-testid="politician-multi-filters">
                <select
                  aria-label="Filter politicians by state"
                  value={polStateFilter}
                  onChange={(e) => setPolStateFilter(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                >
                  <option value="ALL">All States</option>
                  {uniqueStates.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <select
                  aria-label="Filter politicians by party"
                  value={polPartyFilter}
                  onChange={(e) => setPolPartyFilter(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                >
                  <option value="ALL">All Parties</option>
                  {uniqueParties.map((pt) => (
                    <option key={pt} value={pt}>{pt}</option>
                  ))}
                </select>
                <select
                  aria-label="Filter politicians by position"
                  value={polRoleFilter}
                  onChange={(e) => setPolRoleFilter(e.target.value as NonNullable<PoliticianFilterCriteria['positionRole']>)}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                >
                  <option value="ALL">All Positions</option>
                  <option value="EXECUTIVE_MINISTER">PM / Minister</option>
                  <option value="LOK_SABHA_MP">Lok Sabha MP</option>
                  <option value="RAJYA_SABHA_MP">Rajya Sabha MP</option>
                  <option value="LOCAL_MAYOR">Mayor / Local</option>
                </select>
                <select
                  aria-label="Filter politicians by declared criminal cases"
                  value={polCasesFilter}
                  onChange={(e) => setPolCasesFilter(e.target.value as NonNullable<PoliticianFilterCriteria['criminalCases']>)}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                >
                  <option value="ALL">Cases: All</option>
                  <option value="ZERO_CASES">0 Declared Cases</option>
                  <option value="HAS_CASES">Has Declared Cases</option>
                </select>
                <select
                  aria-label="Filter politicians by declared asset band"
                  value={polAssetFilter}
                  onChange={(e) => setPolAssetFilter(e.target.value as NonNullable<PoliticianFilterCriteria['assetBand']>)}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                >
                  <option value="ALL">Assets: All</option>
                  <option value="UNDER_5CR">Under ₹5 Cr</option>
                  <option value="OVER_5CR">₹5 Cr &amp; Above</option>
                </select>
                <select
                  aria-label="Filter politicians by election year"
                  value={polYearFilter}
                  onChange={(e) => setPolYearFilter(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                >
                  <option value="ALL">Year: All</option>
                  <option value="2024">2024 Elections</option>
                  <option value="2023">2023 Municipal</option>
                  <option value="2022">2022 Elections</option>
                  <option value="2019">2019 Elections</option>
                </select>
              </div>

              <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
                {filteredPoliticians.length === 0 ? (
                  <div className="p-3 text-xs text-slate-500 text-center">
                    No politicians match the selected filter combination.
                  </div>
                ) : (
                  filteredPoliticians.map((pol) => {
                    const selected = pol.id === activePol.id;
                    return (
                      <button
                        key={pol.id}
                        type="button"
                        onClick={() => setSelectedPolId(pol.id)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                          selected
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs truncate">{pol.fullName}</span>
                          <span
                            className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                              selected
                                ? 'bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-900'
                                : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}
                          >
                            {pol.dataConfidenceScore}%
                          </span>
                        </div>
                        <div
                          className={`text-[11px] truncate mt-0.5 ${
                            selected
                              ? 'text-slate-200 dark:text-slate-700'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {pol.currentPosition}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('AGENT_PIPELINE_STUDIO')}
                className="w-full py-2 px-3 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900 hover:bg-blue-100 dark:hover:bg-blue-950/70 transition-colors"
              >
                + Generate New Politician Page via 11 Agents
              </button>
            </div>

            {/* Universal 21-Section Encyclopedia Outline (Section 7) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
              <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                Universal 21-Section Standard Outline
              </div>
              <ul className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                {UNIVERSAL_21_SECTION_ENCYCLOPEDIA_TEMPLATE.map((sec) => (
                  <li key={sec} className="truncate">{sec}</li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main Wikipedia Article + Right Infobox */}
          <article className="lg:col-span-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
            {/* Article Title Header */}
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold">
                    {activePol.qaStatus.replace(/_/g, ' ')}
                  </span>
                  <span className="text-slate-500">
                    Slug: {activePol.seo.canonicalSlug}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-500">v{activePol.versionNumber}</span>
                </div>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                  {activePol.fullName}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Aliases: {activePol.aliases.join(' · ')}
                </div>
              </div>
              <div className="text-right font-mono text-[11px] text-slate-500 shrink-0">
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Data Confidence: {activePol.dataConfidenceScore}/100
                </div>
                <div>Last Updated: {activePol.lastUpdated.slice(0, 10)}</div>
              </div>
            </div>

            {/* Wikipedia-style Lead + Right Infobox Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 space-y-6">
                {/* 1. Introduction */}
                <section className="space-y-2">
                  <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                    1. Introduction
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePol.introduction}
                  </p>
                </section>

                {/* Quick Facts Strip (Universal Section 7 Standard) */}
                <section
                  data-testid="wiki-quick-facts"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs"
                >
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Party</div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                      {activePol.currentParty}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Seat / State</div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                      {activePol.currentConstituency}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Declared Assets</div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                      {activePol.affidavitDisclosure.declaredAssetsInr}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Tracked Elections</div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {activePol.electoralHistory.length} Cycle(s) · {activePol.citations.length} Citations
                    </div>
                  </div>
                </section>

                {/* 2. Early Life and Education */}
                <section className="space-y-2">
                  <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                    2. Early Life and Education
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePol.earlyLifeAndEducation}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <strong>Family &amp; Background:</strong> {activePol.familyBackground}
                  </p>
                </section>

                {/* 3. Political Career */}
                <section className="space-y-2">
                  <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                    3. Political Career
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activePol.politicalCareer}
                  </p>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="font-mono text-[10px] uppercase font-semibold text-slate-500">
                      Documented Major Initiatives, Legislation &amp; Public Work
                    </div>
                    <ul className="list-disc list-inside text-xs text-slate-700 dark:text-slate-300 space-y-1">
                      {activePol.majorAchievementsAndProjects.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </section>
              </div>

              {/* Wikipedia-Style Structured Infobox */}
              <aside
                className="xl:col-span-4 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden text-xs"
                aria-label="Politician Summary Infobox"
                data-testid="wiki-politician-infobox"
              >
                <div
                  className="p-4 text-white flex items-center gap-3"
                  style={{ backgroundColor: activePol.accentHex }}
                >
                  <div className="w-12 h-12 rounded-lg bg-white/20 border border-white/30 flex items-center justify-center font-serif-editorial text-lg font-bold shrink-0">
                    {activePol.monogram}
                  </div>
                  <div className="min-w-0">
                    <div className="font-serif-editorial text-base font-bold leading-tight truncate">
                      {activePol.fullName}
                    </div>
                    <div className="text-[11px] text-white/90 truncate">
                      {activePol.currentParty}
                    </div>
                  </div>
                </div>
                <dl className="divide-y divide-slate-200 dark:divide-slate-800">
                  {[
                    ['Current Position', activePol.currentPosition],
                    ['Constituency / Seat', activePol.currentConstituency],
                    ['Party', activePol.currentParty],
                    ['Born', `${activePol.dateOfBirth} · ${activePol.birthplace}`],
                    ['Education', activePol.educationSummary],
                    ['Declared Assets*', activePol.affidavitDisclosure.declaredAssetsInr],
                    ['Declared Liabilities*', activePol.affidavitDisclosure.declaredLiabilitiesInr],
                    [
                      'Criminal Cases*',
                      `${activePol.affidavitDisclosure.criminalCasesCount} declared in ${activePol.affidavitDisclosure.affidavitElectionYear} Form 26`,
                    ],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-12 gap-2 px-3 py-2">
                      <dt className="col-span-5 font-semibold text-slate-600 dark:text-slate-400">
                        {k}
                      </dt>
                      <dd className="col-span-7 text-slate-900 dark:text-slate-100">{v}</dd>
                    </div>
                  ))}
                  {activePol.verifiedSocialHandles.length > 0 && (
                    <div className="px-3 py-2 space-y-1">
                      <div className="font-semibold text-slate-600 dark:text-slate-400">
                        Verified Social Accounts
                      </div>
                      {activePol.verifiedSocialHandles.map((h) => (
                        <div key={h.handle} className="font-mono text-[11px] text-blue-700 dark:text-blue-400">
                          {h.platform}: {h.handle}
                        </div>
                      ))}
                    </div>
                  )}
                  {activePol.officialWebsite && (
                    <div className="px-3 py-2">
                      <a
                        href={activePol.officialWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        <span>Official Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </dl>
                <div className="px-3 py-2 bg-indigo-50/80 dark:bg-indigo-950/30 border-t border-indigo-200 dark:border-indigo-900 text-[10px] text-indigo-900 dark:text-indigo-200">
                  *Self-declared by candidate in ECI Form 26 affidavit.
                </div>
              </aside>
            </div>

            {/* 4. Electoral History & Performance Chart */}
            <section className="space-y-3">
              <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                4. Electoral History &amp; Performance
              </h3>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Year</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Election / Seat</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Party</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Votes</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Share</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Result &amp; Margin</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Key Opponents</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {activePol.electoralHistory.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="p-2.5 font-mono font-semibold">{row.year}</td>
                        <td className="p-2.5">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {row.seatName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {row.electionType} · {row.stateName}
                          </div>
                        </td>
                        <td className="p-2.5 font-mono">{row.party}</td>
                        <td className="p-2.5 font-mono tabular-nums">
                          {row.votesReceived !== null
                            ? row.votesReceived.toLocaleString('en-IN')
                            : 'Pending'}
                        </td>
                        <td className="p-2.5 font-mono tabular-nums">
                          {row.voteSharePct !== null ? `${row.voteSharePct}%` : 'STV / N/A'}
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              row.result === 'WON' || row.result === 'ELECTED_UNOPPOSED'
                                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {row.result}
                          </span>
                          {row.marginVotes !== null && (
                            <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                              Margin: {row.marginVotes > 0 ? '+' : ''}
                              {row.marginVotes.toLocaleString('en-IN')}
                            </div>
                          )}
                        </td>
                        <td className="p-2.5 text-slate-600 dark:text-slate-300">
                          {row.keyOpponents}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {electionChartData.length > 0 && (
                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                      Verified Vote Count Trajectory Across Contested Elections
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">
                      Source: ECI Certified Form 21E Returns
                    </div>
                  </div>
                  {(() => {
                    const maxVotes = Math.max(
                      1,
                      ...electionChartData.map((d) => d.votes ?? 0)
                    );
                    return (
                      <div
                        className="grid gap-3 items-end pt-4"
                        style={{
                          gridTemplateColumns: `repeat(${Math.min(electionChartData.length, 6)}, minmax(0, 1fr))`,
                        }}
                        role="img"
                        aria-label={`Verified vote count bar chart for ${activePol.fullName}`}
                      >
                        {electionChartData.map((item) => {
                          const votesCount = item.votes ?? 0;
                          const heightPct = Math.max(12, Math.round((votesCount / maxVotes) * 100));
                          return (
                            <div
                              key={item.label}
                              className="flex flex-col items-center gap-1.5 min-w-0"
                            >
                              <div className="font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                                {votesCount.toLocaleString('en-IN')}
                              </div>
                              <div className="w-full h-32 bg-slate-200/70 dark:bg-slate-800/70 rounded-t-md flex items-end overflow-hidden p-0.5">
                                <div
                                  className="w-full rounded-t transition-all duration-300"
                                  style={{
                                    height: `${heightPct}%`,
                                    backgroundColor: activePol.accentHex,
                                  }}
                                  title={`${item.label}: ${votesCount.toLocaleString('en-IN')} votes${item.voteSharePct ? ` (${item.voteSharePct}%)` : ''}`}
                                />
                              </div>
                              <div className="text-center space-y-0.5 w-full">
                                <div className="font-mono text-[10px] font-semibold text-slate-700 dark:text-slate-300 truncate">
                                  {item.label}
                                </div>
                                {item.voteSharePct > 0 && (
                                  <div className="font-mono text-[10px] text-slate-500">
                                    {item.voteSharePct}% share
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
            </section>

            {/* 5. Positions Held & 10. Parliamentary / Legislative Record */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="space-y-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                  5. Positions Held
                </h3>
                <div className="space-y-2">
                  {activePol.positionsHeld.map((pos, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-0.5"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {pos.officeTitle}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400">
                        {pos.institution} · {pos.jurisdiction}
                      </div>
                      <div className="font-mono text-[10px] text-blue-700 dark:text-blue-400">
                        {pos.fromDate} — {pos.toDate}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                  10. Parliamentary / Legislative Record
                </h3>
                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs space-y-2">
                  <div>
                    <span className="font-semibold">House:</span>{' '}
                    {activePol.parliamentaryOrLegislativeRecord.house}
                  </div>
                  <div>
                    <span className="font-semibold">Bills:</span>{' '}
                    {activePol.parliamentaryOrLegislativeRecord.billsIntroducedOrSupported}
                  </div>
                  <div>
                    <span className="font-semibold">Questions:</span>{' '}
                    {activePol.parliamentaryOrLegislativeRecord.questionsAsked}
                  </div>
                  <div>
                    <span className="font-semibold">Debates:</span>{' '}
                    {activePol.parliamentaryOrLegislativeRecord.debatesParticipated}
                  </div>
                  <div>
                    <span className="font-semibold">Committees:</span>{' '}
                    {activePol.parliamentaryOrLegislativeRecord.committeeMemberships.join(' · ')}
                  </div>
                  <div>
                    <span className="font-semibold">Attendance:</span>{' '}
                    {activePol.parliamentaryOrLegislativeRecord.attendanceRecord}
                  </div>
                  <div className="font-mono text-[10px] text-slate-500 pt-1 border-t border-slate-200 dark:border-slate-800">
                    Source: {activePol.parliamentaryOrLegislativeRecord.recordSourceNote}
                  </div>
                </div>
              </section>
            </div>

            {/* 6. Assets & Liabilities + 7. Criminal Cases & Legal Matters */}
            <section className="space-y-3">
              <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                6. Assets, Liabilities &amp; 7. Criminal Cases / Legal Matters (Form 26)
              </h3>
              <div
                className="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-xs text-indigo-950 dark:text-indigo-200 flex items-start gap-2"
                data-testid="mandatory-affidavit-disclaimer"
              >
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700 dark:text-indigo-400" />
                <span>{activePol.affidavitDisclosure.disclaimer}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="font-mono text-[10px] text-slate-500 uppercase">Declared Assets</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {activePol.affidavitDisclosure.declaredAssetsInr}
                  </div>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="font-mono text-[10px] text-slate-500 uppercase">Declared Liabilities</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {activePol.affidavitDisclosure.declaredLiabilitiesInr}
                  </div>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="font-mono text-[10px] text-slate-500 uppercase">IT Return / PAN</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {activePol.affidavitDisclosure.declaredAnnualIncomeInr}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {activePol.affidavitDisclosure.panDisclosureStatus}
                  </div>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="font-mono text-[10px] text-slate-500 uppercase">Declared Cases</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {activePol.affidavitDisclosure.criminalCasesCount} Case(s) ({activePol.affidavitDisclosure.affidavitElectionYear})
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {activePol.affidavitDisclosure.criminalCasesSummary}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {activePol.criminalAndLegalMatters.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 rounded border font-semibold ${EPISTEMIC_BADGE_STYLE[item.epistemicLabel]}`}
                      >
                        {item.epistemicLabel.replace(/_/g, ' ')}
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {item.courtOrAuthority}
                      </span>
                      <span className="text-slate-500">· Status: {item.status.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.caseSummary}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 8. Controversies & Allegations + 9. Public Statements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="space-y-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                  8. Controversies &amp; Allegations (Strictly Labeled)
                </h3>
                {activePol.controversiesAndAllegations.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    No publicly documented controversies or allegations recorded in verified archives.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activePol.controversiesAndAllegations.map((c, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/15 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {c.title} ({c.year})
                          </span>
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-950 dark:bg-amber-900 dark:text-amber-100 shrink-0">
                            {c.label.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">{c.neutralSummary}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          <strong>Official Response:</strong> {c.officialResponse}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                  9. Public Statements &amp; Social Media Activity
                </h3>
                <div className="space-y-2">
                  {activePol.publicStatementsAndSocialActivity.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                        <span className="text-slate-500">
                          {st.date} · {st.channel}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${
                            st.corroborationStatus === 'UNCORROBORATED_SOCIAL_CLAIM'
                              ? 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}
                        >
                          {st.corroborationStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{st.statementSummary}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* 11. Timeline + 12. Relationship Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="space-y-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                  11. Political Timeline
                </h3>
                <div className="space-y-2 border-l-2 border-slate-200 dark:border-slate-700 pl-3.5">
                  {activePol.timeline.map((t, idx) => (
                    <div key={idx} className="text-xs">
                      <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                        {t.year}
                      </span>{' '}
                      <span className="font-mono text-[10px] text-slate-400">[{t.category}]</span>
                      <div className="text-slate-700 dark:text-slate-300">{t.event}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                  12. Relationship Map &amp; Related Pages
                </h3>
                <div className="space-y-2">
                  {activePol.relationshipMap.map((edge, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs flex items-start justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 mr-1.5">
                          {edge.relationType}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {edge.targetName}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-0.5">{edge.context}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activePol.relatedPages.map((rel, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleRelatedClick(rel)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900 hover:bg-blue-100"
                    >
                      <span>{rel.label}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Public Perception & Media Coverage + Frequently Asked Questions (Universal Sections 16 & 18) */}
            {activeMediaCoverage && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="space-y-2">
                  <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                    Public Perception &amp; Media Coverage Analysis
                  </h3>
                  <div className="space-y-2">
                    {activeMediaCoverage.coverageDimensions.map((dim, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs space-y-0.5"
                      >
                        <div className="font-mono text-[10px] uppercase font-semibold text-blue-700 dark:text-blue-400">
                          {dim.theme}
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{dim.summary}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 italic">
                    {activeMediaCoverage.methodologyNote}
                  </p>
                </section>

                <section className="space-y-2">
                  <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                    Frequently Asked Questions (FAQ)
                  </h3>
                  <div className="space-y-2">
                    {activePol.seo.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          Q: {faq.question}
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* 19. 7-Category Epistemic Verification Ledger & 20. Sources & References */}
            <section className="space-y-3">
              <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                19. Epistemic Verification Ledger &amp; 20. Sources and References
              </h3>
              <div className="space-y-2">
                {activePol.epistemicClaims.map((clm) => (
                  <div
                    key={clm.id}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span
                        className={`px-1.5 py-0.5 rounded border font-semibold ${EPISTEMIC_BADGE_STYLE[clm.category]}`}
                      >
                        {clm.category.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-500">
                        Independent Sources: {clm.independentSourceCount}
                      </span>
                    </div>
                    <div className="text-slate-900 dark:text-slate-100 font-medium">
                      {clm.statement}
                    </div>
                    <div className="text-[11px] text-slate-500">{clm.epistemicNote}</div>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Tier Badge</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Original Source &amp; Title</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Published / Retrieved</th>
                      <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Direct &amp; Archive Links</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {activePol.citations.map((cit) => (
                      <tr key={cit.id}>
                        <td className="p-2.5 font-mono">
                          <button
                            type="button"
                            onClick={() => setActiveCitationPopup(cit)}
                            className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 font-semibold hover:bg-blue-100"
                            title="Inspect full citation verification details"
                          >
                            Tier {cit.sourceTier} ↗
                          </button>
                        </td>
                        <td className="p-2.5">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {cit.originalSource}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400">
                            {cit.title}
                          </div>
                        </td>
                        <td className="p-2.5 font-mono text-[11px] text-slate-500">
                          Pub: {cit.publicationDate}
                          <br />
                          Ret: {cit.retrievalDate}
                        </td>
                        <td className="p-2.5 space-x-2 whitespace-nowrap">
                          <a
                            href={cit.directUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                          >
                            Direct <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={cit.archiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:underline"
                          >
                            Archive <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 21. Corrections, Updates, Data Confidence & Last Updated */}
            <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
                  21. Corrections, Updates, Data Confidence &amp; Version History
                </h3>
                <span className="font-mono text-xs text-slate-500">
                  Version {activePol.versionNumber} · Updated {activePol.lastUpdated.slice(0, 10)} · Confidence {activePol.dataConfidenceScore}%
                </span>
              </div>

              {activePol.correctionLog.length > 0 && (
                <div className="space-y-2">
                  {activePol.correctionLog.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-xs space-y-1"
                    >
                      <div className="font-mono text-[10px] text-amber-900 dark:text-amber-300 font-semibold">
                        [{c.sectionAffected}] {c.timestamp.slice(0, 10)} · Logged by {c.editorName}
                      </div>
                      <div>
                        <strong>Previous:</strong> {c.previousText}
                      </div>
                      <div>
                        <strong>Corrected:</strong> {c.correctedText}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        <strong>Evidence:</strong> {c.sourceEvidence}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleLogCorrection}
                className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="font-mono text-[10px] uppercase font-semibold text-slate-600 dark:text-slate-400">
                  Submit Transparent Correction (Appends Permanent Public Log)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={corrSection}
                    onChange={(e) => setCorrSection(e.target.value)}
                    placeholder="Section affected (e.g. Electoral History)"
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={corrEvidence}
                    onChange={(e) => setCorrEvidence(e.target.value)}
                    placeholder="Primary source citation / ECI reference"
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={corrPrev}
                    onChange={(e) => setCorrPrev(e.target.value)}
                    placeholder="Previous text"
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={corrNext}
                    onChange={(e) => setCorrNext(e.target.value)}
                    placeholder="Corrected text"
                    className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="submit"
                    disabled={isSubmittingCorr}
                    className="px-3 py-1.5 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                  >
                    {isSubmittingCorr ? 'Logging...' : 'Log Verified Correction'}
                  </button>
                  {corrStatus && (
                    <span
                      className={`text-xs font-medium ${
                        corrStatus.type === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {corrStatus.text}
                    </span>
                  )}
                </div>
              </form>
            </section>
          </article>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1B: SIDE-BY-SIDE CANDIDATE / POLITICIAN COMPARISON TOOL           */}
      {/* ===================================================================== */}
      {activeTab === 'CANDIDATE_COMPARE' && (
        <section
          data-testid="candidate-comparison-tool"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-semibold">
                Neutral Side-by-Side Electoral &amp; Affidavit Comparison
              </div>
              <h2 className="font-serif-editorial text-2xl font-bold text-slate-900 dark:text-slate-50">
                Compare Politicians &amp; Candidates (Select 2–3 Profiles)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Compares certified ECI electoral results, parliamentary/municipal offices, and self-declared
                ECI Form 26 financial/criminal disclosures side-by-side with zero partisan bias.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">
              Comparing {comparisonMatrix.politicians.length} selected profiles
            </span>
          </div>

          {/* Candidate Selection Chips */}
          <div className="flex flex-wrap gap-2">
            {politicianPages.map((pol) => {
              const selected = compareIds.includes(pol.id);
              return (
                <button
                  key={pol.id}
                  type="button"
                  onClick={() => toggleCompareCandidate(pol.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    selected
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {pol.fullName} ({pol.currentParty.split('(')[0].trim()})
                </button>
              );
            })}
          </div>

          {/* Mandatory Form 26 Disclaimer */}
          <div className="p-3 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 text-xs text-indigo-950 dark:text-indigo-200">
            {MANDATORY_AFFIDAVIT_DISCLAIMER}
          </div>

          {/* Visual Side-by-Side Latest Vote Share Comparison Bars */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="font-mono text-[10px] uppercase font-semibold text-slate-500">
              Latest Contested Election — Verified Vote Share Comparison (ECI Form 21E)
            </div>
            <div className="space-y-3">
              {comparisonMatrix.voteShareBars.map((bar) => (
                <div key={bar.id} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {bar.name} <span className="font-normal text-slate-500">({bar.latestSeat})</span>
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {bar.latestVoteSharePct > 0
                        ? `${bar.latestVoteSharePct}% · ${bar.latestVotes.toLocaleString('en-IN')} votes`
                        : 'Indirect / Rajya Sabha STV'}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded transition-all duration-300"
                      style={{
                        width: `${Math.max(4, Math.min(100, bar.latestVoteSharePct))}%`,
                        backgroundColor: bar.accentHex,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 13-Row Structured Comparison Table */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <th className="p-3 border-b border-slate-200 dark:border-slate-800 font-mono text-[10px] uppercase text-slate-500 w-56">
                    Comparison Dimension
                  </th>
                  {comparisonMatrix.politicians.map((pol) => (
                    <th
                      key={pol.id}
                      className="p-3 border-b border-slate-200 dark:border-slate-800 font-serif-editorial text-sm font-bold text-slate-900 dark:text-slate-50"
                    >
                      <div>{pol.fullName}</div>
                      <div className="font-mono text-[10px] font-normal text-slate-500">
                        Confidence {pol.dataConfidenceScore}/100
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {comparisonMatrix.rows.map((row) => (
                  <tr key={row.metric} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/40 dark:bg-slate-950/30">
                      <div>{row.metric}</div>
                      {row.category === 'AFFIDAVIT_SELF_DECLARED' && (
                        <div className="font-mono text-[9px] uppercase text-indigo-700 dark:text-indigo-400">
                          Self-Declared Form 26
                        </div>
                      )}
                    </td>
                    {row.values.map((val, idx) => (
                      <td key={idx} className="p-3 text-slate-800 dark:text-slate-200">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: RAJYA SABHA, CITIES, WARDS, POLICIES, SCHEMES & COURT CASES    */}
      {/* ===================================================================== */}
      {activeTab === 'SEATS_CIVIC_PAGES' && activeCivic && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="font-mono text-[11px] uppercase text-slate-500 font-semibold">
              Seats, Cities, Wards, Policies &amp; Courts ({filteredCivic.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['ALL', 'All'],
                  ['RAJYA_SABHA_SEAT', 'Rajya Sabha'],
                  ['CITY_MUNICIPAL', 'Cities / Municipal'],
                  ['WARD_PANCHAYAT', 'Wards & Panchayats'],
                  ['POLICY_SCHEME', 'Policies & Schemes'],
                  ['COURT_CASE', 'Court Cases'],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCivicFilter(code)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                    civicFilter === code
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {filteredCivic.map((item) => {
                const selected = item.id === activeCivic.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCivicId(item.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selected
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-mono text-[10px] uppercase opacity-75">
                      {item.entityKind.replace(/_/g, ' ')} · {item.stateName}
                    </div>
                    <div className="font-semibold text-xs mt-0.5">{item.title}</div>
                  </button>
                );
              })}
            </div>
          </aside>

          <article className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300 font-semibold">
                  {activeCivic.entityKind.replace(/_/g, ' ')}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold">
                  Confidence {activeCivic.dataConfidenceScore}%
                </span>
                <span className="text-slate-500">
                  {activeCivic.stateName} · {activeCivic.districtName}
                </span>
              </div>
              <h2 className="font-serif-editorial text-2xl font-bold text-slate-900 dark:text-slate-50">
                {activeCivic.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">{activeCivic.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                  Administrative Structure &amp; Seat Type
                </div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {activeCivic.seatOrBodyType}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeCivic.administrativeStructure}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-mono text-[10px] uppercase text-slate-500 font-semibold">
                  Jurisdiction Boundaries &amp; Reservation Rules
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeCivic.boundariesOrJurisdiction}
                </p>
                <div className="text-[11px] text-slate-500">
                  <strong>Reservation / Quota:</strong> {activeCivic.reservationOrQuotaStatus}
                </div>
              </div>
            </div>

            {/* Current Officeholders */}
            <div className="space-y-2">
              <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                Current Officeholders &amp; Representatives
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {activeCivic.currentOfficeholders.map((oh, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-0.5"
                  >
                    <div className="font-mono text-[10px] text-blue-700 dark:text-blue-400">
                      {oh.role}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {oh.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {oh.partyOrCadre} · Since {oh.since}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Public Socio-Economic & Budget Indicators */}
            <div className="space-y-2">
              <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                Public Socio-Economic, Budget &amp; Electoral Indicators
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {activeCivic.publicSocioEconomicIndicators.map((ind, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="font-mono text-[10px] uppercase text-slate-500">
                      {ind.label}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {ind.value}
                    </div>
                    <div className="text-[10px] text-slate-500">Source: {ind.source}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Constituencies & Wards Within + Civic Projects */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                  Constituencies &amp; Wards Within Area
                </h3>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                  {activeCivic.constituenciesAndWardsWithin.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                  Civic Issues, Budgets &amp; Projects
                </h3>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                  {activeCivic.civicIssuesProjectsAndBudgets.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Election History */}
            {activeCivic.electionHistoryAndTrends.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                  Election History &amp; Trends
                </h3>
                <div className="space-y-2">
                  {activeCivic.electionHistoryAndTrends.map((e, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {e.cycle} — {e.winnerOrMajority}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Turnout/Votes: {e.turnoutOrVotes} · Margin/Split: {e.marginOrSeatShare}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{e.keyTrend}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Pages & Citations */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {activeCivic.relatedPages.map((rel, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleRelatedClick(rel)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900 hover:bg-blue-100"
                  >
                    <span>{rel.label}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 text-xs">
                {activeCivic.citations.map((cit) => (
                  <a
                    key={cit.id}
                    href={cit.directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                  >
                    <span>
                      Tier {cit.sourceTier}: {cit.originalSource}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: LIVE 11-AGENT MULTI-AGENT ORCHESTRATION STUDIO                 */}
      {/* ===================================================================== */}
      {activeTab === 'AGENT_PIPELINE_STUDIO' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive Pipeline Launcher */}
            <form
              onSubmit={handleRunElevenAgents}
              className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5"
              data-testid="eleven-agent-pipeline-form"
            >
              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase text-blue-700 dark:text-blue-400 font-semibold">
                  Live Multi-Agent Page Generator &amp; Legal/QA Gate
                </div>
                <h2 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
                  Run All 11 Specialized Agents
                </h2>
              </div>

              {/* Quick Test Presets */}
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setPipeKind('POLITICIAN');
                    setPipeName('Yogi Adityanath');
                    setPipeState('Uttar Pradesh');
                    setPipeSeat('Gorakhpur Urban (AC-322)');
                    setPipeParty('Bharatiya Janata Party (BJP)');
                    setPipeRole('Chief Minister of Uttar Pradesh & MLA');
                    setPipeBio(
                      'Serving as Chief Minister of Uttar Pradesh since March 2017 and MLA from Gorakhpur Urban (AC-322); five-term former Lok Sabha MP from Gorakhpur (1998–2017).'
                    );
                    setPipeAllegation(
                      'Opposition parties have raised disputed policy allegations regarding state administrative demolitions, which the state government states follow municipal law.'
                    );
                    setPipeSocial('');
                    setPipePrimaryUrl('https://results.eci.gov.in/');
                    setPipeSecondaryUrl('https://uplegisassembly.gov.in/');
                  }}
                  className="px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 font-semibold"
                >
                  Preset: Valid Politician (QA Pass)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPipeKind('POLITICIAN');
                    setPipeName('Unsafe Test Candidate');
                    setPipeState('Maharashtra');
                    setPipeSeat('Test Ward 12');
                    setPipeParty('Independent');
                    setPipeRole('Candidate');
                    setPipeBio(
                      'Candidate contact personal mobile 9876543210 and is a corrupt fraudster who stole funds.'
                    );
                    setPipeAllegation('He stole municipal funds.');
                    setPipeSocial('Viral social media post claiming victory margin of 99%.');
                    setPipePrimaryUrl('');
                    setPipeSecondaryUrl('');
                  }}
                  className="px-2 py-1 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900 font-semibold"
                >
                  Preset: Test PII &amp; Defamation Block
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Entity Type</span>
                  <select
                    value={pipeKind}
                    onChange={(e) => setPipeKind(e.target.value as EncyclopediaEntityKind)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="POLITICIAN">Politician (16-Section Wiki)</option>
                    <option value="RAJYA_SABHA_SEAT">Rajya Sabha Seat</option>
                    <option value="CITY_MUNICIPAL">City / Municipal Corporation</option>
                    <option value="WARD_PANCHAYAT">Ward / Gram Panchayat</option>
                    <option value="DISTRICT">District</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Entity Name</span>
                  <input
                    type="text"
                    required
                    value={pipeName}
                    onChange={(e) => setPipeName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">State / UT</span>
                  <input
                    type="text"
                    required
                    value={pipeState}
                    onChange={(e) => setPipeState(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Constituency / District</span>
                  <input
                    type="text"
                    required
                    value={pipeSeat}
                    onChange={(e) => setPipeSeat(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Party / Civic Body</span>
                  <input
                    type="text"
                    required
                    value={pipeParty}
                    onChange={(e) => setPipeParty(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Current Position / Type</span>
                  <input
                    type="text"
                    required
                    value={pipeRole}
                    onChange={(e) => setPipeRole(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Neutral Biography / Structural Summary
                </span>
                <textarea
                  rows={3}
                  required
                  value={pipeBio}
                  onChange={(e) => setPipeBio(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Assets (Form 26)</span>
                  <input
                    type="text"
                    value={pipeAssets}
                    onChange={(e) => setPipeAssets(e.target.value)}
                    className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Liabilities</span>
                  <input
                    type="text"
                    value={pipeLiabilities}
                    onChange={(e) => setPipeLiabilities(e.target.value)}
                    className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Criminal Cases</span>
                  <input
                    type="number"
                    min={0}
                    value={pipeCases}
                    onChange={(e) => setPipeCases(e.target.value)}
                    className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Primary Source URL (Tier 1–3)</span>
                  <input
                    type="url"
                    value={pipePrimaryUrl}
                    onChange={(e) => setPipePrimaryUrl(e.target.value)}
                    placeholder="https://results.eci.gov.in/..."
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Secondary Source URL</span>
                  <input
                    type="url"
                    value={pipeSecondaryUrl}
                    onChange={(e) => setPipeSecondaryUrl(e.target.value)}
                    placeholder="https://sansad.in/..."
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Controversy / Allegation Check (Must be neutrally labeled &amp; sourced)
                </span>
                <input
                  type="text"
                  value={pipeAllegation}
                  onChange={(e) => setPipeAllegation(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Optional Social-Media Claim (Auto-locked to Uncorroborated)
                </span>
                <input
                  type="text"
                  value={pipeSocial}
                  onChange={(e) => setPipeSocial(e.target.value)}
                  placeholder="Optional public post text..."
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>

              {pipelineError && (
                <div className="p-2.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200">
                  {pipelineError}
                </div>
              )}

              <button
                type="submit"
                disabled={isRunningPipeline}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {isRunningPipeline
                    ? 'Executing 11 Specialized Agents...'
                    : 'Run 11-Agent Verification & Page Build'}
                </span>
              </button>
            </form>

            {/* Live 11-Agent Execution Trace */}
            <div className="lg:col-span-7 space-y-4">
              {latestRun ? (
                <div
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                  data-testid="agent-run-result"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <div className="font-mono text-[10px] text-slate-500">
                        RUN {latestRun.runId} · {latestRun.timestamp.slice(0, 19).replace('T', ' ')}
                      </div>
                      <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
                        {latestRun.entityName} ({latestRun.entityKind.replace(/_/g, ' ')})
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-bold px-2.5 py-1 rounded ${
                          latestRun.overallStatus === 'QA_APPROVED'
                            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {latestRun.overallStatus.replace(/_/g, ' ')}
                      </span>
                      {latestRun.generatedPageId && latestRun.overallStatus === 'QA_APPROVED' && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveTab(
                              latestRun.entityKind === 'POLITICIAN'
                                ? 'WIKI_POLITICIANS'
                                : 'SEATS_CIVIC_PAGES'
                            )
                          }
                          className="px-2.5 py-1 rounded bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                        >
                          Open Published Page →
                        </button>
                      )}
                    </div>
                  </div>

                  {latestRun.legalViolations.length > 0 && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Legal &amp; Compliance Agent Blocked Publication</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5">
                        {latestRun.legalViolations.map((v, i) => (
                          <li key={i}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-2">
                    {latestRun.steps.map((step, idx) => (
                      <div
                        key={step.agentId}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {idx + 1}. {step.agentName}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              step.status === 'PASSED'
                                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : step.status === 'FLAGGED'
                                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {step.status}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{step.summary}</p>
                        {step.warnings.length > 0 && (
                          <div className="text-[11px] text-amber-800 dark:text-amber-300">
                            Warnings: {step.warnings.join(' · ')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
                  Run the 11-agent pipeline on the left to watch Planning, Research, ECI, MyNeta/ADR,
                  News, Social Media, Fact-Check, Legal/Compliance, Page Builder, SEO, and QA execute live.
                </div>
              )}

              {/* All 11 Specialized Agents Directory */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                  All 11 Specialized Agent Specifications &amp; Hard Guardrails
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {ELEVEN_SPECIALIZED_AGENTS.map((ag) => (
                    <div
                      key={ag.id}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {ag.order}. {ag.name}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-snug">{ag.mission}</p>
                      <div className="text-[10px] font-mono text-emerald-800 dark:text-emerald-400 pt-1">
                        Guardrail: {ag.hardGuardrail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: COMPLETE ARCHITECTURE, DATABASE SCHEMA, 11 TIERS & CHECKLISTS  */}
      {/* ===================================================================== */}
      {activeTab === 'ARCHITECTURE_SCHEMA' && (
        <div className="space-y-6" data-testid="platform-architecture-blueprint">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase text-blue-700 dark:text-blue-400 font-semibold">
                  Master System Blueprint · Scalable Nationwide Architecture
                </div>
                <h2 className="font-serif-editorial text-xl font-bold text-slate-900 dark:text-slate-50">
                  {PLATFORM_ARCHITECTURE_BLUEPRINT.platformName}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {PLATFORM_ARCHITECTURE_BLUEPRINT.scalabilityTarget}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportBlueprint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Full Blueprint JSON</span>
              </button>
            </div>

            {/* 5 Architecture Layers */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              {PLATFORM_ARCHITECTURE_BLUEPRINT.architectureLayers.map((l) => (
                <div
                  key={l.layer}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="font-semibold text-blue-800 dark:text-blue-400">{l.layer}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {l.components}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 12-Table Database Schema */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
              Relational &amp; Graph Database Schema (12 Core Tables)
            </h3>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500">
                  <tr>
                    <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Table</th>
                    <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Primary Key</th>
                    <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Core Columns</th>
                    <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Target Scale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {PLATFORM_ARCHITECTURE_BLUEPRINT.databaseSchemaTables.map((t) => (
                    <tr key={t.table}>
                      <td className="p-2.5 font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {t.table}
                      </td>
                      <td className="p-2.5 font-mono text-[11px]">{t.primaryKey}</td>
                      <td className="p-2.5 text-slate-700 dark:text-slate-300">{t.keyColumns}</td>
                      <td className="p-2.5 text-slate-500">{t.scaleNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 11-Tier Source Priority Framework */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50">
              11-Tier Source Priority Framework (Strict Verification Hierarchy)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {ELEVEN_TIER_SOURCE_PRIORITY.map((tier) => (
                <div
                  key={tier.tier}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Tier {tier.tier}: {tier.name}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                      {tier.authorityRole.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Examples: {tier.examples.join(' · ')}
                  </div>
                  <div className="text-slate-700 dark:text-slate-300">{tier.verificationRule}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Standardized Page Templates + All 5 Operational Checklists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
              <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                6 Standardized Entity Page Templates
              </h3>
              {PLATFORM_ARCHITECTURE_BLUEPRINT.pageTemplates.map((tpl) => (
                <div
                  key={tpl.template}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
                >
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {tpl.template}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{tpl.mandatorySections}</p>
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 text-xs">
              {[
                ['Research Checklist', PLATFORM_ARCHITECTURE_BLUEPRINT.researchChecklist],
                ['Fact-Checking Workflow', PLATFORM_ARCHITECTURE_BLUEPRINT.factCheckingWorkflow],
                ['Legal & Compliance Checklist', PLATFORM_ARCHITECTURE_BLUEPRINT.legalComplianceChecklist],
                ['SEO & Structured Data Structure', PLATFORM_ARCHITECTURE_BLUEPRINT.seoStructure],
                ['Continuous Publishing & Auto-Update Workflow', PLATFORM_ARCHITECTURE_BLUEPRINT.publishingAndUpdateWorkflow],
              ].map(([title, items]) => (
                <div key={title as string} className="space-y-1">
                  <div className="font-serif-editorial text-sm font-bold text-slate-900 dark:text-slate-50">
                    {title as string}
                  </div>
                  <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-0.5">
                    {(items as string[]).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Interactive Citation Verification Pop-up Modal (Section 9) */}
      {activeCitationPopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Citation Source Verification Details"
          data-testid="citation-verification-popup"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setActiveCitationPopup(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl max-w-lg w-full p-5 space-y-3 shadow-2xl text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="font-mono text-[10px] uppercase font-bold text-blue-700 dark:text-blue-400">
                  Source Tier {activeCitationPopup.sourceTier} ·{' '}
                  {activeCitationPopup.isPrimaryAuthority ? 'Primary Authority' : 'Secondary Corroborating Source'}
                </div>
                <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                  {activeCitationPopup.originalSource}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCitationPopup(null)}
                className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
              >
                Close
              </button>
            </div>
            <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
              <div><strong>Document Title:</strong> {activeCitationPopup.title}</div>
              <div><strong>Publication Date:</strong> {activeCitationPopup.publicationDate}</div>
              <div><strong>Retrieval Date:</strong> {activeCitationPopup.retrievalDate}</div>
              {(() => {
                const tierSpec = ELEVEN_TIER_SOURCE_PRIORITY.find(
                  (t) => t.tier === activeCitationPopup.sourceTier
                );
                return tierSpec ? (
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="font-mono text-[10px] uppercase font-semibold text-slate-500">
                      Tier {tierSpec.tier} Authority Standard — {tierSpec.name}
                    </div>
                    <div className="mt-0.5 text-[11px]">{tierSpec.verificationRule}</div>
                  </div>
                ) : null;
              })()}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <a
                href={activeCitationPopup.directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold"
              >
                <span>Open Direct Official Source</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={activeCitationPopup.archiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold"
              >
                <span>Open Web Archive Snapshot</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
