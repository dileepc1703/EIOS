/**
 * EIOS INDIA — National Election Intelligence Operating System
 * Core Domain Types & Provenance Contracts (Spec v1.0, Baseline: 17 Nov 2026)
 */

export type EvidenceStatus =
  | 'NOT_SEARCHED'
  | 'SEARCH_IN_PROGRESS'
  | 'FOUND_NOT_DOWNLOADED'
  | 'DOWNLOADED_UNPROCESSED'
  | 'EXTRACTED_UNVERIFIED'
  | 'VERIFIED'
  | 'PARTIAL'
  | 'CONFLICTING'
  | 'NOT_PUBLISHED'
  | 'NOT_ACCESSIBLE'
  | 'SEARCH_EXHAUSTED_NOT_FOUND'
  | 'SUPERSEDED'
  | 'NOT_APPLICABLE';

export type EpistemicClass =
  | 'FACT'
  | 'OBSERVATION'
  | 'CORRELATION'
  | 'ATTRIBUTED CLAIM'
  | 'HYPOTHESIS'
  | 'SCENARIO';

export type EvidenceTier =
  | 'TIER_1_STATUTORY_FORM'
  | 'TIER_2_GAZETTE_COURT_DELIMITATION'
  | 'TIER_3_OFFICIAL_AFFIDAVIT'
  | 'TIER_4_GOVT_PARTY_OFFICIAL'
  | 'TIER_5_LEGISLATIVE_AUDIT_CAG'
  | 'TIER_6_ESTABLISHED_JOURNALISM'
  | 'TIER_7_ACADEMIC_TRANSPARENT_POLL'
  | 'TIER_8_SOCIAL_MEDIA_LEAD_ONLY';

export type CrosswalkRelationship =
  | 'MATCH'
  | 'RENUMBERED'
  | 'RENAMED'
  | 'MOVED'
  | 'MERGED'
  | 'SPLIT'
  | 'UNMAPPED'
  | 'CONFLICT';

export type BoothAnomalyFlag =
  | 'NORMAL'
  | 'WATCH'
  | 'INVESTIGATE'
  | 'DATA_CONFLICT';

export type ChangeSignalType =
  | 'NEW'
  | 'UPDATED'
  | 'REVERSED'
  | 'CORRECTED'
  | 'CONFLICTING'
  | 'STALE'
  | 'UNVERIFIED';

export type ElectionCycleStatus =
  | 'anticipated'
  | 'announced'
  | 'nominations'
  | 'polling'
  | 'counting'
  | 'declared'
  | 'disputed'
  | 'completed'
  | 'archived';

export type ElectionTypeCode =
  | 'LOK_SABHA'
  | 'STATE_ASSEMBLY'
  | 'UT_ASSEMBLY'
  | 'BY_ELECTION_PC'
  | 'BY_ELECTION_AC'
  | 'RAJYA_SABHA'
  | 'PRESIDENTIAL'
  | 'VICE_PRESIDENTIAL'
  | 'MUNICIPAL_CORPORATION'
  | 'MUNICIPALITY'
  | 'NAGAR_PANCHAYAT'
  | 'ZILA_PANCHAYAT'
  | 'PANCHAYAT_SAMITI'
  | 'GRAM_PANCHAYAT';

export type RbacRole =
  | 'Viewer'
  | 'Analyst'
  | 'Research Lead'
  | 'Verifier'
  | 'Publisher'
  | 'Admin'
  | 'Auditor';

export type ConnectorAccessStatus =
  | 'LIVE_VERIFIED'
  | 'PUBLIC_PORTAL_MANUAL_SYNC'
  | 'RATE_LIMITED_SCHEDULED'
  | 'CREDENTIAL_OR_CAPTCHA_GATED'
  | 'ARCHIVE_INDEX_ONLY';

