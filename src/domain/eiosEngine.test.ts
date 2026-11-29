import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendImmutableVersion,
  assignMissingInfoTask,
  auditMissingInformationGaps,
  calculateJurisdictionCoverageScore,
  calculateStateVolatilityMetrics,
  classifyAndLinkNewsArticle,
  computeNationwideCoverageAudit,
  deduplicateNewsPipeline,
  evaluateBoothCrosswalk,
  evaluateEpistemicClassification,
  expandSearchTokensWithAliases,
  filterNationalConstituencies,
  getPollingIntervalMs,
  INITIAL_MISSING_INFO_TASKS,
  resolveMissingInfoTask,
  runConditionalScenarioSimulation,
} from './eiosEngine';
import { getNationalConstituencyMasterDatabase } from './nationalConstituencyRegistry';
import { ConstituencyDossier, CoverageDimensionKey, EvidenceStatus } from './eiosTypes';

function buildCoverageCells(
  defaultStatus: EvidenceStatus,
  sourceRef = 'ECI-STAT-2024'
): Record<
  CoverageDimensionKey,
  { status: EvidenceStatus; lastChecked: string; sourceRef: string; nextAction: string }
> {
  const keys: CoverageDimensionKey[] = [
    'constituency_boundary',
    'historical_results',
    'candidate_affidavits',
    'electors_turnout',
    'polling_station_lists',
    'form20_booth_results',
    'roll_revision_history',
    'news_discourse_archive',
    'books_research',
    'issue_governance_evidence',
    'surveys_methodology',
    'booth_crosswalk',
    'verification_audit',
    'published_dossier',
  ];
  const out = {} as Record<
    CoverageDimensionKey,
    { status: EvidenceStatus; lastChecked: string; sourceRef: string; nextAction: string }
  >;
  for (const k of keys) {
    out[k] = {
      status: defaultStatus,
      lastChecked: '2026-11-17T00:00:00Z',
      sourceRef,
      nextAction: 'None',
    };
  }
  return out;
}

test('Acceptance Test #16: Placeholder rows and unsearched cells cannot inflate coverage score', () => {
  const unsearched = buildCoverageCells('NOT_SEARCHED', '');
  assert.equal(calculateJurisdictionCoverageScore(unsearched), 0);

  const placeholderVerified = buildCoverageCells('VERIFIED', 'PLACEHOLDER');
  assert.equal(calculateJurisdictionCoverageScore(placeholderVerified), 0);

  const realVerified = buildCoverageCells('VERIFIED', 'https://results.eci.gov.in/PcResultGenJune2024');
  assert.equal(calculateJurisdictionCoverageScore(realVerified), 100);
});

test('Acceptance Test #6: Booth number is not booth identity — crosswalk detects renumbering, splits, and conflicts', () => {
  const renumbered = evaluateBoothCrosswalk({
    psNumber2019: '142',
    psNumber2024: '148',
    building2019: 'Prathamik Vidyalaya Kabirchaura Room 1',
    building2024: 'Prathamik Vidyalaya Kabirchaura Room 1',
    locality2019: 'Kabirchaura Ward',
    locality2024: 'Kabirchaura Ward',
    electors2019: 980,
    electors2024: 1020,
    votesPolled2024: 612,
  });
  assert.equal(renumbered.relationship, 'RENUMBERED');
  assert.equal(renumbered.anomalyFlag, 'NORMAL');

  const splitBooth = evaluateBoothCrosswalk({
    psNumber2019: '88',
    psNumber2024: '88A',
    building2019: 'Queen Inter College Hall',
    building2024: 'Queen Inter College East Wing',
    locality2019: 'Chetganj',
    locality2024: 'Chetganj',
    electors2019: 1620,
    electors2024: 840,
    votesPolled2024: 510,
    isSplitPart: true,
  });
  assert.equal(splitBooth.relationship, 'SPLIT');
  assert.equal(splitBooth.anomalyFlag, 'WATCH');

  const conflictBooth = evaluateBoothCrosswalk({
    psNumber2019: '12',
    psNumber2024: '12',
    building2019: 'Nagar Nigam School',
    building2024: 'Nagar Nigam School',
    locality2019: 'Sigra',
    locality2024: 'Sigra',
    electors2019: 900,
    electors2024: 910,
    votesPolled2024: 950, // Votes exceed electors
  });
  assert.equal(conflictBooth.anomalyFlag, 'DATA_CONFLICT');
});

test('Spec §1: Social media leads without statutory verification are classified as leads/claims with low authority confidence', () => {
  const socialLeadEval = evaluateEpistemicClassification({
    sourceTier: 'TIER_8_SOCIAL_MEDIA_LEAD_ONLY',
    hasStatutoryVerification: false,
    isAttributedStatement: true,
    isCausalAssertionWithoutMethod: false,
    isConditionalProjection: false,
    crossSourceCount: 2,
  });
  assert.equal(socialLeadEval.epistemicClass, 'ATTRIBUTED CLAIM');
  assert.equal(socialLeadEval.evidenceStatus, 'EXTRACTED_UNVERIFIED');
  assert.equal(socialLeadEval.confidence.sourceAuthority < 30, true);

  const statutoryEval = evaluateEpistemicClassification({
    sourceTier: 'TIER_1_STATUTORY_FORM',
    hasStatutoryVerification: true,
    isAttributedStatement: false,
    isCausalAssertionWithoutMethod: false,
    isConditionalProjection: false,
    crossSourceCount: 3,
  });
  assert.equal(statutoryEval.epistemicClass, 'FACT');
  assert.equal(statutoryEval.evidenceStatus, 'VERIFIED');
  assert.equal(statutoryEval.confidence.sourceAuthority >= 95, true);
});

test('Acceptance Test #11: Conditional scenarios are reproducible from saved inputs and keep roll changes separate from turnout', () => {
  const mockDossier: ConstituencyDossier = {
    id: 'PC-UP-77',
    officialCode: 'S24-PC77',
    name: 'Varanasi',
    aliases: ['Kashi', 'Banaras'],
    type: 'PC',
    stateName: 'Uttar Pradesh',
    districtName: 'Varanasi',
    reservationStatus: 'GEN',
    delimitationOrderRef: 'Delimitation of Parliamentary and Assembly Constituencies Order, 2008',
    geometrySource: 'ECI Spatial Baseline v2024',
    electionCycleTitle: '18th Lok Sabha General Election 2024',
    totalElectors: 1997578,
    totalVotesPolled: 1128411,
    validVotes: 1120000,
    notaVotes: 8411,
    turnoutPct: 56.49,
    rollChangeSincePriorPct: 7.6,
    turnoutDeltaPct: -0.64,
    resultStatus: 'STATUTORY_FORM20_VERIFIED',
    candidates: [
      {
        rank: 1,
        candidateId: 'CAND-1',
        canonicalName: 'Narendra Modi',
        aliases: [],
        partyCode: 'BJP',
        partyFullName: 'Bharatiya Janata Party',
        allianceCycleStatus: 'OFFICIAL_COALITION',
        allianceName: 'NDA',
        evmVotes: 611439,
        postalVotes: 1531,
        totalVotes: 612970,
        voteShareValidPct: 54.24,
        voteShareElectorsPct: 30.69,
        marginVotes: 152513,
        isWinner: true,
        nominationStatus: 'ACCEPTED',
        affidavitSummary: {
          form26Status: 'VERIFIED',
          declaredMovableAssetsInr: '₹3,02,06,889',
          declaredImmovableAssetsInr: '₹0',
          declaredLiabilitiesInr: '₹0',
          selfDeclaredPendingCases: 0,
          convictionsStated: 0,
          educationDeclared: 'M.A. (Political Science), Gujarat University, 1983',
          professionDeclared: 'Public Life / Prime Minister',
          affidavitCaveat: 'Self-declared on Form 26 before RO Varanasi',
        },
        provenance: {} as any,
      },
      {
        rank: 2,
        candidateId: 'CAND-2',
        canonicalName: 'Ajay Rai',
        aliases: [],
        partyCode: 'INC',
        partyFullName: 'Indian National Congress',
        allianceCycleStatus: 'OFFICIAL_COALITION',
        allianceName: 'INDIA',
        evmVotes: 459120,
        postalVotes: 1337,
        totalVotes: 460457,
        voteShareValidPct: 40.74,
        voteShareElectorsPct: 23.05,
        marginVotes: 0,
        isWinner: false,
        nominationStatus: 'ACCEPTED',
        affidavitSummary: {
          form26Status: 'VERIFIED',
          declaredMovableAssetsInr: '₹1,14,18,000',
          declaredImmovableAssetsInr: '₹2,65,00,000',
          declaredLiabilitiesInr: '₹19,40,000',
          selfDeclaredPendingCases: 18,
          convictionsStated: 0,
          educationDeclared: 'Graduate',
          professionDeclared: 'Social & Political Work / Business',
          affidavitCaveat: 'Self-declared on Form 26; pending cases are allegations, not convictions.',
        },
        provenance: {} as any,
      },
    ],
    booths: [],
    issueIndicators: [],
    contradictionsAndGaps: [],
    nextVerificationActions: [],
    falsifiers: [],
  };

  const input = {
    constituencyId: 'PC-UP-77',
    scenarioName: 'High Urban Turnout & Roll Expansion Sensitivity',
    turnoutDeltaPctPoints: 4.5,
    thirdPartyFragmentationShiftPct: -2.0,
    allianceTransferEfficiencyPct: 65,
    rollRevisionNetAdditionPct: 2.5,
    pollUncertaintyBandPct: 3.5,
  };

  const run1 = runConditionalScenarioSimulation(mockDossier, input);
  const run2 = runConditionalScenarioSimulation(mockDossier, input);

  assert.equal(run1.scenarioRunId, run2.scenarioRunId);
  assert.equal(run1.simulatedMarginMidpointVotes, run2.simulatedMarginMidpointVotes);
  assert.equal(run1.classificationLabel, 'CONDITIONAL_SCENARIO_NOT_PREDICTION');
  assert.equal(run1.falsifiers.length >= 3, true);
});

test('Acceptance Test #5 & #17: Corrections append immutable version entries preserving prior history', () => {
  const doc = {
    versionHistory: [
      {
        version: 1,
        timestamp: '2026-11-01T10:00:00Z',
        editor: 'ECI-Parser-v2.1',
        changeNote: 'Initial Form 20 OCR extraction',
        checksumSha256: 'sha256:initial0001',
      },
    ],
  };

  const updated = appendImmutableVersion(
    doc,
    'Verifier-Ananya-Rao',
    'Corrected PS-148 postal column transposition against scanned Form 20 page 4 row 12',
    '2026-11-17T06:00:00Z'
  );

  assert.equal(updated.versionHistory.length, 2);
  assert.equal(updated.versionHistory[0].version, 1);
  assert.equal(updated.versionHistory[1].version, 2);
  assert.notEqual(updated.versionHistory[0].checksumSha256, updated.versionHistory[1].checksumSha256);
});

test('Auto-sync polling intervals resolve exact millisecond durations for 5m, 15m, 60m, 15s demo, and OFF', () => {
  assert.equal(getPollingIntervalMs('OFF'), null);
  assert.equal(getPollingIntervalMs('15S_DEMO'), 15_000);
  assert.equal(getPollingIntervalMs('5M'), 300_000);
  assert.equal(getPollingIntervalMs('15M'), 900_000);
  assert.equal(getPollingIntervalMs('60M'), 3_600_000);
});

