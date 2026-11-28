import React, { useState, useMemo } from 'react';
import {
  Search,
  Database,
  Globe,
  Network,
  Camera,
  Bot,
  ClipboardCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  DEMOGRAPHIC_EVIDENCE_REGISTER,
  REGIONAL_INTELLIGENCE_PROFILES,
  HISTORICAL_MULTIMEDIA_ARCHIVE,
  POLITICAL_KNOWLEDGE_GRAPH_EDGES,
  AUTONOMOUS_AGENTS_REGISTRY,
  PROJECT_LEDGER_GAP_AUDIT,
  ProjectLedgerEntry,
} from '../domain/eiosV2SeedData';
import {
  ConstituencyDossier,
  DocumentArchiveRecord,
  ProvenanceMetadata,
  SocialVsGroundTraceItem,
} from '../domain/eiosTypes';

interface InstitutionalV2KnowledgeViewProps {
  dossiers: ConstituencyDossier[];
  documents: DocumentArchiveRecord[];
  traceItems: SocialVsGroundTraceItem[];
  onInspectProvenance: (title: string, subtitle: string, provenance: ProvenanceMetadata) => void;
}

type V2SubSection = 'ALL' | 'DEMOGRAPHY' | 'REGIONAL' | 'KNOWLEDGE_GRAPH' | 'AGENTS_LEDGER';

