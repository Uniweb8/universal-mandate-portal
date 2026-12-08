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
    setTxt(
        'home-daily-subtext',
        comp.isDayPassed
            ? `Passed Today (${todayPct}% • Mandatory Completed ✓)`
            : `Mandatory: Science (8–9 AM), Parcham (6–9 PM) & Min 33%`
    );
    setTxt('home-weekly-avg-badge', `${weekAvg}%`);
    setTxt('home-month-name-badge', currentMonthShort);

    // Exam Target Countdowns
    const examsBox = document.getElementById('home-exams-container');
    if (examsBox) {
        if (!portalDB.exams || portalDB.exams.length === 0) {
            examsBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <span style="font-size:0.82rem; color:var(--text-secondary); font-weight:600;">
                        Target Examination Countdowns — Set upcoming exam dates to track D-Day countdowns.
                    </span>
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
