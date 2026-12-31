/* ==========================================================================
   js/core/storage-firebase.js — Universal Database, Debounced Firebase Sync,
   Fixed 05:00 AM Dawn Wakeup Sensor, Backup/Restore & Excel CSV Exporter
   ========================================================================== */

const firebaseConfig = {
    apiKey: "AIzaSyBwjKo-zaP09f_ejhOYdYUw2fuIoGBcMrU",
    authDomain: "universal-mandate-os-2026.firebaseapp.com",
    databaseURL: "https://universal-mandate-os-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "universal-mandate-os-2026",
    storageBucket: "universal-mandate-os-2026.firebasestorage.app",
    messagingSenderId: "272411292738",
    appId: "1:272411292738:web:295bba252796f0741ca9db"
};

const iirsPortalFirebaseConfig = {
    apiKey: "AIzaSyBwjKo-zaP09f_ejhOYdYUw2fuIoGBcMrU",
    authDomain: "universal-mandate-os-2026.firebaseapp.com",
    databaseURL: "https://universal-mandate-os-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "universal-mandate-os-2026",
    storageBucket: "universal-mandate-os-2026.firebasestorage.app",
    messagingSenderId: "272411292738",
    appId: "1:272411292738:web:9b7f80708dacee2b1ca9db"
};

const CLOUD_NODE_PATH = 'universal_sovereign_mandate_v5';
const IIRS_CLOUD_NODE_PATH = 'iirs_portal_v1';

let firebaseDB = null;
let firebaseAuth = null;
let iirsFirebaseApp = null;
let iirsFirebaseDB = null;
let isLocalSaveInProgress = false;
let cloudDebounceTimer = null;

try {
    if (typeof firebase !== 'undefined') {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        firebaseDB = firebase.database();
        if (typeof firebase.auth === 'function') {
            firebaseAuth = firebase.auth();
        }

        const existingIirs = firebase.apps.find(a => a.name === 'iirsPortal');
        iirsFirebaseApp = existingIirs || firebase.initializeApp(iirsPortalFirebaseConfig, 'iirsPortal');
        iirsFirebaseDB = iirsFirebaseApp.database();
    }
} catch (err) {
    console.warn("Firebase offline fallback active:", err);
}

function setCloudIndicator(statusText, colorHex) {
    const txt = document.getElementById('cloud-status-text');
    const dot = document.getElementById('cloud-status-dot');
    if (txt) txt.textContent = statusText;
    if (dot) {
        dot.style.background = colorHex;
        dot.style.boxShadow = `0 0 6px ${colorHex}`;
    }
}

function createBlankReport(instructionText = '') {
    return {
        checks: {},
        subTopics: {},
        unitNotes: {},
        instruction: instructionText,
        wakeupLog: '',
        wakeupVerified: false,
        autoSensedWakeup: false,
        runningData: {
            mode: 'running',
            runningCapTier: '',
            runKm: '',
            walkEnabled: false,
            walkKm: '',
            walkTimeMin: '',
            walkTimeSec: '',
            totalRunDistanceKm: '',
            totalRunTimeMin: '',
            totalRunTimeSec: '',
            run16KmMin: '',
            run16KmSec: '',
            run5KmMin: '',
            run5KmSec: '',
            onlyExerciseHr: '',
            onlyExerciseMin: '',
            onlyExerciseSec: '',
            combinedActivityHr: '',
            combinedActivityMin: '',
            combinedActivitySec: '',
            submitted: false
        },
        fullSetChoice: '',
        heavyWorkoutMinutes: '',
        meditationMinutes: '',
        boxingMinutes: '',
        mathActiveMode: 'lecture',
        parchamTierChoice: '',
        answerWriting: {
            completed: false,
            topic: '',
            questionCount: 0,
            questions: []
        },
        bioAudit: {
            sleepHours: '',
            sleepCycle: '',
            selfControl: '',
            lustControl: '',
            mood: '',
            overthinking: '',
            generalRemark: '',
            studyCompletedReason: '',
            studyIncompleteReason: '',
            mobileHr: '',
            mobileMin: '',
            mobileGenuineMin: '',
            mobileGenuineNote: '',
            mobilePenaltyTierId: '',
            screenRemark: '',
            tabletHr: '',
            tabletMin: '',
            laptopHr: '',
            laptopMin: '',
            earbudsHr: '',
            earbudsMin: ''
        },
        morningPlan: [
            { text: '', done: false },
            { text: '', done: false },
            { text: '', done: false }
        ],
        nightClosure: {
            todayWin: '',
            tomorrowFix: '',
            sealed: false
        },
        warMode: {
            active: false,
            trigger: '',
            activatedAt: ''
        },
        projectGoldenStar: {
            morningDone: false,
            eveningDone: false,
            morningNote: '',
            eveningNote: '',
            morningAt: '',
            eveningAt: ''
        },
        itemTimestamps: {},
        activityLog: [],
        rewardBypasses: {
            exerciseSubId: '',
            exerciseFireUsed: 0,
            exerciseAtIso: '',
            studyUnitId: '',
            studyCostGold: 0,
            studyCostSilver: 0,
            studyAtIso: ''
        },
        updatedAt: new Date().toISOString()
    };
}

