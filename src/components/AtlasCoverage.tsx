import React from 'react';
import { Globe, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { NationalConstituencyRecord } from '../domain/nationalConstituencyRegistry';
import {
  ElectoralMapDrillLevel,
  INDIA_36_STATES_CARTOGRAPHY,
} from '../domain/indiaElectoralMapEngine';
import { InteractiveElectoralAtlas } from './InteractiveElectoralAtlas';

export interface AtlasCoverageProps {
  constituencies: NationalConstituencyRecord[];
  selectedStateCode: string;
  selectedConstituencyId: string;
  onSelectState: (stateCode: string) => void;
  onSelectConstituency: (constituencyId: string) => void;
  onOpenFullConstituencyDossier: (constituencyId: string) => void;
  initialDrillLevel?: ElectoralMapDrillLevel;
}

export const AtlasCoverage: React.FC<AtlasCoverageProps> = ({
  constituencies,
  selectedStateCode,
  selectedConstituencyId,
  onSelectState,
  onSelectConstituency,
  onOpenFullConstituencyDossier,
  initialDrillLevel = 'NATIONAL_INDIA',
}) => {
  const totalLokSabha = constituencies.filter(
    (c) => c.constituencyType === 'LOK_SABHA'
  ).length;
  const totalAssembly = constituencies.filter(
    (c) => c.constituencyType === 'STATE_ASSEMBLY'
  ).length;
  const fullyValidatedCount = constituencies.filter(
    (c) =>
      c['validation-status'].History === 'VALIDATED' &&
      c['validation-status'].Politician === 'VALIDATED' &&
      c['validation-status'].Intelligence === 'VALIDATED'
  ).length;

  return (
    <section
      aria-label="AtlasCoverage Interactive D3.js Electoral Map Module"
      className="space-y-6"
    >
      {/* Module Header Strip */}
      <div className="bg-[#0B1328] border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-950/90 border border-blue-700/60 text-blue-300 text-[11px] font-mono">
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span>ATLASCOVERAGE MODULE · D3.JS 4-LEVEL INTERACTIVE SVG ELECTORAL MAP</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            AtlasCoverage — All-India State &amp; Constituency D3.js Drill-Down Map
          </h1>
          <p className="text-xs text-slate-300 max-w-3xl">
            Click any of the <strong className="text-white">36 States &amp; Union Territories</strong>{' '}
            on the interactive D3.js SVG map to drill down into{' '}
            <strong className="text-amber-300">{totalLokSabha} Lok Sabha</strong> and{' '}
            <strong className="text-emerald-300">
              {totalAssembly.toLocaleString('en-IN')} State Assembly
            </strong>{' '}
            constituency-level boundaries, and hover over any polygon to inspect electoral
            intelligence metadata.
          </p>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 text-xs">
          <div className="p-3 rounded-xl bg-[#0F1932] border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <Globe className="w-3 h-3 text-blue-400" /> STATES &amp; UTS
            </div>
            <div className="text-lg font-extrabold font-mono text-white mt-0.5">
              {INDIA_36_STATES_CARTOGRAPHY.length} / 36
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0F1932] border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-400" /> LOK SABHA
            </div>
            <div className="text-lg font-extrabold font-mono text-white mt-0.5">
              {totalLokSabha} / 543
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0F1932] border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-emerald-400" /> ASSEMBLY
            </div>
            <div className="text-lg font-extrabold font-mono text-white mt-0.5">
              {totalAssembly.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0F1932] border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" /> 3-MOD VERIFIED
            </div>
            <div className="text-lg font-extrabold font-mono text-emerald-400 mt-0.5">
              {fullyValidatedCount.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive D3.js SVG Map with 4-Level State -> Constituency -> Segment -> Booth Drill-Down */}
      <InteractiveElectoralAtlas
        constituencies={constituencies}
        selectedStateCode={selectedStateCode}
        selectedConstituencyId={selectedConstituencyId}
        onSelectState={onSelectState}
        onSelectConstituency={onSelectConstituency}
        onOpenFullConstituencyDossier={onOpenFullConstituencyDossier}
        initialDrillLevel={initialDrillLevel}
      />
    </section>
  );
};
