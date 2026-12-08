/* ==========================================================================
   js/views/home.js — Clean Light-Theme Home Dashboard Controller
   ========================================================================== */

async function renderHome(container) {
    await mountViewTemplate(container, 'home.html');

    TODAY_STR = getRealTodayStr();
    const todayRawPct = calculateRawReportPercentage(TODAY_STR);
    const todayPenalty = calculateMobileScreenPenalty(TODAY_STR);
    const todayPct = calculateReportPercentage(TODAY_STR);
    const todayReport = portalDB.reports[TODAY_STR] || createBlankReport();

    let weekSum = 0;
    const now = new Date();
    for (let i = 0; i < 7; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        weekSum += calculateReportPercentage(ds);
    }
    const weekAvg = (weekSum / 7).toFixed(1);

    const streak = calculateActiveStreak();
    const totalStars = calculateTotalStarsEarned();
    const silverStars = calculateTotalSilverStars();
    const rankTitle = getSovereignRankTitle();
    const advisor = getWeakestUnitAdvisory();
    const currentMonthShort = MONTH_NAMES[new Date().getMonth()].substring(0, 3).toUpperCase() + ' ' + new Date().getFullYear();

    // Populate Hero KPIs
    const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setTxt('home-hero-date-line', formatDisplayDate(TODAY_STR));
    setTxt('banner-today-pct-val', `${todayPct}%`);
    setTxt('home-earned-penalty-val', `${todayRawPct}% / ${todayPenalty > 0 ? '-' + todayPenalty + '%' : '0%'}`);
    setTxt('home-streak-val', `${streak} ${streak === 1 ? 'Day' : 'Days'}`);
    setTxt('home-stars-val', `★ ${totalStars}  |  🥈 ${silverStars}`);
    setTxt('home-wakeup-val', todayReport.wakeupLog ? todayReport.wakeupLog : 'Not Logged');

    // Primary Report Cards
    setTxt('home-daily-bar-pct', `${todayPct}%`);
    setTxt('home-daily-subtext', todayPenalty > 0
        ? `Earned ${todayRawPct}% • Screen Penalty -${todayPenalty}%`
        : `Exercise (18.5%) + 9 Study Modules (81.5%)`);
    setTxt('home-weekly-avg-badge', `${weekAvg}%`);
    setTxt('home-month-name-badge', currentMonthShort);

    // Focus Advisor
    setTxt('home-advisor-module', advisor.title);
    setTxt('home-advisor-pct', `${advisor.avg}% 7-day avg`);

    // Institutions Counts
    const lawsCount = (portalDB.laws || []).length;
    const bills = portalDB.parliamentBills || [];
    const gaActive = bills.filter(b => b.stage.startsWith('GA_')).length;
    const saActive = bills.filter(b => b.stage.startsWith('SA_')).length;
    const execActive = bills.filter(b => b.stage.startsWith('EXEC_') || b.stage === 'CONST_TRANSFER_32M').length;
    const judActive = bills.filter(b => b.stage.startsWith('JUD_')).length;

    setTxt('home-const-count', `${lawsCount} ${lawsCount === 1 ? 'Article' : 'Articles'}`);
    setTxt('home-ga-count', `${gaActive} Active`);
    setTxt('home-sa-count', `${saActive} Active`);
    setTxt('home-exec-count', `${execActive} On Desk`);
    setTxt('home-jud-count', `${judActive} On Bench`);

    // Mandate Points & Today Deep-Work Pill
    setTxt('home-points-pill', `${calculateAvailableMandatePoints()} Mandate Pts`);
    const dwToday = getDeepWorkStats('today', TODAY_STR);
    setTxt('home-deepwork-pill', `Deep Work: ${formatSecToHMS(dwToday.totalSec)}`);

    // Spaced Repetition Due Revisions (Day +1, +3, +7, +21)
    const dueRevs = getDueSpacedRevisions(TODAY_STR);
    const pendingRevs = dueRevs.filter(r => !r.done);
    setTxt('home-due-rev-count', `${pendingRevs.length}`);
    const revBox = document.getElementById('home-spaced-rev-list');
    if (revBox) {
        if (dueRevs.length === 0) {
            revBox.innerHTML = `<div class="muted-sub" style="padding:8px 0;">No topics due today. Log lecture topics in Daily Report and they will automatically appear here on Day +1, +3, +7 &amp; +21.</div>`;
        } else {
            revBox.innerHTML = dueRevs.slice(0, 8).map(r => `
                <div class="smart-item-row ${r.done ? 'rev-done' : ''}">
                    <div style="min-width:0;">
                        <span class="mono-pill" style="font-size:0.6rem; padding:1px 6px;">${escHtml(r.stageLabel)}</span>
                        <strong style="font-size:0.8rem; color:var(--navy); margin-left:4px;">${escHtml(r.topic)}</strong>
                        <div style="font-size:0.7rem; color:var(--text-secondary);">${escHtml(r.moduleLabel)} (${formatShortDate(r.srcDate)})</div>
                    </div>
                    <button type="button" class="btn ${r.done ? 'btn-soft-emerald' : 'btn-outline'} btn-sm" onclick="toggleSpacedRevisionDone('${escHtml(r.revKey)}')">
                        ${r.done ? 'Revised ✓' : 'Revise'}
                    </button>
                </div>
            `).join('');
        }
    }

    // Behavioral Insights Mirror
    const insights = computeBehavioralInsights();
    const insBox = document.getElementById('home-insights-list');
    if (insBox) {
        insBox.innerHTML = insights.map(ins => `
            <div class="insight-mini-row tone-${ins.tone}">
                <span class="material-symbols-outlined">${ins.icon}</span>
                <div>
                    <div style="font-size:0.79rem; font-weight:800; color:var(--navy);">${escHtml(ins.title)}</div>
                    <div style="font-size:0.74rem; color:var(--text-secondary); line-height:1.4;">${escHtml(ins.text)}</div>
                </div>
            </div>
        `).join('');
    }

    // Exam Target Countdowns
    const examsBox = document.getElementById('home-exams-container');
    if (examsBox) {
        if (!portalDB.exams || portalDB.exams.length === 0) {
            examsBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <span style="font-size:0.82rem; color:var(--text-secondary); font-weight:600;">
                        No upcoming exam targets added yet. Set target dates for live D-Day countdowns.
                    </span>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openOverlay('exam-modal-overlay')">
                        <span class="material-symbols-outlined">flag</span> + Add Exam Goal
                    </button>
                </div>
            `;
        } else {
            examsBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <span class="mono-pill pill-gold">ACTIVE EXAM TARGET COUNTDOWNS (${portalDB.exams.length})</span>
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