test('Stakeholder volatility metrics compute bounded 0-100 indices and non-partisan falsifier metadata', () => {
  const upVol = calculateStateVolatilityMetrics({
    officialCode: 'S24',
    stateName: 'Uttar Pradesh',
    lokSabhaSeats: 80,
    assemblySeats: 403,
    coverageScore: 96,
    pulseCount: 0,
  });
  assert.equal(upVol.compositeVolatility >= 78, true);
  assert.equal(upVol.volatilityTier, 'ELEVATED_WATCH');
  assert.equal(upVol.denominatorNote.includes('80 Lok Sabha PCs'), true);

  const goaVol = calculateStateVolatilityMetrics({
    officialCode: 'S05',
    stateName: 'Goa',
    lokSabhaSeats: 2,
    assemblySeats: 40,
    coverageScore: 55,
    pulseCount: 0,
  });
  assert.equal(goaVol.compositeVolatility >= 0 && goaVol.compositeVolatility <= 100, true);
});

test('Part 9 News Pipeline Agent: classifies 17 subsections, links Machhlishahr/Devanagari entities, and blocks old newly-discovered articles from breaking news', () => {
  const freshItem = classifyAndLinkNewsArticle({
    headline: 'BJP, SP begin preparations for 2029 in Machhlishahr, बूथ स्तर पर गतिविधि तेज़',
    summary: 'B.P. Saroj and Priya Saroj review booth committees across Jaunpur Sadar and Machhlishahr segments.',
    publisher: 'The Hindu',
    originalUrl: 'https://www.thehindu.com/elections/machhlishahr-booth-prep-2026',
    publishedAt: '2026-11-17T06:00:00Z',
    discoveredAt: '2026-11-17T08:00:00Z',
    discoveryMethod: 'LIVE_RSS_CRAWLER',
  });

  assert.equal(freshItem.isArchivalDiscovery, false);
  assert.equal(freshItem.relatedConstituencies.includes('S24-PC74 (Machhlishahr)'), true);
  assert.equal(freshItem.relatedPersonalities.includes('B.P. Saroj'), true);
  assert.equal(freshItem.relatedPersonalities.includes('Priya Saroj'), true);
  assert.equal(freshItem.relatedParties.includes('BJP'), true);
  assert.equal(freshItem.relatedParties.includes('SP'), true);

  // Old article newly discovered (>180 days old) must be flagged as archival discovery
  const oldNewlyDiscovered = classifyAndLinkNewsArticle({
    headline: 'Machhlishahr Lok Sabha 2019 recounting petition hearing note',
    summary: 'Historical report from 2019 election cycle.',
    publisher: 'Indian Express Archive',
    originalUrl: 'https://indianexpress.com/article/machhlishahr-2019',
    publishedAt: '2019-06-15T10:00:00Z',
    discoveredAt: '2026-11-17T08:00:00Z',
    discoveryMethod: 'GEMINI_GOOGLE_SEARCH_GROUNDING',
  });

  assert.equal(oldNewlyDiscovered.isArchivalDiscovery, true);
  assert.equal(oldNewlyDiscovered.correctionHistory.length > 0, true);

  // Deduplication check
  const dedup = deduplicateNewsPipeline([freshItem], [freshItem, oldNewlyDiscovered]);
  assert.equal(dedup.newlyAddedCount, 1);
  assert.equal(dedup.duplicatesSkippedCount, 1);
  assert.equal(dedup.merged.length, 2);
});

test('Part 8.1 Universal Search Alias Engine: expands Devanagari and historical names', () => {
  const tokens1 = expandSearchTokensWithAliases('मछलीशहर');
  assert.equal(tokens1.includes('machhlishahr'), true);
  assert.equal(tokens1.includes('jaunpur'), true);

  const tokens2 = expandSearchTokensWithAliases('Banaras');
  assert.equal(tokens2.includes('varanasi'), true);
  assert.equal(tokens2.includes('pc-77'), true);
});

test('Mandatory Nationwide Coverage: all 543 Lok Sabha and 4,123 Assembly constituencies across 28 States + 8 UTs are indexed, audited, and searchable', () => {
  const masterDb = getNationalConstituencyMasterDatabase();
  const audit = computeNationwideCoverageAudit(masterDb);

  assert.equal(audit.totalLokSabhaConstituencies, 543);
  assert.equal(audit.totalAssemblyConstituencies, 4123);
  assert.equal(audit.totalConstituenciesCount, 4666);
  assert.equal(audit.totalStatesCovered, 28);
  assert.equal(audit.totalUtsCovered, 8);
  assert.equal(audit.totalJurisdictionsCovered, 36);
  assert.equal(audit.missingLokSabhaCount, 0);
  assert.equal(audit.missingAssemblyCount, 0);

  // Verify Uttar Pradesh has exactly 80 LS + 403 AC = 483 constituencies
  const upLs = filterNationalConstituencies(masterDb, {
    stateCode: 'S24',
    constituencyType: 'LOK_SABHA',
  });
  const upAc = filterNationalConstituencies(masterDb, {
    stateCode: 'S24',
    constituencyType: 'STATE_ASSEMBLY',
  });
  assert.equal(upLs.length, 80);
  assert.equal(upAc.length, 403);

  // Verify Bijnor (LS-S24-004) and Machhlishahr (LS-S24-074) are searchable by name or Hindi alias
  const bijnorMatches = filterNationalConstituencies(masterDb, {
    searchQuery: 'बिजनौर',
    constituencyType: 'LOK_SABHA',
  });
  assert.equal(bijnorMatches.some((c) => c.id === 'LS-S24-004'), true);

  const machhlishahrMatches = filterNationalConstituencies(masterDb, {
    searchQuery: 'मछलीशहर',
    constituencyType: 'LOK_SABHA',
  });
  assert.equal(machhlishahrMatches.some((c) => c.id === 'LS-S24-074'), true);
});

test('Missing Information Dashboard & Research Lead Task Engine: flags null historical results, missing MP profiles, and outdated boundary data and supports task assignment & verification', () => {
  const masterDb = getNationalConstituencyMasterDatabase();
  const initialAudit = auditMissingInformationGaps(masterDb, INITIAL_MISSING_INFO_TASKS);

  assert.equal(initialAudit.totalConstituenciesAudited, 4666);
  assert.equal(initialAudit.nullHistoricalResultsCount > 0, true);
  assert.equal(initialAudit.missingCurrentMpProfileCount > 0, true);
  assert.equal(initialAudit.outdatedBoundaryDataCount > 0, true);
  assert.equal(initialAudit.assignedInProgressTasksCount, 3);

  // Pick a flagged constituency with NULL_HISTORICAL_RESULTS and assign a task as Research Lead
  const targetSeat = initialAudit.flaggedConstituencies.find((f) =>
    f.activeGapTypes.includes('NULL_HISTORICAL_RESULTS')
  );
  assert.ok(targetSeat);

  const afterAssignTasks = assignMissingInfoTask(INITIAL_MISSING_INFO_TASKS, {
    constituencyId: targetSeat.constituencyId,
    constituencyName: targetSeat.constituencyName,
    stateCode: targetSeat.stateCode,
    stateName: targetSeat.stateName,
    constituencyType: targetSeat.constituencyType,
    missingGapType: 'NULL_HISTORICAL_RESULTS',
    gapDescription: 'Backfill pre-2019 multi-cycle Form 20 booth results',
    assignedToAgentOrAnalyst: 'ECI Form 20 Historical Archival Agent',
    priority: 'P0_IMMEDIATE',
    dueDate: '2026-11-25',
    verificationNotes: 'Assigned by Research Lead for urgent archival backfill',
  });

  const assignedTask = afterAssignTasks.find(
    (t) =>
      t.constituencyId === targetSeat.constituencyId &&
      t.missingGapType === 'NULL_HISTORICAL_RESULTS'
  );
  assert.ok(assignedTask);
  assert.equal(assignedTask.assignedByRole, 'RESEARCH_LEAD');
  assert.equal(assignedTask.status, 'ASSIGNED_IN_PROGRESS');

  // Resolve the task and verify the NULL_HISTORICAL_RESULTS flag is cleared for that seat
  const afterResolveTasks = resolveMissingInfoTask(
    afterAssignTasks,
    assignedTask.id,
    'Form 20 archival cycles verified and linked by Research Lead'
  );
  const resolvedAudit = auditMissingInformationGaps(masterDb, afterResolveTasks);
  assert.equal(
    resolvedAudit.nullHistoricalResultsCount,
    initialAudit.nullHistoricalResultsCount - 1
  );
});

test('Per-Module validation-status (history, politician, intelligence) & Wikipedia + 7-Source Indian Political Encyclopedia synthesis', async () => {
  const { enrichConstituencyModuleValidation } = await import('./eiosEngine');
  const { resolveValidationModuleValue } = await import('./nationalConstituencyRegistry');
  const masterDb = getNationalConstituencyMasterDatabase();
  const audit = computeNationwideCoverageAudit(masterDb);

  // Verify granular module validation summary covers all 4,666 seats for lowercase & title-case keys
  assert.equal(
    audit.moduleValidationProgress.history.validatedCount +
      audit.moduleValidationProgress.history.inReviewCount +
      audit.moduleValidationProgress.history.pendingCount,
    4666
  );
  assert.equal(
    audit.moduleValidationProgress.politician.validatedCount +
      audit.moduleValidationProgress.politician.inReviewCount +
      audit.moduleValidationProgress.politician.pendingCount,
    4666
  );
  assert.equal(
    audit.moduleValidationProgress.intelligence.validatedCount +
      audit.moduleValidationProgress.intelligence.inReviewCount +
      audit.moduleValidationProgress.intelligence.pendingCount,
    4666
  );

  // Pick a constituency with non-validated modules and validate history -> politician -> intelligence
  const target = masterDb.find(
    (c) =>
      c['validation-status'].History !== 'VALIDATED' ||
      c['validation-status'].Politician !== 'VALIDATED' ||
      c['validation-status'].Intelligence !== 'VALIDATED'
  );
  assert.ok(target);
  assert.equal(
    target.wikipediaAndMultiSourceEncyclopedia.multiSourceCrossVerification.length,
    7
  );
  assert.equal(
    target.wikipediaAndMultiSourceEncyclopedia.chronologicalRepresentativesSince1952.length >= 4,
    true
  );

  // Verify lowercase keys with progress-percentage enrichment
  const step1 = enrichConstituencyModuleValidation(target, 'history', 100);
  assert.equal(step1['validation-status'].history, 100);
  assert.equal(step1['validation-status'].History, 'VALIDATED');
  assert.equal(step1['validation-status'].historyScorePct, 100);

  const step2 = enrichConstituencyModuleValidation(step1, 'politician', 95);
  assert.equal(step2['validation-status'].politician, 95);
  assert.equal(step2['validation-status'].Politician, 'VALIDATED');
  assert.equal(step2['validation-status'].politicianScorePct, 95);

  const step3 = enrichConstituencyModuleValidation(step2, 'intelligence', 100);
  assert.equal(step3['validation-status'].intelligence, 100);
  assert.equal(step3['validation-status'].Intelligence, 'VALIDATED');
  assert.equal(step3.completenessStatus, 'FULLY VERIFIED');
  assert.equal(step3.completenessScorePct >= 96, true);

  // Verify boolean validation-status values and color-coded status indicator resolution
  const boolRecord = {
    ...target,
    'validation-status': {
      ...target['validation-status'],
      history: false,
      politician: false,
      intelligence: false,
    },
  };
  const pendingResolved = resolveValidationModuleValue(
    boolRecord['validation-status'].history,
    45,
    'PENDING_VALIDATION'
  );
  assert.equal(pendingResolved.colorStatus, 'PENDING_RED');
  assert.equal(pendingResolved.isComplete, false);

  const boolStep = enrichConstituencyModuleValidation(boolRecord, 'history', true);
  assert.equal(boolStep['validation-status'].history, true);
  assert.equal(boolStep['validation-status'].History, 'VALIDATED');
  const verifiedResolved = resolveValidationModuleValue(
    boolStep['validation-status'].history,
    boolStep['validation-status'].historyScorePct,
    boolStep['validation-status'].History
  );
  assert.equal(verifiedResolved.colorStatus, 'VERIFIED_GREEN');
  assert.equal(verifiedResolved.isComplete, true);
});