function ensureReportStructure(rep) {
    if (!rep) rep = createBlankReport('');
    if (!rep.checks) rep.checks = {};
    if (!rep.subTopics) rep.subTopics = {};
    if (!rep.unitNotes) rep.unitNotes = {};
    if (!rep.itemTimestamps || typeof rep.itemTimestamps !== 'object') rep.itemTimestamps = {};
    if (!Array.isArray(rep.activityLog)) rep.activityLog = [];

    const defR = createBlankReport().runningData;
    if (!rep.runningData) {
        rep.runningData = defR;
    } else {
        Object.keys(defR).forEach(k => {
            if (rep.runningData[k] === undefined) rep.runningData[k] = defR[k];
        });
        if (!rep.runningData.runningCapTier && (rep.checks['ex_running'] || parseFloat(rep.runningData.totalRunDistanceKm || rep.runningData.runKm) > 0)) {
            const dist = parseFloat(rep.runningData.totalRunDistanceKm || rep.runningData.runKm) || 5;
            if (dist >= 5) rep.runningData.runningCapTier = '5KM_PLUS';
            else if (dist >= 4) rep.runningData.runningCapTier = '4KM';
            else rep.runningData.runningCapTier = '3KM';
        }
    }

    if (rep.fullSetChoice === undefined) rep.fullSetChoice = rep.checks['ex_set'] ? 'YES' : '';
    if (rep.heavyWorkoutMinutes === undefined) rep.heavyWorkoutMinutes = '';
    if (rep.meditationMinutes === undefined) rep.meditationMinutes = rep.checks['ex_meditation'] ? '40' : '';
    if (rep.boxingMinutes === undefined) rep.boxingMinutes = rep.checks['ex_boxing'] ? '30' : '';
    if (!rep.mathActiveMode) rep.mathActiveMode = 'lecture';
    if (rep.parchamTierChoice === undefined) rep.parchamTierChoice = '';

    const defB = createBlankReport().bioAudit;
    if (!rep.bioAudit) {
        rep.bioAudit = defB;
    } else {
        if (rep.bioAudit.lustControl === undefined && rep.bioAudit.lostControl !== undefined) {
            rep.bioAudit.lustControl = rep.bioAudit.lostControl;
        }
        Object.keys(defB).forEach(k => {
            if (rep.bioAudit[k] === undefined) rep.bioAudit[k] = defB[k];
        });
    }
    if (!Array.isArray(rep.morningPlan) || rep.morningPlan.length < 3) {
        rep.morningPlan = [
            { text: '', done: false },
            { text: '', done: false },
            { text: '', done: false }
        ];
    }
    if (!rep.nightClosure || typeof rep.nightClosure !== 'object') {
        rep.nightClosure = { todayWin: '', tomorrowFix: '', sealed: false };
    }
    if (!rep.warMode || typeof rep.warMode !== 'object') {
        rep.warMode = { active: false, trigger: '', activatedAt: '' };
    }
    if (!rep.projectGoldenStar || typeof rep.projectGoldenStar !== 'object') {
        rep.projectGoldenStar = {
            morningDone: false,
            eveningDone: false,
            morningNote: '',
            eveningNote: '',
            morningAt: '',
            eveningAt: ''
        };
    } else {
        rep.projectGoldenStar.morningDone = Boolean(rep.projectGoldenStar.morningDone);
        rep.projectGoldenStar.eveningDone = Boolean(rep.projectGoldenStar.eveningDone);
        if (rep.projectGoldenStar.morningNote === undefined) rep.projectGoldenStar.morningNote = '';
        if (rep.projectGoldenStar.eveningNote === undefined) rep.projectGoldenStar.eveningNote = '';
        if (rep.projectGoldenStar.morningAt === undefined) rep.projectGoldenStar.morningAt = '';
        if (rep.projectGoldenStar.eveningAt === undefined) rep.projectGoldenStar.eveningAt = '';
    }
    if (!rep.answerWriting || typeof rep.answerWriting !== 'object') {
        rep.answerWriting = { completed: false, topic: '', questionCount: 0, questions: [] };
    } else {
        if (!Array.isArray(rep.answerWriting.questions)) rep.answerWriting.questions = [];
        if (typeof rep.answerWriting.questionCount !== 'number') {
            rep.answerWriting.questionCount = rep.answerWriting.questions.length;
        }
    }
    if (!rep.rewardBypasses || typeof rep.rewardBypasses !== 'object') {
        rep.rewardBypasses = {
            exerciseSubId: '',
            exerciseFireUsed: 0,
            exerciseAtIso: '',
            studyUnitId: '',
            studyCostGold: 0,
            studyCostSilver: 0,
            studyAtIso: ''
        };
    }
    return rep;
}

