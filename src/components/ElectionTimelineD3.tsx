import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ArrowUpRight,
  Calendar,
  ExternalLink,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ElectionCycleRecord } from '../domain/eiosTypes';
import {
  buildElectionTimelineTracks,
  TimelineCycleTrack,
  TimelinePhaseMilestone,
} from '../domain/electionTimelineEngine';

interface ElectionTimelineD3Props {
  electionCycles: ElectionCycleRecord[];
  referenceDate?: Date;
  onSelectStateCode?: (stateCode: string) => void;
}

interface HoveredTooltipState {
  x: number;
  y: number;
  title: string;
  subtitle: string;
  dateLabel: string;
  detail: string;
}

const CHART_WIDTH = 1040;
const MARGIN = { top: 34, right: 32, bottom: 42, left: 230 };
const ROW_HEIGHT = 48;

function formatShortUtcDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getTrackStatusColor(bucket: TimelineCycleTrack['temporalBucket']): {
  barFill: string;
  barStroke: string;
  pollFill: string;
  label: string;
} {
  if (bucket === 'ACTIVE') {
    return {
      barFill: 'rgba(29, 78, 216, 0.16)',
      barStroke: '#1d4ed8',
      pollFill: '#1d4ed8',
      label: 'Active Window',
    };
  }
  if (bucket === 'UPCOMING') {
    return {
      barFill: 'rgba(217, 119, 6, 0.16)',
      barStroke: '#d97706',
      pollFill: '#d97706',
      label: 'Upcoming / Anticipated',
    };
  }
  return {
    barFill: 'rgba(100, 116, 139, 0.16)',
    barStroke: '#64748b',
    pollFill: '#334155',
    label: 'Historical Completed',
  };
}

function getMilestoneColor(label: TimelinePhaseMilestone['label']): string {
  switch (label) {
    case 'Notification':
      return '#475569';
    case 'Nominations':
      return '#0284c7';
    case 'Polling Start':
    case 'Polling End':
      return '#1d4ed8';
    case 'Counting':
      return '#d97706';
    case 'Result':
      return '#15803d';
    default:
      return '#64748b';
  }
}

