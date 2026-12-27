/* ==========================================================================
   js/views/home.js — Minimalist Light Home Dashboard Controller
   ========================================================================== */

async function renderHome(container) {
    await mountViewTemplate(container, 'home.html');

    TODAY_STR = getRealTodayStr();
    const todayPct = calculateReportPercentage(TODAY_STR);
    const comp = evaluateMandatoryCompliance(TODAY_STR);

    // Current Monday–Sunday week average
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon...
    const diffToMonday = dayOfWeek === 0 ? -6 : (1 - dayOfWeek);
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    let weekSum = 0;
    let daysElapsedInWeek = 0;
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (ds <= TODAY_STR) {
            weekSum += calculateReportPercentage(ds);
            daysElapsedInWeek++;
        }
    }
    const weekAvg = daysElapsedInWeek > 0 ? (weekSum / daysElapsedInWeek).toFixed(1) : '0.0';
    const currentMonthShort = MONTH_NAMES[new Date().getMonth()].substring(0, 3).toUpperCase() + ' ' + new Date().getFullYear();

    const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setTxt('home-hero-date-line', formatDisplayDate(TODAY_STR));
    setTxt('banner-today-pct-val', `${todayPct}%`);

    setTxt('home-daily-bar-pct', `${todayPct}%`);
    setTxt('home-weekly-avg-badge', `${weekAvg}%`);
    setTxt('home-month-name-badge', currentMonthShort);

    // 1. ACTIONABLE COMMAND STRIP (#6), EXPIRING EDIT WINDOWS (#7), PULSE (#8) & DUE REVISIONS (#2)
    const cmdMount = document.getElementById('home-command-strip-mount');
    if (cmdMount) {
        const streak = typeof calculateActiveStreak === 'function' ? calculateActiveStreak() : 0;
        const pts = typeof calculateAvailableMandatePoints === 'function' ? calculateAvailableMandatePoints() : 0;
        const rank = typeof getSovereignRankTitle === 'function' ? getSovereignRankTitle() : 'Sovereign Citizen';
        const dwSec = typeof getDeepWorkStats === 'function' ? (getDeepWorkStats('today', TODAY_STR).totalSec || 0) : 0;
        const dwMin = Math.floor(dwSec / 60);
        const totalWhiteStars = typeof calculateTotalWhiteStars === 'function' ? calculateTotalWhiteStars() : 0;
        const todayWhiteStar = typeof getDayWhiteStar === 'function' ? getDayWhiteStar(TODAY_STR) : 0;

        // Scan Expiring 15-Day Answer Writing Marks & 5-Day Screen Time (#7)
        let pendingAwMarksCount = 0;
        for (let i = 0; i < 15; i++) {
            const ds = getDateOffsetStr(TODAY_STR, -i);
            const r = portalDB.reports && portalDB.reports[ds];
            if (r && r.answerWriting && Array.isArray(r.answerWriting.questions)) {
                r.answerWriting.questions.forEach(q => {
                    if (String(q.obtainedMarks || '').trim() === '') pendingAwMarksCount++;
                });
            }
        }
        const missingScreenDates = [];
        for (let i = 1; i <= 4; i++) {
            const ds = getDateOffsetStr(TODAY_STR, -i);
            const r = portalDB.reports && portalDB.reports[ds];
            const b = r && r.bioAudit;
            const totalSc = b ? ((parseInt(b.mobileHr, 10) || 0) + (parseInt(b.mobileMin, 10) || 0)
                + (parseInt(b.tabletHr, 10) || 0) + (parseInt(b.tabletMin, 10) || 0)
                + (parseInt(b.laptopHr, 10) || 0) + (parseInt(b.laptopMin, 10) || 0)
                + (parseInt(b.earbudsHr, 10) || 0) + (parseInt(b.earbudsMin, 10) || 0)) : 0;
            if (r && totalSc === 0) missingScreenDates.push(ds);
        }

        // Institutional Pulse Metrics (#8)
        const ymPrefix = TODAY_STR.slice(0, 7);
        let p2iDays = 0, msDays = 0;
        if (typeof isPartCompletedOnReport === 'function') {
            Object.keys(portalDB.reports || {}).forEach(ds => {
                if (!ds.startsWith(ymPrefix)) return;
                const rep = ensureReportStructure(portalDB.reports[ds]);
                if (isPartCompletedOnReport(rep, 'unit_8_p2i')) p2iDays++;
                if (isPartCompletedOnReport(rep, 'unit_math_science')) msDays++;
            });
        }
        const activeBillsCount = (portalDB.parliamentBills || []).filter(b => b.stage !== 'ENACTED' && b.stage !== 'REJECTED').length;
        let bankCompliant = 0, bankTotal = 0;
        if (portalDB.financial && portalDB.financial.banks) {
            Object.values(portalDB.financial.banks).forEach(b => {
                bankTotal++;
                if ((Number(b.balance) || 0) >= (Number(b.minBalance) || 0)) bankCompliant++;
            });
        }

        // Due Spaced Revisions (1/3/7/21d) (#2)
        const dueRevs = (typeof getDueSpacedRevisions === 'function') ? getDueSpacedRevisions().filter(r => !r.done).slice(0, 5) : [];

        cmdMount.innerHTML = `
            <div class="surface-card" style="margin-bottom:14px; padding:13px 16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <span class="mono-pill ${comp.isDayPassed ? 'pill-emerald' : 'pill-crimson'}">
                            ${comp.isDayPassed ? 'TODAY PASSED ✓' : `MANDATORY: ${comp.completedReqCount}/${comp.totalReqCount}`}
                        </span>
                        <span class="mono-pill pill-gold">🔥 Streak: ${streak}d</span>
                        <span class="mono-pill" style="background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">⭐ ${pts} Pts • ${escHtml(rank)}</span>
                        <span class="mono-pill" style="background:#EFF6FF; color:#0B5ED7; border-color:#93C5FD; display:inline-flex; align-items:center; gap:4px; cursor:pointer;" onclick="openTodayDailyReport()" title="Project Golden Star — Complete Morning 15m + Evening 15m = 30m for White Star Emblem">
                            ${typeof buildWhiteStarLogoSvg === 'function' ? buildWhiteStarLogoSvg(15, totalWhiteStars > 0 || todayWhiteStar > 0) : '✦'} White Stars: ${totalWhiteStars}
                        </span>
                        ${dwMin > 0 ? `<span class="mono-pill pill-emerald">⏱ Study Timer: ${Math.floor(dwMin / 60)}h ${dwMin % 60}m</span>` : ''}
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-size:0.72rem; font-weight:700; color:var(--text-secondary);">
                        <span class="mono-pill" style="cursor:pointer;" onclick="renderTab('financial_register')">CSE: ${p2iDays}/25d • M&amp;S: ${msDays}/25d</span>
                        ${bankTotal > 0 ? `<span class="mono-pill" style="cursor:pointer;" onclick="renderTab('financial')">Banks OK: ${bankCompliant}/${bankTotal}</span>` : ''}
                        <span class="mono-pill" style="cursor:pointer;" onclick="renderTab('governance')">Bills: ${activeBillsCount} Active</span>
                    </div>
                </div>

                <!-- PENDING MANDATORY QUICK-JUMP CHIPS -->
                <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
                    ${comp.unitStatuses.map(u => `
                        <button type="button" class="mp-req-box ${u.done ? 'req-ok' : 'req-miss'}" style="padding:4px 10px; font-size:0.74rem;"
                            onclick="openTodayDailyReportAndScroll('${u.id}')">
                            <span class="mp-req-dot"></span>
                            <span class="mp-req-title">${escHtml(u.label)}</span>
                        </button>
                    `).join('')}
                    <span class="mp-req-box ${comp.min40Met ? 'req-ok' : 'req-miss'}" style="padding:4px 10px; font-size:0.74rem; cursor:default;">
                        <span class="mp-req-dot"></span>
                        <span class="mp-req-title">Min Pass: 40%</span>
                    </span>
                </div>

                ${(pendingAwMarksCount > 0 || missingScreenDates.length > 0) ? `
                <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--border-light); display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                    <span style="font-size:0.72rem; font-weight:800; color:var(--gold); text-transform:uppercase;">Expiring Windows:</span>
                    ${pendingAwMarksCount > 0 ? `
                        <button type="button" class="btn btn-gold btn-sm" style="padding:4px 10px; font-size:0.73rem;" onclick="openAnswerWritingBoardModal()">
                            📝 ${pendingAwMarksCount} Answer Mark(s) Pending (15d Window) →
                        </button>` : ''}
                    ${missingScreenDates.length > 0 ? `
                        <button type="button" class="btn btn-outline btn-sm" style="padding:4px 10px; font-size:0.73rem;" onclick="openDailyReportModal('${missingScreenDates[0]}')">
                            📱 ${missingScreenDates.length} Past Day(s) Missing Screen Time (5d Window) →
                        </button>` : ''}
                </div>` : ''}

                ${dueRevs.length > 0 ? `
                <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--border-light);">
                    <div style="font-size:0.72rem; font-weight:800; color:var(--blue); text-transform:uppercase; margin-bottom:6px;">
                        Due Spaced Revisions Today (1/3/7/21d • +5 Pts each):
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${dueRevs.map(rv => `
                            <button type="button" class="select-chip" style="font-size:0.72rem; padding:4px 10px;"
                                onclick="toggleSpacedRevisionDone('${escHtml(rv.id)}'); renderHome(document.getElementById('main-content'));">
                                ✓ [${rv.intervalDays}d] ${escHtml(rv.topic.slice(0, 42))}
                            </button>
                        `).join('')}
                    </div>
                </div>` : ''}
            </div>
        `;
    }

    // Exam Target Countdowns
    const examsBox = document.getElementById('home-exams-container');
    if (examsBox) {
        if (!portalDB.exams || portalDB.exams.length === 0) {
            examsBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <span class="section-heading" style="font-size:0.86rem;">Target Examinations</span>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openOverlay('exam-modal-overlay')">
                        <span class="material-symbols-outlined">flag</span> + Add Exam Goal
                    </button>
                </div>
            `;
        } else {
            examsBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <span class="mono-pill pill-gold">TARGET EXAMINATION COUNTDOWNS (${portalDB.exams.length})</span>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openOverlay('exam-modal-overlay')">Manage Goals</button>
                </div>
                <div class="exam-cards-row">
                    ${portalDB.exams.map(ex => {
                        const diff = Math.ceil((new Date(ex.date + 'T00:00:00') - new Date(TODAY_STR + 'T00:00:00')) / 86400000);
                        const badgeTxt = diff > 0 ? `${diff} Days Left` : (diff === 0 ? 'TODAY' : 'Completed');
                        return `
                            <div class="exam-mini-tile">
                                <div>
                                    <div style="font-size:0.85rem; font-weight:800; color:var(--navy);">${escHtml(ex.title)}</div>
                                    <div style="font-size:0.73rem; color:var(--text-secondary);">${formatDisplayDate(ex.date)}${ex.note ? ' • ' + escHtml(ex.note) : ''}</div>
                                </div>
                                <span class="mono-pill pill-gold">${badgeTxt}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }
    }
}

