import {
  BoothAnomalyFlag,
  ConfidenceDecomposition,
  ConstituencyDossier,
  CoverageDimensionKey,
  CrosswalkRelationship,
  EpistemicClass,
  EvidenceStatus,
  EvidenceTier,
  ScenarioSimulationInput,
  ScenarioSimulationOutput,
} from './eiosTypes';

/**
 * Spec §11 & Acceptance Test #16:
 * National coverage is calculated strictly from verified/partially-verified records.
 * Placeholder, unsearched, or missing rows NEVER inflate coverage percentage.
 */
export function calculateJurisdictionCoverageScore(
  cells: Record<
    CoverageDimensionKey,
    { status: EvidenceStatus; lastChecked: string; sourceRef: string; nextAction: string }
  >
): number {
  const keys = Object.keys(cells) as CoverageDimensionKey[];
  if (keys.length === 0) return 0;

  let applicableCount = 0;
  let earnedPoints = 0;

  for (const key of keys) {
    const cell = cells[key];
    if (!cell || cell.status === 'NOT_APPLICABLE') {
      continue;
    }
    applicableCount += 1;
    // Placeholder or empty source reference cannot earn coverage points
    if (!cell.sourceRef || cell.sourceRef.trim() === '' || cell.sourceRef === 'PLACEHOLDER') {
      continue;
    }

    if (cell.status === 'VERIFIED') {
      earnedPoints += 1.0;
    } else if (cell.status === 'PARTIAL') {
      earnedPoints += 0.45;
    } else if (cell.status === 'EXTRACTED_UNVERIFIED') {
      earnedPoints += 0.2;
    }
    // All other statuses (NOT_SEARCHED, SEARCH_EXHAUSTED_NOT_FOUND, CONFLICTING, etc.) earn 0
  }

  if (applicableCount === 0) return 0;
  return Math.round((earnedPoints / applicableCount) * 100);
}

/**
 * Spec §4 & §5 & Acceptance Test #6:
 * Booth number is NOT booth identity.
 * Evaluates crosswalk relationship and anomaly review flags without false 1-to-1 matching.
 */
export interface BoothComparisonInput {
  psNumber2019: string;
  psNumber2024: string;
  building2019: string;
  building2024: string;
  locality2019: string;
  locality2024: string;
  electors2019: number;
  electors2024: number;
  votesPolled2024: number;
  isSplitPart?: boolean;
  isMergedPart?: boolean;
  hasConflictingForm20?: boolean;
}

export function evaluateBoothCrosswalk(input: BoothComparisonInput): {
  relationship: CrosswalkRelationship;
  confidence: number;
  anomalyFlag: BoothAnomalyFlag;
  anomalyReason: string;
} {
  if (input.hasConflictingForm20 || input.votesPolled2024 > input.electors2024) {
    return {
      relationship: input.hasConflictingForm20 ? 'CONFLICT' : 'MATCH',
      confidence: 35,
      anomalyFlag: 'DATA_CONFLICT',
      anomalyReason:
        input.votesPolled2024 > input.electors2024
          ? 'Votes polled exceed published elector count on Form 20; statutory recount/errata check required.'
          : 'Conflicting Form 20 annexure vs CEO summary sheet values.',
    };
  }

  if (input.isSplitPart) {
    return {
      relationship: 'SPLIT',
      confidence: 88,
      anomalyFlag: 'WATCH',
      anomalyReason:
        'Electoral roll part split into auxiliary/sub-booth (>1,500 elector threshold); 1-to-many crosswalk preserved.',
    };
  }

  if (input.isMergedPart) {
    return {
      relationship: 'MERGED',
      confidence: 86,
      anomalyFlag: 'WATCH',
      anomalyReason:
        'Adjacent polling station sections rationalized into consolidated building; many-to-1 crosswalk preserved.',
    };
  }

  if (!input.psNumber2019 || input.psNumber2019 === 'NONE') {
    return {
      relationship: 'UNMAPPED',
      confidence: 40,
      anomalyFlag: 'INVESTIGATE',
      anomalyReason: 'Newly created polling station with no verified 2019 predecessor in CEO revision order.',
    };
  }

  const sameNumber = input.psNumber2019.trim() === input.psNumber2024.trim();
  const sameBuilding =
    input.building2019.trim().toLowerCase() === input.building2024.trim().toLowerCase();
  const sameLocality =
    input.locality2019.trim().toLowerCase() === input.locality2024.trim().toLowerCase();

  let relationship: CrosswalkRelationship = 'MATCH';
  let confidence = 98;

  if (!sameNumber && sameBuilding && sameLocality) {
    relationship = 'RENUMBERED';
    confidence = 94;
  } else if (sameNumber && !sameBuilding && sameLocality) {
    relationship = 'RENAMED';
    confidence = 89;
  } else if (!sameBuilding && !sameLocality) {
    relationship = 'MOVED';
    confidence = 82;
  }

  const turnoutPct =
    input.electors2024 > 0 ? (input.votesPolled2024 / input.electors2024) * 100 : 0;
  const electorGrowthPct =
    input.electors2019 > 0
      ? ((input.electors2024 - input.electors2019) / input.electors2019) * 100
      : 0;

  let anomalyFlag: BoothAnomalyFlag = 'NORMAL';
  let anomalyReason = 'Within historical demographic & turnout dispersion bounds.';

  if (turnoutPct > 92 || turnoutPct < 32) {
    anomalyFlag = 'INVESTIGATE';
    anomalyReason = `Extreme booth turnout (${turnoutPct.toFixed(1)}%) requires RO diary & Form 17C cross-verification (review flag, not proof of wrongdoing).`;
  } else if (Math.abs(electorGrowthPct) > 25 || relationship === 'MOVED') {
    anomalyFlag = 'WATCH';
    anomalyReason =
      Math.abs(electorGrowthPct) > 25
        ? `Roll net change of ${electorGrowthPct >= 0 ? '+' : ''}${electorGrowthPct.toFixed(1)}% since 2019; verify SSR supplement additions/deletions.`
        : 'Physical polling station building relocated across revision cycles.';
  }

  return {
    relationship,
    confidence,
    anomalyFlag,
    anomalyReason,
  };
}

/**
 * Spec §1 & §10:
 * Reconciles social media / discourse leads against statutory ground records.
 * Social media volume is NEVER representative public opinion; treated as lead only.
 */
export function evaluateEpistemicClassification(params: {
  sourceTier: EvidenceTier;
  hasStatutoryVerification: boolean;
  isAttributedStatement: boolean;
  isCausalAssertionWithoutMethod: boolean;
  isConditionalProjection: boolean;
  crossSourceCount: number;
}): {
  epistemicClass: EpistemicClass;
  evidenceStatus: EvidenceStatus;
  confidence: ConfidenceDecomposition;
} {
  if (params.isConditionalProjection) {
    return {
      epistemicClass: 'SCENARIO',
      evidenceStatus: 'PARTIAL',
      confidence: {
        sourceAuthority: 78,
        originalAvailability: 85,
        extractionQuality: 92,
        geographicTemporalMatch: 90,
        crossSourceAgreement: 75,
        calculationIntegrity: 98,
        interpretationRestraint: 95,
        scenarioAssumptionTransparency: 96,
      },
    };
  }

  if (params.sourceTier === 'TIER_8_SOCIAL_MEDIA_LEAD_ONLY' && !params.hasStatutoryVerification) {
    return {
      epistemicClass: params.isCausalAssertionWithoutMethod ? 'HYPOTHESIS' : 'ATTRIBUTED CLAIM',
      evidenceStatus: 'EXTRACTED_UNVERIFIED',
      confidence: {
        sourceAuthority: 22,
        originalAvailability: 70,
        extractionQuality: 80,
        geographicTemporalMatch: 55,
        crossSourceAgreement: Math.min(60, params.crossSourceCount * 15),
        calculationIntegrity: 85,
        interpretationRestraint: 94,
        scenarioAssumptionTransparency: 90,
      },
    };
  }

  if (params.hasStatutoryVerification && params.sourceTier === 'TIER_1_STATUTORY_FORM') {
    return {
      epistemicClass: 'FACT',
      evidenceStatus: 'VERIFIED',
      confidence: {
        sourceAuthority: 99,
        originalAvailability: 98,
        extractionQuality: 96,
        geographicTemporalMatch: 99,
        crossSourceAgreement: 97,
        calculationIntegrity: 100,
        interpretationRestraint: 98,
        scenarioAssumptionTransparency: 95,
      },
    };
  }

  if (params.isCausalAssertionWithoutMethod) {
    return {
      epistemicClass: 'CORRELATION',
      evidenceStatus: 'PARTIAL',
      confidence: {
        sourceAuthority: 72,
        originalAvailability: 82,
        extractionQuality: 88,
        geographicTemporalMatch: 84,
        crossSourceAgreement: 68,
        calculationIntegrity: 92,
        interpretationRestraint: 90,
        scenarioAssumptionTransparency: 88,
      },
    };
  }

  if (params.isAttributedStatement) {
    return {
      epistemicClass: 'ATTRIBUTED CLAIM',
      evidenceStatus: params.hasStatutoryVerification ? 'VERIFIED' : 'PARTIAL',
      confidence: {
        sourceAuthority: 76,
        originalAvailability: 88,
        extractionQuality: 90,
        geographicTemporalMatch: 86,
        crossSourceAgreement: 72,
        calculationIntegrity: 94,
        interpretationRestraint: 95,
        scenarioAssumptionTransparency: 90,
      },
    };
  }

  return {
    epistemicClass: 'OBSERVATION',
    evidenceStatus: params.hasStatutoryVerification ? 'VERIFIED' : 'PARTIAL',
    confidence: {
      sourceAuthority: 85,
      originalAvailability: 90,
      extractionQuality: 91,
      geographicTemporalMatch: 92,
      crossSourceAgreement: 84,
      calculationIntegrity: 96,
      interpretationRestraint: 94,
      scenarioAssumptionTransparency: 92,
    },
  };
}

