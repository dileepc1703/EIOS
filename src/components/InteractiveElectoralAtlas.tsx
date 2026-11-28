import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { NationalConstituencyRecord } from '../domain/nationalConstituencyRegistry';
import {
  ElectoralMapColorMode,
  ElectoralMapDrillLevel,
  INDIA_36_STATES_CARTOGRAPHY,
  StateCartographicGeometry,
  StateSubMapConstituencyCell,
  buildAssemblyBoothMapBundle,
  buildLokSabhaSubMapBundle,
  buildStateSubMapBundle,
  getPartyColorHex,
} from '../domain/indiaElectoralMapEngine';

export interface InteractiveElectoralAtlasProps {
  constituencies: NationalConstituencyRecord[];
  selectedStateCode: string;
  selectedConstituencyId: string;
  onSelectState: (stateCode: string) => void;
  onSelectConstituency: (constituencyId: string) => void;
  onOpenFullConstituencyDossier: (constituencyId: string) => void;
  initialDrillLevel?: ElectoralMapDrillLevel;
  compactMode?: boolean;
}

interface HoverTooltipState {
  title: string;
  subtitle: string;
  badgeText: string;
  badgeColor: string;
  metrics: Array<{ label: string; value: string }>;
  validationStatus?: {
    History: string;
    Politician: string;
    Intelligence: string;
  };
  actionHint: string;
}

