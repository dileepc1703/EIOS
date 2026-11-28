# EIOS — DATA DICTIONARY & CANONICAL ENTITY SCHEMAS

**Version:** 4.0
**Baseline Date:** 19 November 2026
**Scope:** Canonical TypeScript interfaces (`/src/domain/`) and planned Cloud Firestore document schemas.

---

## 1. GEOGRAPHICAL & ADMINISTRATIVE ENTITIES

### 1.1 `StateUtJurisdiction` (`jurisdictions/{stateCode}`)
- `officialCode`: Stable ECI jurisdiction ID (`S01`–`S29` for 28 States, `U01`–`U09` for 8 UTs).
- `name`: Canonical English name.
- `jurisdictionType`: `'STATE' | 'UNION_TERRITORY'`.
- `lokSabhaSeats`: Verified Delimitation Order 2008/2022 PC count (national sum = `543`).
- `assemblySeats`: Verified legislative AC count (national sum = `4,123`; `0` for 5 non-legislative UTs).
- `ceoWebsite`: Official Chief Electoral Officer portal URL.
- `delimitationOrder`: Governing statutory delimitation order reference.

### 1.2 `NationalConstituencyRecord` (`constituencies/{constituencyId}`)
- `id`: Permanent canonical ID (`LS-{stateCode}-{001..N}` or `AC-{stateCode}-{001..N}`).
- `constituencyType`: `'LOK_SABHA' | 'STATE_ASSEMBLY'`.
- `stateCode` / `stateName`: Parent jurisdiction reference.
- `constituencyNumber`: Official ECI seat number.
- `name`: Official constituency name (including `(SC)` / `(ST)` reservation suffix where applicable).
- `districtName`: Primary administrative district(s).
- `reservationStatus`: `'GENERAL' | 'SC' | 'ST'`.
- `currentRepresentativeName` / `currentRepresentativeParty`: Incumbent MP/MLA (strictly verified statutory names for verified dossiers; explicitly marked as `Pending ECI Form 21E Verification` when not yet ingested).
- `completenessStatus`: Honest 7-stage lifecycle (`NOT STARTED` → `BASIC PROFILE` → `HISTORICAL DATA AVAILABLE` → `POLITICIAN DATA AVAILABLE` → `CURRENT INTELLIGENCE AVAILABLE` → `ANALYTICALLY READY` → `FULLY VERIFIED`).
- `validation-status`: Granular per-module tracker:
  - `history: number | boolean` (`0–100` or `boolean`) + `History: 'VALIDATED' | 'IN_REVIEW' | 'PENDING_VALIDATION'`
  - `politician: number | boolean` + `Politician`
  - `intelligence: number | boolean` + `Intelligence`
  - `lastValidatedAt: string` (ISO-8601 UTC)
- `missingDataRegister: string[]`: Explicit list of missing statutory records or research gaps.
- `electionHistory: ConstituencyElectionHistoryItem[]`: Multi-cycle results with `sourceCitation`.

---

## 2. POLITICAL ENCYCLOPEDIA ENTITIES

### 2.1 `PoliticalPersonalityRecord` (`politicians/{personId}`)
- Verified canonical identity, `fullName`, `hindiName`, aliases, birth/education/profession (where documented), party membership timeline, constituencies represented, election participation ledger, legislative record (PRS), documented achievements, public controversies, and **strictly separated legal status fields** (allegation vs. investigation vs. charge vs. pending proceeding vs. conviction vs. acquittal).

### 2.2 `PoliticalPartyEncyclopediaRecord` (`parties/{partyCode}`)
- `code`, `officialName`, `hindiName`, founding year, founders, documented ideology, leadership timeline, alliances, historical splits/mergers, manifestos, and state-wise electoral performance.

---

## 3. ELECTION, BOOTH & ARCHIVE ENTITIES

### 3.1 `ElectionCycleRecord` (`elections/{cycleId}`)
- Election year, type (`LOK_SABHA`, `STATE_ASSEMBLY`, `BY_ELECTION`, `LOCAL_BODY`), jurisdiction, schedule phases, statutory turnout, seat tally, and ECI source provenance.

### 3.2 `BoothCrosswalkRecord` (`booths/{boothCanonicalId}`)
- `boothCanonicalId`: Permanent geographic polling location ID (never conflated with mutable polling station part number).
- `partNumber2019`, `partNumber2024`, `crosswalkStatus` (`EXACT_MATCH`, `RENUMBERED`, `SPLIT`, `MERGED`, `NEW_BOOTH`, `CONFLICT_NEEDS_REVIEW`), electors, votes polled, NOTA, and Form 20 source row anchor.

### 3.3 `DocumentArchiveRecord` (`documents/{docId}`)
- Publisher, original URL, publication date, retrieval timestamp, document date, geography, related entities, rights/access status, SHA-256 checksum, OCR extracted rows, and immutable `versionHistory[]`.

---

## 4. INTELLIGENCE, POLLS & FORECASTING ENTITIES

### 4.1 `ProcessedNewsPipelineRecord` (`intelligence_items/{itemId}`)
- Retains `originalUrl`, `publisher`, `publishedAt`, `discoveredAt`, `isArchivalDiscovery` (>180 days guard), `epistemicClass` (`CONFIRMED_EVENT`, `REPORTED_CLAIM`, `POLITICAL_STATEMENT`, `UNVERIFIED_LEAD`, `ANALYSIS`), linked constituencies/politicians/parties, supporting and contradictory evidence.

### 4.2 `OpinionPollRecord` (`opinion_polls/{pollId}`)
- Pollster, commissioning outlet, fieldwork dates, sample size, geography, stated methodology, margin of error, findings, historical accuracy note, and explicit non-EIOS-forecast distinction.

### 4.3 `ConditionalScenarioRun` (`forecasts/{runId}`)
- Reproducible inputs, `classificationLabel: 'CONDITIONAL_SCENARIO_NOT_PREDICTION'`, vote-share and margin bands, confidence rating, supporting evidence, counter-evidence, and explicit `falsifiers[]`.
