/**
 * EIOS — Editorial Desk, Original Journalism & Global Media Intelligence Engine
 *
 * Pure, dependency-free domain engine implementing:
 *  - 10 Editorial Roles with configurable RBAC permissions
 *  - 10-Stage Publication Pipeline (Research -> Source Collection -> Draft ->
 *    Fact Verification -> Editorial Review -> Legal Review -> Approval ->
 *    Publication -> Monitoring -> Correction or Update)
 *  - Hard publication guards: unapproved drafts & AI-assisted drafts CANNOT bypass review
 *  - 12 Original Journalism Templates
 *  - Multi-Source Story Comparison Engine with Wire Syndication Duplicate Detection
 *  - Article-Level Evidence Assessment (strictly NO automated universal publisher honesty score)
 *  - Permanent 18-Publisher Media Source Register (Indian National, Regional-Language & Global)
 *  - Story Intelligence Brief Generator (always creates DRAFT requiring human verification)
 *  - Publicly Accessible 13-Principle Editorial Independence & Ethics Charter
 */

import { sanitizeExternalHttpUrl } from './serverSecurityGuards';

export type EditorialRole =
  | 'Reporter'
  | 'Researcher'
  | 'State Correspondent'
  | 'International Correspondent'
  | 'Data Journalist'
  | 'Fact Checker'
  | 'Copy Editor'
  | 'Section Editor'
  | 'Managing Editor'
  | 'Administrator';

export type EditorialPermissionKey =
  | 'createDraft'
  | 'editDraft'
  | 'attachSource'
  | 'verifyFact'
  | 'editorialReview'
  | 'legalReview'
  | 'approveArticle'
  | 'publishArticle'
  | 'logCorrection'
  | 'managePublishers';

export type EditorialWorkflowStage =
  | 'RESEARCH'
  | 'SOURCE_COLLECTION'
  | 'DRAFT'
  | 'FACT_VERIFICATION'
  | 'EDITORIAL_REVIEW'
  | 'LEGAL_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'MONITORING'
  | 'CORRECTED_UPDATED';

export type EditorialArticleTemplate =
  | 'BREAKING_NEWS'
  | 'ELECTION_REPORT'
  | 'STATE_POLITICAL_REPORT'
  | 'INVESTIGATIVE_JOURNALISM'
  | 'FACT_CHECK'
  | 'POLITICAL_ANALYSIS'
  | 'HISTORICAL_EXPLAINER'
  | 'INTERVIEW'
  | 'DATA_JOURNALISM'
  | 'GLOBAL_POLITICAL_REPORT'
  | 'CONSTITUENCY_REPORT'
  | 'ELECTION_RESULTS_ANALYSIS';

export type EditorialDeskSection =
  | 'EDITORIAL_PICKS'
  | 'INDIA_POLITICAL_NEWSROOM'
  | 'GLOBAL_POLITICAL_DESK'
  | 'ELECTION_WATCH'
  | 'EIOS_INVESTIGATIONS'
  | 'FACT_CHECK_VERIFICATION'
  | 'EDITORS_BRIEFING'
  | 'REGIONAL_SPOTLIGHT'
  | 'LATEST_EIOS_RESEARCH'
  | 'OPINION_SEPARATED';

export interface EditorialAuthorAccount {
  accountId: string;
  name: string;
  role: EditorialRole;
  beat: string;
  location: string;
  bio: string;
}

export interface EditorialSourceCitation {
  id: string;
  title: string;
  publisher: string;
  url: string;
  documentType:
    | 'PRIMARY_STATUTORY_DOCUMENT'
    | 'PARLIAMENTARY_RECORD'
    | 'COURT_FILING'
    | 'OFFICIAL_PRESS_RELEASE'
    | 'INDEPENDENT_REPORT'
    | 'DATA_ARCHIVE'
    | 'ON_RECORD_INTERVIEW';
  publicationDate: string;
  verified: boolean;
  verifiedBy: string | null;
  verifiedAt: string | null;
  notes?: string;
}

export interface EditorialVersionEntry {
  version: number;
  timestamp: string;
  editorName: string;
  editorRole: EditorialRole;
  summary: string;
  headlineSnapshot: string;
}

export interface EditorialCorrectionEntry {
  id: string;
  timestamp: string;
  editorName: string;
  editorRole: EditorialRole;
  correctionType: 'FACTUAL_CORRECTION' | 'CLARIFICATION' | 'MATERIAL_UPDATE';
  previousText: string;
  correctedText: string;
  evidenceNote: string;
}

export interface EditorialArticleRecord {
  id: string;
  slug: string;
  /** Strictly separates EIOS original journalism from external publishers */
  originType: 'EIOS_ORIGINAL';
  contentKind: 'NEWS_REPORT' | 'INVESTIGATION' | 'FACT_CHECK' | 'ANALYSIS' | 'EXPLAINER' | 'BRIEFING' | 'OPINION';
  template: EditorialArticleTemplate;
  deskSection: EditorialDeskSection;
  isEditorialPick: boolean;
  headline: string;
  subtitle: string;
  bodyMarkdown: string;
  leadImageUrl?: string;
  leadImageCaption?: string;
  videoEmbedUrl?: string;
  sources: EditorialSourceCitation[];
  relatedStoryIds: string[];
  stateCodes: string[];
  stateNames: string[];
  districts: string[];
  constituencyCodes: string[];
  politicianIds: string[];
  partyCodes: string[];
  electionCycleIds: string[];
  seoTitle: string;
  seoDescription: string;
  authorAccountId: string;
  authorName: string;
  authorRole: EditorialRole;
  workflowStage: EditorialWorkflowStage;
  requiresLegalReview: boolean;
  factVerifiedBy: string | null;
  editorialReviewedBy: string | null;
  legalReviewedBy: string | null;
  approvedBy: string | null;
  aiAssisted: boolean;
  aiDisclosureNote: string | null;
  aiHumanReviewedBy: string | null;
  scheduledPublishAt: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  versions: EditorialVersionEntry[];
  corrections: EditorialCorrectionEntry[];
}

export interface EditorialAuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: EditorialRole;
  action:
    | 'DRAFT_CREATED'
    | 'DRAFT_SAVED'
    | 'SOURCE_ATTACHED'
    | 'SOURCE_VERIFIED'
    | 'STAGE_TRANSITION'
    | 'WORKFLOW_GUARD_BLOCKED'
    | 'ARTICLE_PUBLISHED'
    | 'CORRECTION_LOGGED'
    | 'STORY_BRIEF_GENERATED';
  targetId: string;
  detail: string;
}

export interface MediaPublisherRecord {
  id: string;
  publisherName: string;
  country: string;
  stateOrRegion: string;
  language: string;
  website: string;
  category:
    | 'NATIONAL_NEWSPAPER'
    | 'REGIONAL_NEWSPAPER'
    | 'DIGITAL_NEWS'
    | 'INTERNATIONAL_AGENCY'
    | 'TV_NEWS_WEBSITE'
    | 'INDEPENDENT_JOURNALISM'
    | 'PUBLIC_BROADCASTER'
    | 'OFFICIAL_ELECTION_AUTHORITY'
    | 'GOVERNMENT_ANNOUNCEMENT'
    | 'PARLIAMENTARY_SOURCE'
    | 'RESEARCH_INSTITUTION';
  ownershipInfo: string;
  editorialStandards: string;
  correctionsPolicy: string;
  rssOrApiAvailability: string;
  contentAccessTerms: string;
  sourceVerificationHistory: string;
  topicsCovered: string[];
  lastSuccessfulIngestion: string;
  operationalStatus: 'ACTIVE_MONITORED' | 'ARCHIVE_INDEXED' | 'API_KEY_REQUIRED' | 'MANUAL_REVIEW_ONLY';
  /** Hard policy: EIOS never assigns an automated universal honesty/bias score to a publisher */
  noAutomatedHonestyScorePolicy: true;
}

export interface StoryComparisonReportRow {
  id: string;
  publisherId: string;
  publisherName: string;
  publisherScope: 'INDIAN_NATIONAL' | 'INDIAN_REGIONAL' | 'INTERNATIONAL' | 'OFFICIAL_PRIMARY';
  language: string;
  originalHeadline: string;
  originalUrl: string;
  publicationTime: string;
  wireAgencyCredit?: string | null;
  mainClaims: string;
  evidenceCited: string;
  namedSourcesCount: number;
  citesPrimaryDocument: boolean;
  separatesReportingFromOpinion: boolean;
  rightOfReplyIncluded: boolean;
  corroborationNote: string;
  contradictions: string;
  missingInformation: string;
  officialResponse: string;
  eiosArticleEvidenceNote: string;
}

export interface MultiSourceStoryComparison {
  id: string;
  storyTitle: string;
  storyCategory: string;
  geographyScope: string;
  stateCodes: string[];
  constituencyCodes: string[];
  firstReportedAt: string;
  lastUpdatedAt: string;
  primaryDocumentSummary: string;
  primaryDocumentUrl: string;
  eiosSynthesisAssessment: string;
  publicationTimeline: { timestamp: string; event: string; actor: string }[];
  reports: StoryComparisonReportRow[];
}

export interface WireDuplicateAnalysisResult {
  independentReportCount: number;
  syndicatedDuplicateCount: number;
  reportFlags: Record<
    string,
    {
      isSyndicatedWireDuplicate: boolean;
      duplicateOfReportId: string | null;
      reason: string;
    }
  >;
}

export const EDITORIAL_WORKFLOW_STAGES: readonly EditorialWorkflowStage[] = [
  'RESEARCH',
  'SOURCE_COLLECTION',
  'DRAFT',
  'FACT_VERIFICATION',
  'EDITORIAL_REVIEW',
  'LEGAL_REVIEW',
  'APPROVED',
  'PUBLISHED',
  'MONITORING',
  'CORRECTED_UPDATED',
];

export const PUBLIC_VISIBLE_STAGES: ReadonlySet<EditorialWorkflowStage> = new Set([
  'PUBLISHED',
  'MONITORING',
  'CORRECTED_UPDATED',
]);

export const EDITORIAL_ROLE_PERMISSIONS: Record<
  EditorialRole,
  ReadonlySet<EditorialPermissionKey>
> = {
  Reporter: new Set(['createDraft', 'editDraft', 'attachSource']),
  Researcher: new Set(['createDraft', 'editDraft', 'attachSource']),
  'State Correspondent': new Set(['createDraft', 'editDraft', 'attachSource']),
  'International Correspondent': new Set(['createDraft', 'editDraft', 'attachSource']),
  'Data Journalist': new Set(['createDraft', 'editDraft', 'attachSource']),
  'Fact Checker': new Set(['editDraft', 'attachSource', 'verifyFact']),
  'Copy Editor': new Set(['editDraft', 'editorialReview']),
  'Section Editor': new Set([
    'createDraft',
    'editDraft',
    'attachSource',
    'verifyFact',
    'editorialReview',
    'approveArticle',
    'publishArticle',
    'logCorrection',
  ]),
  'Managing Editor': new Set([
    'createDraft',
    'editDraft',
    'attachSource',
    'verifyFact',
    'editorialReview',
    'legalReview',
    'approveArticle',
    'publishArticle',
    'logCorrection',
    'managePublishers',
  ]),
  Administrator: new Set([
    'createDraft',
    'editDraft',
    'attachSource',
    'verifyFact',
    'editorialReview',
    'legalReview',
    'approveArticle',
    'publishArticle',
    'logCorrection',
    'managePublishers',
  ]),
};

export const EDITORIAL_AUTHOR_ACCOUNTS: EditorialAuthorAccount[] = [
  {
    accountId: 'ED-ACCT-001',
    name: 'Ananya Deshmukh',
    role: 'Managing Editor',
    beat: 'Constitutional Institutions, ECI Governance & National Elections',
    location: 'New Delhi',
    bio: 'Managing Editor overseeing editorial independence, multi-source verification standards, and statutory document sign-off across EIOS.',
  },
  {
    accountId: 'ED-ACCT-002',
    name: 'Raghavendra Tiwari',
    role: 'State Correspondent',
    beat: 'Uttar Pradesh, Bihar & Purvanchal Constituency Field Desk',
    location: 'Lucknow / Varanasi',
    bio: 'Covers Special Summary Revisions, district administration records, and Lok Sabha/Assembly constituencies across Uttar Pradesh.',
  },
  {
    accountId: 'ED-ACCT-003',
    name: 'Meera Krishnan',
    role: 'Data Journalist',
    beat: 'Form 20 Booth Data, Turnout Dispersion & Parliamentary Statistics',
    location: 'Bengaluru / New Delhi',
    bio: 'Leads quantitative electoral verification, longitudinal constituency swings, and reproducible data journalism datasets.',
  },
  {
    accountId: 'ED-ACCT-004',
    name: 'Farhan Siddiqui',
    role: 'Fact Checker',
    beat: 'Statutory Verification, Affidavit Cross-Checks & Viral Claim Audits',
    location: 'Mumbai',
    bio: 'Verifies public statements, electoral roll claims, and legal filings against primary ECI, DEO, and Supreme Court documents.',
  },
  {
    accountId: 'ED-ACCT-005',
    name: 'Devika Sen',
    role: 'International Correspondent',
    beat: 'Comparative Democracy, Global EMBs & South Asia / Indo-Pacific Desk',
    location: 'London / New Delhi',
    bio: 'Reports on global election integrity standards, international parliamentary systems, and foreign policy affecting India.',
  },
  {
    accountId: 'ED-ACCT-006',
    name: 'K. Venkataraman',
    role: 'Section Editor',
    beat: 'South & West India Regional Press, State Assemblies & Legal Desk',
    location: 'Chennai',
    bio: 'Section Editor coordinating regional-language coverage across Tamil Nadu, Kerala, Andhra Pradesh, Telangana, Karnataka, and Maharashtra.',
  },
];

