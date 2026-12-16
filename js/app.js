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

function updateLiveClock() {
    const now = new Date();
    const latestToday = getRealTodayStr();
    if (latestToday !== TODAY_STR) {
        TODAY_STR = latestToday;
        triggerAutoWakeupSensingForToday();
        updateHeaderBadge();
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
});
