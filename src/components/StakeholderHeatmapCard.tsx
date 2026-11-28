import React, { useMemo, useState } from 'react';
import {
  calculateStateVolatilityMetrics,
  StateStakeholderVolatility,
  VolatilityDimension,
} from '../domain/eiosEngine';
import { StateUtJurisdiction } from '../domain/eiosTypes';

interface StakeholderHeatmapCardProps {
  jurisdictions: StateUtJurisdiction[];
  selectedStateCode: string;
  onSelectStateScope: (officialCode: string) => void;
  pulseCount: number;
}

interface GeoMapNode {
  officialCode: string;
  shortCode: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Spatial geographic coordinates on an 820x580 India projection canvas
 * covering all 28 States and 8 Union Territories without overlap.
 */
const INDIA_GEO_MAP_NODES: GeoMapNode[] = [
  // North & Himalayan Belt
  { officialCode: 'U08', shortCode: 'J&K', x: 245, y: 42, w: 68, h: 42 },
  { officialCode: 'U09', shortCode: 'LA', x: 320, y: 36, w: 72, h: 46 },
  { officialCode: 'S08', shortCode: 'HP', x: 285, y: 92, w: 62, h: 38 },
  { officialCode: 'S19', shortCode: 'PB', x: 215, y: 102, w: 62, h: 40 },
  { officialCode: 'U02', shortCode: 'CH', x: 262, y: 134, w: 42, h: 26 },
  { officialCode: 'S28', shortCode: 'UK', x: 354, y: 112, w: 64, h: 40 },
  { officialCode: 'S07', shortCode: 'HR', x: 235, y: 150, w: 64, h: 42 },
  { officialCode: 'U05', shortCode: 'DL', x: 288, y: 168, w: 46, h: 30 },

  // West & Central-North Belt
  { officialCode: 'S20', shortCode: 'RJ', x: 150, y: 196, w: 118, h: 74 },
  { officialCode: 'S24', shortCode: 'UP', x: 342, y: 174, w: 122, h: 68 },
  { officialCode: 'S06', shortCode: 'GJ', x: 96, y: 278, w: 108, h: 66 },
  { officialCode: 'U03', shortCode: 'DNHDD', x: 122, y: 350, w: 58, h: 28 },
  { officialCode: 'S12', shortCode: 'MP', x: 248, y: 262, w: 132, h: 68 },

  // East Belt
  { officialCode: 'S04', shortCode: 'BR', x: 472, y: 196, w: 88, h: 52 },
  { officialCode: 'S27', shortCode: 'JH', x: 458, y: 256, w: 82, h: 50 },
  { officialCode: 'S26', shortCode: 'CG', x: 388, y: 288, w: 64, h: 78 },
  { officialCode: 'S25', shortCode: 'WB', x: 546, y: 254, w: 68, h: 72 },
  { officialCode: 'S18', shortCode: 'OD', x: 458, y: 334, w: 86, h: 62 },

  // North-East Belt & Sikkim
  { officialCode: 'S21', shortCode: 'SK', x: 566, y: 152, w: 46, h: 32 },
  { officialCode: 'S02', shortCode: 'AR', x: 676, y: 134, w: 88, h: 40 },
  { officialCode: 'S03', shortCode: 'AS', x: 632, y: 184, w: 94, h: 44 },
  { officialCode: 'S15', shortCode: 'ML', x: 618, y: 234, w: 58, h: 32 },
  { officialCode: 'S17', shortCode: 'NL', x: 734, y: 192, w: 56, h: 34 },
  { officialCode: 'S14', shortCode: 'MN', x: 726, y: 232, w: 58, h: 34 },
  { officialCode: 'S23', shortCode: 'TR', x: 646, y: 272, w: 52, h: 34 },
  { officialCode: 'S16', shortCode: 'MZ', x: 704, y: 272, w: 56, h: 38 },

  // Deccan & Peninsular South
  { officialCode: 'S13', shortCode: 'MH', x: 194, y: 340, w: 138, h: 68 },
  { officialCode: 'S29', shortCode: 'TG', x: 338, y: 372, w: 86, h: 58 },
  { officialCode: 'S05', shortCode: 'GA', x: 184, y: 416, w: 48, h: 30 },
  { officialCode: 'S10', shortCode: 'KA', x: 238, y: 416, w: 94, h: 74 },
  { officialCode: 'S01', shortCode: 'AP', x: 340, y: 436, w: 102, h: 62 },
  { officialCode: 'S11', shortCode: 'KL', x: 254, y: 498, w: 66, h: 64 },
  { officialCode: 'S22', shortCode: 'TN', x: 326, y: 504, w: 92, h: 62 },
  { officialCode: 'U07', shortCode: 'PY', x: 424, y: 514, w: 48, h: 30 },

  // Island Union Territories
  { officialCode: 'U06', shortCode: 'LD', x: 148, y: 518, w: 68, h: 34 },
  { officialCode: 'U01', shortCode: 'AN', x: 644, y: 488, w: 86, h: 44 },
];

function getMetricValue(
  vol: StateStakeholderVolatility,
  dimension: VolatilityDimension
): number {
  switch (dimension) {
    case 'roll_velocity':
      return vol.rollRevisionVelocity;
    case 'discourse_discrepancy':
      return vol.discourseDiscrepancyIntensity;
    case 'margin_compression':
      return vol.marginCompressionSensitivity;
    case 'composite':
    default:
      return vol.compositeVolatility;
  }
}

function getHeatColorPalette(score: number): {
  fill: string;
  stroke: string;
  text: string;
  subText: string;
  tierLabel: string;
} {
  if (score >= 78) {
    return {
      fill: '#991b1b', // Crimson 800 — Elevated Watch
      stroke: '#7f1d1d',
      text: '#ffffff',
      subText: '#fecaca',
      tierLabel: 'ELEVATED_WATCH (78–100)',
    };
  }
  if (score >= 65) {
    return {
      fill: '#d97706', // Amber 600 — Active Transition
      stroke: '#b45309',
      text: '#ffffff',
      subText: '#fef3c7',
      tierLabel: 'ACTIVE_TRANSITION (65–77)',
    };
  }
  if (score >= 52) {
    return {
      fill: '#334155', // Slate 700 — Moderate Dispersion
      stroke: '#1e293b',
      text: '#ffffff',
      subText: '#cbd5e1',
      tierLabel: 'MODERATE_DISPERSION (52–64)',
    };
  }
  return {
    fill: '#e2e8f0', // Slate 200 — Baseline Stable
    stroke: '#94a3b8',
    text: '#0f172a',
    subText: '#475569',
    tierLabel: 'BASELINE_STABLE (0–51)',
  };
}

export const StakeholderHeatmapCard: React.FC<StakeholderHeatmapCardProps> = ({
  jurisdictions,
  selectedStateCode,
  onSelectStateScope,
  pulseCount,
}) => {
  const [dimension, setDimension] = useState<VolatilityDimension>('composite');
  const [focusedCode, setFocusedCode] = useState<string>(
    selectedStateCode !== 'ALL' ? selectedStateCode : 'S24'
  );

  const volatilityByCode = useMemo(() => {
    const map = new Map<string, StateStakeholderVolatility>();
    for (const jur of jurisdictions) {
      map.set(
        jur.officialCode,
        calculateStateVolatilityMetrics({
          officialCode: jur.officialCode,
          stateName: jur.name,
          lokSabhaSeats: jur.lokSabhaSeats,
          assemblySeats: jur.assemblySeats,
          coverageScore: jur.coverageScore,
          pulseCount,
        })
      );
    }
    return map;
  }, [jurisdictions, pulseCount]);

  const rankedStates = useMemo(() => {
    return Array.from(volatilityByCode.values()).sort(
      (a, b) => getMetricValue(b, dimension) - getMetricValue(a, dimension)
    );
  }, [volatilityByCode, dimension]);

  const activeFocus =
    volatilityByCode.get(focusedCode) ||
    volatilityByCode.get('S24') ||
    rankedStates[0];

  const activeScore = activeFocus ? getMetricValue(activeFocus, dimension) : 0;

  return (
    <section
      aria-labelledby="stakeholder-heatmap-heading"
      className="bg-white border border-slate-200 p-6"
    >
      {/* Header & Dimension Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="text-xs font-mono text-slate-500">
            STAKEHOLDER & ELECTION VOLATILITY HEATMAP · DERIVED AUDIT METRIC · AS OF 17 NOV 2026
          </div>
          <h2
            id="stakeholder-heatmap-heading"
            className="mt-1 text-base font-semibold text-slate-900"
          >
            National Election Volatility Intensity Overlay by State & Union Territory (36/36)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Visualizes structural volatility intensity (SSR electoral-roll velocity, discourse vs.
            ground discrepancy, and margin sensitivity). Uses semantic intensity colors only — never
            party-winner cues (Spec §1 & §8).
          </p>
        </div>

        <div
          role="group"
          aria-label="Volatility Overlay Dimension"
          className="flex items-center gap-1 bg-slate-100 p-1 rounded-md w-fit max-w-full overflow-x-auto shrink-0"
        >
          {(
            [
              { id: 'composite', label: 'Composite Volatility' },
              { id: 'roll_velocity', label: 'SSR Roll Velocity' },
              { id: 'discourse_discrepancy', label: 'Discourse vs. Ground Gap' },
              { id: 'margin_compression', label: 'Margin & Coalition Sensitivity' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDimension(tab.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                dimension === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Interactive Color-Coded Map Overlay (7 Cols) + Stakeholder Dossier & Ranked List (5 Cols) */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns: SVG Geographic Map with Color-Coded Gradient Overlay */}
        <div className="lg:col-span-7 min-w-0 bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 text-xs">
            <span className="font-semibold text-slate-900">
              Interactive India State/UT Volatility Cartogram (Click any State/UT to inspect)
            </span>
            <span className="font-mono text-slate-500">
              Denominator: 28 States + 8 UTs · 543 PCs · 4,123 ACs
            </span>
          </div>

          <div className="my-2 w-full overflow-x-auto">
            <svg
              viewBox="0 0 820 580"
              className="w-full h-auto max-h-[460px] select-none"
              role="img"
              aria-label="Color-coded India map visualizing election volatility intensity across 36 States and Union Territories"
            >
              <defs>
                <radialGradient id="indiaVolatilityGlow" cx="42%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="#dc2626" stopOpacity="0.14" />
                  <stop offset="45%" stopColor="#d97706" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.0" />
                </radialGradient>
                <linearGradient id="legendGradientBar" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="45%" stopColor="#334155" />
                  <stop offset="72%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>
              </defs>

              {/* Subtle Reference Grid & Continental Boundary Contour */}
              <rect x="0" y="0" width="820" height="580" fill="#f8fafc" />
              <ellipse cx="360" cy="285" rx="290" ry="245" fill="url(#indiaVolatilityGlow)" />
              <path
                d="M235,28 L402,28 L435,140 L560,145 L615,130 L785,125 L800,320 L625,335 L540,410 L440,568 L240,568 L175,425 L82,350 L85,260 L195,90 Z"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Render all 36 State & UT Map Nodes with Color-Coded Intensity Overlay */}
              {INDIA_GEO_MAP_NODES.map((node) => {
                const vol = volatilityByCode.get(node.officialCode);
                const score = vol ? getMetricValue(vol, dimension) : 45;
                const palette = getHeatColorPalette(score);
                const isSelected = focusedCode === node.officialCode;
                const isScoped = selectedStateCode === node.officialCode;

                return (
                  <g
                    key={node.officialCode}
                    onClick={() => setFocusedCode(node.officialCode)}
                    className="cursor-pointer transition-opacity hover:opacity-90"
                    role="button"
                    tabIndex={0}
                    aria-label={`${vol?.stateName || node.shortCode} (${node.officialCode}): Volatility Intensity ${score} out of 100`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFocusedCode(node.officialCode);
                      }
                    }}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={node.w}
                      height={node.h}
                      rx={4}
                      fill={palette.fill}
                      stroke={isSelected || isScoped ? '#0f172a' : palette.stroke}
                      strokeWidth={isSelected || isScoped ? 2.5 : 1}
                    />
                    <text
                      x={node.x + node.w / 2}
                      y={node.y + node.h / 2 - 3}
                      textAnchor="middle"
                      fill={palette.text}
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {node.shortCode}
                    </text>
                    <text
                      x={node.x + node.w / 2}
                      y={node.y + node.h / 2 + 10}
                      textAnchor="middle"
                      fill={palette.subText}
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {score}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Continuous Gradient Legend & Tier Key */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-mono text-slate-600">Intensity Scale (0–100):</span>
              <div className="w-36 h-2.5 rounded-xs border border-slate-300 overflow-hidden">
                <svg viewBox="0 0 144 10" className="w-full h-full">
                  <rect width="144" height="10" fill="url(#legendGradientBar)" />
                </svg>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-700">
              <span>0–51: Baseline Stable</span>
              <span>·</span>
              <span>52–64: Moderate</span>
              <span>·</span>
              <span className="text-amber-700 font-semibold">65–77: Active Transition</span>
              <span>·</span>
              <span className="text-red-800 font-semibold">78–100: Elevated Watch</span>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Selected State Stakeholder Volatility Dossier & Top Volatility Table */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {activeFocus && (
            <div className="p-4 bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200">
                <div>
                  <div className="font-mono text-slate-500">
                    SELECTED JURISDICTION · {activeFocus.officialCode}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                    {activeFocus.stateName}
                  </h3>
                  <div className="font-mono text-slate-600 mt-0.5">
                    {activeFocus.denominatorNote}
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-2xl font-bold text-slate-900 tabular-nums">
                    {activeScore}/100
                  </div>
                  <div
                    className={`font-semibold ${
                      activeFocus.volatilityTier === 'ELEVATED_WATCH'
                        ? 'text-red-800'
                        : activeFocus.volatilityTier === 'ACTIVE_TRANSITION'
                        ? 'text-amber-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {activeFocus.volatilityTier}
                  </div>
                </div>
              </div>

              {/* 3-Factor Decomposed Volatility Bars */}
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between font-mono text-slate-700">
                    <span>1. SSR Electoral-Roll Revision Velocity (35% wt)</span>
                    <span className="font-semibold tabular-nums">
                      {activeFocus.rollRevisionVelocity}/100
                    </span>
                  </div>
                  <div className="mt-1 w-full h-1.5 bg-slate-200">
                    <div
                      className="h-full bg-slate-800"
                      style={{ width: `${activeFocus.rollRevisionVelocity}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-slate-700">
                    <span>2. Social Discourse vs. Ground Discrepancy (30% wt)</span>
                    <span className="font-semibold tabular-nums">
                      {activeFocus.discourseDiscrepancyIntensity}/100
                    </span>
                  </div>
                  <div className="mt-1 w-full h-1.5 bg-slate-200">
                    <div
                      className="h-full bg-amber-600"
                      style={{ width: `${activeFocus.discourseDiscrepancyIntensity}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-slate-700">
                    <span>3. Coalition & Margin Compression Sensitivity (35% wt)</span>
                    <span className="font-semibold tabular-nums">
                      {activeFocus.marginCompressionSensitivity}/100
                    </span>
                  </div>
                  <div className="mt-1 w-full h-1.5 bg-slate-200">
                    <div
                      className="h-full bg-red-800"
                      style={{ width: `${activeFocus.marginCompressionSensitivity}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1.5 text-slate-700">
                <div>
                  <span className="font-semibold text-slate-900">Active Cycle Context:</span>{' '}
                  {activeFocus.activeCycleContext}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Primary Structural Driver:</span>{' '}
                  {activeFocus.primaryDriverSummary}
                </div>
                <div className="text-slate-500">
                  <span className="font-semibold text-slate-700">Methodological Caveat:</span>{' '}
                  {activeFocus.falsifierNote}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectStateScope(
                      selectedStateCode === activeFocus.officialCode
                        ? 'ALL'
                        : activeFocus.officialCode
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {selectedStateCode === activeFocus.officialCode
                    ? 'Reset Scope to All India (36/36)'
                    : `Filter Dashboard Scope to ${activeFocus.stateName}`}
                </button>
                <span className="font-mono text-[11px] text-slate-500">
                  Source: ECI SSR + Form 20 + SEC Registry
                </span>
              </div>
            </div>
          )}

          {/* Top 6 Ranked Volatility Jurisdictions Quick-Select Table */}
          <div className="border border-slate-200 p-3.5 text-xs">
            <div className="font-semibold text-slate-900 pb-2 border-b border-slate-200 flex items-center justify-between">
              <span>Highest Volatility Jurisdictions (Current Dimension)</span>
              <span className="font-mono text-slate-500">Click row to inspect</span>
            </div>
            <div className="divide-y divide-slate-200 mt-1">
              {rankedStates.slice(0, 5).map((st) => {
                const val = getMetricValue(st, dimension);
                return (
                  <button
                    key={st.officialCode}
                    type="button"
                    onClick={() => setFocusedCode(st.officialCode)}
                    className={`w-full py-2 px-1.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors ${
                      focusedCode === st.officialCode ? 'bg-slate-100 font-semibold' : ''
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono">{st.officialCode}</span> · {st.stateName}
                    </span>
                    <span className="font-mono tabular-nums shrink-0 ml-2">
                      {val}/100 · {st.volatilityTier}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
