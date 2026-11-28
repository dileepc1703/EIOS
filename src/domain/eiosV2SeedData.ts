/**
 * EIOS INDIA — Version 2.0 National Institutional Knowledge Seed Data
 * Covers: Demographic Evidence Register (§3.C), Regional Intelligence (§3.D),
 * Multimedia Archive (§5), Political History Knowledge Graph (§6),
 * 30-Agent Autonomous Organization (§10), and Project Ledger & Gap Audit (§21).
 */

export interface DemographicEvidenceRecord {
  id: string;
  geography: string;
  indicator: string;
  populationGroupOrCategory: string;
  referenceYear: string;
  originalSource: string;
  publishedResolution: 'STATE' | 'DISTRICT' | 'TEHSIL_SUBDISTRICT' | 'URBAN_LOCAL_BODY' | 'BOOTH_UNAVAILABLE';
  collectionMethod: 'OFFICIAL_CENSUS_ENUMERATION' | 'NSS_SAMPLE_SURVEY' | 'NFHS_SAMPLE' | 'NO_RELIABLE_SOURCE';
  valueOrStatus: string;
  dataQuality: 'OFFICIAL_STATUTORY' | 'SAMPLE_ESTIMATE_WITH_CI' | 'NO_RELIABLE_DATA_AVAILABLE';
  limitationsAndEcologicalFallacyNote: string;
  permittedAnalyticalUse: string;
  confidencePct: number;
  lastVerifiedDate: string;
}

export interface RegionalIntelligenceProfile {
  id: string;
  regionName: string;
  parentStateName: string;
  districtsCovered: string[];
  lokSabhaSeatsCount: number;
  assemblySeatsCount: number;
  historicalBackground: string;
  administrativeEvolution: string;
  economicAndAgrarianStructure: string;
  documentedSocialMovements: string;
  majorPolicyDebates: string;
  nonDeterministicCaveat: string;
  primarySources: string[];
}

export interface HistoricalMediaAsset {
  assetId: string;
  originalTitle: string;
  mediaType: 'HISTORICAL_PHOTOGRAPH' | 'GAZETTE_FACSIMILE' | 'PARLIAMENTARY_SPEECH_TRANSCRIPT' | 'DELIMITATION_CARTOGRAPHY' | 'NEWSPAPER_CLIPPING_INDEX';
  creatorOrPhotographer: string;
  publisherOrRepository: string;
  dateCreated: string;
  dateAcquired: string;
  locationAndEvent: string;
  verifiedEntities: string[];
  originalSourceUrl: string;
  copyrightAndLicense: 'PUBLIC_DOMAIN_GOVT_ARCHIVE' | 'FAIR_DEALING_METADATA_INDEX_ONLY' | 'PARLIAMENTARY_PUBLIC_RECORD';
  usagePermissions: string;
  formatAndResolution: string;
  checksumSha256: string;
  transcriptOrOcrSummary: string;
  language: string;
  verificationStatus: 'VERIFIED' | 'CATALOGUE_INDEX_ONLY';
}

export interface KnowledgeGraphEdge {
  edgeId: string;
  sourceNodeLabel: string;
  sourceNodeType: 'CANDIDATE' | 'CONSTITUENCY' | 'POLLING_STATION' | 'PUBLIC_PROJECT' | 'ELECTION_CYCLE' | 'STATUTE_ORDER' | 'POLITICAL_PARTY';
  relationshipType:
    | 'CONTESTED_IN_CYCLE'
    | 'RELOCATED_OR_SPLIT_TO'
    | 'SANCTIONED_AND_AUDITED_BY'
    | 'DELIMITED_UNDER_ORDER'
    | 'FORMED_CYCLE_COALITION_WITH'
    | 'SEGMENT_OF_PARLIAMENTARY_SEAT';
  targetNodeLabel: string;
  targetNodeType: string;
  effectiveDate: string;
  endDate: string;
  supportingSource: string;
  confidencePct: number;
  verificationStatus: 'VERIFIED' | 'PARTIALLY_VERIFIED';
  reviewer: string;
}

export interface AutonomousAgentRecord {
  agentNumber: number;
  name: string;
  domainCluster: 'DISCOVERY_INGESTION' | 'BOOTH_DEMOGRAPHY_REGION' | 'ARCHIVE_OCR_GRAPH' | 'VERIFICATION_REDTEAM_AUDIT';
  objective: string;
  permittedSources: string;
  retryAndEscalationPolicy: string;
  operationalState: 'ACTIVE_WORKER' | 'SCHEDULED_QUEUE' | 'HUMAN_ESCALATION_GATED' | 'CREDENTIAL_BLOCKED';
  lastTaskSummary: string;
}

export interface ProjectLedgerEntry {
  id: string;
  moduleName: string;
  specSection: string;
  ledgerStatus:
    | 'COMPLETED'
    | 'WORKING'
    | 'PARTIALLY COMPLETED'
    | 'DEMO ONLY'
    | 'NEEDS CREDENTIALS'
    | 'NEEDS HUMAN REVIEW'
    | 'BLOCKED'
    | 'NOT IMPLEMENTED';
  evidenceAndVerificationSummary: string;
  outstandingGapOrBlocker: string;
  nextHighestValueTask: string;
}