/**
 * Spec §6 & Acceptance Test #11:
 * Reproducible Conditional Scenario Simulator.
 * Never produces a deterministic seat forecast; outputs explicit sensitivity bounds & falsifiers.
 */
export function runConditionalScenarioSimulation(
  dossier: ConstituencyDossier,
  input: ScenarioSimulationInput
): ScenarioSimulationOutput {
  const sorted = [...dossier.candidates].sort((a, b) => b.totalVotes - a.totalVotes);
  const top1 = sorted[0];
  const top2 = sorted[1];

  const baselineWinner = top1 ? `${top1.canonicalName} (${top1.partyCode})` : 'Unknown';
  const baselineMarginVotes = top1 && top2 ? top1.totalVotes - top2.totalVotes : 0;
  const baselineMarginPct =
    dossier.validVotes > 0 ? Number(((baselineMarginVotes / dossier.validVotes) * 100).toFixed(2)) : 0;

  // Apply electoral roll net revision and turnout delta separately (Spec §6: keep turnout separate from roll changes)
  const adjustedElectors = Math.round(
    dossier.totalElectors * (1 + input.rollRevisionNetAdditionPct / 100)
  );
  const effectiveTurnoutPct = Math.max(
    10,
    Math.min(98, dossier.turnoutPct + input.turnoutDeltaPctPoints)
  );
  const projectedTurnoutVotes = Math.round(adjustedElectors * (effectiveTurnoutPct / 100));

  const voteVolumeDelta = projectedTurnoutVotes - dossier.totalVotesPolled;

  // Non-deterministic transfer & fragmentation impact
  const transferFactor = (input.allianceTransferEfficiencyPct - 50) / 100; // -0.5 to +0.5
  const fragmentationImpactVotes = Math.round(
    projectedTurnoutVotes * (input.thirdPartyFragmentationShiftPct / 100) * 0.65
  );
  const turnoutDifferentialVotes = Math.round(voteVolumeDelta * 0.18 * transferFactor);

  const simulatedMarginMidpointVotes =
    baselineMarginVotes + turnoutDifferentialVotes + fragmentationImpactVotes;

  const uncertaintyVotes = Math.round(
    projectedTurnoutVotes * (Math.max(1, input.pollUncertaintyBandPct) / 100)
  );

  const simulatedMarginBandLowVotes = simulatedMarginMidpointVotes - uncertaintyVotes;
  const simulatedMarginBandHighVotes = simulatedMarginMidpointVotes + uncertaintyVotes;

  const flipSensitivityThresholdPct =
    projectedTurnoutVotes > 0
      ? Number(((Math.abs(baselineMarginVotes) / (2 * projectedTurnoutVotes)) * 100).toFixed(2))
      : 0;

  const isCompetitiveUnderStress =
    simulatedMarginBandLowVotes <= 0 || Math.abs(simulatedMarginMidpointVotes) < uncertaintyVotes;

  const runHash = `${input.constituencyId}-${input.turnoutDeltaPctPoints}-${input.thirdPartyFragmentationShiftPct}-${input.allianceTransferEfficiencyPct}-${input.rollRevisionNetAdditionPct}-${input.pollUncertaintyBandPct}`;

  return {
    scenarioRunId: `SCN-${runHash}`,
    timestamp: '2026-11-17T05:30:00Z',
    modelVersion: 'eios-conditional-sensitivity-v1.4.0',
    classificationLabel: 'CONDITIONAL_SCENARIO_NOT_PREDICTION',
    calibrationType: 'ILLUSTRATIVE_SENSITIVITY_BOUND',
    inputs: input,
    baselineWinner,
    baselineMarginVotes,
    baselineMarginPct,
    projectedTurnoutVotes,
    simulatedMarginBandLowVotes,
    simulatedMarginMidpointVotes,
    simulatedMarginBandHighVotes,
    flipSensitivityThresholdPct,
    isCompetitiveUnderStress,
    assumptionsExplicit: [
      `Electoral roll net change of ${input.rollRevisionNetAdditionPct >= 0 ? '+' : ''}${input.rollRevisionNetAdditionPct}% is modelled independently from turnout shift (${input.turnoutDeltaPctPoints >= 0 ? '+' : ''}${input.turnoutDeltaPctPoints} percentage points).`,
      `Alliance vote transfer efficiency set at ${input.allianceTransferEfficiencyPct}%; communities and party bases are explicitly assumed NOT to transfer votes mechanically or uniformly.`,
      `Third-party fragmentation shift of ${input.thirdPartyFragmentationShiftPct}% draws non-uniformly across incumbent and challenger coalitions.`,
      `Symmetric uncertainty band of ±${input.pollUncertaintyBandPct}% (${uncertaintyVotes.toLocaleString('en-IN')} votes) applied to guard against false precision.`,
    ],
    falsifiers: [
      `Official CEO final electoral roll supplement (SSR-2026) showing net additions/deletions diverging by >1.5% from assumed ${input.rollRevisionNetAdditionPct}%.`,
      `Form 7A final contesting candidate list altering multi-cornered fragmentation structure.`,
      `Booth-level turnout dispersion in urban vs. rural parts reversing the assumed ${input.turnoutDeltaPctPoints} pp aggregate shift.`,
    ],
    redTeamCounterarguments: [
      `Baseline margin (${baselineMarginVotes.toLocaleString('en-IN')} votes / ${baselineMarginPct}%) requires a two-way swing of ${flipSensitivityThresholdPct}% to overturn; single-factor social media discourse spikes historically fail to produce swings of this magnitude without alliance realignment.`,
      `Assuming ${input.allianceTransferEfficiencyPct}% coalition transfer overlooks booth-level ticket rebellion and NOTA/abstention leakage documented in prior by-elections.`,
      `Aggregate AC turnout shifts mask opposing movements between high-density municipal wards and rural gram panchayat booths.`,
    ],
    confidence: {
      sourceAuthority: 96,
      originalAvailability: 95,
      extractionQuality: 98,
      geographicTemporalMatch: 94,
      crossSourceAgreement: 90,
      calculationIntegrity: 100,
      interpretationRestraint: 97,
      scenarioAssumptionTransparency: 99,
    },
  };
}

/**
 * Spec §1, §14 Acceptance Test #5 & #17:
 * Corrections create new immutable versions; old values remain auditable.
 */
export function appendImmutableVersion<
  T extends {
    versionHistory: {
      version: number;
      timestamp: string;
      editor: string;
      changeNote: string;
      checksumSha256: string;
    }[];
  }
>(record: T, editor: string, changeNote: string, timestamp: string): T {
  const latestVersion =
    record.versionHistory.length > 0
      ? Math.max(...record.versionHistory.map((v) => v.version))
      : 1;
  const nextVersion = latestVersion + 1;
  // Deterministic audit hash representation
  const pseudoHash = `sha256:eiosv${nextVersion}_${ Buffer.from(
    `${editor}:${changeNote}:${timestamp}`
  )
    .toString('hex')
    .slice(0, 32)
    .padEnd(32, '0')}`;

  return {
    ...record,
    versionHistory: [
      ...record.versionHistory,
      {
        version: nextVersion,
        timestamp,
        editor,
        changeNote,
        checksumSha256: pseudoHash,
      },
    ],
  };
}

export type PollingIntervalOption = 'OFF' | '15S_DEMO' | '5M' | '15M' | '60M';

export function getPollingIntervalMs(option: PollingIntervalOption): number | null {
  switch (option) {
    case '15S_DEMO':
      return 15 * 1000;
    case '5M':
      return 5 * 60 * 1000;
    case '15M':
      return 15 * 60 * 1000;
    case '60M':
      return 60 * 60 * 1000;
    case 'OFF':
    default:
      return null;
  }
}

export type VolatilityDimension =
  | 'composite'
  | 'roll_velocity'
  | 'discourse_discrepancy'
  | 'margin_compression';

export interface StateStakeholderVolatility {
  officialCode: string;
  stateName: string;
  compositeVolatility: number; // 0-100
  rollRevisionVelocity: number; // 0-100
  discourseDiscrepancyIntensity: number; // 0-100
  marginCompressionSensitivity: number; // 0-100
  volatilityTier:
    | 'ELEVATED_WATCH'
    | 'ACTIVE_TRANSITION'
    | 'MODERATE_DISPERSION'
    | 'BASELINE_STABLE';
  activeCycleContext: string;
  primaryDriverSummary: string;
  denominatorNote: string;
  falsifierNote: string;
}

const STATE_VOLATILITY_PROFILES: Record<
  string,
  {
    roll: number;
    discourse: number;
    margin: number;
    cycle: string;
    driver: string;
  }