export interface ConfidenceDecomposition {
  sourceAuthority: number; // 0-100
  originalAvailability: number; // 0-100
  extractionQuality: number; // 0-100
  geographicTemporalMatch: number; // 0-100
  crossSourceAgreement: number; // 0-100
  calculationIntegrity: number; // 0-100
  interpretationRestraint: number; // 0-100
  scenarioAssumptionTransparency: number; // 0-100
}

export interface ProvenanceMetadata {
  sourceId: string;
  publisher: string;
  originalUrl: string;
  publicationDate: string;
  retrievalTime: string;
  jurisdictionId: string;
  electionId: string;
  format: 'PDF_STATUTORY' | 'HTML_PORTAL' | 'CSV_OPEN_DATA' | 'RSS_XML' | 'JSON_API' | 'PRINT_ARCHIVE';
  language: string;
  checksumSha256: string;
  parserVersion: string;
  pageRowAnchor: string;
  verificationStatus: EvidenceStatus;
  reviewer: string;
  rightsRestriction: string;
  supersededById?: string;
  confidence: ConfidenceDecomposition;
  isDemoSynthetic?: boolean;
}

export interface StateUtJurisdiction {
  uuid: string;
  officialCode: string; // e.g. S24 (ECI code) / Census state code
  name: string;
  aliases: string[];
  type: 'STATE' | 'UT_WITH_LEGISLATURE' | 'UT_WITHOUT_LEGISLATURE';
  lokSabhaSeats: number;
  assemblySeats: number;
  districtsCount: number;
  ceoWebsite: string;
  secWebsite: string;
  ceoStatus: ConnectorAccessStatus;
  secStatus: ConnectorAccessStatus;
  lastChecked: string;
  delimitationOrder: string;
  coverageScore: number; // Calculated strictly from verified required cells
  coverageCells: Record<CoverageDimensionKey, {
    status: EvidenceStatus;
    lastChecked: string;
    sourceRef: string;
    nextAction: string;
  }>;
}

export type CoverageDimensionKey =
  | 'constituency_boundary'
  | 'historical_results'
  | 'candidate_affidavits'
  | 'electors_turnout'
  | 'polling_station_lists'
  | 'form20_booth_results'
  | 'roll_revision_history'
  | 'news_discourse_archive'
  | 'books_research'
  | 'issue_governance_evidence'
  | 'surveys_methodology'
  | 'booth_crosswalk'
  | 'verification_audit'
  | 'published_dossier';

export interface ElectionCycleRecord {
  id: string;
  title: string;
  type: ElectionTypeCode;
  administeringAuthority: 'ECI' | 'SEC';
  jurisdictionName: string;
  jurisdictionCode: string;
  constituenciesCount: number;
  notificationDate: string;
  nominationDeadline: string;
  scrutinyDate: string;
  withdrawalDate: string;
  pollingWindow: string;
  countingDate: string;
  resultDate: string;
  phasesCount: number;
  mccPeriod: string;
  status: ElectionCycleStatus;
  officialNoticeUrl: string;
}

export interface SocialVsGroundTraceItem {
  id: string;
  timestamp: string;
  jurisdiction: string;
  constituencyName: string;
  constituencyCode: string;
  topicCategory:
    | 'Employment'
    | 'Agriculture'
    | 'Prices & Inflation'
    | 'Infrastructure'
    | 'Water & Power'
    | 'Electoral Roll / SIR'
    | 'Booth Operations'
    | 'Welfare Delivery'
    | 'Law & Order';
  socialLead: {
    platformSource: string; // e.g. Public X/YouTube/Regional Video Lead
    postSummary: string;
    volumeIndicator: string; // Explicitly marked non-representative
    language: string;
    capturedAt: string;
    tier: EvidenceTier;
  };
  groundRealityCheck: {
    statutoryOrOfficialSource: string;
    fieldOrDocumentFinding: string;
    denominatorAndUnit: string;
    discrepancyStatus: 'CORROBORATED' | 'CONTRADICTED_BY_RECORD' | 'PARTIAL_CONTEXT_MISSING' | 'UNVERIFIED_UNDER_INVESTIGATION';
    verifiedBy: string;
    reviewNotes: string;
  };
  epistemicClass: EpistemicClass;
  evidenceStatus: EvidenceStatus;
  falsifierCondition: string;
  provenance: ProvenanceMetadata;
}

