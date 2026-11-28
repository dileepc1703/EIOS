# EIOS — ELECTION INTELLIGENCE & INFORMATION OPERATING SYSTEM
## GLOBAL MASTER PROJECT CONSTITUTION, AUDIT BASELINE & CONTINUOUS EXECUTION FRAMEWORK

**Version:** 4.0 (Global Institutional Standard — Permanent Source of Truth)
**Baseline Date:** 19 November 2026
**Mission:** *Understand politics. Preserve history. Discover evidence. Anticipate change.*
**Scope:** India-first nationwide political knowledge, electoral data infrastructure, historical archive, live public-interest intelligence, and evidence-based forecasting system (28 States, 8 Union Territories, 543 Lok Sabha constituencies, 4,123 State Assembly constituencies), architected for future international expansion.

---

## 1. FIVE INTEGRATED PRODUCTS IN ONE KNOWLEDGE ARCHITECTURE

EIOS is not a superficial election dashboard. It unites five institutional products over one connected knowledge graph:
1. **Wikipedia-Level Political Encyclopedia (Structured & Interconnected)**: Constituencies, politicians, political parties, alliances, districts, and historical turning points with verified citations and explicit uncertainty.
2. **Permanent Historical Election & Political Archive**: Multi-cycle Lok Sabha, State Assembly, and by-election results, ECI Form 20/21E records, Delimitation Orders, manifestos, and immutable versioned document provenance.
3. **National Electoral Data Infrastructure**: Canonical India registry covering all 28 States, 8 Union Territories, 543 Lok Sabha constituencies, 4,123 Assembly constituencies, districts, assembly segments, and time-versioned polling station crosswalks.
4. **Live, Source-Backed Political Intelligence & Research Platform**: Verified institutional developments, news ingestion with strict publication-vs-discovery timestamps, ground reporting, and governance issue tracking separated by Central, State, MP, MLA, and Local levels.
5. **Evidence-Driven Analytical & Forecasting Engine**: Conditional scenario analysis, calibrated uncertainty bands, explicit counter-evidence, falsifiers, and permanent forecast-vs-result accountability logs—never presented as official results.

---

## 2. NON-NEGOTIABLE PRODUCT & EPISTEMIC PRINCIPLES

1. Never generate a superficial dashboard just to make the application look complete.
2. Never substitute sample data, random numbers, or invented records for actual research; clearly label baseline/synthesized coverage vs. verified statutory records.
3. Never create a static UI where a functional, database-connected feature is required.
4. Never remove existing useful features without an explicit reason and approval.
5. Never rebuild from scratch before auditing and understanding the existing codebase.
6. Never sacrifice historical records to accommodate new features.
7. Never silently overwrite verified data (immutable version history + staging-before-canonical promotion).
8. Never claim a feature is complete simply because its screen exists.
9. Never claim live intelligence without working ingestion and scheduled processing.
10. Never present AI-generated claims as established facts.
11. Never hide missing data, unverified modules, or analytical uncertainty.
12. Never build individual voter profiles, political persuasion profiles, or identity-based targeting systems.

---

## 3. PHASE 0 — DEMANDING INTERNATIONAL AUDIT OF EXISTING EIOS CODEBASE (19 NOV 2026)

### 3.1 Existing Feature Inventory
- **Core Domain Engines (`/src/domain/`)**:
  - `nationalConstituencyRegistry.ts`: 4,666 indexed constituency records (543 LS + 4,123 AC across 36 States/UTs) with `validation-status` (`history`, `politician`, `intelligence`).
  - `indiaElectoralMapEngine.ts`: D3.js (`d3-delaunay`) 4-level cartographic engine covering all 36 States/UTs, 543 LS Voronoi polygons, 4,123 AC polygons, and Level 4 booth clusters.
  - `eiosEngine.ts`: Coverage scoring, booth crosswalk reconciliation, epistemic tier classifier, conditional scenario simulator, immutable version appending, Missing Information gap auditor, Research Lead task assignment, and news article entity linker.
  - `eiosSeedData.ts`, `eiosEncyclopediaData.ts`, `eiosV2SeedData.ts`: Deep statutory dossiers (Varanasi PC-77, Machhlishahr PC-74, Bijnor PC-04, Mumbai South PC-31), politician 13-tab profiles, political party records, districts, historical events, and Form 20/26 document records.
- **Server & API Layer (`/server.ts`)**:
  - Express + Vite middleware server on port `3000` with `/api/v1/bootstrap`, `/api/v1/stream` (SSE), `/api/v1/sources/pulse`, `/api/v1/trace/reconcile`, `/api/v1/documents/correct-ocr`, `/api/v1/scenarios/run`, `/api/v1/news-agent/scan`, `/api/v1/national-coverage`, `/api/v1/national-coverage/enrich`, and `/api/v1/wikipedia-intel`.
