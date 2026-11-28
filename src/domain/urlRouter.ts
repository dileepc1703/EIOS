/**
 * EIOS — Shareable Deep-Link URL State Router
 * Synchronizes active section, state, constituency, politician, and Knowledge
 * Universe article selection with browser query parameters so page reloads,
 * bookmarks, and Back/Forward history navigation work deterministically.
 */

import type { PrimarySectionId } from '../components/EiosHomeGateway';

export interface EiosUrlRouteState {
  section: PrimarySectionId;
  stateCode?: string;
  constituencyId?: string;
  personalityId?: string;
  articleId?: string;
}

const VALID_SECTIONS: ReadonlySet<PrimarySectionId> = new Set([
  'home',
  'knowledge',
  'encyclopedia',
  'india',
  'states',
  'constituencies',
  'politicians',
  'parties',
  'parliament',
  'elections',
  'archive',
  'newsroom',
  'intelligence',
  'polls',
  'research',
  'forecasts',
  'methodology',
]);

function sanitizeParam(raw: string | null, maxLen = 80): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLen) return undefined;
  // Allow alphanumeric, hyphens, underscores only
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return undefined;
  return trimmed;
}

/**
 * Parses URL search string (e.g. "?section=knowledge&article=ART-SC-KESAVANANDA-1973")
 * into a safe, validated EiosUrlRouteState.
 */
export function parseEiosUrlSearch(search: string): EiosUrlRouteState {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const rawSection = params.get('section') as PrimarySectionId | null;
  const section: PrimarySectionId =
    rawSection && VALID_SECTIONS.has(rawSection) ? rawSection : 'home';

  return {
    section,
    stateCode: sanitizeParam(params.get('state'), 12),
    constituencyId: sanitizeParam(params.get('seat'), 64),
    personalityId: sanitizeParam(params.get('person'), 64),
    articleId: sanitizeParam(params.get('article'), 80),
  };
}

/**
 * Builds a clean canonical URL search string ("" for Home root, "?section=..." otherwise).
 */
export function buildEiosUrlSearch(route: EiosUrlRouteState): string {
  if (
    route.section === 'home' &&
    !route.stateCode &&
    !route.constituencyId &&
    !route.personalityId &&
    !route.articleId
  ) {
    return '';
  }

  const params = new URLSearchParams();
  params.set('section', route.section);

  if (route.section === 'states' && route.stateCode && route.stateCode !== 'ALL') {
    params.set('state', route.stateCode);
  }
  if (route.section === 'constituencies' && route.constituencyId) {
    params.set('seat', route.constituencyId);
  }
  if (route.section === 'politicians' && route.personalityId) {
    params.set('person', route.personalityId);
  }
  if (
    (route.section === 'knowledge' ||
      route.section === 'parliament' ||
      route.section === 'newsroom' ||
      route.section === 'encyclopedia') &&
    route.articleId
  ) {
    params.set('article', route.articleId);
  }

  return `?${params.toString()}`;
}