function buildDefaultFinancialDB() {
    const today = getRealTodayStr();
    return {
        banks: {
            SBI:  { id: 'SBI',  shortName: 'SBI',  fullName: 'State Bank of India',             type: 'bank', balance: 0, minBalance: 1000, icon: 'account_balance',  accent: '#0B5ED7' },
            UBGB: { id: 'UBGB', shortName: 'UBGB', fullName: 'Uttar Bihar Gramin Bank',         type: 'bank', balance: 0, minBalance: 1000, icon: 'account_balance',  accent: '#059669' },
            BOB:  { id: 'BOB',  shortName: 'BOB',  fullName: 'Bank of Baroda',                  type: 'bank', balance: 0, minBalance: 1000, icon: 'account_balance',  accent: '#D97706' },
            UMBI: { id: 'UMBI', shortName: 'UMBI', fullName: 'Universal Mandate Bank of India', type: 'bank', balance: 0, minBalance: 1000, icon: 'assured_workload', accent: '#0B2545' },
            PC:   {
                id: 'PC', shortName: 'PC', fullName: 'Physical Cash (Online-Controlled Wallet)',
                type: 'cash', balance: 0, minBalance: 1500, icon: 'payments', accent: '#B45309',
                denominations: { '500': 0, '200': 0, '100': 0, '50': 0, '20': 0, '10': 0, 'coins': 0 }
            }
        },
        funds: {
            EMERGENCY: { id: 'EMERGENCY', name: 'Emergency Fund', minBalance: 5000,  balance: 0, purpose: 'Medical, Urgent & Unforeseen Crisis Reserve', icon: 'health_and_safety' },
            FUTURE:    { id: 'FUTURE',    name: 'Future Fund',    minBalance: 2000,  balance: 0, purpose: 'Exams, Career Milestones & Equipment Reserve', icon: 'rocket_launch' },
            SAVING:    { id: 'SAVING',    name: 'Saving Fund',    minBalance: 10000, balance: 0, purpose: 'Long-Term Sovereign Wealth & Security Reserve', icon: 'savings' }
        },
        rules: [
            {
                id: 'fin_rule_1',
                code: 'FIN-ACT-01 • PART I',
                category: 'Mandatory Minimum Reserve',
                title: 'Mandatory Minimum Balance Protocol (Banks, Physical Cash & Sovereign Funds)',
                status: 'ACTIVE',
                version: 1,
                enactedDate: today,
                clauses: 'CLAUSE 1 — BANK ACCOUNTS MINIMUM:\nEvery active bank account (SBI, UBGB, BOB, and UMBI) shall maintain a strict minimum balance of ₹1,000 at all times.\n\nCLAUSE 2 — PHYSICAL CASH WALLET MINIMUM:\nPhysical Cash (PC) controlled via online ledger shall maintain a minimum reserve of ₹1,500 for immediate offline contingencies.\n\nCLAUSE 3 — SOVEREIGN RESERVE FUNDS MINIMUM:\n(a) Future Fund: Minimum ₹2,000\n(b) Emergency Fund: Minimum ₹5,000\n(c) Saving Fund: Minimum ₹10,000\nAny shortfall below mandatory threshold triggers a priority replenishment alert.',
                amendments: []
            },
            {
                id: 'fin_rule_2',
                code: 'FIN-ACT-02 • PART II',
                category: 'Spending & Audit Discipline',
                title: 'Zero-Unrecorded Transaction & Reason-Backed Withdrawal Charter',
                status: 'ACTIVE',
                version: 1,
                enactedDate: today,
                clauses: 'CLAUSE 1 — MANDATORY REASON ENTRY:\nEvery deposit, withdrawal, inter-bank transfer, or fund adjustment must state an explicit, truthful reason and category.\n\nCLAUSE 2 — EMERGENCY FUND PROTECTION:\nEmergency Fund (₹5,000 min) shall never be used for impulse or non-essential purchases.\n\nCLAUSE 3 — PERMANENT AUDIT STATEMENT:\nAll transactions and rule enactments/amendments/repeals are permanently logged in the Master Bank Statement for A4 PDF review.',
                amendments: []
            }
        ],
        ledger: []
    };
}