- **UI Modules (`/src/components/`)**: 15 React components covering Nationwide 4,666-seat view, Command Centre, Lok Sabha Encyclopedia, Personalities/Parties/History Hub, Internet News Agent, Social vs. Ground Trace, Booth Crosswalk Lab, AtlasCoverage (D3 Map), Scenario & Document OCR Governance, v2 Demography & Agents, Missing Info Dashboard, and Provenance Drawer.

### 3.2 Twenty Most Serious Problems Identified in Phase 0 Audit
1. **Four Competing Navigation Bars**: Users faced a dark top header (6 tabs), a secondary gray toolbar, a left vertical sidebar (11 numbered modules), and an inner dark header inside `NationwideEiosPlatformView` (9 tabs)—creating severe cognitive overload and broken mental models.
2. **Dark Command-Centre Visual Clash**: The primary landing view (`NationwideEiosPlatformView`) forced a dark `#080E1E` futuristic cockpit inside a light `#F8FAFC` shell, violating institutional readability standards (Data For India / FT / Our World in Data / Wikipedia).
3. **Volatile In-Memory Storage (No Firebase Persistence Yet)**: All backend state in `server.ts` resets on server restart; Cloud Firestore, Firebase Auth, Cloud Storage, and `firestore.rules` are not yet provisioned.
4. **Misleading Procedural Data Mixing**: Non-benchmark seats in `nationalConstituencyRegistry.ts` rotated representative names and district labels procedurally across unrelated seats (e.g., displaying unrelated MPs/districts on Saharanpur or Muzaffarnagar) instead of honestly marking unverified fields as pending ECI ingestion.
5. **Dual Disconnected Search Systems**: Top-bar Universal Search searched only a handful of deep dossiers/personalities while missing all 4,666 constituencies, 36 States/UTs, Elections, and Documents; the inner Home search missed politicians, parties, and archives.
6. **No Unified Design System**: Zero shared design token registry or reusable UI primitives; inconsistent spacing, radii, typography, and heavy pill-badge clutter across 15 components.
7. **Premature "COMPLETED" Status in Traceability Register**: `EIOS_REQUIREMENTS_REGISTER.md` marked all 20 requirements as `COMPLETED` despite missing Firebase persistence, incomplete ECI historical backfill across 4,123 ACs, and missing dedicated primary sections.
8. **Missing 6 of 9 Mandatory Permanent Project Memory Documents**: Only 3 governance markdown files existed.
9. **Inflated Hardcoded Homepage KPIs**: Homepage displayed static buttons reading `"2,860+ Key Politicians"` and `"50K+ News & Ground Reports"` instead of real database counts.
10. **Missing Core Top-Level Sections**: No dedicated `India` national gateway, `Elections` archive hub, `Opinion Polls` separation view, or public `Sources & Methodology` page in primary navigation.
11. **Missing Global Contextual Breadcrumbs**: Users lacked persistent `India → State/UT → District → Constituency → Segment` orientation across views.
12. **No Light/Dark Theme Architecture**: Missing Tailwind v4 `@custom-variant dark` and semantic Light (default) / Dark (optional) theme switch.
13. **Monolithic 3,395-Line Component**: `NationwideEiosPlatformView.tsx` combined 10 disparate modules in one file, impeding maintainability and design consistency.
14. **Unauthenticated Client-Side RBAC Selector**: Toolbar exposed an editable `Admin` / `Verifier` dropdown without Firebase Authentication or server-side authorization enforcement.
15. **Decorative Pulsing Status Dots & Telemetry Noise**: Pulsing green dots and fake system-console phrasing appeared in primary chrome.
16. **Incomplete Political Party & Election Cycle Cross-Linking**: Parties and elections were buried inside secondary tabs rather than first-class navigable destinations.
17. **Lack of Explicit Citation & Uncertainty Components**: Many views lacked uniform source citations, last-updated dates, and research-gap callouts.
18. **Mobile Navigation & Overflow Friction**: Multiple stacked toolbars + horizontal sidebar consumed excessive vertical viewport height on 390px mobile screens.
19. **No Staging vs. Canonical Data Separation**: AI-assisted extractions or news scans lacked a formal staging review queue before canonical promotion.
20. **Missing Integrated Source-Grounded AI Research Assistant**: No unified Q&A interface retrieving actual records with verified-fact vs. claim vs. forecast separation.

