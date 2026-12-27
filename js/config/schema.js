/* ==========================================================================
   js/config/schema.js — Locked 1 Supplementary (15%) + 5 Study Modules (85%)
   Total = 100.00% | Minimum Passing Score = 40%
   Mandatory: Exercise & Health (Min 10% incl. Boxing 5% & Self Control 1%),
              CSE Foundation Class (25%)
   ========================================================================== */

const MINIMUM_PASSING_SCORE = 40;
const SELF_CONTROL_WEIGHT = 1.0;
const MANDATORY_EXERCISE_MIN_WEIGHT = 10.0;
const MANDATORY_BOXING_MIN = 20;
const STUDY_MODULES_LOCKED = true;
const MOBILE_PENALTY_EFFECTIVE_DATE = '2026-12-18';
const MOBILE_PENALTY_THRESHOLD_MIN = 60;
const MOBILE_PENALTY_AMOUNT = 5.0;
const SCHEMA_V8_EFFECTIVE_DATE = '2026-12-25';
const PROJECT_GOLDEN_STAR_EFFECTIVE_DATE = '2026-12-27';

/* ==========================================================================
   SUPPLEMENTARY MODULE 2: PROJECT GOLDEN STAR (0% Weightage • ~30 Min/Day)
   Effective From: 27 December 2026
   - Morning Sprint (~15 min): Progress Report Check & Start Day Loops
   - Evening Sprint (~15 min): Full Review, Discussion & Improvement
   - Reward: 1 Sovereign White Star Logo upon completing full 30 min (both slots)
   ========================================================================== */
const PROJECT_GOLDEN_STAR_CONFIG = {
    id: 'supp_project_golden_star',
    codeLabel: 'PGS',
    group: 'supplementary_bonus',
    title: 'Project Golden Star',
    weight: 0.0,
    timeTarget: '~30 min',
    subtitle: 'Morning 15m (Progress Report Check & Start Day Loops) + Evening 15m (Full Review, Discussion & Improvement) • 0% Weightage • White Star Reward',
    morning: {
        id: 'pgs_morning',
        title: 'Morning Sprint — Startup & Loops Launch',
        shortLabel: 'Morning (~15 min)',
        time: '~15 min',
        minutes: 15,
        description: 'Review Progress Report, audit priorities, and launch the day\'s active execution loops.'
    },
    evening: {
        id: 'pgs_evening',
        title: 'Evening Sprint — Review, Discussion & Improvement',
        shortLabel: 'Evening (~15 min)',
        time: '~15 min',
        minutes: 15,
        description: 'Verify every completed loop, conduct self-discussion/audit, and lock improvements for tomorrow.'
    }
};

const UPSC_ANSWER_PAPERS = [
    { value: 'Essay Paper', label: '1. Essay Paper (Paper I)' },
    { value: 'GS Paper I', label: '2. GS Paper I (History, Culture & Geography)' },
    { value: 'GS Paper II', label: '3. GS Paper II (Polity, Governance & IR)' },
    { value: 'GS Paper III', label: '4. GS Paper III (Economy, Sci-Tech & Environment)' },
    { value: 'GS Paper IV', label: '5. GS Paper IV (Ethics, Integrity & Aptitude)' },
    { value: 'Optional Paper I', label: '6. Optional Subject — Paper I' },
    { value: 'Optional Paper II', label: '7. Optional Subject — Paper II' },
    { value: 'Compulsory Indian Language', label: '8. Compulsory Indian Language (Qualifying)' },
    { value: 'Compulsory English', label: '9. Compulsory English (Qualifying)' },
    { value: 'Custom Paper', label: '10. Custom Paper (Add Custom Topic)' }
];

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const MEDITATION_TIERS = [
    { min: '0',  weight: 0,   label: '0 Min (0%)' },
    { min: '5',  weight: 1.0, label: '5 Min (1.0%)' },
    { min: '10', weight: 2.0, label: '10 Min (2.0%)' },
    { min: '15', weight: 3.0, label: '15 Min (3.0%)' },
    { min: '20', weight: 4.0, label: '20 Min (4.0% Full ✓)' },
    { min: '30', weight: 4.0, label: '30 Min (4.0% Full ✓)' }
];

