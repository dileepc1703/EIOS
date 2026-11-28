import React from 'react';
import { CheckCircle2, CircleDashed, FileSearch } from 'lucide-react';
import type { ConstituencyDataQualityAssessment } from '../domain/constituencyDataQuality';

interface ConstituencyDataQualityBadgeProps {
  assessment: ConstituencyDataQualityAssessment;
  surface?: 'light' | 'dark';
  compact?: boolean;
}

export const ConstituencyDataQualityBadge: React.FC<ConstituencyDataQualityBadgeProps> = ({
  assessment,
  surface = 'light',
  compact = false,
}) => {
  const toneClasses =
    surface === 'dark'
      ? {
          green: 'bg-[#22c55e]/15 text-[#4ade80] border-[#22c55e]/70',
          orange: 'bg-[#f97316]/15 text-[#fb923c] border-[#f97316]/70',
          grey: 'bg-[#64748b]/20 text-[#cbd5e1] border-[#64748b]/70',
        }
      : {
          green: 'bg-[#22c55e]/10 text-[#15803d] dark:text-[#4ade80] border-[#22c55e]',
          orange: 'bg-[#f97316]/10 text-[#c2410c] dark:text-[#fb923c] border-[#f97316]',
          grey: 'bg-[#64748b]/10 text-[#475569] dark:text-[#cbd5e1] border-[#64748b]',
        };

  const iconToneClasses = {
    green: 'text-[#22c55e]',
    orange: 'text-[#f97316]',
    grey: 'text-[#64748b]',
  };

  const Icon =
    assessment.tone === 'green'
      ? CheckCircle2
      : assessment.tone === 'orange'
      ? FileSearch
      : CircleDashed;

  const badgeText =
    assessment.displayLabel === 'FULLY VERIFIED'
      ? 'FULLY VERIFIED · CORROBORATED'
      : assessment.displayLabel === 'SOURCE FOUND'
      ? 'SOURCE FOUND'
      : 'UNVERIFIED';

  if (compact) {
    return (
      <span
        data-testid="constituency-data-quality-badge"
        data-quality-tier={assessment.tier}
        data-completeness-status={assessment.completenessStatus}
        title={assessment.summaryText}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[10px] font-mono font-semibold whitespace-nowrap shrink-0 ${toneClasses[assessment.tone]}`}
      >
        <Icon className={`w-3 h-3 shrink-0 ${iconToneClasses[assessment.tone]}`} aria-hidden="true" />
        <span>{assessment.displayLabel}</span>
      </span>
    );
  }

  return (
    <div
      data-testid="constituency-data-quality-badge"
      data-quality-tier={assessment.tier}
      data-completeness-status={assessment.completenessStatus}
      title={assessment.summaryText}
      className="flex flex-wrap items-center gap-2 text-xs"
    >
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-mono text-[11px] font-semibold tracking-tight ${toneClasses[assessment.tone]}`}
      >
        <Icon className={`w-3.5 h-3.5 shrink-0 ${iconToneClasses[assessment.tone]}`} aria-hidden="true" />
        <span>Data Quality: {badgeText}</span>
        {assessment.completenessScorePct !== null && (
          <span className="tabular-nums opacity-90">({assessment.completenessScorePct}%)</span>
        )}
      </span>

      <span
        className={`text-[11px] font-mono ${
          surface === 'dark' ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        Registry status: {assessment.completenessStatus}
        {assessment.lastVerifiedDate ? ` · Checked ${assessment.lastVerifiedDate}` : ''}
      </span>
    </div>
  );
};