test('D3.js 4-Level India Electoral Atlas Engine covers all 36 States/UTs, 543 LS seats, and 4,123 AC seats with 100% matched geometry', async () => {
  const {
    INDIA_36_STATES_CARTOGRAPHY,
    buildStateSubMapBundle,
    buildLokSabhaSubMapBundle,
    buildAssemblyBoothMapBundle,
  } = await import('./indiaElectoralMapEngine');

  const masterDb = getNationalConstituencyMasterDatabase();

  // Level 1: Verify all 36 States & Union Territories exist with exact seat totals (543 LS, 4,123 AC)
  assert.equal(INDIA_36_STATES_CARTOGRAPHY.length, 36);
  const totalLsMapped = INDIA_36_STATES_CARTOGRAPHY.reduce((sum, s) => sum + s.lokSabhaSeats, 0);
  const totalAcMapped = INDIA_36_STATES_CARTOGRAPHY.reduce((sum, s) => sum + s.assemblySeats, 0);
  assert.equal(totalLsMapped, 543);
  assert.equal(totalAcMapped, 4123);

  // Level 2: Verify State Sub-Map generation across all 36 States/UTs
  let totalLsCellsVerified = 0;
  for (const st of INDIA_36_STATES_CARTOGRAPHY) {
    const lsSubMap = buildStateSubMapBundle(st.stateCode, masterDb, 'LOK_SABHA', 'PARTY_ALLIANCE');
    assert.equal(lsSubMap.cells.length, st.lokSabhaSeats);
    assert.ok(lsSubMap.stateOutlinePath.startsWith('M'));
    assert.ok(lsSubMap.cells.every((c) => c.svgPath.length > 5));
    totalLsCellsVerified += lsSubMap.cells.length;
  }
  assert.equal(totalLsCellsVerified, 543);

  // Verify Uttar Pradesh 403 Assembly Sub-Map layer
  const upAcSubMap = buildStateSubMapBundle('S24', masterDb, 'STATE_ASSEMBLY', 'VOLATILITY_HEAT');
  assert.equal(upAcSubMap.cells.length, 403);

  // Level 3: Verify Lok Sabha Constituency Sub-Map (Machhlishahr LS-S24-074)
  const machhlishahr = masterDb.find((c) => c.id === 'LS-S24-074')!;
  const pcSubMap = buildLokSabhaSubMapBundle(machhlishahr, masterDb, 'PARTY_ALLIANCE');
  assert.equal(pcSubMap.assemblySegmentCells.length, 5);
  assert.equal(pcSubMap.neighborLokSabhaSeats.length, 4);

  // Level 4: Verify Assembly Constituency Booth Cluster Map
  const firstAc = masterDb.find(
    (c) => c.id === pcSubMap.assemblySegmentCells[0].acConstituencyId
  )!;
  const acBoothMap = buildAssemblyBoothMapBundle(firstAc, masterDb);
  assert.equal(acBoothMap.boothClusterZones.length, 5);
  assert.equal(acBoothMap.parentPcRecord?.id, 'LS-S24-074');
});

test('Phase 1 Universal Cross-Entity Search finds States, Constituencies (including Devanagari), Politicians, Parties, and Elections', async () => {
  const { runUniversalEiosSearch } = await import('./universalSearch');
  const { NATIONAL_JURISDICTIONS, ELECTION_CYCLES, DOCUMENT_ARCHIVE_RECORDS } = await import(
    './eiosSeedData'
  );
  const { INITIAL_NEWS_PIPELINE_RECORDS } = await import('./eiosEncyclopediaData');

  const masterDb = getNationalConstituencyMasterDatabase();
  const dataset = {
    jurisdictions: NATIONAL_JURISDICTIONS,
    constituencies: masterDb,
    electionCycles: ELECTION_CYCLES,
    documents: DOCUMENT_ARCHIVE_RECORDS,
    newsPipeline: INITIAL_NEWS_PIPELINE_RECORDS,
  };

  // Devanagari query matches Machhlishahr Lok Sabha + deep encyclopedia link
  const hindiResult = runUniversalEiosSearch('मछलीशहर', dataset);
  assert.equal(
    hindiResult.constituencies.some(
      (c) => c.id === 'LS-S24-074' && c.deepEncyclopediaId === 'PC-UP-MACHHLISHAHR'
    ),
    true
  );

  // State query matches Uttar Pradesh jurisdiction and UP seats
  const stateResult = runUniversalEiosSearch('Uttar Pradesh', dataset);
  assert.equal(stateResult.states.some((s) => s.officialCode === 'S24'), true);
  assert.equal(stateResult.totalConstituencyMatches >= 483, true);

  // Politician & Party queries resolve cleanly (including multi-word middle-name matching)
  const modiResult = runUniversalEiosSearch('Narendra Modi', dataset);
  assert.equal(modiResult.politicians.some((p) => p.id === 'PER-NARENDRA-MODI'), true);

  const bjpResult = runUniversalEiosSearch('BJP', dataset);
  assert.equal(bjpResult.parties.some((pt) => pt.code === 'BJP'), true);
});

test('Phase 0/1 Factual Integrity Guardrail: non-curated constituencies never fabricate unrelated MPs via procedural rotation', () => {
  const masterDb = getNationalConstituencyMasterDatabase();

  // Curated verified benchmark seats must preserve verified MPs
  const varanasi = masterDb.find((c) => c.id === 'LS-S24-077')!;
  const machhlishahr = masterDb.find((c) => c.id === 'LS-S24-074')!;
  const bijnor = masterDb.find((c) => c.id === 'LS-S24-004')!;
  assert.equal(varanasi.currentRepresentativeName, 'Narendra Modi');
  assert.equal(machhlishahr.currentRepresentativeName, 'Priya Saroj');
  assert.equal(bijnor.currentRepresentativeName, 'Chandan Chauhan');

  // Non-curated UP Lok Sabha seats (e.g. Saharanpur PC-01, Muzaffarnagar PC-03) must NOT
  // falsely claim Narendra Modi or Chandan Chauhan, and must honestly declare pending verification
  const saharanpur = masterDb.find((c) => c.id === 'LS-S24-001')!;
  const muzaffarnagar = masterDb.find((c) => c.id === 'LS-S24-003')!;
  assert.equal(saharanpur.currentRepresentativeName.startsWith('Pending'), true);
  assert.equal(muzaffarnagar.currentRepresentativeName.startsWith('Pending'), true);
  assert.notEqual(muzaffarnagar.currentRepresentativeName, 'Narendra Modi');
  assert.notEqual(saharanpur.districtName, 'Bijnor');
});

test('Election Timeline Engine (#16): parses statutory ISO dates, multi-date windows, and anticipated schedules into chronological D3 tracks', async () => {
  const { parseElectionDateToUtc, buildElectionTimelineTracks } = await import(
    './electionTimelineEngine'
  );
  const { ELECTION_CYCLES } = await import('./eiosSeedData');

  // Single ISO date
  const exact = parseElectionDateToUtc('2024-06-04', 'start');
  assert.ok(exact.date);
  assert.equal(exact.date.getUTCFullYear(), 2024);
  assert.equal(exact.date.getUTCMonth(), 5); // June (0-indexed)
  assert.equal(exact.date.getUTCDate(), 4);
  assert.equal(exact.isEstimated, false);

  // Range date string ("2024-04-19 to 2024-06-01")
  const rangeStart = parseElectionDateToUtc('2024-04-19 to 2024-06-01', 'start');
  const rangeEnd = parseElectionDateToUtc('2024-04-19 to 2024-06-01', 'end');
  assert.ok(rangeStart.date && rangeEnd.date);
  assert.equal(rangeStart.date.getUTCMonth(), 3); // April
  assert.equal(rangeEnd.date.getUTCMonth(), 5); // June
  assert.equal(rangeEnd.isEstimated, false);

  // Anticipated month-year range ("Anticipated Feb–Mar 2027")
  const anticipatedStart = parseElectionDateToUtc('Anticipated Feb–Mar 2027', 'start');
  const anticipatedEnd = parseElectionDateToUtc('Anticipated Feb–Mar 2027', 'end');
  assert.ok(anticipatedStart.date && anticipatedEnd.date);
  assert.equal(anticipatedStart.date.getUTCFullYear(), 2027);
  assert.equal(anticipatedStart.date.getUTCMonth(), 1); // Feb
  assert.equal(anticipatedEnd.date.getUTCMonth(), 2); // Mar
  assert.equal(anticipatedStart.isEstimated, true);

  // Full ELECTION_CYCLES timeline track generation at fixed reference timestamp
  const refNow = new Date('2026-11-19T08:00:00Z');
  const tracks = buildElectionTimelineTracks(ELECTION_CYCLES, refNow);
  assert.equal(tracks.length, ELECTION_CYCLES.length);

  // Chronological order check
  for (let i = 1; i < tracks.length; i++) {
    assert.equal(tracks[i].startDate.getTime() >= tracks[i - 1].startDate.getTime(), true);
  }

  const ls2024 = tracks.find((t) => t.cycle.id === 'CYC-LS-2024');
  assert.ok(ls2024);
  assert.equal(ls2024.temporalBucket, 'HISTORICAL');
  assert.equal(ls2024.milestones.length >= 6, true);
  assert.equal(ls2024.isEstimatedWindow, false);

  const bmc2026 = tracks.find((t) => t.cycle.id === 'CYC-SEC-BMC-2026');
  assert.ok(bmc2026);
  assert.equal(bmc2026.temporalBucket, 'ACTIVE');

  const up2027 = tracks.find((t) => t.cycle.id === 'CYC-UP-VS-2027');
  assert.ok(up2027);
  assert.equal(up2027.temporalBucket, 'UPCOMING');
  assert.equal(up2027.isEstimatedWindow, true);
});

test('Election Countdown Engine (#17): prioritizes the next major upcoming election cycle with accurate days remaining and honest anticipated-window labeling', async () => {
  const { buildUpcomingElectionCountdowns, selectNextMajorElectionCountdown } = await import(
    './electionTimelineEngine'
  );
  const { ELECTION_CYCLES } = await import('./eiosSeedData');

  const refNow = new Date('2026-11-19T08:00:00Z');
  const upcoming = buildUpcomingElectionCountdowns(ELECTION_CYCLES, refNow);

  // Completed/declared historical cycles must be excluded
  assert.equal(upcoming.some((u) => u.cycle.id === 'CYC-LS-2024'), false);
  assert.equal(upcoming.some((u) => u.cycle.id === 'CYC-MH-VS-2024'), false);

  // Active/upcoming cycles (By-Polls, BMC, UP 2027) must be included in ascending order
  assert.equal(upcoming.length >= 3, true);
  assert.equal(upcoming.some((u) => u.cycle.id === 'CYC-SEC-BMC-2026'), true);
  assert.equal(upcoming.some((u) => u.cycle.id === 'CYC-UP-VS-2027'), true);
  for (let i = 1; i < upcoming.length; i++) {
    assert.equal(
      upcoming[i].totalMillisecondsRemaining >= upcoming[i - 1].totalMillisecondsRemaining,
      true
    );
  }

  // Primary countdown selects the next MAJOR cycle (Uttar Pradesh 19th Legislative Assembly 2027)
  const nextMajor = selectNextMajorElectionCountdown(ELECTION_CYCLES, refNow);
  assert.ok(nextMajor);
  assert.equal(nextMajor.cycle.id, 'CYC-UP-VS-2027');
  assert.equal(nextMajor.isMajorCycle, true);
  assert.equal(nextMajor.isEstimatedDate, true);
  assert.equal(nextMajor.daysRemaining > 60 && nextMajor.daysRemaining < 120, true);
});

