/**
 * EIOS — Pure Recent Universal Search Queries Manager
 * Stores and manages the last 5 user search queries in localStorage for instant
 * re-access to frequently searched constituencies, states, and politicians.
 */

export const RECENT_SEARCH_QUERIES_STORAGE_KEY = 'eios_universal_recent_search_queries_v1';
export const MAX_RECENT_SEARCH_QUERIES = 5;

/**
 * Records a user search query at the top of the recency list, deduplicating
 * case-insensitively and capping to `maxItems` (default 5).
 */
export function recordRecentSearchQuery(
  existing: readonly string[],
  rawQuery: string,
  maxItems = MAX_RECENT_SEARCH_QUERIES
): string[] {
  const normalized = rawQuery.replace(/\s+/g, ' ').trim();
  if (normalized.length < 2) {
    return [...existing];
  }

  const lower = normalized.toLowerCase();
  const deduped = existing.filter((q) => q.trim().toLowerCase() !== lower);
  return [normalized, ...deduped].slice(0, Math.max(1, maxItems));
}

/**
 * Removes a single query from the recent searches list (case-insensitive).
 */
export function removeRecentSearchQuery(
  existing: readonly string[],
  queryToRemove: string
): string[] {
  const target = queryToRemove.trim().toLowerCase();
  return existing.filter((q) => q.trim().toLowerCase() !== target);
}

/**
 * Safely parses stored JSON into a validated, deduplicated string[] capped at `maxItems`.
 */
export function parseRecentSearchQueriesJson(
  rawJson: string | null | undefined,
  maxItems = MAX_RECENT_SEARCH_QUERIES
): string[] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const valid: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      const cleaned = item.replace(/\s+/g, ' ').trim();
      if (cleaned.length < 2 || cleaned.length > 120) continue;
      const lower = cleaned.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      valid.push(cleaned);
      if (valid.length >= maxItems) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function loadRecentSearchQueriesFromStorage(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    return parseRecentSearchQueriesJson(
      window.localStorage.getItem(RECENT_SEARCH_QUERIES_STORAGE_KEY)
    );
  } catch {
    return [];
  }
}

export function saveRecentSearchQueriesToStorage(queries: readonly string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      RECENT_SEARCH_QUERIES_STORAGE_KEY,
      JSON.stringify(queries.slice(0, MAX_RECENT_SEARCH_QUERIES))
    );
  } catch {
    // Ignore browser storage quota or privacy-mode restrictions
  }
}
