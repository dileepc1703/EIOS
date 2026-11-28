/**
 * EIOS — Pure Election Timeline & Countdown Computation Engine
 * Parses statutory ISO dates, multi-date polling windows, and anticipated month-year strings
 * from ElectionCycleRecord[] into deterministic D3 timeline tracks and live countdown targets.
 */

import { ElectionCycleRecord, ElectionTypeCode } from './eiosTypes';

export interface ParsedDateResult {
  date: Date | null;
  isEstimated: boolean;
}

export interface TimelinePhaseMilestone {
  id: string;
  label: 'Notification' | 'Nominations' | 'Scrutiny' | 'Withdrawal' | 'Polling Start' | 'Polling End' | 'Counting' | 'Result';
  rawText: string;
  date: Date;
  isEstimated: boolean;
}

export interface TimelineCycleTrack {
  cycle: ElectionCycleRecord;
  startDate: Date;
  endDate: Date;
  pollingStartDate: Date | null;
  pollingEndDate: Date | null;
  isEstimatedWindow: boolean;
  temporalBucket: 'HISTORICAL' | 'ACTIVE' | 'UPCOMING';
  milestones: TimelinePhaseMilestone[];
}

export interface ElectionCountdownSummary {
  cycle: ElectionCycleRecord;
  targetDate: Date;
  targetMilestoneLabel: string;
  targetDateRawText: string;
  isEstimatedDate: boolean;
  isMajorCycle: boolean;
  totalMillisecondsRemaining: number;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const MAJOR_ELECTION_TYPES: ReadonlySet<ElectionTypeCode> = new Set([
  'LOK_SABHA',
  'STATE_ASSEMBLY',
  'UT_ASSEMBLY',
]);

export function isMajorElectionCycle(type: ElectionTypeCode): boolean {
  return MAJOR_ELECTION_TYPES.has(type);
}

/**
 * Parses ISO dates ("2026-12-08"), ranges ("2024-04-19 to 2024-06-01"),
 * or anticipated month-year strings ("Anticipated Feb–Mar 2027", "Anticipated Jan 2027")
 * into deterministic UTC dates.
 */
export function parseElectionDateToUtc(
  rawText: string | undefined,
  bound: 'start' | 'end' = 'start'
): ParsedDateResult {
  if (!rawText) return { date: null, isEstimated: false };
  const text = rawText.trim();
  if (!text || /^tbd/i.test(text) || /^not /i.test(text)) {
    return { date: null, isEstimated: false };
  }

  // 1. Exact ISO date(s) YYYY-MM-DD (handles single date or "YYYY-MM-DD to YYYY-MM-DD")
  const isoMatches = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/g);
  if (isoMatches && isoMatches.length > 0) {
    const picked = bound === 'end' ? isoMatches[isoMatches.length - 1] : isoMatches[0];
    const [y, m, d] = picked.split('-').map(Number);
    return {
      date: new Date(Date.UTC(y, m - 1, d, 3, 30, 0)), // 09:00 IST (03:30 UTC)
      isEstimated: /anticipated|est|tentative/i.test(text),
    };
  }

  // 2. Month name(s) + 4-digit year (e.g., "Anticipated Feb–Mar 2027", "Anticipated Jan 2027")
  const yearMatch = text.match(/\b(20\d{2}|19\d{2})\b/);
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    const monthTokens = text
      .toLowerCase()
      .match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/g);

    if (monthTokens && monthTokens.length > 0) {
      const monthIndex =
        bound === 'end'
          ? MONTH_MAP[monthTokens[monthTokens.length - 1]]
          : MONTH_MAP[monthTokens[0]];
      const dayOfMonth = bound === 'end' ? 25 : 15;
      return {
        date: new Date(Date.UTC(year, monthIndex, dayOfMonth, 3, 30, 0)),
        isEstimated: true,
      };
    }

    // Fallback: year only
    return {
      date: new Date(Date.UTC(year, bound === 'end' ? 11 : 0, 15, 3, 30, 0)),
      isEstimated: true,
    };
  }

  return { date: null, isEstimated: false };
}

