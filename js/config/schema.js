/* ==========================================================================
   js/config/schema.js — Universal 11-Unit Schema (Exercise 18.5% + 10 Study
   Modules 81.5% = 100.00%) & Mandatory Passing Standard (33% + Science + Parcham)
   ========================================================================== */

const MINIMUM_PASSING_SCORE = 33;
const SELF_CONTROL_WEIGHT = 2.0;
const MANDATORY_BOXING_MIN = 20;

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
    { min: '5',  weight: 1.0, silverStar: 0, label: '5 Min (1.0%)' },
    { min: '10', weight: 2.0, silverStar: 0, label: '10 Min (2.0%)' },
    { min: '15', weight: 3.0, silverStar: 0, label: '15 Min (3.0%)' },
    { min: '20', weight: 4.0, silverStar: 0, label: '20 Min (4.0% • Mandatory ✓)' },
    { min: '25', weight: 4.5, silverStar: 0, label: '25 Min (4.5%)' },
    { min: '30', weight: 5.0, silverStar: 0, label: '30 Min (5.0% Full)' },
    { min: '40', weight: 5.0, silverStar: 1, label: '40 Min (5.0% + Silver Star)' }
];

const MANDATE_SCHEMA = [
    {
        id: 'unit_1_exercise',
        number: 0,
        codeLabel: 'EX',
        title: 'Exercise & Health',
        weight: 19.5,
        type: 'exercise_complex',
        subtitle: 'Early Wakeup (0.5%) • Pre-Workout (1.5%) • Running 3KM+ (9%) • Post-Workout (1.5%) • Meditation (2%) • Boxing 20m+ Mandatory (5%)',
        subItems: [
            { id: 'ex_wakeup',     name: 'Early Wakeup',                         weight: 0.5 },
            { id: 'ex_warmup',     name: 'Pre-Workout & Warmup',                 weight: 1.5 },
            { id: 'ex_running',    name: 'Running (Min 3 KM • Up to 9%)',        weight: 9.0, isRunningSpecial: true },
            { id: 'ex_after',      name: 'Post-Workout',                         weight: 1.5 },
            { id: 'ex_meditation', name: 'Meditation (Minutes)',                 weight: 2.0, isMeditationSpecial: true },
            { id: 'ex_boxing',     name: 'Boxing (20 Min Mandatory • Up to 5%)', weight: 5.0, isBoxingSpecial: true, mandatory: true, mandatoryMin: 20 }
        ]
    },
    {
        id: 'unit_2_science',
        number: 1,
        codeLabel: '01',
        title: 'Science',
        weight: 10.0,
        type: 'direct_topic',
        mandatory: true,
        mandatoryNum: 1,
        mandatorySlot: '08:00 AM – 09:00 AM',
        subtitle: 'Fixed & Mandatory Daily Module • 08:00 AM to 09:00 AM',
        topicPlaceholder: 'Enter Science Class / Lecture Topic...'
    },
    {
        id: 'unit_3_math',
        number: 2,
        codeLabel: '02',
        title: 'Mathematics',
        weight: 11.0,
        type: 'direct_topic',
        subtitle: 'Core Mathematics Lecture & Problem Practice',
        topicPlaceholder: 'Enter Mathematics Lecture / Practice Topic...'
    },
    {
        id: 'unit_4_reasoning',
        number: 3,
        codeLabel: '03',
        title: 'Reasoning',
        weight: 5.5,
        type: 'direct_topic',
        subtitle: 'Logical & Analytical Reasoning Session',
        topicPlaceholder: 'Enter Reasoning Lecture / Practice Topic...'
    },
    {
        id: 'unit_5_ncert',
        number: 4,
        codeLabel: '04',
        title: 'NCERT Foundation',
        weight: 5.5,
        type: 'direct_topic',
        subtitle: 'NCERT Textbook & Chapter Foundation',
        topicPlaceholder: 'Enter NCERT Subject & Chapter Topic...'
    },
    {
        id: 'unit_6_english',
        number: 5,
        codeLabel: '05',
        title: 'English',
        weight: 5.0,
        type: 'direct_topic',
        subtitle: 'Grammar, Vocabulary & Comprehension',
        topicPlaceholder: 'Enter English Class / Reading Topic...'
    },
    {
        id: 'unit_7_cap',
        number: 6,
        codeLabel: '06',
        title: 'CAP (Current Affairs)',
        weight: 4.0,
        type: 'direct_topic',
        subtitle: 'Daily Current Affairs Programme',
        topicPlaceholder: 'Enter Current Affairs Topic...'
    },
    {
        id: 'unit_8_p2i',
        number: 7,
        codeLabel: '07',
        title: 'P2I',
        weight: 11.5,
        type: 'direct_topic',
        priority: 'HIGH',
        priorityLabel: 'HIGH PRIORITY • COMPLETE AFTER MANDATORY',
        subtitle: 'Prelims to Interview Core GS Module (Preferable Directional Priority)',
        topicPlaceholder: 'Enter P2I Subject & Lecture Topic...'
    },
    {
        id: 'unit_9_parcham',
        number: 8,
        codeLabel: '08',
        title: 'Parcham Classes',
        weight: 10.0,
        type: 'direct_topic',
        mandatory: true,
        mandatoryNum: 8,
        mandatorySlot: '06:00 PM – 09:00 PM',
        subtitle: 'Fixed & Mandatory Daily Module • 06:00 PM to 09:00 PM',
        topicPlaceholder: 'Enter Parcham Subject & Lecture Topic...'
    },
    {
        id: 'unit_10_objective',
        number: 9,
        codeLabel: '09',
        title: 'Objective Resolution',
        weight: 9.0,
        type: 'objective_split',
        subtitle: 'Primary Section (4.5%) & Main Section (4.5%)',
        topicPlaceholder: 'Enter Objective Resolution Topic / Book Chapter...',
        primaryItems: [
            { id: 'obj_p_science', name: 'Science Section',             weight: 0.75 },
            { id: 'obj_p_math',    name: 'Mathematics Formula Section', weight: 0.75 },
            { id: 'obj_p_reas',    name: 'Reasoning Notes Section',     weight: 0.50 },
            { id: 'obj_p_ncert',   name: 'NCERT Books Section',         weight: 0.75 },
            { id: 'obj_p_eng',     name: 'English Book Section',        weight: 0.50 },
            { id: 'obj_p_lucent',  name: "Lucent's GK",                 weight: 0.75 },
            { id: 'obj_p_static',  name: 'Static GK',                   weight: 0.50 }
        ],
        mainItems: [
            { id: 'obj_m_scirep',   name: 'Science Reporter',       weight: 0.75 },
            { id: 'obj_m_catoday',  name: 'Current Affairs Today',  weight: 1.00 },
            { id: 'obj_m_yojana',   name: 'Yojana / Kurukshetra',   weight: 0.75 },
            { id: 'obj_m_mainbook', name: 'Main Book Section',      weight: 1.00 },
            { id: 'obj_m_pyq',      name: 'PYQ',                    weight: 1.00 }
        ]
    },
    {
        id: 'unit_11_answer',
        number: 10,
        codeLabel: '10',
        title: 'Answer Writing',
        weight: 7.0,
        type: 'answer_writing',
        subtitle: 'Daily Mains Answer Practice • Flexible Marks Entry & Monthly View Board',
        topicPlaceholder: 'Enter Answer Writing Subject / Paper & Question Topic...'
    }
];

