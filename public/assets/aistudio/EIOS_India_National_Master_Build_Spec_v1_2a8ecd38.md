# EIOS INDIA — NATIONAL ELECTION INTELLIGENCE OS
**Single-file master build specification | Version 1.0 | Research baseline: 17 November 2026**

## BUILD DIRECTIVE
Build a national, multi-election Election Intelligence Operating System (EIOS INDIA), not a UP-only dashboard, campaign tool or news aggregator. Cover Lok Sabha, State Assemblies, UT Assemblies, by-elections, Rajya Sabha, Presidential/Vice-Presidential elections where public records permit, and municipal/panchayat/local-body elections administered by State Election Commissions. Support every State and UT, historical cycles, current elections and future cycles.

This file is the complete product/build contract. A single static HTML file cannot securely provide durable multi-user data, background workers, scheduled monitoring or a production backend. Build a deployable application with frontend, backend, database, workers, source connectors and audit controls. If only a prototype is possible, label mock/demo data clearly.

**Mission:** Discover → Collect → Preserve → Extract → Normalize → Verify → Reconcile → Analyse → Explain → Simulate → Publish → Monitor → Learn.

**Operating promise:** Show what is known, unknown, conflicting, stale, why a conclusion is believed, its source chain, calculation, assumptions and what would falsify it. Never manufacture completeness.

## 1. NEUTRALITY, SAFETY AND EVIDENCE
- Neutral research platform. No party endorsement, targeted political persuasion, voter manipulation, individual voter profiling or microtargeting.
- Never infer an individual's vote, political preference, caste, religion or ideology.
- Aggregate demographic context only where lawfully sourced, relevant and explicitly non-deterministic. Never assume a community votes uniformly or transfers votes mechanically.
- Social-media volume is not representative public opinion.
- Distinguish FACT, OBSERVATION, CORRELATION, ATTRIBUTED CLAIM, HYPOTHESIS and SCENARIO.
- Do not publish deterministic seat forecasts unless transparent, validated methodology and sufficient evidence exist. Label polls, estimates, scenarios and historical facts distinctly.
- Default evidence hierarchy: statutory ECI/SEC/CEO/DEO/RO records and signed forms; gazettes, delimitation and court orders; official affidavits; official government/party records for their own claims; legislative/audit/budget records; established journalism; academic work and transparent polls; public social posts as leads only.
- ECI statistical reports may be derivative/index-card datasets. Preserve the distinction between statistical reports and statutory Returning Officer records.
- Never overwrite originals. Preserve immutable versions and SHA-256 checksums.

Evidence statuses: NOT_SEARCHED, SEARCH_IN_PROGRESS, FOUND_NOT_DOWNLOADED, DOWNLOADED_UNPROCESSED, EXTRACTED_UNVERIFIED, VERIFIED, PARTIAL, CONFLICTING, NOT_PUBLISHED, NOT_ACCESSIBLE, SEARCH_EXHAUSTED_NOT_FOUND, SUPERSEDED, NOT_APPLICABLE.

Every record must carry source ID, publisher, original URL, publication/effective date, retrieval time, jurisdiction, election, format, language, checksum, extraction/parser version, page/row anchor, verification status, reviewer, rights/access restrictions, supersession links and confidence dimensions.

## 2. NATIONAL COVERAGE MODEL
Create a versioned hierarchy: India → State/UT → District → Parliamentary Constituency → Assembly Constituency → Polling Station → Part/Section. Maintain a separate local-election hierarchy: State/UT → District → Local Body → Ward/Territorial Constituency → Polling Station.

Jurisdiction records: stable UUID, official identifiers, name/aliases, type, parent, valid-from/to, language, geometry version/source, delimitation/administrative order, active status and change history.

Election types must be configurable: Lok Sabha, State Assembly, UT Assembly, parliamentary/assembly by-election, Rajya Sabha, President, Vice-President, Municipal Corporation, Municipality, Nagar Panchayat, Zila Panchayat, Block/Panchayat Samiti, Gram Panchayat and other statutory election types.

Each election cycle: ID/title/type/jurisdiction, constituencies, notification, nomination, scrutiny, withdrawal, polling/counting/result dates, phases, MCC period, status, official notices and election-specific requirements. Statuses: anticipated, announced, nominations, polling, counting, declared, disputed, completed, archived.

ECI and State Election Commissions are separate administering authorities. Do not represent local-body elections as ECI-administered.

## 3. SOURCE INTELLIGENCE REGISTRY
Build a configurable source directory with authority, scope, access method, expected frequency, languages, formats, parser, reliability tier, terms/robots restrictions, last success/failure and owner. Discover all CEO/SEC websites from official directories; verify each URL. Do not hard-code a partial list and claim national coverage.

