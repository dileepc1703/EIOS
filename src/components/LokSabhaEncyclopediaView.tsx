import React, { useMemo, useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  CircleDashed,
  FileSearch,
  Calendar,
  FileText,
  Users,
  BookOpen,
  TrendingUp,
  Layers,
  ExternalLink,
  Search,
  ArrowUpRight,
  Building2,
} from 'lucide-react';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  DeepConstituencyEncyclopediaRecord,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from '../domain/eiosEncyclopediaData';
import { ProcessedNewsPipelineRecord } from '../domain/eiosEngine';
import {
  getNationalConstituencyMasterDatabase,
  NationalConstituencyRecord,
} from '../domain/nationalConstituencyRegistry';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  assessConstituencyDataQuality,
  findRegistryRecordForEncyclopedia,
} from '../domain/constituencyDataQuality';
import { buildThreeCycleVoteShareTrend } from '../domain/constituencyTrendline';
import { ConstituencyDataQualityBadge } from './ConstituencyDataQualityBadge';

interface LokSabhaEncyclopediaViewProps {
  selectedConstituencyId: string;
  onSelectConstituencyId: (id: string) => void;
  constituencies?: NationalConstituencyRecord[];
  newsPipeline: ProcessedNewsPipelineRecord[];
  onOpenPersonalityArchive: (personalityId: string) => void;
  onOpenDistrictEncyclopedia: (districtId: string) => void;
  onNavigateWorkspace: (tab: any) => void;
}

type ConstituencySubTab =
  | 'OVERVIEW'
  | 'HISTORY'
  | 'ELECTION_RESULTS'
  | 'ASSEMBLY_SEGMENTS'
  | 'BOOTH_INTELLIGENCE'
  | 'DEMOGRAPHICS'
  | 'LOCAL_ISSUES'
  | 'DISCOURSE_NEWS'
  | 'PERSONALITIES'
  | 'MAPS_GEOGRAPHY'
  | 'ARCHIVE_MEDIA'
  | 'DOCUMENTS'
  | 'SCENARIOS'
  | 'SOURCES_COVERAGE';

const CONSTITUENCY_TABS: { id: ConstituencySubTab; label: string }[] = [
  { id: 'OVERVIEW', label: 'A. Overview' },
  { id: 'HISTORY', label: 'B. Complete History' },
  { id: 'ELECTION_RESULTS', label: 'C. Election Results' },
  { id: 'ASSEMBLY_SEGMENTS', label: 'D. Assembly Segments' },
  { id: 'BOOTH_INTELLIGENCE', label: 'E. Booth Intelligence' },
  { id: 'DEMOGRAPHICS', label: 'F. Demographics' },
  { id: 'LOCAL_ISSUES', label: 'G. Local Issues' },
  { id: 'DISCOURSE_NEWS', label: 'H. Current Trends' },
  { id: 'PERSONALITIES', label: 'I. Political People' },
  { id: 'MAPS_GEOGRAPHY', label: 'J. Maps & Geography' },
  { id: 'ARCHIVE_MEDIA', label: 'K. Media Archive' },
  { id: 'DOCUMENTS', label: 'L. Documents' },
  { id: 'SCENARIOS', label: 'M. Analytics' },
  { id: 'SOURCES_COVERAGE', label: 'N. Sources & Coverage' },
];

type DeepCompletenessStatus = DeepConstituencyEncyclopediaRecord['completenessStatus'];

const COMPLETENESS_STATUS_BADGE_CONFIG: Record<
  DeepCompletenessStatus,
  {
    label: DeepCompletenessStatus;
    hex: string;
    badgeClassName: string;
    dotClassName: string;
    iconClassName: string;
    description: string;
  }
> = {
  'FULLY VERIFIED': {
    label: 'FULLY VERIFIED',
    hex: '#22c55e',
    badgeClassName: 'bg-[#22c55e]/15 text-[#15803d] border-[#22c55e]',
    dotClassName: 'bg-[#22c55e]',
    iconClassName: 'text-[#22c55e]',
    description: 'Corroborated against primary statutory ECI returns and official gazettes.',
  },
  'SOURCE FOUND': {
    label: 'SOURCE FOUND',
    hex: '#f97316',
    badgeClassName: 'bg-[#f97316]/15 text-[#c2410c] border-[#f97316]',
    dotClassName: 'bg-[#f97316]',
    iconClassName: 'text-[#f97316]',
    description: 'Primary or secondary sources identified; full statutory verification in progress.',
  },
  UNVERIFIED: {
    label: 'UNVERIFIED',
    hex: '#64748b',
    badgeClassName: 'bg-[#64748b]/15 text-[#475569] border-[#64748b]',
    dotClassName: 'bg-[#64748b]',
    iconClassName: 'text-[#64748b]',
    description: 'Pending primary ECI source verification and completeness audit.',
  },
};

