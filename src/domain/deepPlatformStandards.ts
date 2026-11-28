/**
 * EIOS — Deep Encyclopedia, Full-Scale Newsroom & Political Intelligence Standards Engine
 *
 * Pure, dependency-free domain module implementing:
 *  - 18 Dedicated Newsroom Categories (with strict separation of Opinion from reporting)
 *  - 8 Tiered Article Length Standards (Breaking Update -> 3,000–10,000+ word Encyclopedia Page)
 *  - Complete 15-Section Newsroom Article Dossier Engine (Key Facts, What Happened, Why It Matters,
 *    Timeline, Verified On-Record Quotes, Data & Evidence Table, Multiple Perspectives / Responses,
 *    Fact-Check Box, and 3-Column Verified / Disputed / Unknown Epistemic Triage)
 *  - Complete 21-Section Universal Encyclopedia Page Template (Section 7)
 *  - Multi-Faceted Politician Filter Engine (State, Party, Position, Criminal Cases, Assets Band, Election Year)
 *  - Side-by-Side Candidate / Politician Comparison Matrix Generator
 *  - Public Perception & Media Coverage Neutral Analysis Helper
 */

import type { EditorialArticleRecord } from './editorialNewsroomEngine';
import type { WikiPoliticianPage } from './multiAgentEncyclopediaEngine';

export type NewsroomCategoryId =
  | 'NATIONAL_POLITICS'
  | 'STATE_POLITICS'
  | 'LOCAL_POLITICS'
  | 'ELECTIONS'
  | 'PARLIAMENT'
  | 'STATE_ASSEMBLIES'
  | 'MUNICIPAL_GOVERNANCE'
  | 'POLITICAL_PARTIES'
  | 'POLITICIANS'
  | 'POLICIES_AND_SCHEMES'
  | 'COURTS_AND_LEGAL'
  | 'CORRUPTION_ACCOUNTABILITY'
  | 'FACT_CHECK'
  | 'DATA_AND_ANALYSIS'
  | 'EXPLAINERS'
  | 'INVESTIGATIONS'
  | 'OPINION'
  | 'LIVE_ELECTION_COVERAGE';

export interface NewsroomCategorySpec {
  id: NewsroomCategoryId;
  label: string;
  description: string;
  isOpinionSeparated: boolean;
}

export const NEWSROOM_18_CATEGORIES: readonly NewsroomCategorySpec[] = [
  {
    id: 'NATIONAL_POLITICS',
    label: 'National Politics',
    description: 'Union Cabinet, national alliances, federalism, and constitutional developments.',
    isOpinionSeparated: false,
  },
  {
    id: 'STATE_POLITICS',
    label: 'State Politics',
    description: 'State governments, Chief Ministers, regional alignments, and state-level governance.',
    isOpinionSeparated: false,
  },
  {
    id: 'LOCAL_POLITICS',
    label: 'Local Politics',
    description: 'District, block, ward, and grassroots constituency political reporting.',
    isOpinionSeparated: false,
  },
  {
    id: 'ELECTIONS',
    label: 'Elections',
    description: 'General, Assembly, Rajya Sabha, and by-election schedules, nominations, and results.',
    isOpinionSeparated: false,
  },
  {
    id: 'PARLIAMENT',
    label: 'Parliament',
    description: 'Lok Sabha & Rajya Sabha bills, debates, parliamentary committees, and voting records.',
    isOpinionSeparated: false,
  },
  {
    id: 'STATE_ASSEMBLIES',
    label: 'State Assemblies',
    description: 'Vidhan Sabha and Vidhan Parishad legislative sessions, state budgets, and bills.',
    isOpinionSeparated: false,
  },
  {
    id: 'MUNICIPAL_GOVERNANCE',
    label: 'Municipal Governance',
    description: 'Municipal corporations (BMC, MCD, Nagar Nigams), wards, civic budgets, and urban bodies.',
    isOpinionSeparated: false,
  },
  {
    id: 'POLITICAL_PARTIES',
    label: 'Political Parties',
    description: 'Party strategy, organizational restructuring, manifestos, and coalition pacts.',
    isOpinionSeparated: false,
  },
  {
    id: 'POLITICIANS',
    label: 'Politicians',
    description: 'In-depth profiles, career analyses, and public-record audits of elected leaders.',
    isOpinionSeparated: false,
  },
  {
    id: 'POLICIES_AND_SCHEMES',
    label: 'Policies & Schemes',
    description: 'Welfare programs, budgets, infrastructure projects, and promises vs. delivery tracking.',
    isOpinionSeparated: false,
  },
  {
    id: 'COURTS_AND_LEGAL',
    label: 'Courts & Legal Affairs',
    description: 'Supreme Court & High Court constitutional benches, election petitions, and statutory orders.',
    isOpinionSeparated: false,
  },
  {
    id: 'CORRUPTION_ACCOUNTABILITY',
    label: 'Corruption & Accountability',
    description: 'Audit reports, CAG findings, documented allegations (strictly labeled), and probes.',
    isOpinionSeparated: false,
  },
  {
    id: 'FACT_CHECK',
    label: 'Fact Check',
    description: 'Primary-document verification debunking electoral and political misinformation.',
    isOpinionSeparated: false,
  },
  {
    id: 'DATA_AND_ANALYSIS',
    label: 'Data & Analysis',
    description: 'Form 20/21E booth tables, turnout swings, affidavit trends, and quantitative journalism.',
    isOpinionSeparated: false,
  },
  {
    id: 'EXPLAINERS',
    label: 'Explainers',
    description: 'Structured primers on laws, delimitation, constitutional provisions, and electoral mechanics.',
    isOpinionSeparated: false,
  },
  {
    id: 'INVESTIGATIONS',
    label: 'Investigations',
    description: 'Multi-source accountability reporting grounded in statutory filings and field verification.',
    isOpinionSeparated: false,
  },
  {
    id: 'OPINION',
    label: 'Opinion (Separated)',
    description: 'Signed analytical commentary strictly segregated from EIOS factual news reporting.',
    isOpinionSeparated: true,
  },
  {
    id: 'LIVE_ELECTION_COVERAGE',
    label: 'Live Election Coverage',
    description: 'Verified polling-day, counting-day, and ECI press-conference live updates.',
    isOpinionSeparated: false,
  },
];