export function buildElectionTimelineTracks(
  cycles: ElectionCycleRecord[],
  referenceNow: Date = new Date()
): TimelineCycleTrack[] {
  const nowMs = referenceNow.getTime();
  const tracks: TimelineCycleTrack[] = [];

  for (const cycle of cycles) {
    const notif = parseElectionDateToUtc(cycle.notificationDate, 'start');
    const nom = parseElectionDateToUtc(cycle.nominationDeadline, 'end');
    const scrutiny = parseElectionDateToUtc(cycle.scrutinyDate, 'start');
    const withdrawal = parseElectionDateToUtc(cycle.withdrawalDate, 'start');
    const pollStart = parseElectionDateToUtc(cycle.pollingWindow, 'start');
    const pollEnd = parseElectionDateToUtc(cycle.pollingWindow, 'end');
    const counting = parseElectionDateToUtc(cycle.countingDate, 'start');
    const result = parseElectionDateToUtc(cycle.resultDate, 'end');

    const milestones: TimelinePhaseMilestone[] = [];
    if (notif.date) {
      milestones.push({
        id: `${cycle.id}-notif`,
        label: 'Notification',
        rawText: cycle.notificationDate,
        date: notif.date,
        isEstimated: notif.isEstimated,
      });
    }
    if (nom.date) {
      milestones.push({
        id: `${cycle.id}-nom`,
        label: 'Nominations',
        rawText: cycle.nominationDeadline,
        date: nom.date,
        isEstimated: nom.isEstimated,
      });
    }
    if (scrutiny.date) {
      milestones.push({
        id: `${cycle.id}-scrutiny`,
        label: 'Scrutiny',
        rawText: cycle.scrutinyDate,
        date: scrutiny.date,
        isEstimated: scrutiny.isEstimated,
      });
    }
    if (withdrawal.date) {
      milestones.push({
        id: `${cycle.id}-withdrawal`,
        label: 'Withdrawal',
        rawText: cycle.withdrawalDate,
        date: withdrawal.date,
        isEstimated: withdrawal.isEstimated,
      });
    }
    if (pollStart.date) {
      milestones.push({
        id: `${cycle.id}-poll-start`,
        label: 'Polling Start',
        rawText: cycle.pollingWindow,
        date: pollStart.date,
        isEstimated: pollStart.isEstimated,
      });
    }
    if (pollEnd.date && pollStart.date && pollEnd.date.getTime() > pollStart.date.getTime()) {
      milestones.push({
        id: `${cycle.id}-poll-end`,
        label: 'Polling End',
        rawText: cycle.pollingWindow,
        date: pollEnd.date,
        isEstimated: pollEnd.isEstimated,
      });
    }
    if (counting.date) {
      milestones.push({
        id: `${cycle.id}-counting`,
        label: 'Counting',
        rawText: cycle.countingDate,
        date: counting.date,
        isEstimated: counting.isEstimated,
      });
    }
    if (result.date) {
      milestones.push({
        id: `${cycle.id}-result`,
        label: 'Result',
        rawText: cycle.resultDate,
        date: result.date,
        isEstimated: result.isEstimated,
      });
    }

    if (milestones.length === 0) continue;

    milestones.sort((a, b) => a.date.getTime() - b.date.getTime());
    const startDate = milestones[0].date;
    const endDate = milestones[milestones.length - 1].date;
    const isEstimatedWindow = milestones.some((m) => m.isEstimated);

    let temporalBucket: 'HISTORICAL' | 'ACTIVE' | 'UPCOMING';
    if (
      cycle.status === 'completed' ||
      cycle.status === 'archived' ||
      cycle.status === 'declared' ||
      endDate.getTime() < nowMs
    ) {
      temporalBucket = 'HISTORICAL';
    } else if (
      cycle.status === 'announced' ||
      cycle.status === 'nominations' ||
      cycle.status === 'polling' ||
      cycle.status === 'counting' ||
      (startDate.getTime() <= nowMs && endDate.getTime() >= nowMs)
    ) {
      temporalBucket = 'ACTIVE';
    } else {
      temporalBucket = 'UPCOMING';
    }

    tracks.push({
      cycle,
      startDate,
      endDate,
      pollingStartDate: pollStart.date,
      pollingEndDate: pollEnd.date,
      isEstimatedWindow,
      temporalBucket,
      milestones,
    });
  }

  return tracks.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
}

