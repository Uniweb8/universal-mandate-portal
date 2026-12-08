/* ==========================================================================
   js/views/monthly-grid.js — Rich, Animated Monthly Performance Matrix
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
    const firstWeekday = new Date(calYear, calMonth, 1).getDay(); // 0=Sun .. 6=Sat

    let monthTotalPct = 0;
    let loggedDaysCount = 0;
    let monthGoldStars = 0;
    let monthSilverStars = 0;
    let bestDayPct = 0;
    let monthRunKm = 0;
    let redCount = 0, orangeCount = 0, lightGreenCount = 0, darkGreenCount = 0, neutralFutureCount = 0;

    let cellsHtml = '';

    // Leading calendar alignment blanks (hidden automatically on narrow mobile screens via CSS)
    for (let blank = 0; blank < firstWeekday; blank++) {
        cellsHtml += `<div class="calendar-spacer-cell" aria-hidden="true"></div>`;
    }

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

        // Rich per-day micro-metrics
        const activeSchema = getActiveMandateSchema();
        const isFrozen = Boolean(portalDB.streakFreezes && portalDB.streakFreezes[dateStr]);
        let completedModules = 0;
        let runKm = 0;
        if (rep) {
            const safeRep = ensureReportStructure(rep);
            activeSchema.forEach(u => {
                if (getUnitEarnedPercentage(safeRep, u) > 0) completedModules++;
            });
            runKm = parseFloat(safeRep.runningData.totalRunDistanceKm || safeRep.runningData.runKm) || 0;
            monthRunKm += runKm;
        }

        let cellClass = '';
        let barColor = '#CBD5E1';
        if (isFrozen) {
            cellClass = 'tier-shield-freeze';
            barColor = '#0284C7';
        } else if (isFuture && !isTouched) {
            cellClass = 'tier-future-neutral';
            neutralFutureCount++;
        } else if (pct <= 33) {
            cellClass = 'tier-red';
            barColor = '#E11D48';
            redCount++;
        } else if (pct <= 50) {
            cellClass = 'tier-orange';
            barColor = '#EA580C';
            orangeCount++;
        } else if (pct <= 70) {
            cellClass = 'tier-light-green';
            barColor = '#16A34A';
            lightGreenCount++;
        } else {
            cellClass = 'tier-dark-green';
            barColor = '#0F7B55';
            darkGreenCount++;
        }

        if (!isFuture || isTouched) {
            if (isTouched || pct > 0 || rawPct > 0) {
                monthTotalPct += pct;
                loggedDaysCount++;
                if (pct > bestDayPct) bestDayPct = pct;
            }
        }

        const starsCount = getStarsForPercentage(pct);
        monthGoldStars += starsCount;
        const starsStr = starsCount > 0 ? '★'.repeat(starsCount) : '';
        const silverStar = getDayBoxingSilverStar(dateStr);
        monthSilverStars += silverStar;

        const shortMonth = MONTH_NAMES[calMonth].substring(0, 3);
        const dayPad = String(day).padStart(2, '0');
        const hasWakeup = Boolean(rep && rep.checks && rep.checks['ex_wakeup']);
        const showData = !(isFuture && !isTouched);

        // Build clean compact detail badges inside each grid box
        let metaChipsHtml = '';
        if (showData) {
            const chips = [];
            if (isFrozen) {
                chips.push(`<span class="cell-chip chip-shield">🛡️ Shield</span>`);
            }
            if (completedModules > 0) {
                chips.push(`<span class="cell-chip chip-mod">${completedModules}/${activeSchema.length} Mod</span>`);
            }
            if (runKm > 0) {
                chips.push(`<span class="cell-chip chip-run">${runKm} km</span>`);
            }
            if (penPct > 0) {
                chips.push(`<span class="cell-chip chip-pen">-${penPct}% Pen</span>`);
            }
            if (chips.length > 0) {
                metaChipsHtml = `<div class="cell-chips-row">${chips.join('')}</div>`;
            }
        }

        cellsHtml += `
            <div class="day-grid-cell ${cellClass} ${isToday ? 'today-cell' : ''}"
                 style="--i:${day};"
                 onclick="openDailyReportModal('${dateStr}')">
                <div class="cell-top-date">
                    <span class="cell-day-label">${dayPad} ${shortMonth}</span>
                    <div class="cell-top-badges">
                        ${hasWakeup ? `<span class="cell-5am-dot" title="05:00 AM Dawn Verified">5AM</span>` : ''}
                        ${silverStar ? `<span class="cell-silver-dot" title="40m Boxing Silver Star">🥈</span>` : ''}
                        ${isToday ? `<span class="cell-today-pill">TODAY</span>` : ''}
                    </div>
                </div>

                <div class="cell-score-block">
                    ${starsStr ? `<div class="floating-stars-row">${starsStr}</div>` : ''}
                    <div class="cell-center-pct">${showData ? pct + '%' : '--'}</div>
                    ${showData && penPct > 0 ? `<div class="cell-orig-sub">Earned ${rawPct}%</div>` : ''}
                </div>

                ${showData ? `
                    <div class="cell-mini-bar-track">
                        <div class="cell-mini-bar-fill" style="width:${pct}%; background:${barColor};"></div>
                    </div>
                ` : ''}

                ${metaChipsHtml}

                <div class="cell-bottom-inst" title="${escHtml(inst)}">
                    ${inst ? escHtml(inst) : (showData ? 'Tap to update' : 'Upcoming')}
                </div>
            </div>
        `;
    }

    const avgActive = loggedDaysCount > 0 ? (monthTotalPct / loggedDaysCount).toFixed(1) : '0.0';

    const titleEl = document.getElementById('monthly-title-heading');
    if (titleEl) titleEl.textContent = `${MONTH_NAMES[calMonth]} ${calYear}`;

    const selMount = document.getElementById('monthly-selectors-mount');
    if (selMount) {
        selMount.innerHTML = `
            <button type="button" class="month-arrow-btn" onclick="shiftMonth(-1)" title="Previous Month">&lt;</button>
            <select class="month-select-box" onchange="calMonth = parseInt(this.value); renderMonthlyReport(document.getElementById('main-content'))">
                ${MONTH_NAMES.map((m, idx) => `<option value="${idx}" ${idx === calMonth ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <button type="button" class="month-arrow-btn" onclick="shiftMonth(1)" title="Next Month">&gt;</button>
            <select class="year-select-box" onchange="calYear = parseInt(this.value); renderMonthlyReport(document.getElementById('main-content'))">
                ${[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(yr => `<option value="${yr}" ${yr === calYear ? 'selected' : ''}>${yr}</option>`).join('')}
            </select>
        `;
    }

    // Monthly KPI Summary Cards
    const kpiMount = document.getElementById('monthly-kpi-mount');
    if (kpiMount) {
        kpiMount.innerHTML = `
            <div class="month-kpi-card">
                <span class="mk-lbl">Active Logged Days</span>
                <strong class="mk-val">${loggedDaysCount} / ${daysInMonth}</strong>
            </div>
            <div class="month-kpi-card mk-accent-green">
                <span class="mk-lbl">Mean Net Score</span>
                <strong class="mk-val">${avgActive}%</strong>
            </div>
            <div class="month-kpi-card">
                <span class="mk-lbl">Peak Day Score</span>
                <strong class="mk-val">${bestDayPct}%</strong>
            </div>
            <div class="month-kpi-card">
                <span class="mk-lbl">Month Stars Vault</span>
                <strong class="mk-val">★ ${monthGoldStars} | 🥈 ${monthSilverStars}</strong>
            </div>
            <div class="month-kpi-card">
                <span class="mk-lbl">Month Running Total</span>
                <strong class="mk-val">${monthRunKm.toFixed(1)} km</strong>
            </div>
        `;
    }

    const legendMount = document.getElementById('monthly-legend-mount');
    if (legendMount) {
        legendMount.innerHTML = `
            <div class="legend-pills-row">
                <span class="legend-dot-pill lp-red"><i></i> 0–33%: <b>${redCount}</b></span>
                <span class="legend-dot-pill lp-orange"><i></i> 34–50%: <b>${orangeCount}</b></span>
                <span class="legend-dot-pill lp-lgreen"><i></i> 51–70%: <b>${lightGreenCount}</b></span>
                <span class="legend-dot-pill lp-dgreen"><i></i> 71–100%: <b>${darkGreenCount}</b></span>
                <span class="legend-dot-pill lp-neutral"><i></i> Upcoming: <b>${neutralFutureCount}</b></span>
            </div>
            <span class="muted-inline">Click any day box to inspect or update full telemetry</span>
        `;
    }

    const cellsMount = document.getElementById('monthly-cells-mount');
    if (cellsMount) cellsMount.innerHTML = cellsHtml;
}