const BOXING_TIERS = [
    { min: '0',  weight: 0,    silverStar: 0, label: '0 Min (0%)' },
    { min: '5',  weight: 1.25, silverStar: 0, label: '5 Min (1.25%)' },
    { min: '10', weight: 2.5,  silverStar: 0, label: '10 Min (2.5%)' },
    { min: '15', weight: 3.75, silverStar: 0, label: '15 Min (3.75%)' },
    { min: '20', weight: 5.0,  silverStar: 0, label: '20 Min (5.0% Full ✓)' },
    { min: '30', weight: 5.0,  silverStar: 0, label: '30 Min (5.0% Full)' },
    { min: '40', weight: 5.0,  silverStar: 1, label: '40 Min (5.0% + Silver Star 🥈)' }
];

const HEAVY_WORKOUT_TIERS = [
    { min: '0',  weight: 0,   fireStar: 0, label: '0 Min (0%)' },
    { min: '20', weight: 2.0, fireStar: 0, label: '20 Min (2%)' },
    { min: '30', weight: 3.0, fireStar: 0, label: '30 Min (3%)' },
    { min: '40', weight: 4.0, fireStar: 0, label: '40 Min (4% Max ✓)' },
    { min: '50', weight: 4.0, fireStar: 1, label: '50+ Min (4% + Fire Star 🔥)' }
];