### ECI starting sources
- https://www.eci.gov.in/
- https://www.eci.gov.in/election-management
- https://www.eci.gov.in/statistical-reports
- https://www.eci.gov.in/electoral-statistics-pocket-books
- https://www.eci.gov.in/eci-publication/
- https://www.eci.gov.in/affidavit-portal
- https://www.eci.gov.in/voters-services-portal/
- https://www.eci.gov.in/ero-net-eci
- https://www.eci.gov.in/election-planning-and-vacancy-management
- https://www.eci.gov.in/eci-officials
- https://affidavit.eci.gov.in/
- https://results.eci.gov.in/

Catalogue Form 20, detailed results, bye-election results, statutory result documents, statistical reports, candidate affidavits, electoral statistics pocket books, handbooks, manuals, compendia, instructions, training material, press notes and delimitation orders.

### State/UT CEO and DEO/RO sources
Collect where publicly available: electoral rolls and supplements, revision notices, polling-station lists and change orders, Form 20, constituency results, district/AC/PC maps, candidate notices, SIR/SSR documents, claims/objections in aggregate, official circulars and election handbooks.

### State Election Commissions
Create individual SEC connectors for local-body schedules, ward boundaries/reservations, rolls where lawfully public, candidates, results, notifications and delimitation. Preserve source authority and state-specific differences.

### Government, legal and public-record sources
- India Code: https://www.indiacode.nic.in/
- Gazette: https://egazette.gov.in/
- Parliament and State Legislature records.
- Supreme Court and High Court judgments.
- CAG: https://cag.gov.in/
- Open Government Data: https://data.gov.in/
- Census: https://censusindia.gov.in/
- PIB: https://www.pib.gov.in/ and https://archive.pib.gov.in/
- Official ministries, state departments, budgets, economic surveys and audit records.

Use government publicity as attributed claims, not independent proof of impact.

### Candidate, party and alliance sources
Use ECI affidavit portal, official nomination status, party registration/symbol records, party manifestos, legislative records, court records and candidate public declarations. ADR/MyNeta and similar civil-society sources are secondary datasets: cross-check original affidavits. Separate declared information from independently verified facts. Alliance status must be cycle-specific: official, announced, reported, under negotiation, dissolved or unverified.

### News and public discourse
Catalogue national, regional and local news in Indian languages; publisher RSS/APIs; public press conferences, interviews, official speeches and transcripts; public archive providers and licensed databases. GDELT may be a discovery aid, not an authority. Respect copyright and terms; do not republish full articles without a licence. Store headline, author, publisher, URL, date, language, text rights, entities, geography, topics, claims and archive status.

### Books, academic work and historical archives
Dedicated Library & Archive for ECI pocket books, statistical reports, manuals, handbooks, delimitation orders, National Archives catalogue/digitized records, Census publications, district gazetteers, legislative proceedings, peer-reviewed research, theses, public-domain books and licensed archives. Metadata: title, author/authority, publisher, year, edition, ISBN/identifier, language, pages, jurisdiction, election relevance, rights, checksum, OCR state, table extraction, citation anchors and related entities. Never claim a book was read if only its catalogue entry is indexed.

## 4. CORE DATA MODEL
Use PostgreSQL/PostGIS and preserve raw source values separately from normalized values.

Tables/entities: jurisdictions, aliases, geometries, delimitation_orders; election_types, election_cycles, election_phases; constituencies, constituency_versions, constituency_relationships; polling_stations, polling_station_versions, polling_station_crosswalks; electoral_roll_revisions; candidates, aliases, candidacies, affidavits, nominations; parties, aliases, recognition_history, alliances, alliance_memberships; election_results, candidate_results, turnout_records, result_corrections; source_registry, source_runs, documents, document_versions, extractions, tables, citations; claims, claim_evidence, news_items, public_statements; books_and_publications, surveys, survey_methodologies; issue_taxonomy, issue_records, government_indicators; scenarios, scenario_runs, model_versions, model_backtests; coverage_requirements, coverage_status, verification_reviews; alerts, user_workspaces, saved_reports, audit_events, access_policies.

### Constituency master
Stable ID, official code, official name/aliases, PC/AC/local ward type, State/UT, district, reservation status, parent PC, delimitation order, geometry version, validity dates and source.

### Booth-first polling-station master
Stable internal polling-station ID, official PS number/name, building/address, village/ward, AC/PC, district, coordinates/source, part/section, election/roll revision, published elector counts, effective dates and history.