function buildCleanDefaultDatabase() {
    return {
        reports: {},
        laws: [
            {
                id: 'law_supreme_charter_1',
                wing: 'Constitution',
                category: 'New Constitutional Article',
                code: 'Article 1 • Part I (Supreme Sovereign Charter)',
                title: 'The Universal Mandate Act: Mandatory Passing Standard (40%), Exercise & 5-Module Protocol',
                status: 'SUPREME LAW • ENACTED & ENFORCED',
                date: getRealTodayStr(),
                enactedAt: Date.now() - 86400000 * 5,
                enforcedAt: Date.now() - 86400000 * 4,
                content: 'CLAUSE 1 — DAILY STRUCTURE (100.00% TOTAL WEIGHTAGE):\nEvery daily cycle is evaluated across 1 Supplementary Module (15.0%) and 5 Locked Study Modules totaling 85.0%:\n  • Supplementary — EX. Exercise & Health [15.0% • ~1 hr 10 min]: Running 3 KM (5.0%), Boxing 20m Mandatory (5.0%), Meditation 20m (4.0%), Self Control Mandatory One-Time Lock (1.0%).\n  • Module 01 — English & Editorial Analysis [15.0% • ~2 hrs 10 min]: English Lecture (6.0%), Article / Editorial Reading (3.0%), Without Seeing Summary Writing (4.0%), English Speaking Module (2.0%).\n  • Module 02 — CSE Foundation Class [25.0% • MANDATORY • ~4 hrs 10 min]: Class Lecture (10.0%), Class English Notes (5.0%), Revision Immediate Post-Class (5.0%), Current Affairs Programme CAP (5.0%).\n  • Module 03 — Deep Self-Study [15.0% • ~2 hrs]: 1 NCERT + Standard Book Current Subject Only (10.0%), PT & Mains PYQs Same Topic (5.0%).\n  • Module 04 — Answer Writing + Interview Practice [15.0% • ~1 hr 30 min]: Answer Writing (8.0% • 15-Day Obtained Marks Window), Interview Practice (4.0%), Personality Development (3.0%).\n  • Module 05 — Mathematical Aptitude & Science [15.0% • ~2 hrs]: Mathematical Aptitude [8.0% — Sun/Mon/Wed/Fri Mathematics 7% + Reasoning HW 1%; Tue/Thu/Sat Reasoning 7% + Mathematics HW 1%] + Science [7.0%].\n\nCLAUSE 2 — MANDATORY PASSING REQUIREMENTS:\nA day shall be certified as PASSED only upon fulfilling all mandatory conditions:\n  (a) EX. Exercise & Health: Minimum 10.0% earned (including Boxing 5.0% Mandatory & Self Control 1.0% Mandatory);\n  (b) Study Module 02 — CSE Foundation Class (25.0% Floor Rule) must be 100% completed;\n  (c) Minimum Daily Aggregate Score must reach at least 40.00% (39% = FAIL, 40%+ = PASS).\n\nCLAUSE 3 — STRICT 24-HOUR LOCK & EXCEPTION WINDOWS:\nDaily Report activities & Bio logs follow a strict 24-hour Today-only rule (past & future dates locked). Exceptions: Multi-Device Screen Time (5-Day Window; Mobile Net Waste = Total Mobile minus Genuine Use Enclosure, > 60 min waste incurs -5% Penalty from 18 Dec 2026) and Answer Writing Obtained Marks (15-Day Window).'
            }
        ],
        parliamentBills: [],
        assemblyLogs: {
            general: [],
            special: [],
            executive: [],
            judiciary: [],
            constitutionalHistory: []
        },
        exams: [],
        backlogs: [],
        revisionQueue: [],
        victoryLedger: [],
        streakFreezes: {},
        waiverLog: [],
        dayLockOverrides: {},
        studySessions: [],
        rewards: [
            { id: 'rew_1', title: '1 Hour Guilt-Free Break / Gaming', cost: 75, icon: 'sports_esports' },
            { id: 'rew_2', title: 'Watch 1 Favorite Movie', cost: 120, icon: 'movie' },
            { id: 'rew_3', title: 'Favorite Cheat Meal / Treat', cost: 150, icon: 'restaurant' }
        ],
        redeemedRewards: [],
        spentPoints: 0,
        spacedRevisionsDone: {},
        settings: {
            strictMode: false,
            activePreset: 'upsc_default',
            notificationsEnabled: false,
            showFloatingButton: true
        },
        customSchema: null,
        rewardLedger: {
            usages: [],
            carryTransfers: []
        },
        subjectCode: null,
        subjectCodeV3: null,
        satyamevPlus: {
            customSets: [],
            register: []
        },
        goalsSync: {
            shortTerm: [],
            longTerm: [],
            weeklyRevisionChecks: {},
            monthlyRevisionChecks: {}
        },
        financial: buildDefaultFinancialDB()
    };
}