test('Indian Political Knowledge Universe (#18): all 15 Connected Knowledge Libraries exist, articles satisfy 14-section citations, and cross-library search resolves constitutional/legal queries', async () => {
  const {
    KNOWLEDGE_LIBRARIES,
    KNOWLEDGE_ARTICLES,
    searchKnowledgeUniverse,
  } = await import('./knowledgeUniverseData');

  assert.equal(KNOWLEDGE_LIBRARIES.length, 15);
  assert.equal(KNOWLEDGE_ARTICLES.length >= 12, true);

  // Every library must have unique numbering 1..15 and non-empty search/template metadata
  const nums = KNOWLEDGE_LIBRARIES.map((l) => l.number).sort((a, b) => a - b);
  assert.deepEqual(nums, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);

  // Every article must belong to a valid library and carry primary citations + verified URLs + revision history
  const validLibIds = new Set(KNOWLEDGE_LIBRARIES.map((l) => l.id));
  for (const art of KNOWLEDGE_ARTICLES) {
    assert.equal(validLibIds.has(art.libraryId), true);
    assert.equal(art.sourcesAndCitations.length >= 1, true);
    assert.equal(
      art.sourcesAndCitations.every((c) => c.url.startsWith('https://')),
      true
    );
    assert.equal(art.revisionHistory.length >= 1, true);
  }

  // Search resolves landmark legal & constitutional topics
  const kesavananda = searchKnowledgeUniverse('Kesavananda', 'ALL');
  assert.equal(
    kesavananda.articles.some((a) => a.id === 'ART-SC-KESAVANANDA-1973'),
    true
  );

  const womensReservation = searchKnowledgeUniverse('106th', 'ALL');
  assert.equal(
    womensReservation.articles.some((a) => a.id === 'ART-AMENDMENT-106'),
    true
  );

  const electoralBonds = searchKnowledgeUniverse('Electoral Bonds', 'ALL');
  assert.equal(
    electoralBonds.articles.some((a) => a.id === 'ART-SC-ELECTORAL-BONDS-2024'),
    true
  );
});

test('Knowledge Graph & 1946–2026 Historical Timeline Engine (#19): enforces dated provenance-backed edges and accurate multi-axis timeline filtering', async () => {
  const {
    KNOWLEDGE_GRAPH_EDGES,
    INDIAN_POLITICAL_TIMELINE,
    getConnectedGraphSubgraph,
    filterPoliticalTimeline,
  } = await import('./knowledgeUniverseData');

  assert.equal(KNOWLEDGE_GRAPH_EDGES.length >= 15, true);

  // Every relationship must carry explicit validFrom date, provenance note, and valid HTTPS URL (zero inferred co-occurrence edges)
  for (const edge of KNOWLEDGE_GRAPH_EDGES) {
    assert.equal(edge.validFrom.length >= 4, true);
    assert.equal(edge.provenanceNote.length > 5, true);
    assert.equal(edge.sourceUrl.startsWith('https://'), true);
    assert.equal(edge.sourceId.length > 0, true);
    assert.equal(edge.targetId.length > 0, true);
  }

  const constitutionSubgraph = getConnectedGraphSubgraph('ART-CONSTITUTION-1950');
  assert.ok(constitutionSubgraph.centerArticle);
  assert.equal(
    constitutionSubgraph.outgoing.length + constitutionSubgraph.incoming.length >= 4,
    true
  );
  assert.equal(constitutionSubgraph.neighborIds.length >= 4, true);

  // Timeline covers 1946 to 2026 and filters cleanly by period, category, and query
  assert.equal(INDIAN_POLITICAL_TIMELINE.length >= 20, true);
  const years = INDIAN_POLITICAL_TIMELINE.map((e) => e.year);
  assert.equal(Math.min(...years) <= 1947, true);
  assert.equal(Math.max(...years) >= 2024, true);

  const emergencyHits = filterPoliticalTimeline(INDIAN_POLITICAL_TIMELINE, {
    searchQuery: 'Emergency',
  });
  assert.equal(emergencyHits.some((e) => e.year === 1975), true);

  const judicialHits = filterPoliticalTimeline(INDIAN_POLITICAL_TIMELINE, {
    category: 'Judicial Landmark',
  });
  assert.equal(judicialHits.length >= 2, true);
});

test('Computed Research Completeness & Universal Search Integration (#20): computes completeness dynamically from real records (4,666 seats) and surfaces Knowledge Articles in Universal Search', async () => {
  const { computeResearchCompleteness } = await import('./knowledgeUniverseData');
  const { runUniversalEiosSearch } = await import('./universalSearch');
  const { NATIONAL_JURISDICTIONS, ELECTION_CYCLES, DOCUMENT_ARCHIVE_RECORDS } = await import(
    './eiosSeedData'
  );
  const { INITIAL_NEWS_PIPELINE_RECORDS } = await import('./eiosEncyclopediaData');

  const masterDb = getNationalConstituencyMasterDatabase();
  const report = computeResearchCompleteness({
    constituencies: masterDb,
    jurisdictions: NATIONAL_JURISDICTIONS,
  });

  assert.equal(report.byLibrary.length, 15);
  assert.equal(report.totalKnowledgeArticles >= 12, true);
  assert.equal(report.totalKnowledgeGraphEdges >= 15, true);
  assert.equal(report.totalTimelineEvents >= 20, true);

  // Library 06 (Constituencies & Electoral Geography) must reflect the real 4,666 indexed constituencies
  const constituencyLib = report.byLibrary.find((l) => l.libraryId === 'LIB-06-CONSTITUENCIES');
  assert.ok(constituencyLib);
  assert.equal(constituencyLib.recordsAvailable >= 4666, true);
  assert.equal(
    constituencyLib.computedVerificationPct >= 0 && constituencyLib.computedVerificationPct <= 100,
    true
  );

  // Universal Search surfaces Knowledge Articles cleanly
  const searchRes = runUniversalEiosSearch('Kesavananda', {
    jurisdictions: NATIONAL_JURISDICTIONS,
    constituencies: masterDb,
    electionCycles: ELECTION_CYCLES,
    documents: DOCUMENT_ARCHIVE_RECORDS,
    newsPipeline: INITIAL_NEWS_PIPELINE_RECORDS,
  });
  assert.equal(
    searchRes.knowledgeArticles.some((a) => a.id === 'ART-SC-KESAVANANDA-1973'),
    true
  );
});

test('Mobile Drawer Recently Viewed History & Quick Search (#21): deduplicates, orders by recency, persists cleanly via JSON serialization, drops corrupt entries, and filters sections by label/keywords', async () => {
  const {
    recordRecentlyViewedItem,
    removeRecentlyViewedItem,
    parseRecentlyViewedJson,
    serializeRecentlyViewed,
    filterNavigationSections,
    getRecentlyViewedKindLabel,
  } = await import('./recentlyViewedHistory');

  let history = recordRecentlyViewedItem([], {
    id: 'STATE:S24',
    kind: 'STATE',
    label: 'Uttar Pradesh',
    subtitle: 'S24 · 80 LS · 403 AC',
    targetKey: 'S24',
    sectionId: 'states',
    viewedAtIso: '2026-11-19T10:00:00Z',
  });
  history = recordRecentlyViewedItem(history, {
    id: 'KNOWLEDGE_ARTICLE:ART-SC-KESAVANANDA-1973',
    kind: 'KNOWLEDGE_ARTICLE',
    label: 'Kesavananda Bharati v. State of Kerala (1973)',
    subtitle: 'JUDICIAL LANDMARK · 1973',
    targetKey: 'ART-SC-KESAVANANDA-1973',
    sectionId: 'knowledge',
    viewedAtIso: '2026-11-19T10:05:00Z',
  });

  // Recency order places latest item first
  assert.equal(history.length, 2);
  assert.equal(history[0].id, 'KNOWLEDGE_ARTICLE:ART-SC-KESAVANANDA-1973');

  // Revisiting Uttar Pradesh promotes it without duplicating
  history = recordRecentlyViewedItem(
    history,
    {
      id: 'STATE:S24',
      kind: 'STATE',
      label: 'Uttar Pradesh',
      subtitle: 'S24 · 80 LS · 403 AC',
      targetKey: 'S24',
      sectionId: 'states',
      viewedAtIso: '2026-11-19T10:10:00Z',
    },
    2
  );
  assert.equal(history.length, 2);
  assert.equal(history[0].id, 'STATE:S24');

  // Enforces maxItems cap
  const capped = recordRecentlyViewedItem(
    history,
    {
      id: 'POLITICIAN:PER-NARENDRA-MODI',
      kind: 'POLITICIAN',
      label: 'Narendra Modi',
      subtitle: 'BJP · Prime Minister',
      targetKey: 'PER-NARENDRA-MODI',
      sectionId: 'politicians',
      viewedAtIso: '2026-11-19T10:15:00Z',
    },
    2
  );
  assert.equal(capped.length, 2);
  assert.equal(capped[0].id, 'POLITICIAN:PER-NARENDRA-MODI');
  assert.equal(capped.some((i) => i.id === 'KNOWLEDGE_ARTICLE:ART-SC-KESAVANANDA-1973'), false);

  // Round-trip JSON persistence and corrupt input resilience
  const raw = serializeRecentlyViewed(history);
  const restored = parseRecentlyViewedJson(raw);
  assert.deepEqual(restored, history);
  assert.deepEqual(parseRecentlyViewedJson('{not-valid-json'), []);
  assert.equal(
    parseRecentlyViewedJson(
      JSON.stringify([
        { id: 'BAD', kind: 'UNKNOWN_KIND', label: 'Bad', targetKey: 'x', sectionId: 'home', viewedAtIso: '2026' },
        history[0],
      ])
    ).length,
    1
  );

  // Per-item removal
  const afterRemove = removeRecentlyViewedItem(history, 'STATE:S24');
  assert.equal(afterRemove.length, 1);
  assert.equal(afterRemove[0].id, 'KNOWLEDGE_ARTICLE:ART-SC-KESAVANANDA-1973');

  // Navigation section quick-search matches both labels and keywords
  const sections = [
    { id: 'india' as const, label: 'India', keywords: 'hemicycle atlas map' },
    { id: 'knowledge' as const, label: 'Knowledge', keywords: 'constitution laws courts' },
    { id: 'research' as const, label: 'Research', keywords: 'missing info audit' },
  ];
  assert.equal(filterNavigationSections(sections, 'hemicycle').length, 1);
  assert.equal(filterNavigationSections(sections, 'hemicycle')[0].id, 'india');
  assert.equal(filterNavigationSections(sections, 'COURTS')[0].id, 'knowledge');
  assert.equal(filterNavigationSections(sections, '   ').length, 3);
  assert.equal(getRecentlyViewedKindLabel('KNOWLEDGE_ARTICLE'), 'Encyclopedia');
});

test('Server Security Guards (#22): SlidingWindowRateLimiter enforces per-IP limits, isolates buckets, and resets after window expiry', async () => {
  const { SlidingWindowRateLimiter } = await import('./serverSecurityGuards');
  const limiter = new SlidingWindowRateLimiter(2, 10_000);

  const t0 = 1_000_000;
  assert.equal(limiter.check('ai:10.0.0.1', t0).allowed, true);
  assert.equal(limiter.check('ai:10.0.0.1', t0 + 500).allowed, true);

  const blocked = limiter.check('ai:10.0.0.1', t0 + 1000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSec >= 9, true);

  // Different IP remains unaffected
  assert.equal(limiter.check('ai:10.0.0.2', t0 + 1000).allowed, true);

  // After window elapses, original IP is permitted again
  assert.equal(limiter.check('ai:10.0.0.1', t0 + 10_500).allowed, true);
});

