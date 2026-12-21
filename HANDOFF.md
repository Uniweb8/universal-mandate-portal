# Project Handoff — Universal Mandate Portal

- **Done:** Added the Running **Compensation** button and **Heavy Workout / Gym Full Body Exercise** module inside Unit `EX` (`Exercise & Health`) in `v7.9.5`. When Running is not completed, Compensation awards `2%` (20 min), `3%` (30 min), and a maximum cap of `4%` (40 min), while `50+ min` awards `4%` + **1 Fire Star Badge 🔥** (+25 Mandate Points). The remaining `1%` (for the full `5%`) can only be earned via Running (`3+ KM`). Synced Fire Star badges and Heavy Workout telemetry across Daily Report header/HUD, Monthly Grid, Exercise Analytics modal, Daily Report Analytics, Monthly Executive Report Card, CSV export, and cache-busted assets (`v7.9.5`).
- **Changed Files:**
  - `js/config/schema.js`
  - `js/core/scoring.js`
  - `js/core/storage-firebase.js`
  - `js/views/daily-report.js`
  - `js/views/monthly-grid.js`
  - `js/views/analytics-modals.js`
  - `js/views/daily-report-analytics.js`
  - `js/views/customizer-reportcard.js`
  - `css/05-daily-report.css`
  - `css/06-analytics-monthly.css`
  - `index.html`
  - `sw.js`
  - `HANDOFF.md`
- **Next Step:** Unlock the Sovereign Security Key in the browser preview (`http://127.0.0.1:8099/`) if you want a live interactive walkthrough, or open the updated live site on GitHub Pages.