export const EDITORIAL_ARTICLE_TEMPLATES: {
  id: EditorialArticleTemplate;
  label: string;
  contentKind: EditorialArticleRecord['contentKind'];
  defaultDesk: EditorialDeskSection;
  starterBody: string;
}[] = [
  {
    id: 'BREAKING_NEWS',
    label: '01. Breaking News',
    contentKind: 'NEWS_REPORT',
    defaultDesk: 'INDIA_POLITICAL_NEWSROOM',
    starterBody:
      '## Key Verified Development\nSummarize the confirmed event, official date/time, and jurisdiction.\n\n## Primary Record & Attribution\nCite the official notification, press release, or on-record statement.\n\n## What Remains Unconfirmed\nExplicitly list open questions awaiting corroboration.',
  },
  {
    id: 'ELECTION_REPORT',
    label: '02. Election Report',
    contentKind: 'NEWS_REPORT',
    defaultDesk: 'ELECTION_WATCH',
    starterBody:
      '## Electoral Schedule & Scope\nConstituencies, phases, and ECI/SEC statutory schedule.\n\n## Ground & Institutional Context\nElectoral roll changes, key contests, and official directives.\n\n## Statutory Citations\nLink to ECI / State CEO notifications.',
  },
  {
    id: 'STATE_POLITICAL_REPORT',
    label: '03. State Political Report',
    contentKind: 'NEWS_REPORT',
    defaultDesk: 'INDIA_POLITICAL_NEWSROOM',
    starterBody:
      '## State-Level Development\nSummary of Assembly, Cabinet, or party alignment development.\n\n## District & Regional Impact\nAffected districts and legislative constituencies.\n\n## Responses & Primary Sources\nDocumented responses from affected parties.',
  },
  {
    id: 'INVESTIGATIVE_JOURNALISM',
    label: '04. Investigative Journalism',
    contentKind: 'INVESTIGATION',
    defaultDesk: 'EIOS_INVESTIGATIONS',
    starterBody:
      '## Core Findings\nConcise statement of document-verified findings.\n\n## Evidence & Methodology\nPrimary documents examined (Form 20/26, CAG audits, RTI replies, court orders).\n\n## Right of Reply & Responses\nAttributed responses received from all named institutions or officials.',
  },
  {
    id: 'FACT_CHECK',
    label: '05. Fact-Check',
    contentKind: 'FACT_CHECK',
    defaultDesk: 'FACT_CHECK_VERIFICATION',
    starterBody:
      '## Claim Under Examination\nExact wording, speaker or source, and date.\n\n## Primary Evidence Checked\nStatutory records, official statistics, or archival documents reviewed.\n\n## Evidence-Based Finding\nClear conclusion separating verified facts from missing context.',
  },
  {
    id: 'POLITICAL_ANALYSIS',
    label: '06. Political Analysis',
    contentKind: 'ANALYSIS',
    defaultDesk: 'EDITORIAL_PICKS',
    starterBody:
      '## Analytical Question\nClearly labeled as EIOS Analysis (distinct from news reporting).\n\n## Evidence Baseline\nHistorical voting patterns, legislative records, and institutional rules.\n\n## Counter-Arguments & Limitations\nWhat evidence would revise this interpretation.',
  },
  {
    id: 'HISTORICAL_EXPLAINER',
    label: '07. Historical Explainer',
    contentKind: 'EXPLAINER',
    defaultDesk: 'LATEST_EIOS_RESEARCH',
    starterBody:
      '## Historical Origin & Constitutional Context\nTrace the event or institution from primary historical archives.\n\n## Evolution Across Election Cycles\nKey turning points, amendments, or judgments.\n\n## Archival Bibliography\nPrimary sources and archival references.',
  },
  {
    id: 'INTERVIEW',
    label: '08. Interview',
    contentKind: 'NEWS_REPORT',
    defaultDesk: 'INDIA_POLITICAL_NEWSROOM',
    starterBody:
      '## Context & Interviewee Profile\nRole, constituency/institution, date, and format of interview.\n\n## Edited Transcript / On-Record Quotations\nVerbatim attributed responses with factual context notes where needed.',
  },
  {
    id: 'DATA_JOURNALISM',
    label: '09. Data Journalism',
    contentKind: 'INVESTIGATION',
    defaultDesk: 'LATEST_EIOS_RESEARCH',
    starterBody:
      '## Dataset & Denominator Definition\nSpecify exact unit of analysis (electors vs voters polled, constituency vs booth).\n\n## Key Empirical Findings\nReproducible statistics derived from statutory datasets.\n\n## Data Limitations & Source Links\nKnown gaps, OCR flags, and raw source references.',
  },
  {
    id: 'GLOBAL_POLITICAL_REPORT',
    label: '10. Global Political Report',
    contentKind: 'NEWS_REPORT',
    defaultDesk: 'GLOBAL_POLITICAL_DESK',
    starterBody:
      '## International Development\nCountry/region, institutional body, and verified timeline.\n\n## Multi-Perspective Coverage & Impact on India\nCompare global sources and explain relevance to Indian policy or comparative democracy.',
  },
  {
    id: 'CONSTITUENCY_REPORT',
    label: '11. Constituency Report',
    contentKind: 'EXPLAINER',
    defaultDesk: 'REGIONAL_SPOTLIGHT',
    starterBody:
      '## Constituency Profile & Assembly Segments\nOfficial ECI code, districts, reservation status, and historical trajectory.\n\n## Three-Election Comparison\nVerified turnout, margins, and roll revisions.\n\n## Local Governance & Citizen Issues\nDocumented district-level public works and institutional records.',
  },
  {
    id: 'ELECTION_RESULTS_ANALYSIS',
    label: '12. Election Results Analysis',
    contentKind: 'ANALYSIS',
    defaultDesk: 'ELECTION_WATCH',
    starterBody:
      '## Certified Statutory Outcome\nFinal ECI Form 21E / 20 counts, turnout, and margin.\n\n## Segment & Booth Dispersion\nAssembly-level leads and turnout shifts.\n\n## Methodological Note\nExplicitly avoids deterministic group-voting assumptions.',
  },
];

export const EIOS_EDITORIAL_ETHICS_CHARTER: {
  id: string;
  principle: string;
  standard: string;
}[] = [
  {
    id: 'ETH-01',
    principle: 'Political Neutrality',
    standard:
      'EIOS does not endorse political parties, alliances, or candidates; equal evidentiary standards apply across all political actors.',
  },
  {
    id: 'ETH-02',
    principle: 'Evidence-First Reporting',
    standard:
      'Every factual claim must trace to primary statutory documents, parliamentary/court records, or independently corroborated reporting.',
  },
  {
    id: 'ETH-03',
    principle: 'No Paid Political Propaganda',
    standard:
      'EIOS strictly prohibits sponsored political messaging, advertorials, or partisan PR disguised as journalism.',
  },
  {
    id: 'ETH-04',
    principle: 'Zero Fabricated Sources or Quotes',
    standard:
      'Every quotation, document citation, and URL must exist verbatim in a verifiable record; synthetic quotes are strictly forbidden.',
  },
  {
    id: 'ETH-05',
    principle: 'Zero Invented Statistics',
    standard:
      'Missing election figures, affidavits, or booth tables are labeled unavailable rather than interpolated or estimated.',
  },
  {
    id: 'ETH-06',
    principle: 'Separation of News, Analysis & Opinion',
    standard:
      'Original news reports, investigations, fact-checks, and analytical essays carry distinct masthead labels and evidentiary rules.',
  },
  {
    id: 'ETH-07',
    principle: 'Transparent Permanent Corrections',
    standard:
      'Post-publication corrections and material updates are logged visibly in the article correction history and never silently erased.',
  },
  {
    id: 'ETH-08',
    principle: 'Right of Reply',
    standard:
      'Subjects of investigative findings or material allegations are offered a documented opportunity to respond prior to publication.',
  },
  {
    id: 'ETH-09',
    principle: 'Proper Attribution & Copyright Respect',
    standard:
      'External journalism is cited via concise factual summaries, original links, and attributed quotations—never full-text scraping.',
  },
  {
    id: 'ETH-10',
    principle: 'Respect for Privacy & Vulnerable Sources',
    standard:
      'EIOS never publishes private voter-level profiling data and applies heightened protections for whistleblowers and vulnerable citizens.',
  },
  {
    id: 'ETH-11',
    principle: 'Conflict of Interest Disclosure',
    standard:
      'Editors, researchers, and cited institutions must disclose documented financial, institutional, or political conflicts of interest.',
  },
  {
    id: 'ETH-12',
    principle: 'Mandatory AI Assistance Disclosure & Human Sign-Off',
    standard:
      'Where AI assists in research summarization or draft structuring, it is disclosed explicitly and cannot publish without human verification.',
  },
  {
    id: 'ETH-13',
    principle: 'No Automated Publisher Honesty Scores',
    standard:
      'EIOS rejects simplistic automated honesty/bias scores for publishers, applying transparent article-level evidence audits instead.',
  },
];

export function hasEditorialPermission(
  role: EditorialRole,
  permission: EditorialPermissionKey
): boolean {
  return EDITORIAL_ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function isArticlePubliclyVisible(article: Pick<EditorialArticleRecord, 'workflowStage'>): boolean {
  return PUBLIC_VISIBLE_STAGES.has(article.workflowStage);
}

export interface StageTransitionValidationResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Enforces the mandatory 10-stage EIOS Editorial Workflow (Acceptance Tests #2, #11, #12).
 * - Unapproved drafts cannot jump to PUBLISHED.
 * - High-impact legal/election claims requiring legal review cannot publish without legal sign-off.
 * - AI-assisted drafts cannot auto-publish without explicit human editorial verification.
 * - Every published factual piece must carry at least one verified traceable source citation.
 */
export function validateEditorialStageTransition(params: {
  article: EditorialArticleRecord;
  targetStage: EditorialWorkflowStage;
  actorRole: EditorialRole;
  actorName: string;
}): StageTransitionValidationResult {
  const { article, targetStage, actorRole } = params;
  const currentIdx = EDITORIAL_WORKFLOW_STAGES.indexOf(article.workflowStage);
  const targetIdx = EDITORIAL_WORKFLOW_STAGES.indexOf(targetStage);

  if (targetIdx === -1) {
    return { allowed: false, reason: `Unknown workflow stage "${targetStage}".` };
  }

  if (targetStage === 'FACT_VERIFICATION' && !hasEditorialPermission(actorRole, 'editDraft')) {
    return {
      allowed: false,
      reason: `Role "${actorRole}" cannot submit drafts for fact verification.`,
    };
  }

  if (targetStage === 'EDITORIAL_REVIEW') {
    if (!hasEditorialPermission(actorRole, 'verifyFact')) {
      return {
        allowed: false,
        reason: `Role "${actorRole}" lacks fact-verification sign-off authority (Fact Checker, Section Editor, Managing Editor, or Admin required).`,
      };
    }
    const verifiedCount = article.sources.filter((s) => s.verified).length;
    if (verifiedCount < 1) {
      return {
        allowed: false,
        reason: 'At least one verified, traceable primary or corroborated source is required before Editorial Review.',
      };
    }
  }

  if (targetStage === 'LEGAL_REVIEW' && !hasEditorialPermission(actorRole, 'editorialReview')) {
    return {
      allowed: false,
      reason: `Role "${actorRole}" cannot advance articles past Editorial Review.`,
    };
  }

  if (targetStage === 'APPROVED') {
    if (!hasEditorialPermission(actorRole, 'approveArticle')) {
      return {
        allowed: false,
        reason: `Role "${actorRole}" cannot approve articles for publication (Section Editor, Managing Editor, or Administrator required).`,
      };
    }
    const verifiedCount = article.sources.filter((s) => s.verified).length;
    if (verifiedCount < 1) {
      return {
        allowed: false,
        reason: 'Approval blocked: every factual article requires at least one verified source citation.',
      };
    }
    if (!article.factVerifiedBy) {
      return {
        allowed: false,
        reason: 'Approval blocked: Fact Verification sign-off is required before approval.',
      };
    }
    if (
      !article.editorialReviewedBy &&
      actorRole !== 'Section Editor' &&
      actorRole !== 'Managing Editor' &&
      actorRole !== 'Administrator'
    ) {
      return {
        allowed: false,
        reason: 'Approval blocked: Editorial Review sign-off is required before approval.',
      };
    }
    if (article.requiresLegalReview && !article.legalReviewedBy) {
      return {
        allowed: false,
        reason: 'Approval blocked: High-impact legal/election review sign-off is mandatory for this article.',
      };
    }
    if (article.aiAssisted && !article.aiHumanReviewedBy) {
      return {
        allowed: false,
        reason: 'Approval blocked: AI-assisted drafts require documented human editorial review before approval.',
      };
    }
  }

  if (targetStage === 'PUBLISHED') {
    if (!hasEditorialPermission(actorRole, 'publishArticle')) {
      return {
        allowed: false,
        reason: `Role "${actorRole}" does not have publication permission.`,
      };
    }
    if (article.workflowStage !== 'APPROVED') {
      return {
        allowed: false,
        reason: `Publication blocked: article is currently in "${article.workflowStage}" and must complete APPROVED stage first. Drafts cannot bypass required approval.`,
      };
    }
    if (article.aiAssisted && !article.aiHumanReviewedBy) {
      return {
        allowed: false,
        reason: 'Publication blocked: AI-generated or AI-assisted drafts cannot automatically publish without explicit human verification.',
      };
    }
    const verifiedSources = article.sources.filter((s) => s.verified && Boolean(sanitizeExternalHttpUrl(s.url)));
    if (verifiedSources.length < 1) {
      return {
        allowed: false,
        reason: 'Publication blocked: at least one verified traceable citation URL is mandatory.',
      };
    }
  }

  if (targetStage === 'CORRECTED_UPDATED' && !hasEditorialPermission(actorRole, 'logCorrection')) {
    return {
      allowed: false,
      reason: `Role "${actorRole}" cannot publish formal corrections.`,
    };
  }

  if (targetStage === 'MONITORING' && !isArticlePubliclyVisible(article)) {
    return {
      allowed: false,
      reason: 'Only published articles can enter post-publication monitoring.',
    };
  }

  // Prevent skipping multiple early stages straight past draft/review (except optional legal review when not required)
  const skippingOptionalLegal =
    article.workflowStage === 'EDITORIAL_REVIEW' &&
    targetStage === 'APPROVED' &&
    !article.requiresLegalReview;
  if (
    targetIdx > currentIdx + 1 &&
    targetStage !== 'CORRECTED_UPDATED' &&
    !skippingOptionalLegal
  ) {
    return {
      allowed: false,
      reason: `Workflow cannot jump directly from "${article.workflowStage}" to "${targetStage}". Follow the mandatory editorial pipeline.`,
    };
  }

  return { allowed: true };
}

/**
 * Pure helper applying a validated editorial workflow transition cleanly.
 */
export function applyEditorialStageTransition(params: {
  article: EditorialArticleRecord;
  targetStage: EditorialWorkflowStage;
  actorRole: EditorialRole;
  actorName: string;
  nowIso: string;
}): { ok: true; article: EditorialArticleRecord } | { ok: false; error: string } {
  const validation = validateEditorialStageTransition(params);
  if (!validation.allowed) {
    return { ok: false, error: validation.reason || 'Workflow transition denied.' };
  }

  const { article, targetStage, actorRole, actorName, nowIso } = params;
  const next: EditorialArticleRecord = {
    ...article,
    workflowStage: targetStage,
    updatedAt: nowIso,
    factVerifiedBy:
      targetStage === 'EDITORIAL_REVIEW' ? actorName : article.factVerifiedBy,
    editorialReviewedBy:
      targetStage === 'LEGAL_REVIEW' || (targetStage === 'APPROVED' && !article.editorialReviewedBy)
        ? actorName
        : article.editorialReviewedBy,
    legalReviewedBy:
      targetStage === 'APPROVED' && article.requiresLegalReview
        ? article.legalReviewedBy || actorName
        : article.legalReviewedBy,
    approvedBy: targetStage === 'APPROVED' ? actorName : article.approvedBy,
    publishedAt: targetStage === 'PUBLISHED' ? article.publishedAt || nowIso : article.publishedAt,
    versions: [
      ...article.versions,
      {
        version: article.versions.length + 1,
        timestamp: nowIso,
        editorName: actorName,
        editorRole: actorRole,
        summary: `Transitioned workflow stage from ${article.workflowStage} to ${targetStage}.`,
        headlineSnapshot: article.headline,
      },
    ],
  };

  return { ok: true, article: next };
}

/**
 * Appends a permanent, visible correction/update entry to a published article's history.
 */
export function appendArticleCorrection(params: {
  article: EditorialArticleRecord;
  editorName: string;
  editorRole: EditorialRole;
  correctionType: EditorialCorrectionEntry['correctionType'];
  previousText: string;
  correctedText: string;
  evidenceNote: string;
  nowIso: string;
}): { ok: true; article: EditorialArticleRecord } | { ok: false; error: string } {
  if (!hasEditorialPermission(params.editorRole, 'logCorrection')) {
    return {
      ok: false,
      error: `Role "${params.editorRole}" is not authorized to log formal corrections.`,
    };
  }
  if (!params.previousText.trim() || !params.correctedText.trim() || !params.evidenceNote.trim()) {
    return {
      ok: false,
      error: 'Previous text, corrected text, and traceable evidence note are required.',
    };
  }

  const entry: EditorialCorrectionEntry = {
    id: `CORR-${params.article.corrections.length + 1}-${Date.now().toString().slice(-4)}`,
    timestamp: params.nowIso,
    editorName: params.editorName,
    editorRole: params.editorRole,
    correctionType: params.correctionType,
    previousText: params.previousText.trim(),
    correctedText: params.correctedText.trim(),
    evidenceNote: params.evidenceNote.trim(),
  };

  return {
    ok: true,
    article: {
      ...params.article,
      workflowStage: isArticlePubliclyVisible(params.article)
        ? 'CORRECTED_UPDATED'
        : params.article.workflowStage,
      updatedAt: params.nowIso,
      corrections: [entry, ...params.article.corrections],
      versions: [
        ...params.article.versions,
        {
          version: params.article.versions.length + 1,
          timestamp: params.nowIso,
          editorName: params.editorName,
          editorRole: params.editorRole,
          summary: `Logged ${params.correctionType}: ${params.evidenceNote.trim().slice(0, 90)}`,
          headlineSnapshot: params.article.headline,
        },
      ],
    },
  };
}

function tokenizeSignificantWords(text: string): Set<string> {
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'from',
    'that',
    'this',
    'over',
    'into',
    'after',
    'says',
    'india',
    'news',
    'report',
  ]);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));
  return new Set(tokens);
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union > 0 ? intersection / union : 0;
}

