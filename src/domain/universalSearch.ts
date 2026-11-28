/**
 * EIOS — Pure Universal Cross-Entity Search Engine
 * Searches across all 36 States/UTs, all 4,666 Constituencies, Politicians,
 * Political Parties, Election Cycles, Documents, Historical Events, and Live Intelligence.
 */

import { expandSearchTokensWithAliases, ProcessedNewsPipelineRecord } from './eiosEngine';
import {
  DEEP_CONSTITUENCY_ENCYCLOPEDIA,
  HISTORICAL_EVENTS_ENCYCLOPEDIA,
  PARTIES_AND_ALLIANCES_ENCYCLOPEDIA,
  POLITICAL_PERSONALITIES_ARCHIVE,
} from './eiosEncyclopediaData';
import {
  DocumentArchiveRecord,
  ElectionCycleRecord,
  StateUtJurisdiction,
} from './eiosTypes';
import { NationalConstituencyRecord } from './nationalConstituencyRegistry';
import {
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_LIBRARIES,
} from './knowledgeUniverseData';
import {
  EditorialArticleRecord,
  INITIAL_EDITORIAL_ARTICLES,
  INITIAL_MEDIA_SOURCE_REGISTER,
  isArticlePubliclyVisible,
  MediaPublisherRecord,
} from './editorialNewsroomEngine';
import {
  INITIAL_WIKI_CIVIC_AND_SEAT_PAGES,
  INITIAL_WIKI_POLITICIAN_PAGES,
  WikiCivicOrSeatPage,
  WikiPoliticianPage,
} from './multiAgentEncyclopediaEngine';

export interface UniversalSearchDataset {
  jurisdictions: StateUtJurisdiction[];
  constituencies: NationalConstituencyRecord[];
  electionCycles: ElectionCycleRecord[];
  documents: DocumentArchiveRecord[];
  newsPipeline: ProcessedNewsPipelineRecord[];
  editorialArticles?: EditorialArticleRecord[];
  mediaPublishers?: MediaPublisherRecord[];
  wikiPoliticianPages?: WikiPoliticianPage[];
  wikiCivicPages?: WikiCivicOrSeatPage[];
}

export interface UniversalSearchStateHit {
  officialCode: string;
  name: string;
  type: StateUtJurisdiction['type'];
  lokSabhaSeats: number;
  assemblySeats: number;
  coverageScore: number;
}

export interface UniversalSearchConstituencyHit {
  id: string;
  name: string;
  stateName: string;
  stateCode: string;
  constituencyType: 'LOK_SABHA' | 'STATE_ASSEMBLY';
  constituencyNumber: number;
  reservationStatus: 'General' | 'SC' | 'ST';
  currentRepresentativeName: string;
  completenessStatus: string;
  deepEncyclopediaId?: string;
}

export interface UniversalSearchPoliticianHit {
  id: string;
  fullName: string;
  hindiName: string;
  currentPartyCode: string;
  currentDesignation: string;
  stateOrNationalAssociation: string;
}

export interface UniversalSearchPartyHit {
  id: string;
  code: string;
  officialName: string;
  hindiName: string;
  status: string;
}

export interface UniversalSearchElectionHit {
  id: string;
  title: string;
  jurisdictionName: string;
  status: string;
  pollingWindow: string;
}

export interface UniversalSearchDocumentHit {
  id: string;
  title: string;
  docType: string;
  jurisdiction: string;
  publicationYear: number;
}

export interface UniversalSearchIntelligenceHit {
  id: string;
  headline: string;
  publisher: string;
  publishedAt: string;
  kind: 'NEWS' | 'HISTORICAL_EVENT';
}

export interface UniversalSearchKnowledgeHit {
  id: string;
  title: string;
  libraryTitle: string;
  entityType: string;
  timePeriod: string;
  geography: string;
  verificationStatus: string;
}

export interface UniversalSearchEditorialHit {
  id: string;
  headline: string;
  authorName: string;
  publishedAt: string;
  contentKind: EditorialArticleRecord['contentKind'];
  deskSection: EditorialArticleRecord['deskSection'];
  stateNames: string[];
}

export interface UniversalSearchPublisherHit {
  id: string;
  publisherName: string;
  country: string;
  stateOrRegion: string;
  language: string;
  category: MediaPublisherRecord['category'];
}