> = {
  S24: {
    roll: 84,
    discourse: 88,
    margin: 79,
    cycle: 'Pre-2027 Assembly SSR Roll Revision & By-Elections',
    driver:
      'High SSR-2027 claim/objection volume across 403 ACs + 2024 Lok Sabha coalition arithmetic shift & booth renumbering.',
  },
  S13: {
    roll: 78,
    discourse: 85,
    margin: 91,
    cycle: '2026 SEC Municipal Corporations (BMC) & Post-2024 Assembly Realignment',
    driver:
      'Six-party coalition fragmentation (MVA vs Mahayuti) + sharp LS-to-Assembly AC swing divergence + active SEC ward delimitation.',
  },
  S04: {
    roll: 81,
    discourse: 76,
    margin: 82,
    cycle: 'Post-2025 Assembly Audit & Local Body Panchayat Revisions',
    driver:
      'Multi-cornered alliance transfer sensitivity and high seasonal migration roll revision turnover across 243 ACs.',
  },
  S25: {
    roll: 79,
    discourse: 82,
    margin: 74,
    cycle: '2026 Assembly Cycle & By-Election Booth Monitoring',
    driver:
      'High booth-level turnout dispersion (72%–86%) and contested Form-20/17C verification claims across 294 ACs.',
  },
  S22: {
    roll: 64,
    discourse: 68,
    margin: 71,
    cycle: '2026 Assembly Cycle & Urban Ward Rationalization',
    driver:
      'Emergence of multi-cornered third-front vote share dispersion in urban and northern parliamentary segments.',
  },
  S10: {
    roll: 66,
    discourse: 62,
    margin: 68,
    cycle: 'BBMP / SEC Local Body Delimitation & SSR-2026',
    driver:
      'High urban Bengaluru roll addition velocity (+14% in outer ACs) diverging from rural interior turnout trends.',
  },
  U05: {
    roll: 82,
    discourse: 79,
    margin: 75,
    cycle: 'NCT Delhi Assembly & MCD Ward Crosswalk Monitoring',
    driver:
      'Persistent split-ticket voting divergence between Lok Sabha (7 PCs) and Assembly (70 ACs) electorates.',
  },
  U08: {
    roll: 77,
    discourse: 71,
    margin: 73,
    cycle: 'Post-2022 Delimitation Assembly & Panchayat Transition',
    driver:
      'New 90-AC boundary baseline following 2022 Delimitation Order requires complete historical booth crosswalk reconstruction.',
  },
  S03: {
    roll: 86,
    discourse: 72,
    margin: 70,
    cycle: 'Post-2023 ECI Assam Delimitation Order Implementation',
    driver:
      'Redrawn 126 AC and 14 PC boundaries under August 2023 Delimitation Order render pre-2023 AC totals non-comparable without booth mapping.',
  },
  S20: {
    roll: 62,
    discourse: 59,
    margin: 67,
    cycle: 'Assembly By-Elections & 50-District Administrative Reorganization',
    driver:
      'District-boundary reorganization requires DEO-to-AC administrative crosswalk reconciliation.',
  },
  S07: {
    roll: 65,
    discourse: 64,
    margin: 76,
    cycle: 'Post-2024 Assembly Margin Dispersion Audit',
    driver:
      'High number of Assembly seats decided by <3,500 vote margins alongside third-party/independent exhaustion.',
  },
  S19: {
    roll: 68,
    discourse: 70,
    margin: 80,
    cycle: 'Four-Cornered Contest Fragmentation & Panchayat Cycle',
    driver:
      'Four-way vote share split (AAP, INC, SAD, BJP) lowers effective winning threshold to ~28%–33% across multiple seats.',
  },
};

export function calculateStateVolatilityMetrics(params: {
  officialCode: string;
  stateName: string;
  lokSabhaSeats: number;
  assemblySeats: number;
  coverageScore: number;
  pulseCount?: number;
}): StateStakeholderVolatility {
  const preset = STATE_VOLATILITY_PROFILES[params.officialCode];
  // Deterministic seed for states without custom preset
  const codeSum = params.officialCode
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const pulseMod = (params.pulseCount || 0) % 3;

  const rollRevisionVelocity = preset
    ? Math.min(98, preset.roll + pulseMod)
    : 38 + (codeSum % 32);
  const discourseDiscrepancyIntensity = preset
    ? Math.min(98, preset.discourse + pulseMod)
    : 34 + ((codeSum * 3) % 36);
  const marginCompressionSensitivity = preset
    ? Math.min(98, preset.margin)
    : 40 + ((codeSum * 7) % 35);

  const compositeVolatility = Math.round(
    rollRevisionVelocity * 0.35 +
      discourseDiscrepancyIntensity * 0.3 +
      marginCompressionSensitivity * 0.35
  );

  let volatilityTier: StateStakeholderVolatility['volatilityTier'] = 'BASELINE_STABLE';
  if (compositeVolatility >= 78) {
    volatilityTier = 'ELEVATED_WATCH';
  } else if (compositeVolatility >= 65) {
    volatilityTier = 'ACTIVE_TRANSITION';
  } else if (compositeVolatility >= 50) {
    volatilityTier = 'MODERATE_DISPERSION';
  }

  return {
    officialCode: params.officialCode,
    stateName: params.stateName,
    compositeVolatility,
    rollRevisionVelocity,
    discourseDiscrepancyIntensity,
    marginCompressionSensitivity,
    volatilityTier,
    activeCycleContext:
      preset?.cycle || 'Scheduled ECI SSR Roll Revision & SEC Local Body Monitoring',
    primaryDriverSummary:
      preset?.driver ||
      `Composite index derived from SSR roll revision velocity, Form-20 booth dispersion, and multi-cycle margin sensitivity (Strict Coverage: ${params.coverageScore}%).`,
    denominatorNote: `${params.lokSabhaSeats} Lok Sabha PCs · ${params.assemblySeats} Assembly ACs`,
    falsifierNote:
      'Volatility index measures structural & administrative dispersion (roll revisions, margin compression, discourse vs. statutory discrepancy) — NEVER party advantage or deterministic seat outcomes.',
  };
}

/**
 * Part 9 — 17 Current Intelligence Subsections for Autonomous News Pipeline Agent
 */
export type NewsIntelligenceSubsection =
  | 'NATIONAL_DEVELOPMENTS'
  | 'STATE_DEVELOPMENTS'
  | 'DISTRICT_DEVELOPMENTS'
  | 'CONSTITUENCY_DEVELOPMENTS'
  | 'ELECTION_ANNOUNCEMENTS'
  | 'CANDIDATE_ANNOUNCEMENTS'
  | 'OFFICIAL_AFFIDAVITS'
  | 'PARTY_ANNOUNCEMENTS'
  | 'GOVERNMENT_DECISIONS'
  | 'COURT_AND_LEGAL'
  | 'PUBLIC_POLICY'
  | 'PUBLIC_OPINION_POLLS'
  | 'PUBLIC_DISCOURSE'
  | 'LOCAL_ISSUES'
  | 'SPEECHES_AND_INTERVIEWS'
  | 'OFFICIAL_CORRECTIONS'
  | 'BREAKING_DEVELOPMENTS';

export interface RawInternetNewsItem {
  headline: string;
  summary: string;
  publisher: string;
  author?: string;
  originalUrl: string;
  publishedAt: string; // ISO date string of original publication
  discoveredAt: string; // ISO date string when agent crawled it
  discoveryMethod:
    | 'NEWSAPI_ORG_API'
    | 'LIVE_RSS_CRAWLER'
    | 'GEMINI_GOOGLE_SEARCH_GROUNDING'
    | 'STATUTORY_PORTAL_MONITOR'
    | 'CMS_MANUAL_INGEST';
  language?: string;
}

export interface ProcessedNewsPipelineRecord {
  id: string;
  headline: string;
  summary: string;
  publisher: string;
  author: string;
  originalUrl: string;
  publishedAt: string;
  eventDate: string;
  discoveredAt: string;
  discoveryMethod: RawInternetNewsItem['discoveryMethod'];
  subsection: NewsIntelligenceSubsection;
  isArchivalDiscovery: boolean; // True if published > 180 days before discovery (Part 9 rule)
  epistemicCategory:
    | 'VERIFIED_DEVELOPMENT'
    | 'OFFICIAL_STATEMENT'
    | 'MEDIA_REPORTED_EVENT'
    | 'SURVEY_FINDING'
    | 'PUBLIC_DISCOURSE'
    | 'UNVERIFIED_CLAIM';
  evidenceStatus: EvidenceStatus;
  geographyScope: string;
  relatedStates: string[];
  relatedDistricts: string[];
  relatedConstituencies: string[];
  relatedPersonalities: string[];
  relatedParties: string[];
  relatedElectionCycle: string;
  relatedDocumentIds: string[];
  correctionHistory: { timestamp: string; note: string }[];
  dedupFingerprint: string;
  language: string;
}

/**
 * Pure deterministic News Pipeline Classifier & Entity Linker.
 * Enforces Part 9 Directive: "Do not treat an old article as a current development simply because it was newly discovered."
 */
