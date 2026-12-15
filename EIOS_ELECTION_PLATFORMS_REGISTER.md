# EIOS — ELECTION HISTORY & ANALYSIS PLATFORMS REGISTER

**Version:** 1.0
**Compiled:** 15 December 2026
**Purpose:** A curated register of the strongest platforms that publish election history (archives, results, candidate data) and analysis or forecasts for upcoming elections. EIOS uses it for benchmarking, finding sources, and cross-checking. It is India-first, matching EIOS scope, with a global section for planned international expansion.
**Relationship to `EIOS_SOURCE_REGISTER.md`:** That file is the binding provenance register. Platforms here that already have a Source ID are cross-referenced. Every other entry is a **candidate**: it must be reviewed and given a Source ID and tier there before EIOS ingests any of its data.

---

## 0. HOW TO READ THIS REGISTER

| Field | Meaning |
| :--- | :--- |
| **Type** | `OFFICIAL` statutory body · `ACADEMIC` research/data · `CIVIC` non-profit transparency · `ANALYTICS` independent analysis/forecasting · `MEDIA` news/data desk · `POLLSTER` opinion/exit polls · `MARKET` prediction market |
| **History** | What past-election data it holds (depth, granularity) |
| **Forward analysis** | What it offers for upcoming elections (previews, polls, models, ratings) |
| **Access** | `Free` · `Free (registration)` · `Freemium` · `Paid` · `Bulk download` · `API` |
| **Proposed tier** | EIOS epistemic tier per `EIOS_SOURCE_REGISTER.md` (T1 statutory … T4 opinion/social) |
| **Rating** | Usefulness to EIOS: ★★★ core · ★★ strong supplement · ★ niche/reference |

**Guardrails (apply to every entry):**
1. Vote totals and seat results come only from T1 statutory sources. Every other platform is used for discovery, enrichment, and cross-checks.
2. Forecasts, ratings, polls, and markets are **never** official results. Store them separately with publisher, date, method, and uncertainty (Constitution §2.10, §2.11).
3. Respect each platform's terms of use and licences. Link and cite instead of copying copyrighted analysis.

---

## 1. INDIA — OFFICIAL & STATUTORY (HISTORY BACKBONE)

| # | Platform | URL | Type | History | Forward analysis | Access | Tier | Rating | Notes / EIOS Source ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1.1 | **Election Commission of India — Statistical Reports** | https://eci.gov.in | OFFICIAL | Every Lok Sabha (1951–2024) and State Assembly general election: constituency-wise candidates, votes, turnout, electors | Election schedules, Model Code of Conduct, press notes | Free (PDF/XLS) | T1 | ★★★ | `SRC-ECI-RESULTS`. The canonical baseline. Formats change across decades. |
| 1.2 | **ECI Results Portal** | https://results.eci.gov.in | OFFICIAL | Live and archived round-wise counting for recent cycles | Live counting-day trends | Free | T1 | ★★★ | `SRC-ECI-RESULTS`. Store counting-day snapshots with timestamps. Leads are not results until declared. |
| 1.3 | **ECI Candidate Affidavit Portal** | https://affidavit.eci.gov.in | OFFICIAL | Form 26 affidavits: assets, liabilities, education, declared cases | Nominations for upcoming polls as they are filed | Free | T1 | ★★★ | `SRC-MYNETA-F26`. Pending cases are allegations, not convictions. |
| 1.4 | **Delimitation Commission / ECI Delimitation Orders** | https://eci.gov.in/delimitation-website/ | OFFICIAL | 1956, 1966, 1976, 2008 orders; J&K 2022; Assam 2023 | Basis for post-Census delimitation | Free | T1 | ★★★ | `SRC-ECI-DELIM`. Needed for cross-delimitation crosswalks. |
| 1.5 | **State Chief Electoral Officer portals (36)** | e.g. https://ceouttarpradesh.nic.in, https://ceo.maharashtra.gov.in | OFFICIAL | Form 20 booth-wise results, polling station lists, roll summaries | Roll revisions (SSR/SIR), polling station rationalisation | Free | T1 | ★★★ | `SRC-STATE-CEO`. Archive quality varies widely by state. |
| 1.6 | **State Election Commissions** | State SEC portals | OFFICIAL | Municipal and Panchayat results | Local-body election schedules | Free | T1 | ★★ | `SRC-STATE-SEC`. Separate from ECI. |
| 1.7 | **Open Government Data Platform India** | https://data.gov.in | OFFICIAL | Some machine-readable ECI and Census datasets | — | Free, API | T1 | ★★ | **Candidate.** Useful API mirror. Check completeness against ECI originals. |