function normalizeDatabase(db) {
    if (!db || typeof db !== 'object') return buildCleanDefaultDatabase();
    if (!db.reports || typeof db.reports !== 'object') db.reports = {};
    Object.keys(db.reports).forEach(k => {
        db.reports[k] = ensureReportStructure(db.reports[k]);
    });
    if (!Array.isArray(db.laws) || db.laws.length === 0) {
        db.laws = buildCleanDefaultDatabase().laws;
    } else {
        // Auto-upgrade unmodified legacy Article 1 to the current Mandatory 40% & 5-Module + Supplementary Charter
        const art1 = db.laws.find(l => l.id === 'law_supreme_charter_1');
        if (art1 && art1.content && (art1.content.includes('-80.0%') || art1.content.includes('18.5%') || art1.content.includes('33.00%') || art1.content.includes('Parcham Classes') || art1.content.includes('Zero Penalty) and Answer Writing') || art1.content.includes('Before 12:00 PM') || art1.content.includes('StudyIQ P2I Class'))) {
            const freshArt1 = buildCleanDefaultDatabase().laws[0];
            art1.title = freshArt1.title;
            art1.content = freshArt1.content;
        }
    }
    if (!Array.isArray(db.parliamentBills)) db.parliamentBills = [];
    if (!db.assemblyLogs || typeof db.assemblyLogs !== 'object') {
        db.assemblyLogs = { general: [], special: [], executive: [], judiciary: [], constitutionalHistory: [] };
    } else {
        ['general', 'special', 'executive', 'judiciary', 'constitutionalHistory'].forEach(k => {
            if (!Array.isArray(db.assemblyLogs[k])) db.assemblyLogs[k] = [];
        });
    }
    if (!Array.isArray(db.exams)) db.exams = [];
    if (!Array.isArray(db.backlogs)) db.backlogs = [];
    if (!Array.isArray(db.revisionQueue)) db.revisionQueue = [];
    if (!Array.isArray(db.victoryLedger)) db.victoryLedger = [];
    if (!db.streakFreezes || typeof db.streakFreezes !== 'object') db.streakFreezes = {};
    if (!Array.isArray(db.waiverLog)) db.waiverLog = [];
    if (!db.dayLockOverrides || typeof db.dayLockOverrides !== 'object') db.dayLockOverrides = {};
    if (!Array.isArray(db.studySessions)) db.studySessions = [];
    if (!Array.isArray(db.rewards) || db.rewards.length === 0) db.rewards = buildCleanDefaultDatabase().rewards;
    if (!Array.isArray(db.redeemedRewards)) db.redeemedRewards = [];
    if (typeof db.spentPoints !== 'number') db.spentPoints = 0;
    if (!db.spacedRevisionsDone || typeof db.spacedRevisionsDone !== 'object') db.spacedRevisionsDone = {};
    if (!db.settings || typeof db.settings !== 'object') db.settings = { strictMode: false, activePreset: 'upsc_default' };
    if (db.customSchema !== null && !Array.isArray(db.customSchema)) db.customSchema = null;
    if (!db.rewardLedger || typeof db.rewardLedger !== 'object') {
        db.rewardLedger = { usages: [], carryTransfers: [] };
    } else {
        if (!Array.isArray(db.rewardLedger.usages)) db.rewardLedger.usages = [];
        if (!Array.isArray(db.rewardLedger.carryTransfers)) db.rewardLedger.carryTransfers = [];
    }
    if (db.subjectCode !== null && typeof db.subjectCode !== 'object') db.subjectCode = null;
    if (db.subjectCodeV3 !== null && typeof db.subjectCodeV3 !== 'object') db.subjectCodeV3 = null;
    if (!db.satyamevPlus || typeof db.satyamevPlus !== 'object') {
        db.satyamevPlus = { customSets: [], register: [] };
    } else {
        if (!Array.isArray(db.satyamevPlus.customSets)) db.satyamevPlus.customSets = [];
        if (!Array.isArray(db.satyamevPlus.register)) db.satyamevPlus.register = [];
    }
    if (!db.goalsSync || typeof db.goalsSync !== 'object') {
        db.goalsSync = { shortTerm: [], longTerm: [], weeklyRevisionChecks: {}, monthlyRevisionChecks: {} };
    } else {
        if (!Array.isArray(db.goalsSync.shortTerm)) db.goalsSync.shortTerm = [];
        if (!Array.isArray(db.goalsSync.longTerm)) db.goalsSync.longTerm = [];
        if (!db.goalsSync.weeklyRevisionChecks || typeof db.goalsSync.weeklyRevisionChecks !== 'object') db.goalsSync.weeklyRevisionChecks = {};
        if (!db.goalsSync.monthlyRevisionChecks || typeof db.goalsSync.monthlyRevisionChecks !== 'object') db.goalsSync.monthlyRevisionChecks = {};
    }

    // Normalize Financial Discipline DB (5 Banks, 3 Funds, Rule Book, Master Ledger)
    const defFin = buildDefaultFinancialDB();
    if (!db.financial || typeof db.financial !== 'object') {
        db.financial = defFin;
    } else {
        if (!db.financial.banks || typeof db.financial.banks !== 'object') db.financial.banks = defFin.banks;
        Object.keys(defFin.banks).forEach(k => {
            if (!db.financial.banks[k]) {
                db.financial.banks[k] = defFin.banks[k];
            } else {
                db.financial.banks[k] = { ...defFin.banks[k], ...db.financial.banks[k] };
                if (k === 'PC' && !db.financial.banks.PC.denominations) {
                    db.financial.banks.PC.denominations = { ...defFin.banks.PC.denominations };
                }
            }
        });
        if (!db.financial.funds || typeof db.financial.funds !== 'object') db.financial.funds = defFin.funds;
        Object.keys(defFin.funds).forEach(k => {
            if (!db.financial.funds[k]) db.financial.funds[k] = defFin.funds[k];
            else db.financial.funds[k] = { ...defFin.funds[k], ...db.financial.funds[k] };
        });
        if (!Array.isArray(db.financial.rules) || db.financial.rules.length === 0) db.financial.rules = defFin.rules;
        if (!Array.isArray(db.financial.ledger)) db.financial.ledger = [];
    }
    return db;
}

