import React, { useState } from 'react';
import { ExternalLink, Search, RefreshCw } from 'lucide-react';
import {
  CoverageDimensionKey,
  SourceRegistryEntry,
  StateUtJurisdiction,
} from '../domain/eiosTypes';
import {
  getNationalConstituencyMasterDatabase,
  NationalConstituencyRecord,
} from '../domain/nationalConstituencyRegistry';
import { AtlasCoverage } from './AtlasCoverage';

interface AtlasCoverageSourcesViewProps {
  jurisdictions: StateUtJurisdiction[];
  sources: SourceRegistryEntry[];
  onTriggerPulse: () => void;
  isPulsing: boolean;
  constituencies?: NationalConstituencyRecord[];
  onOpenConstituencyDossier?: (constituencyId: string) => void;
}

const COVERAGE_LABELS: Record<CoverageDimensionKey, string> = {
  constituency_boundary: '1. Constituency Identity & Boundary',
  historical_results: '2. Historical Election Results',
  candidate_affidavits: '3. Candidate List & Form 26 Affidavits',
  electors_turnout: '4. Electors & Turnout Denominators',
  polling_station_lists: '5. Official Polling-Station Lists',
  form20_booth_results: '6. Form 20 Detailed Booth Results',
  roll_revision_history: '7. Electoral Roll Revision (SSR/SIR)',
  news_discourse_archive: '8. Multilingual News & Discourse Archive',
  books_research: '9. Books, Pocket Books & Manuals',
  issue_governance_evidence: '10. Issue & CAG Governance Indicators',
  surveys_methodology: '11. Polls & Methodology Audit',
  booth_crosswalk: '12. Longitudinal Booth Crosswalk',
  verification_audit: '13. Two-Person Verification Audit',
  published_dossier: '14. Published Constituency Dossiers',
};