/**
 * Extracts all upcoming countdown candidates from electionCycles (sorted chronologically)
 * and resolves the primary "next major election cycle" countdown.
 */
export function buildUpcomingElectionCountdowns(
  cycles: ElectionCycleRecord[],
  referenceNow: Date = new Date()
): ElectionCountdownSummary[] {
  const nowMs = referenceNow.getTime();
  const candidates: ElectionCountdownSummary[] = [];

  for (const cycle of cycles) {
    if (cycle.status === 'completed' || cycle.status === 'archived' || cycle.status === 'declared') {
      continue;
    }

    const pollStart = parseElectionDateToUtc(cycle.pollingWindow, 'start');
    const counting = parseElectionDateToUtc(cycle.countingDate, 'start');
    const result = parseElectionDateToUtc(cycle.resultDate, 'end');

    let targetDate: Date | null = null;
    let targetMilestoneLabel = 'Polling Opens';
    let targetDateRawText = cycle.pollingWindow;
    let isEstimatedDate = false;

    if (pollStart.date && pollStart.date.getTime() > nowMs) {
      targetDate = pollStart.date;
      targetMilestoneLabel = 'Polling Opens';
      targetDateRawText = cycle.pollingWindow;
      isEstimatedDate = pollStart.isEstimated;
    } else if (counting.date && counting.date.getTime() > nowMs) {
      targetDate = counting.date;
      targetMilestoneLabel = 'Counting Day';
      targetDateRawText = cycle.countingDate;
      isEstimatedDate = counting.isEstimated;
    } else if (result.date && result.date.getTime() > nowMs) {
      targetDate = result.date;
      targetMilestoneLabel = 'Result Declaration';
      targetDateRawText = cycle.resultDate;
      isEstimatedDate = result.isEstimated;
    }

    if (!targetDate) continue;

    const diffMs = Math.max(0, targetDate.getTime() - nowMs);
    const totalSeconds = Math.floor(diffMs / 1000);
    const daysRemaining = Math.floor(totalSeconds / 86400);
    const hoursRemaining = Math.floor((totalSeconds % 86400) / 3600);
    const minutesRemaining = Math.floor((totalSeconds % 3600) / 60);
    const secondsRemaining = totalSeconds % 60;

    candidates.push({
      cycle,
      targetDate,
      targetMilestoneLabel,
      targetDateRawText,
      isEstimatedDate,
      isMajorCycle: isMajorElectionCycle(cycle.type),
      totalMillisecondsRemaining: diffMs,
      daysRemaining,
      hoursRemaining,
      minutesRemaining,
      secondsRemaining,
    });
  }

  return candidates.sort(
    (a, b) => a.totalMillisecondsRemaining - b.totalMillisecondsRemaining
  );
}

/**
 * Selects the next major upcoming election cycle (LOK_SABHA / STATE_ASSEMBLY / UT_ASSEMBLY).
 * If no major parliamentary/assembly cycle is in the future, falls back to the nearest active/upcoming cycle.
 */
export function selectNextMajorElectionCountdown(
  cycles: ElectionCycleRecord[],
  referenceNow: Date = new Date()
): ElectionCountdownSummary | null {
  const allUpcoming = buildUpcomingElectionCountdowns(cycles, referenceNow);
  if (allUpcoming.length === 0) return null;
  const nextMajor = allUpcoming.find((c) => c.isMajorCycle);
  return nextMajor || allUpcoming[0];
}
