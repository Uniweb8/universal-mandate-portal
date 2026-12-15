# Project Handoff

## Done
- Replaced the legacy Daily Report structure with the new locked **2 Supplementary (17%) + 6 Study Modules (83%) = 100%** architecture (`?v=7.4`):
  - **Supplementary Modules (Top)**:
    - `EX. Exercise & Health` (`15%`, **Mandatory Min 10% incl. Boxing 5% Mandatory**): Running 3 KM (`5%`), Boxing 20 min (**`5%` Mandatory**), Meditation 20 min (`5%`).
    - `SC. Self Control` (`2%`, **100% Mandatory**): placed directly below Exercise & Health.
  - **Study Modules (1 to 6 — Locked, no extra study modules can be added)**:
    1. `English & Newspaper` (`15%`): English Lecture + Notes + Practice Sheet (`7%`), The Indian Express Reading + 3–5 Hard Words (`3%`), Without Seeing Summary Writing (`5%`).
    2. `StudyIQ P2I Class` (`25%`, **Mandatory — Floor Rule**): Class Lecture (`10%`), English Notes (`5%`), Revision (`5%`), Current Affairs Programme (`5%`).
    3. `Answer Writing + Interview` (`15%`): Answer Writing (`10%`, with Marks Board) + Interview Spoken / Opinion Diary (`5%`).
    4. `Deep Self-Study` (`15%`): 1 NCERT / 1 Standard Book (`10%`) + PT & Mains PYQs (`5%`).
    5. `Science` (`6%`): Science Lecture / Revision.
    6. `Mathematical Aptitude` (`7%`): Mon/Wed/Fri Mathematics (`7%`) & Tue/Thu/Sat Reasoning (`7%`) with automatic `TODAY` schedule indicator.
- Updated Minimum Passing Criteria from `33%` to **`40%`** (`39%` = Fail, `40%+` = Pass) across scoring, Daily Report, Weekly Report, and Monthly Grid.
- Locked adding new custom study modules in `customizer-reportcard.js` and `schema.js`.
- Verified live at `http://127.0.0.1:8095/` with zero console errors and clean layout.

## Changed Files
- `js/config/schema.js` (new 2 Supplementary + 6 Study Modules schema, `MINIMUM_PASSING_SCORE = 40`, `STUDY_MODULES_LOCKED = true`)
- `js/core/scoring.js` (updated Exercise 5%/5%/5% tiers, `subitems_checklist`, `day_schedule_dual`, `answer_writing` sub-items, 40% pass & Exercise Min 10% + SC + P2I mandatory compliance)
- `js/views/daily-report.js` (moved Self Control to top under Exercise, added `subitems_checklist` & `day_schedule_dual` & dual `answer_writing` UI, updated all `33%` labels to `40%`)
- `js/views/customizer-reportcard.js` (locked adding new custom study modules)
- `js/views/monthly-grid.js` & `js/views/weekly-report.js` (updated passing threshold labels/colors to `40%`)
- `index.html` (bumped `?v=7.4` cache versions)

## Next Step
- Review the live Daily Report at `http://127.0.0.1:8095/` and push to GitHub when ready.