**Booth number is not booth identity.** Version crosswalks across elections/revisions with MATCH, RENUMBERED, RENAMED, MOVED, MERGED, SPLIT, UNMAPPED or CONFLICT. Record evidence, method and confidence. Never force one-to-one matches for splits/mergers.

### Results
Election, constituency, candidate, party, votes, valid votes, NOTA, postal votes if available, turnout, electors, vote share, denominator, margin, rank, winner flag, result status, source/page/row. Preserve all candidates. Version recounts, repolls and corrections.

### Candidate
Canonical name/aliases, party at that election, constituency, nomination status, affidavit, declared assets/liabilities/education/cases as stated, occupation if declared, result and source. Allegation is not conviction. Affidavit data is self-declared unless separately verified.

### Issues and governance
Issue taxonomy includes employment, agriculture, prices, infrastructure, education, health, water, power, law/order, corruption, environment, welfare and local services. Separate announcement, allocation, expenditure, output, outcome and audited impact. No causal claim without method.

### Polls
Pollster, sponsor, dates, sample, method, mode, geography, questionnaire, weighting, response rate if disclosed, justified error estimates, toplines, raw report and methodology audit. Distinguish vote intention, approval, expectations and issue priority. Never average incompatible polls.

## 5. BOOTH-FIRST ANALYTICS
Every Assembly constituency requires a polling-station data discovery workflow before it can be labelled fully analysed.

Search: ECI → CEO → DEO → RO → polling-station lists/Form 20 → electoral-roll parts/revisions → SIR/SSR → other official archives → secondary datasets only after official attempts are documented.

Per booth/election: identity/version, electors, votes polled, turnout, candidate votes if published, valid/invalid/NOTA/postal votes where available, cross-election relationship, location/name/number changes, source and quality flags.

Anomaly labels: NORMAL / WATCH / INVESTIGATE / DATA_CONFLICT. An anomaly is a review flag, not proof of wrongdoing. Never infer booth votes from AC totals or claim booth coverage from constituency-level data.

## 6. ANALYST WORKBENCH
Historical analysis: candidate/party results, vote share, margins, turnout, NOTA, incumbency, fragmentation, by-elections, boundary comparability, PC-to-AC mapping and uncertainty. Keep turnout changes separate from electoral-roll changes.

Every constituency dossier: identity/geography/reservation/boundary; timeline; historical results and candidates; vote share/margins/turnout/NOTA; booth coverage/crosswalk; roll revision history; affidavits/public records; party/alliance status; local issue evidence; policy/development indicators with dates and denominators; news archive and claim register; polls with methodology audit; contradictions; conditional scenarios only where supported; confidence, gaps, next verification actions and citations.

Scenario Lab: candidate, alliance, turnout, fragmentation, roll/boundary, local event and poll-uncertainty scenarios. Each stores assumptions, source dates, inputs, model version, calculations, sensitivity, falsifiers, confidence and whether illustrative or calibrated. Do not call a scenario a prediction.

Universal red-team review: neutral baseline; strongest evidence for alternative interpretations; candidate/alliance counterfactuals; third-party/fragmentation; turnout; booth-data sensitivity; poll-quality bias; contradiction search; what would disprove the conclusion.

## 7. AI AGENTS AND AUTONOMOUS OPERATIONS
Orchestrate: Election Calendar; Source Discovery; ECI/CEO/SEC Ingestion; Archive; OCR/Table Extraction; Entity Resolution; Verification; News Monitoring; Books & Research; Analytics; Scenario; Adversarial Reviewer; Quality & Coverage; Publication; Learning/Backtest agents.

Operations: scheduled daily discovery; more frequent active-election checks based on source terms and actual capacity; event triggers for official notices, schedules, roll revisions, candidate lists, polling-station lists, results and corrections; retries/backoff/rate limits/circuit breakers; dead-letter queue and human review; deduplication by URL/checksum/title/content similarity/source lineage; meaningful-change alerts; complete action logs; human approval for high-impact claims and disputed findings. No CAPTCHA/login bypass or restricted/private data scraping. Never claim 24/7 monitoring unless cloud workers, connectivity, credentials, logs and alert delivery are deployed and healthy.

Suggested schedules: official source discovery daily; active election checks 15–60 minutes only where permitted; news/RSS 15–60 minutes; candidate affidavit checks daily during nominations; roll/booth checks weekly or per official revision; library discovery weekly; national coverage audit weekly; methodology review monthly and post-election. These are proposed schedules, not assertions about publication frequency.

## 8. FRONT-END DESIGN
Premium institutional intelligence platform: calm, precise, high legibility, data-dense without clutter. No campaign aesthetic or misleading party-colour winner cues. Neutral graphite/navy, off-white surfaces, slate typography, one restrained accent, accessible contrast, semantic status colours only.