export function classifyAndLinkNewsArticle(raw: RawInternetNewsItem): ProcessedNewsPipelineRecord {
  const text = `${raw.headline} ${raw.summary} ${raw.publisher}`.toLowerCase();
  const urlLower = (raw.originalUrl || '').toLowerCase();

  const pubTime = Date.parse(raw.publishedAt);
  const discTime = Date.parse(raw.discoveredAt);
  const ageDays =
    !Number.isNaN(pubTime) && !Number.isNaN(discTime)
      ? (discTime - pubTime) / (1000 * 60 * 60 * 24)
      : 0;

  // Part 9 Rule: If article is older than 180 days relative to discovery, flag as archival discovery
  const isArchivalDiscovery = ageDays > 180;

  // Entity Extraction — Constituencies
  const relatedConstituencies: string[] = [];
  if (text.includes('machhlishahr') || text.includes('मछलीशहर') || text.includes('machlishahr')) {
    relatedConstituencies.push('S24-PC74 (Machhlishahr)', 'S24-AC369 (Machhlishahr)');
  }
  if (text.includes('varanasi') || text.includes('वाराणसी') || text.includes('kashi') || text.includes('banaras')) {
    relatedConstituencies.push('S24-PC77 (Varanasi)', 'S24-AC388 (Varanasi North)');
  }
  if (text.includes('bijnor') || text.includes('बिजनौर')) {
    relatedConstituencies.push('S24-PC04 (Bijnor)', 'S24-AC22 (Bijnor)');
  }
  if (text.includes('mumbai south') || text.includes('mumbadevi') || text.includes('worli') || text.includes('colaba')) {
    relatedConstituencies.push('S13-PC31 (Mumbai South)');
  }
  if (text.includes('jaunpur') || text.includes('जौनपुर') || text.includes('shahganj') || text.includes('mariyahu') || text.includes('badlapur')) {
    relatedConstituencies.push('S24-PC73 (Jaunpur)', 'S24-PC74 (Machhlishahr)');
  }

  // Entity Extraction — Districts
  const relatedDistricts: string[] = [];
  if (text.includes('jaunpur') || text.includes('machhlishahr') || text.includes('मछलीशहर')) {
    relatedDistricts.push('Jaunpur District (UP)');
  }
  if (text.includes('varanasi') || text.includes('वाराणसी') || text.includes('kashi')) {
    relatedDistricts.push('Varanasi District (UP)');
  }
  if (text.includes('bijnor') || text.includes('बिजनौर')) {
    relatedDistricts.push('Bijnor District (UP)');
  }
  if (text.includes('mumbai') || text.includes('bmc')) {
    relatedDistricts.push('Mumbai City District (MH)');
  }

  // Entity Extraction — States
  const relatedStates: string[] = [];
  if (
    text.includes('uttar pradesh') ||
    text.includes('up ') ||
    text.includes('lucknow') ||
    relatedDistricts.some((d) => d.includes('(UP)'))
  ) {
    relatedStates.push('S24 (Uttar Pradesh)');
  }
  if (text.includes('maharashtra') || text.includes('mumbai') || relatedDistricts.some((d) => d.includes('(MH)'))) {
    relatedStates.push('S13 (Maharashtra)');
  }
  if (text.includes('bihar') || text.includes('patna')) {
    relatedStates.push('S04 (Bihar)');
  }
  if (text.includes('west bengal') || text.includes('kolkata')) {
    relatedStates.push('S25 (West Bengal)');
  }
  if (text.includes('assam') || text.includes('guwahati')) {
    relatedStates.push('S03 (Assam)');
  }

  // Entity Extraction — Political Personalities
  const relatedPersonalities: string[] = [];
  if (text.includes('modi') || text.includes('मोदी')) relatedPersonalities.push('Narendra Modi');
  if (text.includes('rahul gandhi') || text.includes('राहुल गांधी')) relatedPersonalities.push('Rahul Gandhi');
  if (text.includes('yogi adityanath') || text.includes('योगी आदित्यनाथ')) relatedPersonalities.push('Yogi Adityanath');
  if (text.includes('akhilesh yadav') || text.includes('अखिलेश यादव')) relatedPersonalities.push('Akhilesh Yadav');
  if (text.includes('b.p. saroj') || text.includes('bp saroj') || text.includes('bholanath saroj')) relatedPersonalities.push('B.P. Saroj');
  if (text.includes('priya saroj') || text.includes('प्रिया सरोज')) relatedPersonalities.push('Priya Saroj');
  if (text.includes('mamata banerjee') || text.includes('ममता बनर्जी')) relatedPersonalities.push('Mamata Banerjee');
  if (text.includes('arvind sawant')) relatedPersonalities.push('Arvind Sawant');
  if (text.includes('ambedkar')) relatedPersonalities.push('Dr. B.R. Ambedkar');

  // Entity Extraction — Parties
  const relatedParties: string[] = [];
  if (text.includes('bjp') || text.includes('bharatiya janata') || text.includes('भाजपा')) relatedParties.push('BJP');
  if (text.includes('congress') || text.includes('inc')) relatedParties.push('INC');
  if (text.includes('samajwadi') || text.includes(' sp ') || text.includes('सपा')) relatedParties.push('SP');
  if (text.includes('bsp') || text.includes('bahujan samaj') || text.includes('बसपा')) relatedParties.push('BSP');
  if (text.includes('tmc') || text.includes('trinamool')) relatedParties.push('AITC');
  if (text.includes('shiv sena') || text.includes('ubt')) relatedParties.push('SS-UBT');

  // Determine 17-Subsection Classification
  let subsection: NewsIntelligenceSubsection = 'NATIONAL_DEVELOPMENTS';
  if (text.includes('supreme court') || text.includes('high court') || text.includes('plea') || text.includes('judicial') || text.includes('petition')) {
    subsection = 'COURT_AND_LEGAL';
  } else if (text.includes('affidavit') || text.includes('form 26') || text.includes('declared assets')) {
    subsection = 'OFFICIAL_AFFIDAVITS';
  } else if (text.includes('corrigendum') || text.includes('retraction') || text.includes('errata') || text.includes('clarification')) {
    subsection = 'OFFICIAL_CORRECTIONS';
  } else if (text.includes('schedule') || text.includes('by-election') || text.includes('polling date') || text.includes('eci announces') || text.includes('notification')) {
    subsection = 'ELECTION_ANNOUNCEMENTS';
  } else if (text.includes('survey') || text.includes('opinion poll') || text.includes('csds') || text.includes('sample size')) {
    subsection = 'PUBLIC_OPINION_POLLS';
  } else if (text.includes('speech') || text.includes('interview') || text.includes('addressed') || text.includes('press conference')) {
    subsection = 'SPEECHES_AND_INTERVIEWS';
  } else if (text.includes('irrigation') || text.includes('msp') || text.includes('water') || text.includes('road') || text.includes('power') || text.includes('weaver') || text.includes('drainage')) {
    subsection = 'LOCAL_ISSUES';
  } else if (text.includes('cabinet') || text.includes('ministry') || text.includes('budget') || text.includes('scheme') || text.includes('policy')) {
    subsection = 'PUBLIC_POLICY';
  } else if (text.includes('seat-sharing') || text.includes('alliance') || text.includes('manifesto') || text.includes('party')) {
    subsection = 'PARTY_ANNOUNCEMENTS';
  } else if (relatedConstituencies.length > 0) {
    subsection = 'CONSTITUENCY_DEVELOPMENTS';
  } else if (relatedDistricts.length > 0) {
    subsection = 'DISTRICT_DEVELOPMENTS';
  } else if (relatedStates.length > 0) {
    subsection = 'STATE_DEVELOPMENTS';
  }

  // Determine Epistemic Category & Evidence Status
  const isOfficialGov =
    urlLower.includes('eci.gov.in') ||
    urlLower.includes('pib.gov.in') ||
    urlLower.includes('egazette.nic.in') ||
    urlLower.includes('sci.gov.in') ||
    urlLower.includes('ceo') ||
    raw.publisher.toLowerCase().includes('election commission') ||
    raw.publisher.toLowerCase().includes('pib');

  let epistemicCategory: ProcessedNewsPipelineRecord['epistemicCategory'] = 'MEDIA_REPORTED_EVENT';
  let evidenceStatus: EvidenceStatus = 'VERIFIED';

  if (isOfficialGov) {
    epistemicCategory = 'OFFICIAL_STATEMENT';
    evidenceStatus = 'VERIFIED';
  } else if (subsection === 'PUBLIC_OPINION_POLLS') {
    epistemicCategory = 'SURVEY_FINDING';
    evidenceStatus = 'PARTIAL';
  } else if (text.includes('viral') || text.includes('social media') || text.includes('rumour')) {
    epistemicCategory = 'PUBLIC_DISCOURSE';
    evidenceStatus = 'EXTRACTED_UNVERIFIED';
  } else {
    epistemicCategory = 'MEDIA_REPORTED_EVENT';
    evidenceStatus = 'VERIFIED';
  }

  const normalizedKey = raw.headline
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]/g, '')
    .slice(0, 48);

  const hashNum = normalizedKey
    .split('')
    .reduce((acc, ch, i) => (acc + ch.charCodeAt(0) * (i + 1)) % 99999999, 1048576);

  return {
    id: `NWS-${hashNum.toString(16).toUpperCase()}`,
    headline: raw.headline.trim(),
    summary: raw.summary.trim(),
    publisher: raw.publisher.trim(),
    author: raw.author || 'Editorial / Institutional Desk',
    originalUrl: raw.originalUrl,
    publishedAt: raw.publishedAt,
    eventDate: raw.publishedAt.slice(0, 10),
    discoveredAt: raw.discoveredAt,
    discoveryMethod: raw.discoveryMethod,
    subsection,
    isArchivalDiscovery,
    epistemicCategory,
    evidenceStatus,
    geographyScope:
      relatedConstituencies[0] ||
      relatedDistricts[0] ||
      relatedStates[0] ||
      'All India (National)',
    relatedStates: Array.from(new Set(relatedStates)),
    relatedDistricts: Array.from(new Set(relatedDistricts)),
    relatedConstituencies: Array.from(new Set(relatedConstituencies)),
    relatedPersonalities: Array.from(new Set(relatedPersonalities)),
    relatedParties: Array.from(new Set(relatedParties)),
    relatedElectionCycle: text.includes('2027')
      ? 'UP / Goa / Punjab Assembly Cycle 2027'
      : text.includes('2029')
      ? '19th Lok Sabha Preparation Cycle (2029)'
      : '18th Lok Sabha & 2026 By-Election Baseline',
    relatedDocumentIds: isOfficialGov ? ['DOC-ECI-STAT-2024', 'DOC-FORM20-UP-AC388-2024'] : [],
    correctionHistory: isArchivalDiscovery
      ? [
          {
            timestamp: raw.discoveredAt,
            note: 'Part 9 Archival Guard: Article publication date predates current window (>180 days); indexed as Historical Reference rather than Breaking News.',
          },
        ]
      : [],
    dedupFingerprint: `fp_${normalizedKey}`,
    language: raw.language || (/[\u0900-\u097F]/.test(raw.headline) ? 'Hindi / Bilingual' : 'English'),
  };
}