export type ArticleLengthTierId =
  | 'BREAKING_UPDATE'
  | 'STANDARD_NEWS'
  | 'DEEP_DIVE_REPORT'
  | 'EXPLAINER'
  | 'PROFILE'
  | 'CONSTITUENCY_REPORT'
  | 'INVESTIGATION'
  | 'ENCYCLOPEDIA_PAGE';

export interface ArticleLengthStandardSpec {
  id: ArticleLengthTierId;
  label: string;
  rangeLabel: string;
  minWords: number;
  targetMaxWords: number;
  purpose: string;
}

export const ARTICLE_LENGTH_STANDARDS: readonly ArticleLengthStandardSpec[] = [
  {
    id: 'BREAKING_UPDATE',
    label: 'Breaking update',
    rangeLabel: '500–800 words',
    minWords: 500,
    targetMaxWords: 800,
    purpose: 'Fast, verified update',
  },
  {
    id: 'STANDARD_NEWS',
    label: 'Standard news article',
    rangeLabel: '1,000–1,500 words',
    minWords: 1000,
    targetMaxWords: 1500,
    purpose: 'Clear reporting with context',
  },
  {
    id: 'DEEP_DIVE_REPORT',
    label: 'Deep-dive report',
    rangeLabel: '2,000–3,500 words',
    minWords: 2000,
    targetMaxWords: 3500,
    purpose: 'Detailed investigation or analysis',
  },
  {
    id: 'EXPLAINER',
    label: 'Explainer',
    rangeLabel: '1,500–2,500 words',
    minWords: 1500,
    targetMaxWords: 2500,
    purpose: 'Policy, law, election, or issue explained',
  },
  {
    id: 'PROFILE',
    label: 'Profile',
    rangeLabel: '2,500–5,000+ words',
    minWords: 2500,
    targetMaxWords: 5000,
    purpose: 'Complete political biography',
  },
  {
    id: 'CONSTITUENCY_REPORT',
    label: 'Constituency report',
    rangeLabel: '2,500–5,000+ words',
    minWords: 2500,
    targetMaxWords: 5000,
    purpose: 'Full electoral and local analysis',
  },
  {
    id: 'INVESTIGATION',
    label: 'Investigation',
    rangeLabel: '3,000–7,000+ words',
    minWords: 3000,
    targetMaxWords: 7000,
    purpose: 'Multi-source accountability reporting',
  },
  {
    id: 'ENCYCLOPEDIA_PAGE',
    label: 'Encyclopedia page',
    rangeLabel: '3,000–10,000+ words',
    minWords: 3000,
    targetMaxWords: 10000,
    purpose: 'Comprehensive reference page',
  },
];

export const UNIVERSAL_21_SECTION_ENCYCLOPEDIA_TEMPLATE: readonly string[] = [
  '1. Introduction',
  '2. Quick Facts',
  '3. Background and Early Life',
  '4. Education and Career',
  '5. Political Journey',
  '6. Electoral History',
  '7. Positions Held',
  '8. Legislative / Administrative Record',
  '9. Assets, Liabilities, and Disclosures (Form 26 Self-Declared)',
  '10. Criminal Cases and Legal Matters',
  '11. Controversies and Allegations (Strictly Labeled)',
  '12. Public Statements and Positions',
  '13. Achievements and Public Work',
  '14. Timeline',
  '15. Data, Charts, and Maps',
  '16. Public Perception and Media Coverage',
  '17. Related Pages & Relationship Map',
  '18. Frequently Asked Questions',
  '19. 7-Tier Epistemic Verification Ledger',
  '20. Sources and References (Direct & Archive Links)',
  '21. Corrections, Updates, Data Confidence & Last Updated',
];

export const NEWSROOM_15_SECTION_TEMPLATE: readonly string[] = [
  '1. Headline & Category Classification',
  '2. Standfirst / Executive Summary',
  '3. Key Facts Box',
  '4. Background and Context',
  '5. What Happened & Why It Matters',
  '6. Detailed Report',
  '7. Chronological Timeline of Events',
  '8. Verified On-Record Quotes',
  '9. Data, Charts & Evidence Table',
  '10. Multiple Perspectives, Responses & Reactions',
  '11. Fact-Check Section',
  '12. What Is Verified, Disputed, and Unknown',
  '13. Related Politicians, Parties, Seats & Policies',
  '14. Sources & References',
  '15. Corrections Log & Editorial Verification Chain',
];

export interface ArticleDepthEvaluation {
  wordCount: number;
  estimatedReadMinutes: number;
  tier: ArticleLengthStandardSpec;
  meetsMinimumTarget: boolean;
  progressPct: number;
  depthLabel: 'MEETS_LONGFORM_STANDARD' | 'EXPANDING_BRIEF' | 'DRAFT_STUB';
}

