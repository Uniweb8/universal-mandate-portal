/* ==========================================================================
   js/config/schema.js — Universal 10-Module Schema (100.00%) & Penalty Slabs
   ========================================================================== */

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const MEDITATION_TIERS = [
    { min: '0',  weight: 0,   label: '0 Min (0%)' },
    { min: '5',  weight: 0.3, label: '5 Min (0.3%)' },
    { min: '10', weight: 0.7, label: '10 Min (0.7%)' },
    { min: '15', weight: 1.3, label: '15 Min (1.3%)' },
    { min: '20', weight: 1.6, label: '20 Min (1.6%)' },
    { min: '25', weight: 1.8, label: '25 Min (1.8%)' },
    { min: '30', weight: 1.9, label: '30 Min (1.9%)' },
    { min: '40', weight: 2.0, label: '40 Min (2.0%)' }
];

const BOXING_TIERS = [
    { min: '0',  weight: 0,   silverStar: 0, label: '0 Min (0%)' },
    { min: '5',  weight: 0.5, silverStar: 0, label: '5 Min (0.5%)' },
    { min: '10', weight: 1.0, silverStar: 0, label: '10 Min (1.0%)' },
    { min: '15', weight: 1.5, silverStar: 0, label: '15 Min (1.5%)' },
    { min: '20', weight: 2.0, silverStar: 0, label: '20 Min (2.0%)' },
    { min: '25', weight: 2.5, silverStar: 0, label: '25 Min (2.5%)' },
    { min: '30', weight: 3.0, silverStar: 0, label: '30 Min (3.0%)' },
    { min: '40', weight: 3.0, silverStar: 1, label: '40 Min (3.0% + 1 Silver Star)' }
];

const RUNNING_CAP_TIERS = [
    { id: '3KM',      km: 3, weight: 5,  label: '3 KM Cap → 5%' },
    { id: '4KM',      km: 4, weight: 7,  label: '4 KM Cap → 7%' },
    { id: '5KM_PLUS', km: 5, weight: 10, label: '5 KM / 5 KM+ Cap → 10%' }
];

const MOBILE_PENALTY_TIERS = [
    { id: 'PEN_0',   minMinutes: 0,   maxMinutes: 59,   penalty: 0,    label: 'Under 1 Hr → 0%' },
    { id: 'PEN_0_5', minMinutes: 60,  maxMinutes: 89,   penalty: 0.5,  label: '1:00–1:30 Hr → -0.5%' },
    { id: 'PEN_1',   minMinutes: 90,  maxMinutes: 119,  penalty: 1.0,  label: '1:30–2:00 Hr → -1.0%' },
    { id: 'PEN_2',   minMinutes: 120, maxMinutes: 149,  penalty: 2.0,  label: '2:00–2:30 Hr → -2.0%' },
    { id: 'PEN_3',   minMinutes: 150, maxMinutes: 179,  penalty: 3.0,  label: '2:30–3:00 Hr → -3.0%' },
    { id: 'PEN_5',   minMinutes: 180, maxMinutes: 209,  penalty: 5.0,  label: '3:00–3:30 Hr → -5.0%' },
    { id: 'PEN_7',   minMinutes: 210, maxMinutes: 239,  penalty: 7.0,  label: '3:30–4:00 Hr → -7.0%' },
    { id: 'PEN_10',  minMinutes: 240, maxMinutes: 299,  penalty: 10.0, label: '4:00–5:00 Hr → -10.0%' },
    { id: 'PEN_15',  minMinutes: 300, maxMinutes: 359,  penalty: 15.0, label: '5:00–6:00 Hr → -15.0%' },
    { id: 'PEN_20',  minMinutes: 360, maxMinutes: 419,  penalty: 20.0, label: '6:00–7:00 Hr → -20.0%' },
    { id: 'PEN_30',  minMinutes: 420, maxMinutes: 479,  penalty: 30.0, label: '7:00–8:00 Hr → -30.0%' },
    { id: 'PEN_45',  minMinutes: 480, maxMinutes: 539,  penalty: 45.0, label: '8:00–9:00 Hr → -45.0%' },
    { id: 'PEN_60',  minMinutes: 540, maxMinutes: 599,  penalty: 60.0, label: '9:00–10:00 Hr → -60.0%' },
    { id: 'PEN_80',  minMinutes: 600, maxMinutes: 9999, penalty: 80.0, label: '10:00+ Hrs → -80.0% Max' }
];