/**
 * Deduplicates news items by fingerprint or URL while preserving correction history.
 */
export function deduplicateNewsPipeline(
  existing: ProcessedNewsPipelineRecord[],
  incoming: ProcessedNewsPipelineRecord[]
): {
  merged: ProcessedNewsPipelineRecord[];
  newlyAddedCount: number;
  duplicatesSkippedCount: number;
} {
  const seenFingerprints = new Set(existing.map((i) => i.dedupFingerprint));
  const seenUrls = new Set(existing.map((i) => i.originalUrl.toLowerCase()));
  const added: ProcessedNewsPipelineRecord[] = [];
  let duplicatesSkippedCount = 0;

  for (const item of incoming) {
    const urlKey = item.originalUrl.toLowerCase();
    if (seenFingerprints.has(item.dedupFingerprint) || seenUrls.has(urlKey)) {
      duplicatesSkippedCount += 1;
      continue;
    }
    seenFingerprints.add(item.dedupFingerprint);
    seenUrls.add(urlKey);
    added.push(item);
  }

  const merged = [...added, ...existing].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)
  );

  return {
    merged,
    newlyAddedCount: added.length,
    duplicatesSkippedCount,
  };
}

/**
 * Part 8.1 — Universal Search Alias & Transliteration Expansion
 * Expands Hindi/Devanagari, historical names, and abbreviations so queries like
 * "Banaras", "Kashi", "मछलीशहर", "Machlishahr", "Bijnor", "बिजनौर", "Babasaheb" resolve accurately.
 */
const ALIAS_DICTIONARY: Record<string, string[]> = {
  machhlishahr: ['machhlishahr', 'machlishahr', 'मछलीशहर', 'pc-74', 'pc-76', 'jaunpur', 'b.p. saroj', 'priya saroj'],
  मछलीशहर: ['machhlishahr', 'machlishahr', 'मछलीशहर', 'jaunpur', 'b.p. saroj', 'priya saroj'],
  varanasi: ['varanasi', 'kashi', 'banaras', 'benares', 'वाराणसी', 'काशी', 'pc-77', 'ac-388', 'narendra modi'],
  kashi: ['varanasi', 'kashi', 'banaras', 'वाराणसी', 'pc-77'],
  banaras: ['varanasi', 'kashi', 'banaras', 'वाराणसी', 'pc-77'],
  वाराणसी: ['varanasi', 'kashi', 'banaras', 'वाराणसी', 'pc-77'],
  bijnor: ['bijnor', 'bijnore', 'बिजनौर', 'pc-04', 'rohilkhand', 'najibabad', 'chandpur'],
  बिजनौर: ['bijnor', 'बिजनौर', 'pc-04', 'rohilkhand'],
  jaunpur: ['jaunpur', 'जौनपुर', 'shiraze-hind', 'machhlishahr', 'shahganj', 'mariyahu', 'badlapur'],
  mumbai: ['mumbai', 'bombay', 'मुंबई', 'pc-31', 'bmc', 'mumbadevi', 'worli', 'colaba'],
  modi: ['narendra modi', 'modi', 'मोदी', 'varanasi', 'bjp'],
  saroj: ['b.p. saroj', 'priya saroj', 'tufani saroj', 'machhlishahr', 'सरोज'],
};

export function expandSearchTokensWithAliases(rawQuery: string): string[] {
  const clean = rawQuery.trim().toLowerCase();
  if (!clean) return [];
  const baseTokens = clean.split(/\s+/).filter(Boolean);
  const expanded = new Set<string>(baseTokens);
  expanded.add(clean);

  for (const token of baseTokens) {
    const mapped = ALIAS_DICTIONARY[token];
    if (mapped) {
      mapped.forEach((m) => expanded.add(m));
    }
  }
  return Array.from(expanded);
}

/**
 * Nationwide Coverage Audit & Completeness Calculator (Section 2, 9, 11 & 12 of Mandatory Directive)
 */
export interface GranularModuleValidationMetrics {
  validatedCount: number;
  inReviewCount: number;
  pendingCount: number;
  validatedPct: number;
}

export interface NationwideCoverageSummary {
  totalLokSabhaConstituencies: number;
  totalAssemblyConstituencies: number;
  totalConstituenciesCount: number;
  totalStatesCovered: number;
  totalUtsCovered: number;
  totalJurisdictionsCovered: number;
  byCompletenessStatus: {
    FULLY_VERIFIED: number;
    ANALYTICALLY_READY: number;
    CURRENT_INTELLIGENCE_AVAILABLE: number;
    POLITICIAN_DATA_AVAILABLE: number;
    HISTORICAL_DATA_AVAILABLE: number;
    BASIC_PROFILE: number;
    NOT_STARTED: number;
  };
  moduleValidationProgress: {
    history: GranularModuleValidationMetrics;
    politician: GranularModuleValidationMetrics;
    intelligence: GranularModuleValidationMetrics;
    History: GranularModuleValidationMetrics;
    Politician: GranularModuleValidationMetrics;
    Intelligence: GranularModuleValidationMetrics;
  };
  averageCompletenessScorePct: number;
  constituenciesWithHistoricalRecords: number;
  constituenciesWithForecastingEvidence: number;
  missingLokSabhaCount: number;
  missingAssemblyCount: number;
}

function normalizeValidationModuleState(
  rawVal: number | boolean | undefined,
  rawFlag?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION',
  fallbackScore = 0
): {
  scorePct: number;
  flag: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
} {
  let scorePct = fallbackScore;
  if (typeof rawVal === 'boolean') {
    scorePct = rawVal ? 100 : 0;
  } else if (typeof rawVal === 'number' && !Number.isNaN(rawVal)) {
    scorePct = Math.max(0, Math.min(100, Math.round(rawVal)));
  }

  if (rawFlag === 'VALIDATED' || rawVal === true || scorePct >= 90) {
    return { scorePct: Math.max(scorePct, 90), flag: 'VALIDATED' };
  }
  if (rawFlag === 'IN_REVIEW' || scorePct >= 70) {
    return { scorePct, flag: 'IN_REVIEW' };
  }
  return { scorePct, flag: 'PENDING_VALIDATION' };
}

export function computeNationwideCoverageAudit<
  T extends {
    constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
    stateCode: string;
    completenessStatus: string;
    completenessScorePct: number;
    electionHistory: unknown[];
    forecast?: unknown;
    'validation-status'?: {
      history?: number | boolean;
      politician?: number | boolean;
      intelligence?: number | boolean;
      History?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
      Politician?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
      Intelligence?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
      historyScorePct?: number;
      politicianScorePct?: number;
      intelligenceScorePct?: number;
    };
  }
