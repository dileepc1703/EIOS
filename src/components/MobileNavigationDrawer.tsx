import React, { useMemo } from 'react';
import { ArrowUpRight, Clock, Search, Trash2, X } from 'lucide-react';
import type { PrimarySectionId } from './EiosHomeGateway';
import type { UniversalSearchResult } from '../domain/universalSearch';
import {
  filterNavigationSections,
  getRecentlyViewedKindLabel,
  NavigationSectionLink,
  RecentlyViewedItem,
} from '../domain/recentlyViewedHistory';

interface MobileNavigationDrawerProps {
  activeSection: PrimarySectionId;
  navigationItems: NavigationSectionLink[];
  query: string;
  onQueryChange: (nextQuery: string) => void;
  searchResults: UniversalSearchResult | null;
  recentlyViewed: RecentlyViewedItem[];
  onNavigateSection: (section: PrimarySectionId) => void;
  onOpenRecentlyViewed: (item: RecentlyViewedItem) => void;
  onRemoveRecentlyViewed: (id: string) => void;
  onClearRecentlyViewed: () => void;
  onOpenState: (stateCode: string) => void;
  onOpenDeepConstituency: (constituencyId: string) => void;
  onOpenRegistryConstituency: (constituencyId: string) => void;
  onOpenPolitician: (personalityId: string) => void;
  onOpenKnowledgeArticle: (articleId: string) => void;
}