export interface UniversalSearchWikiPageHit {
  id: string;
  title: string;
  subtitle: string;
  entityKind:
    | 'POLITICIAN'
    | 'RAJYA_SABHA_SEAT'
    | 'CITY_MUNICIPAL'
    | 'WARD_PANCHAYAT'
    | 'DISTRICT'
    | 'POLICY_SCHEME'
    | 'COURT_CASE';
  stateName: string;
  dataConfidenceScore: number;
}

export interface UniversalSearchResult {
  query: string;
  expandedTokens: string[];
  states: UniversalSearchStateHit[];
  constituencies: UniversalSearchConstituencyHit[];
  totalConstituencyMatches: number;
  politicians: UniversalSearchPoliticianHit[];
  parties: UniversalSearchPartyHit[];
  elections: UniversalSearchElectionHit[];
  documents: UniversalSearchDocumentHit[];
  intelligence: UniversalSearchIntelligenceHit[];
  knowledgeArticles: UniversalSearchKnowledgeHit[];
  editorialArticles: UniversalSearchEditorialHit[];
  mediaPublishers: UniversalSearchPublisherHit[];
  wikiEncyclopediaPages: UniversalSearchWikiPageHit[];
  totalCount: number;
}

function matchesSearchQuery(
  haystack: string,
  expandedTokens: string[],
  wordParts: string[]
): boolean {
  const normalized = haystack.toLowerCase();
  if (expandedTokens.some((token) => normalized.includes(token))) {
    return true;
  }
  if (wordParts.length > 1 && wordParts.every((part) => normalized.includes(part))) {
    return true;
  }
  return false;
}

function findDeepEncyclopediaId(seat: NationalConstituencyRecord): string | undefined {
  if (seat.constituencyType !== 'LOK_SABHA') return undefined;
  const seatLower = seat.name.toLowerCase();
  const matched = DEEP_CONSTITUENCY_ENCYCLOPEDIA.find(
    (entry) =>
      entry.stateCode === seat.stateCode &&
      (entry.name.toLowerCase() === seatLower ||
        entry.name.toLowerCase().includes(seatLower) ||
        seatLower.includes(entry.name.toLowerCase()))
  );
  return matched?.id;
}

