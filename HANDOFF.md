# Project Handoff

## Done
- **Updated Module 05 (`Mathematical Aptitude and General Science`) — Sunday Mathematics & Alternating 1% Homework Sub-Columns (`v7.9.2`)**:
  - **Sunday Assigned to Mathematics**: `Mathematics` is now scheduled on **Sunday, Monday, Wednesday, Friday (4 Days)** (`[0, 1, 3, 5]`), and `Reasoning` on **Tuesday, Thursday, Saturday (3 Days)** (`[2, 4, 6]`).
  - **7% Main + 1% Alternating Homework Sub-Columns**:
    - Inside **Mathematics (`7%`)**: nested sub-column **`Reasoning Homework` (`1%`)** (`ma_reasoning_hw`). Clicking Mathematics directly auto-ticks/unticks both (`7% + 1% = 8%`), while clicking `Reasoning Homework` alone toggles only the `1%` sub-column.
    - Inside **Reasoning (`7%`)**: nested sub-column **`Mathematics Homework` (`1%`)** (`ma_math_hw`). Clicking Reasoning directly auto-ticks/unticks both (`7% + 1% = 8%`), while clicking `Mathematics Homework` alone toggles only the `1%` sub-column.
    - Backward-compatible scoring in `js/core/scoring.js` (`getMathAptitudeEarnedPercentage`) preserves pre-`v7.9.2` 8% reports and caps Mathematical Aptitude at `8.0%`.
- **Full System Rules, Constitution & Legacy String Sync**:
  - Updated `law_supreme_charter_1` in `js/core/storage-firebase.js` (including auto-upgrade of unmodified legacy Article 1 records) and Core Article 2 Clause 4 & 5 in `js/governance/core-constitution-data.js` to match the live 1+5 structure (`15%` Exercise incl. `1%` Self Control, `85%` Study, `40%` Min Pass, `24h` / `5d` / `15d` edit windows, Sunday Mathematics & `7%+1%` HW).
  - Synced `js/views/tools-hub.js`, `views/tools-hub.html`, `views/modals.html`, `js/views/customizer-reportcard.js`, `js/config/question-banks.js`, `js/governance/engine.js`, `js/governance/pillars-views.js`, and regenerated `js/core/templates-fallback.js` from all 17 `views/*.html` templates.
  - Updated `Daily_Mandate_Wall_Chart_A4.pdf` with Sunday Mathematics + alternating homework notes.
- Verified live at `http://127.0.0.1:8095/?v=792` with **0 JS console errors** and pushed to GitHub.

## Changed Files
- `js/config/schema.js`, `js/core/scoring.js`, `js/core/storage-firebase.js`, `js/core/templates-fallback.js`
- `js/views/daily-report.js`, `js/views/daily-report-analytics.js`, `js/views/customizer-reportcard.js`, `js/views/tools-hub.js`
- `js/governance/core-constitution-data.js`, `js/governance/engine.js`, `js/governance/pillars-views.js`, `js/config/question-banks.js`
- `views/tools-hub.html`, `views/modals.html`, `css/05-daily-report.css`, `index.html`, `sw.js`, `Daily_Mandate_Wall_Chart_A4.pdf`

## Next Step
- Pull/refresh on the live deployment to pick up `v7.9.2`.
