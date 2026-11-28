# EIOS — DATABASE & CLOUD ARCHITECTURE

**Version:** 4.0
**Baseline Date:** 19 November 2026
**Status:** Phase 0/1 Operational Baseline (Deterministic In-Memory Store) → Phase 2 Target Architecture (Firebase Cloud Firestore, Auth, Storage & Security Rules).

---

## 1. HONEST CURRENT STATE AUDIT (19 NOV 2026)

- **Current Runtime Storage**: In-memory operational arrays in `/server.ts` hydrated from deterministic TypeScript seed registries (`/src/domain/nationalConstituencyRegistry.ts`, `eiosSeedData.ts`, `eiosEncyclopediaData.ts`).
- **Known Limitations**:
  1. Server restarts reset runtime mutations (task assignments, OCR version edits, enriched seat statuses, ingested RSS articles).
  2. No Cloud Firestore database or `firebase-applet-config.json` has been provisioned yet.
  3. No real Firebase Authentication or server-verified RBAC enforcement exists yet (current role selector is a workspace simulation control).
  4. Document PDFs and archival files are referenced by statutory URL and checksum rather than mirrored in Cloud Storage.

---

## 2. TARGET FIREBASE ARCHITECTURE (PHASE 2 IMPLEMENTATION BLUEPRINT)

### 2.1 Firebase Services
- **Cloud Firestore**: Canonical structured knowledge database with query-driven composite indexes.
- **Firebase Authentication**: Google Sign-In with verified institutional role claims (`viewer`, `analyst`, `research_lead`, `verifier`, `publisher`, `admin`, `auditor`).
- **Cloud Storage**: Immutable archival storage for legally permitted public ECI Form 20/21E PDFs, Delimitation Orders, and Census tables.
- **Server-Side API Controls (`/server.ts`)**: Protected Gemini API and RSS/Wikipedia ingestion routes; zero client-exposed API secrets.

### 2.2 Canonical vs. Staging Collection Topology (Strict Separation)
AI-extracted items, automated RSS crawls, and unverified field leads **NEVER** write directly to canonical collections.

1. **Canonical Read-Optimized Collections**:
   - `jurisdictions/{stateCode}` — 28 States + 8 UTs (`36` docs)
   - `constituencies/{constituencyId}` — 543 Lok Sabha + 4,123 Assembly seats (`4,666` docs)
   - `constituencies/{constituencyId}/election_results/{cycleId}` — Multi-cycle results
   - `constituencies/{constituencyId}/booths/{boothCanonicalId}` — Time-versioned polling stations
   - `politicians/{personId}` — Structured politician profiles
   - `parties/{partyCode}` — Political party encyclopedia records
   - `elections/{electionId}` — National & state election cycles
   - `documents/{docId}` — Statutory archive metadata + immutable `versions/{versionId}` subcollection
   - `opinion_polls/{pollId}` — Published opinion poll ledger
   - `forecasts/{forecastId}` — Versioned conditional scenarios & accuracy evaluations
   - `sources/{sourceId}` — Authoritative source registry
2. **Staging & Verification Collections**:
   - `staging_extractions/{jobId}` — AI/OCR parsed drafts awaiting two-person Verifier sign-off
   - `enrichment_tasks/{taskId}` — Research Lead Missing Information assignments
   - `intelligence_leads/{leadId}` — Ingested news & ground reports with epistemic classification
3. **Immutable Governance Collections**:
   - `audit_logs/{eventId}` — Append-only SHA-256 hash-chained mutation log (create-only; update/delete denied in `firestore.rules`).

### 2.3 Security & Access Control Principles (`firestore.rules` — Phase 2)
- Public read permitted strictly for verified canonical public knowledge collections (`jurisdictions`, `constituencies`, `politicians`, `parties`, `elections`, `documents`, `opinion_polls`, `sources`).
- Write access strictly restricted to authenticated users with validated roles (`research_lead`, `verifier`, `publisher`, `admin`).
- Strict schema validation (`maxLength`, allowed enums, timestamp checks) synchronized with `firebase-blueprint.json`.
- Zero PII or individual voter records permitted in any collection.