/**
 * Acceptance Test #5:
 * Recognises duplicate wire syndication stories (shared wire agency credit like PTI/ANI/Reuters/AP
 * OR high lexical overlap across headline + main claims) so multiple outlets carrying the same wire
 * dispatch are NEVER miscounted as independent corroboration.
 */
export function detectWireSyndicationDuplicates(
  reports: readonly StoryComparisonReportRow[]
): WireDuplicateAnalysisResult {
  const sorted = [...reports].sort(
    (a, b) => Date.parse(a.publicationTime) - Date.parse(b.publicationTime)
  );
  const reportFlags: WireDuplicateAnalysisResult['reportFlags'] = {};
  const seenWireByAgency = new Map<string, StoryComparisonReportRow>();
  const acceptedOriginals: { row: StoryComparisonReportRow; tokens: Set<string> }[] = [];

  let independentReportCount = 0;
  let syndicatedDuplicateCount = 0;

  for (const row of sorted) {
    const normalizedWire = (row.wireAgencyCredit || '').trim().toUpperCase();
    const rowTokens = tokenizeSignificantWords(`${row.originalHeadline} ${row.mainClaims}`);

    // Rule 1: Explicit same wire agency credit (e.g., two outlets publishing the same PTI/Reuters feed)
    if (normalizedWire && seenWireByAgency.has(normalizedWire)) {
      const origin = seenWireByAgency.get(normalizedWire)!;
      syndicatedDuplicateCount += 1;
      reportFlags[row.id] = {
        isSyndicatedWireDuplicate: true,
        duplicateOfReportId: origin.id,
        reason: `Syndicated ${normalizedWire} wire copy matching ${origin.publisherName} — excluded from independent corroboration count.`,
      };
      continue;
    }

    // Rule 2: High textual overlap (>= 0.62 Jaccard similarity) with an earlier published report
    let matchedOriginal: StoryComparisonReportRow | null = null;
    for (const prev of acceptedOriginals) {
      const sim = jaccardSimilarity(rowTokens, prev.tokens);
      if (sim >= 0.62) {
        matchedOriginal = prev.row;
        break;
      }
    }

    if (matchedOriginal) {
      syndicatedDuplicateCount += 1;
      reportFlags[row.id] = {
        isSyndicatedWireDuplicate: true,
        duplicateOfReportId: matchedOriginal.id,
        reason: `Near-identical wire/syndicated wording matching ${matchedOriginal.publisherName} — excluded from independent corroboration.`,
      };
      continue;
    }

    if (normalizedWire) {
      seenWireByAgency.set(normalizedWire, row);
    }
    acceptedOriginals.push({ row, tokens: rowTokens });
    independentReportCount += 1;
    reportFlags[row.id] = {
      isSyndicatedWireDuplicate: false,
      duplicateOfReportId: null,
      reason:
        row.publisherScope === 'OFFICIAL_PRIMARY'
          ? 'Primary official/statutory source record.'
          : 'Independent reporting source counted toward corroboration.',
    };
  }

  return {
    independentReportCount,
    syndicatedDuplicateCount,
    reportFlags,
  };
}

/**
 * Generates an evidence-backed Story Intelligence research brief draft (Section 8).
 * ALWAYS creates a DRAFT with aiAssisted=true and aiHumanReviewedBy=null so it can NEVER auto-publish.
 */
export function generateEditorialStoryBrief(params: {
  promptType:
    | 'CONSTITUENCY_3_ELECTION_CHANGE'
    | 'STATE_OFFICIAL_ANNOUNCEMENTS'
    | 'INDIA_WEEKLY_ELECTION_DEVELOPMENTS'
    | 'PUBLISHER_COVERAGE_COMPARISON'
    | 'UNVERIFIED_CLAIMS_AUDIT'
    | 'OFFICIAL_DATA_ESTABLISHES'
    | 'MISSING_HISTORICAL_CONTEXT';
  focusTopic: string;
  stateCodes?: string[];
  stateNames?: string[];
  constituencyCodes?: string[];
  authorAccount: EditorialAuthorAccount;
  nowIso: string;
}): EditorialArticleRecord {
  const topic = params.focusTopic.trim() || 'Uttar Pradesh & National Electoral Developments';
  const id = `ED-BRIEF-${Date.now().toString().slice(-6)}`;
  const slug = `brief-${topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)}-${Date.now().toString().slice(-4)}`;

  const promptTitleMap: Record<typeof params.promptType, string> = {
    CONSTITUENCY_3_ELECTION_CHANGE: `Three-Election Structural Shift Brief: ${topic}`,
    STATE_OFFICIAL_ANNOUNCEMENTS: `Statutory & Official Announcements Digest: ${topic}`,
    INDIA_WEEKLY_ELECTION_DEVELOPMENTS: `Weekly India Election Intelligence Briefing: ${topic}`,
    PUBLISHER_COVERAGE_COMPARISON: `Cross-Media Coverage Audit: ${topic}`,
    UNVERIFIED_CLAIMS_AUDIT: `Open Claims & Verification Backlog: ${topic}`,
    OFFICIAL_DATA_ESTABLISHES: `What Statutory Election Data Establishes: ${topic}`,
    MISSING_HISTORICAL_CONTEXT: `Missing Historical Context Explainer: ${topic}`,
  };

  return {
    id,
    slug,
    originType: 'EIOS_ORIGINAL',
    contentKind: 'BRIEFING',
    template:
      params.promptType === 'CONSTITUENCY_3_ELECTION_CHANGE'
        ? 'CONSTITUENCY_REPORT'
        : params.promptType === 'MISSING_HISTORICAL_CONTEXT'
        ? 'HISTORICAL_EXPLAINER'
        : 'DATA_JOURNALISM',
    deskSection: 'LATEST_EIOS_RESEARCH',
    isEditorialPick: false,
    headline: promptTitleMap[params.promptType],
    subtitle:
      'Structured EIOS Research Brief generated from verified registry records — pending mandatory human editorial review & fact verification.',
    bodyMarkdown: [
      `## Research Question (${params.promptType.replace(/_/g, ' ')})`,
      `Focus Scope: **${topic}**.`,
      '',
      '## Verified Evidence Baseline in EIOS',
      '- Cross-check statutory ECI Form 20/21E returns, Delimitation Order 2008 schedules, and Special Summary Revision (SSR) roll registers.',
      '- Distinguish strictly between certified official counts, independent multi-source press reporting, and unverified social discourse.',
      '',
      '## Claims Requiring Human Verification Before Publication',
      '- Confirm latest District Election Officer (DEO) or Press Information Bureau (PIB) notification dates.',
      '- Obtain right-of-reply statements from relevant officials or political representatives where material.',
    ].join('\n'),
    sources: [
      {
        id: `SRC-${id}-1`,
        title: 'Election Commission of India — Statutory Results & Press Releases Portal',
        publisher: 'Election Commission of India',
        url: 'https://www.eci.gov.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: params.nowIso.slice(0, 10),
        verified: false,
        verifiedBy: null,
        verifiedAt: null,
        notes: 'Attached as starting statutory reference; human fact-checker verification required.',
      },
    ],
    relatedStoryIds: [],
    stateCodes: params.stateCodes || ['S24'],
    stateNames: params.stateNames || ['Uttar Pradesh'],
    districts: [],
    constituencyCodes: params.constituencyCodes || [],
    politicianIds: [],
    partyCodes: [],
    electionCycleIds: ['CYC-UP-2027'],
    seoTitle: promptTitleMap[params.promptType],
    seoDescription: `EIOS research brief on ${topic} awaiting human editorial review.`,
    authorAccountId: params.authorAccount.accountId,
    authorName: params.authorAccount.name,
    authorRole: params.authorAccount.role,
    workflowStage: 'DRAFT',
    requiresLegalReview: false,
    factVerifiedBy: null,
    editorialReviewedBy: null,
    legalReviewedBy: null,
    approvedBy: null,
    aiAssisted: true,
    aiDisclosureNote:
      'Draft structure generated via EIOS Story Intelligence assistant; requires full human fact-checking, primary source verification, and editor approval before publication.',
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: params.nowIso,
    updatedAt: params.nowIso,
    publishedAt: null,
    versions: [
      {
        version: 1,
        timestamp: params.nowIso,
        editorName: params.authorAccount.name,
        editorRole: params.authorAccount.role,
        summary: 'Generated AI-assisted research brief in DRAFT stage (auto-publish blocked).',
        headlineSnapshot: promptTitleMap[params.promptType],
      },
    ],
    corrections: [],
  };
}

/**
 * Permanent Media Source Register (Section 10):
 * 18 documented Indian National, Regional-Language, Digital/Independent, Official & Global Publishers.
 * Strictly NO automated universal honesty/bias score.
 */
