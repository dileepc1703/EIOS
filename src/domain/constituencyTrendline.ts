/**
 * EIOS — Pure 3-Cycle Vote Share Trendline Data Builder
 * Extracts the latest 3 Lok Sabha election cycles from a constituency record,
 * attaches verified winner/margin metadata, and selects active party series.
 */

import type { DeepConstituencyEncyclopediaRecord } from './eiosEncyclopediaData';

export type VoteSharePartyKey = 'BJP' | 'SP' | 'BSP' | 'INC' | 'Others';

export interface VoteSharePartySeriesSpec {
  key: VoteSharePartyKey;
  label: string;
  stroke: string;
  dashed?: boolean;
}

export const VOTE_SHARE_PARTY_SPECS: readonly VoteSharePartySeriesSpec[] = [
  { key: 'BJP', label: 'BJP', stroke: '#d97706' },
  { key: 'SP', label: 'SP', stroke: '#dc2626' },
  { key: 'BSP', label: 'BSP', stroke: '#2563eb' },
  { key: 'INC', label: 'INC', stroke: '#059669' },
  { key: 'Others', label: 'Others / Allies', stroke: '#64748b', dashed: true },
];

export interface ThreeCycleVoteSharePoint {
  year: number;
  cycleLabel: string;
  BJP: number;
  SP: number;
  BSP: number;
  INC: number;
  Others: number;
  winnerName: string | null;
  winnerParty: string | null;
  marginVotes: number | null;
  turnoutPct: number | null;
}

export interface ThreeCycleVoteShareTrendResult {
  constituencyId: string;
  constituencyName: string;
  cycleYears: number[];
  rangeLabel: string;
  yAxisMax: number;
  points: ThreeCycleVoteSharePoint[];
  activeParties: VoteSharePartySeriesSpec[];
}

/**
 * Fetches and normalizes the latest 3 election cycles (chronologically ordered)
 * for Recharts vote-share trendline rendering.
 */
export function buildThreeCycleVoteShareTrend(
  constituency: DeepConstituencyEncyclopediaRecord,
  cycleCount = 3
): ThreeCycleVoteShareTrendResult {
  const sortedSeries = [...(constituency.voteShareTrendSeries || [])].sort(
    (a, b) => a.year - b.year
  );
  const sliced = sortedSeries.slice(-Math.max(1, cycleCount));

  const historyByYear = new Map(
    (constituency.electionHistoryRows || []).map((row) => [row.year, row])
  );

  const points: ThreeCycleVoteSharePoint[] = sliced.map((entry) => {
    const row = historyByYear.get(entry.year);
    return {
      year: entry.year,
      cycleLabel: String(entry.year),
      BJP: Number(entry.BJP ?? 0),
      SP: Number(entry.SP ?? 0),
      BSP: Number(entry.BSP ?? 0),
      INC: Number(entry.INC ?? 0),
      Others: Number(entry.Others ?? 0),
      winnerName: row ? row.winnerName.split(' (')[0] : null,
      winnerParty: row ? row.winnerParty : null,
      marginVotes: row ? row.marginVotes : null,
      turnoutPct: row ? row.turnoutPct : null,
    };
  });

  // Include any party with > 0% vote share in at least one of the 3 cycles
  const activeParties = VOTE_SHARE_PARTY_SPECS.filter((spec) =>
    points.some((pt) => pt[spec.key] > 0)
  );

  let maxShare = 0;
  for (const pt of points) {
    for (const spec of activeParties) {
      if (pt[spec.key] > maxShare) maxShare = pt[spec.key];
    }
  }
  const yAxisMax = Math.min(100, Math.max(50, Math.ceil((maxShare + 5) / 10) * 10));
  const cycleYears = points.map((p) => p.year);
  const rangeLabel =
    cycleYears.length >= 2
      ? `${cycleYears[0]}–${cycleYears[cycleYears.length - 1]}`
      : cycleYears.length === 1
      ? String(cycleYears[0])
      : 'N/A';

  return {
    constituencyId: constituency.id,
    constituencyName: constituency.name,
    cycleYears,
    rangeLabel,
    yAxisMax,
    points,
    activeParties,
  };
}