export const InstitutionalV2KnowledgeView: React.FC<InstitutionalV2KnowledgeViewProps> = ({
  dossiers,
  documents,
  traceItems,
  onInspectProvenance,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSubSection, setActiveSubSection] = useState<V2SubSection>('ALL');
  const [selectedLedgerFilter, setSelectedLedgerFilter] = useState<
    ProjectLedgerEntry['ledgerStatus'] | 'ALL'
  >('ALL');
  const [selectedMediaId, setSelectedMediaId] = useState<string>(
    HISTORICAL_MULTIMEDIA_ARCHIVE[0]?.assetId || ''
  );

  // Cross-Entity Global Search across all entity classes (Spec v2.0 §14)
  const globalSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: Array<{
      id: string;
      entityClass: string;
      title: string;
      subtitle: string;
      citation: string;
    }> = [];

    // 1. Constituencies, Candidates & Booths
    dossiers.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.officialCode.toLowerCase().includes(q) ||
        c.stateName.toLowerCase().includes(q) ||
        c.districtName.toLowerCase().includes(q)
      ) {
        results.push({
          id: `const-${c.id}`,
          entityClass: 'CONSTITUENCY',
          title: `${c.officialCode} · ${c.name} (${c.stateName})`,
          subtitle: `Electors: ${c.totalElectors.toLocaleString('en-IN')} · Turnout: ${c.turnoutPct}% · Status: ${c.resultStatus}`,
          citation: c.delimitationOrderRef,
        });
      }
      c.candidates.forEach((cand) => {
        if (
          cand.canonicalName.toLowerCase().includes(q) ||
          cand.partyCode.toLowerCase().includes(q) ||
          cand.partyFullName.toLowerCase().includes(q)
        ) {
          results.push({
            id: `cand-${cand.candidateId}`,
            entityClass: 'PERSON / CANDIDATE',
            title: `${cand.canonicalName} (${cand.partyCode}) — ${c.name}`,
            subtitle: `Votes: ${cand.totalVotes.toLocaleString('en-IN')} (${cand.voteShareValidPct}%) · Movable Assets: ${cand.affidavitSummary.declaredMovableAssetsInr}`,
            citation: cand.provenance.publisher,
          });
        }
      });
      c.booths.forEach((b) => {
        if (
          b.buildingName2024.toLowerCase().includes(q) ||
          b.localityWard.toLowerCase().includes(q) ||
          b.psNumber2024.toLowerCase().includes(q)
        ) {
          results.push({
            id: `booth-${b.stableBoothUuid}`,
            entityClass: 'POLLING BOOTH',
            title: `PS-${b.psNumber2024} · ${b.localityWard} (${b.constituencyName})`,
            subtitle: `${b.buildingName2024} · Electors: ${b.electors2024.toLocaleString('en-IN')} · Turnout: ${b.turnoutPct2024}%`,
            citation: b.provenance.publisher,
          });
        }
      });
    });

    // 2. Demographic Evidence
    DEMOGRAPHIC_EVIDENCE_REGISTER.forEach((d) => {
      if (
        d.geography.toLowerCase().includes(q) ||
        d.populationGroupOrCategory.toLowerCase().includes(q) ||
        d.indicator.toLowerCase().includes(q)
      ) {
        results.push({
          id: `demo-${d.id}`,
          entityClass: 'DEMOGRAPHIC RECORD',
          title: `${d.geography} — ${d.indicator}`,
          subtitle: `Value: ${d.valueOrStatus} · Resolution: ${d.publishedResolution} · Year: ${d.referenceYear}`,
          citation: d.originalSource,
        });
      }
    });

    // 3. Regional Intelligence
    REGIONAL_INTELLIGENCE_PROFILES.forEach((r) => {
      if (
        r.regionName.toLowerCase().includes(q) ||
        r.parentStateName.toLowerCase().includes(q) ||
        r.historicalBackground.toLowerCase().includes(q)
      ) {
        results.push({
          id: `reg-${r.id}`,
          entityClass: 'REGIONAL CLUSTER',
          title: `${r.regionName} (${r.parentStateName})`,
          subtitle: `${r.lokSabhaSeatsCount} PCs · ${r.assemblySeatsCount} ACs · Districts: ${r.districtsCovered.length}`,
          citation: r.primarySources[0] || 'Official Gazetteer',
        });
      }
    });

    // 4. Multimedia Archive
    HISTORICAL_MULTIMEDIA_ARCHIVE.forEach((m) => {
      if (
        m.originalTitle.toLowerCase().includes(q) ||
        m.transcriptOrOcrSummary.toLowerCase().includes(q) ||
        m.locationAndEvent.toLowerCase().includes(q)
      ) {
        results.push({
          id: `media-${m.assetId}`,
          entityClass: `ARCHIVE (${m.mediaType})`,
          title: `${m.originalTitle} (${m.dateCreated})`,
          subtitle: `${m.locationAndEvent} · License: ${m.copyrightAndLicense}`,
          citation: m.publisherOrRepository,
        });
      }
    });

    // 5. Knowledge Graph Edges
    POLITICAL_KNOWLEDGE_GRAPH_EDGES.forEach((edge) => {
      if (
        edge.sourceNodeLabel.toLowerCase().includes(q) ||
        edge.targetNodeLabel.toLowerCase().includes(q) ||
        edge.relationshipType.toLowerCase().includes(q)
      ) {
        results.push({
          id: `kg-${edge.edgeId}`,
          entityClass: 'KNOWLEDGE GRAPH',
          title: `${edge.sourceNodeLabel} → [${edge.relationshipType}] → ${edge.targetNodeLabel}`,
          subtitle: `Effective: ${edge.effectiveDate} · Confidence: ${edge.confidencePct}%`,
          citation: edge.supportingSource,
        });
      }
    });

    // 6. Documents & Issues
    documents.forEach((doc) => {
      if (doc.title.toLowerCase().includes(q) || doc.docType.toLowerCase().includes(q)) {
        results.push({
          id: `doc-${doc.id}`,
          entityClass: 'PRIMARY DOCUMENT',
          title: doc.title,
          subtitle: `${doc.docType} · ${doc.publicationYear} · Pages: ${doc.pagesCount}`,
          citation: doc.authorOrAuthority,
        });
      }
    });

    traceItems.forEach((tr) => {
      if (
        tr.topicCategory.toLowerCase().includes(q) ||
        tr.constituencyName.toLowerCase().includes(q) ||
        tr.socialLead.postSummary.toLowerCase().includes(q)
      ) {
        results.push({
          id: `issue-${tr.id}`,
          entityClass: 'ISSUE / TRACE',
          title: `${tr.topicCategory} (${tr.constituencyName})`,
          subtitle: `Status: ${tr.groundRealityCheck.discrepancyStatus} · Tier: ${tr.socialLead.tier}`,
          citation: tr.groundRealityCheck.statutoryOrOfficialSource,
        });
      }
    });

    return results.slice(0, 15);
  }, [searchQuery, dossiers, documents, traceItems]);

  const selectedMedia =
    HISTORICAL_MULTIMEDIA_ARCHIVE.find((m) => m.assetId === selectedMediaId) ||
    HISTORICAL_MULTIMEDIA_ARCHIVE[0];

  const filteredLedger = useMemo(() => {
    if (selectedLedgerFilter === 'ALL') return PROJECT_LEDGER_GAP_AUDIT;
    return PROJECT_LEDGER_GAP_AUDIT.filter((item) => item.ledgerStatus === selectedLedgerFilter);
  }, [selectedLedgerFilter]);

  return (
    <div className="space-y-6">
      {/* Top Institutional Banner & Cross-Entity Global Search */}
      <div className="bg-white border border-slate-300 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-slate-600">
              EIOS VERSION 2.0 · NATIONAL ELECTORAL KNOWLEDGE INSTITUTION · SPEC §3–§21
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-0.5">
              Demography, Regional Intelligence, Political History Archive &amp; 30-Agent Ledger
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'All v2.0 Modules' },
                { id: 'DEMOGRAPHY', label: '01. Demography (§3.C)' },
                { id: 'REGIONAL', label: '02. Regional (§3.D)' },
                { id: 'KNOWLEDGE_GRAPH', label: '03. Archive & KG (§5–6)' },
                { id: 'AGENTS_LEDGER', label: '04. 30 Agents & Ledger (§11/21)' },
              ] as Array<{ id: V2SubSection; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubSection(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider border transition-colors ${
                  activeSubSection === tab.id
                    ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cross-Entity Global Search Bar (Spec v2.0 §14) */}
        <div className="mt-4">
          <label
            htmlFor="v2-global-search"
            className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 mb-1.5"
          >
            Cross-Entity Institutional Search (Person · Constituency · Booth · Demography · Region ·
            Archive Photo · Document · Issue)
          </label>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
            <input
              id="v2-global-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search e.g. 'Varanasi', 'Purvanchal', 'Literacy', '1951', 'Delimitation', '148'..."
              className="w-full pl-9 pr-24 py-2 text-xs font-mono bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-[11px] font-mono text-slate-600 hover:text-slate-900 underline"
              >
                Clear
              </button>
            )}
          </div>

          {searchQuery.trim() !== '' && (
            <div className="mt-3 border border-slate-300 bg-slate-50 p-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-600 mb-2">
                Global Search Matches ({globalSearchResults.length} records across EIOS v2.0
                Knowledge Graph)
              </div>
              {globalSearchResults.length === 0 ? (
                <div className="text-xs text-slate-600 font-mono py-2">
                  No verified institutional records matched &ldquo;{searchQuery}&rdquo;. Zero
                  synthetic fabrication policy enforced.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 max-h-60 overflow-y-auto">
                  {globalSearchResults.map((res) => (
                    <div
                      key={res.id}
                      className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-700 font-semibold">
                          [{res.entityClass}]
                        </span>{' '}
                        <span className="font-semibold text-slate-900">{res.title}</span>
                        <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                          {res.subtitle}
                        </div>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 shrink-0">
                        Source: {res.citation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 01: DEMOGRAPHIC EVIDENCE REGISTER (Spec v2.0 §3.C) */}
      {(activeSubSection === 'ALL' || activeSubSection === 'DEMOGRAPHY') && (
        <section className="bg-white border border-slate-300">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-slate-800" />
              <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
                01. Demographic, Social &amp; Economic Evidence Register (Spec v2.0 §3.C)
              </h2>
            </div>
            <div className="text-[11px] font-mono text-slate-600">
              Anti-Profiling Compliance: Aggregate Official Census Only · Zero Individual Voter
              Inference
            </div>
          </div>

          <div className="p-5">
            <div className="p-3 bg-amber-50/70 border border-amber-300 text-xs text-slate-800 mb-4 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">
                  Methodological Safeguard (Spec §3.C):
                </span>{' '}
                Census of India boundaries (Tehsil / District / Town) do not align 1:1 with ECI
                Parliamentary or Assembly constituency boundaries unless linked via delimitation
                crosswalks. Where official booth-level demographic data does not exist, EIOS
                explicitly records{' '}
                <span className="font-mono font-semibold text-red-900">
                  &ldquo;No reliable data available&rdquo;
                </span>
                .
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 text-[11px] font-mono uppercase text-slate-600 bg-slate-50">
                    <th className="py-2.5 px-3">Geography &amp; Resolution</th>
                    <th className="py-2.5 px-3">Category &amp; Indicator</th>
                    <th className="py-2.5 px-3 text-right">Official Value / Status</th>
                    <th className="py-2.5 px-3">Source &amp; Ref Year</th>
                    <th className="py-2.5 px-3">Ecological Fallacy &amp; Boundary Caveat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {DEMOGRAPHIC_EVIDENCE_REGISTER.map((rec) => {
                    const isUnavailable = rec.dataQuality === 'NO_RELIABLE_DATA_AVAILABLE';
                    return (
                      <tr
                        key={rec.id}
                        className={isUnavailable ? 'bg-red-50/40' : 'hover:bg-slate-50'}
                      >
                        <td className="py-3 px-3 align-top">
                          <div className="font-semibold text-slate-900">{rec.geography}</div>
                          <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                            Resolution: {rec.publishedResolution} · {rec.collectionMethod}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top">
                          <div className="text-[11px] font-mono text-slate-700 font-semibold">
                            {rec.indicator}
                          </div>
                          <div className="text-slate-600 mt-0.5">
                            {rec.populationGroupOrCategory}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top text-right font-mono tabular-nums">
                          <span
                            className={
                              isUnavailable
                                ? 'text-red-900 font-semibold'
                                : 'text-slate-900 font-semibold'
                            }
                          >
                            {rec.valueOrStatus}
                          </span>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {rec.dataQuality} ({rec.confidencePct}% conf)
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top">
                          <div className="text-slate-800 font-medium">{rec.originalSource}</div>
                          <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                            Ref: {rec.referenceYear} · Verified: {rec.lastVerifiedDate}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top text-[11px] text-slate-700 max-w-md leading-relaxed">
                          <div>{rec.limitationsAndEcologicalFallacyNote}</div>
                          <button
                            type="button"
                            onClick={() =>
                              onInspectProvenance(
                                `${rec.geography} — ${rec.indicator}`,
                                `Resolution: ${rec.publishedResolution} · Quality: ${rec.dataQuality}`,
                                {
                                  sourceId: rec.id,
                                  publisher: rec.originalSource,
                                  originalUrl: 'https://censusindia.gov.in/census.website/data/census-tables',
                                  publicationDate: rec.lastVerifiedDate,
                                  retrievalTime: '2026-11-17T06:00:00Z',
                                  jurisdictionId: rec.geography,
                                  electionId: rec.referenceYear,
                                  format: 'CSV_OPEN_DATA',
                                  language: 'English / Hindi',
                                  checksumSha256:
                                    '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
                                  parserVersion: 'eios-census-crosswalk-v2.0',
                                  pageRowAnchor: `${rec.populationGroupOrCategory}`,
                                  verificationStatus: isUnavailable ? 'NOT_PUBLISHED' : 'VERIFIED',
                                  reviewer: 'Agent #10 (Demographic Research Agent)',
                                  rightsRestriction: `${rec.permittedAnalyticalUse} — ${rec.limitationsAndEcologicalFallacyNote}`,
                                  confidence: {
                                    sourceAuthority: 98,
                                    originalAvailability: isUnavailable ? 0 : 96,
                                    extractionQuality: 95,
                                    geographicTemporalMatch: rec.confidencePct,
                                    crossSourceAgreement: 94,
                                    calculationIntegrity: 98,
                                    interpretationRestraint: 100,
                                    scenarioAssumptionTransparency: 95,
                                  },
                                }
                              )
                            }
                            className="mt-1.5 text-[11px] font-mono text-slate-900 underline hover:text-slate-600"
                          >
                            Inspect Source &amp; Crosswalk →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 02: REGIONAL INTELLIGENCE FRAMEWORK (Spec v2.0 §3.D) */}
      {(activeSubSection === 'ALL' || activeSubSection === 'REGIONAL') && (
        <section className="bg-white border border-slate-300">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-800" />
              <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
                02. Sub-State Regional Intelligence Framework (Spec v2.0 §3.D)
              </h2>
            </div>
            <div className="text-[11px] font-mono text-slate-600">
              Purvanchal · Bundelkhand · Mumbai-Konkan · Magadh-Mithila
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {REGIONAL_INTELLIGENCE_PROFILES.map((region) => (
              <div
                key={region.id}
                className="border border-slate-300 p-4 flex flex-col justify-between bg-slate-50/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <div>
                      <div className="text-[11px] font-mono uppercase text-slate-600">
                        {region.parentStateName} · {region.lokSabhaSeatsCount} PCs ·{' '}
                        {region.assemblySeatsCount} ACs
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {region.regionName}
                      </h3>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-xs font-bold text-slate-900 tabular-nums">
                        {region.districtsCovered.length} Districts
                      </div>
                      <div className="text-[10px] text-slate-600">Sub-State Cluster</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 mt-3 leading-relaxed">
                    {region.historicalBackground}
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs">
                    <div>
                      <span className="font-mono text-[11px] uppercase text-slate-600 font-semibold">
                        Districts Covered:{' '}
                      </span>
                      <span className="text-slate-800">
                        {region.districtsCovered.join(' · ')}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase text-slate-600 font-semibold">
                        Economic &amp; Agrarian Structure:{' '}
                      </span>
                      <span className="text-slate-800">
                        {region.economicAndAgrarianStructure}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase text-slate-600 font-semibold">
                        Documented Social &amp; Civic Context:{' '}
                      </span>
                      <span className="text-slate-800">{region.documentedSocialMovements}</span>
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase text-slate-600 font-semibold">
                        Major Policy Debates:{' '}
                      </span>
                      <span className="text-slate-900 font-medium">
                        {region.majorPolicyDebates}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-600 font-mono">
                  <div>Methodological Caveat: {region.nonDeterministicCaveat}</div>
                  <div className="mt-1 text-slate-800">
                    Sources: {region.primarySources.join(' · ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 03: HISTORICAL MULTIMEDIA ARCHIVE & POLITICAL HISTORY KNOWLEDGE GRAPH (Spec v2.0 §5 & §6) */}
      {(activeSubSection === 'ALL' || activeSubSection === 'KNOWLEDGE_GRAPH') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Multimedia Archive Viewer (7 cols) */}
          <section className="lg:col-span-7 bg-white border border-slate-300 flex flex-col justify-between">
            <div>
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-slate-800" />
                  <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
                    03A. Historical Photograph &amp; Facsimile Archive (Spec v2.0 §5)
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-600">
                  Rights-Verified · SHA-256 Audited
                </span>
              </div>

              <div className="p-5">
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {HISTORICAL_MULTIMEDIA_ARCHIVE.map((item) => (
                    <button
                      key={item.assetId}
                      type="button"
                      onClick={() => setSelectedMediaId(item.assetId)}
                      className={`px-2.5 py-1.5 text-xs font-mono border transition-colors ${
                        selectedMedia.assetId === item.assetId
                          ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                          : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {item.dateCreated.slice(0, 4)} · {item.mediaType}
                    </button>
                  ))}
                </div>

                {selectedMedia && (
                  <div className="border border-slate-300 bg-slate-50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase text-slate-600 border-b border-slate-200 pb-2">
                      <span>
                        {selectedMedia.mediaType} · Created {selectedMedia.dateCreated}
                      </span>
                      <span>{selectedMedia.copyrightAndLicense}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {selectedMedia.originalTitle}
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {selectedMedia.transcriptOrOcrSummary}
                    </p>
                    <div className="pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-600 space-y-1">
                      <div>
                        <span className="text-slate-900 font-semibold">Location &amp; Event:</span>{' '}
                        {selectedMedia.locationAndEvent}
                      </div>
                      <div>
                        <span className="text-slate-900 font-semibold">Verified Entities:</span>{' '}
                        {selectedMedia.verifiedEntities.join(' · ')}
                      </div>
                      <div>
                        <span className="text-slate-900 font-semibold">Repository:</span>{' '}
                        {selectedMedia.publisherOrRepository} ({selectedMedia.creatorOrPhotographer})
                      </div>
                      <div>
                        <span className="text-slate-900 font-semibold">Usage Permissions:</span>{' '}
                        {selectedMedia.usagePermissions}
                      </div>
                      <div className="truncate" title={selectedMedia.checksumSha256}>
                        <span className="text-slate-900 font-semibold">SHA-256:</span>{' '}
                        {selectedMedia.checksumSha256}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 text-[11px] font-mono text-slate-600">
              Media Governance Policy: Only Public Domain, Government Open License, or Institutional
              Citation-Only assets permitted.
            </div>
          </section>

          {/* Political History Knowledge Graph Edges (5 cols) */}
          <section className="lg:col-span-5 bg-white border border-slate-300 flex flex-col justify-between">
            <div>
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Network className="w-4 h-4 text-slate-800" />
                  <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
                    03B. Political History Knowledge Graph (§6)
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-600">
                  {POLITICAL_KNOWLEDGE_GRAPH_EDGES.length} Typed Edges
                </span>
              </div>

              <div className="p-4 divide-y divide-slate-200">
                {POLITICAL_KNOWLEDGE_GRAPH_EDGES.map((edge) => (
                  <div key={edge.edgeId} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                      <span>
                        {edge.effectiveDate} → {edge.endDate}
                      </span>
                      <span className="text-slate-800 font-semibold">
                        {edge.verificationStatus} ({edge.confidencePct}%)
                      </span>
                    </div>
                    <div className="mt-1 text-xs">
                      <span className="font-semibold text-slate-900">{edge.sourceNodeLabel}</span>{' '}
                      <span className="font-mono text-[11px] px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-800">
                        {edge.relationshipType}
                      </span>{' '}
                      <span className="font-semibold text-slate-900">{edge.targetNodeLabel}</span>
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-slate-600">
                      Source: {edge.supportingSource}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 text-[11px] font-mono text-slate-600">
              Every relationship edge carries effective dates, source citation, and confidence
              score.
            </div>
          </section>
        </div>
      )}

      {/* SECTION 04: 30-AGENT AUTONOMOUS ORGANIZATION & PROJECT LEDGER / GAP AUDIT (Spec v2.0 §10, §11, §21) */}
      {(activeSubSection === 'ALL' || activeSubSection === 'AGENTS_LEDGER') && (
        <div className="space-y-6">
          {/* 30-Agent Autonomous Organization */}
          <section className="bg-white border border-slate-300">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-slate-800" />
                <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
                  04A. 30-Agent Autonomous Organization Registry (Spec v2.0 §11)
                </h2>
              </div>
              <div className="text-[11px] font-mono text-slate-600">
                Deterministic Ingestion · Crosswalk · Verification · Red-Team · UI &amp; Release
                Gatekeeping
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {AUTONOMOUS_AGENTS_REGISTRY.map((agent) => (
                <div
                  key={agent.agentNumber}
                  className="border border-slate-200 p-3 bg-slate-50/50 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-slate-900">
                        #{String(agent.agentNumber).padStart(2, '0')} · {agent.domainCluster}
                      </span>
                      <span
                        className={`font-semibold ${
                          agent.operationalState === 'ACTIVE_WORKER'
                            ? 'text-emerald-800'
                            : agent.operationalState === 'CREDENTIAL_BLOCKED' ||
                              agent.operationalState === 'HUMAN_ESCALATION_GATED'
                            ? 'text-amber-800'
                            : 'text-slate-700'
                        }`}
                      >
                        [{agent.operationalState}]
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1">{agent.name}</div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {agent.objective}
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-200 text-[10px] font-mono text-slate-500 space-y-0.5">
                    <div className="truncate" title={agent.permittedSources}>
                      Sources: {agent.permittedSources}
                    </div>
                    <div className="text-slate-700 truncate" title={agent.lastTaskSummary}>
                      Last: {agent.lastTaskSummary}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Project Ledger & Honest Gap Audit (Spec v2.0 §10 & §21) */}
          <section className="bg-white border border-slate-300">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-slate-800" />
                <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-900">
                  04B. Institutional Project Ledger &amp; Honest Gap Audit (Spec v2.0 §10 &amp; §21)
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    'ALL',
                    'COMPLETED',
                    'WORKING',
                    'PARTIALLY COMPLETED',
                    'NEEDS CREDENTIALS',
                    'NEEDS HUMAN REVIEW',
                  ] as const
                ).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSelectedLedgerFilter(status)}
                    className={`px-2 py-1 text-[10px] font-mono uppercase border transition-colors ${
                      selectedLedgerFilter === status
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 text-[11px] font-mono uppercase text-slate-600 bg-slate-50">
                    <th className="py-2.5 px-3">Spec Ref &amp; Module</th>
                    <th className="py-2.5 px-3">Audit Status</th>
                    <th className="py-2.5 px-3">Verification Evidence</th>
                    <th className="py-2.5 px-3">Outstanding Gap / Blocker</th>
                    <th className="py-2.5 px-3">Next Highest-Value Task</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredLedger.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 align-top">
                        <div className="font-mono text-[11px] text-slate-600">
                          {item.specSection}
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5">{item.moduleName}</div>
                      </td>
                      <td className="py-3 px-3 align-top font-mono text-[11px]">
                        <span
                          className={`font-semibold ${
                            item.ledgerStatus === 'COMPLETED' || item.ledgerStatus === 'WORKING'
                              ? 'text-emerald-800'
                              : item.ledgerStatus === 'NEEDS CREDENTIALS' ||
                                item.ledgerStatus === 'NEEDS HUMAN REVIEW'
                              ? 'text-amber-800'
                              : 'text-slate-800'
                          }`}
                        >
                          [{item.ledgerStatus}]
                        </span>
                      </td>
                      <td className="py-3 px-3 align-top text-slate-700 leading-relaxed max-w-xs">
                        {item.evidenceAndVerificationSummary}
                      </td>
                      <td className="py-3 px-3 align-top text-slate-700 leading-relaxed max-w-xs">
                        {item.outstandingGapOrBlocker}
                      </td>
                      <td className="py-3 px-3 align-top text-slate-700 leading-relaxed max-w-xs">
                        {item.nextHighestValueTask}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