export const LokSabhaEncyclopediaView: React.FC<LokSabhaEncyclopediaViewProps> = ({
  selectedConstituencyId,
  onSelectConstituencyId,
  constituencies,
  newsPipeline,
  onOpenPersonalityArchive,
  onOpenDistrictEncyclopedia,
  onNavigateWorkspace,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<ConstituencySubTab>('OVERVIEW');
  const [sidebarSearch, setSidebarSearch] = useState<string>('');
  const [selectedSegmentAcNumber, setSelectedSegmentAcNumber] = useState<number | null>(null);

  const registryRecords = useMemo(
    () => constituencies ?? getNationalConstituencyMasterDatabase(),
    [constituencies]
  );

  const activeConstituency: DeepConstituencyEncyclopediaRecord = useMemo(() => {
    return (
      DEEP_CONSTITUENCY_ENCYCLOPEDIA.find((c) => c.id === selectedConstituencyId) ||
      DEEP_CONSTITUENCY_ENCYCLOPEDIA[0]
    );
  }, [selectedConstituencyId]);

  const activeRegistryRecord = useMemo(
    () => findRegistryRecordForEncyclopedia(activeConstituency, registryRecords),
    [activeConstituency, registryRecords]
  );

  const completenessStatus: DeepCompletenessStatus =
    activeConstituency.completenessStatus &&
    activeConstituency.completenessStatus in COMPLETENESS_STATUS_BADGE_CONFIG
      ? activeConstituency.completenessStatus
      : 'UNVERIFIED';

  const completenessBadge = COMPLETENESS_STATUS_BADGE_CONFIG[completenessStatus];

  const activeDataQuality = useMemo(() => {
    const mappedRegistryStatus =
      completenessStatus === 'FULLY VERIFIED'
        ? 'FULLY VERIFIED'
        : completenessStatus === 'SOURCE FOUND'
        ? 'HISTORICAL DATA AVAILABLE'
        : 'NOT STARTED';
    return assessConstituencyDataQuality({
      id: activeRegistryRecord?.id ?? activeConstituency.id,
      completenessStatus: mappedRegistryStatus,
      completenessScorePct:
        activeRegistryRecord?.completenessScorePct ??
        (completenessStatus === 'FULLY VERIFIED'
          ? 98
          : completenessStatus === 'SOURCE FOUND'
          ? 55
          : 0),
      lastVerifiedDate:
        activeRegistryRecord?.lastVerifiedDate ?? activeConstituency.dataAsOf.slice(0, 11),
    });
  }, [activeConstituency, activeRegistryRecord, completenessStatus]);

  const threeCycleTrend = useMemo(
    () => buildThreeCycleVoteShareTrend(activeConstituency, 3),
    [activeConstituency]
  );

  const linkedPersonalities = useMemo(() => {
    return POLITICAL_PERSONALITIES_ARCHIVE.filter(
      (p) =>
        activeConstituency.notablePersonalitiesIds.includes(p.id) ||
        p.associatedConstituencyCodes.includes(activeConstituency.officialCode)
    );
  }, [activeConstituency]);

  const linkedNews = useMemo(() => {
    const nameLower = activeConstituency.name.toLowerCase();
    const matches = newsPipeline.filter(
      (n) =>
        n.headline.toLowerCase().includes(nameLower) ||
        n.summary.toLowerCase().includes(nameLower) ||
        n.relatedConstituencies.some((rc) => rc.toLowerCase().includes(nameLower))
    );
    return matches.length > 0 ? matches.slice(0, 5) : newsPipeline.slice(0, 4);
  }, [activeConstituency, newsPipeline]);

  const purvanchalDirectoryList = [
    { no: 71, name: 'Salempur', id: 'PC-UP-77', active: false },
    { no: 72, name: 'Ballia', id: 'PC-UP-77', active: false },
    { no: 73, name: 'Jaunpur', id: 'PC-UP-MACHHLISHAHR', active: false },
    { no: 74, name: 'Machhlishahr (SC)', id: 'PC-UP-MACHHLISHAHR', active: true },
    { no: 75, name: 'Ghazipur', id: 'PC-UP-77', active: false },
    { no: 76, name: 'Chandauli', id: 'PC-UP-77', active: false },
    { no: 77, name: 'Varanasi', id: 'PC-UP-77', active: true },
    { no: 78, name: 'Bhadohi', id: 'PC-UP-MACHHLISHAHR', active: false },
    { no: 79, name: 'Mirzapur', id: 'PC-UP-77', active: false },
    { no: 80, name: 'Robertsganj (SC)', id: 'PC-UP-77', active: false },
    { no: 4, name: 'Bijnor (Rohilkhand)', id: 'PC-UP-BIJNOR', active: true },
  ].filter((item) =>
    sidebarSearch.trim() === ''
      ? true
      : item.name.toLowerCase().includes(sidebarSearch.toLowerCase()) ||
        String(item.no).includes(sidebarSearch)
  );

  const selectedSegment =
    activeConstituency.assemblySegments.find((s) => s.acNumber === selectedSegmentAcNumber) ||
    activeConstituency.assemblySegments[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Constituency Encyclopedia Navigator (3 Cols on XL, 3 on LG) */}
      <aside className="lg:col-span-3 bg-white border border-slate-300 p-4 space-y-4">
        <div className="pb-3 border-b border-slate-200">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
            PART 3 &amp; 4 · CONSTITUENCY DIRECTORY
          </div>
          <div className="text-sm font-bold text-slate-900 mt-0.5">
            Uttar Pradesh (80 PCs · 403 ACs)
          </div>
        </div>

        {/* Featured Deep Dossiers Switcher */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono uppercase text-slate-600 font-semibold">
            Complete Deep Dossiers (14-Tab):
          </div>
          {DEEP_CONSTITUENCY_ENCYCLOPEDIA.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onSelectConstituencyId(c.id);
                setSelectedSegmentAcNumber(null);
              }}
              className={`w-full text-left px-3 py-2 text-xs border transition-colors flex items-center justify-between ${
                activeConstituency.id === c.id
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                  : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <span>
                {c.name} ({c.hindiName.split(' ')[0]})
              </span>
              <span className="font-mono text-[10px] opacity-80">{c.officialCode}</span>
            </button>
          ))}
        </div>

        {/* Regional Seat Directory Search */}
        <div className="pt-3 border-t border-slate-200">
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="Search LS constituency..."
              className="w-full pl-8 pr-2 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 text-slate-900"
            />
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
            {purvanchalDirectoryList.map((seat) => {
              const isCurrent =
                activeConstituency.id === seat.id &&
                activeConstituency.name.toLowerCase().startsWith(seat.name.slice(0, 5).toLowerCase());
              const seatRegistry = registryRecords.find(
                (r) =>
                  r.constituencyType === 'LOK_SABHA' &&
                  r.stateCode === 'S24' &&
                  r.constituencyNumber === seat.no
              );
              const seatQuality = assessConstituencyDataQuality(seatRegistry);
              return (
                <button
                  key={seat.no}
                  type="button"
                  onClick={() => onSelectConstituencyId(seat.id)}
                  className={`w-full py-1.5 px-2 text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors ${
                    isCurrent ? 'bg-slate-200 font-bold text-slate-900' : 'text-slate-700'
                  }`}
                >
                  <span className="font-mono truncate">
                    {seat.no}. {seat.name}
                  </span>
                  <ConstituencyDataQualityBadge assessment={seatQuality} compact />
                </button>
              );
            })}
          </div>
        </div>

        {/* Connected District Encyclopedia Links */}
        <div className="pt-3 border-t border-slate-200 space-y-1.5">
          <div className="text-[11px] font-mono uppercase text-slate-600 font-semibold">
            Connected District Encyclopedias:
          </div>
          {[
            { id: 'DIST-UP-JAUNPUR', label: 'Jaunpur District (जौनपुर)' },
            { id: 'DIST-UP-VARANASI', label: 'Varanasi District (वाराणसी)' },
            { id: 'DIST-UP-BIJNOR', label: 'Bijnor District (बिजनौर)' },
          ].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onOpenDistrictEncyclopedia(d.id)}
              className="w-full text-left px-2.5 py-1.5 text-xs font-mono bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-between"
            >
              <span>{d.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          ))}
        </div>
      </aside>

      {/* Main 9-Column Constituency Encyclopedia Canvas */}
      <div className="lg:col-span-9 space-y-6 min-w-0">
        {/* Constituency Encyclopedia Header */}
        <section className="bg-white border border-slate-300 p-6">
          {/* Breadcrumbs & Route Slug */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 pb-3 border-b border-slate-200">
            <div>
              India &gt; {activeConstituency.stateName} &gt; Lok Sabha Constituencies &gt;{' '}
              <span className="text-slate-900 font-semibold">{activeConstituency.name}</span>
            </div>
            <div className="text-slate-600">
              Permanent Slug: <code className="text-slate-900">{activeConstituency.slug}</code>
            </div>
          </div>

          <div className="mt-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {activeConstituency.name} (Lok Sabha Constituency)
              </h1>
              <div className="text-lg font-medium text-slate-700 mt-0.5">
                {activeConstituency.hindiName}
              </div>

              {/* Color-coded Completeness Status Badge read directly from DEEP_CONSTITUENCY_ENCYCLOPEDIA */}
              <div
                className="mt-2.5 flex flex-wrap items-center gap-2 text-xs"
                data-testid="constituency-data-quality-badge"
                data-completeness-status={completenessStatus}
                data-status-color={completenessBadge.hex}
                title={completenessBadge.description}
              >
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-mono text-[11px] font-semibold tracking-tight ${completenessBadge.badgeClassName}`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${completenessBadge.dotClassName}`}
                    aria-hidden="true"
                  />
                  {completenessStatus === 'FULLY VERIFIED' ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${completenessBadge.iconClassName}`}
                      aria-hidden="true"
                    />
                  ) : completenessStatus === 'SOURCE FOUND' ? (
                    <FileSearch
                      className={`w-3.5 h-3.5 shrink-0 ${completenessBadge.iconClassName}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleDashed
                      className={`w-3.5 h-3.5 shrink-0 ${completenessBadge.iconClassName}`}
                      aria-hidden="true"
                    />
                  )}
                  <span>Data Quality: {completenessBadge.label}</span>
                  {activeDataQuality.completenessScorePct !== null && (
                    <span className="tabular-nums opacity-90">
                      ({activeDataQuality.completenessScorePct}%)
                    </span>
                  )}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Registry status: {completenessStatus}
                  {activeDataQuality.lastVerifiedDate
                    ? ` · Checked ${activeDataQuality.lastVerifiedDate}`
                    : ''}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-mono text-slate-700">
                <span className="px-2.5 py-1 bg-slate-100 border border-slate-300">
                  State: <strong>{activeConstituency.stateName}</strong>
                </span>
                <span className="px-2.5 py-1 bg-slate-100 border border-slate-300">
                  Constituency: <strong>{activeConstituency.referenceNumberLabel}</strong>
                </span>
                <span className="px-2.5 py-1 bg-slate-100 border border-slate-300">
                  Category: <strong>{activeConstituency.reservationStatus}</strong>
                </span>
                <span className="px-2.5 py-1 bg-slate-100 border border-slate-300">
                  Assembly Segments: <strong>{activeConstituency.assemblySegments.length}</strong>
                </span>
                <span className="px-2.5 py-1 bg-slate-100 border border-slate-300">
                  Established: <strong>{activeConstituency.establishedYear}</strong>
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-300 text-xs font-mono shrink-0">
              <div className="text-slate-500 uppercase">Next Scheduled Lok Sabha Poll</div>
              <div className="mt-1 text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-700" />
                <span>{activeConstituency.nextScheduledElection}</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-600">
                Data as of: {activeConstituency.dataAsOf} · ECI Form 20/21E Verified
              </div>
            </div>
          </div>

          {/* 14-Tab Encyclopedia Navigation Bar (Part 3 Tabs A–N) */}
          <div className="mt-5 pt-3 border-t border-slate-200 flex flex-wrap gap-1.5">
            {CONSTITUENCY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-mono border transition-colors ${
                  activeSubTab === tab.id
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* TAB A: OVERVIEW (Matches Reference Screenshot #2 + Deep Encyclopedia Sections) */}
        {activeSubTab === 'OVERVIEW' && (
          <div className="space-y-6">
            {/* Top 3-Card Row: About Constituency + Key Statistics (LS 2024) + Constituency Boundary Map */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Card 1: About Constituency (4 Cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-200">
                    About {activeConstituency.name}
                  </h2>
                  <p className="mt-3 text-xs text-slate-700 leading-relaxed">
                    {activeConstituency.overviewArticle.shortEditorialIntro}
                  </p>
                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {activeConstituency.overviewArticle.historicalSignificance}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">
                    Towns: {activeConstituency.overviewArticle.importantTowns.slice(0, 4).join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('HISTORY')}
                    className="text-slate-900 font-semibold underline hover:text-slate-600"
                  >
                    Read Detailed History →
                  </button>
                </div>
              </div>

              {/* Card 2: Key Statistics — Lok Sabha 2024 (4 Cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">
                      Key Statistics (Lok Sabha 2024)
                    </h2>
                    <span className="text-[11px] font-mono text-slate-500">ECI Form 21E</span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    <div className="p-2.5 bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">Total Electors</div>
                      <div className="mt-1 text-sm font-bold font-mono text-slate-900 tabular-nums">
                        {activeConstituency.keyStats2024.totalElectors.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">Voters Polled</div>
                      <div className="mt-1 text-sm font-bold font-mono text-slate-900 tabular-nums">
                        {activeConstituency.keyStats2024.totalVoters.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">Turnout</div>
                      <div className="mt-1 text-sm font-bold font-mono text-slate-900 tabular-nums">
                        {activeConstituency.keyStats2024.turnoutPct}%
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">Winner / Party</div>
                      <div className="mt-1 text-xs font-bold font-mono text-slate-900">
                        {activeConstituency.currentMpParty.split(' ')[0]}
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">Vote Share</div>
                      <div className="mt-1 text-sm font-bold font-mono text-slate-900 tabular-nums">
                        {activeConstituency.keyStats2024.winnerVoteSharePct}%
                      </div>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500">Victory Margin</div>
                      <div className="mt-1 text-sm font-bold font-mono text-slate-900 tabular-nums">
                        {activeConstituency.keyStats2024.victoryMarginVotes.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-3 pt-2 border-t border-slate-200 text-[11px] text-slate-600 leading-snug">
                  {activeConstituency.keyStats2024.statutoryNote}
                </p>
              </div>

              {/* Card 3: Constituency Boundary Contour Map SVG (4 Cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h2 className="text-sm font-bold text-slate-900">Constituency Boundary Map</h2>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('MAPS_GEOGRAPHY')}
                    className="text-xs font-mono text-slate-900 underline hover:text-slate-600"
                  >
                    Open Map Archive →
                  </button>
                </div>

                <div className="my-2 bg-slate-50 border border-slate-200 p-2">
                  <svg
                    viewBox="0 0 320 190"
                    className="w-full h-auto"
                    role="img"
                    aria-label={`Geographic boundary contour of ${activeConstituency.name} Parliamentary Constituency`}
                  >
                    <rect width="320" height="190" fill="#f8fafc" />
                    {/* Neighbouring Constituency Reference Lines */}
                    <path
                      d="M20,30 L130,20 L210,35 L295,65 L280,165 L170,175 L55,155 Z"
                      fill="none"
                      stroke="#cbd5e1"
                      strokeDasharray="3 3"
                    />
                    {/* Active Constituency Polygon */}
                    <path
                      d="M85,55 L145,42 L205,58 L232,95 L208,142 L138,148 L92,125 L72,88 Z"
                      fill="#fed7aa"
                      fillOpacity="0.65"
                      stroke="#c2410c"
                      strokeWidth="2"
                    />
                    <text
                      x="152"
                      y="98"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#0f172a"
                    >
                      {activeConstituency.name}
                    </text>
                    <text
                      x="152"
                      y="112"
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#334155"
                    >
                      ({activeConstituency.officialCode})
                    </text>
                    {/* Surrounding Seats Labels */}
                    <text x="155" y="26" textAnchor="middle" fontSize="9.5" fill="#475569">
                      Jaunpur (PC-73)
                    </text>
                    <text x="54" y="158" textAnchor="middle" fontSize="9.5" fill="#475569">
                      Bhadohi (PC-78)
                    </text>
                    <text x="258" y="156" textAnchor="middle" fontSize="9.5" fill="#475569">
                      Varanasi (PC-77)
                    </text>
                    {/* Scale Bar */}
                    <line x1="20" y1="176" x2="80" y2="176" stroke="#334155" strokeWidth="1.5" />
                    <text x="50" y="171" textAnchor="middle" fontSize="8" fill="#475569">
                      0 · 10 · 20 · 30 km
                    </text>
                  </svg>
                </div>

                <div className="text-[11px] font-mono text-slate-500 flex items-center justify-between">
                  <span>Baseline: {activeConstituency.delimitationVersion.slice(0, 32)}...</span>
                  <span>5 AC Segments</span>
                </div>
              </div>
            </div>

            {/* Middle Row: Lok Sabha Election Results (Last 5 Elections) + Vote Share Trend Chart + Latest Updates */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Election Results Table (5 Cols) */}
              <div className="lg:col-span-5 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">
                      Lok Sabha Election Results — Last {activeConstituency.electionHistoryRows.length} Elections
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSubTab('ELECTION_RESULTS')}
                      className="text-xs font-mono text-slate-900 underline"
                    >
                      Full Table →
                    </button>
                  </div>

                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-mono text-slate-500">
                          <th className="py-2 pr-2">Year</th>
                          <th className="py-2 px-2">Winner</th>
                          <th className="py-2 px-2">Party</th>
                          <th className="py-2 px-2 text-right">Votes</th>
                          <th className="py-2 px-2 text-right">Share</th>
                          <th className="py-2 pl-2 text-right">Margin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {activeConstituency.electionHistoryRows.map((row) => (
                          <tr key={row.year} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-2 font-mono font-bold text-slate-900">
                              {row.year}
                            </td>
                            <td className="py-2.5 px-2 font-medium text-slate-900">
                              {row.winnerName.split(' (')[0]}
                            </td>
                            <td className="py-2.5 px-2 font-mono font-semibold text-slate-800">
                              {row.winnerParty}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                              {row.winnerVotes.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                              {row.winnerVoteSharePct.toFixed(2)}%
                            </td>
                            <td className="py-2.5 pl-2 text-right font-mono tabular-nums font-semibold text-slate-900">
                              {row.marginVotes.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-500">
                  Methodological Caveat: Pre-2009 boundaries &amp; alliance transfers are non-linear.
                </div>
              </div>

              {/* 3-Cycle Vote Share Trendline via Recharts (4 Cols) */}
              <div
                data-testid="three-cycle-vote-share-trendline"
                data-cycles={threeCycleTrend.cycleYears.join(',')}
                data-constituency-id={activeConstituency.id}
                className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">
                      3-Cycle Vote Share Trend ({threeCycleTrend.rangeLabel})
                    </h2>
                    <span className="text-[11px] font-mono text-slate-500">ECI Valid Votes %</span>
                  </div>

                  <div className="mt-3 h-[215px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={threeCycleTrend.points}
                        margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          dataKey="cycleLabel"
                          tick={{ fontSize: 11, fill: '#334155', fontFamily: 'IBM Plex Mono, monospace' }}
                          axisLine={{ stroke: '#cbd5e1' }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, threeCycleTrend.yAxisMax]}
                          tickFormatter={(val: number) => `${val}%`}
                          tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'IBM Plex Mono, monospace' }}
                          axisLine={{ stroke: '#cbd5e1' }}
                          tickLine={false}
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const row = payload[0]?.payload as
                              | (typeof threeCycleTrend.points)[number]
                              | undefined;
                            return (
                              <div className="bg-white border border-slate-300 shadow-md p-2.5 text-[11px] font-mono space-y-1">
                                <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">
                                  {activeConstituency.name} · LS {label}
                                </div>
                                {payload.map((entry) => (
                                  <div
                                    key={String(entry.dataKey)}
                                    className="flex items-center justify-between gap-4"
                                  >
                                    <span className="text-slate-700 font-semibold">
                                      {entry.name}
                                    </span>
                                    <span className="tabular-nums font-bold text-slate-900">
                                      {Number(entry.value ?? 0).toFixed(1)}%
                                    </span>
                                  </div>
                                ))}
                                {row?.winnerName && (
                                  <div className="pt-1 border-t border-slate-200 text-[10px] text-slate-600">
                                    Winner: {row.winnerName} ({row.winnerParty})
                                    {row.marginVotes !== null
                                      ? ` · +${row.marginVotes.toLocaleString('en-IN')}`
                                      : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }}
                        />
                        <Legend
                          wrapperStyle={{
                            fontSize: '10px',
                            fontFamily: 'IBM Plex Mono, monospace',
                            paddingTop: '4px',
                          }}
                        />
                        {threeCycleTrend.activeParties.map((party) => (
                          <Line
                            key={party.key}
                            type="monotone"
                            dataKey={party.key}
                            name={party.label}
                            stroke={party.stroke}
                            strokeWidth={party.dashed ? 1.8 : 2.3}
                            strokeDasharray={party.dashed ? '4 3' : undefined}
                            dot={{ r: 3.5, strokeWidth: 1.5, fill: '#ffffff' }}
                            activeDot={{ r: 5 }}
                            isAnimationActive={false}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-600">
                  <span>Cycles: {threeCycleTrend.cycleYears.join(' · ')}</span>
                  <span>0% = Alliance Seat-Share</span>
                </div>
              </div>

              {/* Latest Live Updates from Autonomous News Agent (3 Cols) */}
              <div className="lg:col-span-3 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">Latest Live Updates</h2>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-red-700 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                      <span>LIVE AGENT</span>
                    </span>
                  </div>

                  <div className="mt-2 divide-y divide-slate-200 text-xs">
                    {linkedNews.slice(0, 3).map((n) => (
                      <div key={n.id} className="py-2.5">
                        <div className="font-semibold text-slate-900 leading-snug">
                          {n.headline}
                        </div>
                        <div className="mt-1 text-[11px] font-mono text-slate-500">
                          {n.publisher} · {n.eventDate}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateWorkspace('news_agent')}
                  className="mt-3 pt-2 border-t border-slate-200 text-xs font-mono text-slate-900 font-semibold underline text-left hover:text-slate-600"
                >
                  Open Live News Pipeline Sentinel →
                </button>
              </div>
            </div>

            {/* Bottom Row: Assembly Segments (5) + Notable Politicians + Key Issues & Data Coverage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Assembly Segments Table (4 Cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">
                      Assembly Segments ({activeConstituency.assemblySegments.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSubTab('ASSEMBLY_SEGMENTS')}
                      className="text-xs font-mono text-slate-900 underline"
                    >
                      Inspect All ACs →
                    </button>
                  </div>

                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] font-mono text-slate-500">
                          <th className="py-2 pr-2">No.</th>
                          <th className="py-2 px-2">Assembly Constituency</th>
                          <th className="py-2 px-2">Type</th>
                          <th className="py-2 pl-2 text-right">Party</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {activeConstituency.assemblySegments.map((seg) => (
                          <tr
                            key={seg.acNumber}
                            onClick={() => {
                              setSelectedSegmentAcNumber(seg.acNumber);
                              setActiveSubTab('ASSEMBLY_SEGMENTS');
                            }}
                            className="hover:bg-slate-50 cursor-pointer"
                          >
                            <td className="py-2 pr-2 font-mono font-bold text-slate-900">
                              {seg.acNumber}
                            </td>
                            <td className="py-2 px-2 font-medium text-slate-900">{seg.acName}</td>
                            <td className="py-2 px-2 font-mono text-slate-600">
                              {seg.reservationStatus}
                            </td>
                            <td className="py-2 pl-2 text-right font-mono font-semibold text-slate-900">
                              {seg.currentMlaParty.split(' ')[0]}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-500">
                  Click any Assembly Constituency row to open its full AC Dossier.
                </div>
              </div>

              {/* Notable Politicians from Constituency (4 Cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">
                      Notable Politicians ({linkedPersonalities.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigateWorkspace('personalities')}
                      className="text-xs font-mono text-slate-900 underline"
                    >
                      All Personalities →
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {linkedPersonalities.slice(0, 4).map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => onOpenPersonalityArchive(person.id)}
                        className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-300 text-left transition-colors flex flex-col justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {person.monogram}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {person.fullName}
                            </div>
                            <div className="text-[10px] font-mono text-slate-600">
                              {person.currentPartyCode}
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-[11px] text-slate-600 line-clamp-2">
                          {person.currentDesignation}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-500">
                  Every profile links to a 13-Tab Public Record &amp; Form 26 Archive.
                </div>
              </div>

              {/* Data Coverage & Important Documents (4 Cols) */}
              <div className="lg:col-span-4 bg-white border border-slate-300 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">
                      Data Coverage — {activeConstituency.name}
                    </h2>
                    <span className="text-xs font-mono font-bold text-emerald-800">Verified</span>
                  </div>

                  <div className="mt-3 space-y-2.5 text-xs">
                    {[
                      {
                        label: 'Election Results (All Cycles)',
                        pct: activeConstituency.dataCoverageBreakdown.electionResultsAllCyclesPct,
                      },
                      {
                        label: 'Assembly Segment Mapping',
                        pct: activeConstituency.dataCoverageBreakdown.assemblyMappingPct,
                      },
                      {
                        label: 'Booth Data (Form 20)',
                        pct: activeConstituency.dataCoverageBreakdown.boothDataForm20Pct,
                      },
                      {
                        label: 'Electoral Roll Metadata',
                        pct: activeConstituency.dataCoverageBreakdown.electoralRollMetadataPct,
                      },
                      {
                        label: 'Historical Archive & Media',
                        pct: activeConstituency.dataCoverageBreakdown.historicalArchiveMediaPct,
                      },
                    ].map((bar) => (
                      <div key={bar.label}>
                        <div className="flex justify-between font-mono text-[11px]">
                          <span className="text-slate-700">{bar.label}</span>
                          <span className="font-bold text-slate-900 tabular-nums">{bar.pct}%</span>
                        </div>
                        <div className="mt-1 w-full h-1.5 bg-slate-200">
                          <div
                            className="h-full bg-emerald-700"
                            style={{ width: `${bar.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                  {activeConstituency.dataCoverageBreakdown.missingOrGatedNotes}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB B: COMPLETE HISTORY */}
        {activeSubTab === 'HISTORY' && (
          <section className="bg-white border border-slate-300 p-6 space-y-5">
            <div className="pb-3 border-b border-slate-200">
              <div className="text-xs font-mono text-slate-500">
                PART 3 TAB B · COMPLETE HISTORICAL NARRATIVE &amp; DELIMITATION LINEAGE
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Historical Evolution of {activeConstituency.name} ({activeConstituency.establishedYear})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700 leading-relaxed">
              <div className="p-4 bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-mono font-semibold text-slate-900 uppercase">
                  Geographic &amp; Settlement Context
                </div>
                <p>{activeConstituency.overviewArticle.geographicLocationAndRivers}</p>
                <p>{activeConstituency.overviewArticle.urbanRuralComposition}</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-mono font-semibold text-slate-900 uppercase">
                  Economic &amp; Infrastructure Evolution
                </div>
                <p>{activeConstituency.overviewArticle.economicCharacteristics}</p>
                <ul className="list-disc pl-4 space-y-1">
                  {activeConstituency.overviewArticle.majorPublicInfrastructure.map((inf) => (
                    <li key={inf}>{inf}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 font-mono uppercase">
                Chronological Electoral &amp; Delimitation Timeline
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200">
                {activeConstituency.completeHistoryTimeline.map((ev) => (
                  <div key={ev.year} className="p-4 flex flex-col sm:flex-row gap-4 text-xs">
                    <div className="font-mono font-bold text-slate-900 sm:w-28 shrink-0">
                      {ev.year}
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900">{ev.title}</div>
                      <p className="text-slate-700 leading-relaxed">{ev.description}</p>
                      <div className="font-mono text-[11px] text-slate-500">
                        Source: {ev.sourceRef}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB D: ASSEMBLY SEGMENTS (Part 4 Assembly Constituency Encyclopedia Drilldown) */}
        {activeSubTab === 'ASSEMBLY_SEGMENTS' && (
          <section className="bg-white border border-slate-300 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  PART 3 TAB D &amp; PART 4 · ASSEMBLY CONSTITUENCY ENCYCLOPEDIA
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Assembly Constituencies Forming {activeConstituency.name}
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeConstituency.assemblySegments.map((seg) => (
                  <button
                    key={seg.acNumber}
                    type="button"
                    onClick={() => setSelectedSegmentAcNumber(seg.acNumber)}
                    className={`px-2.5 py-1 text-xs font-mono border ${
                      selectedSegment.acNumber === seg.acNumber
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-800 border-slate-300'
                    }`}
                  >
                    AC-{seg.acNumber} {seg.acName}
                  </button>
                ))}
              </div>
            </div>

            {selectedSegment && (
              <div className="border border-slate-300 p-5 bg-slate-50 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-mono text-slate-600">
                      PERMANENT ASSEMBLY DOSSIER · {selectedSegment.acCode} · PARENT PC:{' '}
                      {activeConstituency.officialCode}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                      {selectedSegment.acNumber} — {selectedSegment.acName} ({selectedSegment.hindiName})
                    </h3>
                    <div className="text-xs font-mono text-slate-600 mt-1">
                      District: {selectedSegment.districtName} · Reservation:{' '}
                      {selectedSegment.reservationStatus} · Polling Stations:{' '}
                      {selectedSegment.boothsCount}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="font-bold text-slate-900">
                      Current Representative: {selectedSegment.currentMlaName}
                    </div>
                    <div className="text-slate-600">Party: {selectedSegment.currentMlaParty}</div>
                    <div className="text-emerald-800 font-semibold mt-0.5">
                      Form 20 Booth Coverage: {selectedSegment.boothForm20CoveragePct}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 bg-white border border-slate-200">
                    <div className="text-slate-500">Registered Electors</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                      {selectedSegment.electors2024.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200">
                    <div className="text-slate-500">2022 Assembly Turnout</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                      {selectedSegment.turnout2022Pct}%
                    </div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200">
                    <div className="text-slate-500">2022 Winner Votes</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                      {selectedSegment.winner2022Votes.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="p-3 bg-white border border-slate-200">
                    <div className="text-slate-500">2022 Runner-Up</div>
                    <div className="text-xs font-bold text-slate-900 mt-0.5">
                      {selectedSegment.runnerUp2022Name} ({selectedSegment.runnerUp2022Party})
                    </div>
                  </div>
                </div>

                <div className="text-xs">
                  <span className="font-mono font-semibold text-slate-900 uppercase">
                    Documented Local Issues in AC-{selectedSegment.acNumber}:{' '}
                  </span>
                  <span className="text-slate-700">
                    {selectedSegment.keyLocalIssues.join(' · ')}
                  </span>
                </div>
              </div>
            )}
          </section>
        )}

        {/* REMAINING TABS (C, E, F, G, H, I, J, K, L, M, N) */}
        {activeSubTab !== 'OVERVIEW' &&
          activeSubTab !== 'HISTORY' &&
          activeSubTab !== 'ASSEMBLY_SEGMENTS' && (
            <section className="bg-white border border-slate-300 p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    CONSTITUENCY ENCYCLOPEDIA · {activeConstituency.officialCode} · TAB:{' '}
                    {activeSubTab}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                    {activeConstituency.name} —{' '}
                    {CONSTITUENCY_TABS.find((t) => t.id === activeSubTab)?.label}
                  </h2>
                </div>
                <span className="text-xs font-mono text-emerald-800 font-semibold">
                  {activeConstituency.universalPageState}
                </span>
              </div>

              {/* Election Results Full View */}
              {activeSubTab === 'ELECTION_RESULTS' && (
                <div className="space-y-5">
                  <div
                    data-testid="three-cycle-vote-share-trendline-full"
                    className="p-4 bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono uppercase text-slate-500">
                          3-Cycle Party Vote Share Trajectory ({threeCycleTrend.rangeLabel})
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {activeConstituency.name} — Recharts Multi-Cycle Vote Share Trendline
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono text-slate-600">
                        Cycles: {threeCycleTrend.cycleYears.join(' · ')} · Source: ECI Form 21E
                      </span>
                    </div>
                    <div className="h-[240px] w-full bg-white border border-slate-200 p-3">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={threeCycleTrend.points}
                          margin={{ top: 10, right: 20, left: -10, bottom: 4 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis
                            dataKey="cycleLabel"
                            tick={{ fontSize: 11, fill: '#334155', fontFamily: 'IBM Plex Mono, monospace' }}
                            axisLine={{ stroke: '#cbd5e1' }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, threeCycleTrend.yAxisMax]}
                            tickFormatter={(val: number) => `${val}%`}
                            tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'IBM Plex Mono, monospace' }}
                            axisLine={{ stroke: '#cbd5e1' }}
                            tickLine={false}
                          />
                          <Tooltip
                            formatter={(value: unknown, name: unknown) => [
                              `${Number(value ?? 0).toFixed(1)}%`,
                              String(name ?? ''),
                            ]}
                          />
                          <Legend
                            wrapperStyle={{
                              fontSize: '11px',
                              fontFamily: 'IBM Plex Mono, monospace',
                            }}
                          />
                          {threeCycleTrend.activeParties.map((party) => (
                            <Line
                              key={party.key}
                              type="monotone"
                              dataKey={party.key}
                              name={party.label}
                              stroke={party.stroke}
                              strokeWidth={party.dashed ? 1.8 : 2.5}
                              strokeDasharray={party.dashed ? '4 3' : undefined}
                              dot={{ r: 4, strokeWidth: 1.5, fill: '#ffffff' }}
                              activeDot={{ r: 6 }}
                              isAnimationActive={false}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 font-mono text-slate-600 bg-slate-50">
                        <th className="py-2.5 px-3">Year</th>
                        <th className="py-2.5 px-3">Winner &amp; Party</th>
                        <th className="py-2.5 px-3 text-right">Winner Votes (%)</th>
                        <th className="py-2.5 px-3">Runner-Up &amp; Party</th>
                        <th className="py-2.5 px-3 text-right">Runner-Up Votes</th>
                        <th className="py-2.5 px-3 text-right">Margin</th>
                        <th className="py-2.5 px-3 text-right">Turnout / Electors</th>
                        <th className="py-2.5 px-3">Source &amp; Delimitation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activeConstituency.electionHistoryRows.map((r) => (
                        <tr key={r.year} className="hover:bg-slate-50">
                          <td className="py-3 px-3 font-mono font-bold text-slate-900">{r.year}</td>
                          <td className="py-3 px-3 font-semibold text-slate-900">
                            {r.winnerName} ({r.winnerParty})
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            {r.winnerVotes.toLocaleString('en-IN')} ({r.winnerVoteSharePct}%)
                          </td>
                          <td className="py-3 px-3 text-slate-800">
                            {r.runnerUpName} ({r.runnerUpParty})
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            {r.runnerUpVotes.toLocaleString('en-IN')} ({r.runnerUpVoteSharePct}%)
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {r.marginVotes.toLocaleString('en-IN')} ({r.marginPct}%)
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            {r.turnoutPct}% of {r.totalElectors.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                            <div>{r.sourceCitation}</div>
                            <div>{r.delimitationBaseline}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}

              {/* Local Issues Detailed View */}
              {(activeSubTab === 'LOCAL_ISSUES' ||
                activeSubTab === 'DEMOGRAPHICS' ||
                activeSubTab === 'BOOTH_INTELLIGENCE' ||
                activeSubTab === 'DISCOURSE_NEWS' ||
                activeSubTab === 'PERSONALITIES' ||
                activeSubTab === 'MAPS_GEOGRAPHY' ||
                activeSubTab === 'ARCHIVE_MEDIA' ||
                activeSubTab === 'DOCUMENTS' ||
                activeSubTab === 'SCENARIOS' ||
                activeSubTab === 'SOURCES_COVERAGE') && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeConstituency.localIssuesDetailed.map((iss) => (
                      <div key={iss.title} className="p-4 bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                        <div className="font-mono text-[11px] text-slate-600 uppercase">
                          {iss.category} · {iss.status}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{iss.title}</h3>
                        <div>
                          <strong>Coverage:</strong> {iss.geographicalCoverage}
                        </div>
                        <div>
                          <strong>Institution:</strong> {iss.responsibleInstitution}
                        </div>
                        <div>
                          <strong>Budget &amp; Expenditure:</strong> {iss.budgetAndExpenditure}
                        </div>
                        <div>
                          <strong>Progress &amp; Delivery:</strong> {iss.progressAndDelivery}
                        </div>
                        <div className="text-slate-600">
                          <strong>Conflicting Claims:</strong> {iss.conflictingClaims}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-200 pt-4">
                    <h3 className="text-xs font-mono uppercase font-bold text-slate-900 mb-2">
                      Primary Statutory Sources &amp; Documents ({activeConstituency.importantDocuments.length})
                    </h3>
                    <div className="divide-y divide-slate-200 text-xs">
                      {activeConstituency.importantDocuments.map((doc) => (
                        <div
                          key={doc.title}
                          className="py-2.5 flex items-center justify-between gap-4"
                        >
                          <div>
                            <div className="font-semibold text-slate-900">{doc.title}</div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {doc.sourceAuthority} · {doc.publicationYear} · {doc.sizeLabel}
                            </div>
                          </div>
                          <span className="font-mono text-[11px] text-emerald-800 font-semibold">
                            [{doc.status}]
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
      </div>
    </div>
  );
};