export const INITIAL_MEDIA_SOURCE_REGISTER: MediaPublisherRecord[] = [
  {
    id: 'PUB-IN-HINDU',
    publisherName: 'The Hindu',
    country: 'India',
    stateOrRegion: 'National (HQ: Chennai, Tamil Nadu)',
    language: 'English',
    website: 'https://www.thehindu.com',
    category: 'NATIONAL_NEWSPAPER',
    ownershipInfo: 'THG Publishing Private Limited (Kasturi & Sons Ltd. group)',
    editorialStandards: 'Public Readers Editor ombudsman column; formal separation of news and opinion pages.',
    correctionsPolicy: 'Published Corrections & Clarifications column overseen by an independent Readers Editor.',
    rssOrApiAvailability: 'Official public RSS feeds by section; no free bulk full-text API.',
    contentAccessTerms: 'Metered paywall; EIOS links original headlines and concise factual summaries only.',
    sourceVerificationHistory: 'Regularly cross-referenced for Parliament, Supreme Court, and ECI notifications.',
    topicsCovered: ['National Politics', 'Supreme Court', 'Parliament', 'South India', 'Foreign Policy'],
    lastSuccessfulIngestion: '2026-11-24T09:15:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-IE',
    publisherName: 'The Indian Express',
    country: 'India',
    stateOrRegion: 'National (HQ: Noida / Mumbai)',
    language: 'English',
    website: 'https://indianexpress.com',
    category: 'NATIONAL_NEWSPAPER',
    ownershipInfo: 'The Indian Express (P) Ltd. (Viveck Goenka family group)',
    editorialStandards: 'Documented investigative desk and Explained section with named beat reporters.',
    correctionsPolicy: 'Appends dated editor notes and clarifications to updated web reports.',
    rssOrApiAvailability: 'Public RSS feeds available; commercial syndication license for full text.',
    contentAccessTerms: 'Metered premium content; EIOS indexes metadata, links, and attributed quotes only.',
    sourceVerificationHistory: 'Frequently cites RTI replies, ECI documents, and legislative bills.',
    topicsCovered: ['Investigations', 'Explainers', 'National Politics', 'Governance', 'Elections'],
    lastSuccessfulIngestion: '2026-11-24T09:10:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-JAGRAN',
    publisherName: 'Dainik Jagran',
    country: 'India',
    stateOrRegion: 'Uttar Pradesh, Bihar, Uttarakhand, Jharkhand, Haryana, Delhi NCR',
    language: 'Hindi',
    website: 'https://www.jagran.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Jagran Prakashan Limited (NSE/BSE listed media company)',
    editorialStandards: 'District-level correspondent network across Hindi-belt tehsils and Lok Sabha seats.',
    correctionsPolicy: 'Corrections published in print/digital editions; Vishvas News unit handles fact-checks.',
    rssOrApiAvailability: 'Regional RSS feeds available; no public REST API.',
    contentAccessTerms: 'Public web access with copyright notice; EIOS cites summaries and original URLs.',
    sourceVerificationHistory: 'Valuable for district-level Purvanchal, Awadh, and Western UP administrative updates; cross-checked against DEO records.',
    topicsCovered: ['Uttar Pradesh', 'Bihar', 'District Governance', 'Assembly Politics', 'Local Issues'],
    lastSuccessfulIngestion: '2026-11-24T08:45:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-AMARUJALA',
    publisherName: 'Amar Ujala',
    country: 'India',
    stateOrRegion: 'Uttar Pradesh, Uttarakhand, Himachal Pradesh, J&K, Punjab, Haryana',
    language: 'Hindi',
    website: 'https://www.amarujala.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Amar Ujala Limited (privately held Indian newspaper publisher)',
    editorialStandards: 'Deep block- and constituency-level bureau network in Jaunpur, Varanasi, Bijnor, and Meerut.',
    correctionsPolicy: 'Digital updates carry revision timestamps; editorial desk handles reader corrections.',
    rssOrApiAvailability: 'Sectional RSS available; no open public API.',
    contentAccessTerms: 'Copyrighted articles; EIOS links original source and cites key factual claims only.',
    sourceVerificationHistory: 'Cross-referenced for Uttar Pradesh Special Summary Revision (SSR) and booth-level notices.',
    topicsCovered: ['Uttar Pradesh', 'Purvanchal', 'Rohilkhand', 'Local Elections', 'Agriculture'],
    lastSuccessfulIngestion: '2026-11-24T08:30:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-LOKMAT',
    publisherName: 'Lokmat',
    country: 'India',
    stateOrRegion: 'Maharashtra & Goa',
    language: 'Marathi',
    website: 'https://www.lokmat.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Lokmat Media Private Limited (Darda family; political affiliations documented publicly)',
    editorialStandards: 'Extensive Maharashtra district and municipal (BMC/Pune/Nagpur) reporting; political ownership conflict disclosed in article audits.',
    correctionsPolicy: 'Editorial clarifications published in regional editions.',
    rssOrApiAvailability: 'Public RSS feeds; no open API.',
    contentAccessTerms: 'Copyright protected; link + concise factual attribution only.',
    sourceVerificationHistory: 'Used for Maharashtra Assembly & municipal ward reporting alongside SEC Maharashtra statutory orders.',
    topicsCovered: ['Maharashtra Politics', 'BMC Municipal Elections', 'Vidarbha', 'Marathwada', 'Goa'],
    lastSuccessfulIngestion: '2026-11-24T07:50:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-MANORAMA',
    publisherName: 'Malayala Manorama',
    country: 'India',
    stateOrRegion: 'Kerala',
    language: 'Malayalam',
    website: 'https://www.manoramaonline.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Malayala Manorama Co. Ltd. (Kandathil family group)',
    editorialStandards: 'Long-standing Kerala legislative, panchayat, and constituency-level election reporting.',
    correctionsPolicy: 'Published clarifications and updated timestamps on Manorama Online.',
    rssOrApiAvailability: 'Public RSS feeds; no open public API.',
    contentAccessTerms: 'Copyright protected; link and short attributed summary only.',
    sourceVerificationHistory: 'Key regional source for Kerala 140-seat Assembly and local body elections.',
    topicsCovered: ['Kerala Politics', 'State Assembly', 'Local Bodies', 'Public Finance', 'South India'],
    lastSuccessfulIngestion: '2026-11-24T07:20:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-DINAMALAR',
    publisherName: 'Dinamalar',
    country: 'India',
    stateOrRegion: 'Tamil Nadu & Puducherry',
    language: 'Tamil',
    website: 'https://www.dinamalar.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Dinamalar Publications (T.V. Ramasubbaiyer family partnership)',
    editorialStandards: 'Regional Tamil Nadu district and Assembly constituency coverage.',
    correctionsPolicy: 'Editorial desk processes factual clarifications in subsequent editions.',
    rssOrApiAvailability: 'Limited RSS feeds; no open API.',
    contentAccessTerms: 'Copyrighted content; metadata citation and original URL only.',
    sourceVerificationHistory: 'Monitored alongside The Hindu Tamil & CEO Tamil Nadu for balanced multi-perspective state coverage.',
    topicsCovered: ['Tamil Nadu', 'Puducherry', 'Dravidian Politics', 'Assembly Constituencies'],
    lastSuccessfulIngestion: '2026-11-23T18:40:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-ABP',
    publisherName: 'Anandabazar Patrika',
    country: 'India',
    stateOrRegion: 'West Bengal, Tripura & Assam',
    language: 'Bengali',
    website: 'https://www.anandabazar.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'ABP Pvt. Ltd. (Sarkar family group)',
    editorialStandards: 'Broad district bureau coverage across West Bengal 294 Assembly constituencies.',
    correctionsPolicy: 'Online updates carry timestamps and editorial clarifications.',
    rssOrApiAvailability: 'Public RSS feeds; no open API.',
    contentAccessTerms: 'Copyrighted; EIOS displays original link and neutral summary only.',
    sourceVerificationHistory: 'Cross-referenced against CEO West Bengal and SEC West Bengal notifications.',
    topicsCovered: ['West Bengal', 'Kolkata', 'Panchayat Polls', 'Eastern India'],
    lastSuccessfulIngestion: '2026-11-23T17:30:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-EENADU',
    publisherName: 'Eenadu',
    country: 'India',
    stateOrRegion: 'Andhra Pradesh & Telangana',
    language: 'Telugu',
    website: 'https://www.eenadu.net',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Ushodaya Enterprises Pvt. Ltd. (Ramoji Group)',
    editorialStandards: 'Mandal- and constituency-level Telugu reporting across AP and Telangana.',
    correctionsPolicy: 'Regional edition clarifications and updated digital dispatches.',
    rssOrApiAvailability: 'No public REST API; selective RSS indexing.',
    contentAccessTerms: 'Copyright protected; link and factual summary only.',
    sourceVerificationHistory: 'Cross-checked against CEO AP/Telangana orders and independent Telugu sources.',
    topicsCovered: ['Andhra Pradesh', 'Telangana', 'State Legislature', 'Irrigation & Governance'],
    lastSuccessfulIngestion: '2026-11-23T16:00:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-PRAJAVANI',
    publisherName: 'Prajavani',
    country: 'India',
    stateOrRegion: 'Karnataka',
    language: 'Kannada',
    website: 'https://www.prajavani.net',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'The Printers (Mysore) Private Limited (also publishes Deccan Herald)',
    editorialStandards: 'Long-standing Kannada journalism across Karnataka districts and urban local bodies.',
    correctionsPolicy: 'Formal corrections and clarifications handled by editorial desk.',
    rssOrApiAvailability: 'Public RSS feeds; no open public API.',
    contentAccessTerms: 'Copyrighted; EIOS links original article with concise attribution.',
    sourceVerificationHistory: 'Corroborated with CEO Karnataka and state legislature records.',
    topicsCovered: ['Karnataka', 'Bengaluru Civic Polls', 'Assembly Politics', 'Cauvery & Governance'],
    lastSuccessfulIngestion: '2026-11-23T15:10:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-GUJSAM',
    publisherName: 'Gujarat Samachar',
    country: 'India',
    stateOrRegion: 'Gujarat',
    language: 'Gujarati',
    website: 'https://www.gujaratsamachar.com',
    category: 'REGIONAL_NEWSPAPER',
    ownershipInfo: 'Lok Prakashan Limited (Shah family group)',
    editorialStandards: 'Statewide Gujarati print and digital reporting covering talukas and municipal corporations.',
    correctionsPolicy: 'Corrections carried in subsequent editions.',
    rssOrApiAvailability: 'Limited RSS; no open public API.',
    contentAccessTerms: 'Copyrighted; link and summary only.',
    sourceVerificationHistory: 'Verified alongside CEO Gujarat statutory documents.',
    topicsCovered: ['Gujarat', 'Municipal Corporations', 'Assembly Politics', 'Trade & Policy'],
    lastSuccessfulIngestion: '2026-11-23T14:20:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-SCROLL',
    publisherName: 'Scroll.in',
    country: 'India',
    stateOrRegion: 'National (Digital Independent)',
    language: 'English',
    website: 'https://scroll.in',
    category: 'INDEPENDENT_JOURNALISM',
    ownershipInfo: 'Scroll Media Incorporation (reader-supported independent digital newsroom)',
    editorialStandards: 'Long-form ground reportage, policy explainers, and explicit separation of reportage and opinion.',
    correctionsPolicy: 'Visible dated correction notes appended at the bottom or top of corrected articles.',
    rssOrApiAvailability: 'Public RSS feed; no open bulk API.',
    contentAccessTerms: 'Copyrighted digital journalism; short attributed excerpts and original links only.',
    sourceVerificationHistory: 'Regularly links primary RTI documents, court orders, and field interviews.',
    topicsCovered: ['Ground Reportage', 'Electoral Policy', 'Courts', 'Rural Governance', 'Culture'],
    lastSuccessfulIngestion: '2026-11-24T08:05:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-ECI',
    publisherName: 'Election Commission of India (ECI) & State CEOs',
    country: 'India',
    stateOrRegion: 'All 28 States & 8 Union Territories',
    language: 'English / Hindi / Regional',
    website: 'https://www.eci.gov.in',
    category: 'OFFICIAL_ELECTION_AUTHORITY',
    ownershipInfo: 'Constitutional Body under Article 324 of the Constitution of India',
    editorialStandards: 'Statutory primary authority for election schedules, Form 20/21E returns, and electoral rolls.',
    correctionsPolicy: 'Issues formal corrigenda, revised press notes, and statutory Gazette notifications.',
    rssOrApiAvailability: 'Public web portals & PDF/Excel downloads; no official public REST API.',
    contentAccessTerms: 'Public official records; cited with exact notification number and checksum.',
    sourceVerificationHistory: 'Tier-1 statutory baseline for all EIOS electoral verification.',
    topicsCovered: ['Election Schedules', 'Form 20/21E', 'Form 26 Affidavits', 'Delimitation', 'Model Code of Conduct'],
    lastSuccessfulIngestion: '2026-11-24T09:30:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-PIB-SANSAD',
    publisherName: 'Press Information Bureau (PIB) & Digital Sansad',
    country: 'India',
    stateOrRegion: 'National & State Regional Units',
    language: 'English / Hindi / 13+ Indian Languages',
    website: 'https://pib.gov.in',
    category: 'GOVERNMENT_ANNOUNCEMENT',
    ownershipInfo: 'Government of India / Parliament of India (Official Public Information Agencies)',
    editorialStandards: 'Official verbatim Cabinet releases, ministry announcements, and Parliamentary proceedings (clearly labeled as official government/parliamentary statements, not independent journalism).',
    correctionsPolicy: 'Publishes formal revised press releases and Parliamentary corrigenda.',
    rssOrApiAvailability: 'Public PIB RSS feeds active; Digital Sansad portal records indexed.',
    contentAccessTerms: 'Public official government/parliamentary announcements with attribution.',
    sourceVerificationHistory: 'Primary record for Bills, Acts, Cabinet decisions, and official dates.',
    topicsCovered: ['Cabinet Decisions', 'Bills & Acts', 'Parliamentary Debates', 'Public Schemes'],
    lastSuccessfulIngestion: '2026-11-24T09:20:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-IN-PTI',
    publisherName: 'Press Trust of India (PTI)',
    country: 'India',
    stateOrRegion: 'National Wire Service',
    language: 'English / Hindi (Bhasha)',
    website: 'https://www.ptinews.com',
    category: 'INTERNATIONAL_AGENCY',
    ownershipInfo: 'Non-profit cooperative of Indian newspaper publishers (founded 1947)',
    editorialStandards: 'Primary Indian wire agency; EIOS tracks PTI wire credits explicitly to prevent counting syndicated copies as multiple independent sources.',
    correctionsPolicy: 'Issues formal wire kills, advisories, and updated takes to subscriber newsrooms.',
    rssOrApiAvailability: 'Commercial subscriber wire feed; public web headlines.',
    contentAccessTerms: 'Syndicated wire copyright strictly respected; EIOS tracks wire credit & links only.',
    sourceVerificationHistory: 'Used for wire-syndication deduplication across Indian outlets.',
    topicsCovered: ['Wire Dispatches', 'Parliament', 'Supreme Court', 'National & State Politics'],
    lastSuccessfulIngestion: '2026-11-24T09:00:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-GL-REUTERS',
    publisherName: 'Reuters',
    country: 'United Kingdom / Global',
    stateOrRegion: 'Global Wire (South Asia Bureau: New Delhi / Mumbai)',
    language: 'English',
    website: 'https://www.reuters.com',
    category: 'INTERNATIONAL_AGENCY',
    ownershipInfo: 'Thomson Reuters Corporation (publicly traded; governed by Reuters Trust Principles)',
    editorialStandards: 'Published Handbook of Journalism and Reuters Trust Principles requiring two-source confirmation for sensitive claims.',
    correctionsPolicy: 'Explicitly marks corrected dispatches with correction advisories.',
    rssOrApiAvailability: 'Commercial API / NewsAPI.org headline indexing.',
    contentAccessTerms: 'Commercial wire copyright; EIOS indexes headlines, original links, and factual summaries only.',
    sourceVerificationHistory: 'Tracked for international election coverage, global markets, and wire-duplicate detection.',
    topicsCovered: ['Global Elections', 'South Asia', 'Diplomacy', 'Economic Policy'],
    lastSuccessfulIngestion: '2026-11-24T09:05:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-GL-BBC',
    publisherName: 'BBC News',
    country: 'United Kingdom',
    stateOrRegion: 'Global Public Broadcaster (BBC India / BBC Hindi / Regional Services)',
    language: 'English / Hindi / Marathi / Tamil / Gujarati / Telugu / Punjabi',
    website: 'https://www.bbc.com/news',
    category: 'PUBLIC_BROADCASTER',
    ownershipInfo: 'British Broadcasting Corporation (UK statutory public service broadcaster)',
    editorialStandards: 'Published BBC Editorial Guidelines, BBC Verify fact-checking unit, and Ofcom regulatory compliance.',
    correctionsPolicy: 'Dedicated Corrections & Clarifications register published online.',
    rssOrApiAvailability: 'Public RSS feeds across world & Asia desks; NewsAPI.org index.',
    contentAccessTerms: 'Public links and brief attributed summaries only.',
    sourceVerificationHistory: 'Cross-referenced for international elections and BBC Verify visual/geospatial checks.',
    topicsCovered: ['Global Politics', 'UK/EU/US Elections', 'India & South Asia', 'Verification'],
    lastSuccessfulIngestion: '2026-11-24T08:55:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
  {
    id: 'PUB-GL-ALJAZEERA',
    publisherName: 'Al Jazeera English',
    country: 'Qatar / Global',
    stateOrRegion: 'Global & Global South Desk',
    language: 'English',
    website: 'https://www.aljazeera.com',
    category: 'TV_NEWS_WEBSITE',
    ownershipInfo: 'Al Jazeera Media Network (state-funded Qatari public media network; ownership disclosed explicitly)',
    editorialStandards: 'Global South, Middle East, Africa, and South Asia reporting providing distinct regional perspectives alongside Western wires.',
    correctionsPolicy: 'Published web corrections and updated timestamps.',
    rssOrApiAvailability: 'Public RSS feeds; NewsAPI.org index.',
    contentAccessTerms: 'Original link and attributed summary only.',
    sourceVerificationHistory: 'Included for multi-perspective international comparison across non-Western global newsrooms.',
    topicsCovered: ['Global South Elections', 'Middle East', 'South Asia', 'International Institutions'],
    lastSuccessfulIngestion: '2026-11-24T08:40:00Z',
    operationalStatus: 'ACTIVE_MONITORED',
    noAutomatedHonestyScorePolicy: true,
  },
];

/**
 * Multi-Source Story Comparisons (Sections 3 & 4):
 * Includes explicit wire syndication duplicate test cases so EIOS demonstrates that
 * multiple outlets repeating the same PTI/Reuters wire dispatch are NOT independent corroboration.
 */
export const INITIAL_MULTI_SOURCE_COMPARISONS: MultiSourceStoryComparison[] = [
  {
    id: 'CMP-STORY-DELIM-2026',
    storyTitle: 'Post-2026 Delimitation & 106th Constitutional Amendment Implementation Roadmap',
    storyCategory: 'Constitution, Parliament & Electoral Law',
    geographyScope: 'All India (Inter-State Parliamentary Seat Allocation)',
    stateCodes: ['S24', 'S22', 'S11', 'S13'],
    constituencyCodes: ['S24-PC77', 'S24-PC74'],
    firstReportedAt: '2026-11-16T06:15:00Z',
    lastUpdatedAt: '2026-11-24T08:30:00Z',
    primaryDocumentSummary:
      'Constitution (106th Amendment) Act, 2023 & Article 82/170 freeze until the first Census taken after 2026; Supreme Court Constitution Bench procedural listing.',
    primaryDocumentUrl: 'https://www.indiacode.nic.in/',
    eiosSynthesisAssessment:
      'Primary constitutional text confirms that Women\'s Reservation (33%) under the 106th Amendment takes effect only after a fresh Census and subsequent Delimitation exercise. Independent reporting from The Hindu and Dainik Jagran corroborates the Supreme Court procedural schedule, while two outlets repeating the same PTI wire dispatch are deduplicated as a single wire source. No official Census notification date has been gazetted yet.',
    publicationTimeline: [
      {
        timestamp: '2026-11-16T06:15:00Z',
        event: 'Supreme Court cause list reflects procedural scheduling on delimitation & census petitions.',
        actor: 'Supreme Court Registry (Primary Record)',
      },
      {
        timestamp: '2026-11-16T07:40:00Z',
        event: 'PTI issues national wire dispatch summarizing petition arguments.',
        actor: 'Press Trust of India (Wire)',
      },
      {
        timestamp: '2026-11-16T09:10:00Z',
        event: 'The Hindu publishes independent legal-correspondent report citing petition text and Article 81/82 provisions.',
        actor: 'The Hindu',
      },
      {
        timestamp: '2026-11-17T05:30:00Z',
        event: 'Dainik Jagran regional desk examines northern state seat-share projections and state-party positions.',
        actor: 'Dainik Jagran (Hindi)',
      },
    ],
    reports: [
      {
        id: 'REP-DELIM-PRIMARY',
        publisherId: 'PUB-IN-PIB-SANSAD',
        publisherName: 'Gazette of India / 106th Amendment Act Text',
        publisherScope: 'OFFICIAL_PRIMARY',
        language: 'English / Hindi',
        originalHeadline: 'The Constitution (One Hundred and Sixth Amendment) Act, 2023 — Section 5 (Article 334A)',
        originalUrl: 'https://www.indiacode.nic.in/',
        publicationTime: '2026-11-16T06:15:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Reservation of seats for women in Lok Sabha and State Assemblies comes into effect after an exercise of delimitation undertaken after the relevant figures for the first census taken after commencement are published.',
        evidenceCited: 'Gazette of India Extraordinary Part II, Section 1; Article 82 & Article 334A statutory text.',
        namedSourcesCount: 1,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Primary constitutional statute establishing the legal prerequisite.',
        contradictions: 'None — baseline statutory text.',
        missingInformation: 'Does not specify the calendar date for the upcoming Census enumeration.',
        officialResponse: 'Ministry of Law & Justice and Office of Registrar General hold statutory notification authority.',
        eiosArticleEvidenceNote: 'Primary Tier-1 statutory document; establishes exact legal sequence without speculation.',
      },
      {
        id: 'REP-DELIM-HINDU',
        publisherId: 'PUB-IN-HINDU',
        publisherName: 'The Hindu',
        publisherScope: 'INDIAN_NATIONAL',
        language: 'English',
        originalHeadline: 'Constitution Bench to examine timeline prerequisites for post-2026 delimitation and women’s quota',
        originalUrl: 'https://www.thehindu.com/news/national/',
        publicationTime: '2026-11-16T09:10:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Reports legal arguments from southern state petitions raising Article 81 population-weightage concerns alongside 106th Amendment implementation.',
        evidenceCited: 'Supreme Court cause list, writ petition excerpts, and interviews with two named constitutional lawyers.',
        namedSourcesCount: 3,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Independently corroborated against Supreme Court cause list and statutory text.',
        contradictions: 'Emphasizes southern states’ demographic-penalty concern more strongly than Hindi-belt dailies.',
        missingInformation: 'Union Government counter-affidavit on the exact Census timeline is still awaited.',
        officialResponse: 'Solicitor General noted previously in Parliament/Court records that Census scheduling rests with the Executive.',
        eiosArticleEvidenceNote: 'Strong original legal sourcing with named counsels and direct statutory citations.',
      },
      {
        id: 'REP-DELIM-PTI-1',
        publisherId: 'PUB-IN-PTI',
        publisherName: 'PTI Wire (Carried by National Portal A)',
        publisherScope: 'INDIAN_NATIONAL',
        language: 'English',
        originalHeadline: 'SC schedules hearing on post-2026 delimitation and 106th Amendment census roadmap',
        originalUrl: 'https://www.ptinews.com/',
        publicationTime: '2026-11-16T07:40:00Z',
        wireAgencyCredit: 'PTI',
        mainClaims:
          'Supreme Court bench schedules hearing on petitions regarding census prerequisite and post-2026 delimitation formula.',
        evidenceCited: 'Court registry listing and brief quote from petitioner counsel.',
        namedSourcesCount: 1,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: false,
        corroborationNote: 'Original PTI wire take.',
        contradictions: 'None on procedural facts.',
        missingInformation: 'Lacks Union ministry response and state-by-state constitutional formula analysis.',
        officialResponse: 'Not included in initial wire take.',
        eiosArticleEvidenceNote: 'Verified wire bulletin; counted once regardless of how many portals syndicate it.',
      },
      {
        id: 'REP-DELIM-PTI-2',
        publisherId: 'PUB-IN-IE',
        publisherName: 'Syndicated Wire Copy (Digital Outlet B — PTI Credit)',
        publisherScope: 'INDIAN_NATIONAL',
        language: 'English',
        originalHeadline: 'SC schedules hearing on post-2026 delimitation and 106th Amendment census roadmap',
        originalUrl: 'https://indianexpress.com/section/india/',
        publicationTime: '2026-11-16T08:05:00Z',
        wireAgencyCredit: 'PTI',
        mainClaims:
          'Supreme Court bench schedules hearing on petitions regarding census prerequisite and post-2026 delimitation formula.',
        evidenceCited: 'Republished PTI wire text.',
        namedSourcesCount: 1,
        citesPrimaryDocument: false,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: false,
        corroborationNote: 'Flagged by EIOS as syndicated PTI wire duplicate — NOT independent corroboration.',
        contradictions: 'None.',
        missingInformation: 'Adds no independent reporting beyond the original PTI dispatch.',
        officialResponse: 'Not included.',
        eiosArticleEvidenceNote: 'Syndicated wire copy detected; excluded from independent corroboration total.',
      },
      {
        id: 'REP-DELIM-JAGRAN',
        publisherId: 'PUB-IN-JAGRAN',
        publisherName: 'Dainik Jagran',
        publisherScope: 'INDIAN_REGIONAL',
        language: 'Hindi',
        originalHeadline: 'परिसीमन 2026 के बाद उत्तर प्रदेश और बिहार की सीटों व आरक्षित क्षेत्रों पर राजनीतिक विमर्श तेज',
        originalUrl: 'https://www.jagran.com/',
        publicationTime: '2026-11-17T05:30:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Reports UP and Bihar state leaders’ expectations around increased parliamentary representation and SC/women seat rotation mechanics.',
        evidenceCited: 'On-record quotes from two UP MLAs and historical 2008 Delimitation Order benchmarks.',
        namedSourcesCount: 2,
        citesPrimaryDocument: false,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Independent regional perspective corroborating the political salience across UP/Bihar.',
        contradictions: 'Projects possible seat increases that are explicitly unconfirmed by any official Delimitation Commission formula.',
        missingInformation: 'No official Census population baseline exists yet; seat-count projections remain speculative.',
        officialResponse: 'ECI has reiterated that delimitation awaits parliamentary legislation and Census publication.',
        eiosArticleEvidenceNote: 'Valuable regional political reporting; seat-count projections explicitly marked speculative by EIOS.',
      },
    ],
  },
  {
    id: 'CMP-STORY-UP-SSR-2026',
    storyTitle: 'Uttar Pradesh Special Summary Revision (SSR) Electoral Roll Additions & Deletions — Varanasi & Jaunpur',
    storyCategory: 'Electoral Roll Integrity & Ground Reality Verification',
    geographyScope: 'Uttar Pradesh (Varanasi PC-77 & Machhlishahr PC-74)',
    stateCodes: ['S24'],
    constituencyCodes: ['S24-PC77', 'S24-PC74'],
    firstReportedAt: '2026-11-15T11:00:00Z',
    lastUpdatedAt: '2026-11-23T14:00:00Z',
    primaryDocumentSummary:
      'DEO Varanasi SSR Format-8 Statutory Summary Register verifying 14,910 gross additions vs 6,842 gross deletions (+8,068 net roll growth) after house-to-house BLO verification.',
    primaryDocumentUrl: 'https://ceouttarpradesh.nic.in/',
    eiosSynthesisAssessment:
      'Primary DEO Varanasi Format-8 register refutes viral social-media claims of net voter-roll shrinkage in Varanasi North. Independent regional reporting by Amar Ujala and national reporting by The Indian Express both corroborate that deletions followed Form-7 shifting/death verification while Form-6 youth additions produced net positive roll expansion.',
    publicationTimeline: [
      {
        timestamp: '2026-11-15T11:00:00Z',
        event: 'Viral social-media posts allege large-scale unexplained deletions in urban Varanasi booths.',
        actor: 'Unverified Social Discourse (Lead Only)',
      },
      {
        timestamp: '2026-11-16T06:00:00Z',
        event: 'Amar Ujala Varanasi bureau checks BLO registers and reports Form-6 vs Form-7 net figures.',
        actor: 'Amar Ujala (Hindi Regional)',
      },
      {
        timestamp: '2026-11-16T14:20:00Z',
        event: 'DEO Varanasi publishes Format-8 SSR summary tables showing +8,068 net roll growth.',
        actor: 'DEO Varanasi / CEO UP (Primary Record)',
      },
    ],
    reports: [
      {
        id: 'REP-SSR-DEO',
        publisherId: 'PUB-IN-ECI',
        publisherName: 'CEO Uttar Pradesh / DEO Varanasi Format-8 Register',
        publisherScope: 'OFFICIAL_PRIMARY',
        language: 'English / Hindi',
        originalHeadline: 'Special Summary Revision (SSR) Format-8 Assembly Summary — Varanasi & Jaunpur Districts',
        originalUrl: 'https://ceouttarpradesh.nic.in/',
        publicationTime: '2026-11-16T14:20:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Records 14,910 Form-6 additions and 6,842 Form-7 deletions (shifted/deceased/duplicate) in Varanasi North AC-388, yielding +8,068 net electors.',
        evidenceCited: 'Statutory ERO/DEO Format-8 roll revision table with booth-wise annexures.',
        namedSourcesCount: 1,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Primary statutory electoral register.',
        contradictions: 'Directly contradicts unverified social posts claiming net roll contraction.',
        missingInformation: 'Booth-level claim/objection disposal breakdown for newly shifted urban wards pending final publication.',
        officialResponse: 'DEO confirmed citizens can verify individual inclusion via voters.eci.gov.in.',
        eiosArticleEvidenceNote: 'Tier-1 statutory baseline separating electoral-roll revision mechanics from turnout assumptions.',
      },
      {
        id: 'REP-SSR-AMARUJALA',
        publisherId: 'PUB-IN-AMARUJALA',
        publisherName: 'Amar Ujala (Varanasi & Jaunpur Edition)',
        publisherScope: 'INDIAN_REGIONAL',
        language: 'Hindi',
        originalHeadline: 'वाराणसी और जौनपुर में मतदाता सूची पुनरीक्षण: फॉर्म-6 से नए नाम जुड़े, बीएलओ ने किया सत्यापन',
        originalUrl: 'https://www.amarujala.com/uttar-pradesh/varanasi',
        publicationTime: '2026-11-16T06:00:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Field interviews with Booth Level Officers (BLOs) across Varanasi North and Machhlishahr detail special weekend camps for first-time voters and verification of shifted households.',
        evidenceCited: 'District election office figures and on-record interviews with 3 BLOs and party BLAs.',
        namedSourcesCount: 4,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Independent regional ground reporting corroborated by DEO Format-8.',
        contradictions: 'Notes opposition Booth Level Agents requested longer display window for Form-7 lists.',
        missingInformation: 'Does not tabulate booth-by-booth rejection rates.',
        officialResponse: 'ADM / Deputy DEO quoted explaining the statutory 7-day notice period before any deletion.',
        eiosArticleEvidenceNote: 'High-value regional field verification illustrating why smaller local bureaus matter.',
      },
    ],
  },
  {
    id: 'CMP-STORY-GLOBAL-TURNOUT-2026',
    storyTitle: 'Global Super-Cycle Election Turnout & Electoral Roll Administration Benchmarks (2024–2026)',
    storyCategory: 'International Comparative Democracy',
    geographyScope: 'Global (India, EU, UK, US, Brazil, South Africa)',
    stateCodes: [],
    constituencyCodes: [],
    firstReportedAt: '2026-11-18T10:00:00Z',
    lastUpdatedAt: '2026-11-24T06:00:00Z',
    primaryDocumentSummary:
      'International IDEA Voter Turnout Database & IFES ElectionGuide verified national election returns across 60+ countries (2024–2026).',
    primaryDocumentUrl: 'https://www.idea.int/data-tools/data/voter-turnout-database',
    eiosSynthesisAssessment:
      'International IDEA and ECI primary data establish that India conducted the largest democratic electorate exercise (~979 million registered electors, 65.79% turnout) with single-day counting, whereas postal/early-voting systems in Western democracies exhibited multi-day count windows. Comparing Reuters, BBC News, and Al Jazeera highlights differing regional framings on youth turnout and disinformation governance.',
    publicationTimeline: [
      {
        timestamp: '2026-11-18T10:00:00Z',
        event: 'International IDEA releases updated comparative turnout & EMB resilience tables.',
        actor: 'International IDEA (Primary Research Dataset)',
      },
      {
        timestamp: '2026-11-18T13:30:00Z',
        event: 'BBC News publishes global democracy turnout breakdown citing IDEA and national EMB figures.',
        actor: 'BBC News (UK)',
      },
      {
        timestamp: '2026-11-18T16:45:00Z',
        event: 'Al Jazeera highlights Global South election logistics and youth turnout shifts across Asia and Africa.',
        actor: 'Al Jazeera English',
      },
    ],
    reports: [
      {
        id: 'REP-GL-BBC',
        publisherId: 'PUB-GL-BBC',
        publisherName: 'BBC News',
        publisherScope: 'INTERNATIONAL',
        language: 'English',
        originalHeadline: 'What global election data reveals about voter turnout and incumbent turnover across 60 nations',
        originalUrl: 'https://www.bbc.com/news/world',
        publicationTime: '2026-11-18T13:30:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Synthesizes incumbent vote-share swings across major 2024–2026 elections in Europe, South Asia, and the Americas using International IDEA and national EMB data.',
        evidenceCited: 'International IDEA turnout dataset, ECI 2024 summary, UK House of Commons Library.',
        namedSourcesCount: 3,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Corroborated by IDEA primary database and ECI 2024 statutory figures.',
        contradictions: 'Focuses primarily on inflation/incumbency metrics in OECD economies.',
        missingInformation: 'Limited sub-national urban vs rural turnout disaggregation for India.',
        officialResponse: 'Quotes electoral administration scholars from IDEA and University of Gothenburg (V-Dem).',
        eiosArticleEvidenceNote: 'Well-sourced comparative overview; complements EIOS sub-national Indian analysis.',
      },
      {
        id: 'REP-GL-AJ',
        publisherId: 'PUB-GL-ALJAZEERA',
        publisherName: 'Al Jazeera English',
        publisherScope: 'INTERNATIONAL',
        language: 'English',
        originalHeadline: 'From India to South Africa: How Global South election commissions navigated record electorates',
        originalUrl: 'https://www.aljazeera.com/news/',
        publicationTime: '2026-11-18T16:45:00Z',
        wireAgencyCredit: null,
        mainClaims:
          'Examines polling-station infrastructure, multi-phase scheduling, and coalition governance shifts across India, South Africa, Indonesia, and Mexico.',
        evidenceCited: 'IEC South Africa, ECI India, IFES ElectionGuide, and regional political scientists.',
        namedSourcesCount: 4,
        citesPrimaryDocument: true,
        separatesReportingFromOpinion: true,
        rightOfReplyIncluded: true,
        corroborationNote: 'Independent international reporting providing Global South comparative lens.',
        contradictions: 'Places greater weight on coalition bargaining and institutional independence debates than Western wire briefs.',
        missingInformation: 'Does not include sub-district booth turnout metrics.',
        officialResponse: 'Includes statements from national EMB spokespersons.',
        eiosArticleEvidenceNote: 'Broadens global perspective alongside BBC and Reuters without relying on any single regional lens.',
      },
    ],
  },
];

/**
 * Initial EIOS Original Journalism Articles (8 Published covering all Homepage Sections A–J + 2 Unapproved Drafts).
 */
export const INITIAL_EDITORIAL_ARTICLES: EditorialArticleRecord[] = [
  {
    id: 'ED-ART-001',
    slug: 'machhlishahr-three-election-swing-form20-investigation',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'INVESTIGATION',
    template: 'INVESTIGATIVE_JOURNALISM',
    deskSection: 'EDITORIAL_PICKS',
    isEditorialPick: true,
    headline: 'Inside Machhlishahr (PC-74): How Assembly-Segment Turnout Shifts Reshaped Three Consecutive Lok Sabha Races',
    subtitle:
      'An EIOS original data investigation across 2014, 2019, and 2024 statutory Form 20 returns shows how a 181-vote razor margin evolved into a 35,850-vote swing across Jaunpur and Varanasi segments.',
    bodyMarkdown:
      '## Key Verified Findings\nAn EIOS examination of Election Commission of India (ECI) Form 20 and Form 21E statutory returns for Machhlishahr (SC) parliamentary constituency (S24-PC74) reveals that electoral volatility was concentrated in two rural Assembly segments rather than uniform district-wide movement.\n\n## Three-Cycle Statutory Evidence\nIn 2019, BJP candidate B.P. Saroj defeated BSP candidate Tribhuvan Ram by just **181 votes** (0.02% margin) across more than 10.3 lakh polled votes—one of the narrowest parliamentary verdicts in Uttar Pradesh history. By 2024, Samajwadi Party candidate Priya Saroj won by **35,850 votes** on 56.41% turnout, driven by sharp shifts in Machhlishahr (AC-369), Mariyahu (AC-370), and Kerakat (AC-372), while Pindra (Varanasi district) remained competitive.\n\n## Methodology & Right of Reply\nAll vote totals were audited against primary ECI Form 21E certificates and CEO Uttar Pradesh segment-wise Form 20 sheets. Representatives from both the sitting MP office and the 2019–2024 BJP campaign unit were contacted for institutional context on local irrigation and booth outreach priorities.',
    leadImageCaption: 'Statutory Form 20 segment analysis spanning Machhlishahr, Mariyahu, Zafrabad, Kerakat, and Pindra Assembly segments.',
    sources: [
      {
        id: 'SRC-001-A',
        title: 'ECI Form 21E Statutory Return of Election — 74 Machhlishahr (SC), General Election 2024',
        publisher: 'Election Commission of India',
        url: 'https://results.eci.gov.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2024-06-04',
        verified: true,
        verifiedBy: 'Farhan Siddiqui',
        verifiedAt: '2026-11-22T10:15:00Z',
      },
      {
        id: 'SRC-001-B',
        title: 'CEO Uttar Pradesh Statistical Report — 2019 Lok Sabha Election (PC-74 Margin Audit)',
        publisher: 'Chief Electoral Officer, Uttar Pradesh',
        url: 'https://ceouttarpradesh.nic.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2019-05-24',
        verified: true,
        verifiedBy: 'Meera Krishnan',
        verifiedAt: '2026-11-22T10:30:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-004', 'ED-ART-008'],
    stateCodes: ['S24'],
    stateNames: ['Uttar Pradesh'],
    districts: ['Jaunpur', 'Varanasi'],
    constituencyCodes: ['S24-PC74'],
    politicianIds: ['PER-PRIYA-SAROJ', 'PER-BP-SAROJ'],
    partyCodes: ['SP', 'BJP', 'BSP'],
    electionCycleIds: ['CYC-LS-2024', 'CYC-UP-2027'],
    seoTitle: 'Machhlishahr PC-74 Three-Election Form 20 Investigation | EIOS Newsroom',
    seoDescription: 'Original EIOS data investigation examining 2014–2024 Form 20 statutory results in Machhlishahr Lok Sabha constituency.',
    authorAccountId: 'ED-ACCT-003',
    authorName: 'Meera Krishnan',
    authorRole: 'Data Journalist',
    workflowStage: 'CORRECTED_UPDATED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-21T09:00:00Z',
    updatedAt: '2026-11-23T11:20:00Z',
    publishedAt: '2026-11-22T14:00:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-21T09:00:00Z',
        editorName: 'Meera Krishnan',
        editorRole: 'Data Journalist',
        summary: 'Initial investigative draft created from verified ECI Form 20/21E dataset.',
        headlineSnapshot: 'Inside Machhlishahr (PC-74): How Assembly-Segment Turnout Shifts Reshaped Three Consecutive Lok Sabha Races',
      },
      {
        version: 2,
        timestamp: '2026-11-22T14:00:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Approved and published following Fact Verification and Editorial Review.',
        headlineSnapshot: 'Inside Machhlishahr (PC-74): How Assembly-Segment Turnout Shifts Reshaped Three Consecutive Lok Sabha Races',
      },
    ],
    corrections: [
      {
        id: 'CORR-001-1',
        timestamp: '2026-11-23T11:20:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        correctionType: 'CLARIFICATION',
        previousText: '2019 winning margin was described as approximately 200 votes.',
        correctedText: 'Updated to the exact certified ECI Form 21E winning margin of 181 votes (0.02%).',
        evidenceNote: 'Verified directly against CEO Uttar Pradesh 2019 Form 21E statutory certificate.',
      },
    ],
  },
  {
    id: 'ED-ART-002',
    slug: 'eci-2027-assembly-expenditure-voucher-framework',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'NEWS_REPORT',
    template: 'ELECTION_REPORT',
    deskSection: 'INDIA_POLITICAL_NEWSROOM',
    isEditorialPick: true,
    headline: 'ECI Directs Five Poll-Bound State CEOs to Standardize Digital Campaign Expenditure Shadow Registers Ahead of 2027 Cycle',
    subtitle:
      'Updated monitoring guidelines cover Uttar Pradesh, Punjab, Uttarakhand, Goa, and Manipur with uniform District Expenditure Monitoring Committee reconciliation.',
    bodyMarkdown:
      '## Statutory Directive\nThe Election Commission of India has instructed Chief Electoral Officers across five states entering the 2027 Assembly election cycle to align District Expenditure Monitoring Committee (DEMC) shadow registers with uniform digital voucher timestamps.\n\n## Institutional Impact\nReturning Officers and Flying Squad Teams will reconcile candidate expenditure statements against pre-notified district rate charts within 48 hours of statutory inspection windows.\n\n## What Remains Pending\nExact polling dates for the 19th Uttar Pradesh Legislative Assembly and concurrent state elections await formal Gazette notification by the ECI.',
    sources: [
      {
        id: 'SRC-002-A',
        title: 'ECI Press Note on Campaign Expenditure Monitoring & Shadow Observation Registers',
        publisher: 'Election Commission of India / PIB',
        url: 'https://www.eci.gov.in/press-releases',
        documentType: 'OFFICIAL_PRESS_RELEASE',
        publicationDate: '2026-11-17',
        verified: true,
        verifiedBy: 'Farhan Siddiqui',
        verifiedAt: '2026-11-18T08:10:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-006'],
    stateCodes: ['S24', 'S19', 'S28', 'S05', 'S14'],
    stateNames: ['Uttar Pradesh', 'Punjab', 'Uttarakhand', 'Goa', 'Manipur'],
    districts: ['Lucknow', 'Varanasi', 'Jaunpur'],
    constituencyCodes: [],
    politicianIds: [],
    partyCodes: ['BJP', 'SP', 'INC', 'BSP'],
    electionCycleIds: ['CYC-UP-2027'],
    seoTitle: 'ECI 2027 Assembly Campaign Expenditure Guidelines | EIOS India Newsroom',
    seoDescription: 'EIOS newsroom report on ECI expenditure monitoring directives for 2027 state assembly elections.',
    authorAccountId: 'ED-ACCT-002',
    authorName: 'Raghavendra Tiwari',
    authorRole: 'State Correspondent',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-17T11:00:00Z',
    updatedAt: '2026-11-18T09:00:00Z',
    publishedAt: '2026-11-18T09:00:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-18T09:00:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Verified and published to India Political Newsroom.',
        headlineSnapshot: 'ECI Directs Five Poll-Bound State CEOs to Standardize Digital Campaign Expenditure Shadow Registers Ahead of 2027 Cycle',
      },
    ],
    corrections: [],
  },
  {
    id: 'ED-ART-003',
    slug: 'global-emb-voter-roll-audits-comparative-dispatch',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'NEWS_REPORT',
    template: 'GLOBAL_POLITICAL_REPORT',
    deskSection: 'GLOBAL_POLITICAL_DESK',
    isEditorialPick: false,
    headline: 'How Election Management Bodies Across Europe, Brazil, and South Africa Audit Digital Voter Rolls Without Exposing Citizen Privacy',
    subtitle:
      'Comparative EIOS Global Desk reporting examines cryptographic roll-audit practices documented by International IDEA and OSCE/ODIHR.',
    bodyMarkdown:
      '## Global Institutional Context\nAcross democracies audited by OSCE/ODIHR, International IDEA, and IFES ElectionGuide, election authorities are balancing public electoral-roll auditability against modern data-protection statutes.\n\n## Comparative Takeaways for India\nBrazil’s TSE and South Africa’s IEC publish aggregated ward/booth demographic summaries while restricting bulk personal-identifier scraping—mirroring India’s statutory separation under the Representation of the People Act and DPDP Act.',
    sources: [
      {
        id: 'SRC-003-A',
        title: 'International IDEA — Electoral Management Design & Voter Registration Database',
        publisher: 'International IDEA',
        url: 'https://www.idea.int/data-tools/data/electoral-management-design',
        documentType: 'DATA_ARCHIVE',
        publicationDate: '2026-10-20',
        verified: true,
        verifiedBy: 'Devika Sen',
        verifiedAt: '2026-11-19T12:00:00Z',
      },
      {
        id: 'SRC-003-B',
        title: 'OSCE/ODIHR Handbook for the Observation of Voter Registration',
        publisher: 'OSCE/ODIHR',
        url: 'https://www.osce.org/odihr/elections',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2026-09-12',
        verified: true,
        verifiedBy: 'Farhan Siddiqui',
        verifiedAt: '2026-11-19T12:20:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-004'],
    stateCodes: [],
    stateNames: ['Global / International'],
    districts: [],
    constituencyCodes: [],
    politicianIds: [],
    partyCodes: [],
    electionCycleIds: [],
    seoTitle: 'Global EMB Voter Roll Privacy & Audit Benchmarks | EIOS Global Political Desk',
    seoDescription: 'Comparative global political desk report on voter roll transparency and privacy.',
    authorAccountId: 'ED-ACCT-005',
    authorName: 'Devika Sen',
    authorRole: 'International Correspondent',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-19T08:00:00Z',
    updatedAt: '2026-11-20T07:30:00Z',
    publishedAt: '2026-11-20T07:30:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-20T07:30:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Published to EIOS Global Political Desk.',
        headlineSnapshot: 'How Election Management Bodies Across Europe, Brazil, and South Africa Audit Digital Voter Rolls Without Exposing Citizen Privacy',
      },
    ],
    corrections: [],
  },
  {
    id: 'ED-ART-004',
    slug: 'fact-check-varanasi-north-ssr-deletions-vs-format8',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'FACT_CHECK',
    template: 'FACT_CHECK',
    deskSection: 'FACT_CHECK_VERIFICATION',
    isEditorialPick: true,
    headline: 'Fact Check: Viral Posts Claim Net Voter Roll Shrinkage in Varanasi North — DEO Format-8 Records Show +8,068 Net Electors Added',
    subtitle:
      'Social media graphics cited gross Form-7 deletions in isolation while omitting 14,910 statutory Form-6 additions verified during the same revision window.',
    bodyMarkdown:
      '## Claim Examined\nWidely circulated social posts claimed that Varanasi North (AC-388) suffered an unexplained net contraction in registered voters ahead of the 2027 Uttar Pradesh Assembly cycle.\n\n## Primary Evidence Audited\nEIOS Fact Check audited the District Election Officer (DEO) Varanasi SSR Format-8 statutory summary register. While **6,842 gross deletions** were processed (chiefly documented deaths and inter-ward residential shifts via Form-7), **14,910 gross additions** were approved via Form-6—producing a verified **+8,068 net roll expansion**.\n\n## EIOS Finding\n**Misleading / Missing Denominator.** Citing gross deletions without concurrent Form-6 additions misrepresents statutory roll maintenance as net voter suppression.',
    sources: [
      {
        id: 'SRC-004-A',
        title: 'DEO Varanasi SSR Format-8 Statutory Summary Register (AC-388 Varanasi North)',
        publisher: 'Chief Electoral Officer, Uttar Pradesh',
        url: 'https://ceouttarpradesh.nic.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2026-11-16',
        verified: true,
        verifiedBy: 'Farhan Siddiqui',
        verifiedAt: '2026-11-17T07:00:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-001'],
    stateCodes: ['S24'],
    stateNames: ['Uttar Pradesh'],
    districts: ['Varanasi'],
    constituencyCodes: ['S24-PC77'],
    politicianIds: ['PER-NARENDRA-MODI'],
    partyCodes: [],
    electionCycleIds: ['CYC-UP-2027'],
    seoTitle: 'Fact Check: Varanasi North SSR Voter Roll Numbers | EIOS Fact Check',
    seoDescription: 'Statutory verification of Varanasi North electoral roll additions and deletions.',
    authorAccountId: 'ED-ACCT-004',
    authorName: 'Farhan Siddiqui',
    authorRole: 'Fact Checker',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: true,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: 'Ananya Deshmukh',
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-16T17:00:00Z',
    updatedAt: '2026-11-17T08:00:00Z',
    publishedAt: '2026-11-17T08:00:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-17T08:00:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Completed Fact Verification, Editorial Review, Legal Review, and Published.',
        headlineSnapshot: 'Fact Check: Viral Posts Claim Net Voter Roll Shrinkage in Varanasi North — DEO Format-8 Records Show +8,068 Net Electors Added',
      },
    ],
    corrections: [],
  },
  {
    id: 'ED-ART-005',
    slug: 'editors-weekly-briefing-delimitation-ssr-municipal-watch',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'BRIEFING',
    template: 'POLITICAL_ANALYSIS',
    deskSection: 'EDITORS_BRIEFING',
    isEditorialPick: false,
    headline: 'Editor’s Briefing: Five Institutional Developments Defining India’s Electoral Calendar This Week',
    subtitle:
      'From Supreme Court delimitation scheduling and BMC municipal ward readiness to Uttar Pradesh SSR rolls and global turnout benchmarks.',
    bodyMarkdown:
      '## 1. Constitutional Bench & Post-2026 Delimitation\nLegal petitions underscore that Article 334A ties women’s reservation implementation to fresh Census and Delimitation milestones.\n\n## 2. Municipal & State Election Readiness\nBrihanmumbai Municipal Corporation (BMC) ward rolls and five 2027 state assembly schedules dominate SEC and CEO administrative calendars.\n\n## 3. Newsroom Standards Reminder\nAcross major breaking political events this week, EIOS Multi-Source Comparison flagged repeated wire syndications so readers see true independent corroboration rather than headline volume.',
    sources: [
      {
        id: 'SRC-005-A',
        title: 'Election Commission of India — Current Notifications & Electoral Calendar',
        publisher: 'Election Commission of India',
        url: 'https://www.eci.gov.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2026-11-23',
        verified: true,
        verifiedBy: 'Ananya Deshmukh',
        verifiedAt: '2026-11-24T06:00:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-002', 'ED-ART-006'],
    stateCodes: ['S24', 'S13'],
    stateNames: ['Uttar Pradesh', 'Maharashtra'],
    districts: ['Mumbai', 'Lucknow'],
    constituencyCodes: [],
    politicianIds: [],
    partyCodes: [],
    electionCycleIds: ['CYC-UP-2027', 'CYC-MH-BMC-2026'],
    seoTitle: 'EIOS Editor Weekly Briefing — Indian Elections & Institutions',
    seoDescription: 'Weekly verified editorial briefing from EIOS Managing Editor Ananya Deshmukh.',
    authorAccountId: 'ED-ACCT-001',
    authorName: 'Ananya Deshmukh',
    authorRole: 'Managing Editor',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'K. Venkataraman',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-23T18:00:00Z',
    updatedAt: '2026-11-24T06:30:00Z',
    publishedAt: '2026-11-24T06:30:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-24T06:30:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Published weekly Editor Briefing.',
        headlineSnapshot: 'Editor’s Briefing: Five Institutional Developments Defining India’s Electoral Calendar This Week',
      },
    ],
    corrections: [],
  },
  {
    id: 'ED-ART-006',
    slug: 'regional-spotlight-bijnor-sugarcane-arrears-lok-sabha-corridor',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'NEWS_REPORT',
    template: 'CONSTITUENCY_REPORT',
    deskSection: 'REGIONAL_SPOTLIGHT',
    isEditorialPick: false,
    headline: 'Regional Spotlight — Bijnor (PC-04): How Cane Crushing Schedules and District Canal Maintenance Shape Western UP Political Discourse',
    subtitle:
      'Drawing on regional Hindi press dispatches from Amar Ujala and district cane commissioner bulletins often overlooked by metro broadcasts.',
    bodyMarkdown:
      '## Local Economic & Institutional Focus\nAcross Bijnor, Chandpur, Purqazi, Meerapur, and Hastinapur assembly segments, timely sugarcane payment releases and Ganga khadar flood embankments remain the primary civic accountability yardsticks tracked by local bureaus.\n\n## Verified District Records\nDistrict Cane Officer bulletins and UP Cane Development portal payment ledgers establish concrete mill-wise settlement timelines, providing measurable benchmarks beyond campaign rhetoric.',
    sources: [
      {
        id: 'SRC-006-A',
        title: 'UP Sugarcane & Sugar Industry Portal — District Mill Payment Summary (Bijnor)',
        publisher: 'Government of Uttar Pradesh',
        url: 'https://upcane.gov.in/',
        documentType: 'OFFICIAL_PRESS_RELEASE',
        publicationDate: '2026-11-20',
        verified: true,
        verifiedBy: 'Raghavendra Tiwari',
        verifiedAt: '2026-11-21T15:00:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-001'],
    stateCodes: ['S24'],
    stateNames: ['Uttar Pradesh'],
    districts: ['Bijnor', 'Muzaffarnagar', 'Meerut'],
    constituencyCodes: ['S24-PC04'],
    politicianIds: [],
    partyCodes: ['RLD', 'BJP', 'SP', 'BSP'],
    electionCycleIds: ['CYC-UP-2027'],
    seoTitle: 'Regional Spotlight: Bijnor PC-04 Civic & Electoral Desk | EIOS',
    seoDescription: 'Regional spotlight report on Bijnor constituency governance and verified district records.',
    authorAccountId: 'ED-ACCT-002',
    authorName: 'Raghavendra Tiwari',
    authorRole: 'State Correspondent',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'K. Venkataraman',
    legalReviewedBy: null,
    approvedBy: 'K. Venkataraman',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-21T12:00:00Z',
    updatedAt: '2026-11-22T08:45:00Z',
    publishedAt: '2026-11-22T08:45:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-22T08:45:00Z',
        editorName: 'K. Venkataraman',
        editorRole: 'Section Editor',
        summary: 'Approved and published to Regional Spotlight.',
        headlineSnapshot: 'Regional Spotlight — Bijnor (PC-04): How Cane Crushing Schedules and District Canal Maintenance Shape Western UP Political Discourse',
      },
    ],
    corrections: [],
  },
  {
    id: 'ED-ART-007',
    slug: 'eios-investigation-polling-station-renumbering-crosswalk-audit',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'INVESTIGATION',
    template: 'DATA_JOURNALISM',
    deskSection: 'EIOS_INVESTIGATIONS',
    isEditorialPick: false,
    headline: 'EIOS Data Investigation: Why 14% of Urban Polling Stations Changed Booth Numbers Between 2019 and 2024 — And Why Naive Comparisons Mislead',
    subtitle:
      'Booth crosswalk verification across Varanasi and Mumbai South shows how rationalized polling buildings create false “swing” artifacts when analysts compare raw booth numbers without GPS/building matching.',
    bodyMarkdown:
      '## Empirical Audit Finding\nWhen electoral analysts compare Form 20 booth tables across election cycles purely by booth number (e.g., PS-142 in 2019 vs PS-142 in 2024), statutory booth rationalization and splitting of booths exceeding 1,500 electors frequently misalign distinct neighborhoods.\n\n## Verified Crosswalk Evidence\nUsing building names, roll-section lists, and GPS anchors in Varanasi North (AC-388), EIOS verified that 2019 PS-142 (Kabirchaura) maps to 2024 PS-148—preserving longitudinal integrity without distorting turnout deltas.',
    sources: [
      {
        id: 'SRC-007-A',
        title: 'ECI Polling Station Rationalization Manual & Form 20 Booth Lists (2019 & 2024)',
        publisher: 'Election Commission of India',
        url: 'https://www.eci.gov.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2024-06-15',
        verified: true,
        verifiedBy: 'Meera Krishnan',
        verifiedAt: '2026-11-20T14:00:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-001', 'ED-ART-008'],
    stateCodes: ['S24', 'S13'],
    stateNames: ['Uttar Pradesh', 'Maharashtra'],
    districts: ['Varanasi', 'Mumbai City'],
    constituencyCodes: ['S24-PC77', 'S13-PC31'],
    politicianIds: [],
    partyCodes: [],
    electionCycleIds: ['CYC-LS-2024'],
    seoTitle: 'Polling Station Crosswalk Investigation | EIOS Data Journalism',
    seoDescription: 'EIOS investigation on polling station renumbering and longitudinal Form 20 accuracy.',
    authorAccountId: 'ED-ACCT-003',
    authorName: 'Meera Krishnan',
    authorRole: 'Data Journalist',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-20T09:00:00Z',
    updatedAt: '2026-11-21T10:00:00Z',
    publishedAt: '2026-11-21T10:00:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-21T10:00:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Published to EIOS Investigations.',
        headlineSnapshot: 'EIOS Data Investigation: Why 14% of Urban Polling Stations Changed Booth Numbers Between 2019 and 2024 — And Why Naive Comparisons Mislead',
      },
    ],
    corrections: [],
  },
  {
    id: 'ED-ART-008',
    slug: 'historical-explainer-delimitation-freeze-1976-to-2026',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'EXPLAINER',
    template: 'HISTORICAL_EXPLAINER',
    deskSection: 'LATEST_EIOS_RESEARCH',
    isEditorialPick: false,
    headline: 'From the 42nd Amendment (1976) to the 84th Amendment (2001): The Complete Constitutional History of India’s Lok Sabha Seat Freeze',
    subtitle:
      'An EIOS archival research explainer tracing why inter-state Lok Sabha seat totals remained anchored to the 1971 Census while internal boundaries were redrawn in 2008.',
    bodyMarkdown:
      '## Constitutional Origin\nUnder Article 81 and Article 82 of the Constitution of India, parliamentary seats were originally reapportioned after each decennial Census (1951, 1961, 1971). The 42nd Amendment (1976) froze inter-state seat allocations until 2000 so states achieving faster population stabilization would not lose parliamentary representation.\n\n## The 2001–2008 Compromise\nThe 84th Amendment (2001) extended the inter-state freeze until the first Census after 2026 while authorizing the 2002–2008 Delimitation Commission to redraw intra-state constituency boundaries and SC/ST reservations using 2001 Census figures.',
    sources: [
      {
        id: 'SRC-008-A',
        title: 'Constitution (84th Amendment) Act, 2001 & Delimitation Act, 2002 — India Code',
        publisher: 'Legislative Department, Government of India',
        url: 'https://www.indiacode.nic.in/',
        documentType: 'PARLIAMENTARY_RECORD',
        publicationDate: '2002-02-21',
        verified: true,
        verifiedBy: 'K. Venkataraman',
        verifiedAt: '2026-11-19T16:00:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-001', 'ED-ART-007'],
    stateCodes: ['S24', 'S22', 'S11'],
    stateNames: ['Uttar Pradesh', 'Tamil Nadu', 'Kerala'],
    districts: [],
    constituencyCodes: [],
    politicianIds: ['PER-AMBEDKAR'],
    partyCodes: [],
    electionCycleIds: [],
    seoTitle: 'History of India Lok Sabha Delimitation Freeze 1976–2026 | EIOS Research',
    seoDescription: 'Archival constitutional explainer on the 42nd and 84th Amendments and post-2026 delimitation.',
    authorAccountId: 'ED-ACCT-006',
    authorName: 'K. Venkataraman',
    authorRole: 'Section Editor',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-18T14:00:00Z',
    updatedAt: '2026-11-19T17:00:00Z',
    publishedAt: '2026-11-19T17:00:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-19T17:00:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Published archival explainer to Latest EIOS Research.',
        headlineSnapshot: 'From the 42nd Amendment (1976) to the 84th Amendment (2001): The Complete Constitutional History of India’s Lok Sabha Seat Freeze',
      },
    ],
    corrections: [],
  },
  // Unpublished active editorial draft (must NEVER appear on public homepage or public reader feed!)
  {
    id: 'ED-DRAFT-009',
    slug: 'draft-bmc-ward-delimitation-reservation-audit',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'NEWS_REPORT',
    template: 'STATE_POLITICAL_REPORT',
    deskSection: 'ELECTION_WATCH',
    isEditorialPick: false,
    headline: '[DRAFT] BMC Municipal Ward Delimitation & Reservation Roster Audit Ahead of Maharashtra Civic Polls',
    subtitle: 'Working correspondent draft awaiting SEC Maharashtra primary notification verification.',
    bodyMarkdown:
      '## Working Notes\nCollecting ward-wise reservation lottery notifications from State Election Commission Maharashtra and cross-checking Lokmat and Indian Express bureau reports.',
    sources: [
      {
        id: 'SRC-009-A',
        title: 'State Election Commission Maharashtra — Municipal Corporation Election Portal',
        publisher: 'SEC Maharashtra',
        url: 'https://mahasec.maharashtra.gov.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2026-11-22',
        verified: false,
        verifiedBy: null,
        verifiedAt: null,
      },
    ],
    relatedStoryIds: [],
    stateCodes: ['S13'],
    stateNames: ['Maharashtra'],
    districts: ['Mumbai City', 'Mumbai Suburban'],
    constituencyCodes: ['S13-PC31'],
    politicianIds: ['PER-ARVIND-SAWANT'],
    partyCodes: ['SS-UBT', 'BJP', 'INC'],
    electionCycleIds: ['CYC-MH-BMC-2026'],
    seoTitle: 'BMC Ward Delimitation Audit Draft',
    seoDescription: 'Internal editorial draft.',
    authorAccountId: 'ED-ACCT-002',
    authorName: 'Raghavendra Tiwari',
    authorRole: 'State Correspondent',
    workflowStage: 'DRAFT',
    requiresLegalReview: false,
    factVerifiedBy: null,
    editorialReviewedBy: null,
    legalReviewedBy: null,
    approvedBy: null,
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: '2026-12-01T09:00:00Z',
    createdAt: '2026-11-24T05:00:00Z',
    updatedAt: '2026-11-24T08:00:00Z',
    publishedAt: null,
    versions: [
      {
        version: 1,
        timestamp: '2026-11-24T05:00:00Z',
        editorName: 'Raghavendra Tiwari',
        editorRole: 'State Correspondent',
        summary: 'Saved initial working draft.',
        headlineSnapshot: '[DRAFT] BMC Municipal Ward Delimitation & Reservation Roster Audit Ahead of Maharashtra Civic Polls',
      },
    ],
    corrections: [],
  },
  // AI-assisted research brief (strictly blocked from auto-publication until human review!)
  {
    id: 'ED-DRAFT-AI-010',
    slug: 'ai-brief-kerala-local-body-turnout-trends',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'BRIEFING',
    template: 'DATA_JOURNALISM',
    deskSection: 'LATEST_EIOS_RESEARCH',
    isEditorialPick: false,
    headline: '[AI RESEARCH BRIEF — UNREVIEWED] Kerala Urban vs Rural Assembly Turnout Trajectory (2016–2024)',
    subtitle: 'AI-structured synthesis brief awaiting mandatory human fact verification and Malayala Manorama / CEO Kerala source checks.',
    bodyMarkdown:
      '## Draft Outline (AI-Assisted)\nRequires human Data Journalist audit of CEO Kerala Form 20 tables before moving to Fact Verification.',
    sources: [
      {
        id: 'SRC-010-A',
        title: 'CEO Kerala — Historical Election Results Repository',
        publisher: 'Chief Electoral Officer, Kerala',
        url: 'https://www.ceo.kerala.gov.in/',
        documentType: 'PRIMARY_STATUTORY_DOCUMENT',
        publicationDate: '2026-11-20',
        verified: false,
        verifiedBy: null,
        verifiedAt: null,
      },
    ],
    relatedStoryIds: [],
    stateCodes: ['S11'],
    stateNames: ['Kerala'],
    districts: ['Thiruvananthapuram', 'Ernakulam'],
    constituencyCodes: [],
    politicianIds: [],
    partyCodes: [],
    electionCycleIds: [],
    seoTitle: 'Kerala Turnout Research Brief',
    seoDescription: 'AI-assisted draft awaiting human editorial review.',
    authorAccountId: 'ED-ACCT-003',
    authorName: 'Meera Krishnan',
    authorRole: 'Data Journalist',
    workflowStage: 'RESEARCH',
    requiresLegalReview: false,
    factVerifiedBy: null,
    editorialReviewedBy: null,
    legalReviewedBy: null,
    approvedBy: null,
    aiAssisted: true,
    aiDisclosureNote:
      'Generated via EIOS Story Intelligence assistant; strictly blocked from publication until human fact-checking and editor approval.',
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-24T07:00:00Z',
    updatedAt: '2026-11-24T07:00:00Z',
    publishedAt: null,
    versions: [
      {
        version: 1,
        timestamp: '2026-11-24T07:00:00Z',
        editorName: 'Meera Krishnan',
        editorRole: 'Data Journalist',
        summary: 'Generated AI research brief in RESEARCH stage (auto-publish disabled).',
        headlineSnapshot: '[AI RESEARCH BRIEF — UNREVIEWED] Kerala Urban vs Rural Assembly Turnout Trajectory (2016–2024)',
      },
    ],
    corrections: [],
  },
  // Signed Opinion Essay — strictly separated from factual news reporting per Section 3D & Ethics Principle 4
  {
    id: 'ED-ART-011',
    slug: 'opinion-federal-balance-post-2026-delimitation-compromise',
    originType: 'EIOS_ORIGINAL',
    contentKind: 'OPINION',
    template: 'POLITICAL_ANALYSIS',
    deskSection: 'OPINION_SEPARATED',
    isEditorialPick: false,
    headline: 'Opinion: Designing a Federal Consensus for Post-2026 Delimitation Without Penalizing Demographic Stabilization',
    subtitle:
      'Signed Commentary (Strictly Separated from News Reporting): Why India’s upcoming post-Census delimitation debate requires constitutional creativity combining citizen parity with federal assurance.',
    bodyMarkdown:
      '## Signed Editorial Commentary (Clearly Separated from News Reporting)\nAs India approaches the constitutional window after the first Census taken post-2026, two legitimate democratic principles stand in productive tension: equal representation per citizen under Article 81, and federal fairness for states that achieved rapid population stabilization over the last five decades.\n\n## Lessons from 1976 and 2001\nBoth the 42nd Amendment (1976) and the 84th Amendment (2001) succeeded politically because Parliament built cross-regional consensus rather than imposing unilateral seat reallocations. Expanding parliamentary capacity while preserving state-level federal weight through Rajya Sabha reforms and Finance Commission safeguards offers a constructive constitutional path worth debating openly.',
    sources: [
      {
        id: 'SRC-011-A',
        title: 'Constitution of India — Articles 81, 82 & 334A (India Code)',
        publisher: 'Legislative Department, Government of India',
        url: 'https://www.indiacode.nic.in/',
        documentType: 'PARLIAMENTARY_RECORD',
        publicationDate: '2023-09-28',
        verified: true,
        verifiedBy: 'K. Venkataraman',
        verifiedAt: '2026-11-24T09:00:00Z',
      },
    ],
    relatedStoryIds: ['ED-ART-008', 'ED-ART-005'],
    stateCodes: ['S24', 'S22', 'S11'],
    stateNames: ['Uttar Pradesh', 'Tamil Nadu', 'Kerala'],
    districts: [],
    constituencyCodes: [],
    politicianIds: [],
    partyCodes: [],
    electionCycleIds: [],
    seoTitle: 'Opinion: Federal Consensus on Post-2026 Delimitation | EIOS Opinion',
    seoDescription: 'Signed commentary clearly separated from EIOS news reporting examining post-2026 delimitation options.',
    authorAccountId: 'ED-ACCT-006',
    authorName: 'K. Venkataraman',
    authorRole: 'Section Editor',
    workflowStage: 'PUBLISHED',
    requiresLegalReview: false,
    factVerifiedBy: 'Farhan Siddiqui',
    editorialReviewedBy: 'Ananya Deshmukh',
    legalReviewedBy: null,
    approvedBy: 'Ananya Deshmukh',
    aiAssisted: false,
    aiDisclosureNote: null,
    aiHumanReviewedBy: null,
    scheduledPublishAt: null,
    createdAt: '2026-11-24T08:00:00Z',
    updatedAt: '2026-11-24T10:00:00Z',
    publishedAt: '2026-11-24T10:00:00Z',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-24T10:00:00Z',
        editorName: 'Ananya Deshmukh',
        editorRole: 'Managing Editor',
        summary: 'Published under Opinion (Separated from Reporting) section after fact-verification of constitutional citations.',
        headlineSnapshot: 'Opinion: Designing a Federal Consensus for Post-2026 Delimitation Without Penalizing Demographic Stabilization',
      },
    ],
    corrections: [],
  },
];