/* ==========================================================================
   UNIVERSAL PRESET PACKS (All Auto-Balanced to 100.00%)
   ========================================================================== */
const UNIVERSAL_SCHEMA_PRESETS = {
    upsc_default: {
        name: 'Default Standard (Exercise + 10 Study Modules)',
        description: 'Exercise & Health 18.5% + Science (Mandatory), Math, Reasoning, NCERT, English, CAP, P2I, Parcham (Mandatory), Objective Resolution & Answer Writing.',
        build: () => JSON.parse(JSON.stringify(MANDATE_SCHEMA))
    },
    ssc_banking: {
        name: 'SSC / Banking / Railway Focus (6 Modules)',
        description: 'Exercise 18.5% + Quantitative Aptitude 25%, Reasoning 16.5%, English 15%, General Awareness 15%, Mock & Analysis 10%.',
        build: () => [
            JSON.parse(JSON.stringify(MANDATE_SCHEMA[0])),
            { id: 'ssc_quant', number: 1, codeLabel: '01', title: 'Quantitative Aptitude', weight: 25.0, type: 'direct_topic', mandatory: true, mandatoryNum: 1, mandatorySlot: 'Daily Core', subtitle: 'Concept Lecture, Speed Practice & Formula Drills', topicPlaceholder: 'Enter Quant Topic...' },
            { id: 'ssc_reas',  number: 2, codeLabel: '02', title: 'General Intelligence & Reasoning', weight: 16.5, type: 'direct_topic', subtitle: 'Reasoning Class & Puzzle / PYQ Drill', topicPlaceholder: 'Enter Reasoning Topic...' },
            { id: 'ssc_eng',   number: 3, codeLabel: '03', title: 'English & Vocabulary', weight: 15.0, type: 'direct_topic', subtitle: 'Grammar, Daily Vocab & Editorial Reading', topicPlaceholder: 'Enter English Topic...' },
            { id: 'ssc_ga',    number: 4, codeLabel: '04', title: 'General Awareness & CA', weight: 15.0, type: 'direct_topic', mandatory: true, mandatoryNum: 4, mandatorySlot: 'Evening Core', subtitle: 'GS Core Subject, Current Affairs & Static GK', topicPlaceholder: 'Enter GA / CA Topic...' },
            { id: 'ssc_mock',  number: 5, codeLabel: '05', title: 'Full Mock & Analysis', weight: 10.0, type: 'direct_topic', subtitle: 'Timed Mock Test & Mistake Analysis', topicPlaceholder: 'Enter Mock Test Name & Score...' }
        ]
    },
    jee_neet: {
        name: 'JEE / NEET Science Mastery (5 Modules)',
        description: 'Exercise 18.5% + Physics 25%, Chemistry 25%, Math/Biology 25%, PYQ & Test 6.5%.',
        build: () => [
            JSON.parse(JSON.stringify(MANDATE_SCHEMA[0])),
            { id: 'jn_phy',  number: 1, codeLabel: '01', title: 'Physics', weight: 25.0, type: 'direct_topic', mandatory: true, mandatoryNum: 1, mandatorySlot: 'Morning Core', subtitle: 'Lecture, Numericals & Formula Revision', topicPlaceholder: 'Enter Physics Chapter...' },
            { id: 'jn_chem', number: 2, codeLabel: '02', title: 'Chemistry (Phys/Org/Inorg)', weight: 25.0, type: 'direct_topic', subtitle: 'Lecture, NCERT Line-by-Line & Problems', topicPlaceholder: 'Enter Chemistry Chapter...' },
            { id: 'jn_mb',   number: 3, codeLabel: '03', title: 'Mathematics / Biology', weight: 25.0, type: 'direct_topic', mandatory: true, mandatoryNum: 3, mandatorySlot: 'Evening Core', subtitle: 'Core Lecture & Practice Drill', topicPlaceholder: 'Enter Math / Biology Chapter...' },
            { id: 'jn_pyq',  number: 4, codeLabel: '04', title: 'PYQ Archive & Mock Drill', weight: 6.5, type: 'direct_topic', subtitle: 'Previous Year Questions & Mistake Logbook', topicPlaceholder: 'Enter PYQ Set...' }
        ]
    },
    developer_pro: {
        name: 'Software Engineering & Deep Work (5 Modules)',
        description: 'Exercise 18.5% + Deep Coding 35%, DSA / Architecture 20%, Reading & Docs 15%, Ship & Review 11.5%.',
        build: () => [
            JSON.parse(JSON.stringify(MANDATE_SCHEMA[0])),
            { id: 'dev_build',  number: 1, codeLabel: '01', title: 'Deep Project Engineering', weight: 35.0, type: 'direct_topic', mandatory: true, mandatoryNum: 1, mandatorySlot: 'Core Deep Work', subtitle: 'Feature Implementation, Testing & Commits', topicPlaceholder: 'Enter Feature / Module Built...' },
            { id: 'dev_dsa',    number: 2, codeLabel: '02', title: 'DSA & System Design', weight: 20.0, type: 'direct_topic', subtitle: 'Algorithm Problems & Architecture Study', topicPlaceholder: 'Enter Problems / Design Topic...' },
            { id: 'dev_learn',  number: 3, codeLabel: '03', title: 'Technical Reading & Research', weight: 15.0, type: 'direct_topic', subtitle: 'Documentation, Papers & Engineering Notes', topicPlaceholder: 'Enter Docs / Book Read...' },
            { id: 'dev_review', number: 4, codeLabel: '04', title: 'Planning & Code Review', weight: 11.5, type: 'direct_topic', subtitle: 'Daily Milestone Review & Shipment', topicPlaceholder: 'Enter Milestone Completed...' }
        ]
    }
};

function getActiveMandateSchema() {
    if (typeof portalDB !== 'undefined' && portalDB && Array.isArray(portalDB.customSchema) && portalDB.customSchema.length > 0) {
        return portalDB.customSchema;
    }
    return MANDATE_SCHEMA;
}
