import React, { useState } from 'react';
import {
  FileSearch,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import {
  ProvenanceMetadata,
  RbacRole,
  SocialVsGroundTraceItem,
} from '../domain/eiosTypes';

interface SocialGroundTraceViewProps {
  traceItems: SocialVsGroundTraceItem[];
  activeRole: RbacRole;
  onAddTraceReconciliation: (payload: {
    jurisdiction: string;
    constituencyName: string;
    constituencyCode: string;
    topicCategory: SocialVsGroundTraceItem['topicCategory'];
    platformSource: string;
    postSummary: string;
    volumeIndicator: string;
    statutoryOrOfficialSource: string;
    fieldOrDocumentFinding: string;
    denominatorAndUnit: string;
    discrepancyStatus: SocialVsGroundTraceItem['groundRealityCheck']['discrepancyStatus'];
    falsifierCondition: string;
    actorRole: RbacRole;
  }) => Promise<void>;
  onInspectProvenance: (title: string, subtitle: string, provenance: ProvenanceMetadata) => void;
}

interface RedTeamAuditResult {
  epistemicClassification: string;
  neutralBaselineSynthesis: string;
  alternativeInterpretations: string[];
  falsificationCriteria: string[];
  requiredNextVerificationSteps: string[];
}

export const SocialGroundTraceView: React.FC<SocialGroundTraceViewProps> = ({
  traceItems,
  activeRole,
  onAddTraceReconciliation,
  onInspectProvenance,
}) => {
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'CORROBORATED' | 'CONTRADICTED_BY_RECORD' | 'PARTIAL_CONTEXT_MISSING'
  >('ALL');

  // Form states for logging a new Social Lead vs Ground Reality reconciliation
  const [jurisdiction, setJurisdiction] = useState('Uttar Pradesh (S24)');
  const [constituencyName, setConstituencyName] = useState('Varanasi (PC-77) · AC-388');
  const [topicCategory, setTopicCategory] =
    useState<SocialVsGroundTraceItem['topicCategory']>('Electoral Roll / SIR');
  const [platformSource, setPlatformSource] = useState(
    'Public Social Discourse Lead (X / Regional Video — Lead Only)'
  );
  const [postSummary, setPostSummary] = useState('');
  const [volumeIndicator, setVolumeIndicator] = useState('');
  const [statutoryOrOfficialSource, setStatutoryOrOfficialSource] = useState('');
  const [fieldOrDocumentFinding, setFieldOrDocumentFinding] = useState('');
  const [denominatorAndUnit, setDenominatorAndUnit] = useState('');
  const [discrepancyStatus, setDiscrepancyStatus] =
    useState<SocialVsGroundTraceItem['groundRealityCheck']['discrepancyStatus']>(
      'CONTRADICTED_BY_RECORD'
    );
  const [falsifierCondition, setFalsifierCondition] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Server-Side Gemini AI Red-Team Auditor states
  const [aiClaimInput, setAiClaimInput] = useState(
    'Viral social media posts claim that 2024 Varanasi PC margin reduction was caused by urban voter roll deletions in Varanasi North (AC-388).'
  );
  const [aiConstituencyContext, setAiConstituencyContext] = useState(
    '77-Varanasi PC (2024 Electors: 19,97,578, +7.6% roll growth vs 2019; BSP vote fell from 38.5% in 2019 alliance to 2.99% standalone in 2024).'
  );
  const [aiAuditLoading, setAiAuditLoading] = useState(false);
  const [aiAuditError, setAiAuditError] = useState<string | null>(null);
  const [aiAuditResult, setAiAuditResult] = useState<RedTeamAuditResult | null>({
    epistemicClassification: 'ATTRIBUTED CLAIM / REFUTED BY STATUTORY RECORD',
    neutralBaselineSynthesis:
      'Statutory ECI & CEO Uttar Pradesh records show total registered electors in 77-Varanasi PC increased by +7.6% (from 18,56,791 in 2019 to 19,97,578 in 2024), and AC-388 recorded net additions in SSR supplements. The viral claim conflates slight turnout delta (-0.64%) with roll deletion.',
    alternativeInterpretations: [
      'Coalition arithmetic restructuring: In 2019, SP-BSP contested in alliance (3,95,214 votes) and INC contested separately (1,52,548 votes). In 2024, INC+SP contested as INDIA coalition (4,60,457 votes) while BSP dropped to 33,766 votes (2.99%), consolidating challenger votes.',
      'Booth-level turnout dispersion across urban vs semi-urban parts varied between 51% and 66% without any correlation to Form-7 deletion counts.',
    ],
    falsificationCriteria: [
      'DEO Varanasi SSR Format-8 part-wise ledger showing net negative elector count across AC-388 (already falsified by published +8,068 net addition).',
      'Booth-level regression across all 412 parts of AC-388 showing margin shift localized only to booths with >5% Form-7 deletions.',
    ],
    requiredNextVerificationSteps: [
      'Cross-verify DEO Varanasi SSR-2026 Format-8 part-wise summary against booth crosswalk UUIDs.',
      'Attach Form 20 AC-388 polling station turnout table to constituency dossier.',
    ],
  });

  const filteredItems =
    statusFilter === 'ALL'
      ? traceItems
      : traceItems.filter((item) => item.groundRealityCheck.discrepancyStatus === statusFilter);

  const handleReconcileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !postSummary.trim() ||
      !statutoryOrOfficialSource.trim() ||
      !fieldOrDocumentFinding.trim()
    ) {
      setFormError(
        'Validation Error: Social lead summary, statutory/official ground source, and verified field/document finding are required.'
      );
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      await onAddTraceReconciliation({
        jurisdiction,
        constituencyName,
        constituencyCode: 'S24-PC77',
        topicCategory,
        platformSource,
        postSummary: postSummary.trim(),
        volumeIndicator:
          volumeIndicator.trim() || 'Public social post lead (Non-representative volume)',
        statutoryOrOfficialSource: statutoryOrOfficialSource.trim(),
        fieldOrDocumentFinding: fieldOrDocumentFinding.trim(),
        denominatorAndUnit:
          denominatorAndUnit.trim() || 'Published constituency / district aggregate denominator',
        discrepancyStatus,
        falsifierCondition:
          falsifierCondition.trim() ||
          'Primary statutory Form 20 / CEO revision ledger contradicting the finding.',
        actorRole: activeRole,
      });
      setPostSummary('');
      setVolumeIndicator('');
      setStatutoryOrOfficialSource('');
      setFieldOrDocumentFinding('');
      setDenominatorAndUnit('');
      setFalsifierCondition('');
    } catch (err: any) {
      setFormError(err?.message || 'Failed to log reconciliation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRunAiRedTeam = async () => {
    if (!aiClaimInput.trim()) {
      setAiAuditError('Enter a claim, social discourse lead, or hypothesis to audit.');
      return;
    }
    setAiAuditLoading(true);
    setAiAuditError(null);
    try {
      const response = await fetch('/api/v1/ai/red-team-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimOrHypothesis: aiClaimInput,
          constituencyContext: aiConstituencyContext,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAiAuditError(data.error || 'Gemini API Red-Team audit returned an error.');
      } else if (data.audit) {
        setAiAuditResult(data.audit);
      }
    } catch (err: any) {
      setAiAuditError(err?.message || 'Network error calling server-side Red-Team endpoint.');
    } finally {
      setAiAuditLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Epistemic Rule Banner */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="text-xs font-mono text-slate-500">
          SOCIAL DISCOURSE vs. GROUND REALITY RECONCILIATION ENGINE · SPEC §1, §3 & §6
        </div>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Always-Connected Social Media Lead & Ground Reality Trace
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-4xl">
          Social media volume is never representative public opinion and is ingested strictly as a
          Tier-8 lead (`TIER_8_SOCIAL_MEDIA_LEAD_ONLY`). Every discourse claim is cross-examined
          against statutory ECI/CEO/SEC records, legislative answers, or CAG audit denominators and
          assigned an explicit epistemic class (`FACT`, `OBSERVATION`, `CORRELATION`, `ATTRIBUTED
          CLAIM`, `HYPOTHESIS`, `SCENARIO`).
        </p>
      </section>

      {/* Main Reconciliation Ledger */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              01. Live Social Lead vs. Statutory Ground Reality Ledger ({filteredItems.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare viral discourse claims directly against verified ground denominators and
              falsification criteria
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-md">
            {(
              [
                { id: 'ALL', label: 'All Traces' },
                { id: 'CONTRADICTED_BY_RECORD', label: 'Contradicted by Record' },
                { id: 'CORROBORATED', label: 'Corroborated' },
                { id: 'PARTIAL_CONTEXT_MISSING', label: 'Context Missing' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredItems.map((item) => (
            <div key={item.id} className="py-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-2 text-slate-700">
                  <span className="font-semibold text-slate-900">{item.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.jurisdiction}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-900">{item.constituencyName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Topic: {item.topicCategory}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">
                    Epistemic Class: {item.epistemicClass}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      item.groundRealityCheck.discrepancyStatus === 'CONTRADICTED_BY_RECORD'
                        ? 'text-red-700'
                        : item.groundRealityCheck.discrepancyStatus === 'CORROBORATED'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {item.groundRealityCheck.discrepancyStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left Box: Social Discourse Lead (Tier 8) */}
                <div className="p-4 bg-slate-50 border border-slate-200">
                  <div className="text-xs font-mono text-slate-500 flex items-center justify-between">
                    <span>PUBLIC DISCOURSE / SOCIAL LEAD (TIER 8 — NON-REPRESENTATIVE)</span>
                    <span>{item.socialLead.language}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-900 font-medium">
                    “{item.socialLead.postSummary}”
                  </p>
                  <div className="mt-2 text-xs text-slate-600">
                    <span className="font-medium">Platform & Engagement:</span>{' '}
                    {item.socialLead.platformSource} · {item.socialLead.volumeIndicator}
                  </div>
                </div>

                {/* Right Box: Statutory Ground Reality Verification */}
                <div className="p-4 bg-white border border-slate-200">
                  <div className="text-xs font-mono text-slate-500 flex items-center justify-between">
                    <span>STATUTORY / GROUND REALITY VERIFICATION</span>
                    <span className="text-slate-900 font-semibold">{item.evidenceStatus}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-900">
                    {item.groundRealityCheck.fieldOrDocumentFinding}
                  </p>
                  <div className="mt-2 text-xs text-slate-600 space-y-1">
                    <div>
                      <span className="font-medium text-slate-800">Primary Authority:</span>{' '}
                      {item.groundRealityCheck.statutoryOrOfficialSource}
                    </div>
                    <div>
                      <span className="font-medium text-slate-800">Explicit Denominator:</span>{' '}
                      <span className="font-mono">{item.groundRealityCheck.denominatorAndUnit}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600 pt-1">
                <div>
                  <span className="font-semibold text-slate-800">Falsifier Condition:</span>{' '}
                  {item.falsifierCondition}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onInspectProvenance(
                      `${item.id}: ${item.constituencyName}`,
                      item.groundRealityCheck.statutoryOrOfficialSource,
                      item.provenance
                    )
                  }
                  className="inline-flex items-center gap-1 font-medium text-slate-900 hover:underline whitespace-nowrap shrink-0"
                >
                  <FileSearch className="w-3.5 h-3.5" />
                  <span>Inspect 8-Dim Confidence & Checksum</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Interactive Section: Log New Reconciliation + Gemini AI Red-Team Auditor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 6 Columns: Log & Reconcile New Social Lead vs Ground Reality */}
        <section className="lg:col-span-6 bg-white border border-slate-200 p-6">
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              02. Log & Reconcile New Social Lead vs. Ground Reality
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Submits a trace entry through the EIOS Epistemic Classifier (`FACT`, `OBSERVATION`,
              `ATTRIBUTED CLAIM`)
            </p>
          </div>

          <form onSubmit={handleReconcileSubmit} className="mt-4 space-y-4 text-xs">
            {formError && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 text-red-800 font-medium"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="trace-jurisdiction"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Jurisdiction (State/UT)
                </label>
                <input
                  id="trace-jurisdiction"
                  type="text"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="trace-constituency"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Constituency (PC / AC / Ward)
                </label>
                <input
                  id="trace-constituency"
                  type="text"
                  value={constituencyName}
                  onChange={(e) => setConstituencyName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trace-topic" className="block font-medium text-slate-700 mb-1">
                  Issue Taxonomy Category
                </label>
                <select
                  id="trace-topic"
                  value={topicCategory}
                  onChange={(e) =>
                    setTopicCategory(e.target.value as SocialVsGroundTraceItem['topicCategory'])
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 bg-white focus:outline-none focus:border-slate-900"
                >
                  <option value="Electoral Roll / SIR">Electoral Roll / SIR</option>
                  <option value="Booth Operations">Booth Operations</option>
                  <option value="Employment">Employment</option>
                  <option value="Agriculture">Agriculture</option>
                  <option value="Prices & Inflation">Prices & Inflation</option>
                  <option value="Water & Power">Water & Power</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Welfare Delivery">Welfare Delivery</option>
                  <option value="Law & Order">Law & Order</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="trace-discrepancy"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Ground Reconciliation Outcome
                </label>
                <select
                  id="trace-discrepancy"
                  value={discrepancyStatus}
                  onChange={(e) =>
                    setDiscrepancyStatus(
                      e.target.value as SocialVsGroundTraceItem['groundRealityCheck']['discrepancyStatus']
                    )
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 bg-white focus:outline-none focus:border-slate-900"
                >
                  <option value="CONTRADICTED_BY_RECORD">CONTRADICTED_BY_RECORD</option>
                  <option value="CORROBORATED">CORROBORATED</option>
                  <option value="PARTIAL_CONTEXT_MISSING">PARTIAL_CONTEXT_MISSING</option>
                  <option value="UNVERIFIED_UNDER_INVESTIGATION">
                    UNVERIFIED_UNDER_INVESTIGATION
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="trace-social-claim" className="block font-medium text-slate-700 mb-1">
                Social Media / Public Discourse Lead Summary (Required)
              </label>
              <textarea
                id="trace-social-claim"
                rows={2}
                placeholder="e.g., Viral posts claim polling station 219 in Paharia was relocated 5 km away without political party intimation..."
                value={postSummary}
                onChange={(e) => setPostSummary(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="trace-statutory-source"
                className="block font-medium text-slate-700 mb-1"
              >
                Statutory / Official Ground Source Consulted (Required)
              </label>
              <input
                id="trace-statutory-source"
                type="text"
                placeholder="e.g., DEO Varanasi Relocation Order No. 412/Elec/2024 & All-Party Meeting Minutes"
                value={statutoryOrOfficialSource}
                onChange={(e) => setStatutoryOrOfficialSource(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="trace-ground-finding"
                className="block font-medium text-slate-700 mb-1"
              >
                Verified Ground Reality / Statutory Document Finding (Required)
              </label>
              <textarea
                id="trace-ground-finding"
                rows={2}
                placeholder="e.g., Official DEO order confirms building moved 650m north on Sarnath Road with signed acknowledgement from all recognized national/state party representatives..."
                value={fieldOrDocumentFinding}
                onChange={(e) => setFieldOrDocumentFinding(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="trace-denominator"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Explicit Denominator & Unit
                </label>
                <input
                  id="trace-denominator"
                  type="text"
                  placeholder="e.g., 1,390 electors in Part 219 (AC-388)"
                  value={denominatorAndUnit}
                  onChange={(e) => setDenominatorAndUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label htmlFor="trace-falsifier" className="block font-medium text-slate-700 mb-1">
                  Falsification Criterion
                </label>
                <input
                  id="trace-falsifier"
                  type="text"
                  placeholder="What official evidence would disprove this?"
                  value={falsifierCondition}
                  onChange={(e) => setFalsifierCondition(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Reconciling & Hashing...'
                    : 'Reconcile & Commit to Provenance Ledger'}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* Right 6 Columns: Universal Adversarial Red-Team & Second Opinion (Gemini AI) */}
        <section className="lg:col-span-6 bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  03. Universal Red-Team & Epistemic Second Opinion
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Challenges single-factor narratives with alliance counterfactuals, roll vs.
                  turnout checks, and falsifiers (Spec §6)
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">Server-Side Gemini 4</span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label
                  htmlFor="redteam-claim-input"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Claim, Hypothesis, or Discourse Narrative to Challenge
                </label>
                <textarea
                  id="redteam-claim-input"
                  rows={2}
                  value={aiClaimInput}
                  onChange={(e) => setAiClaimInput(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="redteam-context-input"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Constituency & Statutory Baseline Context
                </label>
                <input
                  id="redteam-context-input"
                  type="text"
                  value={aiConstituencyContext}
                  onChange={(e) => setAiConstituencyContext(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunAiRedTeam}
                  disabled={aiAuditLoading}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {aiAuditLoading
                      ? 'Running Red-Team Audit...'
                      : 'Run Live Gemini Red-Team Audit'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiClaimInput(
                      'Lok Sabha 2024 vote share in Mumbai South (PC-31) guarantees an identical party lead in the 2026 BMC Municipal Corporation Ward elections.'
                    );
                    setAiConstituencyContext(
                      'Mumbai South PC-31: SS(UBT) won LS June 2024 by 52,673 votes, but in Nov 2024 Maharashtra Assembly elections Mahayuti won 4 of the 6 constituent ACs; BMC is administered by SEC Maharashtra.'
                    );
                  }}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Load Mumbai South / BMC Case
                </button>
              </div>

              {aiAuditError && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900">
                  <div className="font-semibold">Live AI Notice:</div>
                  <div className="mt-0.5">{aiAuditError}</div>
                </div>
              )}

              {aiAuditResult && (
                <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-500">EPISTEMIC DETERMINATION:</span>
                    <span className="font-semibold text-slate-900">
                      {aiAuditResult.epistemicClassification}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-slate-900">Neutral Baseline Synthesis:</div>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {aiAuditResult.neutralBaselineSynthesis}
                    </p>
                  </div>

                  <div>
                    <div className="font-semibold text-slate-900">
                      Alternative Counter-Interpretations (Red-Team):
                    </div>
                    <ul className="mt-1 space-y-1 text-slate-700 list-disc pl-4">
                      {aiAuditResult.alternativeInterpretations.map((alt, i) => (
                        <li key={i}>{alt}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="font-semibold text-slate-900">
                      What Would Falsify This Conclusion:
                    </div>
                    <ul className="mt-1 space-y-1 text-slate-700 list-disc pl-4">
                      {aiAuditResult.falsificationCriteria.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
