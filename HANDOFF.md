# Project Handoff — Universal Mandate Portal

- **Done:** Implemented v7.9.4 strict time-window rules inside Daily Report (`EX. Exercise & Health`) alongside the existing Today-only 24-hour rule:
  - **Meditation (4% • Before 12:00 PM Only):** Added `getMeditationWindowInfo` / `isMeditationWindowOpen` in `js/core/scoring.js` and `guardMeditationWindow` in `js/views/daily-report.js`. Meditation can only be ticked/edited before 12:00 PM Noon (`hour < 12`); after 12:00 PM, the drawer/input/chips lock automatically (`LOCKED (12:00 PM CUTOFF)`), `toggleGroupMaster` and `markAllUnits` skip modifying Meditation while preserving pre-noon Meditation entries (including across `deleteDayReport`).
  - **Self Control (1% Mandatory • 6:00 PM – 12:00 AM Only):** Added `getSelfControlWindowInfo` / `isSelfControlWindowOpen` in `js/core/scoring.js` and `guardSelfControlWindow` in `js/views/daily-report.js`. Before 6:00 PM (`hour < 18`), Self Control buttons are disabled (`🔒 OPENS AT 6:00 PM`), and both `requestSelfControlConfirmation` and `confirmAndLockSelfControl` block edits and show countdown toasts; between 6:00 PM and 12:00 AM, it unlocks for its existing one-time confirmation modal and permanent lock.
  - **Live Clock & Synced Constitution/Rules:** Updated `updateLiveClock()` in `js/app.js` to use server-synced time (`getServerNowDate`) and automatically refresh Daily Report UI when crossing `12:00 PM` or `6:00 PM`. Updated `law_supreme_charter_1` (+ auto-upgrade condition) in `js/core/storage-firebase.js`, Core Constitution Article 2 Clause 5 in `js/governance/core-constitution-data.js`, and service worker/script cache tags (`v7.9.4`). Verified via `node --check` and Node VM boundary/handler suite (`ALL_V794_ASSERTIONS_PASSED`).
- **Changed Files:**
  - `js/core/scoring.js`
  - `js/app.js`
  - `js/views/daily-report.js`
  - `js/core/storage-firebase.js`
  - `js/governance/core-constitution-data.js`
  - `index.html`
  - `sw.js`
  - `HANDOFF.md`
- **Next Step:** Continue normal daily tracking or add any next requested feature on top of `v7.9.4` (pushed to `origin/main`).
