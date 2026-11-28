/**
 * EIOS — Constituency Data Quality Resolution Engine
 * Dynamically links Constituency Encyclopedia entities to the live 4,666-seat
 * NationalConstituencyRecord registry and derives canonical Data Quality status
 * badges (CORROBORATED / FULLY VERIFIED, SOURCE FOUND, UNVERIFIED).
 */

import type { DeepConstituencyEncyclopediaRecord } from './eiosEncyclopediaData';
import type {
  CompletenessCategory,
  NationalConstituencyRecord,
} from './nationalConstituencyRegistry';

export type DataQualityTier = 'CORROBORATED' | 'SOURCE FOUND' | 'UNVERIFIED';
export type DataQualityTone = 'green' | 'orange' | 'grey';

export interface ConstituencyDataQualityAssessment {
  tier: DataQualityTier;
  /** Primary display status derived from registry completenessStatus */
  displayLabel: 'FULLY VERIFIED' | 'SOURCE FOUND' | 'UNVERIFIED';
  /** Underlying registry completenessStatus value */
  completenessStatus: CompletenessCategory | 'UNVERIFIED';
  tone: DataQualityTone;
  completenessScorePct: number | null;
  registryRecordId: string | null;
  lastVerifiedDate: string | null;
  summaryText: string;
}

function normalizeConstituencyBaseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s*\((sc|st)\)\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseOfficialSeatNumber(officialCode: string): number | null {
  const pcOrAcMatch = officialCode.match(/(?:PC|AC)[-_\s]?0*(\d+)/i);
  if (pcOrAcMatch) {
    const parsed = Number.parseInt(pcOrAcMatch[1], 10);
    return Number.isNaN(parsed) ? null : parsed;
  }
  const lastDigitsMatch = officialCode.match(/(\d+)(?!.*\d)/);
  if (!lastDigitsMatch) return null;
  const parsed = Number.parseInt(lastDigitsMatch[1], 10);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Resolves the live NationalConstituencyRecord from the domain registry corresponding
 * to a DeepConstituencyEncyclopediaRecord.
 */
export function findRegistryRecordForEncyclopedia(
  encyclopediaSeat: Pick<
    DeepConstituencyEncyclopediaRecord,
    'stateCode' | 'officialCode' | 'name'
  >,
  registry: readonly NationalConstituencyRecord[]
): NationalConstituencyRecord | undefined {
  const seatNum = parseOfficialSeatNumber(encyclopediaSeat.officialCode);

  if (seatNum !== null) {
    const exactByNumber = registry.find(
      (r) =>
        r.constituencyType === 'LOK_SABHA' &&
        r.stateCode === encyclopediaSeat.stateCode &&
        r.constituencyNumber === seatNum
    );
    if (exactByNumber) return exactByNumber;
  }

  const targetBaseName = normalizeConstituencyBaseName(encyclopediaSeat.name);
  return registry.find(
    (r) =>
      r.constituencyType === 'LOK_SABHA' &&
      r.stateCode === encyclopediaSeat.stateCode &&
      normalizeConstituencyBaseName(r.name) === targetBaseName
  );
}

/**
 * Maps a registry record's `completenessStatus` into a standardized, color-coded
 * Data Quality assessment (green = FULLY VERIFIED / CORROBORATED, orange = SOURCE FOUND,
 * grey = UNVERIFIED).
 */
export function assessConstituencyDataQuality(
  registryRecord?: Pick<
    NationalConstituencyRecord,
    'id' | 'completenessStatus' | 'completenessScorePct' | 'lastVerifiedDate'
  > | null
): ConstituencyDataQualityAssessment {
  if (!registryRecord) {
    return {
      tier: 'UNVERIFIED',
      displayLabel: 'UNVERIFIED',
      completenessStatus: 'UNVERIFIED',
      tone: 'grey',
      completenessScorePct: null,
      registryRecordId: null,
      lastVerifiedDate: null,
      summaryText: 'No matching domain registry record located; pending statutory ECI verification.',
    };
  }

  const status = registryRecord.completenessStatus;
  const score =
    typeof registryRecord.completenessScorePct === 'number'
      ? Math.max(0, Math.min(100, Math.round(registryRecord.completenessScorePct)))
      : null;

  if (status === 'FULLY VERIFIED') {
    return {
      tier: 'CORROBORATED',
      displayLabel: 'FULLY VERIFIED',
      completenessStatus: status,
      tone: 'green',
      completenessScorePct: score,
      registryRecordId: registryRecord.id,
      lastVerifiedDate: registryRecord.lastVerifiedDate || null,
      summaryText:
        'Corroborated across primary ECI Form 20/21E returns, representative profiles, and verified ground intelligence.',
    };
  }

  if (
    status === 'ANALYTICALLY READY' ||
    status === 'CURRENT INTELLIGENCE AVAILABLE' ||
    status === 'POLITICIAN DATA AVAILABLE' ||
    status === 'HISTORICAL DATA AVAILABLE'
  ) {
    return {
      tier: 'SOURCE FOUND',
      displayLabel: 'SOURCE FOUND',
      completenessStatus: status,
      tone: 'orange',
      completenessScorePct: score,
      registryRecordId: registryRecord.id,
      lastVerifiedDate: registryRecord.lastVerifiedDate || null,
      summaryText: `Registry source catalogued (${status}); remaining statutory verification modules in progress.`,
    };
  }

  return {
    tier: 'UNVERIFIED',
    displayLabel: 'UNVERIFIED',
    completenessStatus: status,
    tone: 'grey',
    completenessScorePct: score,
    registryRecordId: registryRecord.id,
    lastVerifiedDate: registryRecord.lastVerifiedDate || null,
    summaryText: `Baseline constituency record (${status}); awaiting primary ECI Form 20/21E source verification.`,
  };
}