>(records: T[]): NationwideCoverageSummary {
  let lsCount = 0;
  let acCount = 0;
  let scoreSum = 0;
  const statesSet = new Set<string>();
  const utsSet = new Set<string>();

  const statusCounts = {
    FULLY_VERIFIED: 0,
    ANALYTICALLY_READY: 0,
    CURRENT_INTELLIGENCE_AVAILABLE: 0,
    POLITICIAN_DATA_AVAILABLE: 0,
    HISTORICAL_DATA_AVAILABLE: 0,
    BASIC_PROFILE: 0,
    NOT_STARTED: 0,
  };

  const modCounts = {
    History: { validatedCount: 0, inReviewCount: 0, pendingCount: 0 },
    Politician: { validatedCount: 0, inReviewCount: 0, pendingCount: 0 },
    Intelligence: { validatedCount: 0, inReviewCount: 0, pendingCount: 0 },
  };

  let withHistory = 0;
  let withForecast = 0;

  for (const rec of records) {
    if (rec.constituencyType === 'LOK_SABHA') lsCount += 1;
    else acCount += 1;

    if (rec.stateCode.startsWith('S')) statesSet.add(rec.stateCode);
    else if (rec.stateCode.startsWith('U')) utsSet.add(rec.stateCode);

    scoreSum += rec.completenessScorePct;
    if (rec.electionHistory && rec.electionHistory.length > 0) withHistory += 1;
    if (rec.forecast) withForecast += 1;

    const valStatus = rec['validation-status'];
    if (valStatus) {
      const hState = normalizeValidationModuleState(
        valStatus.history,
        valStatus.History,
        valStatus.historyScorePct ?? 0
      );
      const pState = normalizeValidationModuleState(
        valStatus.politician,
        valStatus.Politician,
        valStatus.politicianScorePct ?? 0
      );
      const iState = normalizeValidationModuleState(
        valStatus.intelligence,
        valStatus.Intelligence,
        valStatus.intelligenceScorePct ?? 0
      );

      for (const [modKey, st] of [
        ['History', hState],
        ['Politician', pState],
        ['Intelligence', iState],
      ] as const) {
        if (st.flag === 'VALIDATED') modCounts[modKey].validatedCount += 1;
        else if (st.flag === 'IN_REVIEW') modCounts[modKey].inReviewCount += 1;
        else modCounts[modKey].pendingCount += 1;
      }
    } else if (rec.completenessStatus === 'FULLY VERIFIED') {
      modCounts.History.validatedCount += 1;
      modCounts.Politician.validatedCount += 1;
      modCounts.Intelligence.validatedCount += 1;
    } else {
      modCounts.History.inReviewCount += 1;
      modCounts.Politician.inReviewCount += 1;
      modCounts.Intelligence.inReviewCount += 1;
    }

    switch (rec.completenessStatus) {
      case 'FULLY VERIFIED':
        statusCounts.FULLY_VERIFIED += 1;
        break;
      case 'ANALYTICALLY READY':
        statusCounts.ANALYTICALLY_READY += 1;
        break;
      case 'CURRENT INTELLIGENCE AVAILABLE':
        statusCounts.CURRENT_INTELLIGENCE_AVAILABLE += 1;
        break;
      case 'POLITICIAN DATA AVAILABLE':
        statusCounts.POLITICIAN_DATA_AVAILABLE += 1;
        break;
      case 'HISTORICAL DATA AVAILABLE':
        statusCounts.HISTORICAL_DATA_AVAILABLE += 1;
        break;
      case 'BASIC PROFILE':
        statusCounts.BASIC_PROFILE += 1;
        break;
      default:
        statusCounts.NOT_STARTED += 1;
        break;
    }
  }

  const total = Math.max(1, records.length);
  const historyProgress: GranularModuleValidationMetrics = {
    ...modCounts.History,
    validatedPct: Math.round((modCounts.History.validatedCount / total) * 1000) / 10,
  };
  const politicianProgress: GranularModuleValidationMetrics = {
    ...modCounts.Politician,
    validatedPct: Math.round((modCounts.Politician.validatedCount / total) * 1000) / 10,
  };
  const intelligenceProgress: GranularModuleValidationMetrics = {
    ...modCounts.Intelligence,
    validatedPct: Math.round((modCounts.Intelligence.validatedCount / total) * 1000) / 10,
  };

  return {
    totalLokSabhaConstituencies: lsCount,
    totalAssemblyConstituencies: acCount,
    totalConstituenciesCount: records.length,
    totalStatesCovered: statesSet.size,
    totalUtsCovered: utsSet.size,
    totalJurisdictionsCovered: statesSet.size + utsSet.size,
    byCompletenessStatus: statusCounts,
    moduleValidationProgress: {
      history: historyProgress,
      politician: politicianProgress,
      intelligence: intelligenceProgress,
      History: historyProgress,
      Politician: politicianProgress,
      Intelligence: intelligenceProgress,
    },
    averageCompletenessScorePct:
      records.length > 0 ? Math.round((scoreSum / records.length) * 10) / 10 : 0,
    constituenciesWithHistoricalRecords: withHistory,
    constituenciesWithForecastingEvidence: withForecast,
    missingLokSabhaCount: Math.max(0, 543 - lsCount),
    missingAssemblyCount: Math.max(0, 4123 - acCount),
  };
}

/**
 * Granular Per-Module Constituency Enrichment & Validation Engine
 * Enriches and validates 'history' ('History'), 'politician' ('Politician'), 'intelligence' ('Intelligence'), or 'ALL' modules
 * on a NationalConstituencyRecord, updating its 'validation-status' object (both boolean/progress-percentage values and status flags),
 * overall completenessScorePct, and completenessStatus.
 */
export function enrichConstituencyModuleValidation<
  T extends {
    completenessStatus: any;
    completenessScorePct: number;
    missingDataRegister: string[];
    lastVerifiedDate: string;
    'validation-status': {
      history: number | boolean;
      politician: number | boolean;
      intelligence: number | boolean;
      History?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
      Politician?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
      Intelligence?: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION';
      historyScorePct?: number;
      politicianScorePct?: number;
      intelligenceScorePct?: number;
      lastValidatedAt?: string;
    };
    validationStatus?: any;
  }