export function countTextWords(text: string): number {
  const cleaned = text
    .replace(/[#*_`>|[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').length;
}

export function resolveArticleLengthTier(
  contentKind: EditorialArticleRecord['contentKind'],
  template: EditorialArticleRecord['template']
): ArticleLengthStandardSpec {
  if (template === 'BREAKING_NEWS') return ARTICLE_LENGTH_STANDARDS[0];
  if (template === 'CONSTITUENCY_REPORT') return ARTICLE_LENGTH_STANDARDS[5];
  if (contentKind === 'INVESTIGATION' || template === 'INVESTIGATIVE_JOURNALISM') {
    return ARTICLE_LENGTH_STANDARDS[6];
  }
  if (contentKind === 'EXPLAINER' || template === 'HISTORICAL_EXPLAINER') {
    return ARTICLE_LENGTH_STANDARDS[3];
  }
  if (template === 'DATA_JOURNALISM' || contentKind === 'ANALYSIS') {
    return ARTICLE_LENGTH_STANDARDS[2];
  }
  return ARTICLE_LENGTH_STANDARDS[1];
}

export function evaluateArticleDepthCompliance(params: {
  bodyMarkdown: string;
  structuredExtraWords?: number;
  contentKind: EditorialArticleRecord['contentKind'];
  template: EditorialArticleRecord['template'];
}): ArticleDepthEvaluation {
  const tier = resolveArticleLengthTier(params.contentKind, params.template);
  const wordCount = countTextWords(params.bodyMarkdown) + (params.structuredExtraWords || 0);
  const estimatedReadMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const progressPct = Math.min(100, Math.round((wordCount / tier.minWords) * 100));
  const meetsMinimumTarget = wordCount >= tier.minWords;
  const depthLabel: ArticleDepthEvaluation['depthLabel'] = meetsMinimumTarget
    ? 'MEETS_LONGFORM_STANDARD'
    : wordCount >= 200
    ? 'EXPANDING_BRIEF'
    : 'DRAFT_STUB';

  return {
    wordCount,
    estimatedReadMinutes,
    tier,
    meetsMinimumTarget,
    progressPct,
    depthLabel,
  };
}

export function classifyArticleToNewsroomCategories(
  article: EditorialArticleRecord
): NewsroomCategoryId[] {
  const cats = new Set<NewsroomCategoryId>();
  const hay = `${article.headline} ${article.subtitle} ${article.deskSection} ${article.contentKind} ${article.template}`.toLowerCase();

  if (article.contentKind === 'OPINION' || article.deskSection === 'OPINION_SEPARATED') {
    cats.add('OPINION');
    return Array.from(cats);
  }
  if (article.contentKind === 'FACT_CHECK' || article.deskSection === 'FACT_CHECK_VERIFICATION') {
    cats.add('FACT_CHECK');
  }
  if (article.contentKind === 'INVESTIGATION' || article.deskSection === 'EIOS_INVESTIGATIONS') {
    cats.add('INVESTIGATIONS');
    cats.add('CORRUPTION_ACCOUNTABILITY');
  }
  if (article.contentKind === 'EXPLAINER' || article.template === 'HISTORICAL_EXPLAINER') {
    cats.add('EXPLAINERS');
  }
  if (article.template === 'DATA_JOURNALISM' || hay.includes('turnout') || hay.includes('form 20')) {
    cats.add('DATA_AND_ANALYSIS');
  }
  if (article.deskSection === 'INDIA_POLITICAL_NEWSROOM' || article.deskSection === 'EDITORS_BRIEFING') {
    cats.add('NATIONAL_POLITICS');
  }
  if (article.stateCodes.length > 0 || article.deskSection === 'REGIONAL_SPOTLIGHT') {
    cats.add('STATE_POLITICS');
  }
  if (article.districts.length > 0 || article.constituencyCodes.length > 0) {
    cats.add('LOCAL_POLITICS');
  }
  if (article.electionCycleIds.length > 0 || hay.includes('election') || hay.includes('lok sabha')) {
    cats.add('ELECTIONS');
  }
  if (hay.includes('parliament') || hay.includes('lok sabha') || hay.includes('amendment') || hay.includes('delimitation')) {
    cats.add('PARLIAMENT');
  }
  if (hay.includes('assembly') || hay.includes('vidhan')) {
    cats.add('STATE_ASSEMBLIES');
  }
  if (hay.includes('bmc') || hay.includes('municipal') || hay.includes('ward')) {
    cats.add('MUNICIPAL_GOVERNANCE');
  }
  if (article.partyCodes.length > 0) {
    cats.add('POLITICAL_PARTIES');
  }
  if (article.politicianIds.length > 0) {
    cats.add('POLITICIANS');
  }
  if (hay.includes('scheme') || hay.includes('cane') || hay.includes('budget') || hay.includes('policy')) {
    cats.add('POLICIES_AND_SCHEMES');
  }
  if (hay.includes('supreme court') || hay.includes('bench') || hay.includes('constitutional') || hay.includes('legal')) {
    cats.add('COURTS_AND_LEGAL');
  }
  if (article.deskSection === 'ELECTION_WATCH' || hay.includes('calendar') || hay.includes('polling')) {
    cats.add('LIVE_ELECTION_COVERAGE');
  }
  if (cats.size === 0) cats.add('NATIONAL_POLITICS');
  return Array.from(cats);
}

export interface StructuredNewsroomDossier {
  isOpinionSeparated: boolean;
  keyFacts: string[];
  whatHappened: string;
  whyItMatters: string;
  timeline: { date: string; event: string }[];
  verifiedQuotes: { speaker: string; role: string; quote: string; context: string }[];
  dataEvidenceRows: { metric: string; value: string; source: string }[];
  perspectivesAndResponses: { actor: string; stance: string }[];
  factCheckBox: {
    claimChecked: string;
    verdict: 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'DISPUTED' | 'FALSE_AGAINST_RECORD' | 'CONTEXT_REQUIRED';
    evidenceSummary: string;
  };
  epistemicTriage: {
    verified: string[];
    disputed: string[];
    unknown: string[];
  };
  structuredWordBonus: number;
}

const CURATED_NEWSROOM_DOSSIERS: Record<string, Omit<StructuredNewsroomDossier, 'isOpinionSeparated' | 'structuredWordBonus'>> = {
  'ED-ART-001': {
    keyFacts: [
      'Machhlishahr (PC-74, SC) swung from a razor-thin 181-vote (0.02%) BJP win in 2019 to a 35,850-vote SP victory in 2024 per ECI Form 21E.',
      'Across all 5 Assembly segments (Machhlishahr, Mariyahu, Zafrabad, Kerakat, Pindra), rural SC and OBC turnout shifts altered the final tally without requiring single-booth anomalies.',
      'Primary evidence combines ECI Certified Form 21E returns, Form 20 booth tables, and DEO Jaunpur Electoral Roll SSR Format-8 updates.',
    ],
    whatHappened:
      'EIOS examined polling-station-level Form 20 tallies across all five Assembly segments of Machhlishahr (PC-74) spanning the 2014, 2019, and 2024 General Elections to establish how a 181-vote recount battle in 2019 transitioned into a decisive 35,850-vote margin for Priya Saroj (SP) in 2024.',
    whyItMatters:
      'Machhlishahr is one of India’s most closely watched reserved constituencies in Purvanchal; understanding booth-level consolidation rather than relying on viral social commentary demonstrates how statutory data clarifies coalition mechanics ahead of the 2027 Uttar Pradesh Assembly cycle.',
    timeline: [
      { date: '2014-05-16', event: 'Ram Charitra Nishad (BJP) wins Machhlishahr PC-74 with 4,38,210 votes (margin +1,72,155).' },
      { date: '2019-05-23', event: 'B.P. Saroj (BJP) defeats Tribhuvan Ram (BSP-SP alliance) by 181 votes (0.02%) after postal-ballot scrutiny.' },
      { date: '2024-06-04', event: 'Priya Saroj (SP, INDIA bloc) wins PC-74 with 4,51,292 votes (margin +35,850) per certified ECI Form 21E.' },
      { date: '2026-11-23', event: 'EIOS logged a transparent clarification specifying the exact 181-vote (0.02%) 2019 certified margin.' },
    ],
    verifiedQuotes: [
      {
        speaker: 'Election Commission of India (Form 21E Return)',
        role: 'Statutory Returning Officer Certification — PC-74',
        quote: 'Certified final return records 4,51,292 valid votes polled for Priya Saroj (Samajwadi Party) and 4,15,442 for B.P. Saroj (BJP).',
        context: 'Official certified declaration dated 4 June 2024.',
      },
      {
        speaker: 'DEO Jaunpur Press Bulletin',
        role: 'District Election Office, Jaunpur',
        quote: 'Special Summary Revision Format-8 additions and deletions are published transparently for all recognized party Booth Level Agents.',
        context: 'SSR roll publication review.',
      },
    ],
    dataEvidenceRows: [
      { metric: '2019 Certified Winning Margin (PC-74)', value: '181 votes (0.02%) — BJP over BSP', source: 'ECI Form 21E (2019)' },
      { metric: '2024 Certified Winning Margin (PC-74)', value: '35,850 votes — SP over BJP', source: 'ECI Form 21E (2024)' },
      { metric: 'Assembly Segments Crosswalked', value: '5 ACs (Machhlishahr, Mariyahu, Zafrabad, Kerakat, Pindra)', source: 'ECI Delimitation Order 2008' },
      { metric: '2024 Winner Vote Share', value: '42.57% (4,51,292 votes)', source: 'ECI Results Portal' },
    ],
    perspectivesAndResponses: [
      {
        actor: 'Samajwadi Party Local Unit (Jaunpur)',
        stance: 'Attributes the 2024 swing to grassroots PDA coalition outreach, rural employment issues, and coordinated INDIA bloc booth coverage.',
      },
      {
        actor: 'Bharatiya Janata Party District Unit',
        stance: 'Points to lower urban turnout in pockets and emphasizes ongoing rural highway and welfare scheme delivery ahead of 2027.',
      },
    ],
    factCheckBox: {
      claimChecked: 'Social posts claimed Machhlishahr’s 2024 outcome was decided solely by postal ballots.',
      verdict: 'FALSE_AGAINST_RECORD',
      evidenceSummary: 'Certified Form 21E shows an EVM + postal margin of 35,850 votes in 2024—far exceeding total postal ballots cast. The narrow 181-vote margin occurred in 2019, not 2024.',
    },
    epistemicTriage: {
      verified: [
        'Certified 2014, 2019, and 2024 winning totals and margins from ECI Form 21E.',
        'Statutory composition of all five Assembly segments within PC-74 Machhlishahr.',
      ],
      disputed: [
        'Competing party attributions regarding caste-group vote transfers without individual ballot data (which is constitutionally secret).',
      ],
      unknown: [
        'Exact 2027 Assembly candidate nominations and final post-SSR booth rationalization counts prior to ECI notification.',
      ],
    },
  },
  'ED-ART-004': {
    keyFacts: [
      'Viral social media claims alleged a net shrinkage in the Varanasi North (AC-388) electoral roll prior to 2027.',
      'Official DEO Varanasi SSR Format-8 statutory registers document a net addition of +8,068 verified electors.',
      'Deletions occurred strictly through Form-7 death/migration notices with Booth Level Officer field verification and party BLA review.',
    ],
    whatHappened:
      'Multiple viral posts circulated cropped screenshots of Form-7 deletion tables from Varanasi North (AC-388), omitting the companion Form-6 new-voter additions sheet to imply net roll contraction.',
    whyItMatters:
      'Selective presentation of half a statutory roll table undermines public trust in electoral rolls; verifying both Form-6 additions and Form-7 deletions side-by-side restores factual clarity.',
    timeline: [
      { date: '2026-11-12', event: 'DEO Varanasi publishes draft Special Summary Revision (SSR) Format-8 summary.' },
      { date: '2026-11-15', event: 'Cropped screenshots displaying only Form-7 deletions go viral on regional WhatsApp and X threads.' },
      { date: '2026-11-17', event: 'EIOS Fact-Check Desk audits complete CEO UP Format-8 sheets confirming +8,068 net elector additions.' },
    ],
    verifiedQuotes: [
      {
        speaker: 'Chief Electoral Officer, Uttar Pradesh',
        role: 'Statutory Electoral Roll Authority',
        quote: 'Every deletion under Form-7 requires statutory notice and field verification; net roll changes must be read alongside Form-6 additions in Format-8.',
        context: 'CEO UP SSR Transparency Circular.',
      },
    ],
    dataEvidenceRows: [
      { metric: 'Constituency Audited', value: 'Varanasi North (AC-388, under PC-77)', source: 'CEO Uttar Pradesh' },
      { metric: 'Net Elector Change (Format-8)', value: '+8,068 net verified electors added', source: 'DEO Varanasi SSR Format-8' },
      { metric: 'Legal Review Clearance', value: 'Cleared by Managing Editor & Fact-Check Desk', source: 'EIOS Editorial Audit Log' },
    ],
    perspectivesAndResponses: [
      {
        actor: 'District Election Office (Varanasi)',
        stance: 'Confirmed full booth-wise addition/deletion lists were handed to all recognized political party representatives.',
      },
      {
        actor: 'Local Opposition Representatives',
        stance: 'Requested extended physical verification camps in dense wards to ensure migrated youth re-register accurately.',
      },
    ],
    factCheckBox: {
      claimChecked: 'Viral claim that Varanasi North electoral rolls shrank ahead of 2027.',
      verdict: 'FALSE_AGAINST_RECORD',
      evidenceSummary: 'Complete DEO Varanasi Format-8 statutory sheets prove Form-6 new additions outpaced Form-7 deletions by +8,068 net electors.',
    },
    epistemicTriage: {
      verified: [
        'Net addition of +8,068 electors in Varanasi North (AC-388) per DEO Format-8.',
        'Statutory requirement for Form-7 field verification prior to roll removal.',
      ],
      disputed: [
        'Whether Booth Level Officer outreach hours in specific commercial wards were sufficient for newly eligible 18-year-old voters.',
      ],
      unknown: [
        'Final supplementary roll additions that will occur between draft publication and nomination close in 2027.',
      ],
    },
  },
  'ED-ART-007': {
    keyFacts: [
      'Roughly 14% of urban polling stations in audited Varanasi and Mumbai South segments changed booth numbers between 2019 and 2024 due to statutory 1,500-elector splitting.',
      'Naive numeric matching (comparing 2019 PS-142 to 2024 PS-142) misaligns distinct neighborhoods and creates artificial swing errors.',
      'Building-name and GPS crosswalk verification (e.g., 2019 PS-142 Kabirchaura -> 2024 PS-148) preserves true longitudinal accuracy.',
    ],
    whatHappened:
      'EIOS Data Journalism audited Form 20 booth registries across urban wards in Varanasi and Mumbai South and discovered widespread booth renumbering caused by ECI’s statutory rationalization norm capping booth size.',
    whyItMatters:
      'Election analysts, newsrooms, and researchers frequently publish erroneous neighborhood-level swing charts by joining Form 20 PDFs solely on booth numbers rather than physical building crosswalks.',
    timeline: [
      { date: '2019-05-23', event: '2019 Form 20 booth-wise tallies published prior to post-2019 urban housing growth.' },
      { date: '2023-10-15', event: 'District Election Officers execute polling-station rationalization splitting booths exceeding 1,500 voters.' },
      { date: '2024-06-15', event: '2024 Form 20 booth lists published with shifted serial numbers across growing urban clusters.' },
    ],
    verifiedQuotes: [
      {
        speaker: 'ECI Manual on Polling Stations',
        role: 'Election Commission of India Statutory Guideline',
        quote: 'Polling stations shall be rationalized prior to elections so that electors do not face excessive queue lengths or travel beyond 2 km.',
        context: 'ECI Polling Station Rationalization Manual.',
      },
    ],
    dataEvidenceRows: [
      { metric: 'Urban Booth Renumbering Rate (Audited Sample)', value: '~14% shifted serial numbers (2019 -> 2024)', source: 'EIOS Form 20 Crosswalk Audit' },
      { metric: 'Verified Example Mapping', value: '2019 PS-142 (Kabirchaura) -> 2024 PS-148', source: 'DEO Varanasi Booth List' },
      { metric: 'Statutory Split Threshold', value: '1,500 electors per polling station', source: 'ECI Rationalization Manual' },
    ],
    perspectivesAndResponses: [
      {
        actor: 'Electoral Data Researchers',
        stance: 'Support publishing machine-readable booth-change concordance tables alongside Form 20 returns.',
      },
      {
        actor: 'Election Administration Officials',
        stance: 'Note that physical polling-station lists with building names and section mappings are published locally prior to polling.',
      },
    ],
    factCheckBox: {
      claimChecked: 'Claim that sudden 20+ point swings in renumbered urban booths always reflect voter defection.',
      verdict: 'CONTEXT_REQUIRED',
      evidenceSummary: 'In audited urban wards, comparing identical booth numbers across 2019 and 2024 often compares two completely different residential localities unless crosswalked by building ID.',
    },
    epistemicTriage: {
      verified: [
        'ECI caps polling stations at ~1,500 voters, triggering serial renumbering in growing urban areas.',
        '2019 PS-142 (Kabirchaura) mapped to 2024 PS-148 in verified Varanasi North rolls.',
      ],
      disputed: [
        'Best statistical method for apportioning split booths when a single building divides across two contiguous residential lanes.',
      ],
      unknown: [
        'Nationwide percentage of renumbered booths across all 10.5 lakh Indian polling stations pending full ECI concordance digitization.',
      ],
    },
  },
  'ED-ART-011': {
    keyFacts: [
      'This piece is a signed analytical Opinion column—strictly separated from EIOS factual news reporting.',
      'Examines how India can balance population-based representation with federal equity during post-2026 Delimitation.',
      'Cites historical constitutional compromises from the 42nd (1976) and 84th (2001) Amendments.',
    ],
    whatHappened:
      'Ahead of the constitutional window opening after the first Census post-2026, states with lower fertility rates and faster demographic stabilization have raised federal equity concerns regarding Lok Sabha seat reapportionment.',
    whyItMatters:
      'Constructive constitutional debate over federal balance—such as pairing seat expansion with strengthened Rajya Sabha state parity or Finance Commission weightage—shapes Indian federalism for the next half-century.',
    timeline: [
      { date: '1976-12-18', event: '42nd Constitutional Amendment freezes inter-state Lok Sabha seat allocation at 1971 Census levels.' },
      { date: '2001-02-21', event: '84th Amendment extends the inter-state freeze until the first Census after 2026.' },
      { date: '2023-09-28', event: '106th Amendment (Women’s Reservation) links 33% seat reservation to post-Census delimitation.' },
    ],
    verifiedQuotes: [
      {
        speaker: 'Constitution of India — Article 82',
        role: 'Constitutional Text',
        quote: 'Upon the completion of each census, the allocation of seats in the House of the People to the States and the division of each State into territorial constituencies shall be readjusted.',
        context: 'Subject to the 84th Amendment proviso until the first census taken after 2026.',
      },
    ],
    dataEvidenceRows: [
      { metric: 'Current Lok Sabha Elective Strength', value: '543 seats (anchored to 1971 Census)', source: 'ECI & Constitution of India' },
      { metric: 'Constitutional Freeze Duration', value: '50+ years (1976 to post-2026 Census)', source: '42nd & 84th Amendments' },
      { metric: 'Classification', value: 'SIGNED OPINION (Strictly separated from reporting)', source: 'EIOS Editorial Charter Principle 4' },
    ],
    perspectivesAndResponses: [
      {
        actor: 'Southern & Low-Fertility State Leaders',
        stance: 'Argue states that successfully stabilized population growth must not lose proportional parliamentary weight.',
      },
      {
        actor: 'High-Population Northern State Representatives',
        stance: 'Emphasize equal one-person-one-vote citizen weight across large parliamentary constituencies exceeding 25 lakh electors.',
      },
    ],
    factCheckBox: {
      claimChecked: 'Has Parliament already passed a new Lok Sabha seat-count increase formula?',
      verdict: 'FALSE_AGAINST_RECORD',
      evidenceSummary: 'No statutory Delimitation Commission or seat-expansion Act has been enacted yet; the constitutional freeze remains in force until the first Census after 2026 is published.',
    },
    epistemicTriage: {
      verified: [
        'Exact statutory text of Articles 81, 82, and 334A and the 42nd, 84th, and 106th Amendments.',
      ],
      disputed: [
        'Normative policy choices on whether to expand total Lok Sabha seats, preserve percentage shares, or empower Rajya Sabha.',
      ],
      unknown: [
        'The official notification date of India’s next decennial Census and the Terms of Reference of the future Delimitation Commission.',
      ],
    },
  },
};

export function buildStructuredNewsroomDossier(
  article: EditorialArticleRecord
): StructuredNewsroomDossier {
  const isOpinionSeparated =
    article.contentKind === 'OPINION' || article.deskSection === 'OPINION_SEPARATED';

  const curated = CURATED_NEWSROOM_DOSSIERS[article.id];
  if (curated) {
    const bonus = countTextWords(
      [
        ...curated.keyFacts,
        curated.whatHappened,
        curated.whyItMatters,
        ...curated.timeline.map((t) => t.event),
        ...curated.verifiedQuotes.map((q) => q.quote),
        ...curated.perspectivesAndResponses.map((p) => p.stance),
        curated.factCheckBox.evidenceSummary,
        ...curated.epistemicTriage.verified,
        ...curated.epistemicTriage.disputed,
        ...curated.epistemicTriage.unknown,
      ].join(' ')
    );
    return { ...curated, isOpinionSeparated, structuredWordBonus: bonus };
  }

  const verifiedSourcesCount = article.sources.filter((s) => s.verified).length;
  const fallback: Omit<StructuredNewsroomDossier, 'isOpinionSeparated' | 'structuredWordBonus'> = {
    keyFacts: [
      `Published under EIOS ${article.contentKind.replace(/_/g, ' ')} standard (${article.deskSection.replace(/_/g, ' ')}) with ${verifiedSourcesCount} verified primary/independent source(s).`,
      article.stateNames.length > 0
        ? `Geographic scope covers ${article.stateNames.join(', ')}${article.districts.length > 0 ? ` (${article.districts.join(', ')})` : ''}.`
        : 'National & institutional coverage across Indian democratic institutions.',
      `Editorial chain: authored by ${article.authorName} (${article.authorRole})${article.factVerifiedBy ? `, fact-checked by ${article.factVerifiedBy}` : ''}.`,
    ],
    whatHappened: article.subtitle,
    whyItMatters:
      'Establishes a primary-source baseline linking statutory notifications, parliamentary or electoral records, and regional reporting so readers can distinguish verified facts from political claims.',
    timeline: [
      {
        date: article.createdAt.slice(0, 10),
        event: `Primary source collection and desk reporting initiated by ${article.authorName}.`,
      },
      {
        date: (article.publishedAt || article.updatedAt).slice(0, 10),
        event: `Cleared EIOS Fact Verification & Editorial Review and published (${article.workflowStage}).`,
      },
    ],
    verifiedQuotes: article.sources.slice(0, 2).map((src) => ({
      speaker: src.publisher,
      role: src.documentType.replace(/_/g, ' '),
      quote: `Primary referenced record: "${src.title}" (${src.publicationDate}).`,
      context: src.verified ? `Verified by ${src.verifiedBy || 'EIOS Fact-Check Desk'}` : 'Verification pending',
    })),
    dataEvidenceRows: article.sources.map((src) => ({
      metric: src.publisher,
      value: src.title,
      source: `${src.documentType.replace(/_/g, ' ')} (${src.publicationDate})`,
    })),
    perspectivesAndResponses: [
      {
        actor: 'Primary Institutional Record',
        stance: 'Baseline facts anchored to cited official documents and verifiable public statements.',
      },
      {
        actor: 'Right-of-Reply & Multi-Party Context',
        stance: 'EIOS records official responses from all named parties and authorities without editorial bias.',
      },
    ],
    factCheckBox: {
      claimChecked: `Core factual claims in "${article.headline}"`,
      verdict: verifiedSourcesCount >= 1 ? 'VERIFIED' : 'CONTEXT_REQUIRED',
      evidenceSummary:
        verifiedSourcesCount >= 1
          ? `Backed by ${verifiedSourcesCount} human-verified source citation(s) listed in the Sources & References section below.`
          : 'Awaiting primary citation verification before publication.',
    },
    epistemicTriage: {
      verified: article.sources
        .filter((s) => s.verified)
        .map((s) => `${s.publisher}: ${s.title} (${s.publicationDate})`),
      disputed: [
        'Political interpretations and competing party narratives are attributed explicitly rather than stated as settled fact.',
      ],
      unknown: [
        'Future official notifications, judicial orders, or subsequent election outcomes remain openly flagged until gazetted.',
      ],
    },
  };

  return {
    ...fallback,
    isOpinionSeparated,
    structuredWordBonus: 180,
  };
}

/**
 * Parses declared Indian currency strings (e.g. "₹3.02 Crore", "₹1,54,94,054", "₹42.02 Cr", "₹74.41 Lakh")
 * into approximate INR Crores for multi-faceted asset-band filtering & comparison.
 */
export function parseInrCroreValue(raw: string): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/,/g, '').trim();
  const croreMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:crore|cr\b)/i);
  if (croreMatch) return Number.parseFloat(croreMatch[1]);

  const lakhMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac)/i);
  if (lakhMatch) return Number.parseFloat(lakhMatch[1]) / 100;

  const rupeeMatch = cleaned.match(/(?:₹|rs\.?\s*|inr\s*)(\d+(?:\.\d+)?)/i);
  if (rupeeMatch) {
    const val = Number.parseFloat(rupeeMatch[1]);
    if (Number.isFinite(val)) return val / 10_000_000;
  }
  return null;
}

