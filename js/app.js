/* ==========================================================================
   js/app.js — Main Router, Live 1s Clock, Header Sync & Boot Sequence
   ========================================================================== */

let TODAY_STR = getRealTodayStr();
let currentSelectedDate = TODAY_STR;
let currentTab = 'home';
let calMonth = new Date().getMonth();
let calYear = new Date().getFullYear();
window.hasInitialBootRendered = false;
window.deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.deferredInstallPrompt = e;
});

// Register Offline PWA Service Worker on production origins ONLY (skip localhost for instant live dev preview)
if ('serviceWorker' in navigator) {
    const isLocalPreview = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost' || window.location.protocol === 'file:';
    if (!isLocalPreview) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        });
    } else {
        // Ensure no stale service worker interferes with local live preview
        navigator.serviceWorker.getRegistrations().then(regs => {
            regs.forEach(r => r.unregister());
        }).catch(() => {});
    }
}

let lastLiveClockHour = null;
function updateLiveClock() {
    const now = (typeof getServerNowDate === 'function') ? getServerNowDate() : new Date();
    const latestToday = getRealTodayStr();
    const dateChanged = latestToday !== TODAY_STR;
    if (dateChanged) {
        TODAY_STR = latestToday;
        triggerAutoWakeupSensingForToday();
        updateHeaderBadge();
    }

    const currentHour = now.getHours();
    const crossedTimeLockBoundary = lastLiveClockHour !== null && currentHour !== lastLiveClockHour && (currentHour === 12 || currentHour === 18 || dateChanged);
    lastLiveClockHour = currentHour;
    if (crossedTimeLockBoundary) {
        if (typeof currentTab !== 'undefined' && currentTab === 'daily' && typeof renderDailyReportPage === 'function') {
            renderDailyReportPage(document.getElementById('daily-report-mount') || document.getElementById('main-view'), TODAY_STR, false);
        }
        const openModalEl = document.getElementById('date-editor-overlay');
        const overlayCont = document.getElementById('overlay-report-container');
        if (openModalEl && openModalEl.classList.contains('active') && overlayCont && typeof renderDailyReportPage === 'function') {
            const modalDateStr = (typeof selectedCalendarDateStr !== 'undefined' && selectedCalendarDateStr) ? selectedCalendarDateStr : TODAY_STR;
            renderDailyReportPage(overlayCont, modalDateStr, true);
        }
    }

    const dateDisplayStr = formatDisplayDate(TODAY_STR);
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    const topDateEl = document.getElementById('top-date-display');
    if (topDateEl && topDateEl.textContent !== dateDisplayStr) topDateEl.textContent = dateDisplayStr;

    const topTimeEl = document.getElementById('top-time-display');
    if (topTimeEl) topTimeEl.textContent = timeStr;

    if (typeof checkParliamentTimersTick === 'function') {
        checkParliamentTimersTick();
    }
    if (now.getSeconds() % 30 === 0 && typeof checkMandatoryScheduleNotificationsTick === 'function') {
        checkMandatoryScheduleNotificationsTick();
    }
}

function updateHeaderBadge() {
    TODAY_STR = getRealTodayStr();
    const todayPct = calculateReportPercentage(TODAY_STR);

    const badgeRight = document.getElementById('header-today-pct');
    if (badgeRight) badgeRight.textContent = `${todayPct}%`;

    const badgeCenter = document.getElementById('center-header-today-pct');
    if (badgeCenter) badgeCenter.textContent = `${todayPct}%`;

    const homeBarPct = document.getElementById('home-daily-bar-pct');
    if (homeBarPct) homeBarPct.textContent = `${todayPct}%`;

    const bannerTodayPct = document.getElementById('banner-today-pct-val');
    if (bannerTodayPct) bannerTodayPct.textContent = `${todayPct}%`;

    if (typeof updateFloatingFabDOM === 'function') updateFloatingFabDOM();
}

function openTodayDailyReport() {
    TODAY_STR = getRealTodayStr();
    currentSelectedDate = TODAY_STR;
    renderTab('daily');
}