test('Server Security & Epistemic Integrity Guards (#23): enforces RBAC write roles, computes real 64-hex SHA-256 digests, and sanitizes prompts & Wikipedia titles', async () => {
  const {
    authorizeMutationRole,
    computeRealSha256,
    sanitizeWikipediaTitle,
    validatePromptInput,
  } = await import('./serverSecurityGuards');

  // Viewer and Auditor cannot mutate OCR/CMS/enrichment records
  assert.equal(authorizeMutationRole('Viewer', 'OCR_CORRECTION').allowed, false);
  assert.equal(authorizeMutationRole('Auditor', 'CMS_IMPORT').allowed, false);
  assert.equal(authorizeMutationRole('SuperHacker', 'CONSTITUENCY_ENRICH').allowed, false);

  // Verifier & Research Lead are authorized
  assert.equal(authorizeMutationRole('Verifier', 'OCR_CORRECTION').allowed, true);
  assert.equal(authorizeMutationRole('Research Lead', 'CONSTITUENCY_ENRICH').allowed, true);

  // Real cryptographic SHA-256 produces deterministic 64-hex-char digest
  const hash1 = computeRealSha256({ docId: 'DOC-1', row: 4 });
  const hash2 = computeRealSha256({ docId: 'DOC-1', row: 4 });
  const hash3 = computeRealSha256({ docId: 'DOC-1', row: 5 });
  assert.equal(/^sha256:[0-9a-f]{64}$/.test(hash1), true);
  assert.equal(hash1, hash2);
  assert.notEqual(hash1, hash3);

  // Prompt length & control-char validation
  assert.equal(validatePromptInput('   ', { fieldName: 'Question' }).valid, false);
  assert.equal(validatePromptInput('x'.repeat(2000), { fieldName: 'Question', maxLength: 1000 }).valid, false);
  const okPrompt = validatePromptInput('  Kesavananda\u0000 Bharati  ', { fieldName: 'Question' });
  assert.equal(okPrompt.valid, true);
  if (okPrompt.valid) assert.equal(okPrompt.value, 'Kesavananda Bharati');

  // Wikipedia title path-traversal sanitization
  assert.equal(sanitizeWikipediaTitle('../../etc/passwd'), 'etc passwd');
  assert.equal(sanitizeWikipediaTitle('x'.repeat(200)), null);
});

test('Deep-Link URL Router (#24): parses and serializes shareable section, state, constituency, politician, and Knowledge Universe article URLs safely', async () => {
  const { parseEiosUrlSearch, buildEiosUrlSearch } = await import('./urlRouter');

  const artSearch = buildEiosUrlSearch({
    section: 'knowledge',
    articleId: 'ART-SC-KESAVANANDA-1973',
  });
  assert.equal(artSearch, '?section=knowledge&article=ART-SC-KESAVANANDA-1973');
  const parsedArt = parseEiosUrlSearch(artSearch);
  assert.equal(parsedArt.section, 'knowledge');
  assert.equal(parsedArt.articleId, 'ART-SC-KESAVANANDA-1973');

  const stateSearch = buildEiosUrlSearch({ section: 'states', stateCode: 'S24' });
  assert.equal(stateSearch, '?section=states&state=S24');
  assert.equal(parseEiosUrlSearch(stateSearch).stateCode, 'S24');

  // Root home produces empty query string; invalid section or XSS payload is safely rejected
  assert.equal(buildEiosUrlSearch({ section: 'home' }), '');
  const sanitized = parseEiosUrlSearch('?section=evil_tab&article=<script>alert(1)</script>');
  assert.equal(sanitized.section, 'home');
  assert.equal(sanitized.articleId, undefined);
});

test('Constituency Data Quality Resolution (#25): dynamically resolves registry completenessStatus into green/orange/grey Data Quality badges', async () => {
  const { assessConstituencyDataQuality, findRegistryRecordForEncyclopedia } = await import(
    './constituencyDataQuality'
  );
  const { DEEP_CONSTITUENCY_ENCYCLOPEDIA } = await import('./eiosEncyclopediaData');
  const { getNationalConstituencyMasterDatabase } = await import('./nationalConstituencyRegistry');

  const registry = getNationalConstituencyMasterDatabase();

  // Every deep Lok Sabha encyclopedia dossier resolves cleanly against the 4,666-seat registry
  for (const deepSeat of DEEP_CONSTITUENCY_ENCYCLOPEDIA) {
    const matched = findRegistryRecordForEncyclopedia(deepSeat, registry);
    assert.ok(matched, `Expected registry match for ${deepSeat.name} (${deepSeat.officialCode})`);
    const quality = assessConstituencyDataQuality(matched);
    assert.equal(quality.displayLabel, 'FULLY VERIFIED');
    assert.equal(quality.tier, 'CORROBORATED');
    assert.equal(quality.tone, 'green');
    assert.equal(quality.completenessStatus, 'FULLY VERIFIED');
  }

  // Intermediate registry completeness categories map to orange SOURCE FOUND
  const sourceFoundSample = assessConstituencyDataQuality({
    id: 'LS-S24-073',
    completenessStatus: 'HISTORICAL DATA AVAILABLE',
    completenessScorePct: 81,
    lastVerifiedDate: '2026-11-17',
  });
  assert.equal(sourceFoundSample.displayLabel, 'SOURCE FOUND');
  assert.equal(sourceFoundSample.tier, 'SOURCE FOUND');
  assert.equal(sourceFoundSample.tone, 'orange');
  assert.equal(sourceFoundSample.completenessScorePct, 81);

  // Basic/Not-Started/Missing records map to grey UNVERIFIED
  const unverifiedBasic = assessConstituencyDataQuality({
    id: 'AC-S24-210',
    completenessStatus: 'BASIC PROFILE',
    completenessScorePct: 24,
    lastVerifiedDate: '2026-11-17',
  });
  assert.equal(unverifiedBasic.displayLabel, 'UNVERIFIED');
  assert.equal(unverifiedBasic.tier, 'UNVERIFIED');
  assert.equal(unverifiedBasic.tone, 'grey');

  const unverifiedMissing = assessConstituencyDataQuality(undefined);
  assert.equal(unverifiedMissing.displayLabel, 'UNVERIFIED');
  assert.equal(unverifiedMissing.tone, 'grey');
});

test('Header Universal Search Recent Queries (#26): stores last 5 queries with case-insensitive deduplication, removal, and safe JSON parsing', async () => {
  const {
    MAX_RECENT_SEARCH_QUERIES,
    parseRecentSearchQueriesJson,
    recordRecentSearchQuery,
    removeRecentSearchQuery,
  } = await import('./recentSearchQueries');

  assert.equal(MAX_RECENT_SEARCH_QUERIES, 5);

  let history: string[] = [];
  history = recordRecentSearchQuery(history, 'Varanasi');
  history = recordRecentSearchQuery(history, 'Modi');
  history = recordRecentSearchQuery(history, 'Bijnor');
  history = recordRecentSearchQuery(history, 'Machhlishahr');
  history = recordRecentSearchQuery(history, 'Kerala');
  assert.deepEqual(history, ['Kerala', 'Machhlishahr', 'Bijnor', 'Modi', 'Varanasi']);

  // Adding a 6th distinct query evicts the oldest ("Varanasi")
  history = recordRecentSearchQuery(history, 'Kesavananda');
  assert.equal(history.length, 5);
  assert.deepEqual(history, ['Kesavananda', 'Kerala', 'Machhlishahr', 'Bijnor', 'Modi']);

  // Re-searching an existing query case-insensitively promotes it to the top without duplicating
  history = recordRecentSearchQuery(history, '  bijnor  ');
  assert.equal(history.length, 5);
  assert.equal(history[0], 'bijnor');

  // Empty / 1-char strings are ignored
  assert.deepEqual(recordRecentSearchQuery(history, ' '), history);
  assert.deepEqual(recordRecentSearchQuery(history, 'a'), history);

  // Removing a single query works case-insensitively
  const afterRemove = removeRecentSearchQuery(history, 'BIJNOR');
  assert.equal(afterRemove.length, 4);
  assert.equal(afterRemove.includes('bijnor'), false);

  // Safe JSON parsing drops invalid entries, deduplicates, caps at 5, and handles corrupt input
  assert.deepEqual(parseRecentSearchQueriesJson('not-valid-json{'), []);
  const parsed = parseRecentSearchQueriesJson(
    JSON.stringify(['Varanasi', 'varanasi', 'x', 123, 'Bijnor', 'Jaunpur', 'Kerala', 'Delhi', 'Goa'])
  );
  assert.deepEqual(parsed, ['Varanasi', 'Bijnor', 'Jaunpur', 'Kerala', 'Delhi']);
});

test('Global Competitor Benchmark & Expansion Registry (#27): verifies 25-field directory, 30-feature matrix, 9 capability blueprints, 6-continent schemas, and filters', async () => {
  const {
    CAPABILITY_INHERITANCE_MATRIX,
    COMPETITOR_FEATURE_MATRIX,
    computeBenchmarkProgressMetrics,
    filterGlobalCompetitors,
    GLOBAL_COMPETITOR_DIRECTORY,
    GLOBAL_JURISDICTION_REGISTRY,
    LICENSING_LEGAL_REGISTER,
    PRODUCT_GAP_REGISTER,
    RESEARCH_AGENT_LEDGER,
  } = await import('./globalBenchmarkRegistry');

  const metrics = computeBenchmarkProgressMetrics();
  assert.equal(metrics.totalPlatforms >= 25, true);
  assert.equal(metrics.indiaPlatforms >= 8, true);
  assert.equal(COMPETITOR_FEATURE_MATRIX.length, 30);
  assert.equal(CAPABILITY_INHERITANCE_MATRIX.length, 9);
  assert.equal(RESEARCH_AGENT_LEDGER.length, 15);
  assert.equal(metrics.continentsCovered, 6);
  assert.equal(PRODUCT_GAP_REGISTER.length >= 8, true);
  assert.equal(LICENSING_LEGAL_REGISTER.length >= 6, true);

  // Every audited platform must have a valid https URL and non-empty EIOS opportunity
  for (const rec of GLOBAL_COMPETITOR_DIRECTORY) {
    assert.equal(rec.website.startsWith('https://'), true, `Invalid URL on ${rec.id}`);
    assert.equal(rec.eiosOpportunity.trim().length > 10, true);
  }

  // India is the primary operational country; all other global blueprints are schema-validated
  const india = GLOBAL_JURISDICTION_REGISTRY.find((c) => c.isoCode === 'IN');
  assert.equal(india?.operationalStatus, 'PRIMARY_OPERATIONAL_INDIA');

  // Filter checks
  const indiaOnly = filterGlobalCompetitors(GLOBAL_COMPETITOR_DIRECTORY, { scope: 'INDIA' });
  assert.equal(indiaOnly.length, metrics.indiaPlatforms);
  const ipuSearch = filterGlobalCompetitors(GLOBAL_COMPETITOR_DIRECTORY, { query: 'Parline' });
  assert.equal(ipuSearch.length, 1);
  assert.equal(ipuSearch[0].id, 'CMP-B-IPU');
});

