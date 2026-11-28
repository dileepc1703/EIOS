import React from 'react';
import { ChevronRight, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import {
  ConstituencyModuleValidationStatus,
  resolveValidationModuleValue,
} from '../domain/nationalConstituencyRegistry';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

export const EiosBreadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  if (items.length === 0) return null;
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0" />
            )}
            {item.onClick && !isLast ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors font-medium"
              >
                {item.label}
              </button>
            ) : (
              <span
                className={
                  isLast
                    ? 'font-semibold text-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export interface EiosPageHeaderProps {
  kicker?: string;
  title: string;
  subtitle: string;
  metadataLine?: string;
  actions?: React.ReactNode;
}

export const EiosPageHeader: React.FC<EiosPageHeaderProps> = ({
  kicker,
  title,
  subtitle,
  metadataLine,
  actions,
}) => (
  <header className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
    <div className="space-y-2 max-w-3xl">
      {kicker && (
        <div className="font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-semibold">
          {kicker}
        </div>
      )}
      <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 leading-tight">
        {title}
      </h1>
      <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
        {subtitle}
      </p>
      {metadataLine && (
        <div className="pt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
          {metadataLine}
        </div>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </header>
);

export const EiosSectionHeader: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
    <div>
      <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
        {title}
      </h2>
      {description && (
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {description}
        </p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const EiosCitationStrip: React.FC<{
  sourceLabel: string;
  sourceUrl?: string;
  asOfDate: string;
  epistemicNote?: string;
}> = ({ sourceLabel, sourceUrl, asOfDate, epistemicNote }) => (
  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
    <div className="flex flex-wrap items-center gap-2">
      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
      <span>
        Source: <strong className="font-medium text-slate-700 dark:text-slate-200">{sourceLabel}</strong>
      </span>
      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline"
        >
          <span>Official Portal</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      )}
      {epistemicNote && (
        <>
          <span aria-hidden="true">·</span>
          <span>{epistemicNote}</span>
        </>
      )}
    </div>
    <span className="font-mono tabular-nums text-[11px]">As of {asOfDate}</span>
  </div>
);

export const EiosStateNotice: React.FC<{
  tone?: 'neutral' | 'warning' | 'verified';
  title: string;
  body: string;
}> = ({ tone = 'neutral', title, body }) => {
  const styles =
    tone === 'warning'
      ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-100'
      : tone === 'verified'
      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-950 dark:text-emerald-100'
      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200';

  return (
    <div className={`rounded-lg border px-4 py-3 text-xs leading-relaxed flex items-start gap-2.5 ${styles}`}>
      <Info className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
      <div>
        <span className="font-semibold">{title}: </span>
        <span className="opacity-90">{body}</span>
      </div>
    </div>
  );
};

export const EiosValidationIndicators: React.FC<{
  validation: ConstituencyModuleValidationStatus;
}> = ({ validation }) => {
  const modules = [
    {
      key: 'H',
      label: 'History',
      resolved: resolveValidationModuleValue(
        validation.history,
        validation.historyScorePct,
        validation.History
      ),
    },
    {
      key: 'P',
      label: 'Politician',
      resolved: resolveValidationModuleValue(
        validation.politician,
        validation.politicianScorePct,
        validation.Politician
      ),
    },
    {
      key: 'I',
      label: 'Intelligence',
      resolved: resolveValidationModuleValue(
        validation.intelligence,
        validation.intelligenceScorePct,
        validation.Intelligence
      ),
    },
  ];

  return (
    <div className="inline-flex items-center gap-2 font-mono text-[11px] tabular-nums">
      {modules.map((m) => {
        const dotColor =
          m.resolved.colorStatus === 'VERIFIED_GREEN'
            ? 'bg-emerald-600 dark:bg-emerald-400'
            : m.resolved.colorStatus === 'IN_PROGRESS_AMBER'
            ? 'bg-amber-500 dark:bg-amber-400'
            : 'bg-rose-600 dark:bg-rose-400';
        const textColor =
          m.resolved.colorStatus === 'VERIFIED_GREEN'
            ? 'text-emerald-800 dark:text-emerald-300'
            : m.resolved.colorStatus === 'IN_PROGRESS_AMBER'
            ? 'text-amber-800 dark:text-amber-300'
            : 'text-rose-800 dark:text-rose-300';
        return (
          <span
            key={m.key}
            title={`${m.label}: ${m.resolved.progressPct}% (${m.resolved.statusFlag})`}
            className={`inline-flex items-center gap-1 ${textColor}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} aria-hidden="true" />
            <span>
              {m.key}:{m.resolved.progressPct}%
            </span>
          </span>
        );
      })}
    </div>
  );
};
