import React, { useState } from 'react';
import {
  Sliders,
  FileText,
  FileSearch,
  History,
  CheckCircle2,
  Download,
  ShieldCheck,
} from 'lucide-react';
import { runConditionalScenarioSimulation } from '../domain/eiosEngine';
import {
  AuditLogEvent,
  ConstituencyDossier,
  DocumentArchiveRecord,
  ProvenanceMetadata,
  RbacRole,
  ScenarioSimulationInput,
  ScenarioSimulationOutput,
} from '../domain/eiosTypes';

interface ScenarioDocumentGovernanceViewProps {
  mode: 'scenario' | 'documents';
  dossiers: ConstituencyDossier[];
  documents: DocumentArchiveRecord[];
  auditEvents: AuditLogEvent[];
  activeRole: RbacRole;
  onRunScenarioServer: (input: ScenarioSimulationInput & { actorRole: RbacRole }) => Promise<void>;
  onSubmitOcrCorrection: (payload: {
    docId: string;
    rowAnchor: string;
    correctedCol4: string;
    changeNote: string;
    actorRole: RbacRole;
  }) => Promise<void>;
  onInspectProvenance: (title: string, subtitle: string, provenance: ProvenanceMetadata) => void;
}

export const ScenarioDocumentGovernanceView: React.FC<ScenarioDocumentGovernanceViewProps> = ({
  mode,
  dossiers,
  documents,
  auditEvents,
  activeRole,
  onRunScenarioServer,
  onSubmitOcrCorrection,
  onInspectProvenance,
}) => {
  // Scenario Lab state
  const [constituencyId, setConstituencyId] = useState(dossiers[0]?.id || 'PC-UP-77');
  const [scenarioName, setScenarioName] = useState(
    'SSR-2027 Roll Expansion (+2.5%) & Third-Party Fragmentation Stress Test'
  );
  const [turnoutDelta, setTurnoutDelta] = useState<number>(2.5);
  const [rollAddition, setRollAddition] = useState<number>(2.5);
  const [transferEff, setTransferEff] = useState<number>(62);
  const [fragShift, setFragShift] = useState<number>(-3.0);
  const [uncertaintyBand, setUncertaintyBand] = useState<number>(3.5);
  const [isLoggingScenario, setIsLoggingScenario] = useState(false);

  const selectedDossier =
    dossiers.find((d) => d.id === constituencyId) || dossiers[0];

  const liveScenarioOutput: ScenarioSimulationOutput = runConditionalScenarioSimulation(
    selectedDossier,
    {
      constituencyId: selectedDossier.id,
      scenarioName,
      turnoutDeltaPctPoints: turnoutDelta,
      thirdPartyFragmentationShiftPct: fragShift,
      allianceTransferEfficiencyPct: transferEff,
      rollRevisionNetAdditionPct: rollAddition,
      pollUncertaintyBandPct: uncertaintyBand,
    }
  );

  // Document & OCR Viewer state
  const [selectedDocId, setSelectedDocId] = useState(
    documents[0]?.id || 'DOC-FORM20-UP-AC388-2024'
  );
  const activeDoc = documents.find((d) => d.id === selectedDocId) || documents[0];

  const [selectedRowAnchor, setSelectedRowAnchor] = useState(
    activeDoc?.extractedTableRows[3]?.rowAnchor ||
      activeDoc?.extractedTableRows[0]?.rowAnchor ||
      ''
  );
  const [correctedCol4, setCorrectedCol4] = useState(
    'Verified against physical RO Form 20 carbon sheet: Col 7 = 14 votes (Valid sum = 736)'
  );
  const [ocrChangeNote, setOcrChangeNote] = useState('');
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrSubmitting, setOcrSubmitting] = useState(false);

  const handleLogScenarioRun = async () => {
    setIsLoggingScenario(true);
    try {
      await onRunScenarioServer({
        constituencyId: selectedDossier.id,
        scenarioName,
        turnoutDeltaPctPoints: turnoutDelta,
        thirdPartyFragmentationShiftPct: fragShift,
        allianceTransferEfficiencyPct: transferEff,
        rollRevisionNetAdditionPct: rollAddition,
        pollUncertaintyBandPct: uncertaintyBand,
        actorRole: activeRole,
      });
    } finally {
      setIsLoggingScenario(false);
    }
  };

  const handleOcrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ocrChangeNote.trim()) {
      setOcrError(
        'Validation Error: An audit change note is required to create a new immutable OCR version.'
      );
      return;
    }
    setOcrError(null);
    setOcrSubmitting(true);
    try {
      await onSubmitOcrCorrection({
        docId: activeDoc.id,
        rowAnchor: selectedRowAnchor || activeDoc.extractedTableRows[0]?.rowAnchor,
        correctedCol4,
        changeNote: ocrChangeNote.trim(),
        actorRole: activeRole,
      });
      setOcrChangeNote('');
    } catch (err: any) {
      setOcrError(err?.message || 'Failed to save OCR version.');
    } finally {
      setOcrSubmitting(false);
    }
  };

  const handleExportScenarioReport = () => {
    const blob = new Blob([JSON.stringify(liveScenarioOutput, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${liveScenarioOutput.scenarioRunId.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (mode === 'scenario') {
    return (
      <div className="space-y-8">
        <section className="bg-white border border-slate-200 p-6">
          <div className="text-xs font-mono text-slate-500">
            CONDITIONAL SCENARIO & SENSITIVITY LAB · SPEC §1, §6 & ACCEPTANCE TEST #11
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Reproducible Conditional Scenario & Red-Team Counterfactual Lab
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-4xl">
            Spec §1 & §6 Mandate: Never publish deterministic seat predictions or assume mechanical
            community vote transfers. Every scenario stores its exact inputs, model version,
            explicit assumptions, sensitivity bounds, and what would falsify it.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 Columns: Parameter Controls */}
          <section className="lg:col-span-5 bg-white border border-slate-200 p-6 space-y-4 text-xs">
            <div className="pb-3 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                01. Scenario Input Parameters
              </h2>
              <p className="text-slate-500 mt-0.5">
                Roll revision changes and turnout changes are parameterized separately
              </p>
            </div>

            <div>
              <label htmlFor="scn-constituency" className="block font-medium text-slate-700 mb-1">
                Target Constituency Baseline
              </label>
              <select
                id="scn-constituency"
                value={constituencyId}
                onChange={(e) => setConstituencyId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900"
              >
                {dossiers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.officialCode}: {d.name} ({d.electionCycleTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="scn-name" className="block font-medium text-slate-700 mb-1">
                Scenario Title
              </label>
              <input
                id="scn-name"
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono mb-1">
                <label htmlFor="scn-roll">1. Electoral Roll Net Revision (%)</label>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {rollAddition >= 0 ? '+' : ''}
                  {rollAddition}%
                </span>
              </div>
              <input
                id="scn-roll"
                type="range"
                min={-3}
                max={8}
                step={0.5}
                value={rollAddition}
                onChange={(e) => setRollAddition(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono mb-1">
                <label htmlFor="scn-turnout">2. Turnout Shift vs Baseline (pp)</label>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {turnoutDelta >= 0 ? '+' : ''}
                  {turnoutDelta} pp
                </span>
              </div>
              <input
                id="scn-turnout"
                type="range"
                min={-8}
                max={10}
                step={0.5}
                value={turnoutDelta}
                onChange={(e) => setTurnoutDelta(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono mb-1">
                <label htmlFor="scn-transfer">
                  3. Non-Deterministic Coalition Transfer Efficiency (%)
                </label>
                <span className="font-semibold text-slate-900 tabular-nums">{transferEff}%</span>
              </div>
              <input
                id="scn-transfer"
                type="range"
                min={20}
                max={85}
                step={1}
                value={transferEff}
                onChange={(e) => setTransferEff(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono mb-1">
                <label htmlFor="scn-frag">4. Third-Party Fragmentation Shift (%)</label>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {fragShift >= 0 ? '+' : ''}
                  {fragShift}%
                </span>
              </div>
              <input
                id="scn-frag"
                type="range"
                min={-8}
                max={8}
                step={0.5}
                value={fragShift}
                onChange={(e) => setFragShift(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div>
              <div className="flex justify-between font-mono mb-1">
                <label htmlFor="scn-unc">5. Symmetric Uncertainty Band (±%)</label>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ±{uncertaintyBand}%
                </span>
              </div>
              <input
                id="scn-unc"
                type="range"
                min={1.5}
                max={7.5}
                step={0.5}
                value={uncertaintyBand}
                onChange={(e) => setUncertaintyBand(Number(e.target.value))}
                className="w-full accent-slate-900"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLogScenarioRun}
                disabled={isLoggingScenario}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {isLoggingScenario
                  ? 'Recording Run...'
                  : 'Commit Scenario Run to Audit Ledger'}
              </button>
              <button
                type="button"
                onClick={handleExportScenarioReport}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>
          </section>

          {/* Right 7 Columns: Reproducible Conditional Output & Red-Team Counterarguments */}
          <section className="lg:col-span-7 bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-5 text-xs">
            <div>
              <div className="pb-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 font-mono">
                <span className="text-slate-900 font-semibold">
                  RUN ID: {liveScenarioOutput.scenarioRunId}
                </span>
                <span className="text-slate-600">
                  {liveScenarioOutput.classificationLabel} · {liveScenarioOutput.modelVersion}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 border border-slate-200">
                <div>
                  <div className="text-slate-500">Statutory Baseline Winner & Margin</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900">
                    {liveScenarioOutput.baselineWinner}
                  </div>
                  <div className="font-mono text-slate-700 tabular-nums mt-0.5">
                    +{liveScenarioOutput.baselineMarginVotes.toLocaleString('en-IN')} votes (
                    {liveScenarioOutput.baselineMarginPct}%)
                  </div>
                </div>

                <div>
                  <div className="text-slate-500">Conditional Midpoint & Uncertainty Band</div>
                  <div className="mt-1 text-sm font-semibold font-mono text-slate-900 tabular-nums">
                    Midpoint: {liveScenarioOutput.simulatedMarginMidpointVotes.toLocaleString('en-IN')}
                  </div>
                  <div className="font-mono text-slate-700 tabular-nums mt-0.5">
                    Band: [{liveScenarioOutput.simulatedMarginBandLowVotes.toLocaleString('en-IN')}{' '}
                    to {liveScenarioOutput.simulatedMarginBandHighVotes.toLocaleString('en-IN')}]
                  </div>
                </div>

                <div>
                  <div className="text-slate-500">Two-Way Flip Sensitivity Threshold</div>
                  <div className="mt-1 text-sm font-semibold font-mono text-slate-900 tabular-nums">
                    ±{liveScenarioOutput.flipSensitivityThresholdPct}% Swing Required
                  </div>
                  <div className="font-mono text-slate-700 tabular-nums mt-0.5">
                    Projected Polled:{' '}
                    {liveScenarioOutput.projectedTurnoutVotes.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Explicit Structural Assumptions Recorded:
                  </h3>
                  <ul className="mt-1 list-disc pl-4 space-y-1 text-slate-700">
                    {liveScenarioOutput.assumptionsExplicit.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-200">
                  <h3 className="font-semibold text-slate-900">
                    Universal Red-Team Counterarguments:
                  </h3>
                  <ul className="mt-1 list-disc pl-4 space-y-1 text-slate-700">
                    {liveScenarioOutput.redTeamCounterarguments.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-200">
                  <h3 className="font-semibold text-slate-900">
                    Falsification Conditions (What Would Disprove This Scenario):
                  </h3>
                  <ul className="mt-1 list-disc pl-4 space-y-1 text-slate-700">
                    {liveScenarioOutput.falsifiers.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="text-xs font-mono text-slate-500">
          DOCUMENT ARCHIVE, MULTILINGUAL OCR CITATION VIEWER & GOVERNANCE AUDIT · SPEC §3, §8, §10 &
          §14
        </div>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Statutory Document Viewer, Versioned OCR Corrections & Immutable Audit Trail
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-4xl">
          Preserves original Form 20 polling-station sheets, Form 26 candidate affidavits, and
          statutory election law compendia with SHA-256 checksums. Human OCR corrections append new
          immutable versions while keeping original extractions intact (Acceptance Tests #5 & #17).
        </p>
      </section>

      {/* Side-by-Side Document & OCR Citation Viewer */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              01. Side-by-Side Original Scan & Extracted Table Citation Viewer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeDoc.authorOrAuthority} · {activeDoc.editionOrCycle} · OCR Confidence:{' '}
              {activeDoc.ocrConfidencePct}%
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-md w-fit max-w-full overflow-x-auto">
            {documents.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  setSelectedDocId(doc.id);
                  setSelectedRowAnchor(doc.extractedTableRows[0]?.rowAnchor || '');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  doc.id === activeDoc.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {doc.docType === 'FORM_20_POLLING_STATION'
                  ? 'Form 20 (AC-388 Booths)'
                  : doc.docType === 'CANDIDATE_AFFIDAVIT_FORM_26'
                  ? 'Form 26 Affidavits (PC-77)'
                  : 'Conduct of Elections Rules 1961'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 6 Columns: Original Scan / Statutory Sheet Transcript */}
          <div className="lg:col-span-6 bg-slate-900 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-700 text-slate-400">
              <span>IMMUTABLE ORIGINAL PRESERVATION ({activeDoc.language})</span>
              <span>Pages: {activeDoc.pagesCount}</span>
            </div>
            <pre className="leading-relaxed whitespace-pre overflow-x-auto pb-2">
              {activeDoc.originalScanPreviewLines.join('\n')}
            </pre>
            <div className="mt-4 pt-3 border-t border-slate-700 text-slate-400 flex items-center justify-between">
              <span className="truncate">
                SHA-256: {activeDoc.provenance.checksumSha256.slice(0, 36)}...
              </span>
              <button
                type="button"
                onClick={() =>
                  onInspectProvenance(
                    activeDoc.title,
                    activeDoc.authorOrAuthority,
                    activeDoc.provenance
                  )
                }
                className="text-white underline hover:text-slate-300 shrink-0 ml-2"
              >
                Full Provenance
              </button>
            </div>
          </div>

          {/* Right 6 Columns: Extracted Citation Anchors & Versioned Human Correction */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4 text-xs">
            <div>
              <div className="font-semibold text-slate-900 mb-2">
                Extracted Table Rows with Citation Anchors:
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200">
                {activeDoc.extractedTableRows.map((row) => (
                  <div key={row.rowAnchor} className="p-3 bg-white hover:bg-slate-50">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-semibold text-slate-900">{row.rowAnchor}</span>
                      <span
                        className={`font-semibold ${
                          row.ocrStatus === 'FLAGGED_FOR_REVIEW'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        [{row.ocrStatus}]
                      </span>
                    </div>
                    <div className="mt-1 text-slate-800 font-medium">
                      {row.col1} · {row.col2}
                    </div>
                    <div className="mt-0.5 text-slate-600 font-mono">
                      {row.col3} · {row.col4}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Versioned OCR Correction Form (Acceptance Test #5 & #17) */}
            <form
              onSubmit={handleOcrSubmit}
              className="p-4 bg-slate-50 border border-slate-200 space-y-3"
            >
              <div className="font-semibold text-slate-900">
                Submit Versioned Human OCR Verification / Correction (Preserves v1 History)
              </div>
              {ocrError && (
                <div role="alert" className="p-2 bg-red-50 border border-red-200 text-red-800">
                  {ocrError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ocr-row-anchor" className="block text-slate-600 mb-1">
                    Target Citation Anchor
                  </label>
                  <select
                    id="ocr-row-anchor"
                    value={selectedRowAnchor}
                    onChange={(e) => setSelectedRowAnchor(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-slate-900 font-mono"
                  >
                    {activeDoc.extractedTableRows.map((r) => (
                      <option key={r.rowAnchor} value={r.rowAnchor}>
                        {r.rowAnchor}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ocr-col4-val" className="block text-slate-600 mb-1">
                    Verified Value / Annotation
                  </label>
                  <input
                    id="ocr-col4-val"
                    type="text"
                    value={correctedCol4}
                    onChange={(e) => setCorrectedCol4(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="ocr-change-note" className="block text-slate-600 mb-1">
                  Immutable Audit Change Note (Required)
                </label>
                <input
                  id="ocr-change-note"
                  type="text"
                  placeholder="e.g., Verified Form 20 Sheet 9 Row 14 against physical RO carbon sheet..."
                  value={ocrChangeNote}
                  onChange={(e) => setOcrChangeNote(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={ocrSubmitting}
                className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors"
              >
                {ocrSubmitting
                  ? 'Appending Version...'
                  : `Append Immutable Version (v${activeDoc.versionHistory.length + 1})`}
              </button>
            </form>
          </div>
        </div>

        {/* Document Version Lineage */}
        <div className="mt-6 pt-4 border-t border-slate-200 text-xs">
          <div className="font-semibold text-slate-900 mb-2">
            Immutable Document Version Lineage ({activeDoc.versionHistory.length} Versions
            Preserved):
          </div>
          <div className="divide-y divide-slate-200 border border-slate-200">
            {activeDoc.versionHistory.map((v) => (
              <div
                key={v.version}
                className="p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 font-mono"
              >
                <div>
                  <span className="font-semibold text-slate-900">v{v.version}</span> ·{' '}
                  <span>{v.editor}</span> · <span className="font-sans">{v.changeNote}</span>
                </div>
                <div className="text-slate-500 tabular-nums">
                  {v.timestamp.slice(0, 19)}Z · {v.checksumSha256.slice(0, 24)}...
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Immutable System Audit Log & Spec §16 Operational Honesty Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-6 bg-white border border-slate-200 p-6">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              02. Immutable Governance & Action Audit Log ({auditEvents.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every connector pulse, reconciliation, OCR version, and scenario run is cryptographically
              logged
            </p>
          </div>
          <div className="mt-3 divide-y divide-slate-200 max-h-96 overflow-y-auto text-xs">
            {auditEvents.map((ev) => (
              <div key={ev.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between font-mono text-slate-500">
                  <span>
                    {ev.id} · {ev.actionType} · Role: {ev.actorRole}
                  </span>
                  <span className="tabular-nums">{ev.timestamp.slice(0, 19)}Z</span>
                </div>
                <div className="text-slate-900 font-medium">{ev.summary}</div>
                <div className="font-mono text-slate-500">
                  Target: {ev.targetEntityId} · Hash: {ev.immutableHash}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 p-6">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              03. Operational Transparency & Spec §16 Builder Disclosure
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Explicit distinction between Live, Verified Seed, Credential-Gated, and Manual-Review
              components
            </p>
          </div>
          <div className="mt-3 divide-y divide-slate-200 text-xs space-y-3">
            <div className="pt-2">
              <div className="font-semibold text-slate-900">
                1. LIVE & VERIFIED IN THIS DEPLOYMENT:
              </div>
              <p className="text-slate-700 mt-0.5">
                Full-stack Express + Vite `/api/v1/*` backend, SSE live stream (`/api/v1/stream`),
                all 36 States & UTs registry with official CEO/SEC links, 14-column Coverage Engine
                (zero placeholder inflation), Booth-First Crosswalk Engine (`evaluateBoothCrosswalk`),
                Reproducible Conditional Scenario Engine, Versioned OCR Correction store, Evidence
                Pack JSON exporter, and Server-Side Gemini 4 Red-Team API (`/api/v1/ai/red-team-audit`).
              </p>
            </div>
            <div className="pt-3">
              <div className="font-semibold text-slate-900">
                2. CREDENTIAL OR CAPTCHA-GATED (POLICY-BLOCKED):
              </div>
              <p className="text-slate-700 mt-0.5">
                ECI Voters Services Portal (`voters.eci.gov.in`) and ERONET are marked
                `CREDENTIAL_OR_CAPTCHA_GATED`. Automated scraping or CAPTCHA bypass is strictly
                prohibited by Spec §7 & §10; EIOS ingests only public aggregate SSR/Form-20 PDFs.
              </p>
            </div>
            <div className="pt-3">
              <div className="font-semibold text-slate-900">
                3. MANUAL TWO-PERSON REVIEW REQUIRED:
              </div>
              <p className="text-slate-700 mt-0.5">
                Low-confidence multilingual scanned Form 20 rows (such as AC-388 PS-311 Alaipur Col
                7 smudge) and high-impact public claim refutations require Verifier + Research Lead
                two-person sign-off before status transitions from `CONFLICTING` to `VERIFIED`.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
