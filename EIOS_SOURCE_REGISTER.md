# EIOS — AUTHORITATIVE DATA SOURCE REGISTER

**Version:** 4.0
**Baseline Date:** 19 November 2026
**Governance Rule:** Every factual claim, electoral total, demographic figure, and intelligence lead in EIOS must trace to a registered source tier with explicit provenance, publication date, retrieval timestamp, and known limitations.

---

## TIER 1 — STATUTORY & CONSTITUTIONAL PRIMARY SOURCES (HIGHEST AUTHORITY)

| Source ID | Institution / Registry | Coverage & Artifacts | Official URL | Known Limitations & Usage Rules |
| :--- | :--- | :--- | :--- | :--- |
| **SRC-ECI-RESULTS** | Election Commission of India (ECI) | Form 20 (booth-wise), Form 21E (constituency return), Statistical Reports (1951–2024) | `https://results.eci.gov.in` / `https://eci.gov.in` | Form 20 PDFs vary in scan quality by district; OCR corrections require immutable version audit. |
| **SRC-ECI-DELIM** | Delimitation Commission of India | Delimitation Orders (1956, 1966, 1976, 2008; J&K 2022; Assam 2023) | `https://eci.gov.in/delimitation-website/` | Pre-2008 and post-2008 boundaries are not 1:1 comparable without documented crosswalks. |
| **SRC-STATE-CEO** | 36 State & UT Chief Electoral Officers | Electoral rolls summary (SSR), polling station lists, state Form 20 archives | State CEO portals (`ceouttarpradesh.nic.in`, `ceo.maharashtra.gov.in`, etc.) | Booth numbering changes across roll revisions; never equate part number with permanent identity. |
| **SRC-STATE-SEC** | State Election Commissions (SECs) | Municipal Corporation, Municipality & Panchayat election records | State SEC portals | Independently administered from ECI; ward boundaries follow municipal delimitation. |
| **SRC-CENSUS-PCA** | Office of the Registrar General & Census Commissioner | Census of India Primary Census Abstract (2011 PCA), District Handbooks | `https://censusindia.gov.in` | 2021 Census delayed; all demographic figures must display reference year (2011) and resolution. |
| **SRC-MYNETA-F26** | ECI Candidate Affidavits / ADR MyNeta | Form 26 sworn affidavits (assets, liabilities, education, self-declared pending cases) | `https://affidavit.eci.gov.in` / `https://myneta.info` | Pending criminal cases are allegations/proceedings, NOT convictions; must always display statutory caveat. |

---

## TIER 2 — PARLIAMENTARY, ACADEMIC & INSTITUTIONAL RESEARCH REPOSITORIES

| Source ID | Institution / Registry | Coverage & Artifacts | Official URL | Known Limitations & Usage Rules |
| :--- | :--- | :--- | :--- | :--- |
| **SRC-PRS-LEG** | PRS Legislative Research | MP/MLA attendance, debates, private member bills, MPLADS, parliamentary committee work | `https://prsindia.org` | Covers participating sessions; does not capture constituency fieldwork outside legislature. |
| **SRC-TCPD-LOKDHABA** | Trivedi Centre for Political Data (Ashoka University) | Cleaned historical Indian elections dataset (1962–present), incumbency & turnout series | `https://lokdhaba.ashoka.edu.in` | Cross-checked against ECI Statistical Reports; note methodological recoding of party splits. |
| **SRC-CSDS-LOKNITI** | CSDS–Lokniti National Election Studies (NES) | Post-poll academic survey methodology & macro demographic voting trend research | `https://www.lokniti.org` | State/national sample surveys; never extrapolate macro NES findings to individual booths. |
| **SRC-CAG-BUDGET** | Comptroller & Auditor General (CAG) / Union & State Budgets | Public finance audits, scheme utilization, infrastructure completion reports | `https://cag.gov.in` | Audited reports lag fiscal year; cite exact audit report number and fiscal period. |
| **SRC-PIB** | Press Information Bureau (Government of India) | Official government releases, Cabinet decisions, welfare scheme metrics | `https://pib.gov.in` | Official executive communication; must be labelled as government statement, not independent audit. |

---

## TIER 3 — ENCYCLOPEDIC & ESTABLISHED JOURNALISM SOURCES

| Source ID | Source / Publisher | Coverage & Usage Rules |
| :--- | :--- | :--- |
| **SRC-WIKIPEDIA** | Wikipedia & Wikidata Political Graph | Used for historical biography timelines, constituency narratives, and cross-reference discovery; never treated as sole statutory source for vote totals without ECI verification. |
| **SRC-PRESS-NAT** | PTI, The Hindu, Indian Express, Reuters, Mint | Established national news reporting; preserve original URL, publication date, and never copy full copyrighted articles. |
| **SRC-PRESS-REG** | Dainik Jagran, Amar Ujala, Lokmat, Anandabazar Patrika, Dinamalar, Malayala Manorama | Regional and vernacular constituency reporting; link with Devanagari/regional alias engine. |
| **SRC-FIELD-GROUND** | EIOS Structured Field Ground Reports | Documented local observations requiring verification status (`VERIFIED_BY_FIELD_DESK`, `CORROBORATED_WITH_OFFICIAL_RECORD`, `SUBMITTED_PENDING_VERIFICATION`, `CONTRADICTED_BY_STATUTORY_DATA`). |

---

## TIER 4 — PUBLIC SOCIAL LISTENING & PUBLISHED OPINION POLLS (STRICTLY SEGREGATED)

| Source ID | Category | Strict Epistemic Guardrail |
| :--- | :--- | :--- |
| **SRC-OPINION-POLLS** | Published Media / Agency Opinion Polls | Stored separately from EIOS assessments with pollster, sample, fieldwork dates, methodology, and margin of error. Never fabricated. |
| **SRC-SOCIAL-PUBLIC** | Permitted Public Social Media Discourse | Strictly classified as Tier-4 leads (`UNVERIFIED_LEAD` or `PUBLIC_DISCOURSE`). Explicitly excluded from voter preference inference and scientific sentiment totals. |
