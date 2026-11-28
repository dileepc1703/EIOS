import React, { useState } from 'react';
import {
  UserCheck,
  MapPin,
  Flag,
  History,
  Sparkles,
  Upload,
  CheckCircle2,
  BookOpen,
  Scale,
  FileText,
  Award,
  Mic,
  Landmark,
  AlertTriangle,
  Users,
  ShieldCheck,
  Search,
  ArrowUpRight,
  Send,
} from 'lucide-react';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  DISTRICT_ENCYCLOPEDIA_RECORDS,
  HISTORICAL_EVENTS_ENCYCLOPEDIA,
  PARTIES_AND_ALLIANCES_ENCYCLOPEDIA,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from '../domain/eiosEncyclopediaData';
import { ProcessedNewsPipelineRecord } from '../domain/eiosEngine';
import { RbacRole } from '../domain/eiosTypes';

export type EncyclopediaHubSubMode =
  | 'PERSONALITIES'
  | 'DISTRICTS'
  | 'PARTIES_AND_HISTORY'
  | 'RESEARCH_AND_CMS';

type PersonalityTabId =
  | 'A_BIOGRAPHY'
  | 'B_TIMELINE'
  | 'C_ELECTIONS'
  | 'D_ALLIANCES'
  | 'E_AFFIDAVIT'
  | 'F_PARLIAMENT'
  | 'G_SPEECHES'
  | 'H_POLICY'
  | 'I_DISPUTES'
  | 'J_BOOKS'
  | 'K_MEDIA'
  | 'L_ASSOCIATED'
  | 'M_SOURCES';

interface PersonalitiesPartiesHistoryHubViewProps {
  initialMode?: EncyclopediaHubSubMode;
  selectedPersonalityId: string;
  onSelectPersonality: (id: string) => void;
  selectedDistrictId: string;
  onSelectDistrict: (id: string) => void;
  onNavigateConstituency: (constituencyId: string) => void;
  newsPipeline: ProcessedNewsPipelineRecord[];
  activeRole: RbacRole;
}

const PERSONALITY_TABS: { id: PersonalityTabId; code: string; label: string }[] = [
  { id: 'A_BIOGRAPHY', code: 'Tab A', label: 'Biography' },
  { id: 'B_TIMELINE', code: 'Tab B', label: 'Career Timeline' },
  { id: 'C_ELECTIONS', code: 'Tab C', label: 'Election History' },
  { id: 'D_ALLIANCES', code: 'Tab D', label: 'Party & Alliance' },
  { id: 'E_AFFIDAVIT', code: 'Tab E', label: 'Form 26 Public Record' },
  { id: 'F_PARLIAMENT', code: 'Tab F', label: 'Legislative Work' },
  { id: 'G_SPEECHES', code: 'Tab G', label: 'Speeches & Quotes' },
  { id: 'H_POLICY', code: 'Tab H', label: 'Policy & Governance' },
  { id: 'I_DISPUTES', code: 'Tab I', label: 'Public Disputes' },
  { id: 'J_BOOKS', code: 'Tab J', label: 'Books & Research' },
  { id: 'K_MEDIA', code: 'Tab K', label: 'Media & Live News' },
  { id: 'L_ASSOCIATED', code: 'Tab L', label: 'Network & Seats' },
  { id: 'M_SOURCES', code: 'Tab M', label: 'Sources & Audit' },
];

export const PersonalitiesPartiesHistoryHubView: React.FC<
  PersonalitiesPartiesHistoryHubViewProps
