/* ==========================================================================
   js/core/apk-tech.js — Native PWA / Android APK Capabilities:
   1. Mandatory Schedule Notification Engine (08:00 AM Science, 06:00 PM Parcham, 09:15 PM 33% Audit)
   2. Screen Wake-Lock API (Prevents phone screen sleeping during Study / Timer)
   3. Floating Quick-Action Dock (FAB) for 1-Tap Navigation anywhere
   ========================================================================== */

let activeWakeLockSentinel = null;
let lastNotifiedSlotKey = '';
let fabMenuExpanded = false;

function isNotificationsSupported() {
    return ('Notification' in window);
}

async function toggleMandatoryNotifications() {
    if (!portalDB.settings) portalDB.settings = {};
    if (!isNotificationsSupported()) {
        showToast('System notifications are not supported in this browser view.');
        return;
    }

    if (portalDB.settings.notificationsEnabled) {
        portalDB.settings.notificationsEnabled = false;
        saveDB(false);
        if (currentTab === 'features') renderToolsHubView();
        updateFloatingFabDOM();
        showToast('Mandatory Schedule Notifications Paused');
        return;
    }

    let perm = Notification.permission;
    if (perm !== 'granted') {
        try {
            perm = await Notification.requestPermission();
        } catch (e) {
            perm = 'denied';
        }
    }

    if (perm === 'granted') {
        portalDB.settings.notificationsEnabled = true;
        saveDB(false);
        sendPortalSystemNotification(
            'Mandatory Alerts Active ✓',
            'Reminders enabled for 08:00 AM Science, 06:00 PM Parcham Classes & 33% Daily Standard.'
        );
        if (currentTab === 'features') renderToolsHubView();
        updateFloatingFabDOM();
        showToast('Mandatory Schedule Notifications Enabled ✓');
    } else {
        showToast('Notification permission denied by browser/device settings.');
    }
}

function sendPortalSystemNotification(title, bodyText) {
    if (!isNotificationsSupported() || Notification.permission !== 'granted') {
        showToast(`${title}: ${bodyText}`);
        return;
    }
    try {
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then(reg => {
                reg.showNotification(title, {
                    body: bodyText,
                    icon: 'assets/emblem-crest.png',
                    badge: 'assets/emblem-crest.png',
                    vibrate: [160, 80, 160]
                });
            }).catch(() => {
                new Notification(title, { body: bodyText, icon: 'assets/emblem-crest.png' });
            });
        } else {
            new Notification(title, { body: bodyText, icon: 'assets/emblem-crest.png' });
        }
    } catch (e) {
        showToast(`${title}: ${bodyText}`);
    }
}

function triggerTestMandatoryNotification() {
    const comp = evaluateMandatoryCompliance(TODAY_STR);
    const pendingTxt = comp.missingUnits.length > 0
        ? `Pending Mandatory: ${comp.missingUnits.map(u => `#${u.num} ${u.title}`).join(', ')} • Current Score: ${comp.scorePct}%`
        : `All Mandatory Modules Completed ✓ • Today Score: ${comp.scorePct}%`;

    if (isNotificationsSupported() && Notification.permission === 'default') {
        toggleMandatoryNotifications();
        return;
    }
    sendPortalSystemNotification('Universal Mandate OS — Status Alert', pendingTxt);
    showToast('Notification Dispatched ✓');
}

/* Checked every 30s from live clock: fires automatic reminders at 08:00 AM, 06:00 PM & 09:15 PM */
function checkMandatoryScheduleNotificationsTick() {
    if (!portalDB || !portalDB.settings || !portalDB.settings.notificationsEnabled) return;
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const today = getRealTodayStr();
    const comp = evaluateMandatoryCompliance(today);

    // 08:00 AM Window (07:58 to 08:05) — Science Mandatory (#1)
    if ((h === 7 && m >= 58) || (h === 8 && m <= 5)) {
        const key = `${today}_SCI_8AM`;
        const sci = comp.unitStatuses.find(u => u.id === 'unit_2_science');
        if (lastNotifiedSlotKey !== key && sci && !sci.done) {
            lastNotifiedSlotKey = key;
            sendPortalSystemNotification(
                '08:00 AM Mandatory Slot: Science (#1)',
                'Fixed window 08:00 AM – 09:00 AM has started. Complete Science (10%) to qualify today.'
            );
        }
    }

    // 06:00 PM Window (17:58 to 18:05) — Parcham Classes Mandatory (#8)
    if ((h === 17 && m >= 58) || (h === 18 && m <= 5)) {
        const key = `${today}_PAR_6PM`;
        const par = comp.unitStatuses.find(u => u.id === 'unit_9_parcham');
        if (lastNotifiedSlotKey !== key && par && !par.done) {
            lastNotifiedSlotKey = key;
            sendPortalSystemNotification(
                '06:00 PM Mandatory Slot: Parcham Classes (#8)',
                'Fixed window 06:00 PM – 09:00 PM is active. Complete Parcham Classes (10%).'
            );
        }
    }

    // 09:15 PM Evening Audit (21:15 to 21:20)
    if (h === 21 && m >= 15 && m <= 20) {
        const key = `${today}_AUDIT_915PM`;
        if (lastNotifiedSlotKey !== key && !comp.isDayPassed) {
            lastNotifiedSlotKey = key;
            const miss = comp.missingUnits.map(u => `#${u.num} ${u.title}`).join(', ');
            sendPortalSystemNotification(
                'Daily Mandatory Compliance Pending',
                `Today Score: ${comp.scorePct}% (Min 33%). ${miss ? 'Incomplete Mandatory: ' + miss : 'Reach 33% to pass today.'}`
            );
        }
    }
}