export const MobileNavigationDrawer: React.FC<MobileNavigationDrawerProps> = ({
  activeSection,
  navigationItems,
  query,
  onQueryChange,
  searchResults,
  recentlyViewed,
  onNavigateSection,
  onOpenRecentlyViewed,
  onRemoveRecentlyViewed,
  onClearRecentlyViewed,
  onOpenState,
  onOpenDeepConstituency,
  onOpenRegistryConstituency,
  onOpenPolitician,
  onOpenKnowledgeArticle,
}) => {
  const trimmedQuery = query.trim();

  const filteredSections = useMemo(
    () => filterNavigationSections(navigationItems, trimmedQuery),
    [navigationItems, trimmedQuery]
  );

  const hasEntityHits = Boolean(searchResults && searchResults.totalCount > 0);
  const hasAnySearchMatch = filteredSections.length > 0 || hasEntityHits;

  return (
    <nav
      aria-label="Mobile Primary Navigation"
      className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 max-h-[82vh] overflow-y-auto shadow-lg"
    >
      {/* Pinned Quick Search Input */}
      <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-4 pt-3 pb-2.5 border-b border-slate-200 dark:border-slate-800">
        <label htmlFor="mobile-drawer-quick-search" className="sr-only">
          Quick search navigation and records
        </label>
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="mobile-drawer-quick-search"
            type="text"
            aria-label="Quick search navigation and records"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Quick search sections, states, seats, leaders, laws..."
            className="w-full pl-9 pr-9 py-2 text-xs bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-500 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear quick search"
              onClick={() => onQueryChange('')}
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-3 space-y-4">
        {/* Search Results View when user types in Quick Search */}
        {trimmedQuery ? (
          hasAnySearchMatch ? (
            <div className="space-y-4" data-testid="mobile-quick-search-results">
              {filteredSections.length > 0 && (
                <section aria-label="Matching Sections">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Sections ({filteredSections.length})
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {filteredSections.map((item) => {
                      const isActive = activeSection === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onNavigateSection(item.id)}
                          className={`text-left px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                            isActive
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900 font-semibold'
                              : 'border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {searchResults && searchResults.knowledgeArticles.length > 0 && (
                <section aria-label="Matching Knowledge Universe Articles">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-blue-700 dark:text-blue-400 mb-1">
                    Encyclopedia Articles ({searchResults.knowledgeArticles.length})
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                    {searchResults.knowledgeArticles.slice(0, 4).map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => onOpenKnowledgeArticle(art.id)}
                        className="w-full text-left px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {art.title}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {art.libraryTitle} · {art.timePeriod}
                          </div>
                        </div>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {searchResults && searchResults.states.length > 0 && (
                <section aria-label="Matching States and Union Territories">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    States &amp; UTs ({searchResults.states.length})
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                    {searchResults.states.slice(0, 4).map((st) => (
                      <button
                        key={st.officialCode}
                        type="button"
                        onClick={() => onOpenState(st.officialCode)}
                        className="w-full text-left px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {st.name}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {st.officialCode} · {st.lokSabhaSeats} LS · {st.assemblySeats} AC
                          </div>
                        </div>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {searchResults && searchResults.constituencies.length > 0 && (
                <section aria-label="Matching Constituencies">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Constituencies ({searchResults.totalConstituencyMatches})
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                    {searchResults.constituencies.slice(0, 4).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          if (c.deepEncyclopediaId) {
                            onOpenDeepConstituency(c.deepEncyclopediaId);
                          } else {
                            onOpenRegistryConstituency(c.id);
                          }
                        }}
                        className="w-full text-left px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {c.name}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {c.stateName} ·{' '}
                            {c.constituencyType === 'LOK_SABHA' ? 'Lok Sabha' : 'Assembly'}
                          </div>
                        </div>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {searchResults && searchResults.politicians.length > 0 && (
                <section aria-label="Matching Politicians">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Politicians ({searchResults.politicians.length})
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                    {searchResults.politicians.slice(0, 4).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onOpenPolitician(p.id)}
                        className="w-full text-left px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {p.fullName}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {p.currentPartyCode} · {p.currentDesignation}
                          </div>
                        </div>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {searchResults &&
                (searchResults.parties.length > 0 || searchResults.elections.length > 0) && (
                  <section aria-label="Matching Parties and Elections">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                      Parties &amp; Elections (
                      {searchResults.parties.length + searchResults.elections.length})
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                      {searchResults.parties.slice(0, 2).map((pt) => (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => onNavigateSection('parties')}
                          className="w-full text-left px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2"
                        >
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {pt.officialName} ({pt.code})
                          </span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                      {searchResults.elections.slice(0, 2).map((ec) => (
                        <button
                          key={ec.id}
                          type="button"
                          onClick={() => onNavigateSection('elections')}
                          className="w-full text-left px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2"
                        >
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {ec.title}
                          </span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </section>
                )}
            </div>
          ) : (
            <div className="py-6 px-3 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-md text-xs text-slate-500 dark:text-slate-400">
              No sections or records match &ldquo;{trimmedQuery}&rdquo;. Try a state, constituency,
              leader, or landmark judgment.
            </div>
          )
        ) : (
          <>
            {/* Persisted Recently Viewed History */}
            <section aria-label="Recently Viewed" data-testid="mobile-recently-viewed">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  <span>
                    Recently Viewed{recentlyViewed.length > 0 ? ` (${recentlyViewed.length})` : ''}
                  </span>
                </div>
                {recentlyViewed.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRecentlyViewed}
                    aria-label="Clear recently viewed history"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {recentlyViewed.length === 0 ? (
                <div className="px-3 py-2.5 rounded-md border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Sections, states, constituencies, politicians, and encyclopedia articles you open
                  will appear here and stay saved across sessions.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden bg-slate-50/40 dark:bg-slate-950/40">
                  {recentlyViewed.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-1 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenRecentlyViewed(item)}
                        className="flex-1 min-w-0 text-left px-3 py-2"
                      >
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {item.label}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {getRecentlyViewedKindLabel(item.kind)}
                          {item.subtitle ? ` · ${item.subtitle}` : ''}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveRecentlyViewed(item.id)}
                        aria-label={`Remove ${item.label} from recently viewed`}
                        className="p-2 mr-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Primary Sections Grid */}
            <section aria-label="All Sections">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                All Sections ({navigationItems.length})
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {navigationItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigateSection(item.id)}
                      className={`text-left px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900 font-semibold'
                          : 'border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </nav>
  );
};