export const ElectionTimelineD3: React.FC<ElectionTimelineD3Props> = ({
  electionCycles,
  referenceDate,
  onSelectStateCode,
}) => {
  const now = useMemo(() => referenceDate || new Date(), [referenceDate]);
  const [bucketFilter, setBucketFilter] = useState<'ALL' | 'HISTORICAL' | 'ACTIVE_UPCOMING'>('ALL');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [zoomTransform, setZoomTransform] = useState<d3.ZoomTransform>(() => d3.zoomIdentity);
  const [hovered, setHovered] = useState<HoveredTooltipState | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const xAxisRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const allTracks = useMemo(
    () => buildElectionTimelineTracks(electionCycles, now),
    [electionCycles, now]
  );

  const visibleTracks = useMemo(() => {
    if (bucketFilter === 'HISTORICAL') {
      return allTracks.filter((t) => t.temporalBucket === 'HISTORICAL');
    }
    if (bucketFilter === 'ACTIVE_UPCOMING') {
      return allTracks.filter(
        (t) => t.temporalBucket === 'ACTIVE' || t.temporalBucket === 'UPCOMING'
      );
    }
    return allTracks;
  }, [allTracks, bucketFilter]);

  const [selectedCycleId, setSelectedCycleId] = useState<string>(() => {
    const preferred = allTracks.find(
      (t) => t.temporalBucket === 'UPCOMING' || t.temporalBucket === 'ACTIVE'
    );
    return preferred?.cycle.id || allTracks[0]?.cycle.id || '';
  });

  const selectedTrack = useMemo(
    () =>
      visibleTracks.find((t) => t.cycle.id === selectedCycleId) ||
      visibleTracks[visibleTracks.length - 1] ||
      allTracks[0] ||
      null,
    [visibleTracks, selectedCycleId, allTracks]
  );

  const chartHeight = Math.max(
    240,
    MARGIN.top + MARGIN.bottom + visibleTracks.length * ROW_HEIGHT
  );

  const baseXScale = useMemo(() => {
    const timestamps: number[] = [now.getTime()];
    for (const t of visibleTracks) {
      timestamps.push(t.startDate.getTime(), t.endDate.getTime());
    }
    const minMs = Math.min(...timestamps);
    const maxMs = Math.max(...timestamps);
    const padMs = Math.max(45 * 86400 * 1000, (maxMs - minMs) * 0.08);
    return d3
      .scaleUtc()
      .domain([new Date(minMs - padMs), new Date(maxMs + padMs)])
      .range([MARGIN.left, CHART_WIDTH - MARGIN.right]);
  }, [visibleTracks, now]);

  const xScale = useMemo(
    () => zoomTransform.rescaleX(baseXScale),
    [baseXScale, zoomTransform]
  );

  // Attach D3 zoom/pan behavior on SVG
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 12])
      .translateExtent([
        [MARGIN.left - 300, 0],
        [CHART_WIDTH + 300, chartHeight],
      ])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        setZoomTransform(event.transform);
        setZoomScale(Number(event.transform.k.toFixed(2)));
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    return () => {
      svg.on('.zoom', null);
    };
  }, [chartHeight]);

  // Render D3 bottom time axis cleanly whenever xScale updates
  useEffect(() => {
    if (!xAxisRef.current) return;
    const axis = d3
      .axisBottom<Date>(xScale)
      .ticks(8)
      .tickSizeOuter(0)
      .tickFormat((d) => {
        const dt = d as Date;
        return dt.toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        });
      });

    const group = d3.select(xAxisRef.current);
    group.call(axis);
    group.selectAll('path, line').attr('stroke', 'currentColor').attr('opacity', 0.25);
    group
      .selectAll('text')
      .attr('fill', 'currentColor')
      .style('font-family', 'var(--font-mono)')
      .style('font-size', '10px');
  }, [xScale]);

  const handleZoomBy = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const todayX = xScale(now);
  const todayInBounds = todayX >= MARGIN.left && todayX <= CHART_WIDTH - MARGIN.right;

  return (
    <section
      aria-label="Interactive Horizontal Election Timeline (D3.js)"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* Header & Interactive Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-semibold">
            Interactive D3.js Chronology · 2024–2027 Cycles
          </div>
          <h2 className="font-serif-editorial text-xl font-semibold text-slate-900 dark:text-slate-50">
            Electoral Schedule &amp; Phase Timeline
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Drag to pan or zoom across historical, active, and anticipated election windows. Hover
            any phase marker or click a cycle row to inspect statutory milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            {(
              [
                { id: 'ALL', label: `All (${allTracks.length})` },
                { id: 'HISTORICAL', label: 'Historical' },
                { id: 'ACTIVE_UPCOMING', label: 'Active & Upcoming' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBucketFilter(opt.id)}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  bucketFilter === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-950 text-xs">
            <button
              type="button"
              onClick={() => handleZoomBy(1.4)}
              aria-label="Zoom in timeline"
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-500 border-x border-slate-200 dark:border-slate-800 tabular-nums">
              {zoomScale}x
            </span>
            <button
              type="button"
              onClick={() => handleZoomBy(0.72)}
              aria-label="Zoom out timeline"
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label="Reset timeline zoom"
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-l border-slate-200 dark:border-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend Strip (Zero-pill clean inline metadata) */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-xs bg-slate-400/50 border border-slate-500 inline-block" />
          Historical Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-xs bg-blue-600/25 border border-blue-700 inline-block" />
          Active Window
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-xs bg-amber-500/25 border border-dashed border-amber-600 inline-block" />
          Anticipated Upcoming
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-700 inline-block" />
          Polling
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-600 inline-block" />
          Counting
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-700 inline-block" />
          Result
        </span>
      </div>

      {/* Interactive SVG Canvas */}
      <div className="relative w-full overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/60 dark:bg-slate-950/60">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CHART_WIDTH} ${chartHeight}`}
          className="w-full min-w-[780px] h-auto block select-none text-slate-700 dark:text-slate-300 cursor-grab active:cursor-grabbing"
          role="img"
          aria-label="Horizontal timeline of Indian election cycles and key statutory dates"
        >
          <defs>
            <clipPath id="eios-timeline-plot-clip">
              <rect
                x={MARGIN.left}
                y={0}
                width={CHART_WIDTH - MARGIN.left - MARGIN.right}
                height={chartHeight - MARGIN.bottom + 6}
              />
            </clipPath>
          </defs>

          {/* Subtle vertical gridlines */}
          <g clipPath="url(#eios-timeline-plot-clip)">
            {xScale.ticks(8).map((tickDate, idx) => {
              const x = xScale(tickDate);
              return (
                <line
                  key={`grid-${idx}`}
                  x1={x}
                  x2={x}
                  y1={MARGIN.top - 8}
                  y2={chartHeight - MARGIN.bottom}
                  stroke="currentColor"
                  strokeOpacity={0.09}
                  strokeDasharray="3 3"
                />
              );
            })}
          </g>

          {/* Left Cycle Labels Column */}
          <g>
            {visibleTracks.map((track, rowIndex) => {
              const yCenter = MARGIN.top + rowIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
              const isSelected = selectedTrack?.cycle.id === track.cycle.id;
              const shortTitle =
                track.cycle.title.length > 30
                  ? `${track.cycle.title.slice(0, 29)}…`
                  : track.cycle.title;
              return (
                <g
                  key={`row-label-${track.cycle.id}`}
                  onClick={() => setSelectedCycleId(track.cycle.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={0}
                    y={MARGIN.top + rowIndex * ROW_HEIGHT}
                    width={CHART_WIDTH}
                    height={ROW_HEIGHT}
                    fill={isSelected ? 'rgba(29, 78, 216, 0.06)' : 'transparent'}
                  />
                  <line
                    x1={0}
                    x2={CHART_WIDTH}
                    y1={MARGIN.top + (rowIndex + 1) * ROW_HEIGHT}
                    y2={MARGIN.top + (rowIndex + 1) * ROW_HEIGHT}
                    stroke="currentColor"
                    strokeOpacity={0.08}
                  />
                  <text
                    x={14}
                    y={yCenter - 3}
                    fill="currentColor"
                    fontSize={11.5}
                    fontWeight={isSelected ? 700 : 600}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {shortTitle}
                  </text>
                  <text
                    x={14}
                    y={yCenter + 12}
                    fill="currentColor"
                    fillOpacity={0.6}
                    fontSize={10}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {track.cycle.administeringAuthority} · {track.cycle.constituenciesCount} seats ·{' '}
                    {track.cycle.phasesCount} ph
                  </text>
                </g>
              );
            })}
          </g>

          {/* Vertical separator between labels and timeline plot */}
          <line
            x1={MARGIN.left}
            x2={MARGIN.left}
            y1={MARGIN.top - 8}
            y2={chartHeight - MARGIN.bottom}
            stroke="currentColor"
            strokeOpacity={0.18}
          />

          {/* Clipped Election Cycle Bars & Phase Milestones */}
          <g clipPath="url(#eios-timeline-plot-clip)">
            {visibleTracks.map((track, rowIndex) => {
              const yCenter = MARGIN.top + rowIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
              const style = getTrackStatusColor(track.temporalBucket);
              const xStart = xScale(track.startDate);
              const xEnd = Math.max(xStart + 10, xScale(track.endDate));
              const isSelected = selectedTrack?.cycle.id === track.cycle.id;

              const pollX1 = track.pollingStartDate ? xScale(track.pollingStartDate) : null;
              const pollX2 = track.pollingEndDate ? xScale(track.pollingEndDate) : null;

              return (
                <g key={`track-${track.cycle.id}`}>
                  {/* Full Cycle Span Bar */}
                  <rect
                    x={xStart}
                    y={yCenter - 9}
                    width={xEnd - xStart}
                    height={18}
                    rx={4}
                    fill={style.barFill}
                    stroke={style.barStroke}
                    strokeWidth={isSelected ? 2 : 1.25}
                    strokeDasharray={track.isEstimatedWindow ? '4 3' : undefined}
                    className="cursor-pointer transition-opacity hover:opacity-90"
                    onClick={() => setSelectedCycleId(track.cycle.id)}
                    onMouseEnter={(e) => {
                      const rect = svgRef.current?.getBoundingClientRect();
                      setHovered({
                        x: rect ? e.clientX - rect.left : xStart,
                        y: rect ? e.clientY - rect.top : yCenter,
                        title: track.cycle.title,
                        subtitle: `${track.cycle.jurisdictionName} · ${track.cycle.phasesCount} Phase(s)`,
                        dateLabel: `${formatShortUtcDate(track.startDate)} → ${formatShortUtcDate(track.endDate)}`,
                        detail: `Polling: ${track.cycle.pollingWindow} · Counting: ${track.cycle.countingDate}`,
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                  />

                  {/* Polling Window Inner Highlight Bar */}
                  {pollX1 !== null && pollX2 !== null && (
                    <rect
                      x={pollX1}
                      y={yCenter - 4}
                      width={Math.max(6, pollX2 - pollX1)}
                      height={8}
                      rx={2}
                      fill={style.pollFill}
                      fillOpacity={0.85}
                      pointerEvents="none"
                    />
                  )}

                  {/* Phase Milestone Nodes */}
                  {track.milestones.map((ms) => {
                    const cx = xScale(ms.date);
                    const color = getMilestoneColor(ms.label);
                    return (
                      <circle
                        key={ms.id}
                        cx={cx}
                        cy={yCenter}
                        r={ms.label === 'Polling Start' || ms.label === 'Counting' ? 5 : 3.8}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        className="cursor-pointer"
                        onClick={() => setSelectedCycleId(track.cycle.id)}
                        onMouseEnter={(e) => {
                          const rect = svgRef.current?.getBoundingClientRect();
                          setHovered({
                            x: rect ? e.clientX - rect.left : cx,
                            y: rect ? e.clientY - rect.top : yCenter,
                            title: `${ms.label} — ${track.cycle.title}`,
                            subtitle: `${track.cycle.administeringAuthority} · ${track.cycle.status.toUpperCase()}`,
                            dateLabel: ms.rawText,
                            detail: ms.isEstimated
                              ? 'Estimated schedule window pending formal ECI notification.'
                              : `Statutory date verified (${formatShortUtcDate(ms.date)}).`,
                          });
                        }}
                        onMouseLeave={() => setHovered(null)}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Vertical "Today" Reference Line */}
            {todayInBounds && (
              <g pointerEvents="none">
                <line
                  x1={todayX}
                  x2={todayX}
                  y1={MARGIN.top - 10}
                  y2={chartHeight - MARGIN.bottom}
                  stroke="#dc2626"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
                <text
                  x={todayX > CHART_WIDTH - MARGIN.right - 150 ? todayX - 6 : todayX + 5}
                  y={MARGIN.top - 16}
                  textAnchor={todayX > CHART_WIDTH - MARGIN.right - 150 ? 'end' : 'start'}
                  fill="#dc2626"
                  fontSize={10}
                  fontWeight={700}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  TODAY ({formatShortUtcDate(now)})
                </text>
              </g>
            )}
          </g>

          {/* Bottom D3 Time Axis */}
          <g
            ref={xAxisRef}
            transform={`translate(0, ${chartHeight - MARGIN.bottom})`}
            className="text-slate-600 dark:text-slate-400"
          />
        </svg>

        {/* Floating Interactive Hover Tooltip */}
        {hovered && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-20 max-w-xs bg-slate-900 text-white border border-slate-700 rounded-lg shadow-xl px-3.5 py-2.5 text-xs space-y-1"
            style={{
              left: `${Math.min(Math.max(12, hovered.x + 14), 680)}px`,
              top: `${Math.max(12, hovered.y - 68)}px`,
            }}
          >
            <div className="font-semibold text-white leading-snug">{hovered.title}</div>
            <div className="font-mono text-[10px] text-blue-300">{hovered.subtitle}</div>
            <div className="font-mono text-[11px] text-amber-300">{hovered.dateLabel}</div>
            <div className="text-[11px] text-slate-300 leading-snug">{hovered.detail}</div>
          </div>
        )}
      </div>

      {/* Selected Election Cycle Phase Breakdown Strip */}
      {selectedTrack && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[11px] uppercase text-slate-500 dark:text-slate-400">
                Selected Timeline Cycle · {selectedTrack.cycle.administeringAuthority} ·{' '}
                {selectedTrack.cycle.status.toUpperCase()}
              </div>
              <h3 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50">
                {selectedTrack.cycle.title}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {onSelectStateCode &&
                selectedTrack.cycle.jurisdictionCode.startsWith('S') &&
                !selectedTrack.cycle.jurisdictionCode.includes('-') && (
                  <button
                    type="button"
                    onClick={() => onSelectStateCode(selectedTrack.cycle.jurisdictionCode)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/40"
                  >
                    <span>Explore {selectedTrack.cycle.jurisdictionName}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              <a
                href={selectedTrack.cycle.officialNoticeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Official Notice</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            {[
              { label: 'Notification', value: selectedTrack.cycle.notificationDate },
              { label: 'Nominations Close', value: selectedTrack.cycle.nominationDeadline },
              { label: 'Scrutiny', value: selectedTrack.cycle.scrutinyDate },
              { label: 'Polling Window', value: selectedTrack.cycle.pollingWindow },
              { label: 'Counting Day', value: selectedTrack.cycle.countingDate },
              { label: 'Phases / Seats', value: `${selectedTrack.cycle.phasesCount} ph · ${selectedTrack.cycle.constituenciesCount}` },
            ].map((cell) => (
              <div
                key={cell.label}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2"
              >
                <div className="font-mono text-[10px] uppercase text-slate-500">{cell.label}</div>
                <div className="font-mono text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
                  {cell.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