---

## 2. INDIA — ACADEMIC & RESEARCH DATA (CLEANED HISTORY)

| # | Platform | URL | Type | History | Forward analysis | Access | Tier | Rating | Notes / EIOS Source ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2.1 | **TCPD Lokdhaba (Ashoka University)** | https://lokdhaba.ashoka.edu.in | ACADEMIC | Cleaned candidate-level Lok Sabha and Assembly results from 1962; incumbency, turnout, party recoding, visual explorer | Research briefs and analysis before major polls | Free, bulk download | T2 | ★★★ | `SRC-TCPD-LOKDHABA`. The best cleaned, analysis-ready Indian dataset. |
| 2.2 | **TCPD Indian Elections Data (TCPD-IED) & Surf** | https://tcpd.ashoka.edu.in | ACADEMIC | Candidate identity tracking across elections (party switching, re-contests) | — | Free (registration) | T2 | ★★★ | **Candidate.** Ideal for the EIOS politician graph. |
| 2.3 | **CSDS–Lokniti** | https://www.lokniti.org | ACADEMIC | National Election Studies (since 1996) and state studies: voting by caste, class, age, gender | Pre-poll and post-poll surveys published with major media partners | Free (reports); data on request | T2 | ★★★ | `SRC-CSDS-LOKNITI`. The academic standard for *why* India votes. Macro-level only. |
| 2.4 | **SHRUG (Development Data Lab)** | https://www.devdatalab.org/shrug | ACADEMIC | Socio-economic data linked to constituencies, villages, and towns, including election keys | — | Free, bulk download | T2 | ★★ | **Candidate.** Connects election history to development indicators. |
| 2.5 | **PRS Legislative Research** | https://prsindia.org | ACADEMIC | MP/MLA attendance, questions, debates, bills, state legislature performance | Primers on legislative records of outgoing houses | Free | T2 | ★★★ | `SRC-PRS-LEG`. Best source for incumbent performance. |
| 2.6 | **DataMeet Maps** | https://github.com/datameet/maps | ACADEMIC/CIVIC | Open constituency boundary shapefiles (PC/AC) | — | Free (open licence) | T2 | ★★ | **Candidate.** Can validate the boundaries in `indiaElectoralMapEngine.ts`. Check licence and vintage first. |
| 2.7 | **Harvard Dataverse — India elections collections** | https://dataverse.harvard.edu | ACADEMIC | Replication datasets from peer-reviewed Indian elections research | — | Free | T2 | ★ | **Candidate.** Review each dataset separately. |

---

## 3. INDIA — CIVIC TRANSPARENCY PLATFORMS

| # | Platform | URL | Type | History | Forward analysis | Access | Tier | Rating | Notes / EIOS Source ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 3.1 | **ADR / MyNeta** | https://myneta.info · https://adrindia.org | CIVIC | Digitised affidavits for candidates since ~2004: criminal, financial, and education analysis; party funding reports | Candidate analysis reports published before each phase of upcoming elections | Free | T1-derived | ★★★ | `SRC-MYNETA-F26`. The most-used candidate background tool. Link back to the ECI original. |
| 3.2 | **IndiaVotes** | https://www.indiavotes.com | CIVIC/ANALYTICS | Constituency-level Lok Sabha and Assembly results history, with party-wise and alliance-wise summaries | Limited | Freemium | T3 | ★★ | **Candidate.** Fast cross-check UI. Reconcile with ECI before use. |
| 3.3 | **Wikipedia / Wikidata — Indian election articles** | https://en.wikipedia.org/wiki/Elections_in_India | CIVIC | Per-election and per-constituency pages, opinion-poll tables, member lists | "Opinion polling for the [year] election" pages compile published polls | Free, API | T3 | ★★ | `SRC-WIKIPEDIA`. Good for discovery. Never the only source for vote totals. |

---

## 4. INDIA — ANALYTICS, DATA JOURNALISM & ELECTION COVERAGE