export const DEMOGRAPHIC_EVIDENCE_REGISTER: DemographicEvidenceRecord[] = [
  {
    id: 'DEM-UP-VNS-PCA-2011',
    geography: 'Varanasi District (Census Code 197, Uttar Pradesh)',
    indicator: 'Total Population, Urban/Rural Share, Literacy & SC/ST Statutory Share',
    populationGroupOrCategory: 'Aggregate District Population (36,76,841) · Urban: 43.44% · Rural: 56.56%',
    referenceYear: '2011 (Latest Published Decennial Census PCA)',
    originalSource: 'Office of the Registrar General & Census Commissioner, India — District Census Handbook Varanasi (Series-10, Part XII-B)',
    publishedResolution: 'DISTRICT',
    collectionMethod: 'OFFICIAL_CENSUS_ENUMERATION',
    valueOrStatus: 'SC: 13.24% (4,86,879) · ST: 0.78% (28,617) · Literacy: 75.60% (Male 83.78%, Female 66.69%)',
    dataQuality: 'OFFICIAL_STATUTORY',
    limitationsAndEcologicalFallacyNote:
      'Published at District/Tehsil/Town/Village PCA resolution (2011 baseline). Do NOT downscale district figures to individual polling stations or infer uniform community voting (Ecological Fallacy Warning).',
    permittedAnalyticalUse:
      'Macro structural comparison of urban-rural literacy, delimitation SC/ST reservation baseline audit, and infrastructure denominator sizing.',
    confidencePct: 99,
    lastVerifiedDate: '2026-11-17',
  },
  {
    id: 'DEM-UP-VNS-C1-RELIGION-2011',
    geography: 'Varanasi District & Varanasi Nagar Nigam (Uttar Pradesh)',
    indicator: 'Table C-01 Population by Religious Community',
    populationGroupOrCategory: 'Aggregate Census C-01 Table (District & Sub-District/Town Level)',
    referenceYear: '2011 (Census of India Table C-01)',
    originalSource: 'Registrar General of India — Census 2011 C-01 Series',
    publishedResolution: 'TEHSIL_SUBDISTRICT',
    collectionMethod: 'OFFICIAL_CENSUS_ENUMERATION',
    valueOrStatus: 'District Aggregate: Hindu 84.52%, Muslim 14.88%, Christian 0.21%, Sikh 0.12%, Jain 0.05%, Buddhist 0.03%, Not Stated 0.19%',
    dataQuality: 'OFFICIAL_STATUTORY',
    limitationsAndEcologicalFallacyNote:
      'Published only at State, District, Tehsil, and Town levels — NEVER at Assembly Constituency or Booth level. Communities do not vote uniformly; strictly prohibited for voter-level profiling.',
    permittedAnalyticalUse:
      'Aggregate socio-demographic reference at District/Town level only.',
    confidencePct: 98,
    lastVerifiedDate: '2026-11-17',
  },
  {
    id: 'DEM-MH-MUM-PCA-2011',
    geography: 'Mumbai City District (Maharashtra — 31-Mumbai South PC Footprint)',
    indicator: 'Urban Density, Workforce Participation & Decadal Migration Trend',
    populationGroupOrCategory: '100% Urban District (30,85,411 Population · -7.57% Decadal Shift 2001–2011)',
    referenceYear: '2011 Census PCA & 2024 Electoral Roll Revision',
    originalSource: 'Census of India 2011 Maharashtra Series-28 & CEO Maharashtra Electoral Roll Abstract 2024',
    publishedResolution: 'DISTRICT',
    collectionMethod: 'OFFICIAL_CENSUS_ENUMERATION',
    valueOrStatus: 'Literacy: 89.21% · Workforce Participation: 40.06% · Inner-city residential redevelopment out-migration documented',
    dataQuality: 'OFFICIAL_STATUTORY',
    limitationsAndEcologicalFallacyNote:
      'Post-2011 decennial census enumeration delayed nationally; current population projections carry widening confidence intervals and must be cross-checked against CEO adult elector counts.',
    permittedAnalyticalUse:
      'Explaining why registered elector rolls in island-city ACs (Colaba, Malabar Hill, Mumbadevi) contracted slightly (-1.4%) relative to suburban districts.',
    confidencePct: 95,
    lastVerifiedDate: '2026-11-17',
  },
  {
    id: 'DEM-BOOTH-CASTE-UNAVAILABLE',
    geography: 'All Polling Stations (e.g., AC-388 PS-148 Kabirchaura & PS-311 Alaipur)',
    indicator: 'Booth-Level Sub-Caste (Jati) & Religious Voter Breakdown',
    populationGroupOrCategory: 'Booth-Level Electors',
    referenceYear: '2024–2026',
    originalSource: 'EIOS Methodological Audit (Spec v2.0 §3.C Compliance Record)',
    publishedResolution: 'BOOTH_UNAVAILABLE',
    collectionMethod: 'NO_RELIABLE_SOURCE',
    valueOrStatus: 'No reliable data available',
    dataQuality: 'NO_RELIABLE_DATA_AVAILABLE',
    limitationsAndEcologicalFallacyNote:
      'Spec v2.0 §3.C Mandate: ECI electoral rolls publish elector name, relative name, age, gender, and house number only — never caste or religion. Surname-based algorithmic inference is scientifically invalid, violates DPDP privacy rules, and is strictly banned in EIOS.',
    permittedAnalyticalUse:
      'NONE. System explicitly displays "No reliable data available" rather than fabricating booth-level caste estimates.',
    confidencePct: 100,
    lastVerifiedDate: '2026-11-17',
  },
];