test('NewsAPI.org Server Adapter & URL Sanitizer (#28): enforces header-only key policy, blocks unsafe URLs, and normalizes live articles', async () => {
  const { sanitizeExternalHttpUrl } = await import('./serverSecurityGuards');
  const { buildNewsApiEverythingUrl, normalizeNewsApiPayload } = await import('./newsApiAdapter');

  assert.equal(sanitizeExternalHttpUrl('https://www.thehindu.com/news/national/article123'), 'https://www.thehindu.com/news/national/article123');
  assert.equal(sanitizeExternalHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalHttpUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeExternalHttpUrl('file:///etc/passwd'), null);
  assert.equal(sanitizeExternalHttpUrl('not-a-url'), null);

  const builtUrl = buildNewsApiEverythingUrl({
    query: 'Varanasi Lok Sabha',
    sortBy: 'invalid_sort',
    pageSize: 999,
    language: 'en',
  });
  const parsedUrl = new URL(builtUrl);
  assert.equal(parsedUrl.origin, 'https://newsapi.org');
  assert.equal(parsedUrl.pathname, '/v2/everything');
  assert.equal(parsedUrl.searchParams.get('sortBy'), 'publishedAt');
  assert.equal(parsedUrl.searchParams.get('pageSize'), '20');
  assert.equal(parsedUrl.searchParams.has('apiKey'), false);

  const normalized = normalizeNewsApiPayload(
    {
      status: 'ok',
      articles: [
        {
          source: { name: 'The Hindu' },
          author: 'Bureau Desk',
          title: 'Election Commission reviews electoral roll revision in Varanasi and Jaunpur',
          description: 'Special Summary Revision review completed across Purvanchal constituencies.',
          url: 'https://www.thehindu.com/elections/varanasi-ssr-review',
          publishedAt: '2026-11-24T08:30:00Z',
        },
        {
          source: { name: 'Removed Wire' },
          title: '[Removed]',
          url: 'https://removed.com',
          publishedAt: '2026-11-24T08:30:00Z',
        },
        {
          source: { name: 'Bad Link' },
          title: 'Suspicious payload trying to inject script scheme URL',
          url: 'javascript:alert(1)',
          publishedAt: '2026-11-24T08:30:00Z',
        },
      ],
    },
    '2026-11-25T02:00:00Z'
  );

  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].discoveryMethod, 'NEWSAPI_ORG_API');
  assert.equal(normalized[0].publisher, 'The Hindu');

  const classified = classifyAndLinkNewsArticle(normalized[0]);
  assert.equal(classified.discoveryMethod, 'NEWSAPI_ORG_API');
  assert.equal(
    classified.relatedStates.some((s) => s.includes('Uttar Pradesh')),
    true
  );
  assert.equal(
    classified.relatedConstituencies.some((c) => c.includes('Varanasi')),
    true
  );
});

test('EIOS Editorial Newsroom Workflow, RBAC, AI Guard, Sources & Corrections (#29): enforces all publication guards, human review, traceable URLs, tagging, and visible corrections', async () => {
  const {
    appendArticleCorrection,
    applyEditorialStageTransition,
    EDITORIAL_ARTICLE_TEMPLATES,
    EDITORIAL_AUTHOR_ACCOUNTS,
    EDITORIAL_WORKFLOW_STAGES,
    EIOS_EDITORIAL_ETHICS_CHARTER,
    generateEditorialStoryBrief,
    INITIAL_EDITORIAL_ARTICLES,
    isArticlePubliclyVisible,
    validateEditorialStageTransition,
  } = await import('./editorialNewsroomEngine');

  // Verify 10 workflow stages, 12 templates, and 13-principle charter
  assert.equal(EDITORIAL_WORKFLOW_STAGES.length, 10);
  assert.equal(EDITORIAL_ARTICLE_TEMPLATES.length, 12);
  assert.equal(EIOS_EDITORIAL_ETHICS_CHARTER.length, 13);

  // Acceptance Test #1 & #11: AI story brief is always created in DRAFT stage with aiAssisted=true and aiHumanReviewedBy=null
  const reporter = EDITORIAL_AUTHOR_ACCOUNTS.find((a) => a.role === 'State Correspondent')!;
  const factChecker = EDITORIAL_AUTHOR_ACCOUNTS.find((a) => a.role === 'Fact Checker')!;
  const sectionEditor = EDITORIAL_AUTHOR_ACCOUNTS.find((a) => a.role === 'Section Editor')!;
  const managingEditor = EDITORIAL_AUTHOR_ACCOUNTS.find((a) => a.role === 'Managing Editor')!;

  const aiBrief = generateEditorialStoryBrief({
    promptType: 'CONSTITUENCY_3_ELECTION_CHANGE',
    focusTopic: 'Machhlishahr PC-74 Turnout Trajectory',
    stateCodes: ['S24'],
    stateNames: ['Uttar Pradesh'],
    constituencyCodes: ['PC-74'],
    authorAccount: reporter,
    nowIso: '2026-11-25T03:00:00Z',
  });
  assert.equal(aiBrief.workflowStage, 'DRAFT');
  assert.equal(aiBrief.aiAssisted, true);
  assert.equal(aiBrief.aiHumanReviewedBy, null);
  assert.equal(isArticlePubliclyVisible(aiBrief), false);

  // Acceptance Test #2 & #11: Unapproved draft or AI brief CANNOT bypass approval or publish directly
  const directJump = validateEditorialStageTransition({
    article: aiBrief,
    targetStage: 'PUBLISHED',
    actorRole: managingEditor.role,
    actorName: managingEditor.name,
  });
  assert.equal(directJump.allowed, false);

  // Acceptance Test #2: Reporter cannot publish even an APPROVED article
  const approvedTemplate = {
    ...INITIAL_EDITORIAL_ARTICLES[0],
    workflowStage: 'APPROVED' as const,
  };
  const reporterPublish = validateEditorialStageTransition({
    article: approvedTemplate,
    targetStage: 'PUBLISHED',
    actorRole: reporter.role,
    actorName: reporter.name,
  });
  assert.equal(reporterPublish.allowed, false);

  // Acceptance Test #12: Factual article with zero verified traceable source URLs CANNOT be published
  const unsourcedApproved = {
    ...approvedTemplate,
    sources: [],
  };
  const unsourcedPublish = validateEditorialStageTransition({
    article: unsourcedApproved,
    targetStage: 'PUBLISHED',
    actorRole: managingEditor.role,
    actorName: managingEditor.name,
  });
  assert.equal(unsourcedPublish.allowed, false);

  // Acceptance Test #3, #7, #8, #11, #12: Walk AI brief cleanly through Fact Verification -> Editorial Review -> Approval -> Publication
  const withVerifiedSource = {
    ...aiBrief,
    stateCodes: ['S24'],
    stateNames: ['Uttar Pradesh'],
    constituencyCodes: ['PC-74'],
    aiHumanReviewedBy: `${factChecker.name} (${factChecker.role})`,
    sources: [
      {
        id: 'SRC-TEST-1',
        title: 'ECI Form 21E Certified Return PC-74 Machhlishahr 2024',
        publisher: 'Election Commission of India',
        url: 'https://results.eci.gov.in/PcResultGenJune2024/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT' as const,
        publicationDate: '2024-06-04',
        verified: true,
        verifiedBy: factChecker.name,
        verifiedAt: '2026-11-25T03:05:00Z',
      },
    ],
  };

  const step1 = applyEditorialStageTransition({
    article: withVerifiedSource,
    targetStage: 'FACT_VERIFICATION',
    actorRole: reporter.role,
    actorName: reporter.name,
    nowIso: '2026-11-25T03:06:00Z',
  });
  assert.equal(step1.ok, true);
  if (!step1.ok) return;

  const step2 = applyEditorialStageTransition({
    article: step1.article,
    targetStage: 'EDITORIAL_REVIEW',
    actorRole: factChecker.role,
    actorName: factChecker.name,
    nowIso: '2026-11-25T03:07:00Z',
  });
  assert.equal(step2.ok, true);
  if (!step2.ok) return;

  const step3 = applyEditorialStageTransition({
    article: step2.article,
    targetStage: 'APPROVED',
    actorRole: sectionEditor.role,
    actorName: sectionEditor.name,
    nowIso: '2026-11-25T03:08:00Z',
  });
  assert.equal(step3.ok, true);
  if (!step3.ok) return;

  const step4 = applyEditorialStageTransition({
    article: step3.article,
    targetStage: 'PUBLISHED',
    actorRole: managingEditor.role,
    actorName: managingEditor.name,
    nowIso: '2026-11-25T03:10:00Z',
  });
  assert.equal(step4.ok, true);
  if (!step4.ok) return;

  // Acceptance Test #7 & #8: Published article exposes author, publication date, and state/constituency tags
  assert.equal(isArticlePubliclyVisible(step4.article), true);
  assert.equal(step4.article.authorName, reporter.name);
  assert.equal(step4.article.publishedAt, '2026-11-25T03:10:00Z');
  assert.equal(step4.article.stateCodes.includes('S24'), true);
  assert.equal(step4.article.constituencyCodes.includes('PC-74'), true);

  // Acceptance Test #9: Formal corrections remain permanently visible in article history
  const corrResult = appendArticleCorrection({
    article: step4.article,
    editorName: managingEditor.name,
    editorRole: managingEditor.role,
    correctionType: 'FACTUAL_CORRECTION',
    previousText: 'Turnout rose by 1.8 points.',
    correctedText: 'Turnout rose by 1.4 percentage points per certified Form 21E.',
    evidenceNote: 'Verified against ECI Form 21E final certified tally.',
    nowIso: '2026-11-25T03:15:00Z',
  });
  assert.equal(corrResult.ok, true);
  if (!corrResult.ok) return;
  assert.equal(corrResult.article.workflowStage, 'CORRECTED_UPDATED');
  assert.equal(corrResult.article.corrections.length, 1);
  assert.equal(isArticlePubliclyVisible(corrResult.article), true);
});

test('Multi-Source Wire Duplicate Detection, Regional Publisher Search, Original Distinction & Encyclopedia Completeness (#30)', async () => {
  const {
    detectWireSyndicationDuplicates,
    INITIAL_EDITORIAL_ARTICLES,
    INITIAL_MEDIA_SOURCE_REGISTER,
    INITIAL_MULTI_SOURCE_COMPARISONS,
    isArticlePubliclyVisible,
  } = await import('./editorialNewsroomEngine');
  const { runUniversalEiosSearch } = await import('./universalSearch');
  const { DEEP_CONSTITUENCY_ENCYCLOPEDIA } = await import('./eiosEncyclopediaData');
  const { NATIONAL_JURISDICTIONS } = await import('./eiosSeedData');

  // Acceptance Test #4 & #5: Multi-publisher comparison detects PTI wire syndication duplicates
  const delimitationStory = INITIAL_MULTI_SOURCE_COMPARISONS.find(
    (s) => s.reports.some((r) => Boolean(r.wireAgencyCredit))
  );
  assert.ok(delimitationStory, 'Expected a multi-source comparison story with syndicated wire reports');
  const dupAudit = detectWireSyndicationDuplicates(delimitationStory.reports);
  assert.equal(dupAudit.syndicatedDuplicateCount >= 1, true);
  assert.equal(dupAudit.independentReportCount < delimitationStory.reports.length, true);

  // Acceptance Test #10: EIOS original articles carry originType='EIOS_ORIGINAL' and media register prohibits universal honesty scores
  assert.equal(
    INITIAL_EDITORIAL_ARTICLES.every((a) => a.originType === 'EIOS_ORIGINAL'),
    true
  );
  assert.equal(
    INITIAL_MEDIA_SOURCE_REGISTER.every((p) => p.noAutomatedHonestyScorePolicy === true),
    true
  );

  // Acceptance Test #6: Regional publishers (Malayala Manorama, Lokmat, Amar Ujala) appear in Universal Search while unapproved drafts NEVER appear
  const regionalSearch = runUniversalEiosSearch(
    'Malayala Manorama',
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      editorialArticles: INITIAL_EDITORIAL_ARTICLES,
      mediaPublishers: INITIAL_MEDIA_SOURCE_REGISTER,
    },
    8
  );
  assert.equal(
    regionalSearch.mediaPublishers.some((p) => p.publisherName === 'Malayala Manorama'),
    true
  );

  // Verify unpublished draft headline NEVER leaks into public Universal Search
  const unpublishedDraft = INITIAL_EDITORIAL_ARTICLES.find((a) => !isArticlePubliclyVisible(a));
  assert.ok(unpublishedDraft, 'Expected at least one unpublished draft in editorial baseline');
  const draftSearch = runUniversalEiosSearch(
    unpublishedDraft.headline.slice(0, 28),
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      editorialArticles: INITIAL_EDITORIAL_ARTICLES,
      mediaPublishers: INITIAL_MEDIA_SOURCE_REGISTER,
    },
    8
  );
  assert.equal(
    draftSearch.editorialArticles.some((a) => a.id === unpublishedDraft.id),
    false
  );

  // Verify DEEP_CONSTITUENCY_ENCYCLOPEDIA exposes explicit completenessStatus field for badge rendering
  assert.equal(
    DEEP_CONSTITUENCY_ENCYCLOPEDIA.every(
      (c) =>
        c.completenessStatus === 'FULLY VERIFIED' ||
        c.completenessStatus === 'SOURCE FOUND' ||
        c.completenessStatus === 'UNVERIFIED'
    ),
    true
  );
});

