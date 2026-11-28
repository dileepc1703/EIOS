import React from 'react';
import { X, Download, ShieldCheck, ExternalLink, FileCheck2 } from 'lucide-react';
import { ProvenanceMetadata } from '../domain/eiosTypes';

interface ProvenanceDrawerModalProps {
  title: string;
  subtitle?: string;
  provenance: ProvenanceMetadata | null;
  onClose: () => void;
}

export const ProvenanceDrawerModal: React.FC<ProvenanceDrawerModalProps> = ({
  title,
  subtitle,
  provenance,
  onClose,
}) => {
  if (!provenance) return null;

  const dimensions: { label: string; value: number; note: string }[] = [
    {
      label: 'Source Authority',
      value: provenance.confidence.sourceAuthority,
      note: 'Statutory ECI/SEC/Gazette vs secondary/social lead',
    },
    {
      label: 'Original Availability',
      value: provenance.confidence.originalAvailability,
      note: 'Immutable archival document / PDF preservation',
    },
    {
      label: 'Extraction Quality',
      value: provenance.confidence.extractionQuality,
      note: 'Born-digital / human-verified OCR vs low-confidence scan',
    },
    {
      label: 'Geographic & Temporal Match',
      value: provenance.confidence.geographicTemporalMatch,
      note: 'Delimitation boundary & revision cycle alignment',
    },
    {
      label: 'Cross-Source Agreement',
      value: provenance.confidence.crossSourceAgreement,
      note: 'Reconciliation across RO Form 20, CEO & ECI reports',
    },
    {
      label: 'Calculation Integrity',
      value: provenance.confidence.calculationIntegrity,
      note: 'Row/column sum & denominator arithmetic check',
    },
    {
      label: 'Interpretation Restraint',
      value: provenance.confidence.interpretationRestraint,
      note: 'Strict separation of fact, claim, and correlation',
    },
    {
      label: 'Assumption Transparency',
      value: provenance.confidence.scenarioAssumptionTransparency,
      note: 'Explicit falsifiers and caveats attached',
    },
  ];

  const handleExportEvidencePack = () => {
    const pack = {
      evidencePackId: `EVP-${Date.now()}`,
      exportedAt: new Date().toISOString(),
      platform: 'EIOS INDIA — National Election Intelligence OS v1.0',
      recordTitle: title,
      recordSubtitle: subtitle,
      provenanceChain: provenance,
      legalAndEpistemicCaveat:
        'Generated with full source lineage, SHA-256 checksum, page/row citation anchor, and 8-dimension confidence decomposition.',
    };
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eios-evidence-pack-${provenance.sourceId.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="provenance-modal-title"
    >
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="text-xs font-mono text-slate-500">
                PROVENANCE & EVIDENCE CHAIN INSPECTOR · {provenance.sourceId}
              </div>
              <h2
                id="provenance-modal-title"
                className="mt-1 text-xl font-semibold text-slate-900"
              >
                {title}
              </h2>
              {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close provenance inspector"
              className="p-2 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Statutory Metadata Grid */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-900">
              01. Immutable Source Lineage & Citation Anchor
            </h3>
            <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 border-t border-b border-slate-200 py-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Publisher / Authority</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{provenance.publisher}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Verification Status & Reviewer</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-900">
                  {provenance.verificationStatus} · {provenance.reviewer}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Page / Table / Row Citation Anchor</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-900 bg-slate-50 px-2.5 py-1.5 border border-slate-200">
                  {provenance.pageRowAnchor}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Immutable SHA-256 Checksum</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-700 break-all">
                  {provenance.checksumSha256}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Publication · Retrieval Time</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                  {provenance.publicationDate} · {provenance.retrievalTime.slice(0, 19)}Z
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Parser · Format · Language</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-700">
                  {provenance.parserVersion} · {provenance.format} · {provenance.language}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Rights & Access Governance</dt>
                <dd className="mt-0.5 text-xs text-slate-700">{provenance.rightsRestriction}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Original Source URL</dt>
                <dd className="mt-0.5">
                  <a
                    href={provenance.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-900 underline hover:text-slate-600"
                  >
                    <span>{provenance.originalUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* 8-Dimension Confidence Decomposition (Spec §10: Never hide behind one opaque AI score) */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                02. Decomposed 8-Dimension Confidence Profile
              </h3>
              <span className="text-xs text-slate-500">
                Spec §10: No single opaque AI score
              </span>
            </div>
            <div className="mt-3 divide-y divide-slate-200 border-t border-b border-slate-200">
              {dimensions.map((d) => (
                <div key={d.label} className="py-2.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900">{d.label}</div>
                    <div className="text-xs text-slate-500 truncate">{d.note}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-28 h-2 bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full ${
                          d.value >= 90
                            ? 'bg-emerald-700'
                            : d.value >= 70
                            ? 'bg-slate-700'
                            : 'bg-amber-600'
                        }`}
                        style={{ width: `${d.value}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {d.value}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Auditable under EIOS Spec §1 & §14 Acceptance Test #20</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportEvidencePack}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Evidence Pack (JSON)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
