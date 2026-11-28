import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';

interface AllianceSeatSlice {
  id: 'NDA' | 'INDIA' | 'OTHERS';
  label: string;
  seats: number;
  color: string;
  keyParties: string;
}

/**
 * Verified Statutory 18th Lok Sabha General Election Baseline (ECI Form 21E, June 2024).
 * Total Elected Constituencies: 543 (Majority Mark: 272).
 */
const LOK_SABHA_18TH_STATUTORY_SLICES: AllianceSeatSlice[] = [
  {
    id: 'NDA',
    label: 'NDA Coalition',
    seats: 293,
    color: '#ea580c',
    keyParties: 'BJP (240), TDP (16), JD(U) (12), SHS (7), LJP(RV) (5), Others (13)',
  },
  {
    id: 'INDIA',
    label: 'INDIA Bloc',
    seats: 234,
    color: '#1d4ed8',
    keyParties: 'INC (99), SP (37), AITC (29), DMK (22), SHSUBT (9), NCPSP (8), Others (30)',
  },
  {
    id: 'OTHERS',
    label: 'Others & Independents',
    seats: 16,
    color: '#64748b',
    keyParties: 'YSRCP (4), AIMIM (1), SAD (1), ZPM (1), Independents & Others (9)',
  },
];

interface LokSabhaHemicycleD3Props {
  onOpenParliamentArticle?: () => void;
}

export const LokSabhaHemicycleD3: React.FC<LokSabhaHemicycleD3Props> = ({
  onOpenParliamentArticle,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const totalSeats = 543;
  const majorityMark = 272;

  const arcs = useMemo(() => {
    const pie = d3
      .pie<AllianceSeatSlice>()
      .value((d) => d.seats)
      .sort(null)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2)
      .padAngle(0.018);

    const arcGen = d3
      .arc<d3.PieArcDatum<AllianceSeatSlice>>()
      .innerRadius(68)
      .outerRadius(112)
      .cornerRadius(4);

    return pie(LOK_SABHA_18TH_STATUTORY_SLICES).map((datum) => ({
      slice: datum.data,
      path: arcGen(datum) || '',
      pct: ((datum.data.seats / totalSeats) * 100).toFixed(1),
    }));
  }, []);

  const hoveredSlice = useMemo(
    () => LOK_SABHA_18TH_STATUTORY_SLICES.find((s) => s.id === hoveredId) || null,
    [hoveredId]
  );

  return (
    <section
      aria-label="18th Lok Sabha Statutory Seat Composition"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-semibold">
            18th Lok Sabha · Verified ECI Statutory Baseline (June 2024)
          </div>
          <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-50">
            Political Position — House of the People (543 Seats)
          </h2>
        </div>
        {onOpenParliamentArticle && (
          <button
            type="button"
            onClick={onOpenParliamentArticle}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            Parliament Dossier →
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* D3 Semi-Circle Hemicycle Arc */}
        <div className="md:col-span-6 flex flex-col items-center">
          <svg
            viewBox="-130 -126 260 144"
            className="w-full max-w-[280px] h-auto overflow-visible"
            role="img"
            aria-label="Semi-circular seat distribution of the 18th Lok Sabha: NDA 293, INDIA 234, Others 16"
          >
            {arcs.map((item) => {
              const isHovered = hoveredId === item.slice.id;
              return (
                <path
                  key={item.slice.id}
                  d={item.path}
                  fill={item.slice.color}
                  opacity={hoveredId && !isHovered ? 0.45 : 0.95}
                  className="cursor-pointer transition-opacity"
                  onMouseEnter={() => setHoveredId(item.slice.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              );
            })}
            {/* Majority 272 Mark Line */}
            <line
              x1={0}
              y1={-120}
              x2={0}
              y2={-62}
              stroke="#0f172a"
              strokeWidth={1.5}
              strokeDasharray="3 2"
              className="dark:stroke-slate-200"
            />
            <text
              x={0}
              y={-123}
              textAnchor="middle"
              fontSize={8.5}
              className="fill-slate-500 dark:fill-slate-400"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              Majority: {majorityMark}
            </text>
            <text
              x={0}
              y={-22}
              textAnchor="middle"
              fontSize={26}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-50"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {hoveredSlice ? hoveredSlice.seats : totalSeats}
            </text>
            <text
              x={0}
              y={-5}
              textAnchor="middle"
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {hoveredSlice ? hoveredSlice.label : 'Elected Seats'}
            </text>
          </svg>
        </div>

        {/* Statutory Seat Breakdown Legend & Party Constituents */}
        <div className="md:col-span-6 space-y-3">
          {arcs.map((item) => (
            <div
              key={item.slice.id}
              onMouseEnter={() => setHoveredId(item.slice.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`p-2.5 rounded-lg border transition-colors cursor-default ${
                hoveredId === item.slice.id
                  ? 'border-blue-400 bg-blue-50/40 dark:bg-blue-950/30 dark:border-blue-700'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.slice.color }}
                  />
                  <span>{item.slice.label}</span>
                </div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                  {item.slice.seats}{' '}
                  <span className="text-[11px] font-normal text-slate-500">({item.pct}%)</span>
                </div>
              </div>
              <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                {item.slice.keyParties}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 font-mono text-[10px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>Source: ECI General Election 2024 Form 21E Final Statutory Returns</span>
        <span>Non-Forecast Statutory Seat Distribution</span>
      </div>
    </section>
  );
};
