# EIOS — TEST, VERIFICATION & QUALITY GATE REGISTER

**Version:** 4.0
**Baseline Date:** 19 November 2026

---

## 1. SIX MANDATORY DELIVERY GATES

| Gate | Requirement Criteria | Current Status | Blocking Gaps (Honest Assessment) |
| :--- | :--- | :--- | :--- |
| **Gate 1: Design** | Unified 13-section navigation, Light/Dark institutional design system, responsive mobile & desktop layouts, zero anti-slop clutter, reusable components | **PASSED (Phase 1)** | Verified on Desktop (`1440x900`) and Mobile (`390x844`, `overflow: false`) in Light & Dark themes with zero console errors. |
| **Gate 2: Knowledge** | Interconnected encyclopedia records (States, Constituencies, Politicians, Parties, Elections, Archive) + fast cross-entity Universal Search | **IN PROGRESS (Phase 1+)** | Cross-entity Universal Search & factual integrity guardrail verified (Tests #14 & #15); nationwide statutory Form 20/21E enrichment continues across Phases 2–5. |
| **Gate 3: Database** | Firebase Cloud Firestore persistence, Firebase Auth, Cloud Storage, `firebase-blueprint.json`, hardened `firestore.rules`, staging vs. canonical collections | **NOT STARTED (Phase 2)** | Requires Firebase provisioning UI confirmation and full migration off volatile in-memory state. |
| **Gate 4: Research** | Source-backed statutory records, honest coverage metrics, explicit missing-data disclosure | **IN PROGRESS** | Benchmark seats verified; non-curated seats honestly marked pending ECI Form 21E verification. |
| **Gate 5: Intelligence** | Evidence retrieval, separated polls vs. assessments, counter-evidence, falsifiers, tested scenario logic | **IN PROGRESS** | Core engine & Opinion Polls epistemic separation verified; source-grounded AI Research Assistant scheduled for Phase 13. |
| **Gate 6: Production** | Security rules audit, backups, WCAG AA accessibility, mobile/desktop Playwright checks, full regression suite | **NOT STARTED (Phase 14)** | Dependent on Phase 2 Firebase security and final audit. |

---

## 2. AUTOMATED UNIT & INTEGRATION TEST SUITE

- **Runner**: `npx --yes tsx --test src/domain/eiosEngine.test.ts`
- **Verified Passing Suite (15 / 15 PASS, 0 FAIL)**:
  1. Coverage score cannot be inflated by placeholder rows (`PASS`)
  2. Booth crosswalk separates persistent geographic booth ID from mutable part number (`PASS`)
  3. Unverified social media leads classified strictly as low-authority leads (`PASS`)
  4. Conditional scenarios are deterministic/reproducible with falsifiers (`PASS`)
  5. Immutable SHA-256 version history on OCR corrections (`PASS`)
  6. Auto-sync polling interval duration resolution (`PASS`)
  7. Bounded 0–100 state volatility metrics (`PASS`)
  8. News Pipeline 17-subsection classifier & >180-day archival guard (`PASS`)
  9. Universal Search Devanagari & historical alias expansion (`PASS`)
  10. Nationwide registry covers 28 States + 8 UTs, 543 LS, 4,123 AC (`PASS`)
  11. Missing Information gap audit & Research Lead task assignment (`PASS`)
  12. Granular `validation-status` (`history`, `politician`, `intelligence`) numeric & boolean enrichment (`PASS`)
  13. D3.js 4-Level India Electoral Atlas across 36 States/UTs & 4,666 seats (`PASS`)
  14. Unified Cross-Entity Universal Search across 36 States/UTs, 4,666 Constituencies (Devanagari + English), Politicians (multi-word matching), Parties, and Elections (`PASS`)
  15. Factual Integrity Guardrail: non-curated unverified seats never fabricate unrelated incumbent MP names or mismatched districts via procedural rotation (`PASS`)

---

## 3. BROWSER & RESPONSIVE VERIFICATION LOG (PLAYWRIGHT CLI)

- **Verified Date**: `2026-11-19`
- **Desktop (`1440x900`)**: Zero console errors, single-line 13-section navigation, Light theme homepage gateway (`36` Jurisdictions, `543` LS, `4,123` AC, `35 (0.8%)` Deep Verified), Hindi search (`मछलीशहर`), `India` view with embedded D3.js `AtlasCoverage` map, `States & UTs → Uttar Pradesh` with honest pending labels & `H:P:I` indicators, and `Sources & Methodology` in Dark theme verified.
- **Mobile (`390x844`)**: Zero console errors, `overflow: false` (`scrollWidth: 390, innerWidth: 390`), 56px sticky header with mobile menu drawer.
