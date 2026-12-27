/* ==========================================================================
   js/views/monthly-grid.js — Compact True-Calendar Grid with Smooth Animations,
   33% Yellow Passing Tier, Mandatory Compliance Badges & Zero Bar/Tap Clutter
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
    let passedDaysCount = 0;
    let monthGoldStars = 0;
    let monthSilverStars = 0;
    let monthFireStars = 0;
    let monthWhiteStars = 0;
    let monthRunKm = 0;
    let failCount = 0, yellowPassCount = 0, greenGoodCount = 0, eliteGreenCount = 0;

    let cellsHtml = '';

    for (let blank = 0; blank < firstWeekday; blank++) {
        cellsHtml += `<div class="calendar-spacer-cell" aria-hidden="true"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const pct = calculateReportPercentage(dateStr);
        const comp = evaluateMandatoryCompliance(dateStr);
        const rep = portalDB.reports[dateStr] ? ensureReportStructure(portalDB.reports[dateStr]) : null;
        const isTouched = hasDayBeenTouched(dateStr);
        const isToday = dateStr === TODAY_STR;
        const isFuture = dateStr > TODAY_STR;
        const isFrozen = comp.isFrozen;

        let runKm = 0;
        let awQs = 0;
        if (rep) {
            runKm = parseFloat(rep.runningData.runKm || rep.runningData.totalRunDistanceKm) || 0;
            awQs = rep.answerWriting ? (rep.answerWriting.questionCount || 0) : 0;
            monthRunKm += runKm;
        }

        const showData = !(isFuture && !isTouched);
        let cellClass = 'tier-future-neutral';
        let statusTag = '';

        if (isFrozen) {
            cellClass = 'tier-shield-freeze';
            statusTag = `<span class="cal-micro-tag tag-shield">🛡️ Shield</span>`;
        } else if (!showData) {
            cellClass = 'tier-future-neutral';
        } else if (!isTouched && pct === 0 && !isToday) {
            cellClass = 'tier-untouched-past';
        } else if (!comp.allMandatoryUnitsDone) {
            // Even if 80%+, missing Mandatory (Exercise Min 10% incl. Boxing & SC, or P2I 25%) marks incomplete/red
            cellClass = 'tier-red';
            failCount++;
            if (pct > 0) {
                statusTag = `<span class="cal-micro-tag tag-mand-miss" title="Mandatory Activity Incomplete">Mand ✗</span>`;
            }
        } else if (pct < (typeof MINIMUM_PASSING_SCORE === 'number' ? MINIMUM_PASSING_SCORE : 40)) {
            cellClass = 'tier-red';
            failCount++;
        } else if (pct < 60) {
            // 40% to 59% + Mandatory Completed -> Passing Yellow Tier!
            cellClass = 'tier-yellow-pass';
            yellowPassCount++;
            passedDaysCount++;
            statusTag = `<span class="cal-micro-tag tag-pass">Pass ✓</span>`;
        } else if (pct < 90) {
            cellClass = 'tier-light-green';
            greenGoodCount++;
            passedDaysCount++;
            statusTag = `<span class="cal-micro-tag tag-good">Pass ✓</span>`;
        } else {
            cellClass = 'tier-dark-green';
            eliteGreenCount++;
            passedDaysCount++;
        }

        if (showData && (isTouched || pct > 0)) {
            monthTotalPct += pct;
            loggedDaysCount++;
        }

        const starsCount = getStarsForPercentage(pct, dateStr);
        monthGoldStars += starsCount;
        const starsStr = starsCount > 0 ? '★'.repeat(starsCount) : '';
        const silverStar = getDayBoxingSilverStar(dateStr);
        monthSilverStars += silverStar;
        const fireStar = typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(dateStr) : 0;
        monthFireStars += fireStar;
        const whiteStar = typeof getDayWhiteStar === 'function' ? getDayWhiteStar(dateStr) : 0;
        monthWhiteStars += whiteStar;
        const whiteStarCellHtml = (whiteStar && typeof buildWhiteStarLogoSvg === 'function')
            ? `<span class="cell-white-star-dot" title="White Star Emblem — Project Golden Star (30 Min Complete)">${buildWhiteStarLogoSvg(15, true)}</span>`
            : '';

        const extraDots = [];
        if (runKm > 0) extraDots.push(`<span class="cal-meta-dot">${runKm}k</span>`);
        if (awQs > 0) extraDots.push(`<span class="cal-meta-dot">${awQs}Q</span>`);

        cellsHtml += `
            <div class="day-grid-cell ${cellClass} ${isToday ? 'today-cell' : ''}"
                 style="--i:${day};"
                 onclick="openDailyReportModal('${dateStr}')"
                 title="${formatDisplayDate(dateStr)} • Score: ${pct}%">
                <div class="cell-top-date">
                    <span class="cell-day-num">${day}</span>
                    <div class="cell-top-badges">
                        ${starsStr ? `<span class="cell-gold-stars">${starsStr}</span>` : ''}
                        ${silverStar ? `<span class="cell-silver-dot">🥈</span>` : ''}
                        ${fireStar ? `<span class="cell-fire-dot" title="Fire Star Badge (Heavy Workout 50+ Min)">🔥</span>` : ''}
                        ${whiteStarCellHtml}
                        ${isToday ? `<span class="cell-today-pill">TODAY</span>` : ''}
                    </div>
                </div>

                <div class="cell-center-pct">${showData && (isTouched || pct > 0 || isToday) ? `${pct}%` : (showData ? '0%' : '')}</div>

                <div class="cell-footer-row">
                    ${statusTag}
                    ${extraDots.join('')}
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
            <button type="button" class="month-arrow-btn" onclick="shiftMonth(-1)" title="Previous Month">&#8592;</button>
            <select class="month-select-box" onchange="calMonth = parseInt(this.value); renderMonthlyReport(document.getElementById('main-content'))">
                ${MONTH_NAMES.map((m, idx) => `<option value="${idx}" ${idx === calMonth ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <button type="button" class="month-arrow-btn" onclick="shiftMonth(1)" title="Next Month">&#8594;</button>
            <select class="year-select-box" onchange="calYear = parseInt(this.value); renderMonthlyReport(document.getElementById('main-content'))">
                ${[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(yr => `<option value="${yr}" ${yr === calYear ? 'selected' : ''}>${yr}</option>`).join('')}
            </select>
        `;
    }

    const kpiMount = document.getElementById('monthly-kpi-mount');
    if (kpiMount) {
        kpiMount.innerHTML = `
            <div class="month-kpi-card">
                <span class="mk-lbl">Mandatory Passed Days</span>
                <strong class="mk-val" style="color:var(--emerald);">${passedDaysCount} / ${daysInMonth}</strong>
            </div>
            <div class="month-kpi-card">
                <span class="mk-lbl">Monthly Mean Score</span>
                <strong class="mk-val">${avgActive}%</strong>
            </div>
            <div class="month-kpi-card">
                <span class="mk-lbl">Active Logged Days</span>
                <strong class="mk-val">${loggedDaysCount} Days</strong>
            </div>
            <div class="month-kpi-card month-kpi-stars-card">
                <span class="mk-lbl">Stars &amp; Badges Earned</span>
                <div class="mk-badges-row">
                    <span class="mk-badge-chip mk-gold" title="Golden Stars (90% / 94% / 99%+)">★ ${monthGoldStars}</span>
                    <span class="mk-badge-chip mk-silver" title="Silver Medals (Boxing 40m+)">🥈 ${monthSilverStars}</span>
                    <span class="mk-badge-chip mk-fire" title="Fire Badges (Heavy Workout 50m+)">🔥 ${monthFireStars}</span>
                    <span class="mk-badge-chip mk-white" title="White Stars (Project Golden Star — 30 Min Daily Cycle)">${typeof buildWhiteStarLogoSvg === 'function' ? buildWhiteStarLogoSvg(14, true) : '✦'} ${monthWhiteStars}</span>
                </div>
            </div>
            <div class="month-kpi-card">
                <span class="mk-lbl">Monthly Running</span>
                <strong class="mk-val">${monthRunKm.toFixed(1)} KM</strong>
            </div>
        `;
    }

    const legendMount = document.getElementById('monthly-legend-mount');
    if (legendMount) {
        legendMount.innerHTML = `
            <div class="legend-pills-row">
                <span class="legend-dot-pill lp-red"><i></i> &lt;40% or Mandatory Missing (${failCount})</span>
                <span class="legend-dot-pill lp-yellow"><i></i> 40–59% Passed (${yellowPassCount})</span>
                <span class="legend-dot-pill lp-lgreen"><i></i> 60–89% Strong (${greenGoodCount})</span>
                <span class="legend-dot-pill lp-dgreen"><i></i> 90–100% Star Tier (${eliteGreenCount})</span>
            </div>
        `;
    }

    const cellsMount = document.getElementById('monthly-cells-mount');
    if (cellsMount) cellsMount.innerHTML = cellsHtml;
}
