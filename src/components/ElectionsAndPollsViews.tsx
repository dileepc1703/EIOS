import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  ExternalLink,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { ElectionCycleRecord, SocialVsGroundTraceItem } from '../domain/eiosTypes';
import {
  EiosCitationStrip,
  EiosPageHeader,
  EiosSectionHeader,
  EiosStateNotice,
} from '../design-system/EiosPrimitives';
import { ElectionTimelineD3 } from './ElectionTimelineD3';

interface ElectionsArchiveViewProps {
  electionCycles: ElectionCycleRecord[];
  asOfTimestamp: string;
  onOpenStateDiscovery: (stateCode: string) => void;
}

export const ElectionsArchiveView: React.FC<ElectionsArchiveViewProps> = ({
  electionCycles,
  asOfTimestamp,
  onOpenStateDiscovery,
}) => {
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'LOK_SABHA' | 'STATE_ASSEMBLY' | 'OTHER'>(
    'ALL'
  );

  const filteredCycles = useMemo(() => {
    return electionCycles.filter((ec) => {
      if (typeFilter === 'ALL') return true;
      if (typeFilter === 'LOK_SABHA') return ec.type === 'LOK_SABHA';
      if (typeFilter === 'STATE_ASSEMBLY')
        return ec.type === 'STATE_ASSEMBLY' || ec.type === 'UT_ASSEMBLY';
      return (
        ec.type !== 'LOK_SABHA' &&
        ec.type !== 'STATE_ASSEMBLY' &&
        ec.type !== 'UT_ASSEMBLY'
      );
    });
  }, [electionCycles, typeFilter]);

  return (
    <div className="space-y-8">
      <EiosPageHeader
        kicker="Electoral Calendar & Statutory Archive"
        title="Elections in India"
        subtitle="Tracked Lok Sabha General Elections, State Legislative Assembly elections, by-elections, and local-body schedules with official ECI/SEC notification links and Model Code of Conduct windows."
        metadataLine={`${electionCycles.length} Registered Election Cycles · Authoritative ECI & SEC Schedule Records`}
      />

      {/* Interactive Horizontal D3.js Election Timeline */}
      <ElectionTimelineD3
        electionCycles={electionCycles}
        onSelectStateCode={onOpenStateDiscovery}
      />

      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs w-fit">
        {(
          [
            { id: 'ALL', label: `All Cycles (${electionCycles.length})` },
            { id: 'LOK_SABHA', label: 'Lok Sabha' },
            { id: 'STATE_ASSEMBLY', label: 'State & UT Assemblies' },
            { id: 'OTHER', label: 'By-Elections & Local Bodies' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTypeFilter(tab.id)}
            className={`px-3 py-1.5 rounded font-semibold transition-colors ${
              typeFilter === tab.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredCycles.map((ec) => (
          <article
            key={ec.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
                  {ec.administeringAuthority} · {ec.type.replace(/_/g, ' ')} · Status:{' '}
                  <span className="text-slate-900 dark:text-slate-100 font-semibold">
                    {ec.status.toUpperCase()}
                  </span>
                </div>
                <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
                  {ec.title}
                </h2>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Jurisdiction: <strong>{ec.jurisdictionName}</strong> ·{' '}
                  <span className="font-mono tabular-nums">{ec.constituenciesCount}</span>{' '}
                  constituencies · {ec.phasesCount} phase(s)
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {ec.jurisdictionCode !== 'IN' && (
                  <button
                    type="button"
                    onClick={() => onOpenStateDiscovery(ec.jurisdictionCode)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/40"
                  >
                    <span>Explore {ec.jurisdictionName}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <a
                  href={ec.officialNoticeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span>Official Notice</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">Notification</div>
                <div className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {ec.notificationDate}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  Polling Window
                </div>
                <div className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {ec.pollingWindow}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">Counting Date</div>
                <div className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {ec.countingDate}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">MCC Window</div>
                <div className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {ec.mccPeriod}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <EiosCitationStrip
        sourceLabel="Election Commission of India Press Notes & State Election Commissions"
        sourceUrl="https://www.eci.gov.in/"
        asOfDate={asOfTimestamp.slice(0, 10)}
      />
    </div>
  );
};

interface OpinionPollReferenceRecord {
  id: string;
  agency: string;
  studyTitle: string;
  scope: string;
  fieldworkWindow: string;
  sampleSize: string;
  methodology: string;
  marginOfError: string;
  sponsorOrPublisher: string;
  historicalCalibrationNote: string;
  sourceUrl: string;
}

const VERIFIED_POLL_ARCHIVES: OpinionPollReferenceRecord[] = [
  {
    id: 'POLL-CSDS-NES-2024',
    agency: 'CSDS-Lokniti',
    studyTitle: 'National Election Study (NES) 2024 Post-Poll Survey',
    scope: 'All India (23 States · Probability Sample)',
    fieldworkWindow: 'April–June 2024 (Post-Polling Phase-Wise)',
    sampleSize: '19,828 respondents across 199 parliamentary constituencies',
    methodology: 'Multi-stage stratified random sampling; face-to-face interviews using structured questionnaire',
    marginOfError: '±1.2% national vote-share estimate (higher at state level)',
    sponsorOrPublisher: 'Lokniti Programme for Comparative Democracy, CSDS / The Hindu',
    historicalCalibrationNote:
      'Academic benchmark study; publishes full questionnaire, sampling design, and post-election issue salience rather than seat-call headlines.',
    sourceUrl: 'https://www.lokniti.org/',
  },
  {
    id: 'POLL-MOTN-2024-2026',
    agency: 'CVoter / India Today Mood of the Nation',
    studyTitle: 'Mood of the Nation (Bi-Annual National Tracking Series)',
    scope: 'All 543 Lok Sabha Constituencies (CATI Tracker)',
    fieldworkWindow: 'Bi-annual tracking waves (January & August cycles)',
    sampleSize: 'Approx. 35,000–54,000 CATI interviews + long-term rolling baseline',
    methodology: 'Computer-Assisted Telephone Interviewing (CATI) weighted to Census demography',
    marginOfError: '±3% national macro-level; ±5% sub-regional breakdowns',
    sponsorOrPublisher: 'India Today Group / CVoter Foundation',
    historicalCalibrationNote:
      'Useful for directional trend tracking across waves; telephone sampling requires demographic weighting scrutiny in rural segments.',
    sourceUrl: 'https://www.indiatoday.in/mood-of-the-nation',
  },
  {
    id: 'POLL-AXIS-2024-AUDIT',
    agency: 'Axis My India (Historical Calibration Audit)',
    studyTitle: '2024 Lok Sabha Exit Poll vs. ECI Final Form 21E Variance Audit',
    scope: 'All 543 Lok Sabha Constituencies',
    fieldworkWindow: '19 April – 1 June 2024',
    sampleSize: '5,80,000+ face-to-face exit interviews (agency-reported)',
    methodology: 'Exit polling at selected polling stations with seat-conversion model',
    marginOfError: 'Seat-conversion variance exceeded ±45 seats in Uttar Pradesh & Maharashtra',
    sponsorOrPublisher: 'Publicly broadcast exit poll archived for accuracy calibration',
    historicalCalibrationNote:
      'Archived explicitly to document pollster seat-conversion miss in 2024 General Election and why EIOS never treats exit polls as ground truth.',
    sourceUrl: 'https://results.eci.gov.in/',
  },
];

interface OpinionPollsViewProps {
  traceItems: SocialVsGroundTraceItem[];
  asOfTimestamp: string;
  onNavigateForecasts: () => void;
  onNavigateLiveIntelligence: () => void;
}

export const OpinionPollsView: React.FC<OpinionPollsViewProps> = ({
  traceItems,
  asOfTimestamp,
  onNavigateForecasts,
  onNavigateLiveIntelligence,
}) => {
  return (
    <div className="space-y-8">
      <EiosPageHeader
        kicker="Survey Research & Pollster Calibration"
        title="Opinion Polls Archive"
        subtitle="Transparent archive of published Indian election surveys, academic studies, and pollster accuracy audits. Strictly separated from EIOS independent scenarios and non-representative social media sentiment."
        metadataLine="Epistemic Rule: Published Polls (Tier 7) ≠ Independent EIOS Models ≠ Social Media Discourse (Tier 8)"
      />

      {/* Strict 3-Way Epistemic Separation Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1.5">
          <div className="font-mono text-[11px] uppercase text-blue-700 dark:text-blue-400 font-semibold">
            1. Published Opinion Polls (This Page)
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            External surveys archived only with agency identity, fieldwork dates, sample size,
            sampling method, margin of error, and post-election variance against ECI Form 21E.
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1.5">
          <div className="font-mono text-[11px] uppercase text-emerald-700 dark:text-emerald-400 font-semibold">
            2. Independent EIOS Scenarios
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Deterministic sensitivity simulations anchored in historical booth/constituency results
            and explicit falsifiers — never single-number predictions.
          </p>
          <button
            type="button"
            onClick={onNavigateForecasts}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 pt-1"
          >
            <span>Open Forecasts &amp; Scenarios</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1.5">
          <div className="font-mono text-[11px] uppercase text-amber-700 dark:text-amber-400 font-semibold">
            3. Social Media Discourse (Lead Only)
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {traceItems.length} tracked online narratives strictly reconciled against statutory
            records; never counted as scientific public opinion.
          </p>
          <button
            type="button"
            onClick={onNavigateLiveIntelligence}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 pt-1"
          >
            <span>Open Social vs. Ground Audit</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Poll Archive Table / Cards */}
      <section className="space-y-4">
        <EiosSectionHeader
          title="Archived Survey Methodologies & Historical Calibration Records"
          description="Every published poll entry requires full disclosure of fieldwork window, sample size, sampling design, and post-election calibration."
        />

        <div className="space-y-4">
          {VERIFIED_POLL_ARCHIVES.map((poll) => (
            <article
              key={poll.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
                    {poll.agency} · {poll.scope}
                  </div>
                  <h3 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
                    {poll.studyTitle}
                  </h3>
                </div>
                <a
                  href={poll.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0"
                >
                  <span>Reference</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">Fieldwork</div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {poll.fieldworkWindow}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">Sample Size</div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">{poll.sampleSize}</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">
                    Margin of Error
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {poll.marginOfError}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">
                    Publisher / Sponsor
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {poll.sponsorOrPublisher}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <strong className="text-slate-800 dark:text-slate-200">Methodology:</strong>{' '}
                  {poll.methodology}
                </div>
                <div>
                  <strong className="text-slate-800 dark:text-slate-200">
                    Calibration Audit:
                  </strong>{' '}
                  {poll.historicalCalibrationNote}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <EiosStateNotice
        tone="warning"
        title="RP Act Section 126A Compliance"
        body="EIOS never publishes or disseminates exit polls during restricted polling windows prohibited under Section 126A of the Representation of the People Act, 1951."
      />

      <EiosCitationStrip
        sourceLabel="CSDS-Lokniti, Public Broadcast Poll Archives & ECI Post-Election Audits"
        sourceUrl="https://www.lokniti.org/"
        asOfDate={asOfTimestamp.slice(0, 10)}
      />
    </div>
  );
};
