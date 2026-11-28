import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ExternalLink,
  FileText,
  GitBranch,
  History,
  Info,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  getConnectedGraphSubgraph,
  KNOWLEDGE_LIBRARIES,
  KnowledgeVerificationStatus,
  StandardKnowledgeArticle,
} from '../domain/knowledgeUniverseData';

interface StandardKnowledgeArticleViewProps {
  article: StandardKnowledgeArticle;
  onBackToDirectory?: () => void;
  onOpenArticleById: (articleId: string) => void;
  onInspectInGraph?: (articleId: string) => void;
}

function getStatusColorClass(status: KnowledgeVerificationStatus): string {
  switch (status) {
    case 'OFFICIALLY VERIFIED':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'CORROBORATED':
      return 'text-blue-700 dark:text-blue-400';
    case 'SOURCE FOUND':
      return 'text-sky-700 dark:text-sky-400';
    case 'DISPUTED':
      return 'text-amber-700 dark:text-amber-400';
    case 'REJECTED':
      return 'text-red-700 dark:text-red-400';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

const PendingSectionNotice: React.FC<{ label: string; note?: string }> = ({ label, note }) => (
  <div className="bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-3.5 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2.5">
    <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
    <div>
      <span className="font-mono uppercase text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
        Research Pending · {label}
      </span>
      <span>
        {note ||
          'No verified primary record has been indexed for this section yet. EIOS intentionally leaves unverified sections open rather than inserting speculative summaries.'}
      </span>
    </div>
  </div>
);

export const StandardKnowledgeArticleView: React.FC<StandardKnowledgeArticleViewProps> = ({
  article,
  onBackToDirectory,
  onOpenArticleById,
  onInspectInGraph,
}) => {
  const library = useMemo(
    () => KNOWLEDGE_LIBRARIES.find((l) => l.id === article.libraryId),
    [article.libraryId]
  );

  const subgraph = useMemo(() => getConnectedGraphSubgraph(article.id), [article.id]);
  const allEdges = [...subgraph.outgoing, ...subgraph.incoming];

  return (
    <article className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onBackToDirectory && (
          <button
            type="button"
            onClick={onBackToDirectory}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Knowledge Libraries</span>
          </button>
        )}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className={getStatusColorClass(article.verificationStatus)}>
            ● {article.verificationStatus}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-500 dark:text-slate-400">
            Last Reviewed: {article.lastReviewedDate}
          </span>
          {onInspectInGraph && (
            <button
              type="button"
              onClick={() => onInspectInGraph(article.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-sans font-semibold"
            >
              <GitBranch className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>View in Knowledge Graph</span>
            </button>
          )}
        </div>
      </div>

      {/* Article Masthead */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span className="text-blue-700 dark:text-blue-400 font-semibold">
            Library {library?.number ?? '—'} · {library?.title ?? article.libraryId}
          </span>
          <span>·</span>
          <span>Entity: {article.entityType.replace(/_/g, ' ')}</span>
          <span>·</span>
          <span>{article.geography}</span>
        </div>
        <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 leading-tight">
          {article.title}
        </h1>
        {article.hindiTitle && (
          <div className="text-sm text-slate-500 dark:text-slate-400">{article.hindiTitle}</div>
        )}
      </header>

      {/* Wikipedia-Inspired 2-Column Editorial Layout (Left 14 Sections, Right Structured Infobox) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Narrative & Evidence Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Introduction */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2">
              1. Introduction
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {article.introduction}
            </p>
          </section>

          {/* 3. Historical Background */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2">
              3. Historical Background
            </h2>
            {article.historicalBackground ? (
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {article.historicalBackground}
              </p>
            ) : (
              <PendingSectionNotice
                label="Historical Background"
                note={article.sectionPendingNotes?.historicalBackground}
              />
            )}
          </section>

          {/* 4. Timeline */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>4. Chronological Timeline</span>
            </h2>
            {article.timeline.length > 0 ? (
              <ol className="relative border-l border-slate-200 dark:border-slate-700 ml-2 space-y-3.5 pl-5">
                {article.timeline.map((item, idx) => (
                  <li key={`${item.date}-${idx}`} className="relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-700 dark:bg-blue-400 absolute -left-[25px] top-1.5 border-2 border-white dark:border-slate-900" />
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.date}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      {item.event}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <PendingSectionNotice
                label="Timeline"
                note={article.sectionPendingNotes?.timeline}
              />
            )}
          </section>

          {/* 5. Major Developments */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2">
              5. Major Developments
            </h2>
            {article.majorDevelopments.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {article.majorDevelopments.map((dev, i) => (
                  <li key={i}>{dev}</li>
                ))}
              </ul>
            ) : (
              <PendingSectionNotice
                label="Major Developments"
                note={article.sectionPendingNotes?.majorDevelopments}
              />
            )}
          </section>

          {/* 6. Relevant Data & Statistics */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2">
              6. Relevant Data &amp; Statistics
            </h2>
            {article.dataAndStatistics.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Indicator / Metric</th>
                      <th className="py-2.5 px-3">Verified Value</th>
                      <th className="py-2.5 px-3">Statutory / Archival Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {article.dataAndStatistics.map((row) => (
                      <tr key={row.metric}>
                        <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                          {row.metric}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                          {row.value}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                          {row.sourceNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <PendingSectionNotice
                label="Data & Statistics"
                note={article.sectionPendingNotes?.dataAndStatistics}
              />
            )}
          </section>

          {/* 7. Related Entities (Connected Knowledge Graph) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>7. Related Entities (Provenance-Backed Knowledge Graph)</span>
            </h2>
            {allEdges.length > 0 ? (
              <div className="space-y-2.5">
                {allEdges.map((edge) => {
                  const isOutgoing = edge.sourceId === article.id;
                  const targetId = isOutgoing ? edge.targetId : edge.sourceId;
                  const targetLabel = isOutgoing ? edge.targetLabel : edge.sourceLabel;
                  return (
                    <div
                      key={edge.id}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-mono text-[11px] text-blue-700 dark:text-blue-400">
                          {isOutgoing ? 'OUTGOING' : 'INCOMING'} · {edge.relation.replace(/_/g, ' ')}{' '}
                          · Valid: {edge.validFrom}
                          {edge.validTo ? ` → ${edge.validTo}` : ' → Present'}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenArticleById(targetId)}
                          className="font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 inline-flex items-center gap-1"
                        >
                          <span>{targetLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        <div className="text-slate-600 dark:text-slate-400">
                          {edge.provenanceNote}
                        </div>
                      </div>
                      <a
                        href={edge.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[11px] text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <PendingSectionNotice label="Related Entities" />
            )}
          </section>

          {/* 8. Historical Documents */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>8. Historical &amp; Statutory Documents</span>
            </h2>
            {article.historicalDocuments.length > 0 ? (
              <div className="space-y-2.5">
                {article.historicalDocuments.map((doc) => (
                  <div
                    key={doc.title}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {doc.title}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {doc.authority} · {doc.year} · {doc.reuseNote}
                      </div>
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start"
                    >
                      <span>Open Record</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <PendingSectionNotice
                label="Historical Documents"
                note={article.sectionPendingNotes?.historicalDocuments}
              />
            )}
          </section>

          {/* 9. Media & Public Statements */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2">
              9. Media &amp; Public Statements
            </h2>
            {article.mediaAndPublicStatements.length > 0 ? (
              <div className="space-y-3">
                {article.mediaAndPublicStatements.map((stmt, idx) => (
                  <blockquote
                    key={idx}
                    className="border-l-2 border-blue-700 dark:border-blue-400 pl-4 py-1 space-y-1 text-xs"
                  >
                    <div className="font-mono text-[11px] text-slate-500">
                      {stmt.date} · {stmt.speakerOrOutlet}
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 italic">
                      {stmt.summary}
                    </p>
                    <a
                      href={stmt.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      <span>Original Record</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </blockquote>
                ))}
              </div>
            ) : (
              <PendingSectionNotice
                label="Media & Public Statements"
                note={article.sectionPendingNotes?.mediaAndPublicStatements}
              />
            )}
          </section>

          {/* 10. Research & Analysis */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>10. Research &amp; Institutional Analysis</span>
            </h2>
            {article.researchAndAnalysis ? (
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {article.researchAndAnalysis}
              </p>
            ) : (
              <PendingSectionNotice
                label="Research & Analysis"
                note={article.sectionPendingNotes?.researchAndAnalysis}
              />
            )}
          </section>

          {/* 11. Disputed or Unresolved Questions */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>11. Disputed or Unresolved Questions</span>
            </h2>
            {article.disputedOrUnresolvedQuestions.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {article.disputedOrUnresolvedQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            ) : (
              <PendingSectionNotice
                label="Disputed / Unresolved Questions"
                note={
                  article.sectionPendingNotes?.disputedOrUnresolvedQuestions ||
                  'No active factual disputes logged against the primary statutory metadata.'
                }
              />
            )}
          </section>

          {/* 12. Sources & Citations */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>12. Sources &amp; Citations</span>
            </h2>
            <div className="space-y-2.5 text-xs">
              {article.sourcesAndCitations.map((cit) => (
                <div
                  key={cit.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {cit.title}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {cit.publisher} · {cit.publicationDate} · {cit.sourceKind} ·{' '}
                      {cit.copyrightReuseStatus}
                    </div>
                  </div>
                  <a
                    href={cit.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0"
                  >
                    <span>Verify Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* 13 & 14. Last Reviewed Date & Revision History */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              <span>13 &amp; 14. Editorial Review &amp; Revision History</span>
            </h2>
            <div className="font-mono text-xs text-slate-600 dark:text-slate-300">
              Last Reviewed Date: <strong>{article.lastReviewedDate}</strong> · Data Availability:{' '}
              <strong>{article.dataAvailability.replace(/_/g, ' ')}</strong>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {article.revisionHistory.map((rev) => (
                <div key={rev.version} className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <div>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {rev.version}
                    </span>{' '}
                    — <span className="text-slate-700 dark:text-slate-300">{rev.note}</span>
                  </div>
                  <div className="font-mono text-slate-500 shrink-0">
                    {rev.date} · {rev.reviewer}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Rail: Wikipedia-Style Structured Key Facts Infobox (Section 2) */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-100 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <div className="font-mono text-[10px] uppercase text-slate-500">
                2. Structured Key Facts
              </div>
              <div className="font-serif-editorial font-semibold text-base text-slate-900 dark:text-slate-50 mt-0.5">
                {article.title}
              </div>
            </div>
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="px-4 py-2.5 grid grid-cols-5 gap-2">
                <dt className="col-span-2 font-mono text-[11px] text-slate-500">Time Period</dt>
                <dd className="col-span-3 font-medium text-slate-900 dark:text-slate-100">
                  {article.timePeriod}
                </dd>
              </div>
              <div className="px-4 py-2.5 grid grid-cols-5 gap-2">
                <dt className="col-span-2 font-mono text-[11px] text-slate-500">Geography</dt>
                <dd className="col-span-3 font-medium text-slate-900 dark:text-slate-100">
                  {article.geography}
                </dd>
              </div>
              {article.keyFacts.map((fact) => (
                <div key={fact.label} className="px-4 py-2.5 grid grid-cols-5 gap-2">
                  <dt className="col-span-2 font-mono text-[11px] text-slate-500">{fact.label}</dt>
                  <dd className="col-span-3 text-slate-800 dark:text-slate-200 leading-snug">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </article>
  );
};