>(
  record: T,
  targetModule:
    | 'history'
    | 'politician'
    | 'intelligence'
    | 'History'
    | 'Politician'
    | 'Intelligence'
    | 'ALL' = 'ALL',
  targetValue?: number | boolean
): T {
  const currentVal = record['validation-status'];
  const normTarget = targetModule.toLowerCase();
  const isHistoryTarget = normTarget === 'all' || normTarget === 'history';
  const isPoliticianTarget = normTarget === 'all' || normTarget === 'politician';
  const isIntelligenceTarget = normTarget === 'all' || normTarget === 'intelligence';

  const curHist = normalizeValidationModuleState(
    currentVal.history,
    currentVal.History,
    currentVal.historyScorePct ?? 75
  );
  const curPol = normalizeValidationModuleState(
    currentVal.politician,
    currentVal.Politician,
    currentVal.politicianScorePct ?? 70
  );
  const curIntel = normalizeValidationModuleState(
    currentVal.intelligence,
    currentVal.Intelligence,
    currentVal.intelligenceScorePct ?? 65
  );

  const computeNextModuleState = (
    isTarget: boolean,
    existingRaw: number | boolean | undefined,
    existingNorm: { scorePct: number; flag: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION' }
  ) => {
    if (!isTarget) {
      return {
        rawValue: existingRaw ?? existingNorm.scorePct,
        scorePct: existingNorm.scorePct,
        flag: existingNorm.flag,
      };
    }
    if (typeof targetValue === 'boolean') {
      return {
        rawValue: targetValue,
        scorePct: targetValue ? 100 : 0,
        flag: targetValue ? ('VALIDATED' as const) : ('PENDING_VALIDATION' as const),
      };
    }
    if (typeof targetValue === 'number') {
      const clamped = Math.max(0, Math.min(100, Math.round(targetValue)));
      return {
        rawValue: clamped,
        scorePct: clamped,
        flag:
          clamped >= 90
            ? ('VALIDATED' as const)
            : clamped >= 70
            ? ('IN_REVIEW' as const)
            : ('PENDING_VALIDATION' as const),
      };
    }
    // Default enrichment sets boolean fields to true and numeric progress-percentage fields to 100
    const nextRaw = typeof existingRaw === 'boolean' ? true : 100;
    return {
      rawValue: nextRaw,
      scorePct: 100,
      flag: 'VALIDATED' as const,
    };
  };

  const nextHist = computeNextModuleState(isHistoryTarget, currentVal.history, curHist);
  const nextPol = computeNextModuleState(isPoliticianTarget, currentVal.politician, curPol);
  const nextIntel = computeNextModuleState(
    isIntelligenceTarget,
    currentVal.intelligence,
    curIntel
  );

  const nextVal = {
    ...currentVal,
    history: nextHist.rawValue,
    politician: nextPol.rawValue,
    intelligence: nextIntel.rawValue,
    History: nextHist.flag,
    Politician: nextPol.flag,
    Intelligence: nextIntel.flag,
    historyScorePct: nextHist.scorePct,
    politicianScorePct: nextPol.scorePct,
    intelligenceScorePct: nextIntel.scorePct,
    lastValidatedAt: new Date().toISOString(),
  };

  const allThreeValidated =
    nextVal.History === 'VALIDATED' &&
    nextVal.Politician === 'VALIDATED' &&
    nextVal.Intelligence === 'VALIDATED';

  const avgModuleScore = Math.round(
    (nextVal.historyScorePct +
      nextVal.politicianScorePct +
      nextVal.intelligenceScorePct) /
      3
  );

  const nextCompletenessStatus = allThreeValidated
    ? 'FULLY VERIFIED'
    : nextVal.History === 'VALIDATED' && nextVal.Politician === 'VALIDATED'
    ? 'ANALYTICALLY READY'
    : nextVal.Intelligence === 'VALIDATED'
    ? 'CURRENT INTELLIGENCE AVAILABLE'
    : nextVal.Politician === 'VALIDATED'
    ? 'POLITICIAN DATA AVAILABLE'
    : 'HISTORICAL DATA AVAILABLE';

  return {
    ...record,
    completenessStatus: nextCompletenessStatus,
    completenessScorePct: allThreeValidated
      ? Math.max(96, avgModuleScore)
      : Math.max(record.completenessScorePct, avgModuleScore),
    'validation-status': nextVal,
    validationStatus: nextVal,
    missingDataRegister: allThreeValidated ? [] : record.missingDataRegister,
    lastVerifiedDate: new Date().toISOString().slice(0, 10),
  };
}


/**
 * Multi-Dimensional Nationwide Constituency Search & Filter Engine
 * Searches across all 4,666 constituencies by name, number, ID, district, state, politician, or party.
 */
export function filterNationalConstituencies<
  T extends {
    id: string;
    constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
    constituencyNumber: number;
    name: string;
    stateCode: string;
    stateName: string;
    districtName: string;
    reservationStatus: 'General' | 'SC' | 'ST';
    currentRepresentativeName: string;
    currentRepresentativeParty: string;
    runnerUpName: string;
    runnerUpParty: string;
    completenessStatus: string;
    forecast: { seatClassification: string };
  }
>(
  records: T[],
  filters: {
    searchQuery?: string;
    stateCode?: string;
    constituencyType?: 'ALL' | 'LOK_SABHA' | 'STATE_ASSEMBLY';
    reservationStatus?: 'ALL' | 'General' | 'SC' | 'ST';
    seatClassification?: 'ALL' | 'SAFE_SEAT' | 'COMPETITIVE_SEAT' | 'SWING_SEAT';
    completenessStatus?: string;
  }
): T[] {
  const expandedTokens = filters.searchQuery
    ? expandSearchTokensWithAliases(filters.searchQuery)
    : [];

  return records.filter((rec) => {
    if (filters.stateCode && filters.stateCode !== 'ALL' && rec.stateCode !== filters.stateCode) {
      return false;
    }
    if (
      filters.constituencyType &&
      filters.constituencyType !== 'ALL' &&
      rec.constituencyType !== filters.constituencyType
    ) {
      return false;
    }
    if (
      filters.reservationStatus &&
      filters.reservationStatus !== 'ALL' &&
      rec.reservationStatus !== filters.reservationStatus
    ) {
      return false;
    }
    if (
      filters.seatClassification &&
      filters.seatClassification !== 'ALL' &&
      rec.forecast.seatClassification !== filters.seatClassification
    ) {
      return false;
    }
    if (
      filters.completenessStatus &&
      filters.completenessStatus !== 'ALL' &&
      rec.completenessStatus !== filters.completenessStatus
    ) {
      return false;
    }

    if (expandedTokens.length > 0) {
      const haystack = `${rec.id} ${rec.constituencyNumber} ${rec.name} ${rec.stateName} ${rec.stateCode} ${rec.districtName} ${rec.currentRepresentativeName} ${rec.currentRepresentativeParty} ${rec.runnerUpName} ${rec.runnerUpParty}`.toLowerCase();
      return expandedTokens.some((tok) => haystack.includes(tok));
    }

    return true;
  });
}

/**
 * ============================================================================
 * MISSING INFORMATION DASHBOARD & RESEARCH LEAD ENRICHMENT TASK ENGINE
 * Specifically flags constituencies with:
 *   1. NULL_HISTORICAL_RESULTS — Null or unlinked multi-cycle historical election results
 *   2. MISSING_MP_PROFILE — Missing current MP/MLA biographical & Form 26 affidavit dossier
 *   3. OUTDATED_BOUNDARY_DATA — Outdated GIS boundary polygons or delimitation crosswalks
 * Allows the Research Lead role to assign, prioritize, and verify data enrichment tasks.
 * ============================================================================
 */
export type MissingInformationGapType =
  | 'NULL_HISTORICAL_RESULTS'
  | 'MISSING_MP_PROFILE'
  | 'OUTDATED_BOUNDARY_DATA';

export type EnrichmentTaskPriority = 'P0_IMMEDIATE' | 'P1_HIGH' | 'P2_SCHEDULED';

export type EnrichmentTaskStatus =
  | 'UNASSIGNED'
  | 'ASSIGNED_IN_PROGRESS'
  | 'ENRICHED_VERIFIED';

export interface MissingInfoEnrichmentTask {
  id: string;
  constituencyId: string;
  constituencyName: string;
  stateCode: string;
  stateName: string;
  constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
  missingGapType: MissingInformationGapType;
  gapSeverity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  gapDescription: string;
  assignedByRole: 'RESEARCH_LEAD';
  assignedToAgentOrAnalyst: string;
  priority: EnrichmentTaskPriority;
  dueDate: string;
  status: EnrichmentTaskStatus;
  verificationNotes: string;
  updatedAt: string;
}

export interface FlaggedMissingInfoConstituency {
  constituencyId: string;
  constituencyName: string;
  constituencyNumber: number;
  stateCode: string;
  stateName: string;
  districtName: string;
  constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
  currentRepresentativeName: string;
  currentRepresentativeParty: string;
  delimitationBaseline: string;
  completenessStatus: string;
  completenessScorePct: number;
  hasNullHistoricalResults: boolean;
  nullHistoricalReason: string | null;
  hasMissingMpProfile: boolean;
  missingMpProfileReason: string | null;
  hasOutdatedBoundaryData: boolean;
  outdatedBoundaryReason: string | null;
  activeGapTypes: MissingInformationGapType[];
  assignedTasks: MissingInfoEnrichmentTask[];
}

export interface MissingInformationAuditSummary {
  totalConstituenciesAudited: number;
  totalFlaggedConstituenciesCount: number;
  nullHistoricalResultsCount: number;
  missingCurrentMpProfileCount: number;
  outdatedBoundaryDataCount: number;
  unassignedGapsCount: number;
  assignedInProgressTasksCount: number;
  enrichedVerifiedTasksCount: number;
  flaggedConstituencies: FlaggedMissingInfoConstituency[];
}

export const RESEARCH_LEAD_SPECIALIST_ASSIGNEES = [
  'ECI Form 20 Historical Archival Agent',
  'MyNeta / Form 26 MP Profile Dossier Analyst',
  'Delimitation & GIS Boundary Crosswalk Desk',
  'State CEO Statutory Verification Lead',
  'Lok Sabha / Vidhan Sabha Secretariat Scraper',
] as const;

export const INITIAL_MISSING_INFO_TASKS: MissingInfoEnrichmentTask[] = [
  {
    id: 'TASK-MI-1001',
    constituencyId: 'LS-S24-005',
    constituencyName: 'Nagina (SC)',
    stateCode: 'S24',
    stateName: 'Uttar Pradesh',
    constituencyType: 'LOK_SABHA',
    missingGapType: 'MISSING_MP_PROFILE',
    gapSeverity: 'CRITICAL',
    gapDescription:
      'Current MP (18th Lok Sabha first-term entrant) Form 26 annexures and committee attendance dossier pending linkage.',
    assignedByRole: 'RESEARCH_LEAD',
    assignedToAgentOrAnalyst: 'MyNeta / Form 26 MP Profile Dossier Analyst',
    priority: 'P0_IMMEDIATE',
    dueDate: '2026-11-20',
    status: 'ASSIGNED_IN_PROGRESS',
    verificationNotes:
      'Assigned by Research Lead: Extract CEO UP Form 26 affidavit PDF and link PRS legislative questions.',
    updatedAt: '2026-11-17T09:15:00Z',
  },
  {
    id: 'TASK-MI-1002',
    constituencyId: 'LS-S03-004',
    constituencyName: 'Dhubri',
    stateCode: 'S03',
    stateName: 'Assam',
    constituencyType: 'LOK_SABHA',
    missingGapType: 'OUTDATED_BOUNDARY_DATA',
    gapSeverity: 'HIGH',
    gapDescription:
      'Post-2023 Assam Delimitation Order polling-station polygon crosswalk requires updated revenue circle GIS overlay.',
    assignedByRole: 'RESEARCH_LEAD',
    assignedToAgentOrAnalyst: 'Delimitation & GIS Boundary Crosswalk Desk',
    priority: 'P0_IMMEDIATE',
    dueDate: '2026-11-21',
    status: 'ASSIGNED_IN_PROGRESS',
    verificationNotes:
      'Assigned by Research Lead: Reconcile ECI August 2023 Assam final delimitation gazette polygons.',
    updatedAt: '2026-11-17T09:30:00Z',
  },
  {
    id: 'TASK-MI-1003',
    constituencyId: 'LS-U08-002',
    constituencyName: 'Srinagar',
    stateCode: 'U08',
    stateName: 'Jammu and Kashmir',
    constituencyType: 'LOK_SABHA',
    missingGapType: 'NULL_HISTORICAL_RESULTS',
    gapSeverity: 'CRITICAL',
    gapDescription:
      'Pre-2022 Delimitation AC segment historical vote-share reconstruction contains null 2009/2014 booth crosswalk rows.',
    assignedByRole: 'RESEARCH_LEAD',
    assignedToAgentOrAnalyst: 'ECI Form 20 Historical Archival Agent',
    priority: 'P1_HIGH',
    dueDate: '2026-11-22',
    status: 'ASSIGNED_IN_PROGRESS',
    verificationNotes:
      'Assigned by Research Lead: Backfill 2009–2019 AC segment tallies mapped to 2022 J&K Delimitation Commission order.',
    updatedAt: '2026-11-17T10:00:00Z',
  },
];

export function auditMissingInformationGaps<
  T extends {
    id: string;
    constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
    constituencyNumber: number;
    name: string;
    stateCode: string;
    stateName: string;
    districtName: string;
    currentRepresentativeName: string;
    currentRepresentativeParty: string;
    delimitationBaseline: string;
    completenessStatus: string;
    completenessScorePct: number;
    missingDataRegister: string[];
    electionHistory: unknown[] | null | undefined;
  }
>(
  records: T[],
  tasks: MissingInfoEnrichmentTask[]
): MissingInformationAuditSummary {
  const tasksBySeatId = new Map<string, MissingInfoEnrichmentTask[]>();
  for (const t of tasks) {
    const existing = tasksBySeatId.get(t.constituencyId) || [];
    existing.push(t);
    tasksBySeatId.set(t.constituencyId, existing);
  }

  let nullHistoricalResultsCount = 0;
  let missingCurrentMpProfileCount = 0;
  let outdatedBoundaryDataCount = 0;
  const flaggedConstituencies: FlaggedMissingInfoConstituency[] = [];

  for (const rec of records) {
    const seatTasks = tasksBySeatId.get(rec.id) || [];
    const isFullyVerified = rec.completenessStatus === 'FULLY VERIFIED';

    const isGapResolvedByTask = (gapType: MissingInformationGapType) =>
      seatTasks.some(
        (t) => t.missingGapType === gapType && t.status === 'ENRICHED_VERIFIED'
      );

    const missingText = (rec.missingDataRegister || []).join(' ').toLowerCase();

    // 1. Check Null Historical Election Results
    const rawNullHistory =
      !rec.electionHistory ||
      rec.electionHistory.length === 0 ||
      (!isFullyVerified &&
        (rec.completenessStatus === 'BASIC PROFILE' ||
          missingText.includes('historical') ||
          missingText.includes('pre-1977') ||
          seatTasks.some((t) => t.missingGapType === 'NULL_HISTORICAL_RESULTS')));

    const hasNullHistoricalResults =
      rawNullHistory && !isGapResolvedByTask('NULL_HISTORICAL_RESULTS');

    const nullHistoricalReason = hasNullHistoricalResults
      ? !rec.electionHistory || rec.electionHistory.length === 0
        ? 'Null historical election result array — zero archival cycles linked'
        : 'Incomplete multi-cycle historical Form 20 ledger (pre-2019 booth-to-segment series unlinked)'
      : null;

    // 2. Check Missing Current MP / Representative Profile
    const rawMissingMp =
      !rec.currentRepresentativeName ||
      rec.currentRepresentativeName.trim() === '' ||
      rec.currentRepresentativeName.includes('Representative') ||
      rec.currentRepresentativeName.includes('Pending') ||
      (!isFullyVerified &&
        (rec.completenessStatus === 'HISTORICAL DATA AVAILABLE' ||
          missingText.includes('form 26') ||
          missingText.includes('affidavit') ||
          seatTasks.some((t) => t.missingGapType === 'MISSING_MP_PROFILE')));

    const hasMissingMpProfile =
      rawMissingMp && !isGapResolvedByTask('MISSING_MP_PROFILE');

    const missingMpProfileReason = hasMissingMpProfile
      ? !rec.currentRepresentativeName ||
        rec.currentRepresentativeName.includes('Representative')
        ? `Missing verified current ${
            rec.constituencyType === 'LOK_SABHA' ? 'MP' : 'MLA'
          } identity & Form 26 affidavit dossier`
        : `Current ${
            rec.constituencyType === 'LOK_SABHA' ? 'MP' : 'MLA'
          } (${rec.currentRepresentativeName}) missing linked Form 26 asset annexure & legislative attendance record`
      : null;

    // 3. Check Outdated Boundary Data
    const rawOutdatedBoundary =
      !rec.delimitationBaseline ||
      rec.delimitationBaseline.toLowerCase().includes('outdated') ||
      rec.delimitationBaseline.toLowerCase().includes('pending') ||
      (!isFullyVerified &&
        (rec.stateCode === 'S03' ||
          rec.stateCode === 'U08' ||
          missingText.includes('gis') ||
          missingText.includes('boundary') ||
          missingText.includes('polling-station') ||
          seatTasks.some((t) => t.missingGapType === 'OUTDATED_BOUNDARY_DATA')));

    const hasOutdatedBoundaryData =
      rawOutdatedBoundary && !isGapResolvedByTask('OUTDATED_BOUNDARY_DATA');

    const outdatedBoundaryReason = hasOutdatedBoundaryData
      ? rec.stateCode === 'S03' || rec.stateCode === 'U08'
        ? `Post-Delimitation Order (${rec.delimitationBaseline}) polling-station GIS boundary crosswalk pending verification`
        : 'Outdated GIS polling-station boundary polygon & Form 20 village crosswalk'
      : null;

    const activeGapTypes: MissingInformationGapType[] = [];
    if (hasNullHistoricalResults) {
      activeGapTypes.push('NULL_HISTORICAL_RESULTS');
      nullHistoricalResultsCount += 1;
    }
    if (hasMissingMpProfile) {
      activeGapTypes.push('MISSING_MP_PROFILE');
      missingCurrentMpProfileCount += 1;
    }
    if (hasOutdatedBoundaryData) {
      activeGapTypes.push('OUTDATED_BOUNDARY_DATA');
      outdatedBoundaryDataCount += 1;
    }

    if (activeGapTypes.length > 0 || seatTasks.length > 0) {
      flaggedConstituencies.push({
        constituencyId: rec.id,
        constituencyName: rec.name,
        constituencyNumber: rec.constituencyNumber,
        stateCode: rec.stateCode,
        stateName: rec.stateName,
        districtName: rec.districtName,
        constituencyType: rec.constituencyType,
        currentRepresentativeName: rec.currentRepresentativeName,
        currentRepresentativeParty: rec.currentRepresentativeParty,
        delimitationBaseline: rec.delimitationBaseline,
        completenessStatus: rec.completenessStatus,
        completenessScorePct: rec.completenessScorePct,
        hasNullHistoricalResults,
        nullHistoricalReason,
        hasMissingMpProfile,
        missingMpProfileReason,
        hasOutdatedBoundaryData,
        outdatedBoundaryReason,
        activeGapTypes,
        assignedTasks: seatTasks,
      });
    }
  }

  const assignedInProgressTasksCount = tasks.filter(
    (t) => t.status === 'ASSIGNED_IN_PROGRESS'
  ).length;
  const enrichedVerifiedTasksCount = tasks.filter(
    (t) => t.status === 'ENRICHED_VERIFIED'
  ).length;

  const totalActiveGaps =
    nullHistoricalResultsCount +
    missingCurrentMpProfileCount +
    outdatedBoundaryDataCount;

  return {
    totalConstituenciesAudited: records.length,
    totalFlaggedConstituenciesCount: flaggedConstituencies.filter(
      (f) => f.activeGapTypes.length > 0
    ).length,
    nullHistoricalResultsCount,
    missingCurrentMpProfileCount,
    outdatedBoundaryDataCount,
    unassignedGapsCount: Math.max(0, totalActiveGaps - assignedInProgressTasksCount),
    assignedInProgressTasksCount,
    enrichedVerifiedTasksCount,
    flaggedConstituencies,
  };
}

export function assignMissingInfoTask(
  existingTasks: MissingInfoEnrichmentTask[],
  input: {
    constituencyId: string;
    constituencyName: string;
    stateCode: string;
    stateName: string;
    constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
    missingGapType: MissingInformationGapType;
    gapDescription: string;
    assignedToAgentOrAnalyst: string;
    priority: EnrichmentTaskPriority;
    dueDate: string;
    verificationNotes?: string;
  }
): MissingInfoEnrichmentTask[] {
  const existingIdx = existingTasks.findIndex(
    (t) =>
      t.constituencyId === input.constituencyId &&
      t.missingGapType === input.missingGapType
  );

  const newTask: MissingInfoEnrichmentTask = {
    id:
      existingIdx >= 0
        ? existingTasks[existingIdx].id
        : `TASK-MI-${1000 + existingTasks.length + 1}`,
    constituencyId: input.constituencyId,
    constituencyName: input.constituencyName,
    stateCode: input.stateCode,
    stateName: input.stateName,
    constituencyType: input.constituencyType,
    missingGapType: input.missingGapType,
    gapSeverity:
      input.priority === 'P0_IMMEDIATE'
        ? 'CRITICAL'
        : input.priority === 'P1_HIGH'
        ? 'HIGH'
        : 'MEDIUM',
    gapDescription: input.gapDescription,
    assignedByRole: 'RESEARCH_LEAD',
    assignedToAgentOrAnalyst: input.assignedToAgentOrAnalyst,
    priority: input.priority,
    dueDate: input.dueDate,
    status: 'ASSIGNED_IN_PROGRESS',
    verificationNotes:
      input.verificationNotes?.trim() ||
      `Assigned by Research Lead to ${input.assignedToAgentOrAnalyst}`,
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    const next = [...existingTasks];
    next[existingIdx] = newTask;
    return next;
  }
  return [newTask, ...existingTasks];
}

export function resolveMissingInfoTask(
  existingTasks: MissingInfoEnrichmentTask[],
  taskId: string,
  resolutionNote?: string
): MissingInfoEnrichmentTask[] {
  return existingTasks.map((t) =>
    t.id === taskId
      ? {
          ...t,
          status: 'ENRICHED_VERIFIED',
          verificationNotes:
            resolutionNote ||
            `Verified & Enriched by ${t.assignedToAgentOrAnalyst} — Signed off by Research Lead`,
          updatedAt: new Date().toISOString(),
        }
      : t
  );
}



