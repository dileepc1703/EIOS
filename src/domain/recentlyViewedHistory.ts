/**
 * EIOS — Pure Recently Viewed Navigation History & Mobile Quick Search Helpers
 * Persists cross-session user navigation history in localStorage with safe
 * schema validation, recency ordering, deduplication, and quick-filter utilities.
 */

import type { PrimarySectionId } from '../components/EiosHomeGateway';

export type RecentlyViewedKind =
  | 'SECTION'
  | 'STATE'
  | 'CONSTITUENCY'
  | 'POLITICIAN'
  | 'KNOWLEDGE_ARTICLE'
  | 'DISTRICT';

export interface RecentlyViewedItem {
  /** Deterministic unique key (e.g. "STATE:S24", "CONSTITUENCY:PC-UP-MACHHLISHAHR", "SECTION:india") */
  id: string;
  kind: RecentlyViewedKind;
  label: string;
  subtitle: string;
  targetKey: string;
  sectionId: PrimarySectionId;
  viewedAtIso: string;
}

export interface NavigationSectionLink {
  id: PrimarySectionId;
  label: string;
  keywords?: string;
}

export const RECENTLY_VIEWED_STORAGE_KEY = 'eios_recently_viewed_history_v1';
export const DEFAULT_MAX_RECENTLY_VIEWED = 8;

const VALID_KINDS: ReadonlySet<RecentlyViewedKind> = new Set([
  'SECTION',
  'STATE',
  'CONSTITUENCY',
  'POLITICIAN',
  'KNOWLEDGE_ARTICLE',
  'DISTRICT',
]);

const VALID_SECTION_IDS: ReadonlySet<PrimarySectionId> = new Set([
  'home',
  'knowledge',
  'india',
  'states',
  'constituencies',
  'politicians',
  'parties',
  'parliament',
  'elections',
  'archive',
  'intelligence',
  'polls',
  'research',
  'forecasts',
  'methodology',
]);

/**
 * Inserts or promotes an item to the top of the recently viewed history list,
 * deduplicating by `id` and capping total length at `maxItems`.
 */
export function recordRecentlyViewedItem(
  existing: RecentlyViewedItem[],
  nextItem: Omit<RecentlyViewedItem, 'viewedAtIso'> & { viewedAtIso?: string },
  maxItems = DEFAULT_MAX_RECENTLY_VIEWED
): RecentlyViewedItem[] {
  const cleanId = nextItem.id.trim();
  const cleanLabel = nextItem.label.trim();
  if (!cleanId || !cleanLabel) return existing;

  const entry: RecentlyViewedItem = {
    ...nextItem,
    id: cleanId,
    label: cleanLabel,
    subtitle: nextItem.subtitle.trim(),
    viewedAtIso: nextItem.viewedAtIso || new Date().toISOString(),
  };

  const withoutDuplicate = existing.filter((item) => item.id !== cleanId);
  return [entry, ...withoutDuplicate].slice(0, Math.max(1, maxItems));
}

export function removeRecentlyViewedItem(
  existing: RecentlyViewedItem[],
  id: string
): RecentlyViewedItem[] {
  return existing.filter((item) => item.id !== id);
}

/**
 * Safely parses stored JSON into validated `RecentlyViewedItem[]`.
 * Gracefully drops malformed entries or corrupt JSON without throwing.
 */
export function parseRecentlyViewedJson(
  rawJson: string | null | undefined,
  maxItems = DEFAULT_MAX_RECENTLY_VIEWED
): RecentlyViewedItem[] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    const valid: RecentlyViewedItem[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Partial<RecentlyViewedItem>;
      if (
        typeof item.id === 'string' &&
        item.id.trim().length > 0 &&
        typeof item.label === 'string' &&
        item.label.trim().length > 0 &&
        typeof item.targetKey === 'string' &&
        typeof item.viewedAtIso === 'string' &&
        item.kind &&
        VALID_KINDS.has(item.kind) &&
        item.sectionId &&
        VALID_SECTION_IDS.has(item.sectionId) &&
        !seen.has(item.id)
      ) {
        seen.add(item.id);
        valid.push({
          id: item.id,
          kind: item.kind,
          label: item.label,
          subtitle: typeof item.subtitle === 'string' ? item.subtitle : '',
          targetKey: item.targetKey,
          sectionId: item.sectionId,
          viewedAtIso: item.viewedAtIso,
        });
      }
      if (valid.length >= maxItems) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function serializeRecentlyViewed(items: RecentlyViewedItem[]): string {
  return JSON.stringify(items);
}

/**
 * Safe browser localStorage reader/writer for cross-session persistence.
 */
export function loadRecentlyViewedFromStorage(): RecentlyViewedItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    return parseRecentlyViewedJson(window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveRecentlyViewedToStorage(items: RecentlyViewedItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, serializeRecentlyViewed(items));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

/**
 * Filters primary navigation sections for the Mobile Drawer Quick Search.
 */
export function filterNavigationSections(
  sections: NavigationSectionLink[],
  rawQuery: string
): NavigationSectionLink[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return sections;
  return sections.filter(
    (sec) =>
      sec.label.toLowerCase().includes(q) ||
      sec.id.toLowerCase().includes(q) ||
      (sec.keywords && sec.keywords.toLowerCase().includes(q))
  );
}

export function getRecentlyViewedKindLabel(kind: RecentlyViewedKind): string {
  switch (kind) {
    case 'STATE':
      return 'State / UT';
    case 'CONSTITUENCY':
      return 'Constituency';
    case 'POLITICIAN':
      return 'Politician';
    case 'KNOWLEDGE_ARTICLE':
      return 'Encyclopedia';
    case 'DISTRICT':
      return 'District';
    case 'SECTION':
    default:
      return 'Section';
  }
}