const MANDATE_SCHEMA = [
    /* ======================================================================
       SUPPLEMENTARY MODULE 1: EXERCISE & HEALTH (15% — Min 10% Mandatory)
       ====================================================================== */
    {
        id: 'unit_1_exercise',
        number: 0,
        codeLabel: 'EX',
        group: 'supplementary',
        title: 'Exercise & Health',
        weight: 15.0,
        type: 'exercise_complex',
        mandatory: true,
        mandatoryMinWeight: 10.0,
        mandatorySlot: 'Min 10% Mandatory (Incl. Boxing 5% & Self Control 1% Mandatory)',
        timeTarget: '~1 hr 10 min',
        subtitle: 'Running 3 KM (5%) • Boxing 20m Mandatory (5%) • Meditation 20m (4%) • Self Control Mandatory (1%) — ~1 hr 10 min',
        subItems: [
            { id: 'ex_running',      name: 'Running 3 KM (~25 min)',        weight: 5.0, isRunningSpecial: true },
            { id: 'ex_boxing',       name: 'Boxing (20 min • Mandatory)',   weight: 5.0, isBoxingSpecial: true, mandatory: true, mandatoryMin: 20 },
            { id: 'ex_meditation',   name: 'Meditation (20 min)',           weight: 4.0, isMeditationSpecial: true },
            { id: 'ex_self_control', name: 'Self Control (Mandatory)',      weight: 1.0, isSelfControlSpecial: true, mandatory: true }
        ]
    },

    /* ======================================================================
       STUDY MODULE 1: ENGLISH & EDITORIAL ANALYSIS (15% — 4 Sections)
       ====================================================================== */
    {
        id: 'unit_6_english',
        number: 1,
        codeLabel: '01',
        group: 'study',
        title: 'English & Editorial Analysis',
        weight: 15.0,
        type: 'subitems_checklist',
        timeTarget: '~2 hrs 10 min',
        subtitle: 'English Lecture (6%) • Article / Editorial Reading (3%) • Without Seeing Summary Writing (4%) • English Speaking Module (2%)',
        topicPlaceholder: 'Enter English Lecture, Editorial Topic, Hard Words & Speaking Practice...',
        subItems: [
            { id: 'eng_lecture',   name: 'English Lecture',                    time: '~1 hr',      weight: 6.0 },
            { id: 'eng_newspaper', name: 'Article / Editorial Reading',        time: '~45 min',    weight: 3.0 },
            { id: 'eng_summary',   name: 'Without Seeing Summary Writing',     time: '~15–30 min', weight: 4.0 },
            { id: 'eng_speaking',  name: 'English Speaking Module',            time: '~15–20 min', weight: 2.0 }
        ]
    },

    /* ======================================================================
       STUDY MODULE 2: CSE FOUNDATION CLASS (25% — MANDATORY • 4 Sections)
       ====================================================================== */
    {
        id: 'unit_8_p2i',
        number: 2,
        codeLabel: '02',
        group: 'study',
        title: 'CSE Foundation Class',
        weight: 25.0,
        type: 'subitems_checklist',
        mandatory: true,
        mandatoryNum: 2,
        mandatorySlot: 'Mandatory • Floor Rule (~4 hrs 10 min)',
        timeTarget: '~4 hrs 10 min',
        subtitle: 'Class Lecture (10%) • Class English Notes (5%) • Revision Immediate Post-Class (5%) • Current Affairs Programme CAP (5%)',
        topicPlaceholder: 'Enter CSE Foundation Subject, Lecture & CAP Topic...',
        subItems: [
            { id: 'p2i_lecture',  name: 'Class Lecture',                    time: '~2.5–3 hrs', weight: 10.0 },
            { id: 'p2i_notes',    name: 'Class English Notes',              time: '~15 min',    weight: 5.0 },
            { id: 'p2i_revision', name: 'Revision (Immediate Post-Class)',  time: '~15 min',    weight: 5.0 },
            { id: 'p2i_cap',      name: 'Current Affairs Programme (CAP)',  time: '~1 hr',      weight: 5.0 }
        ]
    },

    /* ======================================================================
       STUDY MODULE 3: DEEP SELF-STUDY (15% — 2 Sections)
       ====================================================================== */
    {
        id: 'unit_deep_study',
        number: 3,
        codeLabel: '03',
        group: 'study',
        title: 'Deep Self-Study',
        weight: 15.0,
        type: 'subitems_checklist',
        timeTarget: '~2 hrs',
        subtitle: '1 NCERT + Standard Book of Current Subject (10% • ~1 hr 30 min) • PT & Mains PYQs Same Topic (5% • ~30 min)',
        topicPlaceholder: 'Enter NCERT + Standard Book Chapter & PYQ Topic...',
        subItems: [
            { id: 'ds_ncert_book', name: '1 NCERT + Standard Book (Current Subject Only)', time: '~1 hr 30 min', weight: 10.0 },
            { id: 'ds_pyq',        name: 'PT & Mains PYQs (Same Topic)',                   time: '~30 min',      weight: 5.0 }
        ]
    },

    /* ======================================================================
       STUDY MODULE 4: ANSWER WRITING + INTERVIEW PRACTICE (15% — 3 Sections)
       ====================================================================== */
    {
        id: 'unit_11_answer',
        number: 4,
        codeLabel: '04',
        group: 'study',
        title: 'Answer Writing + Interview Practice',
        weight: 15.0,
        type: 'answer_writing',
        timeTarget: '~1 hr 30 min',
        subtitle: 'Answer Writing (8% • ~40m) • Interview Practice (4% • ~30m) • Personality Development (3% • ~20m)',
        topicPlaceholder: 'Enter Answer Writing Topic, Interview Theme & Personality Diary Note...',
        subItems: [
            { id: 'aw_writing',     name: 'Answer Writing',          time: '~40 min', weight: 8.0 },
            { id: 'aw_interview',   name: 'Interview Practice',      time: '~30 min', weight: 4.0 },
            { id: 'aw_personality', name: 'Personality Development', time: '~20 min', weight: 3.0 }
        ]
    },

    /* ======================================================================
       STUDY MODULE 5: MATHEMATICAL APTITUDE & SCIENCE (15% — ~2 hrs)
       - Mathematical Aptitude (8% • ~1 hr — Sun/Mon/Wed/Fri Mathematics 7% + Reasoning HW 1%,
                                             Tue/Thu/Sat Reasoning 7% + Mathematics HW 1%)
       - Science (7% • ~1 hr — Lecture / Revision)
       ====================================================================== */
    {
        id: 'unit_math_science',
        number: 5,
        codeLabel: '05',
        group: 'study',
        title: 'Mathematical Aptitude & Science',
        weight: 15.0,
        type: 'math_science_combo',
        timeTarget: '~2 hrs',
        subtitle: 'Mathematical Aptitude (8% • ~1 hr: Sun/Mon/Wed/Fri Math 7% + Reas HW 1% • Tue/Thu/Sat Reas 7% + Math HW 1%) • Science (7% • ~1 hr)',
        topicPlaceholder: 'Enter Mathematics / Reasoning & Science Topic...',
        mathAptitude: {
            weight: 8.0,
            time: '~1 hr',
            items: [
                {
                    id: 'ma_math',
                    name: 'Mathematics',
                    scheduleDays: [0, 1, 3, 5],
                    scheduleLabel: 'Sunday, Monday, Wednesday, Friday (4 Days)',
                    weight: 7.0,
                    homeworkItem: {
                        id: 'ma_reasoning_hw',
                        name: 'Reasoning Homework',
                        weight: 1.0
                    }
                },
                {
                    id: 'ma_reasoning',
                    name: 'Reasoning',
                    scheduleDays: [2, 4, 6],
                    scheduleLabel: 'Tuesday, Thursday, Saturday (3 Days)',
                    weight: 7.0,
                    homeworkItem: {
                        id: 'ma_math_hw',
                        name: 'Mathematics Homework',
                        weight: 1.0
                    }
                }
            ]
        },
        scienceItem: {
            id: 'sci_general',
            name: 'Science (Lecture / Revision)',
            time: '~1 hr',
            weight: 7.0
        }
    }
];