| # | Platform | URL | Type | History | Forward analysis | Access | Tier | Rating | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 4.1 | **The Hindu — Data Point / Elections** | https://www.thehindu.com/elections/ | MEDIA | Data stories, constituency analysis | CSDS–Lokniti survey partner; detailed state previews | Freemium | T3 | ★★★ | `SRC-PRESS-NAT`. Strong method disclosure. |
| 4.2 | **The Indian Express — Elections / Explained** | https://indianexpress.com/elections/ | MEDIA | Constituency histories, explainers | State previews; Lokniti collaborations in some cycles | Freemium | T3 | ★★ | `SRC-PRESS-NAT`. |
| 4.3 | **India Today — Data Intelligence Unit (DIU)** | https://www.indiatoday.in/data-intelligence-unit | MEDIA | Data-led election history analysis | Hosts Axis My India exit polls; Mood of the Nation surveys | Free | T3/T4 | ★★ | Keep editorial analysis (T3) separate from poll output (T4). |
| 4.4 | **IndiaSpend** | https://www.indiaspend.com | MEDIA | Data journalism on governance, welfare, election finance | Issue-based previews | Free | T3 | ★★ | Non-profit. Good for governance-issue context. |
| 4.5 | **Factly** | https://factly.in | MEDIA/CIVIC | Public data explainers, including election statistics | Fact-checks during campaigns | Free | T3 | ★ | Useful for claim verification. |
| 4.6 | **Mint — Elections coverage** | https://www.livemint.com/elections | MEDIA | Data analysis of results and economics | Previews | Freemium | T3 | ★ | `SRC-PRESS-NAT`. |
| 4.7 | **Regional and vernacular press** | Dainik Jagran, Amar Ujala, Lokmat, Anandabazar, Dinamalar, Malayala Manorama | MEDIA | Deep constituency-level reporting | Ground reports from local seats | Mixed | T3 | ★★ | `SRC-PRESS-REG`. Needed for Assembly-level detail. |

---

## 5. INDIA — POLLSTERS (OPINION & EXIT POLLS)

All entries here are **T4** (`SRC-OPINION-POLLS`). Record pollster, media partner, fieldwork dates, sample size, method, and stated margin of error. **Accountability note:** in the 2024 Lok Sabha election, most published exit polls substantially overestimated the NDA seat tally. EIOS should keep a forecast-vs-result log for each pollster (Constitution §1.5).

| # | Pollster | URL | Typical partner(s) | Output | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 5.1 | **CSDS–Lokniti** | https://www.lokniti.org | The Hindu and others | Pre-poll and post-poll surveys | Academic method. Usually publishes vote-share and demographic findings, not seat counts. |
| 5.2 | **CVoter** | https://cvoterindia.com | ABP News and others | Tracker polls, Mood of the Nation, exit polls | Long-running national tracker. Methods are published in summary only. |
| 5.3 | **Axis My India** | https://www.axismyindia.org | India Today | Exit polls | Large samples. Record its 2024 Lok Sabha miss in the accountability log. |
| 5.4 | **Today's Chanakya** | https://www.todayschanakya.com | News24 and others | Exit polls | Limited method disclosure. |
| 5.5 | **Other agencies** (e.g. Peoples Pulse, Matrize, Jan Ki Baat, P-MARQ, Poll Strat) | — | Various TV networks | Opinion and exit polls | Record only with full metadata. Disclosure is often weak, so treat with low weight. |

> **Legal note (India):** Section 126A of the Representation of the People Act, 1951 bars publishing exit polls during the ECI-notified window, until the last phase of polling ends. EIOS must not display exit-poll figures inside that window.

---

## 6. GLOBAL — HISTORY & COMPARATIVE DATA ARCHIVES

| # | Platform | URL | Type | History | Forward analysis | Access | Proposed tier | Rating | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 6.1 | **International IDEA — Voter Turnout & Electoral System databases** | https://www.idea.int/data-tools | ACADEMIC | Turnout for national elections worldwide since 1945; electoral system design | Global election calendar | Free | T2 | ★★★ | The global reference for turnout comparisons. |
| 6.2 | **IFES ElectionGuide** | https://www.electionguide.org | CIVIC | Results and basic facts for national elections worldwide | Calendar of upcoming national elections | Free | T2 | ★★★ | Best global "what's coming up" calendar. |
| 6.3 | **Constituency-Level Elections Archive (CLEA)** | https://electiondataarchive.org | ACADEMIC | Constituency-level lower-house results from many countries | — | Free (registration) | T2 | ★★★ | The closest global equivalent to EIOS constituency data. |
| 6.4 | **ParlGov** | https://www.parlgov.org | ACADEMIC | Parties, elections, and cabinets in EU and OECD democracies | — | Free | T2 | ★★ | Clean party and cabinet history. |
| 6.5 | **Manifesto Project** | https://manifesto-project.wzb.eu | ACADEMIC | Coded party manifestos, 1945–present, 50+ countries | New manifestos coded after each election | Free (registration), API | T2 | ★★ | A model for the EIOS manifesto archive. |
| 6.6 | **Comparative Study of Electoral Systems (CSES)** | https://cses.org | ACADEMIC | Harmonised post-election surveys across countries | — | Free | T2 | ★★ | Comparable to Lokniti NES at a global scale. India is included in some modules. |
| 6.7 | **IPU Parline** | https://data.ipu.org | OFFICIAL (inter-parliamentary) | Parliament composition, women's representation, election results | Upcoming parliamentary renewals | Free | T2 | ★★ | Authoritative data on parliament structure. |
| 6.8 | **Election Resources on the Internet** | http://www.electionresources.org | CIVIC | Detailed national and regional results for many democracies | — | Free | T3 | ★★ | Long-running, carefully sourced archive. |
| 6.9 | **Psephos — Adam Carr's Election Archive** | http://psephos.adam-carr.net | CIVIC | Results for 180+ countries | — | Free | T3 | ★ | Broad coverage. Update frequency varies. |
| 6.10 | **V-Dem** | https://v-dem.net | ACADEMIC | Election quality and democracy indicators, 1789–present | Annual Democracy Report | Free | T2 | ★★ | Context on electoral integrity. Not results. |