export interface PollingStationBooth {
  stableBoothUuid: string;
  constituencyCode: string;
  constituencyName: string;
  psNumber2024: string;
  psNumber2019: string;
  buildingName2024: string;
  buildingName2019: string;
  localityWard: string;
  partSection: string;
  electors2024: number;
  votesPolled2024: number;
  turnoutPct2024: number;
  notaVotes2024: number;
  postalVotesNote: string;
  crosswalkRelationship: CrosswalkRelationship;
  crosswalkEvidence: string;
  crosswalkConfidence: number;
  anomalyFlag: BoothAnomalyFlag;
  anomalyReason: string;
  form20Status: EvidenceStatus;
  provenance: ProvenanceMetadata;
}

export interface CandidateResultRow {
  rank: number;
  candidateId: string;
  canonicalName: string;
  aliases: string[];
  partyCode: string;
  partyFullName: string;
  allianceCycleStatus: 'OFFICIAL_COALITION' | 'SEAT_SHARING_ANNOUNCED' | 'CONTESTING_ALONE' | 'UNVERIFIED';
  allianceName: string;
  evmVotes: number;
  postalVotes: number;
  totalVotes: number;
  voteShareValidPct: number;
  voteShareElectorsPct: number;
  marginVotes: number;
  isWinner: boolean;
  nominationStatus: 'ACCEPTED' | 'WITHDRAWN' | 'REJECTED';
  affidavitSummary: {
    form26Status: EvidenceStatus;
    declaredMovableAssetsInr: string;
    declaredImmovableAssetsInr: string;
    declaredLiabilitiesInr: string;
    selfDeclaredPendingCases: number;
    convictionsStated: number;
    educationDeclared: string;
    professionDeclared: string;
    affidavitCaveat: string;
  };
  provenance: ProvenanceMetadata;
}

export interface ConstituencyDossier {
  id: string;
  officialCode: string;
  name: string;
  aliases: string[];
  type: 'PC' | 'AC' | 'LOCAL_WARD';
  stateName: string;
  districtName: string;
  reservationStatus: 'GEN' | 'SC' | 'ST';
  parentPcCode?: string;
  delimitationOrderRef: string;
  geometrySource: string;
  electionCycleTitle: string;
  totalElectors: number;
  totalVotesPolled: number;
  validVotes: number;
  notaVotes: number;
  turnoutPct: number;
  rollChangeSincePriorPct: number;
  turnoutDeltaPct: number;
  resultStatus: 'STATUTORY_FORM20_VERIFIED' | 'ECI_INDEX_CARD_VERIFIED' | 'PARTIAL_UNDER_AUDIT';
  candidates: CandidateResultRow[];
  booths: PollingStationBooth[];
  issueIndicators: {
    category: string;
    indicatorName: string;
    announcementClaim: string;
    budgetAllocation: string;
    auditedExpenditureOrOutput: string;
    denominator: string;
    asOfDate: string;
    sourceAuthority: string;
    epistemicClass: EpistemicClass;
  }[];
  contradictionsAndGaps: string[];
  nextVerificationActions: string[];
  falsifiers: string[];
}

export interface SourceRegistryEntry {
  id: string;
  name: string;
  authorityType: 'ECI' | 'CEO' | 'SEC' | 'GOVERNMENT_LAW' | 'JUDICIARY_AUDIT' | 'NEWS_DISCOURSE' | 'LIBRARY_ARCHIVE';
  scope: string;
  url: string;
  accessMethod: 'PUBLIC_HTTPS_HTML' | 'PDF_REPOSITORY' | 'RSS_XML_FEED' | 'OPEN_DATA_CATALOG' | 'PORTAL_MANUAL_FETCH';
  expectedFrequency: string;
  languages: string[];
  formats: string[];
  parserId: string;
  reliabilityTier: EvidenceTier;
  robotsAndTermsSummary: string;
  connectorStatus: ConnectorAccessStatus;
  lastSuccessTimestamp: string;
  lastFailureReason: string | null;
  documentsCatalogued: number;
  ownerRole: RbacRole;
}