export function runUniversalEiosSearch(
  rawQuery: string,
  dataset: UniversalSearchDataset,
  maxConstituencies = 10
): UniversalSearchResult {
  const query = rawQuery.trim();
  if (!query) {
    return {
      query: '',
      expandedTokens: [],
      states: [],
      constituencies: [],
      totalConstituencyMatches: 0,
      politicians: [],
      parties: [],
      elections: [],
      documents: [],
      intelligence: [],
      knowledgeArticles: [],
      editorialArticles: [],
      mediaPublishers: [],
      wikiEncyclopediaPages: [],
      totalCount: 0,
    };
  }

  const expandedTokens = expandSearchTokensWithAliases(query);
  const queryLower = query.toLowerCase();
  const wordParts = queryLower.split(/\s+/).filter((w) => w.length >= 2);

  const states: UniversalSearchStateHit[] = dataset.jurisdictions
    .filter((j) =>
      matchesSearchQuery(
        `${j.name} ${j.officialCode} ${j.aliases.join(' ')} ${j.type}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 6)
    .map((j) => ({
      officialCode: j.officialCode,
      name: j.name,
      type: j.type,
      lokSabhaSeats: j.lokSabhaSeats,
      assemblySeats: j.assemblySeats,
      coverageScore: j.coverageScore,
    }));

  const matchedConstituencies = dataset.constituencies.filter((c) => {
    const haystack = `${c.name} ${c.id} ${c.stateName} ${c.stateCode} ${c.districtName} ${c.currentRepresentativeName} ${c.currentRepresentativeParty} pc-${c.constituencyNumber} ac-${c.constituencyNumber}`;
    return matchesSearchQuery(haystack, expandedTokens, wordParts);
  });

  // Prioritize primary name prefix/exact hits, then Lok Sabha seats, then higher completeness
  const primaryTokens = expandedTokens.slice(0, 2);
  const scoreNameMatch = (seatName: string) => {
    const lower = seatName.toLowerCase();
    const baseName = lower.replace(/\s*\((sc|st)\)\s*$/i, '').trim();
    if (baseName === queryLower || primaryTokens.includes(baseName)) return 3;
    if (primaryTokens.some((tok) => baseName.startsWith(tok))) return 2;
    if (expandedTokens.includes(baseName)) return 1;
    return 0;
  };

  const sortedConstituencies = [...matchedConstituencies].sort((a, b) => {
    const aScore = scoreNameMatch(a.name);
    const bScore = scoreNameMatch(b.name);
    if (aScore !== bScore) return bScore - aScore;
    const aLs = a.constituencyType === 'LOK_SABHA' ? 1 : 0;
    const bLs = b.constituencyType === 'LOK_SABHA' ? 1 : 0;
    if (aLs !== bLs) return bLs - aLs;
    return b.completenessScorePct - a.completenessScorePct;
  });

  const constituencies: UniversalSearchConstituencyHit[] = sortedConstituencies
    .slice(0, maxConstituencies)
    .map((c) => ({
      id: c.id,
      name: c.name,
      stateName: c.stateName,
      stateCode: c.stateCode,
      constituencyType: c.constituencyType,
      constituencyNumber: c.constituencyNumber,
      reservationStatus: c.reservationStatus,
      currentRepresentativeName: c.currentRepresentativeName,
      completenessStatus: c.completenessStatus,
      deepEncyclopediaId: findDeepEncyclopediaId(c),
    }));

  const politicians: UniversalSearchPoliticianHit[] = POLITICAL_PERSONALITIES_ARCHIVE.filter((p) =>
    matchesSearchQuery(
      `${p.fullName} ${p.hindiName} ${p.currentPartyCode} ${p.currentDesignation} ${p.stateOrNationalAssociation}`,
      expandedTokens,
      wordParts
    )
  )
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      fullName: p.fullName,
      hindiName: p.hindiName,
      currentPartyCode: p.currentPartyCode,
      currentDesignation: p.currentDesignation,
      stateOrNationalAssociation: p.stateOrNationalAssociation,
    }));

  const parties: UniversalSearchPartyHit[] = PARTIES_AND_ALLIANCES_ENCYCLOPEDIA.filter((pt) =>
    matchesSearchQuery(
      `${pt.officialName} ${pt.hindiName} ${pt.code} ${pt.eciRecognitionStatus}`,
      expandedTokens,
      wordParts
    )
  )
    .slice(0, 6)
    .map((pt) => ({
      id: pt.id,
      code: pt.code,
      officialName: pt.officialName,
      hindiName: pt.hindiName,
      status: pt.eciRecognitionStatus,
    }));

  const elections: UniversalSearchElectionHit[] = dataset.electionCycles
    .filter((ec) =>
      matchesSearchQuery(
        `${ec.title} ${ec.jurisdictionName} ${ec.type} ${ec.pollingWindow} ${ec.status}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 5)
    .map((ec) => ({
      id: ec.id,
      title: ec.title,
      jurisdictionName: ec.jurisdictionName,
      status: ec.status,
      pollingWindow: ec.pollingWindow,
    }));

  const documents: UniversalSearchDocumentHit[] = dataset.documents
    .filter((doc) =>
      matchesSearchQuery(
        `${doc.title} ${doc.docType} ${doc.jurisdiction} ${doc.authorOrAuthority} ${doc.publicationYear}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 5)
    .map((doc) => ({
      id: doc.id,
      title: doc.title,
      docType: doc.docType,
      jurisdiction: doc.jurisdiction,
      publicationYear: doc.publicationYear,
    }));

  const newsHits: UniversalSearchIntelligenceHit[] = dataset.newsPipeline
    .filter((n) =>
      matchesSearchQuery(
        `${n.headline} ${n.summary} ${n.publisher} ${n.relatedConstituencies.join(' ')} ${n.relatedPersonalities.join(' ')}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 4)
    .map((n) => ({
      id: n.id,
      headline: n.headline,
      publisher: n.publisher,
      publishedAt: n.publishedAt,
      kind: 'NEWS',
    }));

  const eventHits: UniversalSearchIntelligenceHit[] = HISTORICAL_EVENTS_ENCYCLOPEDIA.filter((ev) =>
    matchesSearchQuery(
      `${ev.title} ${ev.hindiTitle} ${ev.dateAndPeriod}`,
      expandedTokens,
      wordParts
    )
  )
    .slice(0, 3)
    .map((ev) => ({
      id: ev.id,
      headline: ev.title,
      publisher: ev.dateAndPeriod,
      publishedAt: ev.dateAndPeriod,
      kind: 'HISTORICAL_EVENT',
    }));

  const intelligence = [...newsHits, ...eventHits];

  const libraryTitleById = new Map(KNOWLEDGE_LIBRARIES.map((lib) => [lib.id, lib.shortTitle]));
  const knowledgeArticles: UniversalSearchKnowledgeHit[] = KNOWLEDGE_ARTICLES.filter((art) =>
    matchesSearchQuery(
      `${art.title} ${art.hindiTitle || ''} ${art.introduction} ${art.entityType} ${art.timePeriod} ${art.geography} ${art.keyFacts.map((k) => `${k.label} ${k.value}`).join(' ')}`,
      expandedTokens,
      wordParts
    )
  )
    .slice(0, 6)
    .map((art) => ({
      id: art.id,
      title: art.title,
      libraryTitle: libraryTitleById.get(art.libraryId) || 'Knowledge Universe',
      entityType: art.entityType,
      timePeriod: art.timePeriod,
      geography: art.geography,
      verificationStatus: art.verificationStatus,
    }));

  const editorialPool = (dataset.editorialArticles ?? INITIAL_EDITORIAL_ARTICLES).filter(
    isArticlePubliclyVisible
  );
  const editorialArticles: UniversalSearchEditorialHit[] = editorialPool
    .filter((art) =>
      matchesSearchQuery(
        `${art.headline} ${art.subtitle} ${art.authorName} ${art.stateNames.join(' ')} ${art.constituencyCodes.join(' ')} ${art.districts.join(' ')} ${art.partyCodes.join(' ')} ${art.template}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 6)
    .map((art) => ({
      id: art.id,
      headline: art.headline,
      authorName: art.authorName,
      publishedAt: art.publishedAt || art.updatedAt,
      contentKind: art.contentKind,
      deskSection: art.deskSection,
      stateNames: art.stateNames,
    }));

  const publisherPool = dataset.mediaPublishers ?? INITIAL_MEDIA_SOURCE_REGISTER;
  const mediaPublishers: UniversalSearchPublisherHit[] = publisherPool
    .filter((pub) =>
      matchesSearchQuery(
        `${pub.publisherName} ${pub.country} ${pub.stateOrRegion} ${pub.language} ${pub.category} ${pub.topicsCovered.join(' ')}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 6)
    .map((pub) => ({
      id: pub.id,
      publisherName: pub.publisherName,
      country: pub.country,
      stateOrRegion: pub.stateOrRegion,
      language: pub.language,
      category: pub.category,
    }));

  const wikiPolPool = (dataset.wikiPoliticianPages ?? INITIAL_WIKI_POLITICIAN_PAGES).filter(
    (p) => p.qaStatus === 'QA_APPROVED'
  );
  const wikiCivicPool = (dataset.wikiCivicPages ?? INITIAL_WIKI_CIVIC_AND_SEAT_PAGES).filter(
    (c) => c.qaStatus === 'QA_APPROVED'
  );

  const wikiPolHits: UniversalSearchWikiPageHit[] = wikiPolPool
    .filter((p) =>
      matchesSearchQuery(
        `${p.fullName} ${p.aliases.join(' ')} ${p.currentPosition} ${p.currentConstituency} ${p.currentParty} ${p.stateName}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 4)
    .map((p) => ({
      id: p.id,
      title: p.fullName,
      subtitle: `${p.currentPosition} · ${p.currentParty}`,
      entityKind: 'POLITICIAN',
      stateName: p.stateName,
      dataConfidenceScore: p.dataConfidenceScore,
    }));

  const wikiCivicHits: UniversalSearchWikiPageHit[] = wikiCivicPool
    .filter((c) =>
      matchesSearchQuery(
        `${c.title} ${c.subtitle} ${c.stateName} ${c.districtName} ${c.seatOrBodyType} ${c.entityKind} ${c.constituenciesAndWardsWithin.join(' ')}`,
        expandedTokens,
        wordParts
      )
    )
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      entityKind: c.entityKind,
      stateName: c.stateName,
      dataConfidenceScore: c.dataConfidenceScore,
    }));

  const wikiEncyclopediaPages = [...wikiCivicHits, ...wikiPolHits];

  const totalCount =
    states.length +
    matchedConstituencies.length +
    politicians.length +
    parties.length +
    elections.length +
    documents.length +
    intelligence.length +
    knowledgeArticles.length +
    editorialArticles.length +
    mediaPublishers.length +
    wikiEncyclopediaPages.length;

  return {
    query,
    expandedTokens,
    states,
    constituencies,
    totalConstituencyMatches: matchedConstituencies.length,
    politicians,
    parties,
    elections,
    documents,
    intelligence,
    knowledgeArticles,
    editorialArticles,
    mediaPublishers,
    wikiEncyclopediaPages,
    totalCount,
  };
}