export const REGIONAL_INTELLIGENCE_PROFILES: RegionalIntelligenceProfile[] = [
  {
    id: 'REG-UP-PURVANCHAL',
    regionName: 'Purvanchal (Eastern Uttar Pradesh)',
    parentStateName: 'Uttar Pradesh (S24)',
    districtsCovered: ['Varanasi', 'Gorakhpur', 'Azamgarh', 'Jaunpur', 'Ghazipur', 'Ballia', 'Mirzapur', 'Chandauli', 'Bhadohi', 'Deoria', 'Mau'],
    lokSabhaSeatsCount: 26,
    assemblySeatsCount: 130,
    historicalBackground:
      'Historic Bhojpuri and Awadhi-bordering cultural-economic zone anchored by Varanasi and Gorakhpur; high rural population density, smallholder Ganga-Ghaghara alluvial agriculture, and traditional handloom/carpet artisan clusters.',
    administrativeEvolution:
      'Evolved from Banaras and Gorakhpur Divisions under the United Provinces; post-1990s creation of smaller districts (Chandauli, Bhadohi/Sant Ravidas Nagar, Mau, Kushinagar).',
    economicAndAgrarianStructure:
      'Small and marginal landholdings (<1 hectare average), artisanal weaving/carpet exports (Varanasi-Bhadohi-Mirzapur), expressway corridor urbanization (Purvanchal Expressway), and substantial inter-state labour circular migration.',
    documentedSocialMovements:
      'Historical peasant movements, socialist (Lohiaite) agrarian mobilizations, Mandal-era backward-class assertion, and emergence of specialized regional sub-coalition parties (Apna Dal, SBSP, NISHAD).',
    majorPolicyDebates:
      'Powerloom electricity tariff structure, expressway industrial corridor employment generation, flood management along Ghaghara/Rapti/Ganga, and public university/medical college capacity.',
    nonDeterministicCaveat:
      'Regional economic and social history explains coalition formation and issue salience but NEVER predetermines individual or uniform community voting behaviour.',
    primarySources: [
      'UP State Planning Institute — Regional Economic Disparities Report',
      'District Gazetteers of Varanasi, Gorakhpur & Azamgarh (National Archives / UP Gazetteers Dept)',
      'ECI Statistical Reports (1951–2024)',
    ],
  },
  {
    id: 'REG-UP-BUNDELKHAND',
    regionName: 'Bundelkhand (UP & MP Uplands)',
    parentStateName: 'Uttar Pradesh (S24) & Madhya Pradesh (S12)',
    districtsCovered: ['Jhansi', 'Banda', 'Chitrakoot', 'Hamirpur', 'Mahoba', 'Jalaun', 'Lalitpur'],
    lokSabhaSeatsCount: 4,
    assemblySeatsCount: 19,
    historicalBackground:
      'Vindhyan plateau region spanning southern Uttar Pradesh and northern Madhya Pradesh; historically distinct agro-climatic zone with hard-rock hydrogeology.',
    administrativeEvolution:
      'Jhansi and Chitrakoot Dham Divisions in UP; integrated under Bundelkhand Special Package monitoring.',
    economicAndAgrarianStructure:
      'Rain-fed pulses, oilseeds, and wheat cultivation; lower population density than Gangetic plains; seasonal water stress and rural out-migration.',
    documentedSocialMovements:
      'Water-conservation civic initiatives, agrarian credit relief campaigns, and Bundelkhand regional development advocacy.',
    majorPolicyDebates:
      'Ken-Betwa Link Canal irrigation command area, Jal Jeevan Mission surface-water piped schemes, and Bundelkhand Defense/Industrial Corridor land utilization.',
    nonDeterministicCaveat:
      'Water and agrarian infrastructure indicators must be evaluated against CAG/budget utilization data rather than treated as automatic electoral predictors.',
    primarySources: [
      'NITI Aayog / Planning Commission Bundelkhand Drought Mitigation Reports',
      'CAG Audit Report on Bundelkhand Package Implementation',
    ],
  },
  {
    id: 'REG-MH-KONKAN-MUMBAI',
    regionName: 'Mumbai Metropolitan & Konkan Coastal Belt',
    parentStateName: 'Maharashtra (S13)',
    districtsCovered: ['Mumbai City', 'Mumbai Suburban', 'Thane', 'Palghar', 'Raigad', 'Ratnagiri', 'Sindhudurg'],
    lokSabhaSeatsCount: 12,
    assemblySeatsCount: 75,
    historicalBackground:
      'India’s primary financial-industrial metropolis combined with the narrow western littoral between the Arabian Sea and the Sahyadri (Western Ghats) escarpment.',
    administrativeEvolution:
      'Konkan Division; bifurcation of Thane into Thane and Palghar (2014); 227-ward Brihanmumbai Municipal Corporation (BMC) governed under MMC Act 1888.',
    economicAndAgrarianStructure:
      'High-density service, finance, port, and suburban manufacturing economy in MMR; horticulture (mango/cashew), fisheries, and coastal tourism in south Konkan.',
    documentedSocialMovements:
      'Samyukta Maharashtra Movement (1956–1960), historic textile mill labour unions of Girangaon (Byculla-Parel-Worli), and urban housing/chawl tenant associations.',
    majorPolicyDebates:
      'Cessed building and BDD chawl redevelopment, suburban rail and metro transit capacity, coastal road and ecological conservation, and municipal ward reservation.',
    nonDeterministicCaveat:
      'Sharp divergence between June 2024 Lok Sabha and November 2024 Assembly results across Mumbai ACs proves urban electorates shift across election tiers and coalition configurations.',
    primarySources: [
      'Maharashtra Economic Survey 2025–26 (Directorate of Economics and Statistics)',
      'MHADA & MMRDA Statutory Annual Reports',
    ],
  },
  {
    id: 'REG-BR-MAGADH-MITHILA',
    regionName: 'Magadh & Mithila Plains',
    parentStateName: 'Bihar (S04)',
    districtsCovered: ['Patna', 'Gaya', 'Nalanda', 'Darbhanga', 'Madhubani', 'Samastipur', 'Muzaffarpur', 'Sitamarhi'],
    lokSabhaSeatsCount: 18,
    assemblySeatsCount: 108,
    historicalBackground:
      'South-central Gangetic Magadh plains and north Bihar Mithila alluvial basin traversed by Kosi, Gandak, and Bagmati river systems.',
    administrativeEvolution:
      'Patna, Magadh, Darbhanga, and Tirhut Divisions.',
    economicAndAgrarianStructure:
      'Intensive paddy-wheat-maize-makhana cultivation, high rural demographic density, and high youth participation in public recruitment and inter-state service mobility.',
    documentedSocialMovements:
      'Kisan Sabha movements, JP Movement (1974), social-justice coalition realignments, and women’s self-help group (Jeevika) cooperative expansion.',
    majorPolicyDebates:
      'Flood embankment resilience in North Bihar, PACS procurement and rabi input logistics, teacher/public-sector recruitment calendars, and agro-processing.',
    nonDeterministicCaveat:
      'High female voter turnout (exceeding male turnout in multiple north Bihar ACs since 2010) cuts across traditional social categories and must be analysed via gender-disaggregated ECI turnout tables.',
    primarySources: [
      'Bihar Economic Survey (Finance Department, Govt of Bihar)',
      'ECI Gender-Wise Turnout Statistical Reports (2010–2025)',
    ],
  },
];

