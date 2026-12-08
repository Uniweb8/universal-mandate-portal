/* ==========================================================================
   js/core/storage-firebase.js — Universal Database, Debounced Firebase Sync,
   Fixed 05:00 AM Dawn Wakeup Sensor, Backup/Restore & Excel CSV Exporter
   ========================================================================== */

const firebaseConfig = {
    apiKey: "AIzaSyDL0GdVK_PMHEkOLmUME67tRyNAtNsNwRo",
    authDomain: "araria-college.firebaseapp.com",
    databaseURL: "https://araria-college-default-rtdb.firebaseio.com",
    projectId: "araria-college",
    storageBucket: "araria-college.firebasestorage.app",
    messagingSenderId: "322614762049",
    appId: "1:322614762049:web:eabe15a5c2718e95c204c0"
};

const CLOUD_NODE_PATH = 'universal_sovereign_mandate_v5';

let firebaseDB = null;
let isLocalSaveInProgress = false;
let cloudDebounceTimer = null;

try {
    if (typeof firebase !== 'undefined') {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        firebaseDB = firebase.database();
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
            walkKm: '',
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
        meditationMinutes: '',
        boxingMinutes: '',
        mathActiveMode: 'lecture',
        parchamTierChoice: '',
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
            mobilePenaltyTierId: '',
            screenRemark: '',
            tabletHr: '',
            tabletMin: '',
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
        updatedAt: new Date().toISOString()
    };
}

function ensureReportStructure(rep) {
    if (!rep) rep = createBlankReport('');
    if (!rep.checks) rep.checks = {};
    if (!rep.subTopics) rep.subTopics = {};
    if (!rep.unitNotes) rep.unitNotes = {};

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
    return rep;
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
                title: 'The Universal Mandate Act: 10-Module Standard & 05:00 AM Dawn Protocol',
                status: 'SUPREME LAW • ENACTED & ENFORCED',
                date: getRealTodayStr(),
                enactedAt: Date.now() - 86400000 * 5,
                enforcedAt: Date.now() - 86400000 * 4,
                content: '1. Every day under the Universal Sovereign Mandate shall commence by 05:00 AM with verified Dawn Wakeup Sensing (0.5% Weightage).\n2. The Daily Progress Report is governed across 10 core modules totaling 100.00%: Exercise & Conditioning (18.5%), Science (10%), Mathematics (14%), Reasoning (8%), NCERT Foundation (7%), English (7.5%), CAP (5%), P2I (13.75%), Parcham Classes (12.25%), and Deep Learning Section (4%).\n3. Mobile Screen Time exceeding 1 Hour triggers a progressive constitutional deduction ranging from -0.5% up to -80.0%.'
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
            activePreset: 'upsc_default'
        },
        customSchema: null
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

/* FIXED 05:00 AM DAWN WAKEUP SENSOR:
   Only auto-awards 0.5% ex_wakeup credit when portal is opened at/before 05:30 AM! */
function triggerAutoWakeupSensingForToday() {
    const todayKey = getRealTodayStr();
    if (!portalDB.reports[todayKey]) {
        portalDB.reports[todayKey] = createBlankReport('');
    }
    const rep = ensureReportStructure(portalDB.reports[todayKey]);
    if (!rep.autoSensedWakeup) {
        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes();
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        const isBeforeOrAt530AM = (h >= 3 && h < 5) || (h === 5 && m <= 30);

        rep.autoSensedWakeup = true;
        if (isBeforeOrAt530AM && !rep.wakeupLog) {
            rep.wakeupLog = timeStr;
            rep.wakeupVerified = true;
            rep.checks['ex_wakeup'] = true;
            rep.updatedAt = now.toISOString();
            saveDB(false);
            setTimeout(() => {
                showToast(`Dawn Wakeup Verified at ${timeStr} • 0.5% Awarded!`);
            }, 600);
        }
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
            firebaseDB.ref(CLOUD_NODE_PATH).set(portalDB).then(() => {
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

function importDatabaseBackup(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const imported = JSON.parse(e.target.result);
            portalDB = normalizeDatabase(imported);
            saveDB(false);
            renderTab(currentTab);
            showToast('Backup Restored & Synced');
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
        'Date', 'Wakeup_05AM', 'Earned_Pct', 'Mobile_Penalty_Pct', 'Net_Pct',
        'Running_Cap', 'Run_KM', 'Run_1.6KM_Time', 'Run_5KM_Time', 'Combined_Ex_Time',
        'Meditation_Min', 'Boxing_Min', 'Silver_Star', 'Math_Mode', 'Parcham_Tier',
        'Mobile_Screen_Time', 'Tablet_Screen_Time', 'Earbuds_Time',
        'Sleep_Hours', 'Sleep_Cycle', 'Self_Control', 'Lust_Control', 'Mood', 'Directive'
    ];
    const csvRows = [headers.join(',')];

    dates.forEach(ds => {
        const rep = ensureReportStructure(portalDB.reports[ds]);
        const r = rep.runningData || {};
        const bio = rep.bioAudit || {};
        const rawP = calculateRawReportPercentage(ds);
        const penP = calculateMobileScreenPenalty(ds);
        const netP = calculateReportPercentage(ds);
        const sStar = getDayBoxingSilverStar(ds);

        const row = [
            ds,
            `"${rep.wakeupLog || '-'}"`,
            rawP,
            -penP,
            netP,
            `"${r.runningCapTier || '-'}"`,
            r.totalRunDistanceKm || r.runKm || 0,
            `"${r.run16KmMin || 0}m ${r.run16KmSec || 0}s"`,
            `"${r.run5KmMin || 0}m ${r.run5KmSec || 0}s"`,
            `"${r.combinedActivityHr || 0}h ${r.combinedActivityMin || 0}m ${r.combinedActivitySec || 0}s"`,
            rep.meditationMinutes || 0,
            rep.boxingMinutes || 0,
            sStar,
            rep.mathActiveMode || 'lecture',
            rep.parchamTierChoice || '-',
            `"${bio.mobileHr || 0}h ${bio.mobileMin || 0}m"`,
            `"${bio.tabletHr || 0}h ${bio.tabletMin || 0}m"`,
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