let portalDB = buildCleanDefaultDatabase();

try {
    const localSaved = localStorage.getItem(CLOUD_NODE_PATH);
    if (localSaved) {
        portalDB = normalizeDatabase(JSON.parse(localSaved));
        localStorage.setItem(CLOUD_NODE_PATH, JSON.stringify(portalDB));
    }
} catch (e) {}

/* DAWN WAKEUP LOGGER (Non-Scoring Telemetry — Never Polutes Checks or Touched Status) */
function triggerAutoWakeupSensingForToday() {
    const todayKey = getRealTodayStr();
    const now = typeof getServerNowDate === 'function' ? getServerNowDate() : new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const isBeforeOrAt530AM = (h >= 3 && h < 5) || (h === 5 && m <= 30);
    if (!isBeforeOrAt530AM) return;

    if (!portalDB.reports[todayKey]) {
        portalDB.reports[todayKey] = createBlankReport('');
    }
    const rep = ensureReportStructure(portalDB.reports[todayKey]);
    if (!rep.autoSensedWakeup && !rep.wakeupLog) {
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        rep.autoSensedWakeup = true;
        rep.wakeupLog = timeStr;
        rep.wakeupVerified = true;
        rep.updatedAt = now.toISOString();
        saveDB(false);
        setTimeout(() => {
            showToast(`Dawn Wakeup Logged at ${timeStr} ✓`);
        }, 600);
    }
}