export const HISTORICAL_MULTIMEDIA_ARCHIVE: HistoricalMediaAsset[] = [
  {
    assetId: 'MEDIA-NAT-1951-BALLOT-01',
    originalTitle: 'First General Election in India (1951–52): Indelible Ink & Symbol Ballot Boxes Inspection',
    mediaType: 'HISTORICAL_PHOTOGRAPH',
    creatorOrPhotographer: 'Photo Division, Ministry of Information & Broadcasting, Govt of India',
    publisherOrRepository: 'National Archives of India / PIB Archival Repository',
    dateCreated: '1951-10-25',
    dateAcquired: '2026-10-12',
    locationAndEvent: 'First Lok Sabha & Provincial Assembly Elections (1951–52) — Polling Station Setup',
    verifiedEntities: ['Election Commission of India', 'Sukumar Sen (First CEC)', '1st Lok Sabha Election 1951-52'],
    originalSourceUrl: 'https://archive.pib.gov.in/',
    copyrightAndLicense: 'PUBLIC_DOMAIN_GOVT_ARCHIVE',
    usagePermissions: 'Public Domain Government Archival Record (>60 years post-publication under Indian Copyright Act 1957 Sec. 25/28).',
    formatAndResolution: 'Archival Monochrome Scan · 2400x1800 TIFF/JPEG Derivative',
    checksumSha256: 'sha256:1951a0b1c2d3e4f56789012345678901234567890abcdef1234567890abcdef1',
    transcriptOrOcrSummary:
      'Archival caption: Polling officers demonstrating separate symbol-marked steel ballot boxes used during the First General Elections (1951–52) to enable universal adult franchise across 17.32 crore registered electors.',
    language: 'English / Hindi',
    verificationStatus: 'VERIFIED',
  },
  {
    assetId: 'MEDIA-DELIM-2008-GAZETTE',
    originalTitle: 'Extraordinary Gazette of India: Delimitation of Parliamentary and Assembly Constituencies Order, 2008',
    mediaType: 'GAZETTE_FACSIMILE',
    creatorOrPhotographer: 'Delimitation Commission of India (Justice Kuldip Singh, Chairman)',
    publisherOrRepository: 'eGazette of India / Election Commission of India',
    dateCreated: '2008-11-26',
    dateAcquired: '2026-10-15',
    locationAndEvent: 'New Delhi — Statutory Redrawing of 543 PCs and 4,123 ACs based on 2001 Census',
    verifiedEntities: ['Delimitation Commission of India', '77-Varanasi PC', '388-Varanasi North AC', '31-Mumbai South PC'],
    originalSourceUrl: 'https://www.eci.gov.in/delimitation',
    copyrightAndLicense: 'PUBLIC_DOMAIN_GOVT_ARCHIVE',
    usagePermissions: 'Statutory Gazette Notification; unrestricted public reference with citation.',
    formatAndResolution: 'Born-Digital & Scanned PDF Facsimile · 784 Pages',
    checksumSha256: 'sha256:2008delim99887766554433221100aabbccddeeff0011223344556677889900a',
    transcriptOrOcrSummary:
      'Schedule XXVI (Uttar Pradesh): Defines 77-Varanasi Parliamentary Constituency comprising 387-Rohaniya, 388-Varanasi North, 389-Varanasi South, 390-Varanasi Cantt., and 391-Sevapuri Assembly segments (superseding pre-2008 3-city AC configuration).',
    language: 'English / Hindi',
    verificationStatus: 'VERIFIED',
  },
  {
    assetId: 'MEDIA-ASSAM-DELIM-2023',
    originalTitle: 'ECI Final Order on Delimitation of Parliamentary & Assembly Constituencies in State of Assam, 2023',
    mediaType: 'DELIMITATION_CARTOGRAPHY',
    creatorOrPhotographer: 'Election Commission of India',
    publisherOrRepository: 'Election Commission of India / eGazette',
    dateCreated: '2023-08-11',
    dateAcquired: '2026-10-20',
    locationAndEvent: 'Guwahati / New Delhi — Revision of 126 ACs and 14 PCs in Assam',
    verifiedEntities: ['Assam (S03)', 'Election Commission of India'],
    originalSourceUrl: 'https://www.eci.gov.in/',
    copyrightAndLicense: 'PUBLIC_DOMAIN_GOVT_ARCHIVE',
    usagePermissions: 'Official statutory order; spatial boundary versions stored separately from pre-2023 cycles.',
    formatAndResolution: 'Vector PDF & Tabular Village/Ward Schedule',
    checksumSha256: 'sha256:2023assamdelim11223344556677889900aabbccddeeff112233445566778899',
    transcriptOrOcrSummary:
      'Retains 14 Lok Sabha and 126 Assembly seats while revising SC/ST reserved seats and tehsil/mauza composition; mandates boundary-comparable crosswalk before comparing 2021 vs 2024/2026 results.',
    language: 'English / Assamese / Hindi',
    verificationStatus: 'VERIFIED',
  },
];