/* ==========================================================================
   2. SCREEN WAKE-LOCK ENGINE (Keeps Android APK / Mobile Screen Awake)
   ========================================================================== */
async function toggleScreenWakeLock(forceState) {
    if (!('wakeLock' in navigator)) {
        if (forceState === undefined) showToast('Screen Wake-Lock API is not supported on this device.');
        return false;
    }

    const turnOn = forceState !== undefined ? forceState : !activeWakeLockSentinel;
    try {
        if (turnOn && !activeWakeLockSentinel) {
            activeWakeLockSentinel = await navigator.wakeLock.request('screen');
            activeWakeLockSentinel.addEventListener('release', () => {
                activeWakeLockSentinel = null;
                if (currentTab === 'features') renderToolsHubView();
            });
            if (forceState === undefined) showToast('Screen Wake-Lock Active (Display stays awake) ✓');
        } else if (!turnOn && activeWakeLockSentinel) {
            await activeWakeLockSentinel.release();
            activeWakeLockSentinel = null;
            if (forceState === undefined) showToast('Screen Wake-Lock Released');
        }
    } catch (e) {
        activeWakeLockSentinel = null;
    }
    if (currentTab === 'features') renderToolsHubView();
    return Boolean(activeWakeLockSentinel);
}

function isWakeLockActive() {
    return Boolean(activeWakeLockSentinel);
}

/* ==========================================================================
   3. FLOATING QUICK-ACTION BUTTON (APK / MOBILE / DESKTOP SPEED DIAL)
   ========================================================================== */
function toggleFloatingFabVisibilitySetting() {
    if (!portalDB.settings) portalDB.settings = {};
    const cur = portalDB.settings.showFloatingButton !== false;
    portalDB.settings.showFloatingButton = !cur;
    saveDB(false);
    mountOrUpdateFloatingFab();
    if (currentTab === 'features') renderToolsHubView();
    showToast(portalDB.settings.showFloatingButton ? 'Floating Quick-Action Button Enabled' : 'Floating Quick-Action Button Hidden');
}

function toggleFabSpeedDial(forceOpen) {
    fabMenuExpanded = forceOpen !== undefined ? forceOpen : !fabMenuExpanded;
    updateFloatingFabDOM();
}

function mountOrUpdateFloatingFab() {
    let root = document.getElementById('apk-floating-fab-root');
    if (!root) {
        root = document.createElement('div');
        root.id = 'apk-floating-fab-root';
        root.className = 'no-print';
        document.body.appendChild(root);
    }
    updateFloatingFabDOM();
}

function updateFloatingFabDOM() {
    const root = document.getElementById('apk-floating-fab-root');
    if (!root) return;
    if (portalDB && portalDB.settings && portalDB.settings.showFloatingButton === false) {
        root.innerHTML = '';
        return;
    }

    const todayPct = typeof calculateReportPercentage === 'function' ? calculateReportPercentage(TODAY_STR) : 0;
    const comp = typeof evaluateMandatoryCompliance === 'function' ? evaluateMandatoryCompliance(TODAY_STR) : { isDayPassed: false };
    const notifOn = Boolean(portalDB && portalDB.settings && portalDB.settings.notificationsEnabled);

    root.innerHTML = `
        <div class="apk-fab-container ${fabMenuExpanded ? 'expanded' : ''}">
            ${fabMenuExpanded ? `
                <div class="apk-fab-menu">
                    <button type="button" class="apk-fab-item" onclick="toggleFabSpeedDial(false); openTodayDailyReport();">
                        <span class="material-symbols-outlined">fact_check</span>
                        <span>Today's Report (<strong>${todayPct}%</strong>)</span>
                    </button>
                    <button type="button" class="apk-fab-item" onclick="toggleFabSpeedDial(false); openAnswerWritingBoardModal();">
                        <span class="material-symbols-outlined">edit_note</span>
                        <span>Answer Writing Marks Board</span>
                    </button>
                    <button type="button" class="apk-fab-item" onclick="toggleFabSpeedDial(false); openTimerModal();">
                        <span class="material-symbols-outlined">timer</span>
                        <span>Study Timer &amp; Wake-Lock</span>
                    </button>
                    <button type="button" class="apk-fab-item" onclick="toggleFabSpeedDial(false); toggleMandatoryNotifications();">
                        <span class="material-symbols-outlined">${notifOn ? 'notifications_active' : 'notifications'}</span>
                        <span>Mandatory Alerts: <strong>${notifOn ? 'ON' : 'OFF'}</strong></span>
                    </button>
                    <button type="button" class="apk-fab-item" onclick="toggleFabSpeedDial(false); renderTab('monthly');">
                        <span class="material-symbols-outlined">calendar_month</span>
                        <span>Monthly Calendar</span>
                    </button>
                </div>
            ` : ''}

            <button type="button" class="apk-fab-trigger ${comp.isDayPassed ? 'fab-passed' : ''}"
                onclick="toggleFabSpeedDial()"
                aria-label="Quick Command Menu"
                title="Quick Actions (${todayPct}%)">
                <span class="material-symbols-outlined">${fabMenuExpanded ? 'close' : 'bolt'}</span>
            </button>
        </div>
    `;
}
