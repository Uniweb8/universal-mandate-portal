/* ==========================================================================
   js/views/monthly-grid.js — Monthly Color-Coded Matrix Controller
   ========================================================================== */

function shiftMonth(delta) {
    calMonth += delta;
    if (calMonth < 0) {
        calMonth = 11;
        calYear--;
    } else if (calMonth > 11) {
        calMonth = 0;
        calYear++;
    }
    renderMonthlyReport(document.getElementById('main-content'));
}

async function renderMonthlyReport(container) {
    await mountViewTemplate(container, 'monthly-grid.html');

    TODAY_STR = getRealTodayStr();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    let monthTotalPct = 0;
    let loggedDaysCount = 0;
    let redCount = 0, orangeCount = 0, lightGreenCount = 0, darkGreenCount = 0, neutralFutureCount = 0;

    let cellsHtml = '';
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const rawPct = calculateRawReportPercentage(dateStr);
        const penPct = calculateMobileScreenPenalty(dateStr);
        const pct = calculateReportPercentage(dateStr);
        const rep = portalDB.reports[dateStr];
        const inst = rep && rep.instruction ? rep.instruction : '';
        const isTouched = hasDayBeenTouched(dateStr);
        const isToday = dateStr === TODAY_STR;
        const isFuture = dateStr > TODAY_STR;

        let cellClass = '';
        if (isFuture && !isTouched) {
            cellClass = 'tier-future-neutral';
            neutralFutureCount++;
        } else if (pct <= 33) {
            cellClass = 'tier-red';
            redCount++;
        } else if (pct <= 50) {
            cellClass = 'tier-orange';
            orangeCount++;
        } else if (pct <= 70) {
            cellClass = 'tier-light-green';
            lightGreenCount++;
        } else {
            cellClass = 'tier-dark-green';
            darkGreenCount++;
        }

        if (!isFuture || isTouched) {
            if (isTouched || pct > 0 || rawPct > 0) {
                monthTotalPct += pct;
                loggedDaysCount++;
            }
        }

        const starsCount = getStarsForPercentage(pct);
        const starsStr = starsCount > 0 ? '★'.repeat(starsCount) : '';
        const silverStar = getDayBoxingSilverStar(dateStr);
        const shortMonth = MONTH_NAMES[calMonth].substring(0, 3);
        const wakeupDot = rep && rep.wakeupLog ? ' • 5AM' : '';

        cellsHtml += `
            <div class="day-grid-cell ${cellClass} ${isToday ? 'today-cell' : ''}" onclick="openDailyReportModal('${dateStr}')">
                <div class="cell-top-date">
                    <span>${day} ${shortMonth}${wakeupDot}</span>
                    ${isToday ? `<span style="color:var(--navy); font-weight:900;">TODAY</span>` : (silverStar ? `<span title="40m Boxing Silver Star">🥈★</span>` : '')}
                </div>
                <div class="floating-stars-row">${starsStr}</div>
                <div class="cell-center-pct">${isFuture && !isTouched ? '--' : pct + '%'}</div>
                ${penPct > 0 ? `<div class="cell-penalty-tag">Orig ${rawPct}% (-${penPct}%)</div>` : ''}
                <div class="cell-bottom-inst" title="${escHtml(inst)}">${inst ? escHtml(inst) : (isFuture && !isTouched ? 'Upcoming' : 'Inspect')}</div>
            </div>
        `;
    }

    const avgActive = loggedDaysCount > 0 ? (monthTotalPct / loggedDaysCount).toFixed(1) : '0.0';

    const titleEl = document.getElementById('monthly-title-heading');
    if (titleEl) titleEl.textContent = `${MONTH_NAMES[calMonth]} ${calYear}`;

    const selMount = document.getElementById('monthly-selectors-mount');
    if (selMount) {
        selMount.innerHTML = `
            <button type="button" class="month-arrow-btn" onclick="shiftMonth(-1)">&lt;</button>
            <select class="month-select-box" onchange="calMonth = parseInt(this.value); renderMonthlyReport(document.getElementById('main-content'))">
                ${MONTH_NAMES.map((m, idx) => `<option value="${idx}" ${idx === calMonth ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <button type="button" class="month-arrow-btn" onclick="shiftMonth(1)">&gt;</button>
            <select class="year-select-box" onchange="calYear = parseInt(this.value); renderMonthlyReport(document.getElementById('main-content'))">
                ${[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(yr => `<option value="${yr}" ${yr === calYear ? 'selected' : ''}>${yr}</option>`).join('')}
            </select>
        `;
    }

    const legendMount = document.getElementById('monthly-legend-mount');
    if (legendMount) {
        legendMount.innerHTML = `
            <div style="display:flex; gap:12px; flex-wrap:wrap;">
                <span style="color:#BE123C;">0–33%: ${redCount}</span>
                <span style="color:#C2410C;">34–50%: ${orangeCount}</span>
                <span style="color:#15803D;">51–70%: ${lightGreenCount}</span>
                <span style="color:#065F46;">71–100%: ${darkGreenCount}</span>
                <span style="color:var(--text-muted);">Upcoming: ${neutralFutureCount}</span>
            </div>
            <div>
                Active Logged: <b>${loggedDaysCount} days</b> &nbsp;|&nbsp; Mean Net Score: <b style="color:var(--emerald);">${avgActive}%</b>
            </div>
        `;
    }

    const cellsMount = document.getElementById('monthly-cells-mount');
    if (cellsMount) cellsMount.innerHTML = cellsHtml;
}
