# EIOS — RESEARCH, EPISTEMIC & ANALYTICAL METHODOLOGY

**Version:** 4.0
**Baseline Date:** 19 November 2026

---

## 1. EPISTEMIC CLASSIFICATION FRAMEWORK

Every statement, record, and analytical artifact in EIOS must declare its exact epistemic category:
1. **Verified Statutory Fact**: Confirmed directly against Tier 1 statutory documents (ECI Form 20/21E, Delimitation Order, Census PCA, Gazette, Court Order).
2. **Documented Institutional / Press Record**: Attributed to Tier 2/3 institutional datasets (PRS, TCPD LokDhaba, CAG) or established journalism with original URL and publication date.
3. **Reported Claim / Political Statement**: Statement by a politician, party, or news source not independently corroborated by statutory evidence.
4. **Unverified Lead / Public Social Discourse**: Social media volume, uncorroborated field tip, or viral claim—never elevated to factual status or blended into voter sentiment.
5. **Conditional Analytical Assessment / Forecast**: Model output derived from stated inputs, showing vote-share/probability ranges, confidence levels, counter-evidence, and falsifiers.

---

## 2. GEOGRAPHICAL & BOOTH IDENTITY INTEGRITY

- **Booth Number != Booth Identity**: Polling station part numbers shift across Special Summary Revisions (SSR) and delimitations due to rationalization, splitting, and merging. EIOS maintains a persistent geographic `boothCanonicalId` and builds cross-election crosswalks only when supported by official polling station lists.
- **Boundary Time-Versioning**: Pre-2008 and post-2008 Lok Sabha/Assembly constituencies are never silently merged into continuous series without annotating Delimitation Order boundary changes.

---

## 3. DEMOGRAPHIC & LEGAL ETHICS SAFEGUARDS

- **No Individual Voter Profiling**: EIOS never collects, models, or infers individual voter preferences, persuasion scores, or household-level targeting data.
- **Aggregate Resolution Honesty**: Demographic indicators (SC/ST, literacy, urbanization, occupation) are displayed only at defensible statutory resolutions (Census district/sub-district/constituency) with source year and limitations. EIOS never invents booth-level caste or religious breakdowns and never assumes any community votes as a monolith.
- **Legal Precision on Politician Profiles**: Form 26 self-declared pending cases are strictly distinguished into *allegations*, *investigations*, *charges framed*, *pending trials*, *convictions*, and *acquittals*.

---

## 4. THREE-TIER GOVERNANCE SEPARATION

EIOS refuses to collapse citizen grievances into a single misleading "anti-incumbency score." Governance evidence is decomposed across:
1. Central Government policy & welfare delivery
2. State Government administration & law/order
3. Sitting MP / MLA constituency representation & legislative record
4. District & Local municipal/panchayat service delivery

---

## 5. OPINION POLLS, SENTIMENT & FORECASTING SEPARATION

- **Published Opinion Polls** are archived with pollster, sample, fieldwork dates, methodology, and margin of error. EIOS never fabricates constituency polls.
- **Social Media Trends** are explicitly separated from public opinion due to urban/digital selection bias and coordinated amplification risks.
- **Conditional Scenarios & Forecasts** require documented inputs, explicit uncertainty bands, counter-evidence, falsifier conditions, and post-election accuracy audits.