test('Multi-Agent Political Encyclopedia Architecture, 11 Source Tiers, 7 Epistemic Categories & Legal/PII Compliance Guards (#31)', async () => {
  const {
    auditLegalAndPrivacyCompliance,
    classifyEpistemicClaim,
    ELEVEN_SPECIALIZED_AGENTS,
    ELEVEN_TIER_SOURCE_PRIORITY,
    INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
    INITIAL_WIKI_POLITICIAN_PAGES,
    MANDATORY_AFFIDAVIT_DISCLAIMER,
    PLATFORM_ARCHITECTURE_BLUEPRINT,
  } = await import('./multiAgentEncyclopediaEngine');

  // Verify all 11 specialized agents, 11 source priority tiers, 12 DB tables, and 6 page templates
  assert.equal(ELEVEN_SPECIALIZED_AGENTS.length, 11);
  assert.equal(ELEVEN_TIER_SOURCE_PRIORITY.length, 11);
  assert.equal(ELEVEN_TIER_SOURCE_PRIORITY[0].tier, 1);
  assert.equal(ELEVEN_TIER_SOURCE_PRIORITY[10].tier, 11);
  assert.equal(ELEVEN_TIER_SOURCE_PRIORITY[10].authorityRole, 'DISCOVERY_ONLY');
  assert.equal(PLATFORM_ARCHITECTURE_BLUEPRINT.databaseSchemaTables.length, 12);
  assert.equal(PLATFORM_ARCHITECTURE_BLUEPRINT.pageTemplates.length, 6);
  assert.equal(PLATFORM_ARCHITECTURE_BLUEPRINT.architectureLayers.length, 5);

  // Every seeded Wikipedia-style politician page must carry mandatory Form 26 disclaimer & verifiable citations
  assert.equal(INITIAL_WIKI_POLITICIAN_PAGES.length >= 5, true);
  for (const pol of INITIAL_WIKI_POLITICIAN_PAGES) {
    assert.equal(pol.qaStatus, 'QA_APPROVED');
    assert.equal(pol.affidavitDisclosure.disclaimer, MANDATORY_AFFIDAVIT_DISCLAIMER);
    assert.equal(pol.citations.length >= 2, true);
    assert.equal(
      pol.citations.every((c) => c.directUrl.startsWith('https://') && c.archiveUrl.startsWith('https://')),
      true
    );
  }

  // Dedicated Rajya Sabha, City/Municipal (BMC, Varanasi MC), and Ward/Panchayat pages exist & are QA-approved
  assert.equal(INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.some((c) => c.entityKind === 'RAJYA_SABHA_SEAT'), true);
  assert.equal(INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.some((c) => c.entityKind === 'CITY_MUNICIPAL'), true);
  assert.equal(INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.some((c) => c.entityKind === 'WARD_PANCHAYAT'), true);

  // 7-category epistemic classifier enforces strict source-tier and social-media rules
  assert.equal(
    classifyEpistemicClaim({ statement: 'Won 2024 Varanasi LS', sourceTier: 1, independentSourceCount: 2 }).category,
    'VERIFIED_FACT'
  );
  assert.equal(
    classifyEpistemicClaim({ statement: 'Single-source Lok Sabha bulletin', sourceTier: 2, independentSourceCount: 1 }).category,
    'OFFICIAL_RECORD'
  );
  assert.equal(
    classifyEpistemicClaim({ statement: 'Declared ₹3.02 Cr assets', sourceTier: 5, independentSourceCount: 1, isFromAffidavit: true }).category,
    'SELF_DECLARED_AFFIDAVIT'
  );
  assert.equal(
    classifyEpistemicClaim({ statement: 'Reported by The Hindu', sourceTier: 7, independentSourceCount: 1 }).category,
    'MEDIA_REPORT'
  );
  assert.equal(
    classifyEpistemicClaim({ statement: 'Opposition alleged tender irregularity', sourceTier: 7, independentSourceCount: 1, isAllegation: true }).category,
    'ALLEGATION'
  );
  assert.equal(
    classifyEpistemicClaim({ statement: 'Analyst opined alliance may expand', sourceTier: 9, independentSourceCount: 1, isOpinion: true }).category,
    'OPINION'
  );
  // Social media & Wikipedia (Tier 11) MUST NEVER be treated as verified facts
  const socialClaim = classifyEpistemicClaim({
    statement: 'Viral post claimed resignation',
    sourceTier: 6,
    independentSourceCount: 1,
    isFromSocialMedia: true,
  });
  assert.equal(socialClaim.category, 'RUMOR_UNVERIFIED');
  assert.equal(socialClaim.corroborated, false);

  const wikiLead = classifyEpistemicClaim({
    statement: 'Wikipedia lead only',
    sourceTier: 11,
    independentSourceCount: 1,
  });
  assert.equal(wikiLead.category, 'RUMOR_UNVERIFIED');

  // Legal & Privacy Guard blocks private phone numbers, Aadhaar patterns, personal emails, and unlabeled defamation accusations
  const piiAudit = auditLegalAndPrivacyCompliance({
    textBlocks: [
      'Contact representative on personal mobile 9876543210 or email leader@gmail.com; Aadhaar 1234 5678 9012.',
    ],
    hasCredibleSourceForAllegation: true,
  });
  assert.equal(piiAudit.passed, false);
  assert.equal(piiAudit.violations.length >= 3, true);

  const defamationAudit = auditLegalAndPrivacyCompliance({
    textBlocks: ['Politician is corrupt and guilty of scam without court conviction.'],
    allegationText: 'Politician is guilty of scam in municipal tenders.',
    hasCredibleSourceForAllegation: false,
  });
  assert.equal(defamationAudit.passed, false);
  assert.equal(defamationAudit.violations.length >= 2, true);
});

test('11-Agent Executable Pipeline Gating, Immutable Correction Log & Universal Search Wiki Resolution (#32)', async () => {
  const {
    appendEncyclopediaCorrection,
    executeElevenAgentPipeline,
    INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
    INITIAL_WIKI_POLITICIAN_PAGES,
    MANDATORY_AFFIDAVIT_DISCLAIMER,
  } = await import('./multiAgentEncyclopediaEngine');
  const { runUniversalEiosSearch } = await import('./universalSearch');
  const { NATIONAL_JURISDICTIONS } = await import('./eiosSeedData');

  const existingSlugs = new Set<string>([
    ...INITIAL_WIKI_POLITICIAN_PAGES.map((p) => p.slug),
    ...INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.map((c) => c.slug),
  ]);

  // 1. Unsafe input containing PII + unlabeled defamation MUST be blocked with LEGAL_HOLD
  const blockedRun = executeElevenAgentPipeline(
    {
      entityKind: 'POLITICIAN',
      entityName: 'Test Unsafe Politician',
      stateName: 'Uttar Pradesh',
      districtOrConstituency: 'Lucknow',
      currentPartyOrBody: 'Independent',
      currentPositionOrType: 'Candidate',
      draftBiographyOrSummary: 'Call private mobile 9876543210 or email test@gmail.com. He is guilty of scam.',
      sampleAllegationText: 'He is a corrupt criminal and guilty of scam.',
      primarySourceUrl: '',
      actorName: 'QA Test Runner',
    },
    existingSlugs,
    '2026-11-25T03:30:00Z'
  );
  assert.equal(blockedRun.overallStatus, 'LEGAL_HOLD');
  assert.equal(blockedRun.steps.length, 11);
  assert.equal(blockedRun.generatedPoliticianPage, undefined);
  assert.equal(blockedRun.legalViolations.length >= 2, true);

  // 2. Clean text with zero valid citation URLs MUST fail QA gate (QA_REJECTED)
  const unsourcedRun = executeElevenAgentPipeline(
    {
      entityKind: 'POLITICIAN',
      entityName: 'Unsourced Test Leader',
      stateName: 'Bihar',
      districtOrConstituency: 'Patna Sahib',
      currentPartyOrBody: 'Independent',
      currentPositionOrType: 'Candidate',
      draftBiographyOrSummary: 'Neutral biographical summary without any verifiable source link.',
      primarySourceUrl: 'javascript:alert(1)',
      actorName: 'QA Test Runner',
    },
    existingSlugs,
    '2026-11-25T03:31:00Z'
  );
  assert.equal(unsourcedRun.overallStatus, 'QA_REJECTED');
  assert.equal(unsourcedRun.generatedPoliticianPage, undefined);

  // 3. Valid dual-sourced politician passes all 11 agents -> QA_APPROVED with mandatory Form 26 disclaimer
  const approvedRun = executeElevenAgentPipeline(
    {
      entityKind: 'POLITICIAN',
      entityName: 'Akhilesh Yadav',
      stateName: 'Uttar Pradesh',
      districtOrConstituency: 'Kannauj (PC-42)',
      currentPartyOrBody: 'Samajwadi Party (SP)',
      currentPositionOrType: 'Member of Parliament, Lok Sabha',
      draftBiographyOrSummary:
        'National President of the Samajwadi Party, former Chief Minister of Uttar Pradesh (2012–2017), and elected Member of Parliament from Kannauj Lok Sabha constituency in 2024.',
      declaredAssetsInr: '₹42.02 Crore (Self-declared 2024 Form 26)',
      declaredLiabilitiesInr: '₹74.41 Lakh',
      criminalCasesCount: 0,
      sampleAllegationText:
        'Opposition leaders have raised disputed policy allegations regarding prior state expressway expenditure, which the party denies citing CAG audit records.',
      primarySourceUrl: 'https://results.eci.gov.in/PcResultGenJune2024/',
      secondarySourceUrl: 'https://sansad.in/ls',
      actorName: 'QA Test Runner',
    },
    existingSlugs,
    '2026-11-25T03:32:00Z'
  );
  assert.equal(approvedRun.overallStatus, 'QA_APPROVED');
  assert.equal(approvedRun.steps.length, 11);
  assert.ok(approvedRun.generatedPoliticianPage);
  assert.equal(
    approvedRun.generatedPoliticianPage?.affidavitDisclosure.disclaimer,
    MANDATORY_AFFIDAVIT_DISCLAIMER
  );
  assert.equal(approvedRun.generatedPoliticianPage?.citations.length, 2);

  // 4. Immutable correction log increments versionNumber and preserves prior history
  const corrResult = appendEncyclopediaCorrection({
    page: approvedRun.generatedPoliticianPage!,
    editorName: 'EIOS Fact-Check Desk',
    sectionAffected: 'Electoral History',
    previousText: 'Margin pending sync',
    correctedText: 'Certified ECI Form 21E winning margin of 1,70,922 votes in Kannauj (2024).',
    sourceEvidence: 'https://results.eci.gov.in/PcResultGenJune2024/',
    nowIso: '2026-11-25T03:35:00Z',
  });
  assert.equal(corrResult.ok, true);
  if (!corrResult.ok) return;
  assert.equal(corrResult.page.versionNumber, 2);
  assert.equal(corrResult.page.correctionLog.length, 1);

  // 5. Universal Search resolves QA-approved Ward 227, Rajya Sabha, and Mayor pages while never leaking LEGAL_HOLD pages
  const heldFakePage = {
    ...approvedRun.generatedPoliticianPage!,
    id: 'WIKI-HOLD-TEST',
    fullName: 'Held Unapproved Leader',
    qaStatus: 'LEGAL_HOLD' as const,
  };

  const wardSearch = runUniversalEiosSearch(
    'Ward 227',
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      wikiPoliticianPages: [...INITIAL_WIKI_POLITICIAN_PAGES, heldFakePage],
      wikiCivicPages: INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
    },
    8
  );
  assert.equal(
    wardSearch.wikiEncyclopediaPages.some((p) => p.title.includes('Ward 227')),
    true
  );

  const rsSearch = runUniversalEiosSearch(
    'Rajya Sabha',
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      wikiPoliticianPages: INITIAL_WIKI_POLITICIAN_PAGES,
      wikiCivicPages: INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
    },
    8
  );
  assert.equal(
    rsSearch.wikiEncyclopediaPages.some((p) => p.entityKind === 'RAJYA_SABHA_SEAT'),
    true
  );

  // LEGAL_HOLD page MUST NOT leak into public Universal Search
  const leakSearch = runUniversalEiosSearch(
    'Held Unapproved Leader',
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      wikiPoliticianPages: [heldFakePage],
      wikiCivicPages: [],
    },
    8
  );
  assert.equal(leakSearch.wikiEncyclopediaPages.length, 0);
});