async function renderTab(tab, preserveScroll = false) {
    currentTab = tab;
    const adminChildTabs = ['admin', 'constitution', 'governance', 'financial', 'iirs', 'features', 'other_features', 'financial_register', 'academic_bank'];
    const highlightTab = adminChildTabs.includes(tab) ? 'admin' : (tab === 'daily_analytics' ? 'daily' : tab);
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.toggle('active', el.dataset.tab === highlightTab);
    });
    updateHeaderBadge();

    const main = document.getElementById('main-content');
    if (!main) return;
    const prevScroll = preserveScroll ? window.scrollY : 0;

    if (tab === 'home') {
        await renderHome(main);
    } else if (tab === 'daily') {
        await renderDailyReportView(main, currentSelectedDate);
    } else if (tab === 'daily_analytics') {
        await renderDailyReportAnalyticsView(main);
    } else if (tab === 'weekly') {
        await renderWeeklyReport(main);
    } else if (tab === 'monthly') {
        await renderMonthlyReport(main);
    } else if (tab === 'admin') {
        await mountViewTemplate(main, 'admin-unit.html');
        if (typeof hydrateAdminUnitPulseBadges === 'function') hydrateAdminUnitPulseBadges();
    } else if (tab === 'other_features') {
        await mountViewTemplate(main, 'other-features.html');
    } else if (tab === 'financial_register') {
        await renderFinancialRegisterView(main);
    } else if (tab === 'academic_bank') {
        await renderAcademicBankView(main);
    } else if (tab === 'constitution') {
        activeGovernanceOffice = 'Constitution';
        await renderConstitutionView(main);
    } else if (tab === 'governance') {
        if (activeGovernanceOffice === 'Constitution') activeGovernanceOffice = 'GA';
        await renderGovernanceView(main);
    } else if (tab === 'financial') {
        if (typeof activeFinSection !== 'undefined') activeFinSection = 'home';
        await renderFinancialDisciplineView(main);
    } else if (tab === 'iirs') {
        await mountViewTemplate(main, 'iirs-portal.html');
    } else if (tab === 'features') {
        await renderToolsHubView(main);
    }

    if (typeof renderRecoveryAlertBanner === 'function') renderRecoveryAlertBanner();

    if (preserveScroll) {
        window.scrollTo({ top: prevScroll, behavior: 'instant' });
    } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
}

window.addEventListener('DOMContentLoaded', async () => {
    TODAY_STR = getRealTodayStr();
    currentSelectedDate = TODAY_STR;
    calMonth = new Date().getMonth();
    calYear = new Date().getFullYear();

    // Mount all Overlay Modals from views/modals.html
    const modalsRoot = document.getElementById('modals-root');
    if (modalsRoot) {
        modalsRoot.innerHTML = await loadViewTemplate('modals.html');
        if (typeof populateStudyTimerModuleSelect === 'function') {
            populateStudyTimerModuleSelect();
        }
    }

    triggerAutoWakeupSensingForToday();
    updateLiveClock();
    setInterval(updateLiveClock, 1000);
    updateHeaderBadge();

    await renderTab('home');
    window.hasInitialBootRendered = true;

    if (typeof mountOrUpdateFloatingFab === 'function') mountOrUpdateFloatingFab();

    // Handle PWA / APK Home-Screen Shortcut deep links (?view=daily|awboard|monthly)
    try {
        const params = new URLSearchParams(window.location.search);
        const targetView = params.get('view');
        if (targetView === 'daily') openTodayDailyReport();
        else if (targetView === 'monthly') renderTab('monthly');
        else if (targetView === 'awboard' && typeof openAnswerWritingBoardModal === 'function') openAnswerWritingBoardModal();
    } catch (e) {}

    initFirebaseRealtimeListener();
    if (typeof initSovereignAuthSystem === 'function') initSovereignAuthSystem();
    renderExamTargetsList();

    // Online / Offline Cloud Sync Indicator Listeners (#9)
    window.addEventListener('online', () => {
        if (typeof setCloudIndicator === 'function') setCloudIndicator('LIVE SYNC', '#10B981');
        if (typeof saveDB === 'function') saveDB(false);
    });
    window.addEventListener('offline', () => {
        if (typeof setCloudIndicator === 'function') setCloudIndicator('OFFLINE', '#DC2626');
    });

    // Global Keyboard Shortcuts (#15)
    document.addEventListener('keydown', (e) => {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        const isTyping = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable));

        if (e.key === 'Escape') {
            const scModal = document.getElementById('sc-confirm-modal-overlay');
            if (scModal) { scModal.remove(); return; }
            const activeOv = document.querySelector('.overlay-screen.active');
            if (activeOv && typeof closeOverlay === 'function') {
                closeOverlay(activeOv.id);
                return;
            }
        }
        if (isTyping) return;

        if (e.altKey) {
            if (e.key === '1') { e.preventDefault(); renderTab('home'); }
            else if (e.key === '2') { e.preventDefault(); openTodayDailyReport(); }
            else if (e.key === '3') { e.preventDefault(); renderTab('weekly'); }
            else if (e.key === '4') { e.preventDefault(); renderTab('monthly'); }
            else if (e.key === '5') { e.preventDefault(); renderTab('admin'); }
            else if (e.key.toLowerCase() === 't' && typeof openTimerModal === 'function') { e.preventDefault(); openTimerModal(); }
            else if (e.key.toLowerCase() === 'a' && typeof openDailyReportAnalyticsPage === 'function') { e.preventDefault(); openDailyReportAnalyticsPage(currentSelectedDate); }
        } else if (currentTab === 'daily_analytics' && typeof dailyAnalyticsState !== 'undefined' && dailyAnalyticsState.tab === 'date') {
            if (e.key === 'ArrowLeft' && typeof shiftDailyAnalyticsDate === 'function') { e.preventDefault(); shiftDailyAnalyticsDate(-1); }
            else if (e.key === 'ArrowRight' && typeof shiftDailyAnalyticsDate === 'function') { e.preventDefault(); shiftDailyAnalyticsDate(1); }
        }
    });
});