export const INITIAL_EDITORIAL_AUDIT_LOG: EditorialAuditLogEntry[] = [
  {
    id: 'ED-AUD-001',
    timestamp: '2026-11-24T06:30:00Z',
    actorName: 'Ananya Deshmukh',
    actorRole: 'Managing Editor',
    action: 'ARTICLE_PUBLISHED',
    targetId: 'ED-ART-005',
    detail: 'Published Editor Weekly Briefing after Fact Verification (Farhan Siddiqui) & Editorial Review (K. Venkataraman).',
  },
  {
    id: 'ED-AUD-002',
    timestamp: '2026-11-23T11:20:00Z',
    actorName: 'Ananya Deshmukh',
    actorRole: 'Managing Editor',
    action: 'CORRECTION_LOGGED',
    targetId: 'ED-ART-001',
    detail: 'Logged transparent Form 21E margin clarification (181 votes / 0.02%) on Machhlishahr PC-74 investigation.',
  },
  {
    id: 'ED-AUD-003',
    timestamp: '2026-11-24T07:00:00Z',
    actorName: 'Meera Krishnan',
    actorRole: 'Data Journalist',
    action: 'STORY_BRIEF_GENERATED',
    targetId: 'ED-DRAFT-AI-010',
    detail: 'Created AI-assisted research brief in RESEARCH stage; publication locked until human verification.',
  },
];

export function filterMediaPublishers(
  publishers: readonly MediaPublisherRecord[],
  filters: { query?: string; country?: string; language?: string; category?: string }
): MediaPublisherRecord[] {
  const q = (filters.query || '').trim().toLowerCase();
  return publishers.filter((pub) => {
    if (filters.country && filters.country !== 'ALL') {
      if (filters.country === 'INDIA' && pub.country !== 'India') return false;
      if (filters.country === 'INTERNATIONAL' && pub.country === 'India') return false;
    }
    if (
      filters.language &&
      filters.language !== 'ALL' &&
      !pub.language.toLowerCase().includes(filters.language.toLowerCase())
    ) {
      return false;
    }
    if (filters.category && filters.category !== 'ALL' && pub.category !== filters.category) {
      return false;
    }
    if (q) {
      const hay = `${pub.publisherName} ${pub.country} ${pub.stateOrRegion} ${pub.language} ${pub.category} ${pub.topicsCovered.join(' ')} ${pub.ownershipInfo}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
