/**
 * EIOS — NewsAPI.org Pure Server-Side Adapter
 * Builds strictly allowlisted NewsAPI.org query URLs (API key is ALWAYS passed via
 * server-side X-Api-Key header, never in query parameters) and normalizes/sanitizes
 * untrusted external article payloads before EIOS classification & entity linking.
 */

import type { RawInternetNewsItem } from './eiosEngine';
import { sanitizeExternalHttpUrl } from './serverSecurityGuards';

export type NewsApiSortBy = 'publishedAt' | 'relevancy' | 'popularity';

const ALLOWED_SORT_BY: ReadonlySet<NewsApiSortBy> = new Set([
  'publishedAt',
  'relevancy',
  'popularity',
]);

const ALLOWED_LANGUAGES: ReadonlySet<string> = new Set(['en', 'hi']);

export interface NewsApiQueryOptions {
  query: string;
  sortBy?: string;
  language?: string;
  pageSize?: number;
}

/**
 * Constructs a strictly bounded NewsAPI.org /v2/everything URL.
 * Never embeds API keys in URL query parameters.
 */
export function buildNewsApiEverythingUrl(options: NewsApiQueryOptions): string {
  const baseQuery = options.query.trim().slice(0, 200);
  const contextualQuery = /india|election|eci|lok sabha|parliament|vidhan sabha|modi|rahul|uttar pradesh|varanasi|bijnor|machhlishahr/i.test(
    baseQuery
  )
    ? baseQuery
    : `${baseQuery} India election OR politics`;

  const sortBy: NewsApiSortBy = ALLOWED_SORT_BY.has(options.sortBy as NewsApiSortBy)
    ? (options.sortBy as NewsApiSortBy)
    : 'publishedAt';

  const rawPageSize = Number(options.pageSize ?? 8);
  const pageSize = Number.isFinite(rawPageSize)
    ? Math.max(1, Math.min(20, Math.round(rawPageSize)))
    : 8;

  const url = new URL('https://newsapi.org/v2/everything');
  url.searchParams.set('q', contextualQuery.slice(0, 320));
  url.searchParams.set('sortBy', sortBy);
  url.searchParams.set('pageSize', String(pageSize));
  if (options.language && ALLOWED_LANGUAGES.has(options.language.toLowerCase())) {
    url.searchParams.set('language', options.language.toLowerCase());
  } else {
    url.searchParams.set('language', 'en');
  }
  return url.toString();
}

interface RawNewsApiArticleShape {
  source?: { id?: string | null; name?: unknown } | null;
  author?: unknown;
  title?: unknown;
  description?: unknown;
  url?: unknown;
  publishedAt?: unknown;
  content?: unknown;
}

/**
 * Normalizes untrusted JSON returned by NewsAPI.org into sanitized RawInternetNewsItem entries.
 * Drops "[Removed]" placeholders, empty headlines, and non-http(s) URLs.
 */
export function normalizeNewsApiPayload(
  payload: unknown,
  discoveredAtIso: string,
  language = 'English'
): RawInternetNewsItem[] {
  if (!payload || typeof payload !== 'object') return [];
  const obj = payload as { status?: unknown; articles?: unknown };
  if (obj.status !== 'ok' || !Array.isArray(obj.articles)) return [];

  const normalized: RawInternetNewsItem[] = [];

  for (const rawEntry of obj.articles.slice(0, 20)) {
    if (!rawEntry || typeof rawEntry !== 'object') continue;
    const art = rawEntry as RawNewsApiArticleShape;

    const headline = typeof art.title === 'string' ? art.title.trim() : '';
    if (!headline || headline === '[Removed]' || headline.length < 10) continue;

    const safeUrl = sanitizeExternalHttpUrl(art.url);
    if (!safeUrl) continue;

    const rawDesc =
      typeof art.description === 'string' && art.description.trim()
        ? art.description.trim()
        : typeof art.content === 'string' && art.content.trim()
        ? art.content.replace(/\[\+\d+\s+chars\]$/i, '').trim()
        : '';

    const publisher =
      typeof art.source?.name === 'string' && art.source.name.trim()
        ? art.source.name.trim().slice(0, 120)
        : 'NewsAPI Verified Publisher';

    const author =
      typeof art.author === 'string' && art.author.trim()
        ? art.author.trim().slice(0, 120)
        : `${publisher} Desk`;

    const parsedDate =
      typeof art.publishedAt === 'string' ? new Date(art.publishedAt) : new Date(discoveredAtIso);
    const publishedAt = !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toISOString()
      : discoveredAtIso;

    normalized.push({
      headline: headline.slice(0, 260),
      summary: (
        rawDesc ||
        `Live NewsAPI.org dispatch published by ${publisher}. Subject to EIOS statutory corroboration rules.`
      ).slice(0, 500),
      publisher,
      author,
      originalUrl: safeUrl,
      publishedAt,
      discoveredAt: discoveredAtIso,
      discoveryMethod: 'NEWSAPI_ORG_API',
      language,
    });
  }

  return normalized;
}