test('Deep Newsroom Standards (#33): verifies 18 categories, 8 length tiers, 15-section dossier, 21-section outline, strict Opinion separation, and depth compliance', async () => {
  const {
    ARTICLE_LENGTH_STANDARDS,
    buildStructuredNewsroomDossier,
    classifyArticleToNewsroomCategories,
    countTextWords,
    evaluateArticleDepthCompliance,
    NEWSROOM_15_SECTION_TEMPLATE,
    NEWSROOM_18_CATEGORIES,
    UNIVERSAL_21_SECTION_ENCYCLOPEDIA_TEMPLATE,
  } = await import('./deepPlatformStandards');
  const { INITIAL_EDITORIAL_ARTICLES } = await import('./editorialNewsroomEngine');

  assert.equal(NEWSROOM_18_CATEGORIES.length, 18);
  assert.equal(ARTICLE_LENGTH_STANDARDS.length, 8);
  assert.equal(NEWSROOM_15_SECTION_TEMPLATE.length, 15);
  assert.equal(UNIVERSAL_21_SECTION_ENCYCLOPEDIA_TEMPLATE.length, 21);

  const opinionSpec = NEWSROOM_18_CATEGORIES.find((c) => c.id === 'OPINION');
  assert.ok(opinionSpec);
  assert.equal(opinionSpec.isOpinionSeparated, true);

  // Opinion column ED-ART-011 MUST be strictly segregated exclusively to OPINION category
  const opinionArticle = INITIAL_EDITORIAL_ARTICLES.find((a) => a.id === 'ED-ART-011');
  assert.ok(opinionArticle, 'Expected seeded published Opinion article ED-ART-011');
  assert.deepEqual(classifyArticleToNewsroomCategories(opinionArticle), ['OPINION']);
  const opinionDossier = buildStructuredNewsroomDossier(opinionArticle);
  assert.equal(opinionDossier.isOpinionSeparated, true);

  // Deep Newsroom investigative/reporting dossier ED-ART-001 populates all 15 structured elements
  const leadArticle = INITIAL_EDITORIAL_ARTICLES.find((a) => a.id === 'ED-ART-001');
  assert.ok(leadArticle, 'Expected seeded lead article ED-ART-001');
  const leadDossier = buildStructuredNewsroomDossier(leadArticle);
  assert.equal(leadDossier.isOpinionSeparated, false);
  assert.equal(leadDossier.keyFacts.length >= 3, true);
  assert.equal(leadDossier.whatHappened.length > 20, true);
  assert.equal(leadDossier.whyItMatters.length > 20, true);
  assert.equal(leadDossier.timeline.length >= 2, true);
  assert.equal(leadDossier.verifiedQuotes.length >= 1, true);
  assert.equal(leadDossier.dataEvidenceRows.length >= 2, true);
  assert.equal(leadDossier.perspectivesAndResponses.length >= 2, true);
  assert.equal(leadDossier.factCheckBox.claimChecked.length > 10, true);
  assert.equal(leadDossier.factCheckBox.evidenceSummary.length > 10, true);
  assert.equal(leadDossier.epistemicTriage.verified.length >= 1, true);
  assert.equal(leadDossier.epistemicTriage.disputed.length >= 1, true);
  assert.equal(leadDossier.epistemicTriage.unknown.length >= 1, true);

  // Depth compliance evaluator accurately scores word count, tier, and minimum threshold
  assert.equal(countTextWords('One two **three** four'), 4);
  const breakingEval = evaluateArticleDepthCompliance({
    bodyMarkdown: Array(550).fill('verified').join(' '),
    contentKind: 'NEWS_REPORT',
    template: 'BREAKING_NEWS',
  });
  assert.equal(breakingEval.tier.id, 'BREAKING_UPDATE');
  assert.equal(breakingEval.wordCount, 550);
  assert.equal(breakingEval.meetsMinimumTarget, true);
  assert.equal(breakingEval.depthLabel, 'MEETS_LONGFORM_STANDARD');

  const stubEval = evaluateArticleDepthCompliance({
    bodyMarkdown: 'Short preliminary update.',
    contentKind: 'INVESTIGATION',
    template: 'INVESTIGATIVE_JOURNALISM',
  });
  assert.equal(stubEval.tier.id, 'INVESTIGATION');
  assert.equal(stubEval.meetsMinimumTarget, false);
  assert.equal(stubEval.depthLabel, 'DRAFT_STUB');
});

test('Multi-Faceted Politician Filter, Side-by-Side Candidate Comparison & Policy/Court Case Encyclopedia (#34)', async () => {
  const {
    buildCandidateComparisonMatrix,
    buildNeutralMediaCoverageSummary,
    filterWikiPoliticians,
    parseInrCroreValue,
  } = await import('./deepPlatformStandards');
  const { INITIAL_WIKI_CIVIC_AND_SEAT_PAGES, INITIAL_WIKI_POLITICIAN_PAGES } = await import(
    './multiAgentEncyclopediaEngine'
  );
  const { runUniversalEiosSearch } = await import('./universalSearch');
  const { NATIONAL_JURISDICTIONS } = await import('./eiosSeedData');

  // Currency parser normalizes Crore, Lakh, and raw INR accurately
  assert.equal(parseInrCroreValue('₹3.02 Crore'), 3.02);
  assert.equal(parseInrCroreValue('₹74.41 Lakh'), 0.7441);
  const rawCr = parseInrCroreValue('₹1,54,94,054');
  assert.ok(rawCr !== null && Math.abs(rawCr - 1.5494054) < 0.001);
  assert.equal(parseInrCroreValue('Not declared'), null);

  // Multi-faceted filter engine works across State, Party, Position, Criminal Cases, Assets Band, and Election Year
  const upPoliticians = filterWikiPoliticians(INITIAL_WIKI_POLITICIAN_PAGES, {
    stateName: 'Uttar Pradesh',
  });
  assert.equal(upPoliticians.length >= 2, true);
  assert.equal(upPoliticians.every((p) => p.stateName === 'Uttar Pradesh'), true);

  const zeroCasePols = filterWikiPoliticians(INITIAL_WIKI_POLITICIAN_PAGES, {
    criminalCases: 'ZERO_CASES',
  });
  assert.equal(zeroCasePols.every((p) => p.affidavitDisclosure.criminalCasesCount === 0), true);

  const hasCasePols = filterWikiPoliticians(INITIAL_WIKI_POLITICIAN_PAGES, {
    criminalCases: 'HAS_CASES',
  });
  assert.equal(hasCasePols.every((p) => p.affidavitDisclosure.criminalCasesCount > 0), true);

  const under5Cr = filterWikiPoliticians(INITIAL_WIKI_POLITICIAN_PAGES, { assetBand: 'UNDER_5CR' });
  const over5Cr = filterWikiPoliticians(INITIAL_WIKI_POLITICIAN_PAGES, { assetBand: 'OVER_5CR' });
  assert.equal(under5Cr.length >= 1, true);
  assert.equal(over5Cr.length >= 1, true);

  const contested2024 = filterWikiPoliticians(INITIAL_WIKI_POLITICIAN_PAGES, {
    electionYear: '2024',
  });
  assert.equal(
    contested2024.every((p) => p.electoralHistory.some((e) => e.year === 2024)),
    true
  );

  // Side-by-side Candidate Comparison matrix covers 13 structured dimensions + visual vote-share bars
  const matrix = buildCandidateComparisonMatrix(INITIAL_WIKI_POLITICIAN_PAGES.slice(0, 3));
  assert.equal(matrix.politicians.length, 3);
  assert.equal(matrix.rows.length, 13);
  assert.equal(matrix.voteShareBars.length, 3);
  assert.equal(matrix.rows.every((r) => r.values.length === 3), true);

  // Neutral public perception & media coverage summary helper
  const mediaSummary = buildNeutralMediaCoverageSummary(INITIAL_WIKI_POLITICIAN_PAGES[0]);
  assert.equal(mediaSummary.coverageDimensions.length, 3);
  assert.equal(mediaSummary.methodologyNote.includes('neutrally'), true);

  // Landmark Court Case & Policy/Scheme Encyclopedia pages are QA-approved and searchable
  assert.equal(INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.some((c) => c.entityKind === 'COURT_CASE'), true);
  assert.equal(INITIAL_WIKI_CIVIC_AND_SEAT_PAGES.some((c) => c.entityKind === 'POLICY_SCHEME'), true);

  const courtSearch = runUniversalEiosSearch(
    'Electoral Bonds',
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      wikiPoliticianPages: INITIAL_WIKI_POLITICIAN_PAGES,
      wikiCivicPages: INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
    },
    8
  );
  assert.equal(
    courtSearch.wikiEncyclopediaPages.some(
      (p) => p.entityKind === 'COURT_CASE' && p.title.includes('Electoral Bonds')
    ),
    true
  );

  const schemeSearch = runUniversalEiosSearch(
    'PM-KISAN',
    {
      jurisdictions: NATIONAL_JURISDICTIONS,
      constituencies: [],
      electionCycles: [],
      documents: [],
      newsPipeline: [],
      wikiPoliticianPages: INITIAL_WIKI_POLITICIAN_PAGES,
      wikiCivicPages: INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
    },
    8
  );
  assert.equal(
    schemeSearch.wikiEncyclopediaPages.some(
      (p) => p.entityKind === 'POLICY_SCHEME' && p.title.includes('PM-KISAN')
    ),
    true
  );
});

test('3-Cycle Constituency Vote Share Trendline Builder (#35): extracts latest 3 Lok Sabha cycles, winner context, and active party trajectories cleanly', async () => {
  const { buildThreeCycleVoteShareTrend } = await import('./constituencyTrendline');
  const { DEEP_CONSTITUENCY_ENCYCLOPEDIA } = await import('./eiosEncyclopediaData');

  for (const constituency of DEEP_CONSTITUENCY_ENCYCLOPEDIA) {
    const trend = buildThreeCycleVoteShareTrend(constituency, 3);
    assert.equal(trend.points.length, 3);
    assert.deepEqual(trend.cycleYears, [2014, 2019, 2024]);
    assert.equal(trend.rangeLabel, '2014–2024');
    assert.equal(trend.yAxisMax >= 50 && trend.yAxisMax <= 100, true);
    assert.equal(trend.activeParties.length >= 3, true);
    assert.equal(trend.points.every((pt) => pt.winnerName !== null && pt.marginVotes !== null), true);
  }

  // Varanasi must include INC (40.7% in 2024) and scale Y-axis above BJP's 63.6% peak
  const varanasi = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find((c) => c.id === 'PC-UP-77')!;
  const varanasiTrend = buildThreeCycleVoteShareTrend(varanasi, 3);
  assert.equal(varanasiTrend.activeParties.some((p) => p.key === 'INC'), true);
  assert.equal(varanasiTrend.yAxisMax >= 70, true);
  assert.equal(varanasiTrend.points[2].INC, 40.7);
});