### 3.3 Retain, Redesign, Integrate, Remove Matrix
- **RETAIN & PRESERVE**: D3.js 4-level Electoral Atlas (`AtlasCoverage` / `indiaElectoralMapEngine.ts`), 4,666-seat canonical index, Missing Information Dashboard & Research Lead task queue, Booth Crosswalk Lab, Lok Sabha Deep Encyclopedia (Machhlishahr, Varanasi, Bijnor, Mumbai South), Personalities/Parties/Districts Hub, Internet News Agent, Social vs. Ground Trace Reconciler, Scenario & OCR Governance Lab, Provenance Drawer, and all 13+ automated unit tests.
- **REDESIGN (Phase 1 — Executing Now)**: Global Design System (`src/design-system/`), Light-first institutional editorial theme with optional Dark theme, Unified 13-Section Primary Navigation + Contextual Breadcrumbs, Universal Cross-Entity Search (covering States/UTs, all 4,666 Constituencies, Politicians, Parties, Elections, Documents, Intelligence), National Knowledge Gateway Homepage, Complete India & State Discovery experience, Elections Archive, Opinion Polls separation view, and Public Sources & Methodology page.
- **INTEGRATE (Phase 2–4)**: Firebase Firestore + Firebase Authentication + Cloud Storage + hardened `firestore.rules` (Phase 2), Staging vs. Canonical Ingestion Pipeline (Phase 3), and Source-Grounded Research Assistant (Phase 13).
- **REMOVE**: Competing quadruple navigation bars, hardcoded vanity KPI numbers (`2,860+`, `50K+`), decorative pulsing dots, and mismatched procedural representative labels on unverified seats.

---

## 4. APPROVED 13-SECTION INFORMATION ARCHITECTURE

Primary Global Navigation:
1. **Home** — National Knowledge Gateway (identity, universal search, explore India, state directory, verified developments, methodology & coverage honesty)
2. **India** — National Electoral & Spatial Overview (D3.js Interactive AtlasCoverage, national parliamentary & assembly overview, institutional coverage audit)
3. **States & UTs** — All 28 States & 8 Union Territories discovery hub with state-level profiles, ECI/CEO registries, and constituency directories
4. **Constituencies** — All 543 Lok Sabha & 4,123 Assembly constituencies, deep encyclopedia articles, booth crosswalks, and Missing Information audit
5. **Politicians** — Structured politician encyclopedia (13-tab dossiers, career timelines, Form 26 affidavits, legal distinctions, sources)
6. **Political Parties** — Party histories, leadership, ideologies, alliances, splits/mergers, and electoral footprints
7. **Elections** — Lok Sabha, State Assembly, and by-election historical cycles archive
8. **Historical Archive** — Statutory documents, Form 20/26 OCR viewer, delimitation orders, and SHA-256 versioned audit ledger
9. **Live Intelligence** — Verified political developments, RSS/Web news agent, ground reports, and Social vs. Ground lead reconciliation
10. **Opinion Polls** — Strict separation of published opinion polls (pollster, sample, fieldwork, MOE) vs. independent EIOS assessments
11. **Research & Analysis** — Demographic/socioeconomic knowledge, three-tier governance separation, volatility analysis, and data gap register
12. **Forecasts** — Conditional scenario modeling with explicit uncertainty ranges, counter-evidence, and falsifiers
13. **Sources & Methodology** — Public evidence hierarchy, source registry, coverage transparency, limitations, and project governance

---

## 5. CONTROLLED 15-PHASE ROADMAP (DELIVERY GATES ENFORCED)

- **Phase 0**: Full project audit, honest traceability reset, and 9 permanent project memory files.
- **Phase 1**: Global Design System, Unified 13-Section Navigation, Universal Search, National Knowledge Gateway Homepage, Complete India & State Discovery, Elections, Opinion Polls, and Sources & Methodology.
- **Phase 2**: Firebase Architecture & Persistence (Cloud Firestore, Firebase Auth, `firebase-blueprint.json`, hardened `firestore.rules`, staging vs. canonical collections).
- **Phase 3**: Verified Election History & Multi-Cycle Results Database.
- **Phase 4**: Politicians, Political Parties & Alliances Encyclopedia Expansion.
- **Phase 5**: Booth-Level Electoral Research & Time-Versioned Crosswalks.
- **Phase 6**: Historical Document, Manifesto & Archival News Library.
- **Phase 7**: Source-Backed Demographic & Socioeconomic Knowledge Layer.
- **Phase 8**: Three-Tier Governance & Public Issue Intelligence.
- **Phase 9**: Scheduled Live Intelligence & Verified Ingestion Architecture.
- **Phase 10**: Opinion Polls Ledger & Transparent Sentiment Methodology.
- **Phase 11**: Calibrated Forecasting & Scenario Accountability Engine.
- **Phase 12**: National & State Analytical Dashboards.
- **Phase 13**: Integrated Source-Grounded AI Research Assistant.
- **Phase 14**: Production Hardening (Security, Performance, Accessibility, Backups, Regression Suite).
