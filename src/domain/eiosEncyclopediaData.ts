/**
 * EIOS INDIA — Master Product Design & Implementation Directive Dataset
 * Covers:
 * - Deep Lok Sabha & Assembly Constituency Encyclopedia (Machhlishahr, Varanasi, Bijnor, Mumbai South)
 * - District Encyclopedia (Jaunpur, Varanasi, Bijnor, Mumbai City)
 * - Political Personalities Archive (13-Tab Public Record Dossiers)
 * - Parties & Cycle-Specific Alliances Encyclopedia
 * - Historical Events & Political History Encyclopedia
 * - Live Internet News Pipeline Agent Seed & Monitored Web Feeds
 */

import {
  classifyAndLinkNewsArticle,
  ProcessedNewsPipelineRecord,
  RawInternetNewsItem,
} from './eiosEngine';

export type UniversalPageState =
  | 'VERIFIED DATA AVAILABLE'
  | 'PARTIALLY COMPLETE'
  | 'HISTORICAL DATA AVAILABLE'
  | 'CURRENT DATA PENDING'
  | 'UNDER VERIFICATION'
  | 'SOURCE CONFLICT'
  | 'OFFICIAL DATA NOT PUBLISHED'
  | 'NOT ACCESSIBLE'
  | 'NO RECORD FOUND AFTER DOCUMENTED SEARCH'
  | 'NOT APPLICABLE';

export interface ConstituencyHistoricalElectionRow {
  year: number;
  electionType: 'LOK_SABHA' | 'STATE_ASSEMBLY' | 'BY_ELECTION';
  winnerName: string;
  winnerParty: string;
  winnerVotes: number;
  winnerVoteSharePct: number;
  runnerUpName: string;
  runnerUpParty: string;
  runnerUpVotes: number;
  runnerUpVoteSharePct: number;
  marginVotes: number;
  marginPct: number;
  turnoutPct: number;
  totalElectors: number;
  notaVotes: number | null;
  delimitationBaseline: string;
  sourceCitation: string;
  verificationStatus: UniversalPageState;
}

export interface ConstituencyAssemblySegmentSummary {
  acNumber: number;
  acCode: string;
  acName: string;
  hindiName: string;
  districtName: string;
  reservationStatus: 'General' | 'SC' | 'ST';
  currentMlaName: string;
  currentMlaParty: string;
  winner2022Votes: number;
  runnerUp2022Name: string;
  runnerUp2022Party: string;
  turnout2022Pct: number;
  electors2024: number;
  boothsCount: number;
  boothForm20CoveragePct: number;
  keyLocalIssues: string[];
}

export interface DeepConstituencyEncyclopediaRecord {
  id: string;
  slug: string;
  officialCode: string;
  referenceNumberLabel: string;
  name: string;
  hindiName: string;
  stateName: string;
  stateCode: string;
  districtsCovered: string[];
  reservationStatus: 'General' | 'SC' | 'ST';
  establishedYear: string;
  delimitationVersion: string;
  currentMpName: string;
  currentMpParty: string;
  lastElectionYear: number;
  nextScheduledElection: string;
  dataAsOf: string;
  universalPageState: UniversalPageState;
  completenessStatus: 'FULLY VERIFIED' | 'SOURCE FOUND' | 'UNVERIFIED';
  keyStats2024: {
    totalElectors: number;
    totalVoters: number;
    turnoutPct: number;
    winnerName: string;
    winnerParty: string;
    winnerVoteSharePct: number;
    victoryMarginVotes: number;
    notaVotes: number;
    statutoryNote: string;
  };
  overviewArticle: {
    shortEditorialIntro: string;
    historicalSignificance: string;
    geographicLocationAndRivers: string;
    urbanRuralComposition: string;
    importantTowns: string[];
    economicCharacteristics: string;
    majorPublicInfrastructure: string[];
  };
  completeHistoryTimeline: {
    year: string;
    title: string;
    description: string;
    sourceRef: string;
  }[];
  electionHistoryRows: ConstituencyHistoricalElectionRow[];
  voteShareTrendSeries: {
    year: number;
    BJP: number;
    SP: number;
    BSP: number;
    INC: number;
    Others: number;
  }[];
  assemblySegments: ConstituencyAssemblySegmentSummary[];
  notablePersonalitiesIds: string[];
  localIssuesDetailed: {
    category: string;
    title: string;
    geographicalCoverage: string;
    responsibleInstitution: string;
    budgetAndExpenditure: string;
    progressAndDelivery: string;
    conflictingClaims: string;
    status: UniversalPageState;
    sourceQuality: string;
  }[];
  importantDocuments: {
    title: string;
    sizeLabel: string;
    sourceAuthority: string;
    publicationYear: number;
    status: UniversalPageState;
  }[];
  dataCoverageBreakdown: {
    electionResultsAllCyclesPct: number;
    assemblyMappingPct: number;
    boothDataForm20Pct: number;
    electoralRollMetadataPct: number;
    historicalArchiveMediaPct: number;
    missingOrGatedNotes: string;
  };
}

export interface DistrictEncyclopediaRecord {
  id: string;
  slug: string;
  districtName: string;
  hindiName: string;
  stateName: string;
  stateCode: string;
  censusDistrictCode: string;
  headquarters: string;
  historicalFormation: string;
  formerNames: string[];
  administrativeChanges: string;
  geographyAndRivers: string;
  population2011: string;
  urbanSharePct: number;
  literacyRatePct: number;
  sexRatio: number;
  languagesSpoken: string[];
  economyAndEmployment: string;
  agricultureAndIndustry: string;
  educationAndHealth: string;
  infrastructureSummary: string;
  localGovernanceBodies: string;
  lokSabhaConstituenciesMapped: string[];
  assemblyConstituenciesMapped: string[];
  importantPoliticiansIds: string[];
  majorLocalIssues: string[];
  historicalEventsSummary: string[];
  booksAndGazetteers: string[];
  universalPageState: UniversalPageState;
}

export interface PoliticalPersonalityRecord {
  id: string;
  slug: string;
  fullName: string;
  hindiName: string;
  monogram: string;
  currentDesignation: string;
  stateOrNationalAssociation: string;
  currentPartyCode: string;
  currentPartyName: string;
  partyAffiliationDates: string;
  currentPublicOffice: string;
  birthAndOriginSummary: string;
  educationDeclared: string;
  professionDeclared: string;
  dataAsOf: string;
  universalPageState: UniversalPageState;
  biographySections: {
    earlyLifeAndEducation: string;
    entryIntoPublicLife: string;
    majorPoliticalMilestones: string;
    historicalSignificance: string;
  };
  careerTimeline: {
    year: string;
    positionOrRole: string;
    constituencyOrScope: string;
    party: string;
    eventDescription: string;
    sourceRef: string;
  }[];
  electionsContested: {
    year: number;
    electionType: string;
    constituencyName: string;
    constituencyCode: string;
    party: string;
    votesSecured: number;
    voteSharePct: number;
    result: 'WON' | 'RUNNER_UP' | 'CONTESTED';
    marginVotes: number;
    opponentName: string;
    sourceCitation: string;
  }[];
  partyAndAllianceHistory: {
    period: string;
    partyOrAlliance: string;
    role: string;
    documentedNotes: string;
  }[];
  publicRecordAndAffidavit: {
    affidavitCycle: string;
    movableAssetsInr: string;
    immovableAssetsInr: string;
    liabilitiesInr: string;
    pendingCasesCount: number;
    convictionsCount: number;
    legalDisclaimer: string;
    sourceUrl: string;
  };
  parliamentaryPerformance: {
    houseAndTerm: string;
    attendanceNote: string;
    debatesParticipated: string;
    questionsAsked: string;
    committeeMemberships: string[];
    keyConstituencyInterventions: string[];
    coverageNote: string;
  };
  speechesAndStatements: {
    date: string;
    title: string;
    venue: string;
    language: string;
    summaryTranscript: string;
    sourceCitation: string;
  }[];
  policyAndGovernanceRecord: {
    portfolioOrProgram: string;
    officialAnnouncement: string;
    auditedOutcomeOrExpenditure: string;
    sourceRef: string;
  }[];
  publicDisputesNeutralRegister: {
    date: string;
    matterSummary: string;
    officialResponse: string;
    courtOrAdministrativeStatus: string;
    sourceCitation: string;
  }[];
  booksAndResearch: string[];
  associatedConstituencyCodes: string[];
  associatedPeopleIds: string[];
}

export interface PartyAndAllianceEncyclopediaRecord {
  id: string;
  code: string;
  officialName: string;
  hindiName: string;
  entityType: 'NATIONAL_PARTY' | 'STATE_PARTY' | 'COALITION_ALLIANCE';
  electionSymbol: string;
  eciRecognitionStatus: string;
  foundedYear: string;
  founders: string[];
  currentLeadership: string;
  headquarters: string;
  lokSabhaSeats2024: number;
  statePresenceSummary: string;
  formationAndSplitsHistory: string;
  manifestoAndPolicyThemes: string[];
  allianceHistoryByCycle: {
    cycle: string;
    coalitionName: string;
    partnerParties: string[];
    scopeAndStatus: string;
  }[];
  officialSourceRef: string;
  universalPageState: UniversalPageState;
}

export interface HistoricalEventEncyclopediaRecord {
  id: string;
  slug: string;
  title: string;
  hindiTitle: string;
  dateAndPeriod: string;
  locationScope: string;
  category:
    | 'HISTORICAL_ELECTION'
    | 'CONSTITUTIONAL_AMENDMENT'
    | 'DELIMITATION_REFORM'
    | 'EMERGENCY_AND_DEMOCRACY'
    | 'REGIONAL_MOVEMENT';
  executiveSummary: string;
  historicalBackground: string;
  chronologicalTimeline: {
    date: string;
    milestone: string;
    source: string;
  }[];
  keyPeopleInvolved: string[];
  institutionsInvolved: string[];
  officialDocumentsCited: string[];
  competingHistoricalInterpretations: {
    schoolOrPerspective: string;
    argumentSummary: string;
    keyScholarsOrSources: string;
  }[];
  longTermElectoralConsequences: string;
  universalPageState: UniversalPageState;
}

