# EIOS — GLOBAL INSTITUTIONAL DESIGN SYSTEM

**Version:** 4.0
**Baseline Date:** 19 November 2026
**Design References:** Data For India (gateway clarity), Financial Times & Reuters (editorial hierarchy), Our World in Data (statistical honesty & citations), Wikipedia / Britannica (structured reference readability), Bloomberg (analytical density without visual clutter).

---

## 1. VISUAL IDENTITY & COLOR TOKENS

### 1.1 Default Light Theme (Primary Institutional Surface)
- **Primary Canvas (`--eios-bg-canvas`)**: `#FFFFFF` (Crisp editorial white)
- **Secondary Surface (`--eios-bg-surface`)**: `#F8FAFC` (Soft cool-neutral slate-50)
- **Subtle Panel (`--eios-bg-muted`)**: `#F1F5F9` (Slate-100)
- **Primary Ink (`--eios-ink-primary`)**: `#0F172A` (Deep institutional navy)
- **Secondary Ink (`--eios-ink-secondary`)**: `#334155` (Slate-700)
- **Muted Metadata Ink (`--eios-ink-muted`)**: `#64748B` (Slate-500)
- **Hairline Divider (`--eios-border`)**: `#E2E8F0` (1px crisp structural border)
- **Institutional Accent (`--eios-accent`)**: `#1D4ED8` (Restrained royal blue; hover `#1E40AF`)
- **Subtle Indian Tricolour Identity Bar**: 2px precision top rule (`#EA580C` saffron · `#CBD5E1` white/chakra-blue `#1D4ED8` · `#15803D` India green) — restrained, institutional, zero neon.

### 1.2 Optional Dark Theme (`html.dark` via Tailwind v4 `@custom-variant dark`)
- **Primary Canvas**: `#0B1120` (Deep editorial slate-navy)
- **Secondary Surface**: `#111827` (Slate-900)
- **Primary Ink**: `#F8FAFC` (Off-white with slight tracking compensation)
- **Secondary Ink**: `#CBD5E1` (Slate-300)
- **Hairline Divider**: `#1E293B` (Slate-800)
- **Institutional Accent**: `#60A5FA` (Readable blue-400 on dark surfaces)

### 1.3 Semantic Meaning Colors (Never Decoration; Always Paired with Text Labels)
- **Verified / Statutory Confirmed**: Emerald (`#047857` text on `#ECFDF5` light / `#34D399` dark)
- **In Review / Partial Coverage / Caution**: Amber (`#B45309` text on `#FFFBEB` light / `#FBBF24` dark)
- **Pending / Contradicted / Missing Gap**: Rose (`#BE123C` text on `#FFF1F2` light / `#FB7185` dark)
- **Analytical / Conditional Model**: Indigo (`#3730A3` text on `#EEF2FF` light / `#818CF8` dark)

---

## 2. TYPOGRAPHY SCALE (2+1 FONT ARCHITECTURE)

1. **Editorial Display Serif (`--font-serif`)**: `'Source Serif 4', Georgia, serif` — Used for page titles, encyclopedic article headings, and institutional mission statements.
2. **UI & Analytical Sans (`--font-sans`)**: `'Plus Jakarta Sans', system-ui, sans-serif` — Used for navigation, body copy (`15px–16px`, `leading-relaxed`, `65–75ch` reading measure), form controls, and structured labels.
3. **Tabular Data Monospace (`--font-mono`)**: `'IBM Plex Mono', ui-monospace, monospace` — Used strictly for constituency codes (`LS-S24-074`), dates, vote counts, percentages, SHA-256 hashes, and aligned numeric table columns (`font-variant-numeric: tabular-nums`).

---

## 3. LAYOUT, GRID & SPACING RULES

- **Desktop Content Width**: Max `1320px` (`max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8`) for editorial clarity and full 1440px presence without cramped sidebars.
- **Single-Elevation Depth**: Flat hairline borders (`1px solid`) and generous whitespace (`space-y-8`, `py-8`) instead of nested cards-within-cards or heavy drop shadows.
- **Zero-Pill Metadata Discipline**: Dates, categories, source tiers, and counts render as clean inline text with typographic separators (`·` or `/`), reserving filled buttons strictly for interactive controls.
- **No Anti-Slop Artifacts**: Zero pulsing green dots, zero thick left accent stripes (`border-l-4`), zero code-comment headers (`//`), zero fake telemetry bars, and zero decorative gradients.

---

## 4. NAVIGATION & REUSABLE COMPONENT LIBRARY (`/src/design-system/EiosPrimitives.tsx`)

1. **Unified Masthead & 13-Section Primary Navigation**: Clean top bar with `EIOS` wordmark + Universal Search trigger + Theme toggle + Mobile menu, paired with a single clean horizontal institutional section bar covering all 13 primary sections (`Home`, `India`, `States & UTs`, `Constituencies`, `Politicians`, `Political Parties`, `Elections`, `Historical Archive`, `Live Intelligence`, `Opinion Polls`, `Research & Analysis`, `Forecasts`, `Sources & Methodology`).
2. **Contextual Breadcrumb Trail (`EiosBreadcrumbs`)**: Always-visible hierarchical path (`India → Uttar Pradesh → Bijnor Lok Sabha → Assembly Segment`) plus last-updated timestamp and evidence citation anchor.
3. **Page Header (`EiosPageHeader`)**: Editorial kicker, `Source Serif 4` H1 title, concise deck, and contextual metadata strip (`Source`, `Coverage`, `Last Updated`).
4. **Section Header (`EiosSectionHeader`)**: Hairline rule, clear title, optional explanatory subtitle, and single right-aligned link/action.
5. **Evidence & Citation Bar (`EiosCitationStrip`)**: Uniform source attribution, verification status badge (text + icon, never hue-only), and uncertainty/gap disclosure.
6. **Data Table (`EiosDataTable`)**: Readable 13px–14px density, sticky headers, right-aligned `tabular-nums`, keyboard-focusable rows, and honest empty/unavailable states.
7. **Empty, Loading, Error & Unavailable States (`EiosStateNotice`)**: Standardized, calm, informative notices whenever statutory data is unverified, missing, or loading.

---

## 5. ACCESSIBILITY & RESPONSIVENESS

- WCAG AA minimum contrast (`>= 4.5:1` normal text, `>= 3:1` large text) in both Light and Dark themes.
- Full keyboard navigation with visible `focus-visible:ring-2` outlines across all links, tabs, search results, and interactive map controls.
- Mobile (`390px`) single-row masthead with collapsible section drawer; aggregate sticky height strictly `<= 15%` of mobile viewport height.
- English-first interface architected with Devanagari alias support and i18n-ready labels for Hindi and regional Indian languages.
