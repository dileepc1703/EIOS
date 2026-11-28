import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { ElectionCycleRecord } from '../domain/eiosTypes';
import {
  buildUpcomingElectionCountdowns,
  selectNextMajorElectionCountdown,
} from '../domain/electionTimelineEngine';

interface ElectionCountdownCardProps {
  electionCycles: ElectionCycleRecord[];
  onOpenElectionsTimeline: () => void;
  onOpenStateDiscovery?: (stateCode: string) => void;
}

export const ElectionCountdownCard: React.FC<ElectionCountdownCardProps> = ({
  electionCycles,
  onOpenElectionsTimeline,
  onOpenStateDiscovery,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const upcomingList = useMemo(
    () => buildUpcomingElectionCountdowns(electionCycles, now),
    [electionCycles, now]
  );

  const primaryMajor = useMemo(
    () => selectNextMajorElectionCountdown(electionCycles, now),
    [electionCycles, now]
  );

  const activeCountdown = useMemo(() => {
    if (selectedCycleId) {
      const found = upcomingList.find((c) => c.cycle.id === selectedCycleId);
      if (found) return found;
    }
    return primaryMajor;
  }, [selectedCycleId, upcomingList, primaryMajor]);

  if (!activeCountdown) {
    return null;
  }

  const canOpenState =
    onOpenStateDiscovery &&
    activeCountdown.cycle.jurisdictionCode.startsWith('S') &&
    !activeCountdown.cycle.jurisdictionCode.includes('-');

  return (
    <section
      aria-label="Next Major Election Countdown"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Election Identification & Schedule Metadata */}
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
            <span className="text-blue-700 dark:text-blue-400 font-semibold">
              {activeCountdown.isMajorCycle
                ? 'Next Major Election Cycle Countdown'
                : 'Upcoming Election Milestone Countdown'}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {activeCountdown.isEstimatedDate
                ? 'Anticipated ECI Window'
                : 'Verified Statutory Schedule'}
            </span>
          </div>

          <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
            {activeCountdown.cycle.title}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300 font-mono">
            <span>{activeCountdown.cycle.jurisdictionName}</span>
            <span aria-hidden="true">·</span>
            <span>{activeCountdown.cycle.constituenciesCount} Constituencies</span>
            <span aria-hidden="true">·</span>
            <span>{activeCountdown.cycle.phasesCount} Phase(s)</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeCountdown.targetMilestoneLabel}: {activeCountdown.targetDateRawText}
            </span>
          </div>
        </div>

        {/* Right: Tabular Countdown Clock */}
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 shrink-0">
          {[
            { label: 'Days', value: String(activeCountdown.daysRemaining) },
            {
              label: 'Hours',
              value: String(activeCountdown.hoursRemaining).padStart(2, '0'),
            },
            {
              label: 'Mins',
              value: String(activeCountdown.minutesRemaining).padStart(2, '0'),
            },
            {
              label: 'Secs',
              value: String(activeCountdown.secondsRemaining).padStart(2, '0'),
            },
          ].map((unit) => (
            <div
              key={unit.label}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 text-center min-w-[68px]"
            >
              <div className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums leading-none">
                {unit.value}
              </div>
              <div className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400 mt-1.5">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar: Switch Between Upcoming Cycles + Deep Links */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mr-1">
            Tracked Upcoming:
          </span>
          {upcomingList.map((item) => {
            const isSelected = item.cycle.id === activeCountdown.cycle.id;
            const shortLabel =
              item.cycle.type === 'STATE_ASSEMBLY'
                ? `${item.cycle.jurisdictionName} Assembly`
                : item.cycle.type === 'MUNICIPAL_CORPORATION'
                ? 'BMC Municipal'
                : item.cycle.type === 'BY_ELECTION_AC'
                ? 'Nov 2026 By-Polls'
                : item.cycle.title.slice(0, 22);
            return (
              <button
                key={item.cycle.id}
                type="button"
                onClick={() => setSelectedCycleId(item.cycle.id)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {shortLabel} ({item.daysRemaining}d)
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {canOpenState && (
            <button
              type="button"
              onClick={() => onOpenStateDiscovery(activeCountdown.cycle.jurisdictionCode)}
              className="font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4"
            >
              Inspect {activeCountdown.cycle.jurisdictionName}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenElectionsTimeline}
            className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Open Interactive Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
