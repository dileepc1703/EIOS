import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  Filter,
  Globe,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { StateUtJurisdiction } from '../domain/eiosTypes';
import {
  NationalConstituencyRecord,
} from '../domain/nationalConstituencyRegistry';
import { computeNationwideCoverageAudit } from '../domain/eiosEngine';
import { AtlasCoverage } from './AtlasCoverage';
import { LokSabhaHemicycleD3 } from './LokSabhaHemicycleD3';
import {
  EiosCitationStrip,
  EiosPageHeader,
  EiosSectionHeader,
  EiosStateNotice,
  EiosValidationIndicators,
} from '../design-system/EiosPrimitives';

interface IndiaAndStatesDiscoveryViewProps {
  mode: 'india' | 'states';
  jurisdictions: StateUtJurisdiction[];
  constituencies: NationalConstituencyRecord[];
  selectedStateCode: string;
  onSelectStateCode: (stateCode: string) => void;
  onOpenConstituencyFromRegistry: (seat: NationalConstituencyRecord) => void;
  onEnrichSingleConstituency: (
    constituencyId: string,
    targetModule?: 'history' | 'politician' | 'intelligence' | 'ALL'
  ) => void;
  asOfTimestamp: string;
  onOpenParliamentArticle?: () => void;
}

export const IndiaAndStatesDiscoveryView: React.FC<IndiaAndStatesDiscoveryViewProps> = ({
  mode,
  jurisdictions,
  constituencies,
  selectedStateCode,
  onSelectStateCode,
  onOpenConstituencyFromRegistry,
  onEnrichSingleConstituency,
  asOfTimestamp,
  onOpenParliamentArticle,
}) => {
  const [selectedAtlasSeatId, setSelectedAtlasSeatId] = useState<string>('LS-S24-074');
  const [directorySearch, setDirectorySearch] = useState('');
  const [directoryTypeFilter, setDirectoryTypeFilter] = useState<'ALL' | 'STATE' | 'UT'>('ALL');

  // State Detail filters
  const [seatHouseFilter, setSeatHouseFilter] = useState<'LOK_SABHA' | 'STATE_ASSEMBLY'>(
    'LOK_SABHA'
  );
  const [seatSearch, setSeatSearch] = useState('');
  const [seatPage, setSeatPage] = useState(1);
  const SEATS_PER_PAGE = 25;

  const nationalAudit = useMemo(
    () => computeNationwideCoverageAudit(constituencies),
    [constituencies]
  );

  const activeJurisdiction = useMemo(
    () =>
      selectedStateCode !== 'ALL'
        ? jurisdictions.find((j) => j.officialCode === selectedStateCode) || null
        : null,
    [jurisdictions, selectedStateCode]
  );

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return jurisdictions.filter((j) => {
      if (directoryTypeFilter === 'STATE' && j.type !== 'STATE') return false;
      if (directoryTypeFilter === 'UT' && j.type === 'STATE') return false;
      if (!q) return true;
      return (
        j.name.toLowerCase().includes(q) ||
        j.officialCode.toLowerCase().includes(q) ||
        j.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [jurisdictions, directorySearch, directoryTypeFilter]);

  const stateSeats = useMemo(() => {
    if (!activeJurisdiction) return [];
    const q = seatSearch.trim().toLowerCase();
    return constituencies
      .filter(
        (c) =>
          c.stateCode === activeJurisdiction.officialCode &&
          c.constituencyType === seatHouseFilter &&
          (!q ||
            c.name.toLowerCase().includes(q) ||
            c.districtName.toLowerCase().includes(q) ||
            c.currentRepresentativeName.toLowerCase().includes(q) ||
            String(c.constituencyNumber).includes(q))
      )
      .sort((a, b) => a.constituencyNumber - b.constituencyNumber);
  }, [activeJurisdiction, constituencies, seatHouseFilter, seatSearch]);

  const totalSeatPages = Math.max(1, Math.ceil(stateSeats.length / SEATS_PER_PAGE));
  const paginatedStateSeats = stateSeats.slice(
    (seatPage - 1) * SEATS_PER_PAGE,
    seatPage * SEATS_PER_PAGE
  );

  const stateValidationStats = useMemo(() => {
    if (!activeJurisdiction) return null;
    const allInState = constituencies.filter(
      (c) => c.stateCode === activeJurisdiction.officialCode
    );
    const lsSeats = allInState.filter((c) => c.constituencyType === 'LOK_SABHA');
    const acSeats = allInState.filter((c) => c.constituencyType === 'STATE_ASSEMBLY');
    const verified = allInState.filter((c) => c.completenessStatus === 'FULLY VERIFIED').length;
    return {
      total: allInState.length,
      lsCount: lsSeats.length,
      acCount: acSeats.length,
      verifiedCount: verified,
    };
  }, [activeJurisdiction, constituencies]);

  // MODE 1: National India Overview + Interactive D3.js Atlas
  if (mode === 'india') {
    const statesList = jurisdictions.filter((j) => j.type === 'STATE');
    const utsList = jurisdictions.filter((j) => j.type !== 'STATE');

    return (
      <div className="space-y-8">
        <EiosPageHeader
          kicker="National Electoral Profile · Republic of India"
          title="India — National Electoral Geography & Interactive Atlas"
          subtitle="Explore India's complete parliamentary and state legislative footprint across 28 States and 8 Union Territories. Click any jurisdiction on the interactive D3.js SVG atlas to drill down into Lok Sabha and Assembly constituencies."
          metadataLine={`543 Elected Lok Sabha Seats · 4,123 State & UT Assembly Seats · 36 Jurisdictions · Delimitation Order 2008 & J&K 2022`}
        />

        {/* Key National Electoral Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'States & Union Territories',
              value: '28 + 8',
              note: '31 with Legislative Assemblies',
            },
            {
              label: 'Lok Sabha Seats',
              value: String(nationalAudit.totalLokSabhaConstituencies),
              note: '18th Lok Sabha (2024 baseline)',
            },
            {
              label: 'Assembly Seats',
              value: nationalAudit.totalAssemblyConstituencies.toLocaleString('en-IN'),
              note: 'All 28 States + Delhi, J&K, Puducherry',
            },
            {
              label: '3-Module Verified',
              value: `${nationalAudit.byCompletenessStatus.FULLY_VERIFIED}`,
              note: `${(
                (nationalAudit.byCompletenessStatus.FULLY_VERIFIED /
                  nationalAudit.totalConstituenciesCount) *
                100
              ).toFixed(1)}% deep verified · rest in audit queue`,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
            >
              <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
                {stat.label}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.note}</div>
            </div>
          ))}
        </div>

        {/* Verified 18th Lok Sabha Statutory Hemicycle (D3.js) */}
        <LokSabhaHemicycleD3 onOpenParliamentArticle={onOpenParliamentArticle} />

        {/* Embedded Interactive D3.js 4-Level Electoral Atlas */}
        <AtlasCoverage
          constituencies={constituencies}
          selectedStateCode={selectedStateCode === 'ALL' ? 'S24' : selectedStateCode}
          selectedConstituencyId={selectedAtlasSeatId}
          onSelectState={(code) => onSelectStateCode(code)}
          onSelectConstituency={(seatId) => setSelectedAtlasSeatId(seatId)}
          onOpenFullConstituencyDossier={(seatId) => {
            const seat = constituencies.find((c) => c.id === seatId);
            if (seat) onOpenConstituencyFromRegistry(seat);
          }}
        />

        {/* Quick State-by-State Parliamentary Distribution */}
        <section className="space-y-4">
          <EiosSectionHeader
            title="Parliamentary & Assembly Seat Allocation by State and UT"
            description="Click any State or Union Territory to open its dedicated jurisdiction profile and full constituency directory."
          />
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-3 px-4">State / Union Territory</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Lok Sabha</th>
                    <th className="py-3 px-4 text-right">Assembly</th>
                    <th className="py-3 px-4 text-right">Districts</th>
                    <th className="py-3 px-4 text-right">Coverage</th>
                    <th className="py-3 px-4 text-right">Explore</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {[...statesList, ...utsList].map((j) => (
                    <tr
                      key={j.officialCode}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {j.name}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">{j.officialCode}</td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                        {j.type === 'STATE'
                          ? 'State'
                          : j.type === 'UT_WITH_LEGISLATURE'
                          ? 'UT (Legislature)'
                          : 'Union Territory'}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-900 dark:text-slate-100">
                        {j.lokSabhaSeats}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-900 dark:text-slate-100">
                        {j.assemblySeats}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {j.districtsCount}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {j.coverageScore}%
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectStateCode(j.officialCode)}
                          className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <EiosCitationStrip
          sourceLabel="Election Commission of India (ECI) · Delimitation Orders (2008 / 2022)"
          sourceUrl="https://www.eci.gov.in/"
          asOfDate={asOfTimestamp.slice(0, 10)}
        />
      </div>
    );
  }

  // MODE 2A: Specific State / UT Deep Discovery View
  if (activeJurisdiction && stateValidationStats) {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onSelectStateCode('ALL');
              setSeatSearch('');
              setSeatPage(1);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All 36 States &amp; Union Territories</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="state-quick-switch" className="text-slate-500 dark:text-slate-400">
              Switch State/UT:
            </label>
            <select
              id="state-quick-switch"
              value={activeJurisdiction.officialCode}
              onChange={(e) => {
                onSelectStateCode(e.target.value);
                setSeatPage(1);
                setSeatSearch('');
                if (
                  jurisdictions.find((j) => j.officialCode === e.target.value)?.assemblySeats === 0
                ) {
                  setSeatHouseFilter('LOK_SABHA');
                }
              }}
              className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-xs text-slate-900 dark:text-slate-100"
            >
              {jurisdictions.map((j) => (
                <option key={j.officialCode} value={j.officialCode}>
                  {j.name} ({j.officialCode})
                </option>
              ))}
            </select>
          </div>
        </div>

        <EiosPageHeader
          kicker={`${
            activeJurisdiction.type === 'STATE' ? 'State' : 'Union Territory'
          } Profile · ECI Code ${activeJurisdiction.officialCode}`}
          title={activeJurisdiction.name}
          subtitle={`Complete parliamentary and assembly constituency directory, statutory delimitation baseline, and official Election Commission portals for ${activeJurisdiction.name}.`}
          metadataLine={`${activeJurisdiction.lokSabhaSeats} Lok Sabha Seats · ${activeJurisdiction.assemblySeats} Assembly Seats · ${activeJurisdiction.districtsCount} Districts · ${activeJurisdiction.delimitationOrder}`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeJurisdiction.ceoWebsite}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <span>CEO Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={activeJurisdiction.secWebsite}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <span>SEC Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          }
        />

        {/* Jurisdiction KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">Lok Sabha Seats</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {stateValidationStats.lsCount}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">Assembly Seats</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {stateValidationStats.acCount}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">Districts</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {activeJurisdiction.districtsCount}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">
              Deep Verified Seats
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {stateValidationStats.verifiedCount} / {stateValidationStats.total}
            </div>
          </div>
        </div>

        {/* Constituency Directory Table */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 self-start">
              <button
                type="button"
                onClick={() => {
                  setSeatHouseFilter('LOK_SABHA');
                  setSeatPage(1);
                }}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  seatHouseFilter === 'LOK_SABHA'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Lok Sabha ({stateValidationStats.lsCount})
              </button>
              {stateValidationStats.acCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSeatHouseFilter('STATE_ASSEMBLY');
                    setSeatPage(1);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                    seatHouseFilter === 'STATE_ASSEMBLY'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  State Assembly ({stateValidationStats.acCount})
                </button>
              )}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={seatSearch}
                onChange={(e) => {
                  setSeatSearch(e.target.value);
                  setSeatPage(1);
                }}
                placeholder={`Filter ${activeJurisdiction.name} constituencies...`}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="py-3 px-4">No.</th>
                    <th className="py-3 px-4">Constituency</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Current Representative</th>
                    <th className="py-3 px-4">Validation (H · P · I)</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {paginatedStateSeats.map((seat) => {
                    const isPendingRep = seat.currentRepresentativeName.startsWith('Pending');
                    return (
                      <tr
                        key={seat.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                          {seat.constituencyType === 'LOK_SABHA' ? 'PC' : 'AC'}-
                          {String(seat.constituencyNumber).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                          <button
                            type="button"
                            onClick={() => onOpenConstituencyFromRegistry(seat)}
                            className="hover:text-blue-700 dark:hover:text-blue-400 text-left"
                          >
                            {seat.name}
                          </button>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                          {seat.districtName}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-500">
                          {seat.reservationStatus}
                        </td>
                        <td className="py-2.5 px-4">
                          {isPendingRep ? (
                            <span className="text-amber-700 dark:text-amber-400 italic">
                              {seat.currentRepresentativeName}
                            </span>
                          ) : (
                            <span className="text-slate-800 dark:text-slate-200">
                              {seat.currentRepresentativeName}{' '}
                              <span className="font-mono text-slate-500">
                                ({seat.currentRepresentativeParty})
                              </span>
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4">
                          <EiosValidationIndicators validation={seat['validation-status']} />
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-2">
                          {seat.completenessStatus !== 'FULLY VERIFIED' && (
                            <button
                              type="button"
                              onClick={() => onEnrichSingleConstituency(seat.id, 'ALL')}
                              className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                            >
                              Verify
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenConstituencyFromRegistry(seat)}
                            className="inline-flex items-center gap-0.5 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                          >
                            <span>Dossier</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalSeatPages > 1 && (
              <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="font-mono">
                  Showing {(seatPage - 1) * SEATS_PER_PAGE + 1}–
                  {Math.min(seatPage * SEATS_PER_PAGE, stateSeats.length)} of {stateSeats.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={seatPage <= 1}
                    onClick={() => setSeatPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 border border-slate-300 dark:border-slate-700 rounded disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="font-mono">
                    {seatPage} / {totalSeatPages}
                  </span>
                  <button
                    type="button"
                    disabled={seatPage >= totalSeatPages}
                    onClick={() => setSeatPage((p) => Math.min(totalSeatPages, p + 1))}
                    className="px-2.5 py-1 border border-slate-300 dark:border-slate-700 rounded disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <EiosStateNotice
          tone="neutral"
          title="Verification Standard"
          body="Constituencies marked 'Pending ECI Form 21E Verification' have their official delimitation number, name, and reservation status indexed from ECI schedules while awaiting individual candidate/return verification."
        />

        <EiosCitationStrip
          sourceLabel={`Chief Electoral Officer, ${activeJurisdiction.name} & ECI Statistical Registry`}
          sourceUrl={activeJurisdiction.ceoWebsite}
          asOfDate={asOfTimestamp.slice(0, 10)}
        />
      </div>
    );
  }

  // MODE 2B: All 36 States & Union Territories Directory
  return (
    <div className="space-y-8">
      <EiosPageHeader
        kicker="Jurisdiction Directory · 28 States & 8 Union Territories"
        title="States & Union Territories of India"
        subtitle="Select any State or Union Territory to inspect its Lok Sabha and Assembly constituency lists, official CEO/SEC portals, delimitation baseline, and module verification progress."
        metadataLine="36 Jurisdictions · 543 Lok Sabha Seats · 4,123 Assembly Seats"
      />

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={directorySearch}
            onChange={(e) => setDirectorySearch(e.target.value)}
            placeholder="Filter by state name, code (e.g. S24, S13), or alias..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs self-start">
          {(
            [
              { id: 'ALL', label: 'All 36' },
              { id: 'STATE', label: '28 States' },
              { id: 'UT', label: '8 Union Territories' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setDirectoryTypeFilter(f.id)}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                directoryTypeFilter === f.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* State Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDirectory.map((j) => (
          <div
            key={j.officialCode}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-blue-400 dark:hover:border-blue-700 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>{j.officialCode}</span>
                <span>
                  {j.type === 'STATE'
                    ? 'State'
                    : j.type === 'UT_WITH_LEGISLATURE'
                    ? 'UT (Legislature)'
                    : 'Union Territory'}
                </span>
              </div>
              <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
                {j.name}
              </h2>
              <div className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {j.lokSabhaSeats} Lok Sabha · {j.assemblySeats} Assembly · {j.districtsCount}{' '}
                Districts
              </div>
              <div className="pt-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1">
                  <span>Source Coverage</span>
                  <span>{j.coverageScore}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-700 dark:bg-blue-500 rounded-full"
                    style={{ width: `${Math.min(100, j.coverageScore)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <a
                href={j.ceoWebsite}
                target="_blank"
                rel="noreferrer"
                className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1"
              >
                <span>CEO Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => onSelectStateCode(j.officialCode)}
                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                <span>Explore Constituencies</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <EiosCitationStrip
        sourceLabel="Election Commission of India (ECI) & 36 Chief Electoral Officers"
        sourceUrl="https://www.eci.gov.in/"
        asOfDate={asOfTimestamp.slice(0, 10)}
      />
    </div>
  );
};