App shell: left navigation, global search, jurisdiction/election selector, data-as-of timestamp, alerts/review queue, workspace profile, breadcrumbs and saved views.

Required pages: National Command Centre; India Electoral Atlas; Election Calendar; Election Explorer; Constituency Intelligence; Booth Intelligence; Candidate & Affidavit Centre; Party & Alliance Monitor; News & Public Statements; Books & Research Library; ECI/CEO/SEC Source Monitor; What Changed? (NEW/UPDATED/REVERSED/CORRECTED/CONFLICTING/STALE/UNVERIFIED); Evidence & Verification Centre; Scenario & Risk Lab; Second Opinion/Red Team; Reports & Research Workspace; National Coverage & Quality; API & Data Catalogue; Governance & Audit; Administration & Integrations.

Dashboard widgets: upcoming milestones, active elections, new official notices, affidavits, Form 20/results, booth lists, roll revisions, books/reports, claims requiring verification, conflicts, crosswalk completion, coverage by State/UT, stale sources, model/data version and last successful run. Every chart shows source, date, denominator, definition and official/derived status.

Document viewer: PDF pages, OCR beside original, search, table preview, page/row citation anchors, version compare, highlighted changes, rights-aware download and linked entities.

## 9. BACKEND ARCHITECTURE
Recommended stack: React + TypeScript frontend; Python FastAPI; PostgreSQL + PostGIS; S3-compatible immutable object storage; Redis and Celery/Dramatiq workers; OpenSearch/Meilisearch; multilingual OCR/table extraction with human correction; structured logs, metrics, traces, source health, queue depth, freshness and extraction correction rate. Secrets manager; never put credentials in frontend.

Version APIs under `/api/v1`: jurisdictions, elections, calendar, constituencies, polling-stations, crosswalks, results, candidates, affidavits, parties, alliances, documents, library, news, claims, verification, scenarios, coverage, sources, ingestion, reports, alerts, admin and audit. Include pagination, filters, rate limits, scoped API keys, OpenAPI docs and webhooks. Derived outputs include provenance/calculation metadata.

## 10. SECURITY, PRIVACY AND GOVERNANCE
Review applicable DPDP law/rules, IT law, copyright, database rights, platform terms, election law and ECI/SEC instructions. Public availability is not blanket permission to republish. Minimize personal data. Do not build voter-level profiling. Candidate affidavits are public records but avoid unnecessary republication of sensitive identifiers. Encrypt transit/at rest. RBAC: Viewer, Analyst, Research Lead, Verifier, Publisher, Admin, Auditor. Two-person review for major public claims. Immutable audit logs, retention/takedown policy, backups, restore tests and incident response.

Every model has purpose, owner, version, inputs/exclusions, lineage, evaluation, limitations, bias/robustness review, backtest, drift monitoring, rollback and change log. Confidence is decomposed into source authority, original availability, extraction quality, geographic/temporal match, cross-source agreement, calculation integrity, interpretation and scenario assumptions. Do not hide this behind one opaque AI score.

## 11. COVERAGE AND COMPLETION ENGINE
Coverage matrix per jurisdiction/cycle: constituency identity and boundary; historical results; candidate list/affidavits; electors/turnout; polling-station lists; Form 20/detailed results; roll revision history; news archive; books/research; issue evidence; surveys; booth crosswalk; verification; reports.

Every cell has status, source, last checked, next action and confidence. National coverage is calculated from actual required records, not placeholder rows. A state is not complete because its constituency names are loaded. A seat is not booth-complete because AC totals exist.

## 12. REPORTS AND EXPORTS
National election brief; State/UT brief; PC/AC dossier; booth coverage/crosswalk report; candidate public-record profile; party/alliance historical record; issue evidence brief; news/claims verification brief; election calendar; statistical yearbook; historical archive index; scenario/sensitivity report; source coverage/data-quality audit; post-election review/backtest.

Export PDF, XLSX, CSV, JSON and HTML with report ID, generation time, data-as-of, model version, source list and caveats.

## 13. IMPLEMENTATION PHASES
**Phase 0:** jurisdiction/election registry, DB, object store, source registry, audit/RBAC, command-centre shell, provenance contract.
**Phase 1:** ECI reports/results/Form 20 catalogue, CEO/SEC directory, constituency/delimitation versions, historical results, candidates/parties.
**Phase 2:** polling-station master, lists, crosswalk, roll revision metadata and coverage dashboard.
**Phase 3:** books/manuals/archives, PIB/RSS, gazettes/court/legislative sources, multilingual news, OCR/citation viewer.
**Phase 4:** dossiers, issue evidence, survey audit, red-team and scenario framework.
**Phase 5:** national monitoring, reports, alerts, API, backtesting and operations.
Do not skip data integrity phases to make the dashboard look complete.