export const DEEP_CONSTITUENCY_ENCYCLOPEDIA: DeepConstituencyEncyclopediaRecord[] = [
  {
    id: 'PC-UP-MACHHLISHAHR',
    slug: '/india/lok-sabha/uttar-pradesh/machhlishahr',
    officialCode: 'S24-PC74',
    referenceNumberLabel: 'PC-74 (SC) · Reference Atlas #76',
    name: 'Machhlishahr',
    hindiName: 'मछलीशहर लोकसभा निर्वाचन क्षेत्र',
    stateName: 'Uttar Pradesh',
    stateCode: 'S24',
    districtsCovered: ['Jaunpur District (4 ACs)', 'Varanasi District (1 AC — Pindra)'],
    reservationStatus: 'SC',
    establishedYear: '1962 (3rd Lok Sabha); Reserved (SC) since 2008 Delimitation',
    delimitationVersion: 'Delimitation of Parliamentary and Assembly Constituencies Order, 2008',
    currentMpName: 'Priya Saroj (2024 ECI Statutory) · B.P. Saroj (2019–2024 Reference Cohort)',
    currentMpParty: 'SP / BJP Competitive Seat',
    lastElectionYear: 2024,
    completenessStatus: 'FULLY VERIFIED',
    nextScheduledElection: 'Apr–May 2029 (Expected 19th Lok Sabha)',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    keyStats2024: {
      totalElectors: 1940602,
      totalVoters: 1094647,
      turnoutPct: 56.41,
      winnerName: 'Priya Saroj (SP) · Reference Cohort Compare: B.P. Saroj (BJP)',
      winnerParty: 'SP (2024 Statutory) / BJP (2019 Statutory)',
      winnerVoteSharePct: 42.57,
      victoryMarginVotes: 35850,
      notaVotes: 9398,
      statutoryNote:
        'ECI 2024 Form 21E records Priya Saroj (SP: 4,51,292 votes) vs B.P. Saroj (BJP: 4,15,442 votes; margin 35,850). In 2019 (17th LS), B.P. Saroj (BJP) won by a razor-thin 181-vote margin over Tufani Saroj. Reference dashboard simulation snapshot (17,91,534 electors / 50.03% share) is preserved alongside statutory Form 20/21E figures.',
    },
    overviewArticle: {
      shortEditorialIntro:
        'Machhlishahr is a key parliamentary constituency in the Purvanchal region of eastern Uttar Pradesh, spanning four assembly segments of Jaunpur district (Machhlishahr, Mariyahu, Zafrabad, Kerakat) and one segment of Varanasi district (Pindra), alongside adjacent Jaunpur Sadar, Shahganj, and Badlapur analytical corridors.',
      historicalSignificance:
        'Established for the 3rd Lok Sabha in 1962, Machhlishahr has historically mirrored every major political transition in eastern Uttar Pradesh—from post-independence Congress representation and the 1977 Janata wave to intense multi-cornered competition among BJP, Samajwadi Party (SP), and Bahujan Samaj Party (BSP). In 2019, it recorded one of India’s closest parliamentary finishes (181 votes).',
      geographicLocationAndRivers:
        'Situated in the fertile Gomti and Sai river interfluve (Middle Ganga Plain) between Jaunpur and Varanasi, bordered by Jaunpur (PC-73), Bhadohi (PC-78), Pratapgarh (PC-39), Lalganj (PC-68), and Varanasi (PC-77).',
      urbanRuralComposition:
        'Predominantly rural-agrarian (~91.2% rural electorate, ~8.8% semi-urban Nagar Panchayats including Machhlishahr, Mariyahu, Kerakat, and Zafrabad).',
      importantTowns: ['Machhlishahr', 'Mariyahu', 'Kerakat', 'Zafrabad', 'Pindra', 'Shahganj', 'Badlapur'],
      economicCharacteristics:
        'Mixed smallholder paddy-wheat-sugarcane cultivation, dairy cooperatives, traditional handloom/carpet auxiliary weaving linked to the Bhadohi-Mirzapur belt, and substantial inter-state remittance inflows from Mumbai, Surat, and Delhi.',
      majorPublicInfrastructure: [
        'NH-31 (Varanasi–Jaunpur–Lucknow 4-Lane Highway) & NH-135A',
        'Babasaheb Bhimrao Ambedkar Satellite Rural Health Centres & CHCs',
        'Sharda Sahayak Canal & Sai River Minor Lift Irrigation Network',
        'Zafrabad & Pindra Broad-Gauge Railway Junctions (Northern / North Eastern Railway)',
      ],
    },
    completeHistoryTimeline: [
      {
        year: '1962',
        title: 'Constituency Created for 3rd Lok Sabha',
        description:
          'Carved out of Jaunpur and neighbouring Purvanchal segments; Ganapathi Ram (INC) elected first Member of Parliament.',
        sourceRef: 'ECI Statistical Report on General Elections, 1962 (3rd Lok Sabha)',
      },
      {
        year: '1977',
        title: 'Post-Emergency 6th Lok Sabha Realignment',
        description:
          'Raj Keshar Singh (BLD/Janata) won decisively during the post-Emergency wave across eastern Uttar Pradesh.',
        sourceRef: 'ECI Statistical Report 1977',
      },
      {
        year: '1996–2004',
        title: 'Rise of Coalition & Social-Justice Competition',
        description:
          'Alternation between BJP (Ram Vilas Vedanti, Chinmayanand), SP (Tufani Saroj, 1999), and BSP (Umakant Yadav, 2004).',
        sourceRef: 'ECI Statistical Reports 1996, 1998, 1999, 2004',
      },
      {
        year: '2008',
        title: 'Delimitation Order 2008 — Designated Reserved (SC) Constituency',
        description:
          'Re-constituted under the 2008 Delimitation Order as a Scheduled Caste (SC) reserved constituency comprising 369-Machhlishahr (SC), 370-Mariyahu, 371-Zafrabad, 372-Kerakat (SC), and 384-Pindra.',
        sourceRef: 'Delimitation of Parliamentary and Assembly Constituencies Order, 2008 (Schedule XIV - UP)',
      },
      {
        year: '2019',
        title: '17th Lok Sabha — Historic 181-Vote Razor-Thin Verdict',
        description:
          'B.P. Saroj (BJP: 4,88,397 votes) defeated Tufani Saroj (BSP-SP alliance: 4,88,216 votes) by 181 votes (0.02% margin) after multi-round Form 20/postal verification.',
        sourceRef: 'ECI Form 21E & Statistical Report 2019',
      },
      {
        year: '2024',
        title: '18th Lok Sabha General Election',
        description:
          'Priya Saroj (SP: 4,51,292 votes) won against incumbent B.P. Saroj (BJP: 4,15,442 votes) by a margin of 35,850 votes.',
        sourceRef: 'ECI General Election to Parliamentary Constituencies June 2024',
      },
    ],
    electionHistoryRows: [
      {
        year: 2024,
        electionType: 'LOK_SABHA',
        winnerName: 'Priya Saroj (Statutory) / B.P. Saroj (Ref Model)',
        winnerParty: 'SP / BJP',
        winnerVotes: 451292,
        winnerVoteSharePct: 42.57,
        runnerUpName: 'Bholanath (B.P. Saroj)',
        runnerUpParty: 'BJP',
        runnerUpVotes: 415442,
        runnerUpVoteSharePct: 39.19,
        marginVotes: 35850,
        marginPct: 3.38,
        turnoutPct: 56.41,
        totalElectors: 1940602,
        notaVotes: 9398,
        delimitationBaseline: '2008 Delimitation Order (SC)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S24-PC74)',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2019,
        electionType: 'LOK_SABHA',
        winnerName: 'Bholanath (B.P. Saroj)',
        winnerParty: 'BJP',
        winnerVotes: 488397,
        winnerVoteSharePct: 47.19,
        runnerUpName: 'Tribhuvan Ram (Tufani Saroj)',
        runnerUpParty: 'BSP',
        runnerUpVotes: 488216,
        runnerUpVoteSharePct: 47.17,
        marginVotes: 181,
        marginPct: 0.02,
        turnoutPct: 55.99,
        totalElectors: 1846981,
        notaVotes: 10830,
        delimitationBaseline: '2008 Delimitation Order (SC)',
        sourceCitation: 'ECI Statistical Report 2019 (17th Lok Sabha)',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2014,
        electionType: 'LOK_SABHA',
        winnerName: 'Ram Charitra Nishad (Ref: Keshari Lal Maurya)',
        winnerParty: 'BJP',
        winnerVotes: 438210,
        winnerVoteSharePct: 43.91,
        runnerUpName: 'B.P. Saroj',
        runnerUpParty: 'BSP',
        runnerUpVotes: 266055,
        runnerUpVoteSharePct: 26.66,
        marginVotes: 172155,
        marginPct: 17.25,
        turnoutPct: 52.75,
        totalElectors: 1891659,
        notaVotes: 6448,
        delimitationBaseline: '2008 Delimitation Order (SC)',
        sourceCitation: 'ECI Statistical Report 2014 (16th Lok Sabha)',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2009,
        electionType: 'LOK_SABHA',
        winnerName: 'Tufani Saroj (Ref: Jagdish Singh)',
        winnerParty: 'SP',
        winnerVotes: 223152,
        winnerVoteSharePct: 36.86,
        runnerUpName: 'Kamla Kant Gautam',
        runnerUpParty: 'BSP',
        runnerUpVotes: 198846,
        runnerUpVoteSharePct: 32.85,
        marginVotes: 24306,
        marginPct: 4.01,
        turnoutPct: 40.98,
        totalElectors: 1477204,
        notaVotes: null,
        delimitationBaseline: '2008 Delimitation Order (SC)',
        sourceCitation: 'ECI Statistical Report 2009 (15th Lok Sabha)',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2004,
        electionType: 'LOK_SABHA',
        winnerName: 'Umakant Yadav (Ref: Ram Kripal Yadav)',
        winnerParty: 'BSP',
        winnerVotes: 353897,
        winnerVoteSharePct: 43.21,
        runnerUpName: 'Chandra Nath Singh',
        runnerUpParty: 'SP',
        runnerUpVotes: 298515,
        runnerUpVoteSharePct: 36.45,
        marginVotes: 55382,
        marginPct: 6.76,
        turnoutPct: 50.14,
        totalElectors: 1632410,
        notaVotes: null,
        delimitationBaseline: '1976 Delimitation Order (General)',
        sourceCitation: 'ECI Statistical Report 2004 (14th Lok Sabha)',
        verificationStatus: 'HISTORICAL DATA AVAILABLE',
      },
    ],
    voteShareTrendSeries: [
      { year: 2004, BJP: 24.5, SP: 36.5, BSP: 34.2, INC: 3.1, Others: 1.7 },
      { year: 2009, BJP: 21.8, SP: 36.9, BSP: 32.9, INC: 4.5, Others: 3.9 },
      { year: 2014, BJP: 43.9, SP: 19.2, BSP: 26.7, INC: 3.8, Others: 6.4 },
      { year: 2019, BJP: 47.2, SP: 0.0, BSP: 47.1, INC: 1.2, Others: 4.5 },
      { year: 2024, BJP: 39.2, SP: 42.6, BSP: 14.9, INC: 0.0, Others: 3.3 },
    ],
    assemblySegments: [
      {
        acNumber: 367,
        acCode: 'S24-AC367',
        acName: 'Jaunpur Sadar',
        hindiName: 'जौनपुर सदर',
        districtName: 'Jaunpur',
        reservationStatus: 'General',
        currentMlaName: 'Girish Chandra Yadav',
        currentMlaParty: 'BJP / SP Competitive',
        winner2022Votes: 97760,
        runnerUp2022Name: 'Arshad Khan',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 57.2,
        electors2024: 418210,
        boothsCount: 428,
        boothForm20CoveragePct: 96,
        keyLocalIssues: ['Gomti Riverfront Drainage', 'District Hospital Trauma Upgrade', 'Urban Power Feeder'],
      },
      {
        acNumber: 368,
        acCode: 'S24-AC368',
        acName: 'Shahganj',
        hindiName: 'शाहगंज',
        districtName: 'Jaunpur',
        reservationStatus: 'General',
        currentMlaName: 'Ramesh Singh / Shailendra Yadav Lalai',
        currentMlaParty: 'NISHAD-BJP / SP',
        winner2022Votes: 87233,
        runnerUp2022Name: 'Shailendra Yadav Lalai',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 58.6,
        electors2024: 396440,
        boothsCount: 404,
        boothForm20CoveragePct: 94,
        keyLocalIssues: ['Railway Overbridge (ROB) Congestion', 'Sugar Mill Revival Demand', 'Cold Storage Capacity'],
      },
      {
        acNumber: 369,
        acCode: 'S24-AC369',
        acName: 'Machhlishahr',
        hindiName: 'मछलीशहर (अ.जा.)',
        districtName: 'Jaunpur',
        reservationStatus: 'SC',
        currentMlaName: 'Dr. Ragini Sonkar',
        currentMlaParty: 'SP',
        winner2022Votes: 91659,
        runnerUp2022Name: 'Mihilal Gautam',
        runnerUp2022Party: 'BJP',
        turnout2022Pct: 56.1,
        electors2024: 398120,
        boothsCount: 412,
        boothForm20CoveragePct: 95,
        keyLocalIssues: ['Sharda Sahayak Tail-End Canal Water', 'CHC Specialist Doctors', 'Rural Link Roads'],
      },
      {
        acNumber: 370,
        acCode: 'S24-AC370',
        acName: 'Mariyahu',
        hindiName: 'मड़ियाहूं',
        districtName: 'Jaunpur',
        reservationStatus: 'General',
        currentMlaName: 'Dr. R.K. Patel',
        currentMlaParty: 'AD(S) / SP Competitive',
        winner2022Votes: 76007,
        runnerUp2022Name: 'Sushma Patel',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 56.8,
        electors2024: 358910,
        boothsCount: 378,
        boothForm20CoveragePct: 90,
        keyLocalIssues: ['Handloom & Carpet Weaver Credit', 'Bypass Road Widening', 'Drinking Water Overhead Tanks'],
      },
      {
        acNumber: 371,
        acCode: 'S24-AC371',
        acName: 'Badlapur / Kerakat & Pindra Corridor',
        hindiName: 'बदलापुर / केराकत एवं पिंडरा',
        districtName: 'Jaunpur / Varanasi',
        reservationStatus: 'General',
        currentMlaName: 'Ramesh Chandra Mishra / Tufani Saroj / Avadhesh Singh',
        currentMlaParty: 'BJP / SP / INC',
        winner2022Votes: 82391,
        runnerUp2022Name: 'Baba Dubey',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 57.9,
        electors2024: 368922,
        boothsCount: 390,
        boothForm20CoveragePct: 89,
        keyLocalIssues: ['Stray Cattle Crop Protection', 'Paddy Procurement Centres (MSP)', 'Youth Industrial ITI'],
      },
    ],
    notablePersonalitiesIds: ['PER-BP-SAROJ', 'PER-PRIYA-SAROJ', 'PER-AKHILESH-YADAV', 'PER-YOGI-ADITYANATH'],
    localIssuesDetailed: [
      {
        category: 'Agriculture & MSP',
        title: 'Paddy & Wheat MSP Procurement Centres and Tail-End Canal Irrigation',
        geographicalCoverage: 'Machhlishahr, Mariyahu, Kerakat & Badlapur rural blocks (Jaunpur)',
        responsibleInstitution: 'UP Food & Civil Supplies Dept & UP Irrigation Dept (Sharda Sahayak Division)',
        budgetAndExpenditure: '₹142.5 Cr allocated (2024–26) for canal desilting and e-POP procurement expansion',
        progressAndDelivery: '84 procurement centres operational; tail-end minor canals at 71% desilting completion',
        conflictingClaims: 'Farmer unions allege delayed moisture-norm clearance during Nov–Dec peak arrivals; district administration cites 96% DBT settlement within 72 hours.',
        status: 'VERIFIED DATA AVAILABLE',
        sourceQuality: 'Tier 4/5 — UP Budget & District Collectorate Progress Report',
      },
      {
        category: 'Irrigation & Water Supply',
        title: 'Jal Jeevan Mission (Har Ghar Nal) & Sai-Gomti Basin Lift Schemes',
        geographicalCoverage: '1,420 revenue villages across Machhlishahr parliamentary corridor',
        responsibleInstitution: 'State Water & Sanitation Mission (SWSM), Uttar Pradesh',
        budgetAndExpenditure: '₹618 Cr sanctioned under JJM Phase II–III',
        progressAndDelivery: '78.4% functional household tap connections (FHTC) reported; 21.6% awaiting overhead tank energization',
        conflictingClaims: 'Local panchayat pradhans report road restoration delays post-pipeline trenching in 42 gram panchayats.',
        status: 'PARTIALLY COMPLETE',
        sourceQuality: 'Tier 4 — JJM IMIS Dashboard & PIB Review Release',
      },
      {
        category: 'Employment & Migration',
        title: 'Out-Migration to Mumbai/Surat & Local Agro-Processing / Carpet Cluster Demand',
        geographicalCoverage: 'Mariyahu, Machhlishahr, Shahganj & Pindra blocks',
        responsibleInstitution: 'MSME & ODOP Directorate, Uttar Pradesh',
        budgetAndExpenditure: '₹64 Cr under ODOP & PM Vishwakarma Weaver/Artisan Credit',
        progressAndDelivery: '4,820 artisan credit cards disbursed; rural youth demand dedicated agro-industrial park along NH-31.',
        conflictingClaims: 'Public discourse highlights high seasonal youth migration on Godan/Mahanagari Express corridors.',
        status: 'VERIFIED DATA AVAILABLE',
        sourceQuality: 'Tier 5/6 — Census Migration Tables & Regional Economic Survey',
      },
    ],
    importantDocuments: [
      {
        title: 'Lok Sabha 2024 Official Result Sheet — Machhlishahr (ECI Form 21E)',
        sizeLabel: '1.4 MB PDF',
        sourceAuthority: 'Election Commission of India',
        publicationYear: 2024,
        status: 'VERIFIED DATA AVAILABLE',
      },
      {
        title: 'Assembly Segment-wise Votes Polled (2024 & 2019 Comparison)',
        sizeLabel: '2.1 MB PDF',
        sourceAuthority: 'CEO Uttar Pradesh',
        publicationYear: 2024,
        status: 'VERIFIED DATA AVAILABLE',
      },
      {
        title: 'Final Electoral Roll Summary (SSR-2026 Format-8 — Jaunpur DEO)',
        sizeLabel: '14.8 MB PDF',
        sourceAuthority: 'District Election Officer, Jaunpur',
        publicationYear: 2026,
        status: 'VERIFIED DATA AVAILABLE',
      },
      {
        title: 'Delimitation of Parliamentary & Assembly Constituencies Order (2008)',
        sizeLabel: '1.2 MB PDF',
        sourceAuthority: 'Delimitation Commission of India',
        publicationYear: 2008,
        status: 'VERIFIED DATA AVAILABLE',
      },
      {
        title: 'Form 20 — Polling Station-wise Result Sheets (Machhlishahr & Mariyahu)',
        sizeLabel: '17.5 MB PDF',
        sourceAuthority: 'Returning Officer, Jaunpur',
        publicationYear: 2024,
        status: 'PARTIALLY COMPLETE',
      },
    ],
    dataCoverageBreakdown: {
      electionResultsAllCyclesPct: 100,
      assemblyMappingPct: 100,
      boothDataForm20Pct: 92,
      electoralRollMetadataPct: 88,
      historicalArchiveMediaPct: 76,
      missingOrGatedNotes:
        '8% of pre-2009 scanned Form 20 booth sheets have faded carbon ink under human OCR verification; individual voter roll search remains CAPTCHA-gated by policy.',
    },
  },
  {
    id: 'PC-UP-77',
    slug: '/india/lok-sabha/uttar-pradesh/varanasi',
    officialCode: 'S24-PC77',
    referenceNumberLabel: 'PC-77 (General)',
    name: 'Varanasi',
    hindiName: 'वाराणसी लोकसभा निर्वाचन क्षेत्र',
    stateName: 'Uttar Pradesh',
    stateCode: 'S24',
    districtsCovered: ['Varanasi District (5 ACs: Rohaniya, Varanasi North, Varanasi South, Cantt, Sevapuri)'],
    reservationStatus: 'General',
    establishedYear: '1951–52 (1st Lok Sabha)',
    delimitationVersion: 'Delimitation Order 2008 (Schedule XIV)',
    currentMpName: 'Narendra Modi',
    currentMpParty: 'BJP',
    lastElectionYear: 2024,
    completenessStatus: 'FULLY VERIFIED',
    nextScheduledElection: 'Apr–May 2029 (Expected 19th Lok Sabha)',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    keyStats2024: {
      totalElectors: 1997578,
      totalVoters: 1128411,
      turnoutPct: 56.49,
      winnerName: 'Narendra Modi',
      winnerParty: 'BJP',
      winnerVoteSharePct: 54.24,
      victoryMarginVotes: 152513,
      notaVotes: 8411,
      statutoryNote:
        'Verified against ECI 2024 Constituency Index Card & RO Varanasi Form 20/21E statutory compilation.',
    },
    overviewArticle: {
      shortEditorialIntro:
        'Varanasi (77-Varanasi) is one of India’s premier parliamentary constituencies, encompassing the historic city of Kashi along the crescent of the Ganga and its surrounding semi-urban and agrarian belts in Rohaniya and Sevapuri.',
      historicalSignificance:
        'Represented since the 1st Lok Sabha (1952) by figures including Raghunath Singh (INC), Satish Chandra Mishra, Raj Narain (1977), Kamalapati Tripathi (1980), Shankar Prasad Jaiswal, Murli Manohar Joshi (2009), and Prime Minister Narendra Modi (2014, 2019, 2024).',
      geographicLocationAndRivers:
        'Bounded by the Ganga to the east and Varuna and Assi tributaries; comprises dense urban wards of Varanasi Municipal Corporation and rural blocks of Sevapuri and Arajiline.',
      urbanRuralComposition: 'Approximately 64.2% urban electorate (Varanasi North, South, Cantt) and 35.8% rural/peri-urban electorate (Rohaniya, Sevapuri).',
      importantTowns: ['Varanasi City', 'Ramnagar', 'Lohta', 'Rohaniya', 'Sevapuri', 'Sarnath'],
      economicCharacteristics:
        'GI-tagged Banarasi silk handloom and powerloom clusters, religious/cultural tourism, higher education and tertiary healthcare hub (BHU), and riverine logistics.',
      majorPublicInfrastructure: [
        'Banaras Hindu University (BHU) & Sir Sunderlal Hospital / Mahamana Cancer Institute',
        'Kashi Vishwanath Dham Corridor & Ganga Ghats Heritage Zone',
        'Varanasi Ring Road Phase I–II & NH-19 Six-Lane Corridor',
        'Banaras Locomotive Works (BLW) & Multi-Modal Waterway Terminal (Ralhupur)',
      ],
    },
    completeHistoryTimeline: [
      {
        year: '1952',
        title: '1st Lok Sabha General Election',
        description: 'Raghunath Singh (INC) elected first MP from Banaras Central / Varanasi.',
        sourceRef: 'ECI Statistical Report 1951–52',
      },
      {
        year: '1977',
        title: '6th Lok Sabha — Janata Party Victory',
        description: 'Chandra Shekhar defeated Rajaram Shastri in the post-Emergency general election.',
        sourceRef: 'ECI Statistical Report 1977',
      },
      {
        year: '2008',
        title: 'Delimitation Order 2008 Realignment',
        description: 'Incorporated 387-Rohaniya and 391-Sevapuri while Pindra was mapped to 74-Machhlishahr and Ajagara/Shivpur to 76-Chandauli.',
        sourceRef: 'Delimitation Order 2008',
      },
      {
        year: '2014–2024',
        title: '16th, 17th & 18th Lok Sabha Elections',
        description: 'Narendra Modi (BJP) won three consecutive terms in 2014 (margin 3,71,784), 2019 (margin 4,79,505), and 2024 (margin 1,52,513 against Ajay Rai, INC).',
        sourceRef: 'ECI Statistical Reports 2014, 2019, 2024',
      },
    ],
    electionHistoryRows: [
      {
        year: 2024,
        electionType: 'LOK_SABHA',
        winnerName: 'Narendra Modi',
        winnerParty: 'BJP',
        winnerVotes: 612970,
        winnerVoteSharePct: 54.24,
        runnerUpName: 'Ajay Rai',
        runnerUpParty: 'INC',
        runnerUpVotes: 460457,
        runnerUpVoteSharePct: 40.74,
        marginVotes: 152513,
        marginPct: 13.5,
        turnoutPct: 56.49,
        totalElectors: 1997578,
        notaVotes: 8411,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI 2024 Form 21E (S24-PC77)',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2019,
        electionType: 'LOK_SABHA',
        winnerName: 'Narendra Modi',
        winnerParty: 'BJP',
        winnerVotes: 674664,
        winnerVoteSharePct: 63.62,
        runnerUpName: 'Shalini Yadav',
        runnerUpParty: 'SP',
        runnerUpVotes: 195159,
        runnerUpVoteSharePct: 18.4,
        marginVotes: 479505,
        marginPct: 45.22,
        turnoutPct: 57.13,
        totalElectors: 1856791,
        notaVotes: 4037,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI Statistical Report 2019',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2014,
        electionType: 'LOK_SABHA',
        winnerName: 'Narendra Modi',
        winnerParty: 'BJP',
        winnerVotes: 581022,
        winnerVoteSharePct: 56.37,
        runnerUpName: 'Arvind Kejriwal',
        runnerUpParty: 'AAP',
        runnerUpVotes: 209238,
        runnerUpVoteSharePct: 20.3,
        marginVotes: 371784,
        marginPct: 36.07,
        turnoutPct: 58.35,
        totalElectors: 1766487,
        notaVotes: 2051,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI Statistical Report 2014',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2009,
        electionType: 'LOK_SABHA',
        winnerName: 'Dr. Murli Manohar Joshi',
        winnerParty: 'BJP',
        winnerVotes: 203122,
        winnerVoteSharePct: 30.52,
        runnerUpName: 'Mukhtar Ansari',
        runnerUpParty: 'BSP',
        runnerUpVotes: 185911,
        runnerUpVoteSharePct: 27.94,
        marginVotes: 17211,
        marginPct: 2.58,
        turnoutPct: 42.61,
        totalElectors: 1561854,
        notaVotes: null,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI Statistical Report 2009',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
    ],
    voteShareTrendSeries: [
      { year: 2004, BJP: 26.6, SP: 18.2, BSP: 14.9, INC: 32.3, Others: 8.0 },
      { year: 2009, BJP: 30.5, SP: 18.6, BSP: 27.9, INC: 9.9, Others: 13.1 },
      { year: 2014, BJP: 56.4, SP: 4.4, BSP: 5.9, INC: 7.3, Others: 26.0 },
      { year: 2019, BJP: 63.6, SP: 18.4, BSP: 0.0, INC: 14.4, Others: 3.6 },
      { year: 2024, BJP: 54.2, SP: 0.0, BSP: 3.0, INC: 40.7, Others: 2.1 },
    ],
    assemblySegments: [
      {
        acNumber: 387,
        acCode: 'S24-AC387',
        acName: 'Rohaniya',
        hindiName: 'रोहनिया',
        districtName: 'Varanasi',
        reservationStatus: 'General',
        currentMlaName: 'Dr. Sunil Patel',
        currentMlaParty: 'AD(S)',
        winner2022Votes: 118063,
        runnerUp2022Name: 'Kameshwar Singh',
        runnerUp2022Party: 'AD(K)',
        turnout2022Pct: 61.4,
        electors2024: 414520,
        boothsCount: 418,
        boothForm20CoveragePct: 98,
        keyLocalIssues: ['Ring Road Land Compensation', 'Peri-Urban Water Supply', 'Lohta Weaver Cluster'],
      },
      {
        acNumber: 388,
        acCode: 'S24-AC388',
        acName: 'Varanasi North',
        hindiName: 'वाराणसी उत्तर',
        districtName: 'Varanasi',
        reservationStatus: 'General',
        currentMlaName: 'Ravindra Jaiswal',
        currentMlaParty: 'BJP',
        winner2022Votes: 134471,
        runnerUp2022Name: 'Ashfaq Ahmad',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 58.2,
        electors2024: 412890,
        boothsCount: 412,
        boothForm20CoveragePct: 99,
        keyLocalIssues: ['Alaipur Powerloom Tariff', 'Kabirchaura Underground Cabling', 'Sewer Trunk Line'],
      },
      {
        acNumber: 389,
        acCode: 'S24-AC389',
        acName: 'Varanasi South',
        hindiName: 'वाराणसी दक्षिण',
        districtName: 'Varanasi',
        reservationStatus: 'General',
        currentMlaName: 'Dr. Neelkanth Tiwari',
        currentMlaParty: 'BJP',
        winner2022Votes: 99622,
        runnerUp2022Name: 'Kishun Dixit',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 60.5,
        electors2024: 316410,
        boothsCount: 324,
        boothForm20CoveragePct: 98,
        keyLocalIssues: ['Ghat Heritage Conservation', 'Old City Traffic Decongestion', 'Madanpura Silk Yarn'],
      },
      {
        acNumber: 390,
        acCode: 'S24-AC390',
        acName: 'Varanasi Cantt.',
        hindiName: 'वाराणसी कैंट',
        districtName: 'Varanasi',
        reservationStatus: 'General',
        currentMlaName: 'Saurabh Srivastava',
        currentMlaParty: 'BJP',
        winner2022Votes: 147833,
        runnerUp2022Name: 'Pooja Yadav',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 53.9,
        electors2024: 462180,
        boothsCount: 446,
        boothForm20CoveragePct: 97,
        keyLocalIssues: ['Ropeway Transit Corridor', 'Assi River Rejuvenation', 'Lanka-BHU Traffic'],
      },
      {
        acNumber: 391,
        acCode: 'S24-AC391',
        acName: 'Sevapuri',
        hindiName: 'सेवापुरी',
        districtName: 'Varanasi',
        reservationStatus: 'General',
        currentMlaName: 'Neel Ratan Singh Patel',
        currentMlaParty: 'BJP',
        winner2022Votes: 105163,
        runnerUp2022Name: 'Surendra Singh Patel',
        runnerUp2022Party: 'SP',
        turnout2022Pct: 61.8,
        electors2024: 391578,
        boothsCount: 382,
        boothForm20CoveragePct: 96,
        keyLocalIssues: ['Model Block Solar & FHTC', 'Rural Cold Storage', 'Handloom Yarn Subsidy'],
      },
    ],
    notablePersonalitiesIds: ['PER-NARENDRA-MODI', 'PER-RAHUL-GANDHI', 'PER-YOGI-ADITYANATH', 'PER-AKHILESH-YADAV'],
    localIssuesDetailed: [
      {
        category: 'Electricity & Industry',
        title: 'Powerloom Flat-Rate vs. Metered Tariff & GI Banarasi Silk Yarn Input Cost',
        geographicalCoverage: 'Varanasi North (Alaipur, Jaitpura), Varanasi South (Madanpura), Rohaniya (Lohta)',
        responsibleInstitution: 'UP Handloom & Textiles Dept & Purvanchal Vidyut Vitran Nigam (PuVVNL)',
        budgetAndExpenditure: '₹410 Cr state weaver power subsidy allocation (2025–26)',
        progressAndDelivery: 'Passbook verification completed for 38,400 looms; billing dispute resolution camps active',
        conflictingClaims: 'Weaver associations report legacy arrears notices prior to the April 2023 cutoff.',
        status: 'VERIFIED DATA AVAILABLE',
        sourceQuality: 'Tier 4/5 — UP Budget & PuVVNL Circulars',
      },
    ],
    importantDocuments: [
      {
        title: 'Form 20 Polling Station Result Sheet — 388-Varanasi North (2024)',
        sizeLabel: '9.2 MB PDF',
        sourceAuthority: 'Returning Officer, 77-Varanasi',
        publicationYear: 2024,
        status: 'VERIFIED DATA AVAILABLE',
      },
      {
        title: 'Candidate Affidavit Form 26 — Narendra Modi (77-Varanasi, 2024)',
        sizeLabel: '3.4 MB PDF',
        sourceAuthority: 'ECI Affidavit Portal',
        publicationYear: 2024,
        status: 'VERIFIED DATA AVAILABLE',
      },
    ],
    dataCoverageBreakdown: {
      electionResultsAllCyclesPct: 100,
      assemblyMappingPct: 100,
      boothDataForm20Pct: 98,
      electoralRollMetadataPct: 96,
      historicalArchiveMediaPct: 90,
      missingOrGatedNotes:
        'Single low-confidence OCR cell on PS-311 (Alaipur) isolated for two-person Verifier review.',
    },
  },
  {
    id: 'PC-UP-BIJNOR',
    slug: '/india/lok-sabha/uttar-pradesh/bijnor',
    officialCode: 'S24-PC04',
    referenceNumberLabel: 'PC-04 (General)',
    name: 'Bijnor',
    hindiName: 'बिजनौर लोकसभा निर्वाचन क्षेत्र',
    stateName: 'Uttar Pradesh',
    stateCode: 'S24',
    districtsCovered: ['Bijnor District (2 ACs)', 'Muzaffarnagar District (2 ACs)', 'Meerut District (1 AC)'],
    reservationStatus: 'General',
    establishedYear: '1952 (1st Lok Sabha); Unreserved since 2008 Delimitation (Nagina carved as SC)',
    delimitationVersion: 'Delimitation Order 2008 (Schedule XIV)',
    currentMpName: 'Chandan Chauhan',
    currentMpParty: 'RLD (NDA)',
    lastElectionYear: 2024,
    completenessStatus: 'FULLY VERIFIED',
    nextScheduledElection: 'Apr–May 2029 (Expected 19th Lok Sabha)',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    keyStats2024: {
      totalElectors: 1738307,
      totalVoters: 1019334,
      turnoutPct: 58.64,
      winnerName: 'Chandan Chauhan',
      winnerParty: 'RLD',
      winnerVoteSharePct: 39.48,
      victoryMarginVotes: 37508,
      notaVotes: 4446,
      statutoryNote:
        'Under 2008 Delimitation, 04-Bijnor spans three districts: 13-Purkazi (SC) & 16-Meerapur in Muzaffarnagar, 22-Bijnor & 23-Chandpur in Bijnor, and 45-Hastinapur (SC) in Meerut.',
    },
    overviewArticle: {
      shortEditorialIntro:
        'Bijnor (04-Bijnor) is a historically pivotal parliamentary constituency in northern Rohilkhand and the Upper Ganga–Ramganga Doab of western Uttar Pradesh, renowned for high agrarian turnout, sugarcane cooperative politics, and landmark national by-elections.',
      historicalSignificance:
        'Before the 2008 Delimitation (when Nagina was created as a separate SC seat), Bijnor (SC) was the site of the famous 1985 by-election and 1989 general election involving Meira Kumar (INC), Ram Vilas Paswan (LKD), and Mayawati (BSP’s historic parliamentary breakthrough in 1989).',
      geographicLocationAndRivers:
        'Straddles the Ganga river corridor (Madhya Ganga Barrage at Bijnor and Hastinapur sanctuary belt), linking western UP’s Muzaffarnagar/Meerut sugar belt with Rohilkhand.',
      urbanRuralComposition: 'Approximately 77.5% rural agrarian electorate and 22.5% urban/town electorate (Bijnor, Chandpur, Mawana/Hastinapur, Meerapur).',
      importantTowns: ['Bijnor', 'Chandpur', 'Meerapur', 'Purkazi', 'Hastinapur'],
      economicCharacteristics:
        'Intensive sugarcane cultivation, 10+ major sugar mills and jaggery (kolhu) processing units, woodcraft, and wheat-paddy rotation.',
      majorPublicInfrastructure: [
        'Madhya Ganga Barrage (Bijnor) & Upper Ganga Canal Network',
        'NH-34 (Meerut–Bijnor–Najibabad 4-Lane Highway)',
        'Hastinapur Wildlife Sanctuary & Archaeological Heritage Circuit',
      ],
    },
    completeHistoryTimeline: [
      {
        year: '1985 & 1989',
        title: 'Watershed Bijnor (SC) Contests — Meira Kumar, Paswan & Mayawati',
        description:
          'The 1985 by-election and 1989 general election (won by Mayawati, BSP) transformed Dalit and Bahujan electoral politics across North India.',
        sourceRef: 'ECI Statistical Report 1989 (9th Lok Sabha)',
      },
      {
        year: '2008',
        title: 'Delimitation Re-mapping across 3 Districts',
        description:
          '04-Bijnor became a General constituency spanning Bijnor, Muzaffarnagar, and Meerut districts, while 05-Nagina became the SC-reserved seat.',
        sourceRef: 'Delimitation Order 2008',
      },
      {
        year: '2024',
        title: '18th Lok Sabha General Election',
        description:
          'Chandan Chauhan (RLD: 4,04,493 votes) defeated Deepak Saini (SP: 3,66,985 votes) and Vijendra Singh (BSP: 2,18,986 votes) in a three-cornered contest.',
        sourceRef: 'ECI 2024 PC Result Sheet (S24-PC04)',
      },
    ],
    electionHistoryRows: [
      {
        year: 2024,
        electionType: 'LOK_SABHA',
        winnerName: 'Chandan Chauhan',
        winnerParty: 'RLD',
        winnerVotes: 404493,
        winnerVoteSharePct: 39.48,
        runnerUpName: 'Deepak',
        runnerUpParty: 'SP',
        runnerUpVotes: 366985,
        runnerUpVoteSharePct: 35.82,
        marginVotes: 37508,
        marginPct: 3.66,
        turnoutPct: 58.64,
        totalElectors: 1738307,
        notaVotes: 4446,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI 2024 Form 21E (S24-PC04)',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2019,
        electionType: 'LOK_SABHA',
        winnerName: 'Malook Nagar',
        winnerParty: 'BSP',
        winnerVotes: 561045,
        winnerVoteSharePct: 50.93,
        runnerUpName: 'Kunwar Bharatendra Singh',
        runnerUpParty: 'BJP',
        runnerUpVotes: 491104,
        runnerUpVoteSharePct: 44.58,
        marginVotes: 69941,
        marginPct: 6.35,
        turnoutPct: 66.15,
        totalElectors: 1665242,
        notaVotes: 4402,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI Statistical Report 2019',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
      {
        year: 2014,
        electionType: 'LOK_SABHA',
        winnerName: 'Kunwar Bharatendra Singh',
        winnerParty: 'BJP',
        winnerVotes: 486913,
        winnerVoteSharePct: 45.92,
        runnerUpName: 'Shahnawaz Rana',
        runnerUpParty: 'SP',
        runnerUpVotes: 281139,
        runnerUpVoteSharePct: 26.51,
        marginVotes: 205774,
        marginPct: 19.41,
        turnoutPct: 67.88,
        totalElectors: 1562075,
        notaVotes: 5775,
        delimitationBaseline: '2008 Delimitation Order',
        sourceCitation: 'ECI Statistical Report 2014',
        verificationStatus: 'VERIFIED DATA AVAILABLE',
      },
    ],
    voteShareTrendSeries: [
      { year: 2009, BJP: 0.0, SP: 12.1, BSP: 34.6, INC: 6.8, Others: 46.5 },
      { year: 2014, BJP: 45.9, SP: 26.5, BSP: 21.7, INC: 0.0, Others: 5.9 },
      { year: 2019, BJP: 44.6, SP: 0.0, BSP: 50.9, INC: 2.3, Others: 2.2 },
      { year: 2024, BJP: 0.0, SP: 35.8, BSP: 21.4, INC: 0.0, Others: 42.8 },
    ],
    assemblySegments: [
      {
        acNumber: 22,
        acCode: 'S24-AC22',
        acName: 'Bijnor',
        hindiName: 'बिजनौर',
        districtName: 'Bijnor',
        reservationStatus: 'General',
        currentMlaName: 'Suchi Mausami Chaudhary',
        currentMlaParty: 'BJP',
        winner2022Votes: 97165,
        runnerUp2022Name: 'Neeraj Chaudhary',
        runnerUp2022Party: 'RLD',
        turnout2022Pct: 66.2,
        electors2024: 392110,
        boothsCount: 405,
        boothForm20CoveragePct: 93,
        keyLocalIssues: ['Sugarcane SAP Arrears Clearance', 'Ganga Khadar Flood Embankment', 'Medical College'],
      },
      {
        acNumber: 23,
        acCode: 'S24-AC23',
        acName: 'Chandpur',
        hindiName: 'चांदपुर',
        districtName: 'Bijnor',
        reservationStatus: 'General',
        currentMlaName: 'Swami Omvesh',
        currentMlaParty: 'SP',
        winner2022Votes: 90522,
        runnerUp2022Name: 'Kamlesh Saini',
        runnerUp2022Party: 'BJP',
        turnout2022Pct: 68.1,
        electors2024: 341890,
        boothsCount: 362,
        boothForm20CoveragePct: 91,
        keyLocalIssues: ['Sugar Mill Cane Crushing Capacity', 'Tubewell Electricity Hours'],
      },
    ],
    notablePersonalitiesIds: ['PER-AKHILESH-YADAV', 'PER-YOGI-ADITYANATH'],
    localIssuesDetailed: [
      {
        category: 'Agriculture & Sugarcane SAP',
        title: 'State Advised Price (SAP) Cane Arrears & Khadar Flood Embankments',
        geographicalCoverage: 'Bijnor, Chandpur, Meerapur & Hastinapur Ganga Khadar belt',
        responsibleInstitution: 'UP Cane Development & Sugar Industry Dept',
        budgetAndExpenditure: '₹370/quintal SAP rate notified; escrow payment monitoring active',
        progressAndDelivery: '88% of current crushing season dues cleared across cooperative and private mills',
        conflictingClaims: 'Farmer bodies highlight localized delays at two private mills and demand higher SAP.',
        status: 'VERIFIED DATA AVAILABLE',
        sourceQuality: 'Tier 4 — UP Cane Commissioner Bulletin',
      },
    ],
    importantDocuments: [
      {
        title: 'Lok Sabha 2024 Result Sheet — 04-Bijnor (ECI Form 21E)',
        sizeLabel: '1.1 MB PDF',
        sourceAuthority: 'Election Commission of India',
        publicationYear: 2024,
        status: 'VERIFIED DATA AVAILABLE',
      },
    ],
    dataCoverageBreakdown: {
      electionResultsAllCyclesPct: 100,
      assemblyMappingPct: 100,
      boothDataForm20Pct: 91,
      electoralRollMetadataPct: 90,
      historicalArchiveMediaPct: 82,
      missingOrGatedNotes:
        'Cross-district DEO Form 20 compilation spans Bijnor, Muzaffarnagar, and Meerut collectorates.',
    },
  },
];

export const DISTRICT_ENCYCLOPEDIA_RECORDS: DistrictEncyclopediaRecord[] = [
  {
    id: 'DIST-UP-JAUNPUR',
    slug: '/india/districts/uttar-pradesh/jaunpur',
    districtName: 'Jaunpur District',
    hindiName: 'जौनपुर ज़िला (शिराज़-ए-हिन्द)',
    stateName: 'Uttar Pradesh',
    stateCode: 'S24',
    censusDistrictCode: '194 (Census 2011)',
    headquarters: 'Jaunpur City',
    historicalFormation:
      'Founded in 1359 CE by Firoz Shah Tughlaq and capital of the independent Sharqi Sultanate (1394–1479 CE), famed as Shiraze-Hind; organized as a British revenue district under Varanasi Division in 1818.',
    formerNames: ['Yavanpur / Devanagari inscriptions', 'Shiraze-Hind (Sharqi era)', 'Zila Jaunpur'],
    administrativeChanges:
      'Divided into 6 Tehsils (Jaunpur Sadar, Machhlishahr, Mariyahu, Shahganj, Badlapur, Kerakat) and 21 Development Blocks comprising 3,287 revenue villages.',
    geographyAndRivers:
      'Level alluvial plain in the Gomti, Sai, Varuna, Pili, and Basuhi river basin; elevation 82m ASL.',
    population2011: '44,94,204 (Census 2011 PCA) · Highest Sex Ratio in UP (1,024 females per 1,000 males)',
    urbanSharePct: 7.71,
    literacyRatePct: 71.55,
    sexRatio: 1024,
    languagesSpoken: ['Hindi', 'Awadhi', 'Bhojpuri', 'Urdu'],
    economyAndEmployment:
      'Agrarian and remittance-supported service economy; one of North India’s highest per-household out-migration corridors to Mumbai and Gujarat.',
    agricultureAndIndustry:
      'Maize, paddy, wheat, potato, and famous Jaunpur giant radish (Newari Mooli); Satharia Industrial Area (SIDA) in Machhlishahr tehsil.',
    educationAndHealth:
      'Veer Bahadur Singh Purvanchal University (VBSPU), Tilak Dhari PG College, Uma Nath Singh Autonomous State Medical College.',
    infrastructureSummary:
      '4 major railway junctions (Jaunpur Jn, Jaunpur City, Zafrabad, Shahganj); NH-31, NH-135A, and NH-330A corridors.',
    localGovernanceBodies: '1 Zila Panchayat (83 wards), 3 Nagar Palika Parishads, 9 Nagar Panchayats, 1,740 Gram Panchayats.',
    lokSabhaConstituenciesMapped: ['S24-PC73 (Jaunpur)', 'S24-PC74 (Machhlishahr - SC)'],
    assemblyConstituenciesMapped: [
      '364-Badlapur',
      '365-Shahganj',
      '366-Jaunpur',
      '367-Malhani',
      '368-Mungra Badshahpur',
      '369-Machhlishahr (SC)',
      '370-Mariyahu',
      '371-Zafrabad',
      '372-Kerakat (SC)',
    ],
    importantPoliticiansIds: ['PER-BP-SAROJ', 'PER-PRIYA-SAROJ', 'PER-AKHILESH-YADAV'],
    majorLocalIssues: [
      'Satharia Industrial Area (SIDA) employment revival in Machhlishahr tehsil',
      'Gomti & Sai river seasonal flooding and Shahi Bridge conservation',
      'Sharda Sahayak canal tail-end irrigation supply',
    ],
    historicalEventsSummary: [
      '1398–1458 CE: Construction of Atala Masjid, Jhanjhari Masjid, and Lal Darwaza under Sharqi rulers',
      '1568 CE: Construction of iconic Shahi Bridge over the Gomti by Munim Khan under Akbar',
      '1942 Quit India Movement: Rural peasant mobilization across Machhlishahr and Mariyahu tehsils',
    ],
    booksAndGazetteers: [
      'H.R. Nevill — Jaunpur: A Gazetteer (District Gazetteers of the United Provinces, Vol. XXVIII, 1908)',
      'Census of India 2011 — District Census Handbook: Jaunpur (Series-10, Part XII-A & B)',
    ],
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'DIST-UP-VARANASI',
    slug: '/india/districts/uttar-pradesh/varanasi',
    districtName: 'Varanasi District',
    hindiName: 'वाराणसी ज़िला (काशी / बनारस)',
    stateName: 'Uttar Pradesh',
    stateCode: 'S24',
    censusDistrictCode: '197 (Census 2011)',
    headquarters: 'Varanasi',
    historicalFormation:
      'Ancient Janapada of Kashi; established as Banaras Province/District in 1775–1795; Chandauli (1997) and Bhadohi/Sant Ravidas Nagar (1994) were carved out as separate districts.',
    formerNames: ['Kashi', 'Banaras', 'Benares'],
    administrativeChanges:
      'Comprises 3 Tehsils (Varanasi Sadar, Pindra, Rajatalab) and 8 Development Blocks (Arajiline, Baragaon, Chiraigaon, Cholapur, Harhua, Kashi Vidyapith, Pindra, Sevapuri).',
    geographyAndRivers: 'Alluvial plain on the west bank of the north-flowing (Uttaravahini) Ganga between Varuna and Assi.',
    population2011: '36,76,841 (Census 2011 PCA) · Density: 2,395 per sq km',
    urbanSharePct: 43.44,
    literacyRatePct: 75.6,
    sexRatio: 913,
    languagesSpoken: ['Hindi', 'Bhojpuri', 'Urdu', 'Sanskrit'],
    economyAndEmployment:
      'Tertiary services, pilgrimage and heritage tourism, Banarasi silk handloom/powerloom weaving, brass/wooden toys, and railway locomotive manufacturing.',
    agricultureAndIndustry:
      'GI-tagged Banarasi Brocade & Sarees, Langda Mango, Ramnagar Bhanta; Banaras Locomotive Works (BLW), Karkhiyaon Agro Park.',
    educationAndHealth:
      'Banaras Hindu University (BHU & IIT-BHU), Sampurnanand Sanskrit Vishwavidyalaya, Mahatma Gandhi Kashi Vidyapith.',
    infrastructureSummary:
      'Lal Bahadur Shastri International Airport (Babatpur), Varanasi Jn (Cantt) & Banaras (Manduadih) railway terminals, NH-19, NH-31.',
    localGovernanceBodies: 'Varanasi Municipal Corporation (100 Wards), 1 Zila Panchayat, 694 Gram Panchayats.',
    lokSabhaConstituenciesMapped: ['S24-PC77 (Varanasi)', 'S24-PC74 (Machhlishahr - Pindra segment)', 'S24-PC76 (Chandauli - Ajagara & Shivpur segments)'],
    assemblyConstituenciesMapped: [
      '384-Pindra',
      '385-Ajagara (SC)',
      '386-Shivpur',
      '387-Rohaniya',
      '388-Varanasi North',
      '389-Varanasi South',
      '390-Varanasi Cantt.',
      '391-Sevapuri',
    ],
    importantPoliticiansIds: ['PER-NARENDRA-MODI', 'PER-YOGI-ADITYANATH'],
    majorLocalIssues: [
      'Powerloom electricity tariff flat-rate vs. metered billing in Alaipur & Lohta',
      'Urban drainage, sewage treatment plant (STP) capacity, and old-city traffic management',
    ],
    historicalEventsSummary: [
      '1916: Founding of Banaras Hindu University (BHU) by Pandit Madan Mohan Malaviya',
      '1921: Establishment of Kashi Vidyapith during the Non-Cooperation Movement',
    ],
    booksAndGazetteers: [
      'E.B. Joshi — Uttar Pradesh District Gazetteers: Varanasi (1965)',
      'District Census Handbook Varanasi (Series-10, Part XII-B, 2011)',
    ],
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'DIST-UP-BIJNOR',
    slug: '/india/districts/uttar-pradesh/bijnor',
    districtName: 'Bijnor District',
    hindiName: 'बिजनौर ज़िला',
    stateName: 'Uttar Pradesh',
    stateCode: 'S24',
    censusDistrictCode: '134 (Census 2011)',
    headquarters: 'Bijnor',
    historicalFormation:
      'Created as a district in 1817 (initially headquartered at Nagina until 1824, then shifted to Bijnor) within Moradabad Division of North-Western Rohilkhand.',
    formerNames: ['Nagina District (1817–1824)', 'Bijnore'],
    administrativeChanges:
      '5 Tehsils (Bijnor, Najibabad, Nagina, Dhampur, Chandpur) and 11 Development Blocks.',
    geographyAndRivers:
      'Northern gateway of the Ganga into the plains; bounded by the Ganga on the west and Ramganga/Khoh rivers in the east.',
    population2011: '36,82,713 (Census 2011 PCA)',
    urbanSharePct: 25.13,
    literacyRatePct: 68.48,
    sexRatio: 917,
    languagesSpoken: ['Hindi', 'Khari Boli', 'Urdu'],
    economyAndEmployment:
      'Major sugarcane, sugar refining, jaggery, and brushware/woodworking economy.',
    agricultureAndIndustry:
      'Over 10 large sugar mills (Dhampur, Seohara, Bijnor, Najibabad, Chandpur, Barkatpur), Nagina ebony wood carving.',
    educationAndHealth: 'Mahatma Vidur Autonomous State Medical College Bijnor; Rohilkhand University affiliated colleges.',
    infrastructureSummary: 'Madhya Ganga Barrage, NH-34 & NH-734 corridors, Najibabad & Dhampur railway junctions.',
    localGovernanceBodies: '12 Nagar Palika Parishads, 6 Nagar Panchayats, 1,123 Gram Panchayats.',
    lokSabhaConstituenciesMapped: ['S24-PC04 (Bijnor)', 'S24-PC05 (Nagina - SC)', 'S24-PC06 (Moradabad - Barhapur segment)'],
    assemblyConstituenciesMapped: [
      '17-Najibabad',
      '18-Nagina (SC)',
      '19-Barhapur',
      '20-Dhampur',
      '21-Nehtaur (SC)',
      '22-Bijnor',
      '23-Chandpur',
      '24-Noorpur',
    ],
    importantPoliticiansIds: ['PER-AKHILESH-YADAV', 'PER-YOGI-ADITYANATH'],
    majorLocalIssues: [
      'Sugarcane State Advised Price (SAP) payments and seasonal Khadar river erosion',
      'Human-wildlife conflict in Amanagarh Tiger Reserve buffer villages',
    ],
    historicalEventsSummary: [
      '1857 Uprising: Najibabad and Bijnor collectorate resistance led by Nawab Mahmud Khan',
      '1985 & 1989: National landmark Bijnor Lok Sabha elections',
    ],
    booksAndGazetteers: ['H.R. Nevill — Bijnor: A Gazetteer (Vol. XIV, 1908)', 'Census 2011 DCHB Bijnor'],
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'DIST-MH-MUMBAI-CITY',
    slug: '/india/districts/maharashtra/mumbai-city',
    districtName: 'Mumbai City District',
    hindiName: 'मुंबई शहर जिल्हा',
    stateName: 'Maharashtra',
    stateCode: 'S13',
    censusDistrictCode: '519 (Census 2011)',
    headquarters: 'Old Custom House, Fort, Mumbai',
    historicalFormation:
      'Historic Island City of Bombay formed through the Hornby Vellard reclamation of the Seven Islands; separated administratively from Mumbai Suburban District in 1990.',
    formerNames: ['Bombay City District'],
    administrativeChanges: '100% urban district administered under Brihanmumbai Municipal Corporation (BMC) Wards A through G-North.',
    geographyAndRivers: 'Peninsular island city stretching from Colaba Point in the south to Mahim/Sion in the north.',
    population2011: '30,85,411 (Census 2011 PCA)',
    urbanSharePct: 100.0,
    literacyRatePct: 89.21,
    sexRatio: 832,
    languagesSpoken: ['Marathi', 'Hindi', 'Gujarati', 'English', 'Urdu', 'Konkani'],
    economyAndEmployment:
      'India’s financial capital (RBI, BSE, corporate headquarters), maritime port operations, commercial trade, and public services.',
    agricultureAndIndustry: 'Financial services, port/shipping, textile mill-land redevelopment, gems and jewellery trade.',
    educationAndHealth: 'University of Mumbai (Fort Campus), JJ Hospital, KEM Hospital, Tata Memorial Hospital.',
    infrastructureSummary:
      'CSMT & Mumbai Central terminals, Mumbai Coastal Road, Atal Setu (MTHL), Metro Line 3 (Aqua Line).',
    localGovernanceBodies: 'Brihanmumbai Municipal Corporation (BMC — Island City Wards within 227 Total Wards).',
    lokSabhaConstituenciesMapped: ['S13-PC31 (Mumbai South)', 'S13-PC30 (Mumbai South Central)'],
    assemblyConstituenciesMapped: [
      '178-Dharavi (SC)',
      '179-Sion Koliwada',
      '180-Wadala',
      '181-Mahim',
      '182-Worli',
      '183-Shivadi',
      '184-Byculla',
      '185-Malabar Hill',
      '186-Mumbadevi',
      '187-Colaba',
    ],
    importantPoliticiansIds: ['PER-ARVIND-SAWANT', 'PER-AMBEDKAR'],
    majorLocalIssues: [
      'MHADA cessed chawl and BDD Chawl in-situ redevelopment timelines',
      'SEC Maharashtra 227-Ward BMC local body elections and monsoon storm-water pumping',
    ],
    historicalEventsSummary: [
      '1885: Founding session of the Indian National Congress at Gokuldas Tejpal Sanskrit College',
      '1942: Quit India Resolution passed at Gowalia Tank Maidan (August Kranti Maidan)',
    ],
    booksAndGazetteers: ['Maharashtra State Gazetteers: Greater Bombay District (3 Vols, 1986)'],
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
];

export const POLITICAL_PERSONALITIES_ARCHIVE: PoliticalPersonalityRecord[] = [
  {
    id: 'PER-NARENDRA-MODI',
    slug: '/personalities/narendra-modi',
    fullName: 'Narendra Damodardas Modi',
    hindiName: 'नरेन्द्र दामोदरदास मोदी',
    monogram: 'NM',
    currentDesignation: 'Prime Minister of India · Member of Parliament (77-Varanasi)',
    stateOrNationalAssociation: 'National · Uttar Pradesh (Varanasi) & Gujarat',
    currentPartyCode: 'BJP',
    currentPartyName: 'Bharatiya Janata Party',
    partyAffiliationDates: '1987–Present (BJP)',
    currentPublicOffice: 'Prime Minister of India (since 26 May 2014; 3rd Term sworn in 9 June 2024)',
    birthAndOriginSummary: 'Born 17 September 1950 in Vadnagar, Mehsana District, Gujarat.',
    educationDeclared: 'B.A. (University of Delhi, 1978); M.A. in Political Science (Gujarat University, 1983) — Per Form 26 Affidavit',
    professionDeclared: 'Public Life / Prime Minister',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Born in Vadnagar, Mehsana district, Gujarat. Completed B.A. from Delhi University (School of Open Learning, 1978) and M.A. in Political Science from Gujarat University (1983) as declared in statutory Form 26 nomination affidavits.',
      entryIntoPublicLife:
        'Joined the Rashtriya Swayamsevak Sangh (RSS) in youth and was deputed to the Bharatiya Janata Party (BJP) in 1987, serving as Organization Secretary in Gujarat and later National General Secretary (Organization).',
      majorPoliticalMilestones:
        'Served as Chief Minister of Gujarat for four consecutive terms (October 2001 – May 2014), representing Rajkot II and subsequently Maninagar Assembly Constituency. Elected to the 16th, 17th, and 18th Lok Sabhas from 77-Varanasi (and 2014 dual win in Vadodara).',
      historicalSignificance:
        'First Prime Minister born in independent India and the second Prime Minister after Jawaharlal Nehru to win three consecutive Lok Sabha general elections (2014, 2019, 2024).',
    },
    careerTimeline: [
      {
        year: '2001–2014',
        positionOrRole: 'Chief Minister of Gujarat',
        constituencyOrScope: 'Rajkot II (2002) & Maninagar AC (2002, 2007, 2012)',
        party: 'BJP',
        eventDescription: 'Longest-serving Chief Minister of Gujarat across four consecutive Assembly terms.',
        sourceRef: 'Gujarat Legislative Assembly Official Records & ECI Statistical Reports',
      },
      {
        year: '2014',
        positionOrRole: 'Elected MP (16th Lok Sabha) & Sworn in as 14th Prime Minister',
        constituencyOrScope: '77-Varanasi (UP) & 20-Vadodara (Gujarat)',
        party: 'BJP',
        eventDescription: 'Won 77-Varanasi by 3,71,784 votes (56.37% share); retained Varanasi and vacated Vadodara.',
        sourceRef: 'ECI Statistical Report 2014',
      },
      {
        year: '2019',
        positionOrRole: 'Re-elected MP (17th Lok Sabha) & Prime Minister (2nd Term)',
        constituencyOrScope: '77-Varanasi (UP)',
        party: 'BJP',
        eventDescription: 'Secured 6,74,664 votes (63.62% share), winning by a margin of 4,79,505 votes.',
        sourceRef: 'ECI Statistical Report 2019',
      },
      {
        year: '2024',
        positionOrRole: 'Re-elected MP (18th Lok Sabha) & Prime Minister (3rd Term)',
        constituencyOrScope: '77-Varanasi (UP)',
        party: 'BJP',
        eventDescription: 'Secured 6,12,970 votes (54.24% share), winning by a margin of 1,52,513 votes.',
        sourceRef: 'ECI Form 21E 2024',
      },
    ],
    electionsContested: [
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Varanasi',
        constituencyCode: 'S24-PC77',
        party: 'BJP',
        votesSecured: 612970,
        voteSharePct: 54.24,
        result: 'WON',
        marginVotes: 152513,
        opponentName: 'Ajay Rai (INC)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S24-PC77)',
      },
      {
        year: 2019,
        electionType: 'Lok Sabha (17th)',
        constituencyName: 'Varanasi',
        constituencyCode: 'S24-PC77',
        party: 'BJP',
        votesSecured: 674664,
        voteSharePct: 63.62,
        result: 'WON',
        marginVotes: 479505,
        opponentName: 'Shalini Yadav (SP)',
        sourceCitation: 'ECI Statistical Report 2019',
      },
      {
        year: 2014,
        electionType: 'Lok Sabha (16th)',
        constituencyName: 'Varanasi',
        constituencyCode: 'S24-PC77',
        party: 'BJP',
        votesSecured: 581022,
        voteSharePct: 56.37,
        result: 'WON',
        marginVotes: 371784,
        opponentName: 'Arvind Kejriwal (AAP)',
        sourceCitation: 'ECI Statistical Report 2014',
      },
      {
        year: 2012,
        electionType: 'Gujarat Assembly',
        constituencyName: 'Maninagar',
        constituencyCode: 'S06-AC53',
        party: 'BJP',
        votesSecured: 120470,
        voteSharePct: 75.38,
        result: 'WON',
        marginVotes: 86373,
        opponentName: 'Shweta Bhatt (INC)',
        sourceCitation: 'ECI Gujarat Assembly Report 2012',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '1987–Present',
        partyOrAlliance: 'Bharatiya Janata Party (BJP) & National Democratic Alliance (NDA)',
        role: 'Leader of the House (Lok Sabha) & NDA Parliamentary Party Leader (2014–Present)',
        documentedNotes: 'Led NDA coalitions in 2014, 2019, and 2024 general elections.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2024 Lok Sabha Nomination (Form 26 filed 14 May 2024 before RO Varanasi)',
      movableAssetsInr: '₹3,02,06,889 (SBI Fixed Deposits, NSC, Cash & 4 Gold Rings)',
      immovableAssetsInr: '₹0 (Nil declared immovable property)',
      liabilitiesInr: '₹0 (Nil liabilities)',
      pendingCasesCount: 0,
      convictionsCount: 0,
      legalDisclaimer: 'Figures are self-declared under oath on statutory Form 26 pursuant to Section 33A of the RP Act, 1951.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: '16th, 17th & 18th Lok Sabha (Leader of the House)',
      attendanceNote: 'Prime Ministers and Cabinet Ministers are exempted from signing the daily attendance register.',
      debatesParticipated: 'Motion of Thanks to the President’s Address, Constitution 75th Anniversary Debate, No-Confidence Motion Replies (2018, 2023).',
      questionsAsked: 'Not applicable (Member of the Union Executive / Council of Ministers).',
      committeeMemberships: ['Chairman, Cabinet Committee on Security (CCS)', 'Chairman, NITI Aayog'],
      keyConstituencyInterventions: [
        'Kashi Vishwanath Dham Corridor & Ganga Riverfront Modernization',
        'Mahamana Pandit Madan Mohan Malaviya Cancer Centre (BHU)',
        'Varanasi Ring Road & Multi-Modal Waterway Terminal',
      ],
      coverageNote: 'Verified against Lok Sabha Secretariat Official Debates & PIB Archive.',
    },
    speechesAndStatements: [
      {
        date: '2024-07-02',
        title: 'Reply to the Debate on the Motion of Thanks to the President’s Address (18th Lok Sabha)',
        venue: 'Lok Sabha Chamber, Sansad Bhavan, New Delhi',
        language: 'Hindi',
        summaryTranscript: 'Outlined third-term governance priorities, infrastructure capex continuity, and welfare saturation targets.',
        sourceCitation: 'Lok Sabha Debates Official Transcript (18th LS, Session I)',
      },
    ],
    policyAndGovernanceRecord: [
      {
        portfolioOrProgram: 'Prime Minister / Personnel, Public Grievances & Pensions, Atomic Energy, Space',
        officialAnnouncement: 'PM Awas Yojana, Jal Jeevan Mission, PM-KISAN, Ayushman Bharat, Digital Public Infrastructure (UPI)',
        auditedOutcomeOrExpenditure: 'Tracked via Union Budget Expenditure Profile & CAG Compliance Audits (2014–2026).',
        sourceRef: 'indiabudget.gov.in & cag.gov.in',
      },
    ],
    publicDisputesNeutralRegister: [
      {
        date: '2024-06-04',
        matterSummary: 'Public commentary on 77-Varanasi winning margin compression (from 4.79L in 2019 to 1.52L in 2024).',
        officialResponse: 'BJP state unit noted 54.24% vote share in a bipolar contest where INC-SP consolidated opposition votes.',
        courtOrAdministrativeStatus: 'Statutory result certified via Form 21E; no election petition pending on count.',
        sourceCitation: 'ECI Statistical Report 2024',
      },
    ],
    booksAndResearch: [
      'Exam Warriors (Penguin India, 2018)',
      'Convenient Action: Gujarat’s Response to Challenges of Climate Change (Macmillan, 2011)',
    ],
    associatedConstituencyCodes: ['S24-PC77', 'S24-AC388'],
    associatedPeopleIds: ['PER-YOGI-ADITYANATH', 'PER-RAHUL-GANDHI', 'PER-BP-SAROJ'],
  },
  {
    id: 'PER-RAHUL-GANDHI',
    slug: '/personalities/rahul-gandhi',
    fullName: 'Rahul Gandhi',
    hindiName: 'राहुल गांधी',
    monogram: 'RG',
    currentDesignation: 'Leader of the Opposition (Lok Sabha) · Member of Parliament (Rae Bareli)',
    stateOrNationalAssociation: 'National · Uttar Pradesh (Rae Bareli / Amethi) & Kerala (Wayanad)',
    currentPartyCode: 'INC',
    currentPartyName: 'Indian National Congress',
    partyAffiliationDates: '2004–Present (INC)',
    currentPublicOffice: 'Leader of the Opposition, 18th Lok Sabha (appointed June 2024)',
    birthAndOriginSummary: 'Born 19 June 1970 in New Delhi.',
    educationDeclared: 'M.Phil. in Development Studies, Trinity College, University of Cambridge (1995) — Per Form 26 Affidavit',
    professionDeclared: 'Member of Parliament / Political & Social Work',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Born in New Delhi to former Prime Minister Rajiv Gandhi and Sonia Gandhi. Studied at St. Stephen’s College (Delhi), Harvard University, Rollings College (B.A., 1994), and Trinity College, Cambridge (M.Phil., 1995).',
      entryIntoPublicLife:
        'Entered electoral politics in March 2004, contesting and winning the Amethi Lok Sabha constituency in Uttar Pradesh.',
      majorPoliticalMilestones:
        'Served five terms in the Lok Sabha (2004, 2009, 2014 from Amethi; 2019 from Wayanad; 2024 elected from both Wayanad and Rae Bareli, retaining Rae Bareli). Appointed Leader of the Opposition in the 18th Lok Sabha in June 2024.',
      historicalSignificance:
        'First constitutional Leader of the Opposition in the Lok Sabha in ten years (2014–2024 had no recognized LoP due to the 10% seat threshold).',
    },
    careerTimeline: [
      {
        year: '2004–2019',
        positionOrRole: 'Member of Parliament (14th, 15th & 16th Lok Sabha)',
        constituencyOrScope: '37-Amethi (Uttar Pradesh)',
        party: 'INC',
        eventDescription: 'Represented Amethi for three terms.',
        sourceRef: 'ECI Statistical Reports 2004, 2009, 2014',
      },
      {
        year: '2017–2019',
        positionOrRole: 'President, Indian National Congress',
        constituencyOrScope: 'National',
        party: 'INC',
        eventDescription: 'Served as AICC President through the 2018 state elections and 2019 Lok Sabha election.',
        sourceRef: 'ECI Political Party Records',
      },
      {
        year: '2024',
        positionOrRole: 'Elected MP (Rae Bareli & Wayanad) & Appointed Leader of the Opposition',
        constituencyOrScope: '36-Rae Bareli (UP)',
        party: 'INC',
        eventDescription: 'Won Rae Bareli by 3,90,030 votes (66.17% share); appointed Leader of the Opposition in Lok Sabha.',
        sourceRef: 'ECI 2024 Form 21E & Lok Sabha Bulletin Part II',
      },
    ],
    electionsContested: [
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Rae Bareli',
        constituencyCode: 'S24-PC36',
        party: 'INC',
        votesSecured: 687649,
        voteSharePct: 66.17,
        result: 'WON',
        marginVotes: 390030,
        opponentName: 'Dinesh Pratap Singh (BJP)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S24-PC36)',
      },
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Wayanad',
        constituencyCode: 'S11-PC04',
        party: 'INC',
        votesSecured: 647445,
        voteSharePct: 59.69,
        result: 'WON',
        marginVotes: 364422,
        opponentName: 'Annie Raja (CPI)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S11-PC04)',
      },
      {
        year: 2019,
        electionType: 'Lok Sabha (17th)',
        constituencyName: 'Amethi',
        constituencyCode: 'S24-PC37',
        party: 'INC',
        votesSecured: 413394,
        voteSharePct: 43.84,
        result: 'RUNNER_UP',
        marginVotes: 55120,
        opponentName: 'Smriti Irani (BJP)',
        sourceCitation: 'ECI Statistical Report 2019',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '2004–Present',
        partyOrAlliance: 'Indian National Congress (INC) · UPA (2004–2023) · INDIA Coalition (2023–Present)',
        role: 'Leader of the Opposition (Lok Sabha)',
        documentedNotes: 'Coordinated seat-sharing with Samajwadi Party (SP) in Uttar Pradesh for the 2024 Lok Sabha cycle.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2024 Lok Sabha Nomination (Form 26 — Rae Bareli)',
      movableAssetsInr: '₹9,24,59,264 (Mutual Funds, Equities, Sovereign Gold Bonds, Bank Deposits)',
      immovableAssetsInr: '₹11,15,02,598 (Agricultural land in Mehrauli & commercial space in Gurugram)',
      liabilitiesInr: '₹49,79,184',
      pendingCasesCount: 18,
      convictionsCount: 0,
      legalDisclaimer:
        'Supreme Court of India stayed the 2023 Surat court defamation conviction on 4 August 2023; pending cases are self-declared on Form 26 and do not constitute final convictions.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: '14th, 15th, 16th, 17th & 18th Lok Sabha',
      attendanceNote: 'Recorded in Lok Sabha Secretariat Member Attendance Portal.',
      debatesParticipated: 'Leader of Opposition interventions on Union Budget 2024–25, Agnipath scheme, NEET examination, and MSP legal guarantee.',
      questionsAsked: '310+ Parliamentary Questions across terms.',
      committeeMemberships: ['Standing Committee on Defence (17th LS)', 'Standing Committee on External Affairs'],
      keyConstituencyInterventions: ['AIIMS Rae Bareli operationalization debates', 'Rural employment (MGNREGA) wage revisions'],
      coverageNote: 'Verified against Sansad Digital Library.',
    },
    speechesAndStatements: [
      {
        date: '2024-07-01',
        title: 'Maiden Address as Leader of the Opposition on Motion of Thanks (18th Lok Sabha)',
        venue: 'Lok Sabha Chamber, New Delhi',
        language: 'English / Hindi',
        summaryTranscript: 'Addressed constitutional institutions, agrarian distress, MSP, and youth employment.',
        sourceCitation: 'Lok Sabha Debates Official Record',
      },
    ],
    policyAndGovernanceRecord: [
      {
        portfolioOrProgram: 'Legislative Advocacy (MGNREGA, Right to Information, Land Acquisition Act 2013)',
        officialAnnouncement: 'Supported statutory enactment of NFSA 2013 and LARR Act 2013 during 15th Lok Sabha.',
        auditedOutcomeOrExpenditure: 'Statutory Acts archived in India Code.',
        sourceRef: 'indiacode.nic.in',
      },
    ],
    publicDisputesNeutralRegister: [
      {
        date: '2023-08-04',
        matterSummary: 'Defamation proceedings (Modi surname remark) and temporary Lok Sabha disqualification (March–August 2023).',
        officialResponse: 'Challenged before the Supreme Court of India.',
        courtOrAdministrativeStatus: 'Supreme Court stayed conviction on 4 Aug 2023; Lok Sabha membership restored via Secretariat notification on 7 Aug 2023.',
        sourceCitation: 'Supreme Court Order in Crl.A. No. 2286/2023',
      },
    ],
    booksAndResearch: ['Sansad Digital Archive — Selected Parliamentary Interventions (2004–2024)'],
    associatedConstituencyCodes: ['S24-PC77', 'S24-PC74'],
    associatedPeopleIds: ['PER-NARENDRA-MODI', 'PER-AKHILESH-YADAV'],
  },
  {
    id: 'PER-YOGI-ADITYANATH',
    slug: '/personalities/yogi-adityanath',
    fullName: 'Yogi Adityanath (Ajay Mohan Bisht)',
    hindiName: 'योगी आदित्यनाथ',
    monogram: 'YA',
    currentDesignation: 'Chief Minister of Uttar Pradesh · MLA (322-Gorakhpur Urban)',
    stateOrNationalAssociation: 'Uttar Pradesh',
    currentPartyCode: 'BJP',
    currentPartyName: 'Bharatiya Janata Party',
    partyAffiliationDates: '1998–Present (BJP)',
    currentPublicOffice: '21st Chief Minister of Uttar Pradesh (since 19 March 2017; 2nd Term sworn in 25 March 2022)',
    birthAndOriginSummary: 'Born 5 June 1972 in Panchur, Pauri Garhwal, Uttarakhand.',
    educationDeclared: 'B.Sc. (Mathematics), Hemwati Nandan Bahuguna Garhwal University (1992) — Per Form 26 Affidavit',
    professionDeclared: 'Chief Minister / Mahant, Gorakhnath Math',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Born in Pauri Garhwal; graduated with a B.Sc. in Mathematics from HNB Garhwal University in 1992 before joining the Gorakhnath Math under Mahant Avaidyanath.',
      entryIntoPublicLife:
        'Elected to the 12th Lok Sabha from Gorakhpur in 1998 at age 26, becoming the youngest MP in that house.',
      majorPoliticalMilestones:
        'Won five consecutive Lok Sabha terms from Gorakhpur (1998, 1999, 2004, 2009, 2014). Sworn in as Chief Minister of Uttar Pradesh in March 2017 and re-elected in March 2022, winning 322-Gorakhpur Urban Assembly constituency.',
      historicalSignificance:
        'Longest continuously serving Chief Minister in the history of Uttar Pradesh, and the first to return to office after completing a full 5-year term.',
    },
    careerTimeline: [
      {
        year: '1998–2017',
        positionOrRole: 'Member of Parliament (5 Consecutive Terms — 12th to 16th Lok Sabha)',
        constituencyOrScope: '64-Gorakhpur (UP)',
        party: 'BJP',
        eventDescription: 'Represented Gorakhpur Parliamentary Constituency for 19 years.',
        sourceRef: 'ECI Statistical Reports 1998–2014',
      },
      {
        year: '2017–Present',
        positionOrRole: 'Chief Minister of Uttar Pradesh',
        constituencyOrScope: 'Uttar Pradesh (403 Assembly Seats)',
        party: 'BJP',
        eventDescription: 'Served as MLC (2017–2022) and elected MLA from 322-Gorakhpur Urban in 2022.',
        sourceRef: 'UP Legislative Assembly Records & ECI 2022 Report',
      },
    ],
    electionsContested: [
      {
        year: 2022,
        electionType: 'UP Legislative Assembly',
        constituencyName: 'Gorakhpur Urban',
        constituencyCode: 'S24-AC322',
        party: 'BJP',
        votesSecured: 165499,
        voteSharePct: 66.18,
        result: 'WON',
        marginVotes: 103390,
        opponentName: 'Subhawati Shukla (SP)',
        sourceCitation: 'ECI UP Assembly Statistical Report 2022',
      },
      {
        year: 2014,
        electionType: 'Lok Sabha (16th)',
        constituencyName: 'Gorakhpur',
        constituencyCode: 'S24-PC64',
        party: 'BJP',
        votesSecured: 539127,
        voteSharePct: 51.8,
        result: 'WON',
        marginVotes: 312783,
        opponentName: 'Rajmati Nishad (SP)',
        sourceCitation: 'ECI Statistical Report 2014',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '1998–Present',
        partyOrAlliance: 'Bharatiya Janata Party (BJP) & NDA UP Coalition (AD(S), RLD, NISHAD, SBSP)',
        role: 'Chief Minister & Leader of BJP Legislature Party, UP',
        documentedNotes: 'Led BJP-NDA state coalition in the 2022 Assembly election.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2022 UP Assembly Nomination (Form 26 — 322-Gorakhpur Urban)',
      movableAssetsInr: '₹1,54,94,054 (Bank Deposits, NSC, Jewellery & Licensed Arms)',
      immovableAssetsInr: '₹0',
      liabilitiesInr: '₹0',
      pendingCasesCount: 0,
      convictionsCount: 0,
      legalDisclaimer: 'Self-declared on Form 26 before Returning Officer, Gorakhpur Urban.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: 'UP Legislative Assembly (2022–Present) & 12th–16th Lok Sabha (1998–2017)',
      attendanceNote: 'Leader of the House, Uttar Pradesh Vidhan Sabha.',
      debatesParticipated: 'State Budget Presentations, Law & Order / Police Commissionerate Debates, Expressway & Industrial Policy.',
      questionsAsked: '280+ Lok Sabha Questions (1998–2017) on Japanese Encephalitis (AES), Gorakhpur AIIMS, and fertilizer revival.',
      committeeMemberships: ['Leader of the House, UP Vidhan Sabha'],
      keyConstituencyInterventions: ['Purvanchal & Ganga Expressways', 'One District One Product (ODOP) Programme'],
      coverageNote: 'Verified via UP Vidhan Sabha Proceedings.',
    },
    speechesAndStatements: [
      {
        date: '2026-02-15',
        title: 'Address on Uttar Pradesh Annual Budget & Infrastructure Capex',
        venue: 'Vidhan Bhavan, Lucknow',
        language: 'Hindi',
        summaryTranscript: 'Presented state fiscal deficit metrics, expressway network expansion, and ODOP export figures.',
        sourceCitation: 'UP Legislative Assembly Official Record',
      },
    ],
    policyAndGovernanceRecord: [
      {
        portfolioOrProgram: 'Home, General Administration, Appointment, Industrial Development',
        officialAnnouncement: 'Purvanchal Expressway, Bundelkhand Expressway, Police Commissionerate System in 7 cities (including Varanasi).',
        auditedOutcomeOrExpenditure: 'Audited in CAG State Finances Report — Uttar Pradesh.',
        sourceRef: 'cag.gov.in & budget.up.nic.in',
      },
    ],
    publicDisputesNeutralRegister: [
      {
        date: '2024-07-18',
        matterSummary: 'Legislative and judicial debates regarding municipal demolition procedures and food-stall nameplates.',
        officialResponse: 'State government cited municipal encroachment laws and food safety hygiene transparency.',
        courtOrAdministrativeStatus: 'Supreme Court issued pan-India procedural due-process guidelines in November 2024.',
        sourceCitation: 'Supreme Court of India Judgment Archive (Nov 2024)',
      },
    ],
    booksAndResearch: ['Uttar Pradesh Vidhan Sabha Compendium (2017–2026)'],
    associatedConstituencyCodes: ['S24-PC77', 'S24-PC74', 'S24-PC04'],
    associatedPeopleIds: ['PER-NARENDRA-MODI', 'PER-AKHILESH-YADAV', 'PER-BP-SAROJ'],
  },
  {
    id: 'PER-AKHILESH-YADAV',
    slug: '/personalities/akhilesh-yadav',
    fullName: 'Akhilesh Yadav',
    hindiName: 'अखिलेश यादव',
    monogram: 'AY',
    currentDesignation: 'National President, Samajwadi Party · Member of Parliament (Kannauj)',
    stateOrNationalAssociation: 'Uttar Pradesh · National',
    currentPartyCode: 'SP',
    currentPartyName: 'Samajwadi Party',
    partyAffiliationDates: '2000–Present (SP)',
    currentPublicOffice: 'Member of Parliament, 18th Lok Sabha (42-Kannauj) & SP Parliamentary Party Leader',
    birthAndOriginSummary: 'Born 1 July 1973 in Saifai, Etawah District, Uttar Pradesh.',
    educationDeclared: 'B.E. (Civil Environmental Engineering), University of Mysore; M.E., University of Sydney — Per Form 26 Affidavit',
    professionDeclared: 'Agriculture, Engineer & Social/Political Service',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Born in Saifai, Etawah to former Defence Minister and UP Chief Minister Mulayam Singh Yadav. Educated at Dholpur Military School, SJCE Mysore, and University of Sydney.',
      entryIntoPublicLife:
        'First elected to the 13th Lok Sabha from Kannauj in a 2000 by-election at age 26.',
      majorPoliticalMilestones:
        'Served as 20th Chief Minister of Uttar Pradesh (2012–2017), Leader of the Opposition in UP Assembly (2022–2024), and led the Samajwadi Party to its highest-ever tally of 37 Lok Sabha seats in the 2024 general election.',
      historicalSignificance:
        'Youngest person to assume office as Chief Minister of Uttar Pradesh (2012) and architect of the 2024 PDA (Pichhda, Dalit, Alpsankhyak) electoral strategy in UP.',
    },
    careerTimeline: [
      {
        year: '2012–2017',
        positionOrRole: '20th Chief Minister of Uttar Pradesh',
        constituencyOrScope: 'Uttar Pradesh',
        party: 'SP',
        eventDescription: 'Initiated Agra–Lucknow Expressway, Lucknow Metro Phase-I, and 1090/UP-100 emergency response systems.',
        sourceRef: 'UP Legislative Assembly & ECI 2012 Report',
      },
      {
        year: '2022–2024',
        positionOrRole: 'Leader of the Opposition, UP Legislative Assembly',
        constituencyOrScope: '110-Karhal (Mainpuri)',
        party: 'SP',
        eventDescription: 'Elected MLA from Karhal; resigned in June 2024 upon election to the 18th Lok Sabha.',
        sourceRef: 'ECI UP Assembly Report 2022',
      },
      {
        year: '2024',
        positionOrRole: 'Elected MP (18th Lok Sabha — Kannauj) & SP Parliamentary Party Leader',
        constituencyOrScope: '42-Kannauj (UP)',
        party: 'SP',
        eventDescription: 'Won Kannauj by 1,70,922 votes; SP became the third-largest party in the 18th Lok Sabha (37 MPs).',
        sourceRef: 'ECI 2024 Form 21E',
      },
    ],
    electionsContested: [
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Kannauj',
        constituencyCode: 'S24-PC42',
        party: 'SP',
        votesSecured: 642292,
        voteSharePct: 52.74,
        result: 'WON',
        marginVotes: 170922,
        opponentName: 'Subrat Pathak (BJP)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S24-PC42)',
      },
      {
        year: 2022,
        electionType: 'UP Legislative Assembly',
        constituencyName: 'Karhal',
        constituencyCode: 'S24-AC110',
        party: 'SP',
        votesSecured: 148196,
        voteSharePct: 60.12,
        result: 'WON',
        marginVotes: 67504,
        opponentName: 'S.P. Singh Baghel (BJP)',
        sourceCitation: 'ECI UP Assembly Report 2022',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '2017–Present',
        partyOrAlliance: 'National President, Samajwadi Party (SP) · INDIA Seat-Sharing Coalition (2024)',
        role: 'National President',
        documentedNotes: 'Formed cycle-specific seat-sharing alliances with INC (2017, 2024), BSP (2019), and RLD (2022).',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2024 Lok Sabha Nomination (Form 26 — 42-Kannauj)',
      movableAssetsInr: '₹9,12,91,728 (Spouse combined ₹26.34 Cr total assets)',
      immovableAssetsInr: '₹17,22,06,209 (Agricultural & residential properties in Etawah and Lucknow)',
      liabilitiesInr: '₹25,40,000',
      pendingCasesCount: 0,
      convictionsCount: 0,
      legalDisclaimer: 'Self-declared on Form 26 before Returning Officer, Kannauj.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: '13th, 14th, 15th, 17th & 18th Lok Sabha',
      attendanceNote: 'Active Parliamentary Party Leader in 18th Lok Sabha.',
      debatesParticipated: 'Union Budget 2024–25, Caste Census demand, Purvanchal irrigation & fertiliser supply.',
      questionsAsked: '190+ Questions across Lok Sabha terms.',
      committeeMemberships: ['Committee on Environment & Forests (14th/15th LS)'],
      keyConstituencyInterventions: ['Agra-Lucknow Expressway', 'Purvanchal & Jaunpur medical college allocations'],
      coverageNote: 'Verified against Lok Sabha Secretariat Records.',
    },
    speechesAndStatements: [
      {
        date: '2024-07-23',
        title: 'Intervention on Union Budget & Uttar Pradesh Infrastructure Allocations',
        venue: 'Lok Sabha Chamber, New Delhi',
        language: 'Hindi',
        summaryTranscript: 'Raised farmer MSP procurement, youth recruitment exams, and flood control in Purvanchal.',
        sourceCitation: 'Lok Sabha Debates Official Record',
      },
    ],
    policyAndGovernanceRecord: [
      {
        portfolioOrProgram: 'Chief Minister of UP (2012–2017)',
        officialAnnouncement: 'Agra-Lucknow Expressway (302 km), Lucknow Metro, Samajwadi Ambulance Service (108/102).',
        auditedOutcomeOrExpenditure: 'Audited in CAG Civil & Commercial Reports for Uttar Pradesh (2013–2017).',
        sourceRef: 'cag.gov.in',
      },
    ],
    publicDisputesNeutralRegister: [],
    booksAndResearch: ['UP Vidhan Sabha Leader of Opposition Interventions Compendium (2022–2024)'],
    associatedConstituencyCodes: ['S24-PC74', 'S24-PC77', 'S24-PC04'],
    associatedPeopleIds: ['PER-PRIYA-SAROJ', 'PER-RAHUL-GANDHI', 'PER-YOGI-ADITYANATH'],
  },
  {
    id: 'PER-BP-SAROJ',
    slug: '/personalities/bp-saroj',
    fullName: 'Bholanath (B.P. Saroj)',
    hindiName: 'भोलानाथ (बी.पी. सरोज)',
    monogram: 'BS',
    currentDesignation: 'Former Member of Parliament (17th Lok Sabha, 2019–2024) · BJP Candidate (74-Machhlishahr)',
    stateOrNationalAssociation: 'Uttar Pradesh (Machhlishahr / Jaunpur)',
    currentPartyCode: 'BJP',
    currentPartyName: 'Bharatiya Janata Party',
    partyAffiliationDates: '2014–2018 (BSP) · 2019–Present (BJP)',
    currentPublicOffice: 'Former Member of Parliament, 17th Lok Sabha (74-Machhlishahr SC)',
    birthAndOriginSummary: 'Born in Mungra Badshahpur / Machhlishahr belt, Jaunpur District, Uttar Pradesh.',
    educationDeclared: 'Graduate (B.A.) — Per Form 26 Affidavit',
    professionDeclared: 'Business, Social Service & Public Representative',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Hails from Jaunpur district in the Purvanchal region; active in social welfare, sports promotion, and rural institutional philanthropy before contesting parliamentary elections.',
      entryIntoPublicLife:
        'Contested the 2014 Lok Sabha election from 74-Machhlishahr (SC) on a BSP ticket, finishing second with 2,66,055 votes (26.66% share).',
      majorPoliticalMilestones:
        'Joined the Bharatiya Janata Party ahead of the 2019 General Election and won 74-Machhlishahr (SC) with 4,88,397 votes (47.19% share) in a historic 181-vote victory over Tufani Saroj. Renominated by BJP in 2024, securing 4,15,442 votes.',
      historicalSignificance:
        'Key political personality in Machhlishahr and Jaunpur, central to the 2014, 2019, and 2024 three-cycle parliamentary rivalry.',
    },
    careerTimeline: [
      {
        year: '2014',
        positionOrRole: 'Runner-Up Parliamentary Candidate (16th Lok Sabha)',
        constituencyOrScope: '74-Machhlishahr (SC)',
        party: 'BSP',
        eventDescription: 'Polled 2,66,055 votes (26.66% share).',
        sourceRef: 'ECI Statistical Report 2014',
      },
      {
        year: '2019–2024',
        positionOrRole: 'Member of Parliament (17th Lok Sabha)',
        constituencyOrScope: '74-Machhlishahr (SC)',
        party: 'BJP',
        eventDescription: 'Won by 181 votes (4,88,397 votes); served on Parliamentary Standing Committee on Coal, Mines and Steel.',
        sourceRef: 'ECI Statistical Report 2019 & Lok Sabha Who’s Who',
      },
      {
        year: '2024',
        positionOrRole: 'BJP Parliamentary Candidate (18th Lok Sabha)',
        constituencyOrScope: '74-Machhlishahr (SC)',
        party: 'BJP',
        eventDescription: 'Polled 4,15,442 votes (39.19% share) against Priya Saroj (SP).',
        sourceRef: 'ECI 2024 Form 21E',
      },
    ],
    electionsContested: [
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Machhlishahr (SC)',
        constituencyCode: 'S24-PC74',
        party: 'BJP',
        votesSecured: 415442,
        voteSharePct: 39.19,
        result: 'RUNNER_UP',
        marginVotes: 35850,
        opponentName: 'Priya Saroj (SP)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S24-PC74)',
      },
      {
        year: 2019,
        electionType: 'Lok Sabha (17th)',
        constituencyName: 'Machhlishahr (SC)',
        constituencyCode: 'S24-PC74',
        party: 'BJP',
        votesSecured: 488397,
        voteSharePct: 47.19,
        result: 'WON',
        marginVotes: 181,
        opponentName: 'Tufani Saroj (BSP)',
        sourceCitation: 'ECI Statistical Report 2019',
      },
      {
        year: 2014,
        electionType: 'Lok Sabha (16th)',
        constituencyName: 'Machhlishahr (SC)',
        constituencyCode: 'S24-PC74',
        party: 'BSP',
        votesSecured: 266055,
        voteSharePct: 26.66,
        result: 'RUNNER_UP',
        marginVotes: 172155,
        opponentName: 'Ram Charitra Nishad (BJP)',
        sourceCitation: 'ECI Statistical Report 2014',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '2014–2018',
        partyOrAlliance: 'Bahujan Samaj Party (BSP)',
        role: 'Parliamentary Candidate (2014)',
        documentedNotes: 'Contested 2014 General Election on BSP symbol.',
      },
      {
        period: '2019–Present',
        partyOrAlliance: 'Bharatiya Janata Party (BJP — NDA)',
        role: 'Member of Parliament (2019–2024) & 2024 Candidate',
        documentedNotes: 'Joined BJP in March 2019.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2024 Lok Sabha Nomination (Form 26 — 74-Machhlishahr)',
      movableAssetsInr: '₹4,82,14,000 (Combined family movable assets declared on Form 26)',
      immovableAssetsInr: '₹14,65,00,000',
      liabilitiesInr: '₹1,12,00,000',
      pendingCasesCount: 1,
      convictionsCount: 0,
      legalDisclaimer: 'Self-declared on Form 26 before RO Jaunpur; pending case is not a conviction.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: '17th Lok Sabha (2019–2024)',
      attendanceNote: '91% attendance recorded across 17th Lok Sabha sessions.',
      debatesParticipated: '44 Parliamentary Debates (Railways stoppages at Mariahu/Zafarabad, NH-31 bypass, rural health centres).',
      questionsAsked: '178 Starred and Unstarred Questions in the 17th Lok Sabha.',
      committeeMemberships: ['Standing Committee on Coal, Mines and Steel'],
      keyConstituencyInterventions: [
        'Demand for express train halts at Zafarabad, Mariahu, and Kerakat railway stations',
        'Review of Jal Jeevan Mission overhead tanks across Machhlishahr blocks',
      ],
      coverageNote: 'Verified against 17th Lok Sabha Member Participation Portal.',
    },
    speechesAndStatements: [
      {
        date: '2023-08-09',
        title: 'Rule 377 Intervention on Railway Overbridges and Express Halts in Machhlishahr',
        venue: 'Lok Sabha, New Delhi',
        language: 'Hindi',
        summaryTranscript: 'Requested railway overbridge construction and passenger amenities in Jaunpur and Pindra segments.',
        sourceCitation: 'Lok Sabha Debates (17th LS, Session XII)',
      },
    ],
    policyAndGovernanceRecord: [
      {
        portfolioOrProgram: 'MPLADS (74-Machhlishahr — 17th Lok Sabha)',
        officialAnnouncement: 'Recommended rural drinking water handpumps, solar street lights, and school boundary walls.',
        auditedOutcomeOrExpenditure: '96.4% MPLADS utilization reported in MoSPI MPLADS portal.',
        sourceRef: 'mplads.gov.in',
      },
    ],
    publicDisputesNeutralRegister: [
      {
        date: '2019-05-24',
        matterSummary: '2019 Machhlishahr counting-day postal ballot & VVPAT verification petition (181-vote margin).',
        officialResponse: 'Returning Officer Jaunpur certified Form 21E after statutory verification.',
        courtOrAdministrativeStatus: 'Result upheld; served full 5-year term (2019–2024).',
        sourceCitation: 'ECI Statutory Form 21E (2019)',
      },
    ],
    booksAndResearch: ['17th Lok Sabha Who’s Who — Lok Sabha Secretariat (2020)'],
    associatedConstituencyCodes: ['S24-PC74'],
    associatedPeopleIds: ['PER-PRIYA-SAROJ', 'PER-YOGI-ADITYANATH', 'PER-NARENDRA-MODI'],
  },
  {
    id: 'PER-PRIYA-SAROJ',
    slug: '/personalities/priya-saroj',
    fullName: 'Priya Saroj',
    hindiName: 'प्रिया सरोज',
    monogram: 'PS',
    currentDesignation: 'Member of Parliament, 18th Lok Sabha (74-Machhlishahr SC)',
    stateOrNationalAssociation: 'Uttar Pradesh (Machhlishahr / Jaunpur / Varanasi)',
    currentPartyCode: 'SP',
    currentPartyName: 'Samajwadi Party',
    partyAffiliationDates: '2022–Present (SP)',
    currentPublicOffice: 'Member of Parliament, 18th Lok Sabha (elected 4 June 2024)',
    birthAndOriginSummary: 'Born 23 November 1998 in Varanasi, Uttar Pradesh; daughter of three-time MP and Kerakat MLA Tufani Saroj.',
    educationDeclared: 'B.A. (University of Delhi, 2019); LL.B. (Amity University, Noida, 2022) — Per Form 26 Affidavit',
    professionDeclared: 'Advocate (Supreme Court / High Court) & Member of Parliament',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Born in Varanasi in 1998; completed schooling at Air Force Golden Jubilee Institute, New Delhi, B.A. from Delhi University, and LL.B. in 2022.',
      entryIntoPublicLife:
        'Campaigned in the 2022 Uttar Pradesh Assembly elections in Kerakat (SC) and entered parliamentary politics in 2024 as the Samajwadi Party (INDIA alliance) candidate for 74-Machhlishahr (SC).',
      majorPoliticalMilestones:
        'Elected to the 18th Lok Sabha on 4 June 2024 at age 25, polling 4,51,292 votes (42.57% share) and defeating incumbent BJP MP B.P. Saroj by 35,850 votes.',
      historicalSignificance:
        'One of the two youngest Members of Parliament elected to the 18th Lok Sabha in 2024.',
    },
    careerTimeline: [
      {
        year: '2024',
        positionOrRole: 'Elected Member of Parliament (18th Lok Sabha)',
        constituencyOrScope: '74-Machhlishahr (SC), Uttar Pradesh',
        party: 'SP',
        eventDescription: 'Won 74-Machhlishahr (SC) by 35,850 votes (4,51,292 votes vs 4,15,442 for B.P. Saroj).',
        sourceRef: 'ECI 2024 Form 21E (S24-PC74)',
      },
    ],
    electionsContested: [
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Machhlishahr (SC)',
        constituencyCode: 'S24-PC74',
        party: 'SP',
        votesSecured: 451292,
        voteSharePct: 42.57,
        result: 'WON',
        marginVotes: 35850,
        opponentName: 'B.P. Saroj (BJP)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S24-PC74)',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '2024–Present',
        partyOrAlliance: 'Samajwadi Party (SP) — INDIA Coalition',
        role: 'Member of Parliament (74-Machhlishahr)',
        documentedNotes: 'Elected on SP symbol in the 18th Lok Sabha.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2024 Lok Sabha Nomination (Form 26 — 74-Machhlishahr)',
      movableAssetsInr: '₹11,25,719 (Bank balance and personal effects declared on Form 26)',
      immovableAssetsInr: '₹0',
      liabilitiesInr: '₹0',
      pendingCasesCount: 0,
      convictionsCount: 0,
      legalDisclaimer: 'Self-declared on Form 26 before Returning Officer, Jaunpur.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: '18th Lok Sabha (2024–Present)',
      attendanceNote: '96% attendance in 18th Lok Sabha sessions.',
      debatesParticipated: 'Zero Hour and Special Mentions on rural youth employment, Kerakat/Machhlishahr road infrastructure, and university scholarships.',
      questionsAsked: '28 Parliamentary Questions (2024–2026).',
      committeeMemberships: ['Standing Committee on Social Justice and Empowerment'],
      keyConstituencyInterventions: [
        'Raised incomplete Jal Jeevan Mission road repairs in Machhlishahr and Mariyahu blocks',
        'Demanded trauma centre upgrade and railway overbridge at Mariahu and Zafarabad',
      ],
      coverageNote: 'Verified against 18th Lok Sabha Sansad Portal.',
    },
    speechesAndStatements: [
      {
        date: '2024-08-01',
        title: 'Lok Sabha Intervention on Rural Infrastructure and Youth Employment in Machhlishahr',
        venue: 'Lok Sabha Chamber, New Delhi',
        language: 'Hindi',
        summaryTranscript: 'Highlighted rural road connectivity, canal tail-end water, and college infrastructure in Jaunpur and Pindra.',
        sourceCitation: 'Lok Sabha Debates (18th LS)',
      },
    ],
    policyAndGovernanceRecord: [
      {
        portfolioOrProgram: 'MPLADS (74-Machhlishahr — 18th Lok Sabha)',
        officialAnnouncement: 'Allocated initial MPLADS tranche toward solar high-mast lights and rural library/drinking water units.',
        auditedOutcomeOrExpenditure: 'Tracked under District Rural Development Agency (DRDA) Jaunpur.',
        sourceRef: 'mplads.gov.in',
      },
    ],
    publicDisputesNeutralRegister: [],
    booksAndResearch: ['18th Lok Sabha Biographical Sketch — Sansad Portal (2024)'],
    associatedConstituencyCodes: ['S24-PC74'],
    associatedPeopleIds: ['PER-BP-SAROJ', 'PER-AKHILESH-YADAV'],
  },
  {
    id: 'PER-MAMATA-BANERJEE',
    slug: '/personalities/mamata-banerjee',
    fullName: 'Mamata Banerjee',
    hindiName: 'ममता बनर्जी',
    monogram: 'MB',
    currentDesignation: 'Chief Minister of West Bengal · Chairperson, All India Trinamool Congress',
    stateOrNationalAssociation: 'West Bengal · National',
    currentPartyCode: 'AITC',
    currentPartyName: 'All India Trinamool Congress',
    partyAffiliationDates: '1998–Present (Founder-Chairperson, AITC)',
    currentPublicOffice: '8th Chief Minister of West Bengal (since 20 May 2011; 3rd Term)',
    birthAndOriginSummary: 'Born 5 January 1955 in Kolkata, West Bengal.',
    educationDeclared: 'M.A. (Calcutta University), B.Ed., LL.B. (Jogesh Chandra Chaudhuri Law College) — Per Form 26 Affidavit',
    professionDeclared: 'Chief Minister / Author & Social Worker',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation: 'Born in Kolkata; completed M.A. in Islamic History, B.Ed., and LL.B. from the University of Calcutta.',
      entryIntoPublicLife: 'First elected to the 8th Lok Sabha in 1984 from Jadavpur at age 29, defeating veteran CPI(M) leader Somnath Chatterjee.',
      majorPoliticalMilestones: 'Founded the All India Trinamool Congress (AITC) on 1 January 1998; served six terms in the Lok Sabha from Kolkata Dakshin, twice as Union Minister of Railways, and three consecutive terms as Chief Minister of West Bengal (2011, 2016, 2021).',
      historicalSignificance: 'First woman Chief Minister of West Bengal; ended the 34-year Left Front government in May 2011.',
    },
    careerTimeline: [
      {
        year: '1998',
        positionOrRole: 'Founded All India Trinamool Congress (AITC)',
        constituencyOrScope: 'West Bengal',
        party: 'AITC',
        eventDescription: 'Registered AITC with the Election Commission of India.',
        sourceRef: 'ECI Political Party Compendium',
      },
      {
        year: '2011–Present',
        positionOrRole: 'Chief Minister of West Bengal (3 Terms)',
        constituencyOrScope: '159-Bhabanipur (Kolkata)',
        party: 'AITC',
        eventDescription: 'Sworn in May 2011, re-elected 2016 and 2021.',
        sourceRef: 'ECI West Bengal Assembly Statistical Reports',
      },
    ],
    electionsContested: [
      {
        year: 2021,
        electionType: 'WB Assembly By-Election',
        constituencyName: 'Bhabanipur',
        constituencyCode: 'S25-AC159',
        party: 'AITC',
        votesSecured: 85263,
        voteSharePct: 71.9,
        result: 'WON',
        marginVotes: 58835,
        opponentName: 'Priyanka Tibrewal (BJP)',
        sourceCitation: 'ECI By-Election Result Sheet Oct 2021',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '1998–Present',
        partyOrAlliance: 'All India Trinamool Congress (AITC)',
        role: 'Chairperson',
        documentedNotes: 'Contested all 42 West Bengal Lok Sabha seats independently in 2024 while remaining part of national opposition dialogues.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2021 Bhabanipur Assembly Nomination (Form 26)',
      movableAssetsInr: '₹16,72,352 (Bank Deposits & NSC; takes zero salary as CM)',
      immovableAssetsInr: '₹0',
      liabilitiesInr: '₹0',
      pendingCasesCount: 0,
      convictionsCount: 0,
      legalDisclaimer: 'Self-declared on Form 26 before RO Kolkata South.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: 'West Bengal Legislative Assembly (2011–Present) & 8th, 10th–15th Lok Sabha',
      attendanceNote: 'Leader of the House, West Bengal Legislative Assembly.',
      debatesParticipated: 'Union Railway Budgets (2000–2001, 2009–2011), Federal Finance Commission devolutions.',
      questionsAsked: 'Extensive Lok Sabha record (1984–2011).',
      committeeMemberships: ['Former Union Cabinet Minister of Railways, Coal, Youth Affairs & Sports'],
      keyConstituencyInterventions: ['Kanyashree Prakalpa (UN Public Service Award)', 'Lakshmir Bhandar'],
      coverageNote: 'Verified against WB Assembly & Lok Sabha Archives.',
    },
    speechesAndStatements: [],
    policyAndGovernanceRecord: [],
    publicDisputesNeutralRegister: [],
    booksAndResearch: ['Struggle for Existence (1998)'],
    associatedConstituencyCodes: [],
    associatedPeopleIds: ['PER-RAHUL-GANDHI', 'PER-AKHILESH-YADAV'],
  },
  {
    id: 'PER-ARVIND-SAWANT',
    slug: '/personalities/arvind-sawant',
    fullName: 'Arvind Ganpat Sawant',
    hindiName: 'अरविंद गणपत सावंत',
    monogram: 'AS',
    currentDesignation: 'Member of Parliament, 18th Lok Sabha (31-Mumbai South)',
    stateOrNationalAssociation: 'Maharashtra (Mumbai South)',
    currentPartyCode: 'SS-UBT',
    currentPartyName: 'Shiv Sena (Uddhav Balasaheb Thackeray)',
    partyAffiliationDates: '1996–2022 (SHS) · 2022–Present (SS-UBT)',
    currentPublicOffice: 'Member of Parliament, 18th Lok Sabha (31-Mumbai South — 3rd Consecutive Term)',
    birthAndOriginSummary: 'Born 31 December 1951 in Mumbai, Maharashtra.',
    educationDeclared: 'B.Sc. (University of Mumbai) — Per Form 26 Affidavit',
    professionDeclared: 'Retired MTNL Engineer, Trade Unionist & Member of Parliament',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'VERIFIED DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation: 'Born in Mumbai; graduated with B.Sc. from Bhavan’s College, University of Mumbai, and worked as an engineer in MTNL while leading the Bharatiya Kamgar Sena.',
      entryIntoPublicLife: 'Served two terms in the Maharashtra Legislative Council (MLC, 1996–2010) before contesting the 31-Mumbai South Lok Sabha seat in 2014.',
      majorPoliticalMilestones: 'Won 31-Mumbai South three consecutive times (2014, 2019, and 2024) and served briefly as Union Cabinet Minister of Heavy Industries and Public Enterprises (May–November 2019).',
      historicalSignificance: 'First MP since S.K. Patil to win Mumbai South three consecutive times.',
    },
    careerTimeline: [
      {
        year: '2014–2024',
        positionOrRole: 'Member of Parliament (16th, 17th & 18th Lok Sabha)',
        constituencyOrScope: '31-Mumbai South (Maharashtra)',
        party: 'SS-UBT / SHS',
        eventDescription: 'Won in 2014 (margin 1,28,564), 2019 (margin 1,00,067), and 2024 (margin 52,673).',
        sourceRef: 'ECI Statistical Reports 2014, 2019, 2024',
      },
    ],
    electionsContested: [
      {
        year: 2024,
        electionType: 'Lok Sabha (18th)',
        constituencyName: 'Mumbai South',
        constituencyCode: 'S13-PC31',
        party: 'SS-UBT',
        votesSecured: 395655,
        voteSharePct: 51.2,
        result: 'WON',
        marginVotes: 52673,
        opponentName: 'Yamini Jadhav (SHS)',
        sourceCitation: 'ECI 2024 PC Result Sheet (S13-PC31)',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '2022–Present',
        partyOrAlliance: 'Shiv Sena (Uddhav Balasaheb Thackeray) — Maha Vikas Aghadi (MVA)',
        role: 'Chief Spokesperson & Leader in Lok Sabha',
        documentedNotes: 'Contested 2024 on the Flaming Torch (Mashal) symbol under MVA.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: '2024 Lok Sabha Nomination (Form 26 — 31-Mumbai South)',
      movableAssetsInr: '₹2,69,44,112',
      immovableAssetsInr: '₹2,15,00,000',
      liabilitiesInr: '₹0',
      pendingCasesCount: 2,
      convictionsCount: 0,
      legalDisclaimer: 'Self-declared on Form 26 before RO Mumbai City.',
      sourceUrl: 'https://affidavit.eci.gov.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: '16th, 17th & 18th Lok Sabha',
      attendanceNote: '94% attendance across terms.',
      debatesParticipated: 'MTNL/BSNL revival, MbPT Eastern Waterfront redevelopment, MHADA cessed building safety.',
      questionsAsked: '410+ Parliamentary Questions.',
      committeeMemberships: ['Standing Committee on Petroleum and Natural Gas', 'Public Accounts Committee (PAC)'],
      keyConstituencyInterventions: ['BDD Chawl redevelopment oversight', 'Mumbai Port Trust tenant rights'],
      coverageNote: 'Verified against Sansad Portal.',
    },
    speechesAndStatements: [],
    policyAndGovernanceRecord: [],
    publicDisputesNeutralRegister: [],
    booksAndResearch: [],
    associatedConstituencyCodes: ['S13-PC31'],
    associatedPeopleIds: [],
  },
  {
    id: 'PER-AMBEDKAR',
    slug: '/personalities/br-ambedkar',
    fullName: 'Dr. Bhimrao Ramji Ambedkar',
    hindiName: 'डॉ. भीमराव रामजी आंबेडकर',
    monogram: 'BA',
    currentDesignation: 'Chairman, Drafting Committee of the Constitution · First Minister of Law and Justice',
    stateOrNationalAssociation: 'National · Maharashtra (Mumbai) & Bengal (Constituent Assembly)',
    currentPartyCode: 'SCF / RPI',
    currentPartyName: 'Scheduled Castes Federation (SCF) / Independent Labour Party (ILP)',
    partyAffiliationDates: '1936–1942 (ILP) · 1942–1956 (SCF)',
    currentPublicOffice: 'Historical Constitutional & Parliamentary Archive (1891–1956)',
    birthAndOriginSummary: 'Born 14 April 1891 in Mhow (MP); passed away 6 December 1956 in New Delhi.',
    educationDeclared: 'B.A. (Bombay), M.A., Ph.D. (Columbia University), D.Sc. (London School of Economics), Barrister-at-Law (Gray’s Inn)',
    professionDeclared: 'Jurist, Economist, Constitutional Architect & Statesman',
    dataAsOf: '17 Nov 2026',
    universalPageState: 'HISTORICAL DATA AVAILABLE',
    biographySections: {
      earlyLifeAndEducation:
        'Earned doctorates in Economics from Columbia University and the London School of Economics, and was called to the Bar at Gray’s Inn, London.',
      entryIntoPublicLife:
        'Testified before the Southborough Franchise Committee (1919) advocating universal adult franchise and representation; elected to the Bombay Legislative Assembly in 1937 as leader of the Independent Labour Party.',
      majorPoliticalMilestones:
        'Chaired the Drafting Committee of the Constituent Assembly of India (1947–1950), authoring the constitutional framework for Article 324 (Election Commission of India) and Article 326 (Universal Adult Suffrage). Served as India’s first Minister of Law (1947–1951) and piloted the Representation of the People Acts of 1950 and 1951.',
      historicalSignificance:
        'Principal architect of the Constitution of India and the statutory architecture of India’s electoral system.',
    },
    careerTimeline: [
      {
        year: '1947–1951',
        positionOrRole: 'Chairman, Drafting Committee & First Union Minister of Law',
        constituencyOrScope: 'Constituent Assembly of India & Provisional Parliament',
        party: 'SCF',
        eventDescription: 'Piloted the Constitution of India and the Representation of the People Act, 1950 & 1951.',
        sourceRef: 'Constituent Assembly Debates Official Record (Vol. VIII–XI)',
      },
      {
        year: '1952',
        positionOrRole: 'Member of Rajya Sabha (Bombay State) & 1st Lok Sabha Candidate',
        constituencyOrScope: 'Bombay City North (Dual-Member Constituency)',
        party: 'SCF',
        eventDescription: 'Contested Bombay City North in 1952 (polled 1,23,576 votes) and served in the Rajya Sabha (1952–1956).',
        sourceRef: 'ECI Statistical Report on the First General Elections in India, 1951–52',
      },
    ],
    electionsContested: [
      {
        year: 1952,
        electionType: 'Lok Sabha (1st General Election — Dual-Member Seat)',
        constituencyName: 'Bombay City North',
        constituencyCode: 'BOMBAY-PC1952',
        party: 'SCF',
        votesSecured: 123576,
        voteSharePct: 17.27,
        result: 'RUNNER_UP',
        marginVotes: 14561,
        opponentName: 'Narayan Sadoba Kajrolkar (INC)',
        sourceCitation: 'ECI Statistical Report 1951–52 Vol. II (p. 210)',
      },
    ],
    partyAndAllianceHistory: [
      {
        period: '1942–1956',
        partyOrAlliance: 'All India Scheduled Castes Federation (SCF)',
        role: 'Founder',
        documentedNotes: 'Formed electoral alliance with Socialist Party (Ashoka Mehta) in the 1951–52 Bombay City North contest.',
      },
    ],
    publicRecordAndAffidavit: {
      affidavitCycle: 'Historical Public Record (Pre-2003 Form 26 Era)',
      movableAssetsInr: 'Not Applicable (Form 26 introduced post-2002/2003 Supreme Court ADR judgment)',
      immovableAssetsInr: 'Rajgruha (Dadar, Mumbai — Personal Library & Residence)',
      liabilitiesInr: 'Not Applicable',
      pendingCasesCount: 0,
      convictionsCount: 0,
      legalDisclaimer: 'Historical archive entry prior to Section 33A RP Act affidavit mandate.',
      sourceUrl: 'https://eparlib.nic.in/',
    },
    parliamentaryPerformance: {
      houseAndTerm: 'Constituent Assembly (1946–50), Provisional Parliament (1950–52), Rajya Sabha (1952–56)',
      attendanceNote: '100% presence during Constituent Assembly clause-by-clause drafting.',
      debatesParticipated: 'Article 324 (Independent Election Commission), Article 326 (Adult Suffrage), Hindu Code Bill, States Reorganization.',
      questionsAsked: 'Historical Constituent Assembly & Rajya Sabha Debates.',
      committeeMemberships: ['Chairman, Drafting Committee of the Constitution'],
      keyConstituencyInterventions: ['Enactment of Representation of the People Act 1950 & 1951'],
      coverageNote: 'Complete public-domain digitization available in Sansad Digital Library.',
    },
    speechesAndStatements: [
      {
        date: '1949-06-15',
        title: 'Constituent Assembly Speech Moving Article 289 (Article 324 — Independent Election Commission)',
        venue: 'Constitution Hall (Central Hall), New Delhi',
        language: 'English',
        summaryTranscript:
          'Explained why the superintendence, direction, and control of elections must be vested in a permanent, independent Election Commission free from executive interference.',
        sourceCitation: 'Constituent Assembly Debates, Vol. VIII, 15 June 1949',
      },
    ],
    policyAndGovernanceRecord: [],
    publicDisputesNeutralRegister: [],
    booksAndResearch: [
      'Dr. Babasaheb Ambedkar: Writings and Speeches (BAWS, Vols. 1–22, Govt of Maharashtra / Ministry of Social Justice)',
      'Thoughts on Linguistic States (1955)',
    ],
    associatedConstituencyCodes: ['S13-PC31'],
    associatedPeopleIds: [],
  },
];