async function openTodayDailyReportAndScroll(unitId) {
    TODAY_STR = getRealTodayStr();
    currentSelectedDate = TODAY_STR;
    await renderTab('daily');
    setTimeout(() => {
        if (typeof scrollToReportUnit === 'function') scrollToReportUnit('page', unitId);
    }, 120);
}

function hydrateAdminUnitPulseBadges() {
    const ymPrefix = TODAY_STR.slice(0, 7);
    let p2iDays = 0, msDays = 0;
    if (typeof isPartCompletedOnReport === 'function') {
        Object.keys(portalDB.reports || {}).forEach(ds => {
            if (!ds.startsWith(ymPrefix)) return;
            const rep = ensureReportStructure(portalDB.reports[ds]);
            if (isPartCompletedOnReport(rep, 'unit_8_p2i')) p2iDays++;
            if (isPartCompletedOnReport(rep, 'unit_math_science')) msDays++;
        });
    }
    const activeBills = (portalDB.parliamentBills || []).filter(b => b.stage !== 'ENACTED' && b.stage !== 'REJECTED').length;
    const regBtn = document.querySelector('.atb-register .atb-tag');
    if (regBtn) regBtn.textContent = `ATTENDANCE • CSE: ${p2iDays}/25d • M&S: ${msDays}/25d`;
    const pillarsDesc = document.querySelector('.auc-pillars .auc-body p');
    if (pillarsDesc && activeBills > 0) {
        pillarsDesc.textContent = `Active Bills: ${activeBills} • General Assembly, Special Assembly, Executive & Supreme Court`;
    }
}
