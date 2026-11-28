import React, { useMemo } from 'react';
import {
  BookOpen,
  Database,
  ExternalLink,
  FileCheck2,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { SourceRegistryEntry } from '../domain/eiosTypes';
import { NationalConstituencyRecord } from '../domain/nationalConstituencyRegistry';
import { computeNationwideCoverageAudit } from '../domain/eiosEngine';
import {
  EiosCitationStrip,
  EiosPageHeader,
  EiosSectionHeader,
  EiosStateNotice,
} from '../design-system/EiosPrimitives';

interface SourcesAndMethodologyViewProps {
  sources: SourceRegistryEntry[];
  constituencies: NationalConstituencyRecord[];
  asOfTimestamp: string;
}

const EVIDENCE_TIERS = [
  {
    tier: 'Tier 1',
    name: 'Statutory Election Returns (ECI / SEC / Returning Officer)',
    examples: 'Form 20 (Polling Station Results), Form 21E (Return of Election), Certified Statistical Reports',
    treatment: 'Ground-truth electoral record; overrides secondary press or projections.',
  },
  {
    tier: 'Tier 2',
    name: 'Constitutional, Statutory & Delimitation Gazettes',
    examples: 'Delimitation Commission Orders (2008, J&K 2022), Gazette Notifications, Supreme Court & High Court Orders',
    treatment: 'Authoritative boundary, reservation, and legal qualification baseline.',
  },
  {
    tier: 'Tier 3',
    name: 'Candidate Affidavits (Form 26)',
    examples: 'ECI Affidavit Portal & ADR/MyNeta structured disclosures (assets, liabilities, education, pending cases)',
    treatment: 'Always labelled as candidate self-declaration; pending cases are allegations, never convictions.',
  },
  {
    tier: 'Tier 4–5',
    name: 'Parliamentary, CAG Audit & Institutional Public Records',
    examples: 'Sansad Digital Library, PRS Legislative Research, CAG Reports, Union/State Budgets, Census of India',
    treatment: 'Used to separate announced schemes from budgeted allocations and audited outputs.',
  },
  {
    tier: 'Tier 6',
    name: 'Established Multilingual Journalism',
    examples: 'The Hindu, Indian Express, PTI, regional Hindi/state-language dailies with dated citations',
    treatment: 'Corroborated context and event timelines; archival articles are never misclassified as breaking news.',
  },
  {
    tier: 'Tier 7',
    name: 'Transparent Academic & Survey Research',
    examples: 'CSDS-Lokniti National Election Studies, TCPD Ashoka LokDhaba, disclosed-method polls',
    treatment: 'Archived with fieldwork dates, sample size, margin of error, and post-election variance.',
  },
  {
    tier: 'Tier 8',
    name: 'Public Social Media Discourse',
    examples: 'Public posts on X, YouTube, regional digital forums',
    treatment: 'Strictly treated as unverified leads; non-representative and never presented as electoral truth.',
  },
];

const PERMANENT_GOVERNANCE_DOCS = [
  { file: 'EIOS_MASTER_PROJECT_CONSTITUTION.md', role: 'Permanent vision, Phase 0 audit, 13-section IA, and 15-phase roadmap' },
  { file: 'EIOS_REQUIREMENTS_REGISTER.md', role: 'Unique EIOS-001..020 traceability with honest verification status' },
  { file: 'EIOS_PROJECT_PROGRESS.md', role: 'Chronological batch log, completed/failed checks, and exact next action' },
  { file: 'EIOS_DATA_DICTIONARY.md', role: 'Canonical entity schemas for Jurisdictions, Constituencies, Politicians, and Results' },
  { file: 'EIOS_SOURCE_REGISTER.md', role: 'Authoritative ECI, CEO, SEC, PRS, ADR, and media ingestion registry' },
  { file: 'EIOS_DESIGN_SYSTEM.md', role: 'Light-first editorial visual language, typography, and zero-pill standards' },
  { file: 'EIOS_DATABASE_ARCHITECTURE.md', role: 'Target Firebase Firestore, Auth RBAC, and Cloud Storage architecture (Phase 2)' },
  { file: 'EIOS_RESEARCH_METHODOLOGY.md', role: 'Epistemic hierarchy, polling audit rules, and non-partisan editorial guidelines' },
  { file: 'EIOS_TEST_AND_QUALITY_REGISTER.md', role: 'Unit tests, data integrity guardrails, and browser verification audit trail' },
];

export const SourcesAndMethodologyView: React.FC<SourcesAndMethodologyViewProps> = ({
  sources,
  constituencies,
  asOfTimestamp,
}) => {
  const audit = useMemo(() => computeNationwideCoverageAudit(constituencies), [constituencies]);

  return (
    <div className="space-y-10">
      <EiosPageHeader
        kicker="Public Transparency & Editorial Governance"
        title="Sources, Epistemic Standards & Methodology"
        subtitle="How EIOS verifies electoral facts, distinguishes primary statutory records from analytical models and online discourse, and transparently tracks incomplete data across all 4,666 constituencies."
        metadataLine="Non-Partisan Research Platform · Zero Party Endorsement · Zero Voter-Level Profiling · DPDP & RP Act Compliant"
      />

      {/* Honest Coverage vs. Gaps Audit */}
      <section className="space-y-4">
        <EiosSectionHeader
          title="Honest Nationwide Data Coverage Status"
          description="Live programmatic counts from the active EIOS registry. Unverified seats are never masked with estimates or placeholder representatives."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">
              Registry Structure
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {audit.totalConstituenciesCount.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {audit.totalLokSabhaConstituencies} LS + {audit.totalAssemblyConstituencies.toLocaleString('en-IN')} AC across 36 jurisdictions
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">
              Fully Verified (3-Module)
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {audit.byCompletenessStatus.FULLY_VERIFIED}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              History, Politician &amp; Intelligence validated
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">
              History Module Validated
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {audit.moduleValidationProgress.history.validatedCount.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {(
                audit.moduleValidationProgress.history.inReviewCount +
                audit.moduleValidationProgress.history.pendingCount
              ).toLocaleString('en-IN')}{' '}
              in review or pending multi-cycle ECI backfill
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="font-mono text-[11px] uppercase text-slate-500">
              Database Architecture
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-amber-700 dark:text-amber-400">
              Phase 2 Planned
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Currently seeded client/server store; Firestore + Auth scheduled next
            </div>
          </div>
        </div>
      </section>

      {/* Evidence Hierarchy */}
      <section className="space-y-4">
        <EiosSectionHeader
          title="Eight-Tier Evidence Hierarchy"
          description="Every claim, statistic, and narrative on EIOS is classified according to source authority and verification state."
        />
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Source Category</th>
                  <th className="py-3 px-4">Primary Examples</th>
                  <th className="py-3 px-4">Editorial &amp; Analytical Rule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {EVIDENCE_TIERS.map((row) => (
                  <tr key={row.tier}>
                    <td className="py-3 px-4 font-mono font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {row.tier}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      {row.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {row.examples}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {row.treatment}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Registered Official Data Sources */}
      <section className="space-y-4">
        <EiosSectionHeader
          title={`Registered Official & Research Sources (${sources.length})`}
          description="Tracked statutory portals, electoral archives, and open-data sources monitored by EIOS."
        />
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Authority</th>
                  <th className="py-3 px-4">Scope</th>
                  <th className="py-3 px-4">Connector Status</th>
                  <th className="py-3 px-4 text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sources.map((src) => (
                  <tr key={src.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      {src.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-500">{src.authorityType}</td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{src.scope}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {src.connectorStatus.replace(/_/g, ' ')}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                      >
                        <span>Visit</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Permanent Project Governance Registers */}
      <section className="space-y-4">
        <EiosSectionHeader
          title="Permanent EIOS Governance & Memory Registers"
          description="Nine permanent repository documents maintained across every development phase to preserve architecture, data schemas, and verification status."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PERMANENT_GOVERNANCE_DOCS.map((doc) => (
            <div
              key={doc.file}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-1"
            >
              <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 break-all">
                {doc.file}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {doc.role}
              </p>
            </div>
          ))}
        </div>
      </section>

      <EiosStateNotice
        tone="verified"
        title="Legal, Neutrality & Privacy Commitment"
        body="EIOS operates strictly on public electoral, parliamentary, and press records. It never stores personal voter-roll PII, never performs micro-targeting, and applies identical evidentiary standards to every political party and candidate."
      />

      <EiosCitationStrip
        sourceLabel="EIOS Permanent Constitution v4.0 & EIOS Research Methodology Register"
        asOfDate={asOfTimestamp.slice(0, 10)}
      />
    </div>
  );
};