export const AtlasCoverageSourcesView: React.FC<AtlasCoverageSourcesViewProps> = ({
  jurisdictions,
  sources,
  onTriggerPulse,
  isPulsing,
  constituencies,
  onOpenConstituencyDossier,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<
    'ALL' | 'STATE' | 'UT_WITH_LEGISLATURE' | 'UT_WITHOUT_LEGISLATURE'
  >('ALL');
  const [selectedJurCode, setSelectedJurCode] = useState<string>('S24');
  const [selectedConstituencyId, setSelectedConstituencyId] = useState<string>('LS-S24-004');
  const [sourceAuthFilter, setSourceAuthFilter] = useState<string>('ALL');

  const resolvedConstituencies = React.useMemo(
    () => constituencies || getNationalConstituencyMasterDatabase(),
    [constituencies]
  );

  const filteredJurisdictions = jurisdictions.filter((j) => {
    const matchesType = typeFilter === 'ALL' || j.type === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      j.name.toLowerCase().includes(q) ||
      j.officialCode.toLowerCase().includes(q) ||
      j.aliases.some((a) => a.toLowerCase().includes(q));
    return matchesType && matchesSearch;
  });

  const activeJur =
    jurisdictions.find((j) => j.officialCode === selectedJurCode) || jurisdictions[0];

  const filteredSources =
    sourceAuthFilter === 'ALL'
      ? sources
      : sources.filter((s) => s.authorityType === sourceAuthFilter);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-slate-500">
              INDIA ELECTORAL ATLAS, COVERAGE MATRIX & SOURCE REGISTRY · SPEC §2, §3 & §11
            </div>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              AtlasCoverage — Interactive D3.js Map, All 36 States &amp; UTs + Source Directory
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-4xl">
              Every State (28) and Union Territory (8) is registered with its interactive D3.js
              state-to-constituency SVG map, official ECI code, Chief Electoral Officer (CEO)
              portal, State Election Commission (SEC) portal, and 14-cell Coverage Matrix.
            </p>
          </div>
          <button
            type="button"
            onClick={onTriggerPulse}
            disabled={isPulsing}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isPulsing ? 'animate-spin' : ''}`} />
            <span>{isPulsing ? 'Checking Portals...' : 'Verify CEO/SEC Connector Health'}</span>
          </button>
        </div>
      </section>

      {/* Interactive D3.js SVG Map of India (AtlasCoverage Module) */}
      <AtlasCoverage
        constituencies={resolvedConstituencies}
        selectedStateCode={selectedJurCode}
        selectedConstituencyId={selectedConstituencyId}
        onSelectState={(code) => setSelectedJurCode(code)}
        onSelectConstituency={(id) => setSelectedConstituencyId(id)}
        onOpenFullConstituencyDossier={(id) => {
          setSelectedConstituencyId(id);
          onOpenConstituencyDossier?.(id);
        }}
        initialDrillLevel="NATIONAL_INDIA"
      />

      {/* 14-Column Coverage Inspector for Selected State/UT */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              01. 14-Cell Coverage Matrix Inspector — {activeJur.name} ({activeJur.officialCode})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Strict Verified Completion Score: {activeJur.coverageScore}% · Delimitation Baseline:{' '}
              {activeJur.delimitationOrder}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-600">
            Lok Sabha: {activeJur.lokSabhaSeats} PCs · Assembly: {activeJur.assemblySeats} ACs ·
            Districts: {activeJur.districtsCount}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {(Object.keys(COVERAGE_LABELS) as CoverageDimensionKey[]).map((key) => {
            const cell = activeJur.coverageCells[key];
            return (
              <div key={key} className="p-3 bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="font-semibold text-slate-900">{COVERAGE_LABELS[key]}</div>
                  <div
                    className={`mt-1 font-mono font-semibold ${
                      cell.status === 'VERIFIED'
                        ? 'text-emerald-700'
                        : cell.status === 'PARTIAL'
                        ? 'text-amber-700'
                        : cell.status === 'SEARCH_EXHAUSTED_NOT_FOUND'
                        ? 'text-red-700'
                        : 'text-slate-500'
                    }`}
                  >
                    Status: {cell.status}
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200 text-slate-500 space-y-0.5">
                  <div className="font-mono truncate">
                    Ref: {cell.sourceRef || 'Unsearched (0 pts)'}
                  </div>
                  <div className="truncate">Next: {cell.nextAction}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete 36 States & UTs Directory Table */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              02. National Jurisdiction Registry ({filteredJurisdictions.length} of 36 States & UTs)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any State or UT row to inspect its 14-dimension coverage matrix above
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Filter States and UTs"
                placeholder="Search State, UT, or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md">
              {(
                [
                  { id: 'ALL', label: 'All (36)' },
                  { id: 'STATE', label: 'States (28)' },
                  { id: 'UT_WITH_LEGISLATURE', label: 'UT + Assembly (3)' },
                  { id: 'UT_WITHOUT_LEGISLATURE', label: 'UT No Assembly (5)' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeFilter(t.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    typeFilter === t.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto max-h-[540px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-white border-b border-slate-200 text-slate-500 font-medium">
              <tr>
                <th className="py-2.5 pr-3">ECI Code & Name</th>
                <th className="py-2.5 px-3">Constitutional Type</th>
                <th className="py-2.5 px-3 text-right">LS PCs</th>
                <th className="py-2.5 px-3 text-right">Assembly ACs</th>
                <th className="py-2.5 px-3 text-right">Districts</th>
                <th className="py-2.5 px-3">CEO Portal & Status</th>
                <th className="py-2.5 px-3">SEC Portal (Local Bodies)</th>
                <th className="py-2.5 pl-3 text-right">Coverage Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {filteredJurisdictions.map((jur) => (
                <tr
                  key={jur.uuid}
                  onClick={() => setSelectedJurCode(jur.officialCode)}
                  className={`cursor-pointer transition-colors ${
                    jur.officialCode === activeJur.officialCode
                      ? 'bg-slate-100'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-slate-900">
                      <span className="font-mono">{jur.officialCode}</span> · {jur.name}
                    </div>
                    <div className="text-slate-500 truncate max-w-56">{jur.delimitationOrder}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600">{jur.type}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-medium">
                    {jur.lokSabhaSeats}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {jur.assemblySeats}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    {jur.districtsCount}
                  </td>
                  <td className="py-3 px-3">
                    <a
                      href={jur.ceoWebsite}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-mono text-slate-900 underline hover:text-slate-600"
                    >
                      <span>{jur.ceoWebsite.replace('https://', '').replace(/\/$/, '')}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <div className="font-mono text-slate-500 mt-0.5">{jur.ceoStatus}</div>
                  </td>
                  <td className="py-3 px-3">
                    <a
                      href={jur.secWebsite}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-mono text-slate-900 underline hover:text-slate-600"
                    >
                      <span>{jur.secWebsite.replace('https://', '').replace(/\/$/, '')}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <div className="font-mono text-slate-500 mt-0.5">{jur.secStatus}</div>
                  </td>
                  <td className="py-3 pl-3 text-right font-mono tabular-nums">
                    <span className="font-semibold text-slate-900">{jur.coverageScore}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Researched Official Starting Sources Directory (Spec §3 & §17) */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              03. Researched Official Starting Sources & Connector Health Registry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Acceptance Test #19: No source is claimed as monitored unless its connector status is
              explicitly verified and logged
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-md">
            {(['ALL', 'ECI', 'GOVERNMENT_LAW', 'JUDICIARY_AUDIT'] as const).map((auth) => (
              <button
                key={auth}
                type="button"
                onClick={() => setSourceAuthFilter(auth)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  sourceAuthFilter === auth
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {auth === 'ALL' ? 'All Sources' : auth}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 pr-3">Source ID & Name</th>
                <th className="py-2.5 px-3">Evidence Tier & Parser</th>
                <th className="py-2.5 px-3">Schedule & Governance Terms</th>
                <th className="py-2.5 px-3">Connector Status</th>
                <th className="py-2.5 px-3 text-right">Catalogued Docs</th>
                <th className="py-2.5 pl-3 text-right">Official Endpoint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {filteredSources.map((src) => (
                <tr key={src.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-3">
                    <div className="font-semibold text-slate-900">{src.name}</div>
                    <div className="font-mono text-slate-500">
                      {src.id} · Scope: {src.scope}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono">
                    <div className="text-slate-900 font-medium">{src.reliabilityTier}</div>
                    <div className="text-slate-500">Parser: {src.parserId}</div>
                  </td>
                  <td className="py-3.5 px-3 max-w-xs">
                    <div className="text-slate-800">{src.expectedFrequency}</div>
                    <div className="text-slate-500 mt-0.5">{src.robotsAndTermsSummary}</div>
                  </td>
                  <td className="py-3.5 px-3 font-mono">
                    <div
                      className={`font-semibold ${
                        src.connectorStatus === 'LIVE_VERIFIED'
                          ? 'text-emerald-700'
                          : src.connectorStatus === 'CREDENTIAL_OR_CAPTCHA_GATED'
                          ? 'text-amber-700'
                          : 'text-slate-900'
                      }`}
                    >
                      {src.connectorStatus}
                    </div>
                    <div className="text-slate-500 tabular-nums">
                      Checked: {src.lastSuccessTimestamp.slice(0, 16).replace('T', ' ')}Z
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold">
                    {src.documentsCatalogued.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-slate-900 underline hover:text-slate-600 whitespace-nowrap"
                    >
                      <span>Open URL</span>
                      <ExternalLink className="w-3 h-3" />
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
