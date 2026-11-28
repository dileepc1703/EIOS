import React, { useState } from 'react';
import { FileSearch, CheckCircle2, AlertTriangle, Calculator } from 'lucide-react';
import { evaluateBoothCrosswalk } from '../domain/eiosEngine';
import { ConstituencyDossier, ProvenanceMetadata } from '../domain/eiosTypes';

interface ConstituencyBoothViewProps {
  dossiers: ConstituencyDossier[];
  onInspectProvenance: (title: string, subtitle: string, provenance: ProvenanceMetadata) => void;
}

export const ConstituencyBoothView: React.FC<ConstituencyBoothViewProps> = ({
  dossiers,
  onInspectProvenance,
}) => {
  const [selectedDossierId, setSelectedDossierId] = useState<string>(dossiers[0]?.id || 'PC-UP-77');

  // Interactive Booth Crosswalk Evaluator state
  const [cwPs2019, setCwPs2019] = useState('142');
  const [cwPs2024, setCwPs2024] = useState('148');
  const [cwBldg2019, setCwBldg2019] = useState('Prathamik Vidyalaya Kabirchaura Room 1');
  const [cwBldg2024, setCwBldg2024] = useState('Prathamik Vidyalaya Kabirchaura Room 1');
  const [cwLoc2019, setCwLoc2019] = useState('Kabirchaura Ward');
  const [cwLoc2024, setCwLoc2024] = useState('Kabirchaura Ward');
  const [cwElec2019, setCwElec2019] = useState(980);
  const [cwElec2024, setCwElec2024] = useState(1042);
  const [cwPolled2024, setCwPolled2024] = useState(618);
  const [cwIsSplit, setCwIsSplit] = useState(false);

  const activeDossier =
    dossiers.find((d) => d.id === selectedDossierId) || dossiers[0];

  const liveCrosswalkEval = evaluateBoothCrosswalk({
    psNumber2019: cwPs2019,
    psNumber2024: cwPs2024,
    building2019: cwBldg2019,
    building2024: cwBldg2024,
    locality2019: cwLoc2019,
    locality2024: cwLoc2024,
    electors2019: Number(cwElec2019) || 0,
    electors2024: Number(cwElec2024) || 0,
    votesPolled2024: Number(cwPolled2024) || 0,
    isSplitPart: cwIsSplit,
  });

  return (
    <div className="space-y-8">
      {/* Constituency Selector & Identity Header */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono text-slate-500">
              CONSTITUENCY DOSSIER & BOOTH-FIRST ANALYTICS · SPEC §4, §5 & §6
            </div>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              {activeDossier.name} ({activeDossier.officialCode}) — {activeDossier.stateName}
            </h1>
            <p className="mt-1 text-xs text-slate-600 font-mono">
              {activeDossier.delimitationOrderRef} · Reservation: {activeDossier.reservationStatus}{' '}
              · {activeDossier.geometrySource}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-md shrink-0">
            {dossiers.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDossierId(d.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  d.id === activeDossier.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {d.officialCode}: {d.name} ({d.type})
              </button>
            ))}
          </div>
        </div>

        {/* Statutory Metrics Strip — Keeping Electoral Roll Change Separate from Turnout Change (Spec §6) */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 text-xs">
          <div>
            <div className="text-slate-500">Registered Electors · Statutory Roll</div>
            <div className="mt-1 text-xl font-semibold font-mono text-slate-900 tabular-nums">
              {activeDossier.totalElectors.toLocaleString('en-IN')}
            </div>
            <div className="mt-1 font-mono text-slate-700 tabular-nums">
              Roll Net Change vs Prior Cycle:{' '}
              {activeDossier.rollChangeSincePriorPct >= 0 ? '+' : ''}
              {activeDossier.rollChangeSincePriorPct}%
            </div>
            <div className="mt-0.5 text-slate-500">
              Kept strictly separate from turnout shift (Spec §6)
            </div>
          </div>

          <div>
            <div className="text-slate-500">Total Votes Polled & Turnout</div>
            <div className="mt-1 text-xl font-semibold font-mono text-slate-900 tabular-nums">
              {activeDossier.totalVotesPolled.toLocaleString('en-IN')} ({activeDossier.turnoutPct}%)
            </div>
            <div className="mt-1 font-mono text-slate-700 tabular-nums">
              Turnout Delta vs Prior Cycle:{' '}
              {activeDossier.turnoutDeltaPct >= 0 ? '+' : ''}
              {activeDossier.turnoutDeltaPct} pp
            </div>
            <div className="mt-0.5 text-slate-500">
              Denominator: {activeDossier.totalElectors.toLocaleString('en-IN')} total electors
            </div>
          </div>

          <div>
            <div className="text-slate-500">Valid Votes & NOTA Recorded</div>
            <div className="mt-1 text-xl font-semibold font-mono text-slate-900 tabular-nums">
              {activeDossier.validVotes.toLocaleString('en-IN')} Valid
            </div>
            <div className="mt-1 font-mono text-slate-700 tabular-nums">
              NOTA: {activeDossier.notaVotes.toLocaleString('en-IN')} (
              {((activeDossier.notaVotes / activeDossier.totalVotesPolled) * 100).toFixed(2)}%)
            </div>
            <div className="mt-0.5 text-slate-500">
              Source: ECI Form 21E & Form 20 Final Result Sheet
            </div>
          </div>

          <div>
            <div className="text-slate-500">Statutory Verification Status</div>
            <div className="mt-1 text-sm font-semibold font-mono text-slate-900">
              {activeDossier.resultStatus}
            </div>
            <div className="mt-1 text-slate-700">{activeDossier.electionCycleTitle}</div>
            <div className="mt-0.5 text-slate-500">
              RO statutory records prioritized over derivative index cards
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Candidate Results & Form 26 Self-Declared Affidavit Summary */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              01. Statutory Candidate Results & Form 26 Affidavit Audit
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Spec §4 Rule: Allegation is not conviction. Affidavit assets, liabilities, and pending
              cases are self-declared under oath unless separately verified.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Denominators: Valid Votes ({activeDossier.validVotes.toLocaleString('en-IN')}) & Total
            Electors ({activeDossier.totalElectors.toLocaleString('en-IN')})
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 pr-3">Rank & Candidate</th>
                <th className="py-2.5 px-3">Party & Cycle Alliance</th>
                <th className="py-2.5 px-3 text-right">EVM + Postal = Total</th>
                <th className="py-2.5 px-3 text-right">Share (Valid / Electors)</th>
                <th className="py-2.5 px-3">Form 26 Self-Declared Assets & Liabilities</th>
                <th className="py-2.5 px-3">Pending Cases vs. Convictions</th>
                <th className="py-2.5 pl-3 text-right">Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {activeDossier.candidates.map((cand) => (
                <tr key={cand.candidateId} className="hover:bg-slate-50">
                  <td className="py-3.5 pr-3">
                    <div className="font-semibold text-slate-900">
                      #{cand.rank} {cand.canonicalName}{' '}
                      {cand.isWinner ? '· DECLARED WINNER' : ''}
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {cand.affidavitSummary.educationDeclared} ·{' '}
                      {cand.affidavitSummary.professionDeclared}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-900">
                      {cand.partyCode} ({cand.partyFullName})
                    </div>
                    <div className="font-mono text-slate-500">
                      Alliance: {cand.allianceName} [{cand.allianceCycleStatus}]
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                    <div className="font-semibold text-slate-900">
                      {cand.totalVotes.toLocaleString('en-IN')}
                    </div>
                    <div className="text-slate-500">
                      EVM: {cand.evmVotes.toLocaleString('en-IN')} · Postal: {cand.postalVotes}
                    </div>
                    {cand.isWinner && (
                      <div className="text-emerald-700 font-medium">
                        Margin: +{cand.marginVotes.toLocaleString('en-IN')}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                    <div className="font-semibold text-slate-900">
                      {cand.voteShareValidPct.toFixed(2)}% (Valid)
                    </div>
                    <div className="text-slate-500">
                      {cand.voteShareElectorsPct.toFixed(2)}% (Electors)
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono tabular-nums">
                    <div>Movable: {cand.affidavitSummary.declaredMovableAssetsInr}</div>
                    <div>Immovable: {cand.affidavitSummary.declaredImmovableAssetsInr}</div>
                    <div className="text-slate-500">
                      Liabilities: {cand.affidavitSummary.declaredLiabilitiesInr}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-mono">
                      Pending Cases (Allegations): {cand.affidavitSummary.selfDeclaredPendingCases}{' '}
                      · Convictions: {cand.affidavitSummary.convictionsStated}
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {cand.affidavitSummary.affidavitCaveat}
                    </div>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectProvenance(
                          `${cand.canonicalName} (${cand.partyCode}) — ${activeDossier.name}`,
                          cand.provenance.pageRowAnchor,
                          cand.provenance
                        )
                      }
                      className="inline-flex items-center gap-1 font-medium text-slate-900 hover:underline whitespace-nowrap"
                    >
                      <FileSearch className="w-3.5 h-3.5" />
                      <span>Cite Row</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Booth-First Polling-Station Master & Crosswalk Version Table */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              02. Booth-First Polling-Station Master & Crosswalk Registry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Spec §4 & §5 Mandate: Booth number is NOT booth identity. Crosswalks version
              MATCH, RENUMBERED, SPLIT, MOVED, and DATA_CONFLICT without false 1:1 matching.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Search Hierarchy: ECI → CEO → DEO → RO Form 20 → SSR Parts
          </span>
        </div>

        {activeDossier.booths.length === 0 ? (
          <div className="mt-4 p-5 bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
            <div className="font-semibold text-slate-900">
              Booth-Level Crosswalk Status for {activeDossier.name}: PARTIAL / DOCUMENTED SEARCH LOG
            </div>
            <p>
              Per Spec §5 & Acceptance Test #7, EIOS never infers booth votes from AC totals or
              claims booth coverage from constituency-level aggregates. Switch to{' '}
              <button
                type="button"
                onClick={() => setSelectedDossierId('PC-UP-77')}
                className="font-semibold underline text-slate-900"
              >
                S24-PC77 Varanasi
              </button>{' '}
              to inspect the verified Form 20 Booth-First Crosswalk table for segment 388-Varanasi
              North, or use the interactive Booth Crosswalk Evaluator below.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-medium">
                  <th className="py-2.5 pr-3">Stable Booth UUID & PS Numbers</th>
                  <th className="py-2.5 px-3">2024 vs. 2019 Building & Ward</th>
                  <th className="py-2.5 px-3">Crosswalk Relationship</th>
                  <th className="py-2.5 px-3 text-right">2024 Electors / Polled</th>
                  <th className="py-2.5 px-3">Anomaly Review Flag</th>
                  <th className="py-2.5 pl-3 text-right">Form 20 Anchor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {activeDossier.booths.map((b) => (
                  <tr key={b.stableBoothUuid} className="hover:bg-slate-50">
                    <td className="py-3.5 pr-3 font-mono">
                      <div className="font-semibold text-slate-900">{b.stableBoothUuid}</div>
                      <div className="text-slate-600 mt-0.5">
                        2024 PS: <span className="font-semibold">{b.psNumber2024}</span> · 2019 PS:{' '}
                        <span className="font-semibold">{b.psNumber2019}</span>
                      </div>
                      <div className="text-slate-500">{b.partSection}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-900">2024: {b.buildingName2024}</div>
                      <div className="text-slate-500 mt-0.5">2019: {b.buildingName2019}</div>
                      <div className="text-slate-500">Locality: {b.localityWard}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-mono font-semibold text-slate-900">
                        {b.crosswalkRelationship} · Conf: {b.crosswalkConfidence}%
                      </div>
                      <div className="text-slate-600 mt-0.5 max-w-xs">{b.crosswalkEvidence}</div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">
                      <div className="font-semibold text-slate-900">
                        {b.votesPolled2024.toLocaleString('en-IN')} /{' '}
                        {b.electors2024.toLocaleString('en-IN')}
                      </div>
                      <div className="text-slate-600">
                        Turnout: {b.turnoutPct2024}% · NOTA: {b.notaVotes2024}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div
                        className={`font-mono font-semibold ${
                          b.anomalyFlag === 'DATA_CONFLICT' || b.anomalyFlag === 'INVESTIGATE'
                            ? 'text-red-700'
                            : b.anomalyFlag === 'WATCH'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        Flag: {b.anomalyFlag}
                      </div>
                      <div className="text-slate-600 mt-0.5 max-w-xs">{b.anomalyReason}</div>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onInspectProvenance(
                            `${b.stableBoothUuid} (PS-${b.psNumber2024})`,
                            b.provenance.pageRowAnchor,
                            b.provenance
                          )
                        }
                        className="inline-flex items-center gap-1 font-medium text-slate-900 hover:underline whitespace-nowrap"
                      >
                        <FileSearch className="w-3.5 h-3.5" />
                        <span>Form 20 Row</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Interactive Booth Crosswalk & Anomaly Verification Workbench */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Interactive Booth Crosswalk & Anomaly Rule Verifier (Test 2019 → 2024 Revision Pairs)
            </h3>
            <span className="text-xs font-mono text-slate-500">
              Pure Engine: evaluateBoothCrosswalk()
            </span>
          </div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <label htmlFor="cw-ps2019" className="block text-slate-600 mb-1">
                2019 PS No.
              </label>
              <input
                id="cw-ps2019"
                type="text"
                value={cwPs2019}
                onChange={(e) => setCwPs2019(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono"
              />
            </div>
            <div>
              <label htmlFor="cw-ps2024" className="block text-slate-600 mb-1">
                2024 PS No.
              </label>
              <input
                id="cw-ps2024"
                type="text"
                value={cwPs2024}
                onChange={(e) => setCwPs2024(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono"
              />
            </div>
            <div>
              <label htmlFor="cw-bldg2019" className="block text-slate-600 mb-1">
                2019 Building
              </label>
              <input
                id="cw-bldg2019"
                type="text"
                value={cwBldg2019}
                onChange={(e) => setCwBldg2019(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label htmlFor="cw-bldg2024" className="block text-slate-600 mb-1">
                2024 Building
              </label>
              <input
                id="cw-bldg2024"
                type="text"
                value={cwBldg2024}
                onChange={(e) => setCwBldg2024(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label htmlFor="cw-elec2024" className="block text-slate-600 mb-1">
                2024 Electors
              </label>
              <input
                id="cw-elec2024"
                type="number"
                value={cwElec2024}
                onChange={(e) => setCwElec2024(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono"
              />
            </div>
            <div>
              <label htmlFor="cw-polled2024" className="block text-slate-600 mb-1">
                2024 Votes Polled
              </label>
              <input
                id="cw-polled2024"
                type="number"
                value={cwPolled2024}
                onChange={(e) => setCwPolled2024(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded font-mono"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 p-3 bg-slate-50 border border-slate-200 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cwIsSplit}
                  onChange={(e) => setCwIsSplit(e.target.checked)}
                />
                <span>Auxiliary Split Part (&gt;1,500 Electors)</span>
              </label>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                Resolved Crosswalk:{' '}
                <strong className="text-slate-900">{liveCrosswalkEval.relationship}</strong> (
                {liveCrosswalkEval.confidence}% conf)
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                Anomaly Flag:{' '}
                <strong className="text-slate-900">{liveCrosswalkEval.anomalyFlag}</strong>
              </span>
            </div>
            <div className="text-slate-600">{liveCrosswalkEval.anomalyReason}</div>
          </div>
        </div>
      </section>

      {/* Section 3: Governance Indicators (Announcement vs Allocation vs Audited Impact) & Falsifiers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 bg-white border border-slate-200 p-6">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              03. Issue & Governance Evidence (Announcement vs. Audited Outcome)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Spec §3 & §4: Government publicity is treated as an attributed claim; separated from
              budget allocation, expenditure, and CAG-audited outcome.
            </p>
          </div>
          <div className="divide-y divide-slate-200 text-xs">
            {activeDossier.issueIndicators.map((ind, idx) => (
              <div key={idx} className="py-4 space-y-2">
                <div className="flex items-center justify-between font-mono text-slate-600">
                  <span>
                    {ind.category} · As of {ind.asOfDate}
                  </span>
                  <span className="font-semibold text-slate-900">
                    Epistemic: {ind.epistemicClass}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{ind.indicatorName}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 border border-slate-200">
                  <div>
                    <span className="text-slate-500 block">1. Attributed Announcement:</span>
                    <span className="text-slate-800 mt-0.5 block">{ind.announcementClaim}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">2. Sanctioned Allocation:</span>
                    <span className="text-slate-900 font-mono font-medium mt-0.5 block">
                      {ind.budgetAllocation}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">3. Audited Output / Ground Status:</span>
                    <span className="text-slate-900 font-medium mt-0.5 block">
                      {ind.auditedExpenditureOrOutput}
                    </span>
                  </div>
                </div>
                <div className="text-slate-500 font-mono">
                  Denominator: {ind.denominator} · Source: {ind.sourceAuthority}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                04. Documented Contradictions, Gaps & Falsifiers
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Spec §6: Explicit uncertainty, missing-data search trail, and falsification checks
              </p>
            </div>

            <div className="text-xs space-y-2">
              <div className="font-semibold text-slate-900">
                Contradictions & Comparability Caveats:
              </div>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                {activeDossier.contradictionsAndGaps.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="text-xs space-y-2 pt-2 border-t border-slate-200">
              <div className="font-semibold text-slate-900">
                What Would Falsify Current Dossier Conclusions:
              </div>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                {activeDossier.falsifiers.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="text-xs space-y-2 pt-2 border-t border-slate-200">
              <div className="font-semibold text-slate-900">Next Verification Actions:</div>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                {activeDossier.nextVerificationActions.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