function saveDB(skipCloud = false) {
    try {
        localStorage.setItem(CLOUD_NODE_PATH, JSON.stringify(portalDB));
    } catch (e) {}

    if (typeof updateHeaderBadge === 'function') updateHeaderBadge();

    if (!skipCloud && firebaseDB) {
        isLocalSaveInProgress = true;
        setCloudIndicator('SYNCING...', '#D97706');
        if (cloudDebounceTimer) clearTimeout(cloudDebounceTimer);
        cloudDebounceTimer = setTimeout(() => {
            // Use granular top-level update() so concurrent sibling nodes aren't blindly wiped
            const payload = {};
            Object.keys(portalDB).forEach(k => { payload[k] = portalDB[k]; });
            firebaseDB.ref(CLOUD_NODE_PATH).update(payload).then(() => {
                setCloudIndicator('LIVE SYNC', '#10B981');
                setTimeout(() => { isLocalSaveInProgress = false; }, 300);
            }).catch(() => {
                setCloudIndicator('LOCAL SAVED', '#64748B');
                isLocalSaveInProgress = false;
            });
        }, 450);
    }
}

function initFirebaseRealtimeListener() {
    if (!firebaseDB) {
        setCloudIndicator('LOCAL MODE', '#64748B');
        return;
    }
    try {
        // Subscribe to Firebase Server Time Offset to prevent OS clock manipulation
        firebaseDB.ref('.info/serverTimeOffset').on('value', snap => {
            const offset = snap.val();
            if (typeof offset === 'number' && !isNaN(offset)) {
                window.__serverTimeOffsetMs = offset;
                if (typeof getRealTodayStr === 'function') {
                    const realToday = getRealTodayStr();
                    if (typeof TODAY_STR !== 'undefined' && realToday !== TODAY_STR) {
                        TODAY_STR = realToday;
                        if (typeof updateHeaderBadge === 'function') updateHeaderBadge();
                    }
                }
            }
        });

        firebaseDB.ref(CLOUD_NODE_PATH).on('value', snapshot => {
            if (isLocalSaveInProgress) return;
            const cloudData = snapshot.val();
            if (cloudData) {
                portalDB = normalizeDatabase(cloudData);
                triggerAutoWakeupSensingForToday();
                try {
                    localStorage.setItem(CLOUD_NODE_PATH, JSON.stringify(portalDB));
                } catch (e) {}
                setCloudIndicator('LIVE SYNC', '#10B981');
                if (typeof updateHeaderBadge === 'function') updateHeaderBadge();

                const activeEl = document.activeElement;
                const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');
                if (!isTyping && window.hasInitialBootRendered) {
                    if (currentTab === 'daily' && typeof refreshReportDOMSurgically === 'function') {
                        refreshReportDOMSurgically(currentSelectedDate, false);
                    } else if (typeof renderTab === 'function') {
                        renderTab(currentTab, true);
                    }
                }
            } else {
                triggerAutoWakeupSensingForToday();
                saveDB(false);
            }
        }, () => {
            setCloudIndicator('LOCAL SAVED', '#64748B');
        });
    } catch (e) {
        setCloudIndicator('LOCAL MODE', '#64748B');
    }
}