export const POLITICAL_KNOWLEDGE_GRAPH_EDGES: KnowledgeGraphEdge[] = [
  {
    edgeId: 'KG-EDGE-01',
    sourceNodeLabel: '388-Varanasi North (Assembly Constituency)',
    sourceNodeType: 'CONSTITUENCY',
    relationshipType: 'SEGMENT_OF_PARLIAMENTARY_SEAT',
    targetNodeLabel: '77-Varanasi (Lok Sabha Constituency)',
    targetNodeType: 'CONSTITUENCY',
    effectiveDate: '2008-11-26',
    endDate: 'ACTIVE (Present)',
    supportingSource: 'Delimitation of Parliamentary and Assembly Constituencies Order, 2008 (Schedule XXVI)',
    confidencePct: 100,
    verificationStatus: 'VERIFIED',
    reviewer: 'Verifier-Ananya-Rao',
  },
  {
    edgeId: 'KG-EDGE-02',
    sourceNodeLabel: 'PS-142 Kabirchaura (2019 Roll Part)',
    sourceNodeType: 'POLLING_STATION',
    relationshipType: 'RELOCATED_OR_SPLIT_TO',
    targetNodeLabel: 'PS-148 Kabirchaura (2024 Roll Part · UUID BOOTH-UP-AC388-0142)',
    targetNodeType: 'POLLING_STATION',
    effectiveDate: '2024-01-22',
    endDate: 'ACTIVE (Present)',
    supportingSource: 'CEO Uttar Pradesh & DEO Varanasi Polling Station Rationalization Order 2023–24',
    confidencePct: 95,
    verificationStatus: 'VERIFIED',
    reviewer: 'Verifier-Ananya-Rao',
  },
  {
    edgeId: 'KG-EDGE-03',
    sourceNodeLabel: 'PS-88 Queen Govt Inter College Lahurabir (2019)',
    sourceNodeType: 'POLLING_STATION',
    relationshipType: 'RELOCATED_OR_SPLIT_TO',
    targetNodeLabel: 'PS-88 (East Wing) & PS-88A (West Wing) (2024 1-to-2 Split)',
    targetNodeType: 'POLLING_STATION',
    effectiveDate: '2024-01-22',
    endDate: 'ACTIVE (Present)',
    supportingSource: 'DEO Varanasi SSR-2024 Auxiliary Polling Station Creation List (>1,500 Elector Threshold)',
    confidencePct: 92,
    verificationStatus: 'VERIFIED',
    reviewer: 'Verifier-Ananya-Rao',
  },
  {
    edgeId: 'KG-EDGE-04',
    sourceNodeLabel: 'AMRUT 2.0 Urban Water Supply Project (Varanasi)',
    sourceNodeType: 'PUBLIC_PROJECT',
    relationshipType: 'SANCTIONED_AND_AUDITED_BY',
    targetNodeLabel: 'Ministry of Jal Shakti & CAG State Audit Report (76.3% Financial Utilization)',
    targetNodeType: 'STATUTE_ORDER',
    effectiveDate: '2021-10-01',
    endDate: '2026-09-30',
    supportingSource: 'UP State Budget & Municipal/CAG Progress Audit 2025–26',
    confidencePct: 96,
    verificationStatus: 'VERIFIED',
    reviewer: 'Verifier-Rohan-Mehta',
  },
  {
    edgeId: 'KG-EDGE-05',
    sourceNodeLabel: 'Indian National Congress (INC) & Samajwadi Party (SP)',
    sourceNodeType: 'POLITICAL_PARTY',
    relationshipType: 'FORMED_CYCLE_COALITION_WITH',
    targetNodeLabel: 'INDIA Seat-Sharing Coalition (18th Lok Sabha Cycle — UP 80 PCs)',
    targetNodeType: 'ELECTION_CYCLE',
    effectiveDate: '2024-02-21',
    endDate: '2024-06-06 (Cycle-Specific)',
    supportingSource: 'Official Joint Seat-Sharing Declarations & ECI Form 7A Contesting Candidate List 2024',
    confidencePct: 99,
    verificationStatus: 'VERIFIED',
    reviewer: 'Verifier-Rohan-Mehta',
  },
];