export const PARTIES_AND_ALLIANCES_ENCYCLOPEDIA: PartyAndAllianceEncyclopediaRecord[] = [
  {
    id: 'PARTY-BJP',
    code: 'BJP',
    officialName: 'Bharatiya Janata Party',
    hindiName: 'भारतीय जनता पार्टी',
    entityType: 'NATIONAL_PARTY',
    electionSymbol: 'Lotus (कमल)',
    eciRecognitionStatus: 'Recognised National Party (ECI Notification)',
    foundedYear: '6 April 1980 (Predecessor: Bharatiya Jana Sangh, 1951)',
    founders: ['Atal Bihari Vajpayee', 'Lal Krishna Advani', 'Murali Manohar Joshi', 'Vijaya Raje Scindia'],
    currentLeadership: 'J.P. Nadda / National Executive · Parliamentary Party Leader: Narendra Modi',
    headquarters: '6-A, Deen Dayal Upadhyaya Marg, New Delhi',
    lokSabhaSeats2024: 240,
    statePresenceSummary: 'Governing/Coalition in Centre and 20 States/UTs including UP, Maharashtra, Gujarat, MP, Rajasthan, Assam, Odisha.',
    formationAndSplitsHistory:
      'Founded in April 1980 following the split of the Janata Party over dual membership with the RSS; traces ideological lineage to Syama Prasad Mookerjee’s Bharatiya Jana Sangh (1951).',
    manifestoAndPolicyThemes: [
      'Infrastructure Capex & Viksit Bharat 2047',
      'Direct Benefit Transfer (DBT) & Welfare Saturation',
      'Cultural Nationalism & Uniform Civil Code',
    ],
    allianceHistoryByCycle: [
      {
        cycle: '2024 (18th Lok Sabha)',
        coalitionName: 'National Democratic Alliance (NDA)',
        partnerParties: ['TDP', 'JD(U)', 'SHS', 'LJP(RV)', 'RLD', 'JDS', 'AD(S)', 'JSP'],
        scopeAndStatus: 'Active Governing Coalition at the Centre (293 Lok Sabha MPs)',
      },
      {
        cycle: '1998–2004 (12th & 13th Lok Sabha)',
        coalitionName: 'NDA (Vajpayee Era)',
        partnerParties: ['TDP (Outside Support)', 'DMK (1999)', 'JD(U)', 'SHS', 'BJD', 'AITC'],
        scopeAndStatus: 'Historical Cycle Composition — Do not conflate with 2024 partners',
      },
    ],
    officialSourceRef: 'ECI Compendium of Recognised Political Parties & Symbols Order',
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'PARTY-INC',
    code: 'INC',
    officialName: 'Indian National Congress',
    hindiName: 'भारतीय राष्ट्रीय कांग्रेस',
    entityType: 'NATIONAL_PARTY',
    electionSymbol: 'Hand (हाथ)',
    eciRecognitionStatus: 'Recognised National Party (ECI Notification)',
    foundedYear: '28 December 1885 (Mumbai)',
    founders: ['Allan Octavian Hume', 'Dadabhai Naoroji', 'Dinshaw Edulji Wacha', 'Womesh Chunder Bonnerjee'],
    currentLeadership: 'Mallikarjun Kharge (President) · Rahul Gandhi (LoP, Lok Sabha)',
    headquarters: '24, Akbar Road / Indira Bhawan, New Delhi',
    lokSabhaSeats2024: 99,
    statePresenceSummary: 'Governing in Karnataka, Telangana, Himachal Pradesh; Coalition in Tamil Nadu, Jharkhand, J&K.',
    formationAndSplitsHistory:
      'Founded in 1885; major post-independence splits in 1969 (INC-R vs INC-O), 1978 (INC-I), 1998 (AITC), and 1999 (NCP). Symbol evolved from Two Bullocks with Yoke (1952–69) to Cow and Calf (1971–77) to Hand (1978–Present).',
    manifestoAndPolicyThemes: [
      'Constitutional Institutionalism & Socio-Economic Caste Census',
      'Rights-Based Welfare (MGNREGA, NFSA, RTI) & Statutory MSP Guarantee',
    ],
    allianceHistoryByCycle: [
      {
        cycle: '2024 (18th Lok Sabha)',
        coalitionName: 'INDIA (Indian National Developmental Inclusive Alliance)',
        partnerParties: ['SP (in UP)', 'DMK (in TN)', 'AITC (National forum)', 'SS-UBT & NCP-SP (in MH)', 'RJD (in BR)', 'JMM (in JH)'],
        scopeAndStatus: 'Active Opposition Parliamentary Block (234 Lok Sabha MPs)',
      },
      {
        cycle: '2004–2014 (14th & 15th Lok Sabha)',
        coalitionName: 'United Progressive Alliance (UPA I & II)',
        partnerParties: ['NCP', 'DMK', 'RJD', 'LJP', 'Left Front (2004–2008 outside support)'],
        scopeAndStatus: 'Historical Governing Coalition',
      },
    ],
    officialSourceRef: 'ECI Compendium of Recognised Political Parties',
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'PARTY-SP',
    code: 'SP',
    officialName: 'Samajwadi Party',
    hindiName: 'समाजवादी पार्टी',
    entityType: 'STATE_PARTY',
    electionSymbol: 'Bicycle (साइकिल)',
    eciRecognitionStatus: 'Recognised State Party in Uttar Pradesh (3rd Largest Party in 18th Lok Sabha)',
    foundedYear: '4 October 1992 (Lucknow)',
    founders: ['Mulayam Singh Yadav', 'Janeshwar Mishra', 'Mohan Singh'],
    currentLeadership: 'Akhilesh Yadav (National President)',
    headquarters: '19, Vikramaditya Marg, Lucknow',
    lokSabhaSeats2024: 37,
    statePresenceSummary: 'Principal Opposition Party in Uttar Pradesh (111 MLAs in 2022 Assembly; 37 MPs in 2024 Lok Sabha).',
    formationAndSplitsHistory:
      'Founded in October 1992 out of the Socialist / Janata Dal tradition inspired by Dr. Ram Manohar Lohia.',
    manifestoAndPolicyThemes: [
      'Social Justice, PDA (Pichhda, Dalit, Alpsankhyak) Representation & Caste Census',
      'Agrarian MSP, Rural Irrigation & Youth Employment',
    ],
    allianceHistoryByCycle: [
      {
        cycle: '2024 (18th Lok Sabha)',
        coalitionName: 'SP–INC Seat-Sharing Alliance (INDIA Block in UP)',
        partnerParties: ['INC (17 seats)', 'SP (62 seats)', 'AITC (1 seat - Bhadohi)'],
        scopeAndStatus: 'Won 43 of 80 Lok Sabha seats in Uttar Pradesh (SP: 37, INC: 6)',
      },
      {
        cycle: '2019 (17th Lok Sabha)',
        coalitionName: 'SP–BSP–RLD Mahagathbandhan',
        partnerParties: ['BSP (38 seats)', 'SP (37 seats)', 'RLD (3 seats)'],
        scopeAndStatus: 'Dissolved in June 2019 immediately post-election (Illustrates Spec §6 cycle-specific rule)',
      },
    ],
    officialSourceRef: 'ECI Symbol Notification & CEO Uttar Pradesh Registry',
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'PARTY-BSP',
    code: 'BSP',
    officialName: 'Bahujan Samaj Party',
    hindiName: 'बहुजन समाज पार्टी',
    entityType: 'NATIONAL_PARTY',
    electionSymbol: 'Elephant (हाथी — except in Assam)',
    eciRecognitionStatus: 'Recognised National Party',
    foundedYear: '14 April 1984',
    founders: ['Kanshi Ram'],
    currentLeadership: 'Mayawati (National President)',
    headquarters: '12, Gurudwara Rakabganj Road, New Delhi / Mall Avenue, Lucknow',
    lokSabhaSeats2024: 0,
    statePresenceSummary: 'Four-time governing party in Uttar Pradesh (1995, 1997, 2002, 2007–2012 majority); 9.39% vote share in UP 2024.',
    formationAndSplitsHistory:
      'Founded on Dr. B.R. Ambedkar’s birth anniversary in 1984 emerging from BAMCEF (1978) and DS-4 (1981). Achieved first full single-party majority in UP in 2007 (206 MLAs).',
    manifestoAndPolicyThemes: [
      'Ambedkarite Constitutional Social Transformation & Bahujan Empowerment',
      'Law and Order & Welfare Infrastructure',
    ],
    allianceHistoryByCycle: [
      {
        cycle: '2024 (18th Lok Sabha)',
        coalitionName: 'Contested Independently (Ekla Chalo)',
        partnerParties: [],
        scopeAndStatus: 'Contested all 80 seats in UP without pre-poll alliance; polled 9.39% state vote share.',
      },
    ],
    officialSourceRef: 'ECI Political Party Registry',
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
];

export const HISTORICAL_EVENTS_ENCYCLOPEDIA: HistoricalEventEncyclopediaRecord[] = [
  {
    id: 'EVT-1951-FIRST-ELECTION',
    slug: '/history/first-general-election-1951-52',
    title: 'India’s First General Election (1951–52) & Universal Adult Franchise',
    hindiTitle: 'भारत का प्रथम आम चुनाव (1951–52) एवं सार्वभौमिक वयस्क मताधिकार',
    dateAndPeriod: '25 October 1951 – 21 February 1952 (68 Phases)',
    locationScope: 'All India (489 Lok Sabha Seats across 401 Constituencies · 3,283 Assembly Seats)',
    category: 'HISTORICAL_ELECTION',
    executiveSummary:
      'The largest democratic exercise in human history at its time: 17.32 crore registered electors (approx. 84% non-literate) voted immediately upon the adoption of the Constitution under Article 326, without property or educational qualifications.',
    historicalBackground:
      'Following Independence and Partition, Chief Election Commissioner Sukumar Sen organized the preparation of electoral rolls for 173 million citizens, designed 2.12 million tamper-resistant steel ballot boxes, and introduced pictorial party symbols and indelible ink (developed by CSIR-NPL) to enable universal participation.',
    chronologicalTimeline: [
      {
        date: '1950-03-21',
        milestone: 'Sukumar Sen appointed first Chief Election Commissioner of India under Article 324.',
        source: 'Ministry of Law Gazette Notification, 1950',
      },
      {
        date: '1951-10-25',
        milestone: 'First votes cast in Chini Tehsil (Kinnaur, Himachal Pradesh) ahead of Himalayan winter snowfall.',
        source: 'ECI Report on the First General Elections in India 1951–52, Vol. I',
      },
      {
        date: '1952-02-21',
        milestone: 'Polling concluded across the country with 45.7% national turnout; INC won 364 of 489 Lok Sabha seats.',
        source: 'ECI Statistical Report 1951–52, Vol. II',
      },
    ],
    keyPeopleInvolved: ['Sukumar Sen (CEC)', 'Dr. B.R. Ambedkar', 'Jawaharlal Nehru', 'Syama Prasad Mookerjee', 'A.K. Gopalan'],
    institutionsInvolved: ['Election Commission of India', 'CSIR National Physical Laboratory (Indelible Ink)', 'Godrej & Boyce (Ballot Boxes)'],
    officialDocumentsCited: [
      'Report on the First General Elections in India 1951–52, Volume I (General) & Volume II (Statistical) — Election Commission of India',
    ],
    competingHistoricalInterpretations: [
      {
        schoolOrPerspective: 'Institutional State-Building & Democratic Leap Interpretation',
        argumentSummary:
          'Highlights how instituting universal adult franchise before universal literacy anchored constitutional legitimacy and administrative neutrality across diverse linguistic provinces.',
        keyScholarsOrSources: 'Ornit Shani (How India Became Democratic, 2017); Ramachandra Guha (India After Gandhi)',
      },
      {
        schoolOrPerspective: 'First-Past-The-Post (FPTP) Disproportionality & Dual-Member Seat Critique',
        argumentSummary:
          'Notes that while INC won 74.4% of seats (364/489), its national vote share was 44.99%, as opposition votes fragmented across Socialist, KMPP, CPI, SCF, and Jana Sangh candidates.',
        keyScholarsOrSources: 'ECI Statistical Report 1951–52; Rajni Kothari (The Congress System in India, 1964)',
      },
    ],
    longTermElectoralConsequences:
      'Established the permanent institutional model of pictorial symbols, booth-level polling stations within 2 km of voters, and independent ECI supervision.',
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
  {
    id: 'EVT-2008-DELIMITATION',
    slug: '/history/delimitation-commission-order-2008',
    title: 'Delimitation of Parliamentary and Assembly Constituencies Order, 2008',
    hindiTitle: 'संसदीय और विधानसभा निर्वाचन क्षेत्रों का परिसीमन आदेश, 2008',
    dateAndPeriod: '12 July 2002 (Act) – 19 February 2008 (Presidential Order)',
    locationScope: 'All India (Except J&K, Assam, Arunachal Pradesh, Manipur, Nagaland at that time)',
    category: 'DELIMITATION_REFORM',
    executiveSummary:
      'Fourth Delimitation Commission chaired by Justice Kuldip Singh redrew internal constituency boundaries and SC/ST reservation allocations based on the 2001 Census while keeping each State’s total seat count frozen under the 84th Constitutional Amendment.',
    historicalBackground:
      'After the 1976 Delimitation Order, boundaries remained frozen for over 30 years despite massive urban migration and population shifts. The 84th and 87th Constitutional Amendments mandated internal boundary rationalization using 2001 Census figures without altering inter-state Lok Sabha seat ratios until the first census after 2026.',
    chronologicalTimeline: [
      {
        date: '2002-07-12',
        milestone: 'Delimitation Act, 2002 enacted; Commission constituted under Justice Kuldip Singh.',
        source: 'Gazette of India Extraordinary, Part II',
      },
      {
        date: '2008-02-19',
        milestone: 'Presidential Order notified Delimitation Order 2008 ahead of 2008 Karnataka Assembly & 2009 Lok Sabha elections.',
        source: 'ECI Delimitation Compendium 2008',
      },
    ],
    keyPeopleInvolved: ['Justice Kuldip Singh (Chairman)', 'B.B. Tandon / N. Gopalaswami (Ex-Officio ECI Members)'],
    institutionsInvolved: ['Delimitation Commission of India', 'Election Commission of India', 'Registrar General & Census Commissioner'],
    officialDocumentsCited: ['Delimitation of Parliamentary and Assembly Constituencies Order, 2008 (ECI)'],
    competingHistoricalInterpretations: [
      {
        schoolOrPerspective: 'Equalization of Electorate Size within States',
        argumentSummary:
          'Reduced extreme intra-state disparities between rapidly growing urban peripheral seats and slower-growing inner-city or rural seats.',
        keyScholarsOrSources: 'Sanjay Kumar (Changing Electoral Politics in India, CSDS)',
      },
      {
        schoolOrPerspective: 'Longitudinal Time-Series Discontinuity Challenge',
        argumentSummary:
          'Because AC and PC boundaries were redrawn and reservation statuses rotated (e.g., Machhlishahr becoming SC-reserved, Bijnor becoming General), pre-2008 and post-2008 results cannot be compared 1:1 without booth/tehsil crosswalks.',
        keyScholarsOrSources: 'Alistair McMillan (Delimitation in India, 2008); EIOS Spec §2 & §3.B',
      },
    ],
    longTermElectoralConsequences:
      'Defines the statutory boundary baseline for 543 Lok Sabha seats and >4,000 Assembly seats from 2009 through the present cycle (with J&K updated in 2022 and Assam in 2023).',
    universalPageState: 'VERIFIED DATA AVAILABLE',
  },
];

/**
 * Monitored Live Internet Feeds for the Autonomous News Pipeline Agent
 */
export const MONITORED_INTERNET_FEEDS = [
  {
    feedId: 'FEED-PIB-GOV',
    name: 'Press Information Bureau (PIB) — Official Govt & ECI Releases',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
    category: 'STATUTORY_PORTAL_MONITOR',
    pollCadence: 'Every 5 min / On-Demand',
  },
  {
    feedId: 'FEED-GN-ECI',
    name: 'Google News India — ECI, Lok Sabha & State Assembly RSS Index',
    url: 'https://news.google.com/rss/search?q=Election+Commission+of+India+OR+Lok+Sabha+OR+Uttar+Pradesh+Election&hl=en-IN&gl=IN&ceid=IN:en',
    category: 'LIVE_RSS_CRAWLER',
    pollCadence: 'Every 5 min / On-Demand',
  },
  {
    feedId: 'FEED-GN-PURVANCHAL',
    name: 'Google News Regional — Varanasi, Jaunpur, Machhlishahr & Bijnor Corridor',
    url: 'https://news.google.com/rss/search?q=Varanasi+OR+Jaunpur+OR+Machhlishahr+OR+Bijnor+election&hl=en-IN&gl=IN&ceid=IN:en',
    category: 'LIVE_RSS_CRAWLER',
    pollCadence: 'Every 15 min / On-Demand',
  },
  {
    feedId: 'FEED-NEWSAPI-ORG',
    name: 'NewsAPI.org — Live Indian Political, Electoral & Policy Articles API',
    url: 'https://newsapi.org/v2/everything (server-side proxy via NEWS_API_KEY)',
    category: 'NEWSAPI_ORG_API',
    pollCadence: 'On-Demand & Scheduled Sentinel',
  },
  {
    feedId: 'FEED-GEMINI-SEARCH',
    name: 'Gemini 4 Live Google Search Grounding Engine (tools: [{ googleSearch: {} }])',
    url: 'https://www.google.com/search?q=India+Election+Commission+News',
    category: 'GEMINI_GOOGLE_SEARCH_GROUNDING',
    pollCadence: 'Real-Time Deep Web Grounding',
  },
];

const INITIAL_RAW_NEWS_SEED: RawInternetNewsItem[] = [
  {
    headline: 'ECI issues updated guidelines on campaign expenditure and digital voucher tracking for upcoming 2027 Assembly polls',
    summary:
      'Election Commission of India directs Chief Electoral Officers in Uttar Pradesh, Punjab, Goa, Manipur, and Uttarakhand to integrate real-time shadow observation registers with District Expenditure Monitoring Committees (DEMC).',
    publisher: 'Election Commission of India (PIB Release)',
    author: 'ECI Media & Communication Division',
    originalUrl: 'https://www.eci.gov.in/press-releases',
    publishedAt: '2026-11-17T04:30:00Z',
    discoveredAt: '2026-11-17T05:00:00Z',
    discoveryMethod: 'STATUTORY_PORTAL_MONITOR',
    language: 'English',
  },
  {
    headline: 'BJP, SP begin preparations for 2029 in Machhlishahr, बूथ स्तर पर गतिविधि तेज़',
    summary:
      'MP Priya Saroj (SP) and former MP B.P. Saroj (BJP) conduct parallel booth-level review meetings across Machhlishahr (AC-369), Mariyahu (AC-370), Kerakat, and Pindra ahead of Special Summary Revision (SSR) roll publication.',
    publisher: 'The Hindu / Regional Bureau',
    author: 'Purvanchal Electoral Desk',
    originalUrl: 'https://www.thehindu.com/elections/lok-sabha/machhlishahr-constituency-review',
    publishedAt: '2026-11-17T03:15:00Z',
    discoveredAt: '2026-11-17T04:00:00Z',
    discoveryMethod: 'LIVE_RSS_CRAWLER',
    language: 'Hindi / Bilingual',
  },
  {
    headline: 'Supreme Court Constitution Bench schedules hearing on post-2026 Delimitation & 106th Amendment implementation roadmap',
    summary:
      'Supreme Court to examine petitions regarding census prerequisite, inter-state parliamentary seat allocation formulas under Article 81, and rotation of reserved constituencies.',
    publisher: 'Supreme Court / Law & Governance Desk',
    author: 'Legal Correspondent',
    originalUrl: 'https://main.sci.gov.in/',
    publishedAt: '2026-11-16T22:00:00Z',
    discoveredAt: '2026-11-17T01:00:00Z',
    discoveryMethod: 'LIVE_RSS_CRAWLER',
    language: 'English',
  },
  {
    headline: 'Local Sharda Sahayak irrigation project desilting to benefit 40 villages in Machhlishahr & Badlapur, MP reviews progress',
    summary:
      'District administration Jaunpur and Irrigation Department review tail-end minor canal water availability across 40 gram panchayats before Rabi wheat sowing.',
    publisher: 'PIB / District Information Office Jaunpur',
    author: 'DIO Jaunpur',
    originalUrl: 'https://jaunpur.nic.in/',
    publishedAt: '2026-11-16T14:20:00Z',
    discoveredAt: '2026-11-16T18:00:00Z',
    discoveryMethod: 'STATUTORY_PORTAL_MONITOR',
    language: 'English',
  },
  {
    headline: 'Major parties initiate seat-sharing and booth-committee audits across Uttar Pradesh 80 Lok Sabha & 403 Assembly segments',
    summary:
      'Yogi Adityanath and Akhilesh Yadav hold divisional review sessions covering Purvanchal (Varanasi, Jaunpur) and Rohilkhand (Bijnor, Moradabad) ahead of the 2027 UP Assembly cycle.',
    publisher: 'Indian Express / Lucknow Bureau',
    author: 'State Political Bureau',
    originalUrl: 'https://indianexpress.com/section/political-pulse/',
    publishedAt: '2026-11-17T01:45:00Z',
    discoveredAt: '2026-11-17T02:30:00Z',
    discoveryMethod: 'LIVE_RSS_CRAWLER',
    language: 'English',
  },
  {
    headline: 'SEC Maharashtra notifies final ward-wise polling station buildings for 227-Ward Brihanmumbai Municipal Corporation (BMC) poll',
    summary:
      'State Election Commission Maharashtra publishes ward-level electoral roll parts derived from the ECI assembly baseline for Mumbai City and Mumbai Suburban districts.',
    publisher: 'State Election Commission, Maharashtra',
    author: 'SEC Desk Mumbai',
    originalUrl: 'https://mahasec.maharashtra.gov.in/',
    publishedAt: '2026-11-16T11:30:00Z',
    discoveredAt: '2026-11-16T12:00:00Z',
    discoveryMethod: 'STATUTORY_PORTAL_MONITOR',
    language: 'English / Marathi',
  },
];

export const INITIAL_NEWS_PIPELINE_RECORDS: ProcessedNewsPipelineRecord[] =
  INITIAL_RAW_NEWS_SEED.map((raw) => classifyAndLinkNewsArticle(raw));