export interface WhatChangedSignal {
  id: string;
  timestamp: string;
  signalType: ChangeSignalType;
  jurisdiction: string;
  entityRef: string;
  title: string;
  previousValueSummary: string;
  newValueSummary: string;
  versionNumber: number;
  provenance: ProvenanceMetadata;
}

export interface ScenarioSimulationInput {
  constituencyId: string;
  scenarioName: string;
  turnoutDeltaPctPoints: number; // e.g., -5 to +10
  thirdPartyFragmentationShiftPct: number; // e.g., -4 to +8
  allianceTransferEfficiencyPct: number; // 0 to 100, non-deterministic
  rollRevisionNetAdditionPct: number; // -2 to +5
  pollUncertaintyBandPct: number; // e.g., 3.5
}

export interface ScenarioSimulationOutput {
  scenarioRunId: string;
  timestamp: string;
  modelVersion: string;
  classificationLabel: 'CONDITIONAL_SCENARIO_NOT_PREDICTION';
  calibrationType: 'ILLUSTRATIVE_SENSITIVITY_BOUND';
  inputs: ScenarioSimulationInput;
  baselineWinner: string;
  baselineMarginVotes: number;
  baselineMarginPct: number;
  projectedTurnoutVotes: number;
  simulatedMarginBandLowVotes: number;
  simulatedMarginMidpointVotes: number;
  simulatedMarginBandHighVotes: number;
  flipSensitivityThresholdPct: number;
  isCompetitiveUnderStress: boolean;
  assumptionsExplicit: string[];
  falsifiers: string[];
  redTeamCounterarguments: string[];
  confidence: ConfidenceDecomposition;
}

export interface DocumentArchiveRecord {
  id: string;
  title: string;
  docType: 'FORM_20_POLLING_STATION' | 'CANDIDATE_AFFIDAVIT_FORM_26' | 'ECI_STATISTICAL_REPORT' | 'DELIMITATION_ORDER' | 'ROLL_REVISION_NOTICE' | 'OFFICIAL_PRESS_NOTE' | 'ACADEMIC_HANDBOOK';
  authorOrAuthority: string;
  publisher: string;
  publicationYear: number;
  editionOrCycle: string;
  jurisdiction: string;
  language: string;
  pagesCount: number;
  ocrState: 'HUMAN_VERIFIED_OCR' | 'MACHINE_OCR_LOW_CONFIDENCE_FLAGGED' | 'BORN_DIGITAL_PDF' | 'CATALOGUE_INDEX_ONLY';
  ocrConfidencePct: number;
  originalScanPreviewLines: string[];
  extractedTableRows: {
    rowAnchor: string;
    col1: string;
    col2: string;
    col3: string;
    col4: string;
    ocrStatus: 'VERIFIED' | 'HUMAN_CORRECTED_V2' | 'FLAGGED_FOR_REVIEW';
  }[];
  versionHistory: {
    version: number;
    timestamp: string;
    editor: string;
    changeNote: string;
    checksumSha256: string;
  }[];
  provenance: ProvenanceMetadata;
}

export interface AuditLogEvent {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: RbacRole;
  actionType:
    | 'SOURCE_PULSE_CHECK'
    | 'LEAD_RECONCILIATION'
    | 'OCR_VERSION_CORRECTION'
    | 'SCENARIO_SIMULATION_RUN'
    | 'RED_TEAM_CHALLENGE'
    | 'EVIDENCE_PACK_EXPORT'
    | 'RBAC_ROLE_SWITCH';
  targetEntityId: string;
  summary: string;
  immutableHash: string;
}