> = ({
  initialMode = 'PERSONALITIES',
  selectedPersonalityId,
  onSelectPersonality,
  selectedDistrictId,
  onSelectDistrict,
  onNavigateConstituency,
  newsPipeline,
  activeRole,
}) => {
  const [subMode, setSubMode] = useState<EncyclopediaHubSubMode>(initialMode);
  const [activePersonalityTab, setActivePersonalityTab] =
    useState<PersonalityTabId>('A_BIOGRAPHY');
  const [personSearch, setPersonSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState<string>('ALL');

  // Parties & History state
  const [selectedPartyId, setSelectedPartyId] = useState<string>(
    PARTIES_AND_ALLIANCES_ENCYCLOPEDIA[0].id
  );
  const [selectedHistoryEventId, setSelectedHistoryEventId] = useState<string>(
    HISTORICAL_EVENTS_ENCYCLOPEDIA[0].id
  );

  // Research Assistant state (Part 8.2)
  const [researchQuestion, setResearchQuestion] = useState<string>(
    'Compare the 2019 and 2024 Lok Sabha election results and assembly segments in Machhlishahr and Varanasi.'
  );
  const [isAskingAssistant, setIsAskingAssistant] = useState(false);
  const [assistantResult, setAssistantResult] = useState<{
    question: string;
    answer: string;
    internalCitations: {
      recordId: string;
      entityType: string;
      title: string;
      route: string;
      sourceCitation: string;
    }[];
    guardrailStatus: string;
  } | null>(null);

  // CMS Dataset Import state (Part 11 & 12)
  const [cmsDatasetTitle, setCmsDatasetTitle] = useState(
    'UP District Gazetteer & Form 20 Supplement — Jaunpur & Machhlishahr (2024)'
  );
  const [cmsFormat, setCmsFormat] = useState('CSV / ECI Form 20 Table');
  const [cmsSourceAuthority, setCmsSourceAuthority] = useState(
    'District Election Officer (DEO) Jaunpur / CEO Uttar Pradesh'
  );
  const [cmsJurisdictionCode, setCmsJurisdictionCode] = useState('S24-PC74');
  const [cmsRecordsCount, setCmsRecordsCount] = useState(418);
  const [cmsImportLog, setCmsImportLog] = useState<
    {
      importId: string;
      datasetTitle: string;
      format: string;
      sourceAuthority: string;
      jurisdictionCode: string;
      recordsCount: number;
      sha256Hash: string;
      verificationStage: string;
      importedAt: string;
    }[]
  >([]);
  const [isImportingCms, setIsImportingCms] = useState(false);

  // Sync subMode if parent changes initialMode
  React.useEffect(() => {
    setSubMode(initialMode);
  }, [initialMode]);

  const activePerson =
    POLITICAL_PERSONALITIES_ARCHIVE.find((p) => p.id === selectedPersonalityId) ||
    POLITICAL_PERSONALITIES_ARCHIVE[0];

  const activeDistrict =
    DISTRICT_ENCYCLOPEDIA_RECORDS.find((d) => d.id === selectedDistrictId) ||
    DISTRICT_ENCYCLOPEDIA_RECORDS[0];

  const activeParty =
    PARTIES_AND_ALLIANCES_ENCYCLOPEDIA.find((p) => p.id === selectedPartyId) ||
    PARTIES_AND_ALLIANCES_ENCYCLOPEDIA[0];

  const activeHistoryEvent =
    HISTORICAL_EVENTS_ENCYCLOPEDIA.find((e) => e.id === selectedHistoryEventId) ||
    HISTORICAL_EVENTS_ENCYCLOPEDIA[0];

  const filteredPersonalities = POLITICAL_PERSONALITIES_ARCHIVE.filter((p) => {
    if (partyFilter !== 'ALL' && p.currentPartyCode !== partyFilter) return false;
    if (!personSearch.trim()) return true;
    const q = personSearch.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.hindiName.toLowerCase().includes(q) ||
      p.currentDesignation.toLowerCase().includes(q) ||
      p.stateOrNationalAssociation.toLowerCase().includes(q)
    );
  });

  const personLinkedNews = newsPipeline.filter((item) =>
    item.relatedPersonalities.some(
      (name) =>
        name.toLowerCase().includes(activePerson.fullName.toLowerCase()) ||
        activePerson.fullName.toLowerCase().includes(name.toLowerCase())
    )
  );

  const handleAskResearchAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!researchQuestion.trim()) return;
    setIsAskingAssistant(true);
    try {
      const response = await fetch('/api/v1/research-assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: researchQuestion }),
      });
      if (response.ok) {
        const data = await response.json();
        setAssistantResult(data);
      }
    } finally {
      setIsAskingAssistant(false);
    }
  };

  const handleRunCmsImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsImportingCms(true);
    try {
      const response = await fetch('/api/v1/cms/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          datasetTitle: cmsDatasetTitle,
          format: cmsFormat,
          sourceAuthority: cmsSourceAuthority,
          jurisdictionCode: cmsJurisdictionCode,
          recordsCount: cmsRecordsCount,
          actorRole: activeRole,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.importReceipt) {
          setCmsImportLog((prev) => [data.importReceipt, ...prev]);
        }
      }
    } finally {
      setIsImportingCms(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-Mode Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
            EIOS NATIONAL ENCYCLOPEDIA · PARTS 2, 5, 6, 7, 8, 11 &amp; 14
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">
            Political Personalities, Districts, Parties, History &amp; Research Hub
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-lg">
          <button
            type="button"
            onClick={() => setSubMode('PERSONALITIES')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              subMode === 'PERSONALITIES'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Political Personalities (13 Tabs)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('DISTRICTS')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              subMode === 'DISTRICTS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>District Encyclopedia</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('PARTIES_AND_HISTORY')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              subMode === 'PARTIES_AND_HISTORY'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Parties, Alliances &amp; History</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('RESEARCH_AND_CMS')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              subMode === 'RESEARCH_AND_CMS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Research Assistant &amp; CMS</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: POLITICAL PERSONALITIES ENCYCLOPEDIA (PART 5 — 13 TABS A–M)
         ===================================================================== */}
      {subMode === 'PERSONALITIES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 3 Columns: Directory of Personalities */}
          <aside className="lg:col-span-3 min-w-0 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                Public Record Directory ({POLITICAL_PERSONALITIES_ARCHIVE.length})
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Every profile follows the neutral 13-Tab Public Record Standard (Part 5)
              </p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={personSearch}
                onChange={(e) => setPersonSearch(e.target.value)}
                placeholder="Search name, Hindi, role..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:bg-white focus:border-slate-900"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {(['ALL', 'BJP', 'INC', 'SP', 'AITC', 'SS(UBT)', 'RPI'] as const).map((party) => (
                <button
                  key={party}
                  type="button"
                  onClick={() => setPartyFilter(party)}
                  className={`px-2 py-0.5 text-[11px] font-mono rounded border ${
                    partyFilter === party
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {party}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
              {filteredPersonalities.map((person) => {
                const isSelected = person.id === activePerson.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => onSelectPersonality(person.id)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-3 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'bg-blue-800 text-white'
                          : 'bg-slate-900 text-white'
                      }`}
                    >
                      {person.monogram}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{person.fullName}</div>
                      <div
                        className={`text-[11px] truncate ${
                          isSelected ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {person.hindiName}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold ${
                            isSelected
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {person.currentPartyCode}
                        </span>
                        <span
                          className={`text-[10px] truncate ${
                            isSelected ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          {person.currentDesignation}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right 9 Columns: 13-Tab Political Personality Dossier */}
          <div className="lg:col-span-9 min-w-0 space-y-5">
            {/* Personality Header Banner */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-xs">
                    {activePerson.monogram}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold text-slate-900">
                        {activePerson.fullName}
                      </h2>
                      <span className="text-base font-medium text-slate-600">
                        ({activePerson.hindiName})
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {activePerson.universalPageState}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-slate-800">
                      {activePerson.currentDesignation} · {activePerson.currentPublicOffice}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono font-semibold text-slate-900">
                        Party: {activePerson.currentPartyName} ({activePerson.currentPartyCode})
                      </span>
                      <span>·</span>
                      <span>Scope: {activePerson.stateOrNationalAssociation}</span>
                      <span>·</span>
                      <span>Education: {activePerson.educationDeclared}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs shrink-0 space-y-1">
                  <div className="font-mono text-[11px] text-slate-500">
                    PUBLIC RECORD IDENTIFIER
                  </div>
                  <div className="font-mono font-bold text-slate-900">{activePerson.id}</div>
                  <div className="text-slate-600">Route: {activePerson.slug}</div>
                  <div className="text-[11px] text-slate-500">
                    Verified as of: {activePerson.dataAsOf}
                  </div>
                </div>
              </div>

              {/* 13-Tab Bar (Part 5 Tabs A–M) */}
              <div className="mt-5 pt-3 border-t border-slate-200 flex items-center gap-1 overflow-x-auto pb-1">
                {PERSONALITY_TABS.map((tab) => {
                  const isActive = activePersonalityTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActivePersonalityTab(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'bg-slate-900 text-white font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75 mr-1">{tab.code}:</span>
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* TAB A: BIOGRAPHY */}
            {activePersonalityTab === 'A_BIOGRAPHY' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-base font-bold text-slate-900">
                    Tab A — Complete Public-Record Biography &amp; Political Significance
                  </h3>
                  <span className="text-xs font-mono text-slate-500">
                    Neutral Institutional Tone · Cited Public Sources Only
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs leading-relaxed text-slate-700">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                    <div className="font-bold text-slate-900">
                      1. Early Life, Birth &amp; Declared Education
                    </div>
                    <p>{activePerson.birthAndOriginSummary}</p>
                    <p>{activePerson.biographySections.earlyLifeAndEducation}</p>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                    <div className="font-bold text-slate-900">
                      2. Entry into Public &amp; Organisational Life
                    </div>
                    <p>{activePerson.biographySections.entryIntoPublicLife}</p>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                    <div className="font-bold text-slate-900">
                      3. Major Electoral &amp; Administrative Milestones
                    </div>
                    <p>{activePerson.biographySections.majorPoliticalMilestones}</p>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                    <div className="font-bold text-slate-900">
                      4. Historical &amp; Constitutional Significance
                    </div>
                    <p>{activePerson.biographySections.historicalSignificance}</p>
                  </div>
                </div>
              </section>
            )}

            {/* TAB B: CAREER TIMELINE */}
            {activePersonalityTab === 'B_TIMELINE' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab B — Chronological Career Timeline
                </h3>
                <div className="space-y-3">
                  {activePerson.careerTimeline.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-900 text-white font-mono font-bold rounded">
                            {item.year}
                          </span>
                          <span className="font-bold text-slate-900 text-sm">
                            {item.positionOrRole}
                          </span>
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 font-mono rounded">
                            {item.party}
                          </span>
                        </div>
                        <p className="text-slate-700">{item.eventDescription}</p>
                      </div>
                      <div className="text-right font-mono text-[11px] text-slate-500 shrink-0">
                        <div>Scope: {item.constituencyOrScope}</div>
                        <div>Source: {item.sourceRef}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB C: ELECTION HISTORY */}
            {activePersonalityTab === 'C_ELECTIONS' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Tab C — Complete Electoral Contest Ledger
                    </h3>
                    <p className="text-xs text-slate-500">
                      Click any mapped constituency to open its 14-Tab Constituency Encyclopedia
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3">Year &amp; Type</th>
                        <th className="py-2 px-3">Constituency</th>
                        <th className="py-2 px-3">Party</th>
                        <th className="py-2 px-3 text-right">Votes</th>
                        <th className="py-2 px-3 text-right">Vote Share</th>
                        <th className="py-2 px-3">Result</th>
                        <th className="py-2 px-3 text-right">Margin</th>
                        <th className="py-2 pl-3">Primary Opponent &amp; Source</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activePerson.electionsContested.map((el, idx) => {
                        const matchedDeepSeat = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
                          (c) =>
                            c.officialCode === el.constituencyCode ||
                            c.name.toLowerCase() === el.constituencyName.toLowerCase()
                        );
                        return (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-3 font-mono font-bold text-slate-900">
                              {el.year} · {el.electionType}
                            </td>
                            <td className="py-2.5 px-3">
                              {matchedDeepSeat ? (
                                <button
                                  type="button"
                                  onClick={() => onNavigateConstituency(matchedDeepSeat.id)}
                                  className="font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
                                >
                                  <span>{el.constituencyName}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </button>
                              ) : (
                                <span className="font-medium text-slate-900">
                                  {el.constituencyName}
                                </span>
                              )}
                              <div className="font-mono text-[10px] text-slate-500">
                                {el.constituencyCode}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono font-semibold">{el.party}</td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                              {el.votesSecured > 0
                                ? el.votesSecured.toLocaleString('en-IN')
                                : 'Unopposed / Historical'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                              {el.voteSharePct > 0 ? `${el.voteSharePct.toFixed(2)}%` : '—'}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                  el.result === 'WON'
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {el.result}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                              {el.marginVotes > 0 ? el.marginVotes.toLocaleString('en-IN') : '—'}
                            </td>
                            <td className="py-2.5 pl-3 text-slate-600">
                              <div>vs. {el.opponentName}</div>
                              <div className="text-[10px] font-mono text-slate-500">
                                {el.sourceCitation}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* TAB D: PARTY & ALLIANCE HISTORY */}
            {activePersonalityTab === 'D_ALLIANCES' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab D — Party Affiliation &amp; Cycle-Bounded Coalition History
                </h3>
                <div className="space-y-3">
                  {activePerson.partyAndAllianceHistory.map((pa, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">
                          {pa.partyOrAlliance}
                        </span>
                        <span className="font-mono text-slate-600">{pa.period}</span>
                      </div>
                      <div className="font-medium text-blue-800">Role: {pa.role}</div>
                      <p className="text-slate-700">{pa.documentedNotes}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB E: FORM 26 PUBLIC RECORD */}
            {activePersonalityTab === 'E_AFFIDAVIT' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    Tab E — Statutory Form 26 Candidate Affidavit Declarations
                  </h3>
                  <span className="font-mono text-xs text-slate-600">
                    Cycle: {activePerson.publicRecordAndAffidavit.affidavitCycle}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-slate-500">Declared Movable Assets</div>
                    <div className="mt-1 text-lg font-bold font-mono text-slate-900">
                      {activePerson.publicRecordAndAffidavit.movableAssetsInr}
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-slate-500">Declared Immovable Assets</div>
                    <div className="mt-1 text-lg font-bold font-mono text-slate-900">
                      {activePerson.publicRecordAndAffidavit.immovableAssetsInr}
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-slate-500">Declared Liabilities</div>
                    <div className="mt-1 text-lg font-bold font-mono text-slate-900">
                      {activePerson.publicRecordAndAffidavit.liabilitiesInr}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg">
                    <div className="font-bold text-amber-900">
                      Self-Declared Pending Criminal Cases (Form 26)
                    </div>
                    <div className="mt-1 text-xl font-mono font-bold text-amber-900">
                      {activePerson.publicRecordAndAffidavit.pendingCasesCount}
                    </div>
                    <p className="mt-1 text-[11px] text-amber-800">
                      Pending proceedings are strictly separated from judicial convictions per Spec
                      §3.2.
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="font-bold text-slate-900">Judicial Convictions Declared</div>
                    <div className="mt-1 text-xl font-mono font-bold text-slate-900">
                      {activePerson.publicRecordAndAffidavit.convictionsCount}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">
                      {activePerson.publicRecordAndAffidavit.legalDisclaimer}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* TAB F: PARLIAMENTARY / LEGISLATIVE PERFORMANCE */}
            {activePersonalityTab === 'F_PARLIAMENT' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab F — Parliamentary &amp; Legislative Performance Record
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-slate-500">House &amp; Term</div>
                    <div className="mt-1 font-bold text-slate-900">
                      {activePerson.parliamentaryPerformance.houseAndTerm}
                    </div>
                    <div className="mt-1 text-slate-600">
                      {activePerson.parliamentaryPerformance.attendanceNote}
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-slate-500">Debates Participated</div>
                    <div className="mt-1 font-bold text-slate-900">
                      {activePerson.parliamentaryPerformance.debatesParticipated}
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="text-slate-500">Questions Asked</div>
                    <div className="mt-1 font-bold text-slate-900">
                      {activePerson.parliamentaryPerformance.questionsAsked}
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
                  <div className="font-bold text-slate-900">
                    Key Constituency &amp; Policy Interventions
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700">
                    {activePerson.parliamentaryPerformance.keyConstituencyInterventions.map(
                      (intv, i) => (
                        <li key={i}>{intv}</li>
                      )
                    )}
                  </ul>
                  <div className="pt-2 text-[11px] font-mono text-slate-500">
                    Coverage Note: {activePerson.parliamentaryPerformance.coverageNote}
                  </div>
                </div>
              </section>
            )}

            {/* TAB G: SPEECHES & STATEMENTS */}
            {activePersonalityTab === 'G_SPEECHES' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab G — Major Public Speeches, Parliamentary Interventions &amp; Statements
                </h3>
                <div className="space-y-3">
                  {activePerson.speechesAndStatements.map((sp, i) => (
                    <div
                      key={i}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">{sp.title}</span>
                        <span className="font-mono text-slate-500">
                          {sp.date} · {sp.language}
                        </span>
                      </div>
                      <div className="text-slate-600 font-medium">Venue: {sp.venue}</div>
                      <p className="text-slate-800 leading-relaxed">{sp.summaryTranscript}</p>
                      <div className="font-mono text-[11px] text-slate-500">
                        Source Citation: {sp.sourceCitation}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB H: POLICY & GOVERNANCE */}
            {activePersonalityTab === 'H_POLICY' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab H — Policy &amp; Governance Record (Announcement vs. Audited Delivery)
                </h3>
                <div className="space-y-3">
                  {activePerson.policyAndGovernanceRecord.map((pg, i) => (
                    <div
                      key={i}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2"
                    >
                      <div className="font-bold text-slate-900 text-sm">
                        {pg.portfolioOrProgram}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3 bg-white border border-slate-200 rounded">
                          <div className="font-mono text-[10px] text-slate-500">
                            OFFICIAL ANNOUNCEMENT / MANDATE
                          </div>
                          <p className="mt-1 text-slate-700">{pg.officialAnnouncement}</p>
                        </div>
                        <div className="p-3 bg-white border border-slate-200 rounded">
                          <div className="font-mono text-[10px] text-emerald-700">
                            AUDITED OUTCOME / PARLIAMENTARY RECORD
                          </div>
                          <p className="mt-1 text-slate-900 font-medium">
                            {pg.auditedOutcomeOrExpenditure}
                          </p>
                        </div>
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Source: {pg.sourceRef}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB I: NEUTRAL DISPUTES REGISTER */}
            {activePersonalityTab === 'I_DISPUTES' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab I — Public Controversies, Legal Proceedings &amp; Official Responses (Neutral
                  Register)
                </h3>
                <div className="space-y-3">
                  {activePerson.publicDisputesNeutralRegister.map((disp, i) => (
                    <div
                      key={i}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{disp.matterSummary}</span>
                        <span className="font-mono text-slate-500">{disp.date}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-2.5 bg-white border border-slate-200 rounded">
                          <span className="text-slate-500 block font-mono text-[10px]">
                            OFFICIAL RESPONSE / STATEMENT:
                          </span>
                          <span className="text-slate-800 mt-0.5 block">
                            {disp.officialResponse}
                          </span>
                        </div>
                        <div className="p-2.5 bg-white border border-slate-200 rounded">
                          <span className="text-slate-500 block font-mono text-[10px]">
                            JUDICIAL / ECI ADMINISTRATIVE STATUS:
                          </span>
                          <span className="text-slate-900 font-medium mt-0.5 block">
                            {disp.courtOrAdministrativeStatus}
                          </span>
                        </div>
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Citation: {disp.sourceCitation}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB J: BOOKS & RESEARCH */}
            {activePersonalityTab === 'J_BOOKS' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab J — Authored Works, Parliamentary Volumes &amp; Scholarly References
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-xs text-slate-800">
                  {activePerson.booksAndResearch.map((book, i) => (
                    <li key={i} className="leading-relaxed">
                      {book}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* TAB K: MEDIA ARCHIVE & LIVE NEWS */}
            {activePersonalityTab === 'K_MEDIA' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Tab K — Linked Live Internet News Pipeline &amp; Archival Coverage (
                  {personLinkedNews.length})
                </h3>
                {personLinkedNews.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    No current news items directly tagged to {activePerson.fullName} in the active
                    window. Run the Internet News Pipeline Agent to scan for fresh coverage.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {personLinkedNews.map((news) => (
                      <div
                        key={news.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-mono text-[11px] text-slate-500">
                          <span>
                            {news.publisher} · {news.subsection}
                          </span>
                          <span>Published: {news.publishedAt.slice(0, 10)}</span>
                        </div>
                        <div className="font-bold text-slate-900 text-sm">{news.headline}</div>
                        <p className="text-slate-700">{news.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB L: ASSOCIATED PEOPLE & CONSTITUENCIES */}
            {activePersonalityTab === 'L_ASSOCIATED' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
                <h3 className="text-base font-bold text-slate-900">
                  Tab L — Connected Constituencies &amp; Political Personalities Graph
                </h3>
                <div>
                  <div className="text-xs font-bold text-slate-700 mb-2">
                    Associated Constituencies (Click to Open 14-Tab Constituency Page)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activePerson.associatedConstituencyCodes.map((code) => {
                      const seat = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
                        (c) => c.officialCode === code
                      );
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => seat && onNavigateConstituency(seat.id)}
                          className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <span>
                            {seat ? `${seat.name} (${seat.officialCode})` : code}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-700 mb-2">
                    Associated Political Personalities (Click to Switch Profile)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activePerson.associatedPeopleIds.map((pid) => {
                      const p = POLITICAL_PERSONALITIES_ARCHIVE.find((item) => item.id === pid);
                      if (!p) return null;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => onSelectPersonality(p.id)}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 rounded-lg text-xs font-semibold inline-flex items-center gap-2"
                        >
                          <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center">
                            {p.monogram}
                          </span>
                          <span>
                            {p.fullName} ({p.currentPartyCode})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* TAB M: SOURCES & VERIFICATION */}
            {activePersonalityTab === 'M_SOURCES' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-3 text-xs">
                <h3 className="text-base font-bold text-slate-900">
                  Tab M — Sources, Verification Status &amp; Editorial Audit
                </h3>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div>
                    <span className="font-semibold text-slate-900">Universal Page State:</span>{' '}
                    <span className="font-mono text-emerald-800">
                      {activePerson.universalPageState}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900">Primary Statutory Sources:</span>{' '}
                    Election Commission of India Statistical Reports, Returning Officer Form 20 &amp;
                    Form 21E, Candidate Form 26 Affidavits, Lok Sabha / Rajya Sabha / Vidhan Sabha
                    Official Biographical Sketches.
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900">Privacy &amp; Neutrality Rule:</span>{' '}
                    Private family life unrelated to public office is excluded unless declared in
                    official statutory filings.
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 2: DISTRICT ENCYCLOPEDIA (PART 2 TAB 4 — 23 STATUTORY FIELDS)
         ===================================================================== */}
      {subMode === 'DISTRICTS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 min-w-0 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              District Encyclopedia ({DISTRICT_ENCYCLOPEDIA_RECORDS.length})
            </div>
            <div className="space-y-1.5">
              {DISTRICT_ENCYCLOPEDIA_RECORDS.map((dist) => {
                const isSelected = dist.id === activeDistrict.id;
                return (
                  <button
                    key={dist.id}
                    type="button"
                    onClick={() => onSelectDistrict(dist.id)}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-700 font-semibold'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold">{dist.districtName}</div>
                    <div className={isSelected ? 'text-blue-100' : 'text-slate-500'}>
                      {dist.hindiName} · {dist.stateName}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="lg:col-span-9 min-w-0 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  {activeDistrict.slug} · Census Code: {activeDistrict.censusDistrictCode}
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                  {activeDistrict.districtName} ({activeDistrict.hindiName})
                </h2>
                <div className="text-xs text-slate-600 mt-1">
                  State: {activeDistrict.stateName} ({activeDistrict.stateCode}) · Headquarters:{' '}
                  {activeDistrict.headquarters}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                {activeDistrict.universalPageState}
              </span>
            </div>

            {/* Key Census & Demographic Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Census 2011 Population</div>
                <div className="mt-1 text-base font-bold font-mono text-slate-900">
                  {activeDistrict.population2011}
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Urban Share</div>
                <div className="mt-1 text-base font-bold font-mono text-slate-900">
                  {activeDistrict.urbanSharePct}%
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Literacy Rate</div>
                <div className="mt-1 text-base font-bold font-mono text-slate-900">
                  {activeDistrict.literacyRatePct}%
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500">Sex Ratio (per 1,000)</div>
                <div className="mt-1 text-base font-bold font-mono text-slate-900">
                  {activeDistrict.sexRatio}
                </div>
              </div>
            </div>

            {/* Detailed Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">
                  Historical Formation &amp; Administrative Evolution
                </div>
                <p className="text-slate-700">{activeDistrict.historicalFormation}</p>
                <p className="text-slate-600">{activeDistrict.administrativeChanges}</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">Geography, Rivers &amp; Agro-Ecology</div>
                <p className="text-slate-700">{activeDistrict.geographyAndRivers}</p>
                <div className="text-slate-600">
                  <span className="font-semibold">Languages:</span>{' '}
                  {activeDistrict.languagesSpoken.join(', ')}
                </div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">
                  Economy, Agriculture &amp; Industries
                </div>
                <p className="text-slate-700">{activeDistrict.economyAndEmployment}</p>
                <p className="text-slate-600">{activeDistrict.agricultureAndIndustry}</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <div className="font-bold text-slate-900">
                  Education, Health &amp; Local Governance
                </div>
                <p className="text-slate-700">{activeDistrict.educationAndHealth}</p>
                <p className="text-slate-600">{activeDistrict.localGovernanceBodies}</p>
              </div>
            </div>

            {/* Mapped Constituencies */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-lg space-y-2">
                <div className="font-bold text-slate-900">
                  Mapped Lok Sabha Constituencies (Click to Open Dossier)
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeDistrict.lokSabhaConstituenciesMapped.map((lsLabel) => {
                    const matchedSeat = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find((c) =>
                      lsLabel.toLowerCase().includes(c.name.toLowerCase())
                    );
                    return (
                      <button
                        key={lsLabel}
                        type="button"
                        onClick={() => matchedSeat && onNavigateConstituency(matchedSeat.id)}
                        className="px-3 py-1.5 bg-white border border-blue-300 rounded-md font-semibold text-blue-900 hover:bg-blue-100 inline-flex items-center gap-1"
                      >
                        <span>{lsLabel}</span>
                        {matchedSeat && <ArrowUpRight className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="font-bold text-slate-900">Mapped Assembly Constituencies (ACs)</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeDistrict.assemblyConstituenciesMapped.map((ac) => (
                    <span
                      key={ac}
                      className="px-2 py-1 bg-white border border-slate-200 rounded font-mono text-[11px] text-slate-800"
                    >
                      {ac}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 3: PARTIES, ALLIANCES & HISTORICAL EVENTS (PARTS 6 & 7)
         ===================================================================== */}
      {subMode === 'PARTIES_AND_HISTORY' && (
        <div className="space-y-6">
          {/* Parties & Cycle-Specific Alliances */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  PART 6 — POLITICAL PARTIES &amp; CYCLE-BOUNDED ALLIANCES ENCYCLOPEDIA
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  National &amp; State Parties + Historical Coalition Matrix
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PARTIES_AND_ALLIANCES_ENCYCLOPEDIA.map((party) => (
                  <button
                    key={party.id}
                    type="button"
                    onClick={() => setSelectedPartyId(party.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-colors ${
                      party.id === activeParty.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {party.code} ({party.lokSabhaSeats2024} LS)
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
              <div className="lg:col-span-5 space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900">
                    {activeParty.officialName} ({activeParty.hindiName})
                  </span>
                  <span className="px-2 py-0.5 bg-white border border-slate-300 rounded font-mono font-semibold">
                    {activeParty.code}
                  </span>
                </div>
                <div>
                  <span className="font-semibold">ECI Status:</span>{' '}
                  {activeParty.eciRecognitionStatus} · <span className="font-semibold">Symbol:</span>{' '}
                  {activeParty.electionSymbol}
                </div>
                <div>
                  <span className="font-semibold">Founded:</span> {activeParty.foundedYear} ·{' '}
                  <span className="font-semibold">Leadership:</span> {activeParty.currentLeadership}
                </div>
                <div>
                  <span className="font-semibold">2024 Lok Sabha Seats Won:</span>{' '}
                  <span className="font-mono font-bold">{activeParty.lokSabhaSeats2024} / 543</span>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {activeParty.formationAndSplitsHistory}
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="font-bold text-slate-900 text-xs">
                  Cycle-Specific Coalition &amp; Seat-Sharing History (Part 6.2 Rule: Alliances
                  Never Assumed Permanent Across Cycles)
                </div>
                <div className="space-y-2.5">
                  {activeParty.allianceHistoryByCycle.map((al, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-bold text-slate-900">{al.cycle}</span>
                        <span className="text-blue-800 font-semibold">{al.coalitionName}</span>
                      </div>
                      <div className="text-slate-700">{al.scopeAndStatus}</div>
                      <div className="text-[11px] text-slate-500">
                        Partners: {al.partnerParties.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Historical Events Encyclopedia (Part 7) */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  PART 7 — HISTORICAL EVENTS &amp; POLITICAL HISTORY ENCYCLOPEDIA
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Landmark Electoral &amp; Constitutional Events with Competing Scholarly
                  Interpretations
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HISTORICAL_EVENTS_ENCYCLOPEDIA.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedHistoryEventId(ev.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      ev.id === activeHistoryEvent.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {ev.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {activeHistoryEvent.title} ({activeHistoryEvent.hindiTitle})
                </h3>
                <div className="text-slate-500 font-mono mt-0.5">
                  Period: {activeHistoryEvent.dateAndPeriod} · Scope:{' '}
                  {activeHistoryEvent.locationScope}
                </div>
                <p className="mt-2 text-slate-700 leading-relaxed">
                  {activeHistoryEvent.executiveSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="font-bold text-slate-900">Chronological Milestones</div>
                  {activeHistoryEvent.chronologicalTimeline.map((m, i) => (
                    <div key={i} className="border-l-2 border-slate-400 pl-3 py-0.5">
                      <div className="font-mono font-bold text-slate-900">{m.date}</div>
                      <div className="text-slate-700">{m.milestone}</div>
                      <div className="text-[10px] font-mono text-slate-500">Source: {m.source}</div>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="font-bold text-slate-900">
                    Competing Historical Interpretations (Part 7 Requirement)
                  </div>
                  {activeHistoryEvent.competingHistoricalInterpretations.map((interp, i) => (
                    <div key={i} className="p-3 bg-white border border-slate-200 rounded space-y-1">
                      <div className="font-bold text-blue-900">{interp.schoolOrPerspective}</div>
                      <p className="text-slate-700">{interp.argumentSummary}</p>
                      <div className="text-[10px] font-mono text-slate-500">
                        Scholars / Sources: {interp.keyScholarsOrSources}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          MODE 4: RESEARCH ASSISTANT (PART 8.2) & CMS IMPORT + COVERAGE AUDITOR
         ===================================================================== */}
      {subMode === 'RESEARCH_AND_CMS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Columns: Database-First Institutional Research Assistant */}
          <section className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                PART 8.2 — DATABASE-FIRST INSTITUTIONAL RESEARCH ASSISTANT
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Ask EIOS Encyclopedia &amp; Statutory Evidence Graph
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Queries verified internal EIOS records first (Constituencies, Personalities,
                Districts, Live News Pipeline) and provides direct citations. Never fabricates data
                or endorses any candidate.
              </p>
            </div>

            <form onSubmit={handleAskResearchAssistant} className="space-y-3">
              <textarea
                rows={3}
                value={researchQuestion}
                onChange={(e) => setResearchQuestion(e.target.value)}
                placeholder="Ask about any constituency (e.g., Machhlishahr, Varanasi, Bijnor), politician (e.g., B.P. Saroj, Priya Saroj, Narendra Modi), or statutory record..."
                className="w-full p-3 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-slate-900"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Compare Machhlishahr 2019 vs 2024 Lok Sabha results and assembly segments',
                    'Summarize B.P. Saroj and Priya Saroj Form 26 and election history',
                    'What are the key local issues in Jaunpur and Varanasi districts?',
                  ].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setResearchQuestion(sample)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px]"
                    >
                      {sample.slice(0, 46)}...
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={isAskingAssistant}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg disabled:opacity-60 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAskingAssistant ? 'Synthesizing Evidence...' : 'Run Evidence Query'}</span>
                </button>
              </div>
            </form>

            {assistantResult && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                <div className="flex items-center justify-between font-mono text-[11px] text-emerald-800">
                  <span>STATUS: {assistantResult.guardrailStatus}</span>
                  <span>CITATIONS MATCHED: {assistantResult.internalCitations.length}</span>
                </div>
                <div className="whitespace-pre-line text-slate-800 leading-relaxed bg-white p-4 rounded-lg border border-slate-200">
                  {assistantResult.answer}
                </div>
                {assistantResult.internalCitations.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-slate-900">
                      Internal EIOS Encyclopedia Citations:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {assistantResult.internalCitations.map((cit) => (
                        <div
                          key={cit.recordId}
                          className="p-2.5 bg-white border border-slate-200 rounded-lg"
                        >
                          <div className="font-mono text-[10px] text-blue-700">
                            [{cit.entityType}] {cit.recordId}
                          </div>
                          <div className="font-semibold text-slate-900">{cit.title}</div>
                          <div className="text-[10px] text-slate-500 font-mono truncate">
                            {cit.sourceCitation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right 5 Columns: CMS Data Import Centre & Automated Page Coverage Auditor (Parts 11, 12, 14) */}
          <section className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <div className="text-xs font-mono text-slate-500">
                PARTS 11, 12 &amp; 14 — CMS IMPORT &amp; PAGE COVERAGE AUDITOR
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Multi-Format Dataset Import &amp; Verification Queue
              </h2>
            </div>

            <form onSubmit={handleRunCmsImport} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dataset Title</label>
                <input
                  type="text"
                  value={cmsDatasetTitle}
                  onChange={(e) => setCmsDatasetTitle(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Format</label>
                  <select
                    value={cmsFormat}
                    onChange={(e) => setCmsFormat(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-md"
                  >
                    <option>CSV / ECI Form 20 Table</option>
                    <option>JSON / GeoJSON Boundary</option>
                    <option>Scanned PDF / Gazette OCR</option>
                    <option>Form 26 Affidavit Batch</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jurisdiction Code
                  </label>
                  <input
                    type="text"
                    value={cmsJurisdictionCode}
                    onChange={(e) => setCmsJurisdictionCode(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Source Authority
                  </label>
                  <input
                    type="text"
                    value={cmsSourceAuthority}
                    onChange={(e) => setCmsSourceAuthority(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Row Count</label>
                  <input
                    type="number"
                    value={cmsRecordsCount}
                    onChange={(e) => setCmsRecordsCount(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md font-mono"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isImportingCms}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {isImportingCms
                    ? 'Validating & Hashing Dataset...'
                    : 'Stage Dataset in CMS Verification Queue'}
                </span>
              </button>
            </form>

            {cmsImportLog.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-200 text-xs">
                <div className="font-bold text-slate-900">Recent CMS Import Receipts:</div>
                {cmsImportLog.map((rec) => (
                  <div
                    key={rec.importId}
                    className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-bold text-emerald-900">{rec.importId}</span>
                      <span className="text-emerald-800">{rec.verificationStage}</span>
                    </div>
                    <div className="font-semibold text-slate-900">{rec.datasetTitle}</div>
                    <div className="font-mono text-[10px] text-slate-600 truncate">
                      SHA-256: {rec.sha256Hash}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Part 14 Automated Route & Page Completeness Summary */}
            <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-900 flex items-center justify-between">
                <span>Part 14 — National Page &amp; Route Integrity Audit</span>
                <span className="font-mono text-emerald-700">0 Dead Links</span>
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>36 States &amp; UTs Registered:</span>
                  <span className="font-mono font-semibold text-slate-900">36 / 36 (100%)</span>
                </div>
                <div className="flex justify-between">
                  <span>Deep 14-Tab Lok Sabha Encyclopedias:</span>
                  <span className="font-mono font-semibold text-slate-900">
                    Machhlishahr, Varanasi, Bijnor (100%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>13-Tab Political Personalities Archive:</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {POLITICAL_PERSONALITIES_ARCHIVE.length} Verified Profiles
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>District Encyclopedias (23 Statutory Fields):</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {DISTRICT_ENCYCLOPEDIA_RECORDS.length} Complete
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