function exportDatabaseBackup() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(portalDB, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `Universal_Mandate_Backup_${getRealTodayStr()}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    showToast('Full JSON Backup Downloaded');
}

async function importDatabaseBackup(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (typeof isStrictDisciplineModeActive === 'function' && isStrictDisciplineModeActive()) {
        showToast('Strict Discipline Mode Active: JSON Backup Import is disabled to prevent lock tampering.');
        event.target.value = '';
        return;
    }
    if (typeof verifySecurityKeyAgainstCloud === 'function' && typeof sovereignAuthState !== 'undefined' && sovereignAuthState && sovereignAuthState.registered) {
        const enteredKey = window.prompt('Security Verification: Enter your 12-character Sovereign Security Key to restore backup:', '');
        if (!enteredKey) { event.target.value = ''; return; }
        const check = await verifySecurityKeyAgainstCloud(enteredKey);
        if (!check.ok) {
            showToast('Backup Restore Blocked: ' + (check.error || 'Invalid Security Key'));
            event.target.value = '';
            return;
        }
    }
    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const imported = JSON.parse(e.target.result);
            const normalized = normalizeDatabase(imported);
            // Audit-log the restore event
            if (!Array.isArray(normalized.assemblyLogs)) normalized.assemblyLogs = [];
            normalized.assemblyLogs.unshift({
                id: 'audit_restore_' + Date.now(),
                date: getRealTodayStr(),
                title: 'JSON Backup Restored',
                details: `Restored from file "${file.name}" at ${new Date().toLocaleString()}`
            });
            portalDB = normalized;
            saveDB(false);
            renderTab(currentTab);
            showToast('Backup Verified, Audited & Restored ✓');
        } catch (err) {
            showToast('Invalid JSON backup file.');
        }
    };
    reader.readAsText(file);
}

function exportTelemetryToCSV() {
    const dates = Object.keys(portalDB.reports || {}).sort();
    if (dates.length === 0) {
        showToast('No daily reports logged yet to export.');
        return;
    }
    const headers = [
        'Date', 'Wakeup_Dawn', 'Net_Score_Pct', 'Mandatory_Passed',
        'Exercise_Mandatory_EX', 'P2I_Mandatory_02',
        'Run_KM', 'Run_Total_Time', 'Run_1.6KM_Time', 'Run_5KM_Time', 'Walk_KM', 'Walk_Time',
        'Heavy_Workout_Comp_Min', 'Fire_Star',
        'Meditation_Min', 'Boxing_Min', 'Silver_Star', 'White_Star_PGS',
        'Answer_Writing_Qs', 'Answer_Writing_Marks',
        'Mobile_Screen_Time', 'Tablet_Screen_Time', 'Laptop_Screen_Time', 'Earbuds_Time',
        'Sleep_Hours', 'Sleep_Cycle', 'Self_Control', 'Lust_Control', 'Mood', 'Directive'
    ];
    const csvRows = [headers.join(',')];

    dates.forEach(ds => {
        const rep = ensureReportStructure(portalDB.reports[ds]);
        const r = rep.runningData || {};
        const bio = rep.bioAudit || {};
        const aw = rep.answerWriting || {};
        const netP = calculateReportPercentage(ds);
        const comp = evaluateMandatoryCompliance(ds);
        const sStar = getDayBoxingSilverStar(ds);
        const fStar = typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(ds) : 0;
        const wStar = typeof getDayWhiteStar === 'function' ? getDayWhiteStar(ds) : 0;
        const exStatus = comp.unitStatuses.find(u => u.id === 'unit_1_exercise')?.done ? 'YES' : 'NO';
        const p2iStatus = comp.unitStatuses.find(u => u.id === 'unit_8_p2i')?.done ? 'YES' : 'NO';
        const awObt = (aw.questions || []).reduce((a, q) => a + (parseFloat(q.obtainedMarks) || 0), 0);
        const awMax = (aw.questions || []).reduce((a, q) => a + (parseFloat(q.maxMarks) || 0), 0);

        const row = [
            ds,
            `"${rep.wakeupLog || '-'}"`,
            netP,
            comp.isDayPassed ? 'PASSED' : 'INCOMPLETE',
            exStatus,
            p2iStatus,
            r.runKm || r.totalRunDistanceKm || 0,
            `"${r.totalRunTimeMin || 0}m ${r.totalRunTimeSec || 0}s"`,
            `"${r.run16KmMin || 0}m ${r.run16KmSec || 0}s"`,
            `"${r.run5KmMin || 0}m ${r.run5KmSec || 0}s"`,
            r.walkKm || 0,
            `"${r.walkTimeMin || 0}m ${r.walkTimeSec || 0}s"`,
            rep.heavyWorkoutMinutes || 0,
            fStar,
            rep.meditationMinutes || 0,
            rep.boxingMinutes || 0,
            sStar,
            wStar,
            aw.questionCount || 0,
            `"${awMax > 0 ? awObt + '/' + awMax : '-'}"`,
            `"${bio.mobileHr || 0}h ${bio.mobileMin || 0}m"`,
            `"${bio.tabletHr || 0}h ${bio.tabletMin || 0}m"`,
            `"${bio.laptopHr || 0}h ${bio.laptopMin || 0}m"`,
            `"${bio.earbudsHr || 0}h ${bio.earbudsMin || 0}m"`,
            `"${bio.sleepHours || '-'}"`,
            `"${bio.sleepCycle || '-'}"`,
            bio.selfControl || '-',
            bio.lustControl || '-',
            `"${bio.mood || '-'}"`,
            `"${(rep.instruction || '').replace(/"/g, '""')}"`
        ];
        csvRows.push(row.join(','));
    });

    const csvBlob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(csvBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Universal_Mandate_Telemetry_${getRealTodayStr()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Excel (.CSV) Telemetry Downloaded');
}