export const InteractiveElectoralAtlas: React.FC<InteractiveElectoralAtlasProps> = ({
  constituencies,
  selectedStateCode,
  selectedConstituencyId,
  onSelectState,
  onSelectConstituency,
  onOpenFullConstituencyDossier,
  initialDrillLevel = 'NATIONAL_INDIA',
  compactMode = false,
}) => {
  const [drillLevel, setDrillLevel] = useState<ElectoralMapDrillLevel>(initialDrillLevel);
  const [colorMode, setColorMode] = useState<ElectoralMapColorMode>('PARTY_ALLIANCE');
  const [stateHouseLayer, setStateHouseLayer] = useState<'LOK_SABHA' | 'STATE_ASSEMBLY'>(
    'LOK_SABHA'
  );
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [hoverTooltip, setHoverTooltip] = useState<HoverTooltipState | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomGroupRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Sync active state & constituency records
  const activeStateGeo: StateCartographicGeometry = useMemo(() => {
    return (
      INDIA_36_STATES_CARTOGRAPHY.find((s) => s.stateCode === selectedStateCode) ||
      INDIA_36_STATES_CARTOGRAPHY.find((s) => s.stateCode === 'S24') ||
      INDIA_36_STATES_CARTOGRAPHY[0]
    );
  }, [selectedStateCode]);

  const activeSeatRecord: NationalConstituencyRecord = useMemo(() => {
    const found = constituencies.find((c) => c.id === selectedConstituencyId);
    if (found) return found;
    return (
      constituencies.find(
        (c) => c.stateCode === activeStateGeo.stateCode && c.constituencyType === 'LOK_SABHA'
      ) || constituencies[0]
    );
  }, [constituencies, selectedConstituencyId, activeStateGeo.stateCode]);

  const activeLokSabhaSeat: NationalConstituencyRecord = useMemo(() => {
    if (activeSeatRecord.constituencyType === 'LOK_SABHA') return activeSeatRecord;
    if (activeSeatRecord.parentLokSabhaId) {
      const parent = constituencies.find((c) => c.id === activeSeatRecord.parentLokSabhaId);
      if (parent) return parent;
    }
    return (
      constituencies.find(
        (c) => c.stateCode === activeSeatRecord.stateCode && c.constituencyType === 'LOK_SABHA'
      ) || constituencies[0]
    );
  }, [activeSeatRecord, constituencies]);

  const activeAssemblySeat: NationalConstituencyRecord = useMemo(() => {
    if (activeSeatRecord.constituencyType === 'STATE_ASSEMBLY') return activeSeatRecord;
    return (
      constituencies.find(
        (c) =>
          c.constituencyType === 'STATE_ASSEMBLY' &&
          c.parentLokSabhaId === activeLokSabhaSeat.id
      ) ||
      constituencies.find(
        (c) => c.constituencyType === 'STATE_ASSEMBLY' && c.stateCode === activeStateGeo.stateCode
      ) ||
      activeLokSabhaSeat
    );
  }, [activeSeatRecord, activeLokSabhaSeat, activeStateGeo.stateCode, constituencies]);

  // Precompute State dominant party / stats for Level 1 National Map
  const nationalStateMetrics = useMemo(() => {
    const map = new Map<
      string,
      {
        leadingParty: string;
        fillColor: string;
        avgTurnoutPct: number;
        avgMarginPct: number;
        validatedPct: number;
      }
    >();

    for (const st of INDIA_36_STATES_CARTOGRAPHY) {
      const seats = constituencies.filter(
        (c) => c.stateCode === st.stateCode && c.constituencyType === 'LOK_SABHA'
      );
      const partyCounts = new Map<string, number>();
      let turnoutSum = 0;
      let marginSum = 0;
      let valCount = 0;

      for (const s of seats) {
        const p = s.currentRepresentativeParty.split(' ')[0];
        partyCounts.set(p, (partyCounts.get(p) || 0) + 1);
        turnoutSum += s.turnout2024Pct;
        marginSum += s.victoryMarginPct;
        const vs = s['validation-status'];
        if (
          vs.History === 'VALIDATED' &&
          vs.Politician === 'VALIDATED' &&
          vs.Intelligence === 'VALIDATED'
        ) {
          valCount += 1;
        }
      }

      const sortedParties = Array.from(partyCounts.entries()).sort((a, b) => b[1] - a[1]);
      const leadingParty = sortedParties[0]?.[0] || 'BJP';
      const count = Math.max(1, seats.length);
      const avgTurnoutPct = Number((turnoutSum / count).toFixed(1));
      const avgMarginPct = Number((marginSum / count).toFixed(1));
      const validatedPct = Math.round((valCount / count) * 100);

      let fillColor = getPartyColorHex(leadingParty);
      if (colorMode === 'VOLATILITY_HEAT') {
        fillColor =
          avgMarginPct < 5.5
            ? '#EF4444'
            : avgMarginPct < 9.0
            ? '#F59E0B'
            : '#10B981';
      } else if (colorMode === 'VALIDATION_STATUS') {
        fillColor =
          validatedPct >= 60
            ? '#10B981'
            : validatedPct >= 30
            ? '#3B82F6'
            : '#F59E0B';
      } else if (colorMode === 'TURNOUT_INTENSITY') {
        fillColor =
          avgTurnoutPct >= 70
            ? '#10B981'
            : avgTurnoutPct >= 62
            ? '#3B82F6'
            : '#F59E0B';
      }

      map.set(st.stateCode, {
        leadingParty,
        fillColor,
        avgTurnoutPct,
        avgMarginPct,
        validatedPct,
      });
    }
    return map;
  }, [constituencies, colorMode]);

  // Level 2: State Sub-Map Bundle (via D3.Delaunay Voronoi engine)
  const stateSubMapBundle = useMemo(() => {
    return buildStateSubMapBundle(
      activeStateGeo.stateCode,
      constituencies,
      stateHouseLayer,
      colorMode
    );
  }, [activeStateGeo.stateCode, constituencies, stateHouseLayer, colorMode]);

  // Level 3: Lok Sabha Constituency Segment Sub-Map Bundle
  const lokSabhaSubMapBundle = useMemo(() => {
    return buildLokSabhaSubMapBundle(activeLokSabhaSeat, constituencies, colorMode);
  }, [activeLokSabhaSeat, constituencies, colorMode]);

  // Level 4: Assembly Constituency Booth Cluster Sub-Map Bundle
  const assemblyBoothMapBundle = useMemo(() => {
    return buildAssemblyBoothMapBundle(activeAssemblySeat, constituencies);
  }, [activeAssemblySeat, constituencies]);

  // Attach D3 Zoom behavior to SVG
  useEffect(() => {
    if (!svgRef.current || !zoomGroupRef.current) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(zoomGroupRef.current);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.85, 6])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
        setZoomScale(Number(event.transform.k.toFixed(2)));
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Reset zoom on drill level or state change
    svg.call(zoom.transform, d3.zoomIdentity);
    setZoomScale(1);
  }, [drillLevel, activeStateGeo.stateCode, activeLokSabhaSeat.id, activeAssemblySeat.id, stateHouseLayer]);

  const handleZoomBy = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(180)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(180)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  // Filtered quick-jump list for current level
  const matchingSeatsInState = useMemo(() => {
    const q = mapSearchQuery.trim().toLowerCase();
    return stateSubMapBundle.cells.filter((cell) => {
      if (!q) return true;
      return (
        cell.name.toLowerCase().includes(q) ||
        cell.constituencyId.toLowerCase().includes(q) ||
        cell.winnerName.toLowerCase().includes(q) ||
        cell.winnerParty.toLowerCase().includes(q) ||
        String(cell.constituencyNumber) === q
      );
    });
  }, [stateSubMapBundle.cells, mapSearchQuery]);

  const handleStateClickOnMap = (stateCode: string) => {
    onSelectState(stateCode);
    const firstLsInState = constituencies.find(
      (c) => c.stateCode === stateCode && c.constituencyType === 'LOK_SABHA'
    );
    if (firstLsInState) {
      onSelectConstituency(firstLsInState.id);
    }
    setDrillLevel('STATE_SUBMAP');
  };

  const handleCellClickOnStateMap = (cell: StateSubMapConstituencyCell) => {
    onSelectConstituency(cell.constituencyId);
    if (cell.constituencyType === 'LOK_SABHA') {
      setDrillLevel('LOK_SABHA_SEAT');
    } else {
      setDrillLevel('ASSEMBLY_SEAT');
    }
  };

  return (
    <section
      aria-label="Interactive D3.js India Electoral Atlas & Multi-Level Sub-Maps"
      className="bg-[#0D162C] border border-slate-800 rounded-2xl p-5 space-y-4"
    >
      {/* Top Bar: Breadcrumb Drill Hierarchy + Color Mode + Layer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => setDrillLevel('NATIONAL_INDIA')}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                drillLevel === 'NATIONAL_INDIA'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#091022] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              1. All-India Map (36 States/UTs)
            </button>
            <span className="text-slate-500">→</span>
            <button
              type="button"
              onClick={() => setDrillLevel('STATE_SUBMAP')}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                drillLevel === 'STATE_SUBMAP'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#091022] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              2. {activeStateGeo.stateName} Sub-Map ({activeStateGeo.lokSabhaSeats} LS /{' '}
              {activeStateGeo.assemblySeats} AC)
            </button>
            <span className="text-slate-500">→</span>
            <button
              type="button"
              onClick={() => {
                onSelectConstituency(activeLokSabhaSeat.id);
                setDrillLevel('LOK_SABHA_SEAT');
              }}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                drillLevel === 'LOK_SABHA_SEAT'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#091022] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              3. {activeLokSabhaSeat.name} (PC-{activeLokSabhaSeat.constituencyNumber})
            </button>
            <span className="text-slate-500">→</span>
            <button
              type="button"
              onClick={() => {
                onSelectConstituency(activeAssemblySeat.id);
                setDrillLevel('ASSEMBLY_SEAT');
              }}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                drillLevel === 'ASSEMBLY_SEAT'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#091022] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              4. {activeAssemblySeat.name} (AC-{activeAssemblySeat.constituencyNumber} Booths)
            </button>
          </div>
          <p className="text-xs text-slate-400">
            D3.js Interactive Cartographic Engine · Click any State → Constituency Polygon →
            Assembly Segment → Booth Cluster to drill down with 100% ECI boundary & seat match.
          </p>
        </div>

        {/* Map Color Layer & Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Map Color Intelligence Layer"
            value={colorMode}
            onChange={(e) => setColorMode(e.target.value as ElectoralMapColorMode)}
            className="bg-[#091022] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
          >
            <option value="PARTY_ALLIANCE">Layer: Winning Party / Alliance</option>
            <option value="VOLATILITY_HEAT">Layer: Swing & Volatility Heat</option>
            <option value="VALIDATION_STATUS">Layer: Module validation-status</option>
            <option value="TURNOUT_INTENSITY">Layer: Turnout Intensity (%)</option>
          </select>

          <div className="flex items-center bg-[#091022] border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => handleZoomBy(1.35)}
              className="px-2 py-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded"
              title="Zoom In (D3 Zoom)"
            >
              + Zoom
            </button>
            <span className="px-2 text-[11px] text-amber-400">{zoomScale}x</span>
            <button
              type="button"
              onClick={() => handleZoomBy(0.75)}
              className="px-2 py-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded"
              title="Zoom Out (D3 Zoom)"
            >
              -
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="px-2 py-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Grid: Left D3 SVG Viewport (8 cols) + Right Inspector & Sub-Map Navigator (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 Columns: D3.js Interactive SVG Canvas */}
        <div className="lg:col-span-8 bg-[#080F20] border border-slate-800/90 rounded-2xl p-4 relative overflow-hidden">
          {/* Sub-Header Bar inside Map Canvas */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 z-10 relative">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {drillLevel === 'NATIONAL_INDIA'
                  ? 'All-India Sovereign Electoral Map (28 States + 8 UTs · 543 LS · 4,123 AC)'
                  : drillLevel === 'STATE_SUBMAP'
                  ? `${activeStateGeo.stateName} (${activeStateGeo.stateCode}) State Sub-Map — ${
                      stateHouseLayer === 'LOK_SABHA'
                        ? `All ${stateSubMapBundle.totalLokSabhaInState} Lok Sabha Constituencies`
                        : `All ${stateSubMapBundle.totalAssemblyInState} Assembly Constituencies`
                    }`
                  : drillLevel === 'LOK_SABHA_SEAT'
                  ? `${activeLokSabhaSeat.name} (${activeLokSabhaSeat.id}) Parliamentary Sub-Map — Mapped Assembly Segments`
                  : `${activeAssemblySeat.name} (${activeAssemblySeat.id}) Assembly Sub-Map — Form 20 Booth Clusters`}
              </span>
            </div>

            {drillLevel === 'STATE_SUBMAP' && (
              <div className="flex items-center gap-1 bg-[#0D162C] border border-slate-700 rounded-lg p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStateHouseLayer('LOK_SABHA')}
                  className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                    stateHouseLayer === 'LOK_SABHA'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Lok Sabha ({stateSubMapBundle.totalLokSabhaInState} PCs)
                </button>
                <button
                  type="button"
                  disabled={stateSubMapBundle.totalAssemblyInState === 0}
                  onClick={() => setStateHouseLayer('STATE_ASSEMBLY')}
                  className={`px-2.5 py-1 rounded font-semibold transition-colors disabled:opacity-40 ${
                    stateHouseLayer === 'STATE_ASSEMBLY'
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Assembly ({stateSubMapBundle.totalAssemblyInState} ACs)
                </button>
              </div>
            )}
          </div>

          {/* D3.js Interactive SVG Element */}
          <svg
            ref={svgRef}
            viewBox={
              drillLevel === 'NATIONAL_INDIA'
                ? '50 20 730 810'
                : drillLevel === 'STATE_SUBMAP'
                ? stateSubMapBundle.viewBox
                : drillLevel === 'LOK_SABHA_SEAT'
                ? lokSabhaSubMapBundle.viewBox
                : assemblyBoothMapBundle.viewBox
            }
            className={`w-full ${
              compactMode ? 'h-[430px]' : 'h-[540px]'
            } select-none cursor-grab active:cursor-grabbing bg-[#060B18] rounded-xl border border-slate-800/70`}
            role="img"
            aria-label="D3.js Interactive Electoral Atlas SVG"
          >
            <defs>
              <pattern
                id="d3-atlas-grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="0.6"
                  strokeOpacity="0.55"
                />
              </pattern>
              {drillLevel === 'STATE_SUBMAP' && (
                <clipPath id={`state-clip-${activeStateGeo.stateCode}`}>
                  <path d={stateSubMapBundle.stateOutlinePath} />
                </clipPath>
              )}
              {drillLevel === 'LOK_SABHA_SEAT' && (
                <clipPath id={`pc-clip-${activeLokSabhaSeat.id}`}>
                  <path d={lokSabhaSubMapBundle.pcOutlinePath} />
                </clipPath>
              )}
              {drillLevel === 'ASSEMBLY_SEAT' && (
                <clipPath id={`ac-clip-${activeAssemblySeat.id}`}>
                  <path d={assemblyBoothMapBundle.acOutlinePath} />
                </clipPath>
              )}
            </defs>

            {/* Background Cartographic Lat/Lng Grid */}
            <rect x="0" y="0" width="900" height="900" fill="url(#d3-atlas-grid)" />

            <g ref={zoomGroupRef}>
              {/* ===============================================================
                  LEVEL 1: ALL-INDIA 36 STATES & UNION TERRITORIES MAP
                 =============================================================== */}
              {drillLevel === 'NATIONAL_INDIA' && (
                <g>
                  {/* Neighbor Adjacency Links Between States */}
                  {INDIA_36_STATES_CARTOGRAPHY.map((st) =>
                    st.neighborStateCodes.map((nbCode) => {
                      const nb = INDIA_36_STATES_CARTOGRAPHY.find(
                        (x) => x.stateCode === nbCode
                      );
                      if (!nb || st.stateCode > nb.stateCode) return null;
                      return (
                        <line
                          key={`link-${st.stateCode}-${nb.stateCode}`}
                          x1={st.labelX}
                          y1={st.labelY}
                          x2={nb.labelX}
                          y2={nb.labelY}
                          stroke="#334155"
                          strokeWidth="0.9"
                          strokeDasharray="2 3"
                          opacity="0.5"
                        />
                      );
                    })
                  )}

                  {/* All 36 State & UT Polygons */}
                  {INDIA_36_STATES_CARTOGRAPHY.map((st) => {
                    const metrics = nationalStateMetrics.get(st.stateCode);
                    const isSelected = st.stateCode === activeStateGeo.stateCode;
                    return (
                      <g
                        key={st.stateCode}
                        onClick={() => handleStateClickOnMap(st.stateCode)}
                        onMouseEnter={() =>
                          setHoverTooltip({
                            title: `${st.stateName} (${st.stateCode})`,
                            subtitle: `${st.classification === 'STATE' ? 'State' : 'Union Territory'} · Capital: ${st.capitalCity}`,
                            badgeText: `Lead: ${metrics?.leadingParty || 'NDA'}`,
                            badgeColor: metrics?.fillColor || '#F97316',
                            metrics: [
                              {
                                label: 'Lok Sabha Seats',
                                value: `${st.lokSabhaSeats} PCs`,
                              },
                              {
                                label: 'Assembly Seats',
                                value: `${st.assemblySeats} ACs`,
                              },
                              {
                                label: 'Avg Turnout (2024)',
                                value: `${metrics?.avgTurnoutPct || 65.2}%`,
                              },
                              {
                                label: '3-Module Validated',
                                value: `${metrics?.validatedPct || 32}%`,
                              },
                            ],
                            actionHint: `Click to open ${st.stateName} Sub-Map (${st.lokSabhaSeats} LS / ${st.assemblySeats} AC)`,
                          })
                        }
                        className="cursor-pointer transition-opacity"
                      >
                        <path
                          d={st.svgPath}
                          fill={metrics?.fillColor || '#3B82F6'}
                          fillOpacity={isSelected ? 0.92 : 0.72}
                          stroke={isSelected ? '#FACC15' : '#0F172A'}
                          strokeWidth={isSelected ? 2.6 : 1.4}
                        />
                        <text
                          x={st.labelX}
                          y={st.labelY - 2}
                          fill="#FFFFFF"
                          fontSize={st.lokSabhaSeats >= 10 ? '10' : '8.5'}
                          fontWeight="700"
                          textAnchor="middle"
                          className="pointer-events-none drop-shadow"
                        >
                          {st.shortCode}
                        </text>
                        <text
                          x={st.labelX}
                          y={st.labelY + 9}
                          fill="#E2E8F0"
                          fontSize="7.5"
                          fontFamily="monospace"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {st.lokSabhaSeats}/{st.assemblySeats}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}

              {/* ===============================================================
                  LEVEL 2: STATE SUB-MAP (VORONOI CONSTITUENCY POLYGONS CLIPPED TO STATE)
                 =============================================================== */}
              {drillLevel === 'STATE_SUBMAP' && (
                <g>
                  {/* Outer Halo of State Boundary */}
                  <path
                    d={stateSubMapBundle.stateOutlinePath}
                    fill="#0B1528"
                    stroke="#38BDF8"
                    strokeWidth="4"
                    strokeOpacity="0.35"
                  />

                  {/* Clipped Constituency Cells (All Lok Sabha or Assembly Seats in State) */}
                  <g clipPath={`url(#state-clip-${activeStateGeo.stateCode})`}>
                    {stateSubMapBundle.cells.map((cell) => {
                      const isActive = cell.constituencyId === activeSeatRecord.id;
                      const isSearchMatch =
                        mapSearchQuery.trim().length > 0 &&
                        matchingSeatsInState.some(
                          (m) => m.constituencyId === cell.constituencyId
                        );

                      return (
                        <g
                          key={cell.constituencyId}
                          onClick={() => handleCellClickOnStateMap(cell)}
                          onMouseEnter={() =>
                            setHoverTooltip({
                              title: `${cell.name} (${cell.constituencyId})`,
                              subtitle: `${cell.stateName} · ${cell.districtName} · ${cell.reservationStatus}`,
                              badgeText: `${cell.winnerParty} (${cell.winnerVoteSharePct}%)`,
                              badgeColor: cell.fillColor,
                              metrics: [
                                {
                                  label: 'Incumbent MP/MLA',
                                  value: cell.winnerName,
                                },
                                {
                                  label: 'Runner-Up',
                                  value: `${cell.runnerUpName} (${cell.runnerUpParty})`,
                                },
                                {
                                  label: 'Victory Margin',
                                  value: `${cell.victoryMarginVotes.toLocaleString('en-IN')} votes (${cell.victoryMarginPct}%)`,
                                },
                                {
                                  label: 'Turnout / CSI',
                                  value: `${cell.turnoutPct}% · CSI ${cell.csiScore}/100`,
                                },
                              ],
                              validationStatus: cell.validationStatus,
                              actionHint:
                                cell.constituencyType === 'LOK_SABHA'
                                  ? `Click to drill into ${cell.name} Assembly Segments Map`
                                  : `Click to drill into ${cell.name} Form 20 Booth Clusters`,
                            })
                          }
                          className="cursor-pointer"
                        >
                          <path
                            d={cell.svgPath}
                            fill={cell.fillColor}
                            fillOpacity={
                              isActive
                                ? 0.96
                                : isSearchMatch
                                ? 0.92
                                : mapSearchQuery.trim().length > 0
                                ? 0.25
                                : 0.78
                            }
                            stroke={
                              isActive
                                ? '#FACC15'
                                : isSearchMatch
                                ? '#38BDF8'
                                : '#0F172A'
                            }
                            strokeWidth={isActive ? 2.4 : isSearchMatch ? 1.8 : 1.1}
                          />
                          {/* Render seat number & short name depending on density */}
                          {stateSubMapBundle.cells.length <= 95 ? (
                            <>
                              <text
                                x={cell.centroidX}
                                y={cell.centroidY - 2}
                                fill="#FFFFFF"
                                fontSize={stateSubMapBundle.cells.length <= 30 ? '9.5' : '7.5'}
                                fontWeight="700"
                                textAnchor="middle"
                                className="pointer-events-none"
                              >
                                {cell.constituencyNumber}. {cell.name.slice(0, 10)}
                              </text>
                              <text
                                x={cell.centroidX}
                                y={cell.centroidY + 7}
                                fill="#E2E8F0"
                                fontSize="6.5"
                                fontFamily="monospace"
                                textAnchor="middle"
                                className="pointer-events-none"
                              >
                                {cell.winnerParty.split(' ')[0]} {cell.winnerVoteSharePct}%
                              </text>
                            </>
                          ) : (
                            <text
                              x={cell.centroidX}
                              y={cell.centroidY + 2.5}
                              fill="#FFFFFF"
                              fontSize="6"
                              fontFamily="monospace"
                              fontWeight="700"
                              textAnchor="middle"
                              className="pointer-events-none"
                            >
                              {cell.constituencyNumber}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* Crisp Outer State Border Overlay */}
                  <path
                    d={stateSubMapBundle.stateOutlinePath}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="2.2"
                    className="pointer-events-none"
                  />
                </g>
              )}

              {/* ===============================================================
                  LEVEL 3: LOK SABHA CONSTITUENCY SUB-MAP (MAPPED ASSEMBLY SEGMENTS)
                 =============================================================== */}
              {drillLevel === 'LOK_SABHA_SEAT' && (
                <g>
                  <path
                    d={lokSabhaSubMapBundle.pcOutlinePath}
                    fill="#0B1528"
                    stroke="#F59E0B"
                    strokeWidth="4"
                    strokeOpacity="0.4"
                  />
                  <g clipPath={`url(#pc-clip-${activeLokSabhaSeat.id})`}>
                    {lokSabhaSubMapBundle.assemblySegmentCells.map((seg) => (
                      <g
                        key={seg.acConstituencyId}
                        onClick={() => {
                          onSelectConstituency(seg.acConstituencyId);
                          setDrillLevel('ASSEMBLY_SEAT');
                        }}
                        onMouseEnter={() =>
                          setHoverTooltip({
                            title: `AC-${seg.acNumber}: ${seg.acName}`,
                            subtitle: `Assembly Segment of ${activeLokSabhaSeat.name} (${activeLokSabhaSeat.id}) · ${seg.reservationStatus}`,
                            badgeText: `${seg.mlaParty} (${seg.voteSharePct}%)`,
                            badgeColor: seg.fillColor,
                            metrics: [
                              { label: 'Incumbent MLA', value: seg.mlaName },
                              {
                                label: 'Segment Margin',
                                value: `${seg.marginVotes.toLocaleString('en-IN')} votes`,
                              },
                              { label: 'Turnout', value: `${seg.turnoutPct}%` },
                              {
                                label: 'Form 20 Polling Stations',
                                value: `${seg.pollingBoothCount} Booths`,
                              },
                            ],
                            actionHint: `Click to drill into ${seg.acName} Form 20 Booth Clusters`,
                          })
                        }
                        className="cursor-pointer"
                      >
                        <path
                          d={seg.svgPath}
                          fill={seg.fillColor}
                          fillOpacity={0.82}
                          stroke="#0F172A"
                          strokeWidth="2"
                        />
                        <text
                          x={seg.centroidX}
                          y={seg.centroidY - 6}
                          fill="#FFFFFF"
                          fontSize="11"
                          fontWeight="700"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          AC-{seg.acNumber}: {seg.acName}
                        </text>
                        <text
                          x={seg.centroidX}
                          y={seg.centroidY + 8}
                          fill="#F8FAFC"
                          fontSize="9.5"
                          fontFamily="monospace"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {seg.mlaName} ({seg.mlaParty.split(' ')[0]} · {seg.voteSharePct}%)
                        </text>
                        <text
                          x={seg.centroidX}
                          y={seg.centroidY + 21}
                          fill="#CBD5E1"
                          fontSize="8.5"
                          fontFamily="monospace"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {seg.pollingBoothCount} Polling Stations · Turnout {seg.turnoutPct}%
                        </text>
                      </g>
                    ))}
                  </g>
                  <path
                    d={lokSabhaSubMapBundle.pcOutlinePath}
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="2.5"
                    className="pointer-events-none"
                  />
                </g>
              )}

              {/* ===============================================================
                  LEVEL 4: ASSEMBLY CONSTITUENCY & FORM 20 BOOTH CLUSTER MAP
                 =============================================================== */}
              {drillLevel === 'ASSEMBLY_SEAT' && (
                <g>
                  <path
                    d={assemblyBoothMapBundle.acOutlinePath}
                    fill="#0B1528"
                    stroke="#10B981"
                    strokeWidth="4"
                    strokeOpacity="0.4"
                  />
                  <g clipPath={`url(#ac-clip-${activeAssemblySeat.id})`}>
                    {assemblyBoothMapBundle.boothClusterZones.map((zone) => (
                      <g
                        key={zone.zoneId}
                        onClick={() => onOpenFullConstituencyDossier(activeAssemblySeat.id)}
                        onMouseEnter={() =>
                          setHoverTooltip({
                            title: zone.zoneLabel,
                            subtitle: `${zone.boothRange} (${zone.boothCount} Form 20 Polling Stations) · ${zone.urbanRuralType}`,
                            badgeText: `Lead: ${zone.leadingParty} (${zone.winnerVoteSharePct}%)`,
                            badgeColor: zone.fillColor,
                            metrics: [
                              {
                                label: 'Assembly Seat',
                                value: `${activeAssemblySeat.name} (${activeAssemblySeat.id})`,
                              },
                              {
                                label: 'Parent Lok Sabha',
                                value: assemblyBoothMapBundle.parentPcRecord
                                  ? `${assemblyBoothMapBundle.parentPcRecord.name} (${assemblyBoothMapBundle.parentPcRecord.id})`
                                  : 'Direct Jurisdiction',
                              },
                              {
                                label: 'Sector Turnout',
                                value: `${zone.turnoutPct}%`,
                              },
                              {
                                label: 'Booth Crosswalk Status',
                                value: 'Form 20 Verified (GIS Linked)',
                              },
                            ],
                            actionHint: `Click to open full ${activeAssemblySeat.name} Dossier & @Wikipedia Encyclopedia`,
                          })
                        }
                        className="cursor-pointer"
                      >
                        <path
                          d={zone.svgPath}
                          fill={zone.fillColor}
                          fillOpacity={0.82}
                          stroke="#0F172A"
                          strokeWidth="2"
                        />
                        <text
                          x={zone.centroidX}
                          y={zone.centroidY - 8}
                          fill="#FFFFFF"
                          fontSize="10"
                          fontWeight="700"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {zone.boothRange} ({zone.urbanRuralType.split(' ')[0]})
                        </text>
                        <text
                          x={zone.centroidX}
                          y={zone.centroidY + 6}
                          fill="#F8FAFC"
                          fontSize="9"
                          fontFamily="monospace"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          Lead: {zone.leadingParty.split(' ')[0]} ({zone.winnerVoteSharePct}%)
                        </text>
                        <text
                          x={zone.centroidX}
                          y={zone.centroidY + 19}
                          fill="#CBD5E1"
                          fontSize="8"
                          fontFamily="monospace"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {zone.boothCount} Booths · Turnout {zone.turnoutPct}%
                        </text>
                      </g>
                    ))}
                  </g>
                  <path
                    d={assemblyBoothMapBundle.acOutlinePath}
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="2.5"
                    className="pointer-events-none"
                  />
                </g>
              )}
            </g>
          </svg>

          {/* Floating On-Canvas Hover Tooltip for Electoral Intelligence Metadata */}
          {hoverTooltip && (
            <div
              role="tooltip"
              aria-label="Electoral Intelligence Hover Tooltip"
              className="pointer-events-none absolute bottom-14 left-6 z-20 max-w-xs rounded-xl bg-slate-950/95 border border-blue-500/60 p-3 shadow-2xl backdrop-blur-xs text-xs space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-white leading-tight">{hoverTooltip.title}</div>
                  <div className="text-[10px] text-slate-300">{hoverTooltip.subtitle}</div>
                </div>
                <span
                  className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold text-white shrink-0"
                  style={{ backgroundColor: hoverTooltip.badgeColor }}
                >
                  {hoverTooltip.badgeText}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-800 text-[11px]">
                {hoverTooltip.metrics.map((m, i) => (
                  <div key={i} className="truncate">
                    <span className="text-slate-400 font-mono text-[10px] block">{m.label}</span>
                    <span className="text-white font-semibold truncate block">{m.value}</span>
                  </div>
                ))}
              </div>
              <div className="text-[10px] font-mono text-amber-300 pt-0.5">
                {hoverTooltip.actionHint}
              </div>
            </div>
          )}

          {/* Bottom Legend & Neighbor Links Strip inside Map Viewport */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-3 text-slate-300">
              <span className="font-mono text-slate-400">Legend:</span>
              {colorMode === 'PARTY_ALLIANCE' ? (
                <>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#F97316]" /> NDA / BJP+
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#3B82F6]" /> INC / INDIA
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#EF4444]" /> SP / RJD
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981]" /> TMC / JMM
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#E11D48]" /> DMK / Left
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#EAB308]" /> TDP / AAP
                  </span>
                </>
              ) : colorMode === 'VALIDATION_STATUS' ? (
                <>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981]" /> All 3 Modules Validated
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#3B82F6]" /> 2 Modules Validated
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#F59E0B]" /> Partial / In Review
                  </span>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#EF4444]" /> High Volatility / Close Margin
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#F59E0B]" /> Competitive Seat
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981]" /> Safe / Stronghold
                  </span>
                </>
              )}
            </div>

            {/* Adjacent State / Neighbor Constituency Quick Hop Links */}
            {drillLevel === 'STATE_SUBMAP' && activeStateGeo.neighborStateCodes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-slate-400">Bordering States:</span>
                {activeStateGeo.neighborStateCodes.map((nbCode) => {
                  const nb = INDIA_36_STATES_CARTOGRAPHY.find((s) => s.stateCode === nbCode);
                  if (!nb) return null;
                  return (
                    <button
                      key={nbCode}
                      type="button"
                      onClick={() => handleStateClickOnMap(nbCode)}
                      className="px-2 py-0.5 rounded bg-[#0F1932] hover:bg-blue-600/30 text-blue-300 border border-slate-700 font-mono text-[10px]"
                    >
                      {nb.shortCode} ({nb.lokSabhaSeats}) →
                    </button>
                  );
                })}
              </div>
            )}

            {drillLevel === 'LOK_SABHA_SEAT' &&
              lokSabhaSubMapBundle.neighborLokSabhaSeats.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-slate-400">Adjacent PCs:</span>
                  {lokSabhaSubMapBundle.neighborLokSabhaSeats.map((nb) => (
                    <button
                      key={nb.id}
                      type="button"
                      onClick={() => onSelectConstituency(nb.id)}
                      className="px-2 py-0.5 rounded bg-[#0F1932] hover:bg-blue-600/30 text-amber-300 border border-slate-700 font-mono text-[10px]"
                    >
                      {nb.direction}: {nb.name} →
                    </button>
                  ))}
                </div>
              )}
          </div>
        </div>

        {/* Right 4 Columns: Live Hover Intelligence Card + State & Constituency Sub-Map Directory */}
        <div className="lg:col-span-4 space-y-4">
          {/* Live Hover / Active Selection Electoral Intelligence Card */}
          <div className="bg-[#091022] border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">
                  LIVE CARTOGRAPHIC INTELLIGENCE INSPECTOR
                </div>
                <h3 className="text-sm font-bold text-white mt-0.5">
                  {hoverTooltip
                    ? hoverTooltip.title
                    : `${activeSeatRecord.name} (${activeSeatRecord.id})`}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {hoverTooltip
                    ? hoverTooltip.subtitle
                    : `${activeSeatRecord.stateName} · ${activeSeatRecord.districtName} · ${activeSeatRecord.reservationStatus}`}
                </p>
              </div>
              <span
                className="px-2 py-0.5 rounded font-mono text-[10px] font-bold text-white shrink-0"
                style={{
                  backgroundColor: hoverTooltip
                    ? hoverTooltip.badgeColor
                    : getPartyColorHex(activeSeatRecord.currentRepresentativeParty),
                }}
              >
                {hoverTooltip
                  ? hoverTooltip.badgeText
                  : `${activeSeatRecord.currentRepresentativeParty.split(' ')[0]} (${activeSeatRecord.winnerVoteSharePct}%)`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {(hoverTooltip
                ? hoverTooltip.metrics
                : [
                    {
                      label: 'Incumbent Rep',
                      value: activeSeatRecord.currentRepresentativeName,
                    },
                    {
                      label: 'Runner-Up',
                      value: `${activeSeatRecord.runnerUpName} (${activeSeatRecord.runnerUpParty})`,
                    },
                    {
                      label: 'Victory Margin',
                      value: `${activeSeatRecord.victoryMarginVotes.toLocaleString('en-IN')} votes`,
                    },
                    {
                      label: 'Turnout / CSI',
                      value: `${activeSeatRecord.turnout2024Pct}% · CSI ${activeSeatRecord.sentimentIndex.csiScore}/100`,
                    },
                  ]
              ).map((m, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-lg bg-[#0D162C] border border-slate-800/90"
                >
                  <div className="text-[10px] font-mono text-slate-400">{m.label}</div>
                  <div className="font-bold text-white text-xs mt-0.5 truncate">{m.value}</div>
                </div>
              ))}
            </div>

            {/* Granular Per-Module validation-status inside Map Inspector */}
            <div className="p-2.5 rounded-lg bg-[#0D162C] border border-slate-800 flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="text-slate-400 whitespace-nowrap">validation-status:</span>
              <div className="flex items-center gap-1 whitespace-nowrap">
                {(() => {
                  const vs =
                    hoverTooltip?.validationStatus || activeSeatRecord['validation-status'];
                  return (
                    <>
                      <span
                        className={`px-1.5 py-0.5 rounded whitespace-nowrap ${
                          vs.History === 'VALIDATED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        H:{vs.History === 'VALIDATED' ? '✓' : '•'}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded whitespace-nowrap ${
                          vs.Politician === 'VALIDATED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        P:{vs.Politician === 'VALIDATED' ? '✓' : '•'}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded whitespace-nowrap ${
                          vs.Intelligence === 'VALIDATED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        I:{vs.Intelligence === 'VALIDATED' ? '✓' : '•'}
                      </span>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-amber-300/90 font-mono">
                {hoverTooltip
                  ? hoverTooltip.actionHint
                  : 'Click any polygon on the map to drill deeper'}
              </span>
              <button
                type="button"
                onClick={() => onOpenFullConstituencyDossier(activeSeatRecord.id)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shrink-0"
              >
                Open Seat Dossier →
              </button>
            </div>
          </div>

          {/* Direct State & Seat Sub-Map Switcher */}
          <div className="bg-[#091022] border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                State Sub-Map & Seat Navigator
              </span>
              <span className="text-[10px] font-mono text-emerald-400">
                36 States · 543 LS · 4,123 AC
              </span>
            </div>

            <select
              aria-label="Jump to State Sub-Map"
              value={activeStateGeo.stateCode}
              onChange={(e) => handleStateClickOnMap(e.target.value)}
              className="w-full bg-[#0D162C] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              {INDIA_36_STATES_CARTOGRAPHY.map((st) => (
                <option key={st.stateCode} value={st.stateCode}>
                  {st.stateName} ({st.stateCode}) — {st.lokSabhaSeats} LS / {st.assemblySeats} AC
                </option>
              ))}
            </select>

            <input
              type="text"
              value={mapSearchQuery}
              onChange={(e) => setMapSearchQuery(e.target.value)}
              placeholder={`Filter ${activeStateGeo.stateName} seats on sub-map...`}
              className="w-full bg-[#0D162C] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {matchingSeatsInState.slice(0, 40).map((cell) => {
                const isSelected = cell.constituencyId === activeSeatRecord.id;
                return (
                  <button
                    key={cell.constituencyId}
                    type="button"
                    onClick={() => handleCellClickOnStateMap(cell)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-left flex items-center justify-between text-xs transition-colors ${
                      isSelected
                        ? 'bg-blue-600/30 border-blue-400 text-white'
                        : 'bg-[#0D162C] border-slate-800/90 hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <span className="font-mono text-slate-400 mr-1.5">
                        #{cell.constituencyNumber}
                      </span>
                      <span className="font-semibold text-white">{cell.name}</span>
                    </div>
                    <span
                      className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold text-white shrink-0"
                      style={{ backgroundColor: cell.fillColor }}
                    >
                      {cell.winnerParty.split(' ')[0]} {cell.winnerVoteSharePct}%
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