/* ==========================================================================
   LEGACY PRE-25 DEC 2026 SCHEMA (v7.9.6) — Preserves Exact Historical Daily
   Report Percentages & Weightages for All Dates Strictly Before 2026-12-25:
   - 01 English & Newspaper: 7% + 3% + 5% = 15%
   - 02 StudyIQ P2I Class: 10% + 5% + 5% + 5% = 25% (Mandatory)
   - 03 Answer Writing + Interview: 10% + 5% = 15%
   - 04 Deep Self-Study: 10% + 5% = 15%
   - 05 Mathematical Aptitude and General Science: 8% + 7% = 15%
   ========================================================================== */
const MANDATE_SCHEMA_LEGACY_PRE_2026_12_25 = [
    {
        id: 'unit_1_exercise',
        number: 0,
        codeLabel: 'EX',
        group: 'supplementary',
        title: 'Exercise & Health',
        weight: 15.0,
        type: 'exercise_complex',
        mandatory: true,
        mandatoryMinWeight: 10.0,
        mandatorySlot: 'Min 10% Mandatory (Incl. Boxing 5% & Self Control 1% Mandatory)',
        subtitle: 'Running 3 KM (5% • ~25m) • Boxing 20m Mandatory (5%) • Meditation 20m (4%) • Self Control Mandatory (1%) — ~1 hr 5 min',
        subItems: [
            { id: 'ex_running',      name: 'Running 3 KM (~25 min)',        weight: 5.0, isRunningSpecial: true },
            { id: 'ex_boxing',       name: 'Boxing (20 min • Mandatory)',   weight: 5.0, isBoxingSpecial: true, mandatory: true, mandatoryMin: 20 },
            { id: 'ex_meditation',   name: 'Meditation (20 min)',           weight: 4.0, isMeditationSpecial: true },
            { id: 'ex_self_control', name: 'Self Control (Mandatory)',      weight: 1.0, isSelfControlSpecial: true, mandatory: true }
        ]
    },
    {
        id: 'unit_6_english',
        number: 1,
        codeLabel: '01',
        group: 'study',
        title: 'English & Newspaper',
        weight: 15.0,
        type: 'subitems_checklist',
        timeTarget: '~1 hr 45 min',
        subtitle: 'English Lecture (7%) • The Indian Express Reading + 3–5 Hard Words (3%) • Without Seeing Summary Writing (5%)',
        topicPlaceholder: 'Enter English Lecture, Editorial Topic & Hard Words...',
        subItems: [
            { id: 'eng_lecture',   name: 'English Lecture + Notes + Practice Sheet',      time: '~60 min',    weight: 7.0 },
            { id: 'eng_newspaper', name: 'The Indian Express Reading + 3–5 Hard Words',   time: '~30 min',    weight: 3.0 },
            { id: 'eng_summary',   name: 'Without Seeing Summary Writing',                time: '~15–20 min', weight: 5.0 }
        ]
    },
    {
        id: 'unit_8_p2i',
        number: 2,
        codeLabel: '02',
        group: 'study',
        title: 'StudyIQ P2I Class',
        weight: 25.0,
        type: 'subitems_checklist',
        mandatory: true,
        mandatoryNum: 2,
        mandatorySlot: 'Mandatory • Floor Rule (~3 hrs 30 min)',
        timeTarget: '~3 hrs 30 min',
        subtitle: 'Class Lecture (10%) • English Notes (5%) • Revision (5%) • Current Affairs Programme (5%)',
        topicPlaceholder: 'Enter StudyIQ P2I Subject, Lecture & CAP Topic...',
        subItems: [
            { id: 'p2i_lecture',  name: 'Class Lecture',                    time: '2.5–3 hrs',  weight: 10.0 },
            { id: 'p2i_notes',    name: 'English Notes',                    time: 'In-Class',   weight: 5.0 },
            { id: 'p2i_revision', name: 'Revision (Immediate Post-Class)',  time: '15–20 min',  weight: 5.0 },
            { id: 'p2i_cap',      name: 'Current Affairs Programme (CAP)',  time: '15–25 min',  weight: 5.0 }
        ]
    },
    {
        id: 'unit_11_answer',
        number: 3,
        codeLabel: '03',
        group: 'study',
        title: 'Answer Writing + Interview',
        weight: 15.0,
        type: 'answer_writing',
        timeTarget: '~1 hr',
        subtitle: 'Answer Writing in Own English Words (10% • 30–35m) • Interview Spoken / Opinion Diary (5% • 30m)',
        topicPlaceholder: 'Enter Answer Writing Question Topic & Opinion Diary Theme...',
        subItems: [
            { id: 'aw_writing',   name: 'Answer Writing (1–2 Answers in Own English Words)',                       time: '30–35 min', weight: 10.0 },
            { id: 'aw_interview', name: 'Interview Spoken / Opinion Diary (Gemini Live 15m + Balanced Diary 15m)', time: '30 min',    weight: 5.0 }
        ]
    },
    {
        id: 'unit_deep_study',
        number: 4,
        codeLabel: '04',
        group: 'study',
        title: 'Deep Self-Study',
        weight: 15.0,
        type: 'subitems_checklist',
        timeTarget: '~2 hrs',
        subtitle: '1 NCERT / 1 Standard Book of Current Subject (10% • 1.5 hrs) • PT & Mains PYQs (5% • 30 min)',
        topicPlaceholder: 'Enter NCERT / Standard Book Chapter & PYQ Topic...',
        subItems: [
            { id: 'ds_ncert_book', name: '1 NCERT / 1 Standard Book (Current Subject Only)', time: '1 hr 30 min', weight: 10.0 },
            { id: 'ds_pyq',        name: 'PT & Mains PYQs (Same Topic)',                     time: '30 min',      weight: 5.0 }
        ]
    },
    {
        id: 'unit_math_science',
        number: 5,
        codeLabel: '05',
        group: 'study',
        title: 'Mathematical Aptitude and General Science',
        weight: 15.0,
        type: 'math_science_combo',
        timeTarget: '~1 hr 30 min – 2 hrs',
        subtitle: 'Mathematical Aptitude (8%: Sun/Mon/Wed/Fri Mathematics 7% + Reasoning HW 1% • Tue/Thu/Sat Reasoning 7% + Math HW 1%) • General Science (7%)',
        topicPlaceholder: 'Enter Mathematics / Reasoning & General Science Topic...',
        mathAptitude: {
            weight: 8.0,
            time: '~45–60 min',
            items: [
                {
                    id: 'ma_math',
                    name: 'Mathematics',
                    scheduleDays: [0, 1, 3, 5],
                    scheduleLabel: 'Sunday, Monday, Wednesday, Friday (4 Days)',
                    weight: 7.0,
                    homeworkItem: { id: 'ma_reasoning_hw', name: 'Reasoning Homework', weight: 1.0 }
                },
                {
                    id: 'ma_reasoning',
                    name: 'Reasoning',
                    scheduleDays: [2, 4, 6],
                    scheduleLabel: 'Tuesday, Thursday, Saturday (3 Days)',
                    weight: 7.0,
                    homeworkItem: { id: 'ma_math_hw', name: 'Mathematics Homework', weight: 1.0 }
                }
            ]
        },
        scienceItem: {
            id: 'sci_general',
            name: 'General Science (Lecture / Revision)',
            time: '~45–60 min (25–30 min revision after course completion)',
            weight: 7.0
        }
    }
];

const UNIVERSAL_SCHEMA_PRESETS = {
    upsc_default: {
        name: 'Locked Universal Mandate Structure (1 Supplementary + 5 Study = 100%)',
        description: 'EX Exercise & Health (15%, Min 10% Mandatory incl. Boxing 5% & Self Control 1%) + 5 Locked Study Modules (85%) • Min Pass: 40%.',
        build: () => JSON.parse(JSON.stringify(MANDATE_SCHEMA))
    }
};

/* Date-versioned schema: dates strictly before 2026-12-25 keep exact pre-v8 weights & layout;
   2026-12-25 onwards apply the new v8 Daily Report structure & weights. */
function getActiveMandateSchema(dateStr) {
    if (dateStr && typeof dateStr === 'string' && dateStr < SCHEMA_V8_EFFECTIVE_DATE) {
        return MANDATE_SCHEMA_LEGACY_PRE_2026_12_25;
    }
    return MANDATE_SCHEMA;
}
