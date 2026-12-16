# Project Handoff

## Done
- **Strict 24-Hour Today-Only Rule + Exception Windows (`?v=7.8`)**:
  - Daily Report activities & Health/Focus items (1–6) are strictly editable **Today-only** (`dateStr === TODAY_STR`); past & future dates are sealed and the `"Unlock with Reason"` bypass is removed.
  - **Multi-Device Screen Time (Section 7)**: **5-day edit window** (today + past 4 days; future & day 6+ locked).
  - **Answer Writing Obtained Marks**: **15-day edit window** (today + past 14 days) strictly for **Obtained Marks ONLY** (clamped `0 <= obtained <= maxMarks`); completion tick, question count, word limit, maxMarks & topic remain strictly 24h Today-only, and setting count to `0` clears completion.
- **One-Time Self Control + Confirmation Modal**:
  - Clicking `Yes (+1%)` or `No (0%)` opens a confirmation dialog before permanently locking the choice for the day (`🔒 LOCKED (ONE-TIME)`), protected against `Check All`, `Exercise Master`, and `Reset Day`.
- **Activity Completion Timestamps & New `Daily Report Analytics` Page**:
  - Full interactive page (`Particular Date`, `Weekly Report`, `Monthly Report`) with SVG donut/pie charts, clickable bar charts, chronological Activity Execution Flowchart (time gaps + exact timestamps), and hourly productivity distribution.
- **Full-Website Audit & Legacy Sync (All 19 Loopholes Addressed)**:
  - **Server-Synced Clock**: Firebase `/.info/serverTimeOffset` via `getServerNowMs()` / `getRealTodayStr()`.
  - **Firebase & Auth Hardening**: Granular `.update()` sync, `ownerUid` verification in dismiss/forgot-key, Security Key + audit log on JSON backup restore (disabled in Strict Mode).
  - **Financial Register Study**: Updated to **Part A: StudyIQ P2I Class (₹4,000)** & **Part B: Mathematical Aptitude and General Science (₹4,000)** using live `getUnitEarnedPercentage()` + `itemTimestamps`.
  - **Monthly Grid, APK Notifications, CSV Export, Exercise Analytics & SW**: Synced all stale `33%`, `18.5%`, `unit_2_science`, `unit_9_parcham`, and dead `ex_wakeup` references; bumped `sw.js` to `v7.8` with navigate-only HTML fallback.
  - **Anti-Farming & Discipline Hardening**: Wall-clock Study Timer (`>= 10 min` to earn points), Victory Ledger daily cap (max 2/day, deduplicated), Sick Shield limited to today/yesterday with append-only monthly quota, Strict Mode OFF requires Security Key/reason, Customizer delete locked, Financial transfer destination validation + fund min-balance warning + cash sync reason, and accurate streak calculation (no 1% inflation or 365-day cap).
- Verified live at `http://127.0.0.1:8095/?v=78` with **0 JS console errors** and pushed to GitHub.

## Changed Files
- `js/core/utils.js`, `js/core/scoring.js`, `js/core/storage-firebase.js`, `js/core/auth-security.js`, `js/core/apk-tech.js`, `js/core/templates-fallback.js`
- `js/config/question-banks.js`
- `js/views/daily-report.js`, `js/views/daily-report-analytics.js`, `js/views/answer-writing-board.js`, `js/views/financial-register.js`, `js/views/financial-discipline.js`, `js/views/monthly-grid.js`, `js/views/analytics-modals.js`, `js/views/customizer-reportcard.js`, `js/views/tools-hub.js`
- `js/governance/engine.js`, `js/app.js`, `views/admin-unit.html`, `css/05-daily-report.css`, `index.html`, `sw.js`

## Next Step
- Optionally configure matching Firebase Realtime Database Security Rules in the Firebase Console (`auth != null && auth.uid == root.child('sovereign_auth/ownerUid').val()`) for server-side database protection.