const MANDATE_SCHEMA = [
    {
        id: 'unit_1_exercise',
        number: 1,
        codeLabel: 'EX',
        title: 'Exercise & Conditioning',
        weight: 18.5,
        type: 'exercise_complex',
        subtitle: 'Wakeup (0.5%) • Warmup (1%) • Running Cap (10%) • Stretching (1%) • Full Set (1%) • Meditation (2%) • Boxing (3%)',
        subItems: [
            { id: 'ex_wakeup',     name: 'Early Wakeup (05:00 AM Dawn Standard)', weight: 0.5 },
            { id: 'ex_warmup',     name: 'Pre-Workout & Warmup', weight: 1.0 },
            { id: 'ex_running',    name: 'Running Cap & Split-Time Telemetry', weight: 10.0, isRunningSpecial: true },
            { id: 'ex_after',      name: 'Post-Workout Stretching', weight: 1.0 },
            { id: 'ex_set',        name: 'Full Body Exercise Set', weight: 1.0, isFullSetSpecial: true },
            { id: 'ex_meditation', name: 'Meditation Session (0m–40m)', weight: 2.0, isMeditationSpecial: true },
            { id: 'ex_boxing',     name: 'Boxing Conditioning (0m–40m + Silver Star)', weight: 3.0, isBoxingSpecial: true }
        ]
    },
    {
        id: 'unit_2_science',
        number: 2,
        codeLabel: '01',
        title: 'Science',
        weight: 10.0,
        type: 'subitems_with_topics',
        subtitle: 'Class Lecture (8%) • Class Notes (1%) • Book Section (1%)',
        subItems: [
            { id: 'sci_lecture', name: 'Science Class Lecture', weight: 8.0, hasTopic: true },
            { id: 'sci_notes',   name: 'Science Class Notes',   weight: 1.0, hasTopic: false },
            { id: 'sci_book',    name: 'Science Book Section',  weight: 1.0, hasTopic: false }
        ]
    },
    {
        id: 'unit_3_math',
        number: 3,
        codeLabel: '02',
        title: 'Mathematics',
        weight: 14.0,
        type: 'math_special',
        subtitle: 'Dual Mode: Lecture Mode (13%) OR Practice Mode (13%) + Formula Book (1%)',
        lectureItems: [
            { id: 'math_lec_1',     name: '1st Lecture',   weight: 5.0, hasTopic: true },
            { id: 'math_lec_2',     name: '2nd Lecture',   weight: 5.0, hasTopic: true },
            { id: 'math_lec_notes', name: 'Lecture Notes', weight: 3.0, hasTopic: false }
        ],
        practiceItems: [
            { id: 'math_prac_1',    name: '1st Practice Sheet', weight: 5.0, hasTopic: false },
            { id: 'math_prac_2',    name: '2nd Practice Sheet', weight: 5.0, hasTopic: false },
            { id: 'math_prac_fair', name: 'Fair Notes',         weight: 3.0, hasTopic: false }
        ],
        formulaItem: { id: 'math_formula', name: 'Mathematics Formula Book Section', weight: 1.0, hasTopic: false }
    },
    {
        id: 'unit_4_reasoning',
        number: 4,
        codeLabel: '03',
        title: 'Reasoning',
        weight: 8.0,
        type: 'subitems_with_topics',
        subtitle: 'Class Lecture (6%) • Class Notes (1%) • Book Section (1%)',
        subItems: [
            { id: 'reas_lecture', name: 'Reasoning Class Lecture', weight: 6.0, hasTopic: true },
            { id: 'reas_notes',   name: 'Reasoning Class Notes',   weight: 1.0, hasTopic: false },
            { id: 'reas_book',    name: 'Reasoning Book Section',  weight: 1.0, hasTopic: false }
        ]
    },
    {
        id: 'unit_5_ncert',
        number: 5,
        codeLabel: '04',
        title: 'NCERT Foundation',
        weight: 7.0,
        type: 'subitems_with_topics',
        subtitle: 'Class Lecture (5%) • 2-Chapter Reading (1%) • Notes Read (1%)',
        subItems: [
            { id: 'ncert_lecture',    name: 'NCERT Class Lecture',            weight: 5.0, hasTopic: true },
            { id: 'ncert_ch_read',    name: 'NCERT Textbook 2-Chapter Read',  weight: 1.0, hasTopic: false },
            { id: 'ncert_notes_read', name: 'NCERT Notes Review',             weight: 1.0, hasTopic: false }
        ]
    },
    {
        id: 'unit_6_english',
        number: 6,
        codeLabel: '05',
        title: 'English',
        weight: 7.5,
        type: 'subitems_with_topics',
        subtitle: 'Lecture (5%) • Class Notes (1%) • Practice & Test (1%) • Book (0.5%)',
        subItems: [
            { id: 'eng_lecture',  name: 'English Lecture',         weight: 5.0, hasTopic: true },
            { id: 'eng_notes',    name: 'English Class Notes',     weight: 1.0, hasTopic: false },
            { id: 'eng_practice', name: 'English Practice & Test', weight: 1.0, hasTopic: false },
            { id: 'eng_book',     name: 'English Book Section',    weight: 0.5, hasTopic: false }
        ]
    },
    {
        id: 'unit_7_cap',
        number: 7,
        codeLabel: '06',
        title: 'CAP (Current Affairs)',
        weight: 5.0,
        type: 'subitems_with_topics',
        subtitle: '1st & 2nd Lectures (4%) • CAP Notes (0.5%) • Magazine (0.5%)',
        subItems: [
            { id: 'cap_lec_1', name: '1st Lecture (CAP)',            weight: 2.0, hasTopic: true },
            { id: 'cap_lec_2', name: '2nd Lecture (CAP)',            weight: 2.0, hasTopic: true },
            { id: 'cap_notes', name: 'CAP Notes',                    weight: 0.5, hasTopic: false },
            { id: 'cap_mag',   name: 'Current Affairs Today Magazine', weight: 0.5, hasTopic: false }
        ]
    },
    {
        id: 'unit_8_p2i',
        number: 8,
        codeLabel: '07',
        title: 'P2I (Prelims to Interview)',
        weight: 13.75,
        type: 'subitems_with_topics',
        subtitle: 'Lectures 1–6 (2% each = 12%) • Class Notes (1%) • Lucent GK (0.75%)',
        subItems: [
            { id: 'p2i_lec_1',  name: '1st Lecture (P2I)',  weight: 2.0,  hasTopic: true },
            { id: 'p2i_lec_2',  name: '2nd Lecture (P2I)',  weight: 2.0,  hasTopic: true },
            { id: 'p2i_lec_3',  name: '3rd Lecture (P2I)',  weight: 2.0,  hasTopic: true },
            { id: 'p2i_lec_4',  name: '4th Lecture (P2I)',  weight: 2.0,  hasTopic: true },
            { id: 'p2i_lec_5',  name: '5th Lecture (P2I)',  weight: 2.0,  hasTopic: true },
            { id: 'p2i_lec_6',  name: '6th Lecture (P2I)',  weight: 2.0,  hasTopic: true },
            { id: 'p2i_notes',  name: 'Class Notes (P2I)',  weight: 1.0,  hasTopic: false },
            { id: 'p2i_lucent', name: "Lucent's GK",        weight: 0.75, hasTopic: false }
        ]
    },
    {
        id: 'unit_9_parcham',
        number: 9,
        codeLabel: '08',
        title: 'Parcham Classes',
        weight: 12.25,
        type: 'parcham_special',
        subtitle: 'Subject Completion Tier (Up to 10%) • Notes (1%) • Static GK (1%) • Hindi (0.25%)',
        completionTiers: [
            { id: 'par_25',  name: '25% Subject Tier Completed',  weight: 2.0 },
            { id: 'par_50',  name: '50% Subject Tier Completed',  weight: 5.0 },
            { id: 'par_75',  name: '75% Subject Tier Completed',  weight: 7.0 },
            { id: 'par_100', name: '100% Subject Tier Completed', weight: 10.0 }
        ],
        extraItems: [
            { id: 'par_notes',  name: 'Subject Notes',  weight: 1.0,  hasTopic: false },
            { id: 'par_static', name: 'Static GK Book', weight: 1.0,  hasTopic: false },
            { id: 'par_hindi',  name: 'Hindi Book',     weight: 0.25, hasTopic: false }
        ]
    },
    {
        id: 'unit_10_deeplearning',
        number: 10,
        codeLabel: '09',
        title: 'Deep Learning Section',
        weight: 4.0,
        type: 'subitems_with_topics',
        subtitle: 'State/Regional • Science Reporter • Yojana • Polity/Econ/Geog P2I & PYQs',
        subItems: [
            { id: 'dl_bihar',   name: 'Regional / State GK Section', weight: 0.25, hasTopic: false },
            { id: 'dl_scirep',  name: 'Science Reporter',            weight: 0.25, hasTopic: false },
            { id: 'dl_yojana',  name: 'Yojana & Kurukshetra',        weight: 0.25, hasTopic: false },
            { id: 'dl_polity',  name: 'Polity P2I',                  weight: 0.75, hasTopic: false },
            { id: 'dl_econ',    name: 'Economics P2I',               weight: 0.75, hasTopic: false },
            { id: 'dl_geog',    name: 'Geography P2I',               weight: 0.75, hasTopic: false },
            { id: 'dl_pyq_pol', name: 'PYQ Polity',                  weight: 0.50, hasTopic: false },
            { id: 'dl_pyq_geo', name: 'PYQ Geography',               weight: 0.50, hasTopic: false }
        ]
    }
];