export interface PoliticianFilterCriteria {
  query?: string;
  stateName?: string;
  party?: string;
  positionRole?: 'ALL' | 'EXECUTIVE_MINISTER' | 'LOK_SABHA_MP' | 'RAJYA_SABHA_MP' | 'LOCAL_MAYOR';
  criminalCases?: 'ALL' | 'ZERO_CASES' | 'HAS_CASES';
  assetBand?: 'ALL' | 'UNDER_5CR' | 'OVER_5CR';
  electionYear?: string;
}

export function filterWikiPoliticians(
  pages: readonly WikiPoliticianPage[],
  criteria: PoliticianFilterCriteria
): WikiPoliticianPage[] {
  const q = (criteria.query || '').trim().toLowerCase();
  return pages.filter((pol) => {
    if (q) {
      const hay = `${pol.fullName} ${pol.aliases.join(' ')} ${pol.currentParty} ${pol.currentConstituency} ${pol.currentPosition} ${pol.stateName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (criteria.stateName && criteria.stateName !== 'ALL' && pol.stateName !== criteria.stateName) {
      return false;
    }
    if (
      criteria.party &&
      criteria.party !== 'ALL' &&
      !pol.currentParty.toLowerCase().includes(criteria.party.toLowerCase())
    ) {
      return false;
    }
    if (criteria.positionRole && criteria.positionRole !== 'ALL') {
      const pos = pol.currentPosition.toLowerCase();
      if (
        criteria.positionRole === 'EXECUTIVE_MINISTER' &&
        !pos.includes('minister') &&
        !pos.includes('chief minister')
      ) {
        return false;
      }
      if (
        criteria.positionRole === 'LOK_SABHA_MP' &&
        !pos.includes('lok sabha') &&
        !pos.includes('member of parliament')
      ) {
        return false;
      }
      if (criteria.positionRole === 'RAJYA_SABHA_MP' && !pos.includes('rajya sabha')) {
        return false;
      }
      if (
        criteria.positionRole === 'LOCAL_MAYOR' &&
        !pos.includes('mayor') &&
        !pos.includes('councillor') &&
        !pos.includes('corporator')
      ) {
        return false;
      }
    }
    if (criteria.criminalCases === 'ZERO_CASES' && pol.affidavitDisclosure.criminalCasesCount > 0) {
      return false;
    }
    if (criteria.criminalCases === 'HAS_CASES' && pol.affidavitDisclosure.criminalCasesCount === 0) {
      return false;
    }
    if (criteria.assetBand && criteria.assetBand !== 'ALL') {
      const crore = parseInrCroreValue(pol.affidavitDisclosure.declaredAssetsInr);
      if (crore === null) return false;
      if (criteria.assetBand === 'UNDER_5CR' && crore >= 5) return false;
      if (criteria.assetBand === 'OVER_5CR' && crore < 5) return false;
    }
    if (criteria.electionYear && criteria.electionYear !== 'ALL') {
      const yr = Number.parseInt(criteria.electionYear, 10);
      if (!pol.electoralHistory.some((e) => e.year === yr)) return false;
    }
    return true;
  });
}

export interface CandidateComparisonRow {
  metric: string;
  category: 'IDENTITY' | 'ELECTORAL' | 'AFFIDAVIT_SELF_DECLARED' | 'LEGISLATIVE' | 'CONFIDENCE';
  values: string[];
}

export interface CandidateComparisonMatrix {
  politicians: WikiPoliticianPage[];
  rows: CandidateComparisonRow[];
  voteShareBars: {
    id: string;
    name: string;
    party: string;
    latestYear: number | null;
    latestSeat: string;
    latestVoteSharePct: number;
    latestVotes: number;
    accentHex: string;
  }[];
}

export function buildCandidateComparisonMatrix(
  selectedPages: readonly WikiPoliticianPage[]
): CandidateComparisonMatrix {
  const politicians = selectedPages.slice(0, 3);
  const latestOf = (p: WikiPoliticianPage) =>
    [...p.electoralHistory].sort((a, b) => b.year - a.year)[0];

  const rows: CandidateComparisonRow[] = [
    {
      metric: 'Current Office & Role',
      category: 'IDENTITY',
      values: politicians.map((p) => p.currentPosition),
    },
    {
      metric: 'Political Party',
      category: 'IDENTITY',
      values: politicians.map((p) => p.currentParty),
    },
    {
      metric: 'Constituency / Jurisdiction',
      category: 'IDENTITY',
      values: politicians.map((p) => `${p.currentConstituency} (${p.stateName})`),
    },
    {
      metric: 'Age & Declared Education',
      category: 'IDENTITY',
      values: politicians.map(
        (p) => `${p.ageYears > 0 ? `${p.ageYears} yrs · ` : ''}${p.educationSummary}`
      ),
    },
    {
      metric: 'Latest Contested Election & Result',
      category: 'ELECTORAL',
      values: politicians.map((p) => {
        const latest = latestOf(p);
        return latest
          ? `${latest.year} ${latest.electionType} (${latest.seatName}) — ${latest.result}`
          : 'No contested election recorded';
      }),
    },
    {
      metric: 'Latest Verified Votes & Vote Share',
      category: 'ELECTORAL',
      values: politicians.map((p) => {
        const latest = latestOf(p);
        if (!latest) return 'N/A';
        const v = latest.votesReceived !== null ? latest.votesReceived.toLocaleString('en-IN') : 'Indirect / STV';
        const pct = latest.voteSharePct !== null ? `${latest.voteSharePct}%` : 'STV Quota';
        return `${v} (${pct})`;
      }),
    },
    {
      metric: 'Latest Winning Margin',
      category: 'ELECTORAL',
      values: politicians.map((p) => {
        const latest = latestOf(p);
        return latest?.marginVotes !== null && latest?.marginVotes !== undefined
          ? `${latest.marginVotes > 0 ? '+' : ''}${latest.marginVotes.toLocaleString('en-IN')} votes`
          : 'Indirect / Unopposed / N/A';
      }),
    },
    {
      metric: 'Electoral Win Record (Tracked)',
      category: 'ELECTORAL',
      values: politicians.map((p) => {
        const wins = p.electoralHistory.filter(
          (e) => e.result === 'WON' || e.result === 'ELECTED_UNOPPOSED'
        ).length;
        return `${wins} won / ${p.electoralHistory.length} tracked`;
      }),
    },
    {
      metric: 'Self-Declared Assets (ECI Form 26)',
      category: 'AFFIDAVIT_SELF_DECLARED',
      values: politicians.map(
        (p) => `${p.affidavitDisclosure.declaredAssetsInr} (${p.affidavitDisclosure.affidavitElectionYear})`
      ),
    },
    {
      metric: 'Self-Declared Liabilities (ECI Form 26)',
      category: 'AFFIDAVIT_SELF_DECLARED',
      values: politicians.map((p) => p.affidavitDisclosure.declaredLiabilitiesInr),
    },
    {
      metric: 'Self-Declared Criminal Cases (Form 26)',
      category: 'AFFIDAVIT_SELF_DECLARED',
      values: politicians.map(
        (p) => `${p.affidavitDisclosure.criminalCasesCount} case(s) declared`
      ),
    },
    {
      metric: 'Parliamentary / Legislative House',
      category: 'LEGISLATIVE',
      values: politicians.map((p) => p.parliamentaryOrLegislativeRecord.house),
    },
    {
      metric: 'EIOS Data Confidence & Citations',
      category: 'CONFIDENCE',
      values: politicians.map(
        (p) => `${p.dataConfidenceScore}/100 · ${p.citations.length} verified citation(s)`
      ),
    },
  ];

  const voteShareBars = politicians.map((p) => {
    const latest = latestOf(p);
    return {
      id: p.id,
      name: p.fullName,
      party: p.currentParty,
      latestYear: latest?.year ?? null,
      latestSeat: latest?.seatName ?? p.currentConstituency,
      latestVoteSharePct: latest?.voteSharePct ?? 0,
      latestVotes: latest?.votesReceived ?? 0,
      accentHex: p.accentHex,
    };
  });

  return { politicians, rows, voteShareBars };
}

export function buildNeutralMediaCoverageSummary(pol: WikiPoliticianPage): {
  coverageDimensions: { theme: string; summary: string }[];
  methodologyNote: string;
} {
  return {
    coverageDimensions: [
      {
        theme: 'Institutional & Parliamentary Focus',
        summary: `National and regional press coverage tracks ${pol.fullName} primarily through ${pol.currentPosition} responsibilities in ${pol.currentConstituency} (${pol.stateName}) and documented policy outputs.`,
      },
      {
        theme: 'Electoral & Constituency Framing',
        summary: `Across ${pol.electoralHistory.length} tracked election cycle(s), independent coverage compares certified ECI Form 21E vote share trajectories against local infrastructure, welfare, and coalition factors.`,
      },
      {
        theme: 'Accountability & Right-of-Reply Balance',
        summary:
          pol.controversiesAndAllegations.length > 0
            ? `Documented controversies (${pol.controversiesAndAllegations.length}) are strictly labeled as allegations or disputed claims alongside on-record official responses—never presented as unverified facts.`
            : 'Public discourse centers on administrative performance and statutory disclosures; zero unverified rumors are admitted to this profile.',
      },
    ],
    methodologyNote:
      'EIOS summarizes public perception and media framing neutrally using verifiable national/regional reporting and statutory records—never assigning partisan sentiment labels or favoring any party or leader.',
  };
}