export const AUTONOMOUS_AGENTS_REGISTRY: AutonomousAgentRecord[] = [
  { agentNumber: 1, name: 'National Election Calendar Agent', domainCluster: 'DISCOVERY_INGESTION', objective: 'Track ECI & SEC notifications, phases, MCC windows, and counting dates.', permittedSources: 'eci.gov.in, 36 State SEC portals', retryAndEscalationPolicy: 'Exponential backoff (3x); escalate disputed schedule notices.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Synced Nov 2026 Assembly By-Elections & Dec 2026 SEC BMC schedule.' },
  { agentNumber: 2, name: 'Jurisdiction Registry Agent', domainCluster: 'DISCOVERY_INGESTION', objective: 'Maintain versioned 28 States, 8 UTs, 543 PCs, 4,123 ACs & district hierarchy.', permittedSources: 'Delimitation Orders, eGazette, Census', retryAndEscalationPolicy: 'Strict schema validation; human sign-off on boundary splits.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Verified all 36 State/UT official codes (S01–U09).' },
  { agentNumber: 3, name: 'ECI Research Agent', domainCluster: 'DISCOVERY_INGESTION', objective: 'Catalogue ECI statistical reports, Form 21E, pocket books & compendia.', permittedSources: 'eci.gov.in/statistical-reports, results.eci.gov.in', retryAndEscalationPolicy: 'Rate-limited 1 req/10s; preserve SHA-256 checksums.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Indexed 2024 LS Statistical Report Vol I & II.' },
  { agentNumber: 4, name: 'State CEO Research Agent', domainCluster: 'DISCOVERY_INGESTION', objective: 'Discover Form 20 sheets, SSR roll summaries & polling station lists across 36 CEOs.', permittedSources: '36 Official State/UT CEO Websites', retryAndEscalationPolicy: 'Log HTTP timeouts; never bypass CAPTCHA.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Checked 24 live CEO portals; logged SSR-2026 Format-8.' },
  { agentNumber: 5, name: 'SEC Research Agent', domainCluster: 'DISCOVERY_INGESTION', objective: 'Track Municipal Corporation, Municipality, Zila Parishad & Panchayat elections.', permittedSources: 'State Election Commission Portals (Art. 243K/243ZA)', retryAndEscalationPolicy: 'Keep strictly separate from ECI authority.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Ingested SEC Maharashtra 227-ward BMC nomination order.' },
  { agentNumber: 6, name: 'District and RO Archive Agent', domainCluster: 'DISCOVERY_INGESTION', objective: 'Fetch DEO/RO polling station relocation orders and Form 20 annexures.', permittedSources: 'District NIC Collectorate Portals', retryAndEscalationPolicy: 'Mark SEARCH_EXHAUSTED_NOT_FOUND after documented crawl.', operationalState: 'SCHEDULED_QUEUE', lastTaskSummary: 'Ingested DEO Varanasi Relocation Order 412/Elec/2024.' },
  { agentNumber: 7, name: 'Historical Election Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Preserve 1951–2026 election results without silent harmonization.', permittedSources: 'ECI Historical Archive, National Archives', retryAndEscalationPolicy: 'Store raw & normalized values separately.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Verified 2019 vs 2022 vs 2024 longitudinal series for PC-77 & PC-31.' },
  { agentNumber: 8, name: 'Booth Data Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Extract polling-station elector, turnout, and candidate votes from Form 20.', permittedSources: 'CEO/DEO Form 20 Part-I PDFs', retryAndEscalationPolicy: 'Never infer booth votes from AC totals.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Extracted AC-388 Varanasi North Form 20 sheets.' },
  { agentNumber: 9, name: 'Polling Station Crosswalk Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Map MATCHED, RENUMBERED, SPLIT, MERGED, MOVED booths across cycles.', permittedSources: 'Polling station lists + building coordinates', retryAndEscalationPolicy: 'Flag <75% confidence pairs for human verifier.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Mapped PS-142->148 (RENUMBERED) and PS-88->88/88A (SPLIT).' },
  { agentNumber: 10, name: 'Demographic Research Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Maintain source-backed Demographic Evidence Register with explicit resolution.', permittedSources: 'Census of India PCA, C-01, NSS/NFHS', retryAndEscalationPolicy: 'Block any booth-level caste/religion downscaling.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Audited Varanasi & Mumbai PCA/C-01 records; enforced booth ban.' },
  { agentNumber: 11, name: 'Regional History Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Document socio-economic & historical context for state sub-regions.', permittedSources: 'District Gazetteers, State Economic Surveys', retryAndEscalationPolicy: 'Prohibit cultural-to-voting determinism.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Published Purvanchal, Bundelkhand, Konkan & Magadh dossiers.' },
  { agentNumber: 12, name: 'Local Issues Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Track water, power, roads, agriculture & welfare with budget vs CAG output.', permittedSources: 'State Budgets, CAG Reports, Legislative Q&A', retryAndEscalationPolicy: 'Separate publicity claims from audited outcomes.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Reconciled AMRUT 2.0 & Weaver power tariff ledger.' },
  { agentNumber: 13, name: 'Candidate Public Records Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Extract Form 26 affidavits & legislative participation records.', permittedSources: 'affidavit.eci.gov.in, Sansad/Vidhan Sabha records', retryAndEscalationPolicy: 'Distinguish FIR/pending allegation from conviction.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Verified Form 26 affidavits for PC-77 & PC-31 candidates.' },
  { agentNumber: 14, name: 'Party and Alliance History Agent', domainCluster: 'BOOTH_DEMOGRAPHY_REGION', objective: 'Record party registration, symbols, splits & cycle-specific coalitions.', permittedSources: 'ECI Political Parties Compendium, Official Releases', retryAndEscalationPolicy: 'Require cycle-specific alliance dates.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Logged NDA, INDIA, MVA & Mahayuti cycle compositions.' },
  { agentNumber: 15, name: 'News and Public Discourse Agent', domainCluster: 'ARCHIVE_OCR_GRAPH', objective: 'Ingest multilingual press & public social leads with deduplication.', permittedSources: 'PIB RSS, Regional Press, Public Discourse Leads', retryAndEscalationPolicy: 'Treat social volume strictly as Tier-8 Lead Only.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Logged 4 reconciled discourse-vs-ground traces.' },
  { agentNumber: 16, name: 'Books and Academic Research Agent', domainCluster: 'ARCHIVE_OCR_GRAPH', objective: 'Index statutory compendia, ECI pocket books & peer-reviewed monographs.', permittedSources: 'India Code, ECI Library, National Archives', retryAndEscalationPolicy: 'Never claim full-text read if catalogue-only.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Indexed Conduct of Elections Rules 1961 & RP Act 1950/51.' },
  { agentNumber: 17, name: 'Photograph and Multimedia Archive Agent', domainCluster: 'ARCHIVE_OCR_GRAPH', objective: 'Preserve historical photos, maps & speeches with rights-aware governance.', permittedSources: 'PIB Archive, Gazette Facsimiles, Sansad TV', retryAndEscalationPolicy: 'Verify public-domain/license status before display.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Catalogued 1951 Ballot Inspection & 2008/2023 Delimitation maps.' },
  { agentNumber: 18, name: 'OCR and Table Extraction Agent', domainCluster: 'ARCHIVE_OCR_GRAPH', objective: 'Extract multilingual tables from scanned Form 20 & Form 26 PDFs.', permittedSources: 'Immutable Object Store PDFs', retryAndEscalationPolicy: 'Flag <80% confidence cells for human review; version edits.', operationalState: 'HUMAN_ESCALATION_GATED', lastTaskSummary: 'Flagged Form 20 AC-388 Sheet 9 Row 14 (PS-311) for Verifier.' },
  { agentNumber: 19, name: 'Entity Resolution Agent', domainCluster: 'ARCHIVE_OCR_GRAPH', objective: 'Resolve candidate, party, and place aliases across Hindi/English/Regional scripts.', permittedSources: 'Internal Entity Master & Delimitation Schedules', retryAndEscalationPolicy: 'Keep canonical UUIDs with alias history.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Linked Kashi/Banaras/77-Varanasi and SS(UBT)/SHS identifiers.' },
  { agentNumber: 20, name: 'Evidence Verification Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Enforce 10-tier evidence hierarchy & 8-dimension confidence decomposition.', permittedSources: 'All ingested records', retryAndEscalationPolicy: 'Two-person review for disputed claims.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Verified DEO Varanasi SSR Format-8 refutation of viral deletion claim.' },
  { agentNumber: 21, name: 'Contradiction Detection Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Detect discrepancies between index cards, Form 20, and public claims.', permittedSources: 'Cross-source tables', retryAndEscalationPolicy: 'Emit CONFLICTING signal to Command Centre.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Flagged PC-77 aggregate vs AC-wise postal ballot reporting format.' },
  { agentNumber: 22, name: 'Data Quality Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Verify row/column sums, vote share denominators, and schema invariants.', permittedSources: 'All analytical tables', retryAndEscalationPolicy: 'Block publication on arithmetic mismatch.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Verified valid-vote and elector denominators across all dossiers.' },
  { agentNumber: 23, name: 'Geospatial Mapping Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Render date-specific jurisdiction boundaries & Stakeholder Volatility Heatmap.', permittedSources: 'ECI Spatial Layers, Delimitation Orders', retryAndEscalationPolicy: 'Use semantic intensity palettes only (no party colors).', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Computed 36-State/UT Stakeholder Volatility Heatmap overlay.' },
  { agentNumber: 24, name: 'Statistical Analysis Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Compute turnout deltas, roll growth, and fragmentation indices.', permittedSources: 'Verified Election Results & Roll Revisions', retryAndEscalationPolicy: 'Keep roll additions separate from turnout shifts.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Separated +7.6% roll growth from -0.64% turnout delta in PC-77.' },
  { agentNumber: 25, name: 'Scenario and Sensitivity Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Execute conditional sensitivity models with explicit uncertainty bands.', permittedSources: 'Scenario Lab Inputs & Dossier Baselines', retryAndEscalationPolicy: 'Label CONDITIONAL_SCENARIO_NOT_PREDICTION.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Executed reproducible sensitivity bounds for PC-77 & PC-31.' },
  { agentNumber: 26, name: 'Adversarial Research Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Challenge every major conclusion with alternative explanations & falsifiers.', permittedSources: 'Server-side Gemini 4 + Deterministic Red-Team Engine', retryAndEscalationPolicy: 'Always output falsification criteria.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Audited coalition consolidation vs single-issue margin narratives.' },
  { agentNumber: 27, name: 'National Coverage Auditor', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Audit 14-dimension coverage matrix across all 36 States & UTs.', permittedSources: 'Coverage Matrix Store', retryAndEscalationPolicy: 'Zero points for placeholder or unsearched cells.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Verified 55% strict national coverage index across 504 cells.' },
  { agentNumber: 28, name: 'Security and Privacy Auditor', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Enforce DPDP compliance, PII redaction, and anti-profiling rules.', permittedSources: 'Access Policies & Form 26/Roll Pipelines', retryAndEscalationPolicy: 'Immediate block on voter-level identity profiling.', operationalState: 'CREDENTIAL_BLOCKED', lastTaskSummary: 'Blocked automated scraping on CAPTCHA-gated voters.eci.gov.in.' },
  { agentNumber: 29, name: 'Reporting Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Generate auditable JSON/CSV Evidence Packs with full provenance.', permittedSources: 'Verified Dossiers & Provenance Chains', retryAndEscalationPolicy: 'Include caveats, model version, and data-as-of date.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Ready for one-click Evidence Pack & National Brief exports.' },
  { agentNumber: 30, name: 'Continuous Learning Agent', domainCluster: 'VERIFICATION_REDTEAM_AUDIT', objective: 'Track OCR correction rates and post-election scenario backtests.', permittedSources: 'Immutable Version History & Audit Log', retryAndEscalationPolicy: 'Preserve all prior versions for audit.', operationalState: 'ACTIVE_WORKER', lastTaskSummary: 'Logged v1->v2 OCR correction lineage on DOC-FORM20-UP-AC388-2024.' },
];

export const PROJECT_LEDGER_GAP_AUDIT: ProjectLedgerEntry[] = [
  {
    id: 'LED-01',
    moduleName: 'National 36 States & UTs Jurisdiction & Election Type Registry',
    specSection: 'Spec v2.0 §2 & §19 Test #1–3',
    ledgerStatus: 'COMPLETED',
    evidenceAndVerificationSummary: 'All 28 States and 8 UTs (543 PCs, 4,123 ACs) registered with official ECI codes (S01–U09), CEO & SEC URLs, and delimitation order baselines.',
    outstandingGapOrBlocker: 'Pre-1976 delimitation boundary polygon shapefiles are catalogued at metadata level.',
    nextHighestValueTask: 'Digitize 1956–1976 Delimitation Commission historical district crosswalk tables.',
  },
  {
    id: 'LED-02',
    moduleName: 'Auto-Sync Polling Interval & Stakeholder Volatility Heatmap',
    specSection: 'Spec v2.0 §11, §14 & Command Centre Mandate',
    ledgerStatus: 'WORKING',
    evidenceAndVerificationSummary: 'Configurable auto-polling timer (Off, 15s Demo, 5m, 15m, 60m) triggers live connector pulse checks; 36-State/UT Stakeholder Volatility Heatmap renders non-partisan semantic gradient overlay.',
    outstandingGapOrBlocker: 'None in current runtime.',
    nextHighestValueTask: 'Add AC-level sub-polygon drilldown for all 75 districts of Uttar Pradesh and 36 districts of Maharashtra.',
  },
  {
    id: 'LED-03',
    moduleName: 'Booth-First Master, Form 20 Extraction & Historical Crosswalk',
    specSection: 'Spec v2.0 §3.B & §19 Test #5–8',
    ledgerStatus: 'PARTIALLY COMPLETED',
    evidenceAndVerificationSummary: 'Full Booth-First Crosswalk engine (MATCH, RENUMBERED, SPLIT, MERGED, MOVED, CONFLICT) verified on 388-Varanasi North (77-Varanasi PC) with versioned OCR viewer.',
    outstandingGapOrBlocker: 'National booth-level Form 20 PDFs across all 4,123 ACs require state-by-state CEO batch ingestion; pre-2009 186-Mumbadevi Form 20 marked SEARCH_EXHAUSTED_NOT_FOUND.',
    nextHighestValueTask: 'Expand Form 20 OCR batch extraction to remaining 4 AC segments of 77-Varanasi PC (387, 389, 390, 391).',
  },
  {
    id: 'LED-04',
    moduleName: 'Demographic Evidence Register & Regional Intelligence',
    specSection: 'Spec v2.0 §3.C, §3.D & §19 Test #9–10',
    ledgerStatus: 'WORKING',
    evidenceAndVerificationSummary: 'Source-backed Census 2011 PCA & C-01 register with explicit District/Tehsil resolution and hard block ("No reliable data available") on booth-level caste/religion inference; 4 Regional Intelligence dossiers active.',
    outstandingGapOrBlocker: 'Post-2011 decennial census enumeration has not yet been published by Govt of India.',
    nextHighestValueTask: 'Add NFHS-5 district fact-sheet health/nutrition indicators with sampling confidence intervals.',
  },
  {
    id: 'LED-05',
    moduleName: 'Political History Knowledge Graph & Historical Multimedia Archive',
    specSection: 'Spec v2.0 §5, §6 & §19 Test #13–14',
    ledgerStatus: 'WORKING',
    evidenceAndVerificationSummary: 'Typed Knowledge Graph edges with effective dates/sources and Rights-Aware Multimedia Archive (1951 First Election Photo, 2008 & 2023 Delimitation Facsimiles) live and searchable.',
    outstandingGapOrBlocker: 'Copyrighted third-party books and newsreel footage are indexed by bibliographic citation only per Spec §5 & §16.',
    nextHighestValueTask: 'Ingest public-domain Constituent Assembly Debates election-clause transcripts.',
  },
  {
    id: 'LED-06',
    moduleName: 'CAPTCHA-Gated Electoral Roll Search Portals (voters.eci.gov.in / ERONET)',
    specSection: 'Spec v2.0 §11 & §16',
    ledgerStatus: 'NEEDS CREDENTIALS',
    evidenceAndVerificationSummary: 'Explicitly marked CREDENTIAL_OR_CAPTCHA_GATED in Source Registry; automated scraping disabled.',
    outstandingGapOrBlocker: 'Spec §11 strictly prohibits bypassing CAPTCHA, authentication, or rate limits, and Spec §16 prohibits building voter-level identity databases.',
    nextHighestValueTask: 'Rely exclusively on public CEO Special Summary Revision (SSR) Format 1–8 aggregate part summaries.',
  },
  {
    id: 'LED-07',
    moduleName: 'Low-Confidence Scanned Form 20 Row Sign-off (AC-388 PS-311 Alaipur)',
    specSection: 'Spec v2.0 §9 & §19 Test #15',
    ledgerStatus: 'NEEDS HUMAN REVIEW',
    evidenceAndVerificationSummary: 'PS-311 Column 7 smudge (60-vote discrepancy) is isolated as DATA_CONFLICT with interactive Versioned Human OCR Correction workflow.',
    outstandingGapOrBlocker: 'Awaiting second-verifier physical inspection of Returning Officer carbon sheet.',
    nextHighestValueTask: 'Complete two-person Verifier sign-off in the OCR Viewer & Audit workspace.',
  },
];