## 14. ACCEPTANCE TESTS
1. All States/UTs registered with verified official IDs and sources.
2. Every discovered CEO/SEC source has status and last-checked record.
3. Historical election coverage shows cycle-level availability and gaps.
4. Every result traces to original source/page/row.
5. Corrections create new versions; old values remain auditable.
6. Booth renumbering/movement/split/merge represented without false matching.
7. Missing Form 20 is labelled missing after documented search.
8. News deduplicated and separated from official records.
9. Books/reports have citation anchors and rights metadata.
10. Charts show date, denominator, definition and source.
11. Scenarios reproducible from saved inputs/model version.
12. Workspace access and privacy controls tested.
13. Public reports include sources and caveats.
14. Workers retry failures and log all activity.
15. Backup restoration tested.
16. Placeholder rows cannot inflate coverage.
17. OCR corrections are versioned.
18. Stale/conflicting/inaccessible/superseded sources detected.
19. No source claimed as monitored unless connector is active and healthy.
20. Every published conclusion exports an evidence pack.

## 15. FIRST DEMO
Use one Lok Sabha PC with AC segments, one Assembly seat, one official polling-station list and sample crosswalk, one affidavit, one statistical report, one news item and one official release. Every sample is cited. Synthetic data must be labelled `DEMO — NOT REAL ELECTION DATA` and never mixed with production.

## 16. REQUIRED BUILDER OUTPUT
Return working frontend/routes, backend/API, DB migrations, auth/RBAC, source registry, worker framework, archive/OCR, connector framework with honest access status, national jurisdiction/election registry, historical results/booth models, news/books search, dossier/evidence viewer, coverage dashboard, scenario/red-team framework, alerting/schedules, API docs, deployment/env/backup guide, tests/acceptance report and source inventory showing live/pending/blocked/unavailable. Explicitly state what is live, demo, credential-dependent, manual-review-required and not implemented.

## 17. RESEARCHED OFFICIAL STARTING SOURCES
- ECI Election Management: https://www.eci.gov.in/election-management
- ECI Statistical Reports: https://www.eci.gov.in/statistical-reports
- ECI Electoral Statistics Pocket Books: https://www.eci.gov.in/electoral-statistics-pocket-books
- ECI Publications: https://www.eci.gov.in/eci-publication/
- ECI affidavit portal info: https://www.eci.gov.in/affidavit-portal
- Candidate affidavits: https://affidavit.eci.gov.in/
- ECI Voters' Services Portal: https://www.eci.gov.in/voters-services-portal/
- ECI ERONET: https://www.eci.gov.in/ero-net-eci
- ECI Election Planning: https://www.eci.gov.in/election-planning-and-vacancy-management
- ECI Officials/manuals: https://www.eci.gov.in/eci-officials
- 2024 statistical data catalogue: https://data.gov.in/catalog/general-election-lok-sabha-2024-statistical-reports-data
- Representation of the People Act 1950: https://www.indiacode.nic.in/indiacode/handle/123456789/1663
- Representation of the People Act 1951: https://www.indiacode.nic.in/indiacode/handle/123456789/2096
- Conduct of Elections Rules 1961: https://upload.indiacode.nic.in/showfile?actid=AC_CEN_3_81_00001_195143_1517807327542&filename=2.conduct_of_election_rules%2C_1961.doc.pdf&type=rule
- India Code: https://www.indiacode.nic.in/
- Gazette: https://egazette.gov.in/
- PIB: https://www.pib.gov.in/
- PIB Archive: https://archive.pib.gov.in/
- PIB RSS: https://www.pib.gov.in/ViewRss.aspx?lang=1&reg=1
- Census: https://censusindia.gov.in/
- Open Government Data: https://data.gov.in/
- CAG: https://cag.gov.in/

### Research caveats to encode
ECI/CEO/DEO/RO/SEC websites publish inconsistent formats and historical coverage varies. Public access does not automatically mean an unrestricted API or republishing right. ECI statistical reports can be derived from index cards; statutory forms may take precedence. Local-body elections are administered by SECs. News archives may require licences. Some books are catalogued but not digitized or full-text searchable. Electoral rolls contain personal data and must not become voter profiling datasets. Social platforms are incomplete and non-representative. Scanned and multilingual OCR requires human review when confidence is low.

**Central promise:** “We can show the evidence, explain the uncertainty, preserve the history, detect what changed, and make every conclusion auditable.”