---

## 7. GLOBAL — ANALYSIS, RATINGS & FORECASTING (UPCOMING ELECTIONS)

| # | Platform | URL | Region | History | Forward analysis | Access | Tier | Rating | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 7.1 | **Silver Bulletin (Nate Silver)** | https://www.natesilver.net | US (some global) | Model archives, pollster ratings | Probabilistic forecasts, polling averages | Freemium | T4 (model) | ★★★ | Continues the FiveThirtyEight-style method after ABC shut FiveThirtyEight down in March 2025. A good benchmark for EIOS calibration and accountability. |
| 7.2 | **The Cook Political Report** | https://www.cookpolitical.com | US | Past ratings, PVI | Race ratings (Solid/Likely/Lean/Toss-up) | Freemium | T4 (rating) | ★★★ | Gold standard for qualitative race ratings. |
| 7.3 | **Sabato's Crystal Ball (UVA Center for Politics)** | https://centerforpolitics.org/crystalball | US | Rating archives | Race ratings and analysis | Free | T4 (rating) | ★★ | Academic-backed ratings. |
| 7.4 | **Inside Elections** | https://insideelections.com | US | Rating archives | Race ratings | Freemium | T4 (rating) | ★★ | Non-partisan ratings. |
| 7.5 | **The Economist — election models** | https://www.economist.com | Global (US, UK, others) | Model archives | Probabilistic forecasts in major cycles | Paid | T4 (model) | ★★ | Model write-ups are a good methodology reference. |
| 7.6 | **Ballotpedia** | https://ballotpedia.org | US | Federal, state, and local results; candidate and ballot-measure history | Upcoming election calendars and candidate lists | Free | T3 | ★★★ | A model for an encyclopedia-plus-election archive, which is EIOS Product 1. |
| 7.7 | **MIT Election Data + Science Lab** | https://electionlab.mit.edu | US | Cleaned precinct, county, and state results (1976–present) | Election administration research | Free, bulk download | T2 | ★★★ | A model for open, documented results data. |
| 7.8 | **Dave Leip's Atlas of U.S. Elections** | https://uselectionatlas.org | US | County-level presidential results from 1789 | User forum predictions | Freemium | T3 | ★★ | Very deep history. |
| 7.9 | **Decision Desk HQ** | https://decisiondeskhq.com | US | Results archive | Race calls, polling averages, forecasts | Freemium, API | T3/T4 | ★★ | Results API and calls desk. |
| 7.10 | **RealClearPolling** | https://www.realclearpolling.com | US (some global) | Polling archives | Simple polling averages | Free | T4 | ★ | Straight averages with no pollster weighting. |
| 7.11 | **270toWin** | https://www.270towin.com | US | Historical Electoral College maps | Interactive scenario maps, forecast consensus | Free | T4 | ★ | Good UX reference for scenario simulators. |
| 7.12 | **Politico Europe — Poll of Polls** | https://www.politico.eu/europe-poll-of-polls/ | Europe | Polling trend archives | Polling averages for every EU country | Free | T4 | ★★★ | The best pan-European polling aggregator. |
| 7.13 | **Europe Elects** | https://europeelects.eu | Europe | Poll and result databases | Poll trackers, EU Parliament projections | Free | T4 | ★★ | Fast poll coverage. |
| 7.14 | **Electoral Calculus** | https://www.electoralcalculus.co.uk | UK | Seat-level history | MRP-style seat predictions | Freemium | T4 (model) | ★★ | Constituency-level model, similar in shape to the EIOS problem. |
| 7.15 | **YouGov — MRP & trackers** | https://yougov.co.uk | UK/US/Global | Tracker archives | MRP seat projections | Free | T4 | ★★ | MRP method is relevant to constituency-level estimates. |
| 7.16 | **Wahlrecht.de** | https://www.wahlrecht.de | Germany | Poll archive since the 1990s | Poll tables for every institute | Free | T4 | ★ | Good format for a transparent poll archive. |
| 7.17 | **ABC News Australia — Elections (Antony Green)** | https://www.abc.net.au/news/elections | Australia | Seat histories, pendulums | Seat-by-seat guides, results calculators | Free | T3 | ★★ | Strong seat-guide format. |
| 7.18 | **The Poll Bludger** | https://www.pollbludger.net | Australia | Poll trend archive (BludgerTrack) | Poll aggregation | Free | T4 | ★ | Independent aggregator. |

