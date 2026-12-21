# Project Handoff — Universal Mandate Portal

- **Done:** Reverted `v7.9.4` (commit `30e0636`) to completely remove the Meditation before-12:00 PM cutoff lock and Self Control 6:00 PM – 12:00 AM time-window lock, restoring the exact `v7.9.3` behavior across scoring, Daily Report UI/handlers, live clock, Core Constitution, and service worker/script versions. Kept a one-line auto-cleanup check in `js/core/storage-firebase.js` so any already-saved `v7.9.4` Article 1 text in Firebase automatically reverts to the `v7.9.3` charter text.
- **Changed Files:**
  - `js/core/scoring.js`
  - `js/app.js`
  - `js/views/daily-report.js`
  - `js/core/storage-firebase.js`
  - `js/governance/core-constitution-data.js`
  - `index.html`
  - `sw.js`
  - `HANDOFF.md`
- **Next Step:** Continue normal daily tracking or implement any new requested updates from the restored `v7.9.3` baseline on `origin/main`.