---

## 8. PREDICTION MARKETS (REFERENCE ONLY — STRICTLY SEGREGATED)

| # | Platform | URL | Notes |
| :--- | :--- | :--- | :--- |
| 8.1 | **Polymarket** | https://polymarket.com | Crowd-priced probabilities on global elections. Can serve as an outside benchmark. Prices are not evidence, and access is restricted in some jurisdictions. |
| 8.2 | **Kalshi** | https://kalshi.com | CFTC-regulated US event contracts, including elections. US-focused. |

> **EIOS rule:** market prices must never feed EIOS assessments. At most, show them as a labelled external comparison. Betting and wagering on elections may be illegal under Indian state laws, so EIOS must not link to or promote trading.

---

## 9. UPCOMING INDIAN ELECTIONS THESE PLATFORMS WILL COVER (WATCHLIST)

Expected from current term expiries. **Dates are set only by the ECI. Confirm against the ECI press note before publishing.**

| Election | Expected window | Key platforms to track |
| :--- | :--- | :--- |
| Goa, Manipur, Punjab, Uttarakhand, Uttar Pradesh Assemblies | Early 2027 (terms end Mar–May 2027) | ECI, State CEOs, ADR/MyNeta, TCPD Lokdhaba, CSDS–Lokniti, PRS (state legislature records) |
| President of India | By July 2027 | ECI (electoral college), PRS |
| Himachal Pradesh, Gujarat Assemblies | Late 2027 | ECI, State CEOs, ADR/MyNeta, TCPD, Lokniti |
| Rajya Sabha biennial elections | Rolling | ECI, PRS |
| Municipal and Panchayat elections | Varies by state | State Election Commissions |

---

## 10. RECOMMENDED EIOS USE BY PRODUCT

| EIOS Product | Primary platforms | Secondary / benchmark |
| :--- | :--- | :--- |
| 1. Political Encyclopedia | ECI, ADR/MyNeta, PRS, TCPD-IED | Wikipedia/Wikidata, Ballotpedia (model) |
| 2. Historical Archive | ECI Statistical Reports, State CEO Form 20, Delimitation Orders | TCPD Lokdhaba, IndiaVotes, CLEA (model) |
| 3. Electoral Data Infrastructure | ECI, State CEOs, Census | DataMeet Maps, SHRUG, MIT Election Lab (model) |
| 4. Live Intelligence | ECI press notes, PIB, national and regional press | The Hindu, Indian Express, IndiaSpend, Factly |
| 5. Analysis & Forecasting | CSDS–Lokniti, TCPD analysis | Silver Bulletin, Electoral Calculus, The Economist (method benchmarks); Indian pollsters (T4, logged) |

---

## 11. MAINTENANCE PROTOCOL

1. **Review cadence:** re-check every URL and access model each quarter, and before each major election.
2. **Promotion:** to move a candidate into ingestion, add it to `EIOS_SOURCE_REGISTER.md` with a Source ID, tier, licence review, and known limitations.
3. **Accountability:** after each election, update the pollster and forecaster accuracy logs (Section 5 and Section 7) using certified ECI results.
4. **Retirement:** when a platform shuts down, keep its row, mark it `DEFUNCT` with the date, and point to archived copies (e.g. the Internet Archive). Never delete history.

### Change log
| Date | Change |
| :--- | :--- |
| 15 Dec 2026 | v1.0: first register (India official, academic, civic, media, and pollsters; global archives and forecasters; prediction markets; 2027 watchlist). |
| 15 Dec 2026 | URL reachability check from a non-India host. Most URLs returned HTTP 200. Some returned 403/406/429 (bot protection, expected). State CEO portals, data.gov.in, and Ashoka TCPD/Lokdhaba timed out; these often geo-restrict or rate-limit foreign traffic, so re-verify from India. India Today DIU URL corrected. |
