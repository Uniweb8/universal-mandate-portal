/* ==========================================================================
   js/views/daily-report.js — Simplified Daily Activity Report, Mandatory
   Compliance Alert Panel, Fixed Floating Live Delta HUD, 2-Row Running +
   Optional Walking, Objective Resolution, Answer Writing & 4-Device Screen Log
   ========================================================================== */

let runningDrawerOpenState = {};
let compensationDrawerOpenState = {};
let walkingSectionOpenState = {};
let meditationDrawerOpenState = {};
let boxingDrawerOpenState = {};
let enclosureDrawerOpenState = {};
let hudDeltaTimer = null;
let pgsSprintTimerState = { slot: null, dateStr: null, domScope: 'page', secondsLeft: 900, intervalId: null };

async function renderDailyReportView(container, dateStr) {
    await mountViewTemplate(container, 'daily-report.html');
    const mount = document.getElementById('daily-report-mount') || container;
    renderDailyReportPage(mount, dateStr, false);
}

function openDailyReportModal(dateStr) {
    const titleEl = document.getElementById('overlay-date-title');
    if (titleEl) titleEl.textContent = `Daily Activity Report — ${formatDisplayDate(dateStr)}`;
    const container = document.getElementById('overlay-report-container');
    if (container) renderDailyReportPage(container, dateStr, true);
    openOverlay('date-editor-overlay');
}

function buildMandatoryPanelInnerHtml(comp, domScope) {
    return `
        <div class="mp-head">
            <span class="mono-pill ${comp.isDayPassed ? 'pill-emerald' : 'pill-crimson'}">
                Mandatory Activities
            </span>
            <span class="mp-status-badge ${comp.isDayPassed ? 'mp-pass' : 'mp-pending'}">
                ${comp.isDayPassed ? 'Passed' : 'Pending'}
            </span>
        </div>

        <div class="mp-chips-grid">
            ${comp.unitStatuses.map(u => `
                <button type="button" class="mp-req-box ${u.done ? 'req-ok' : 'req-miss'}" onclick="scrollToReportUnit('${domScope}', '${u.id}')">
                    <span class="mp-req-dot"></span>
                    <span class="mp-req-title">${escHtml(u.label || `${u.num}. ${u.title}`)}</span>
                </button>
            `).join('')}

            <div class="mp-req-box ${comp.min33Met ? 'req-ok' : 'req-miss'}">
                <span class="mp-req-dot"></span>
                <span class="mp-req-title">Minimum Passing Score: ${comp.minThreshold}%</span>
            </div>
        </div>
    `;
}

function buildFloatingHudInnerHtml(dateStr, comp, domScope, deltaVal = 0) {
    const deltaRounded = Math.round(deltaVal * 100) / 100;
    const deltaHtml = deltaRounded !== 0
        ? `<span class="hud-delta-pill ${deltaRounded > 0 ? 'delta-up' : 'delta-down'}">${deltaRounded > 0 ? '+' : ''}${deltaRounded}% ${deltaRounded > 0 ? '▲' : '▼'}</span>`
        : '';

    const pendingChips = [];
    comp.unitStatuses.forEach(u => {
        pendingChips.push(`
            <button type="button" class="hud-mand-chip ${u.done ? 'hmc-ok' : 'hmc-miss'}"
                onclick="scrollToReportUnit('${domScope}', '${u.id}')"
                title="${u.done ? 'Completed' : 'Click to jump to Mandatory Activity'}">
                ${escHtml(u.label || `${u.num}. ${u.title}`)}
            </button>
        `);
    });
    pendingChips.push(`
        <span class="hud-mand-chip ${comp.min33Met ? 'hmc-ok' : 'hmc-miss'}">
            40% Min
        </span>
    `);

    const mobPen = (typeof getMobileScreenPenaltyDetails === 'function')
        ? getMobileScreenPenaltyDetails(dateStr)
        : { active: false, totalMin: 0, genuineMin: 0, wasteMin: 0, penalty: 0, threshold: 60 };
    const mobPenHudTxt = mobPen.penalty > 0 ? `<span class="hud-mand-chip hmc-miss" title="Net Mobile Waste: ${mobPen.wasteMin}m (>60m)">-${mobPen.penalty}% Mob</span>` : '';
    const whiteStarEarned = (typeof getDayWhiteStar === 'function') ? getDayWhiteStar(dateStr) : 0;
    const whiteStarHudHtml = (whiteStarEarned && typeof buildWhiteStarLogoSvg === 'function')
        ? `<span class="hud-mand-chip" style="background:#EFF6FF; color:#0B5ED7; border-color:#93C5FD; display:inline-flex; align-items:center; gap:4px;" title="Project Golden Star Completed (30m) — White Star Earned">${buildWhiteStarLogoSvg(14, true)} White Star</span>`
        : '';

    return `
        <div class="fhud-date">
            <span class="material-symbols-outlined">event</span>
            <span>${formatShortDate(dateStr)}</span>
        </div>
        <div class="fhud-score">
            <strong>${comp.scorePct}%</strong>
            ${deltaHtml}
        </div>
        <div class="fhud-mand-row">
            ${pendingChips.join('')}
            ${mobPenHudTxt}
            ${whiteStarHudHtml}
        </div>
    `;
}

function scrollToReportUnit(domScope, unitId) {
    const el = document.getElementById(`unit-card-${domScope}-${unitId}`);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('unit-pulse-focus');
        setTimeout(() => el.classList.remove('unit-pulse-focus'), 1200);
    }
}

function renderDailyReportPage(container, dateStr, isModal = false, initialDelta = 0) {
    if (!portalDB.reports[dateStr]) {
        portalDB.reports[dateStr] = createBlankReport('');
    }
    const report = ensureReportStructure(portalDB.reports[dateStr]);
    const totalPct = calculateReportPercentage(dateStr);
    const remPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100);
    const comp = evaluateMandatoryCompliance(dateStr);
    const starsCount = getStarsForPercentage(totalPct, dateStr);
    const starsStr = starsCount > 0 ? ' ★'.repeat(starsCount) : '';
    const silverStar = getDayBoxingSilverStar(dateStr);
    const fireStar = typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(dateStr) : 0;
    const whiteStar = typeof getDayWhiteStar === 'function' ? getDayWhiteStar(dateStr) : 0;
    const domScope = isModal ? 'modal' : 'page';

    const activeSchema = getActiveMandateSchema(dateStr);
    const isLocked = isPastDateLocked(dateStr);
    const isFutureDate = dateStr > TODAY_STR;
    const screenWin = (typeof getScreenTimeWindowInfo === 'function')
        ? getScreenTimeWindowInfo(dateStr)
        : { editable: !isLocked, daysAgo: 0, daysLeft: isLocked ? 0 : 5, isFuture: isFutureDate };
    const isFrozen = Boolean(portalDB.streakFreezes && portalDB.streakFreezes[dateStr]);
    const monthFreezesUsed = getMonthlyFreezeCount(dateStr.slice(0, 7));
    const dwTodayMin = (typeof getDeepWorkStats === 'function') ? Math.floor((getDeepWorkStats('today', dateStr).totalSec || 0) / 60) : 0;
    const dwTodayTxt = dwTodayMin > 0 ? ` • Study Timer: ${Math.floor(dwTodayMin / 60)}h ${dwTodayMin % 60}m` : '';

    let html = `
        <!-- FIXED FLOATING LIVE SCORE, DELTA & MANDATORY TRACKER HUD (Always Visible While Scrolling) -->
        <div class="daily-floating-hud no-print" id="daily-floating-hud-${domScope}">
            ${buildFloatingHudInnerHtml(dateStr, comp, domScope, initialDelta)}
        </div>

        ${!isModal ? `
        <div class="view-toolbar no-print">
            <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                <span class="material-symbols-outlined">arrow_back</span> Home
            </button>
            <div class="toolbar-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('subject_code')" title="Open Printable Subject Code of Conduct">
                    <span class="material-symbols-outlined">menu_book</span> Subject Code
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('goals_revision')" title="Synchronized Short/Long-Term Goals & Revision Modules">
                    <span class="material-symbols-outlined">track_changes</span> Goals &amp; Revision
                </button>
                <button type="button" class="btn btn-soft-indigo btn-sm" onclick="openDailyReportAnalyticsPage('${dateStr}')">
                    <span class="material-symbols-outlined">analytics</span> Daily Report Analytics
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openAnswerWritingBoardModal()">
                    <span class="material-symbols-outlined">edit_note</span> Answer Writing Board
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openExerciseStatsModal()">
                    <span class="material-symbols-outlined">monitoring</span> Exercise Analytics
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openScreenTimeStatsModal()">
                    <span class="material-symbols-outlined">devices</span> Screen Analytics
                </button>
                <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                    <span class="material-symbols-outlined">picture_as_pdf</span> Save PDF
                </button>
            </div>
        </div>` : ''}

        <!-- TOP SUMMARY PROGRESS HEADER -->
        <div class="floating-progress-card" style="margin-bottom:14px;">
            <div class="fp-left">
                <div class="fp-title">
                    Daily Activity Completion
                    <span id="fg-stars-${domScope}" style="color:#D97706;">${starsStr}</span>
                    <span id="fg-silver-${domScope}">${silverStar ? ' 🥈' : ''}</span>
                    <span id="fg-fire-${domScope}" title="Fire Star Badge (Heavy Workout 50+ Min)">${fireStar ? ' 🔥' : ''}</span>
                    <span id="fg-white-star-${domScope}" class="fg-white-star-inline" title="White Star Emblem (Project Golden Star — 30 Min Complete)">${(whiteStar && typeof buildWhiteStarLogoSvg === 'function') ? buildWhiteStarLogoSvg(18, true) : ''}</span>
                    ${isFrozen ? '<span class="mono-pill" style="background:#E0F2FE; color:#0284C7; border-color:#7DD3FC; margin-left:6px;">🛡️ Streak Shield</span>' : ''}
                </div>
                <div class="fp-date">${formatDisplayDate(dateStr)}${dateStr === TODAY_STR ? ' (Today)' : ''}${dwTodayTxt}</div>
                <div class="fp-breakdown" id="fg-mandatory-summary-${domScope}">
                    Mandatory Standard: ${comp.isDayPassed ? 'Passed (40%+ & Mandatory Completed ✓)' : `${comp.completedReqCount}/${comp.totalReqCount} Requirements Completed`}
                </div>
            </div>
            <div class="fp-track-wrap">
                <div class="fp-track">
                    <div class="fp-fill" id="fg-bar-fill-${domScope}" style="width:${totalPct}%;"></div>
                </div>
            </div>
            <div class="fp-right">
                <div class="fp-big-pct" id="fg-pct-text-${domScope}">${totalPct}%</div>
                <div class="fp-rem-pct" id="fg-rem-text-${domScope}">${remPct}% Remaining</div>
            </div>
        </div>

        ${isLocked ? `
        <div class="day-lock-banner no-print">
            <div class="dlb-left">
                <span class="material-symbols-outlined">lock</span>
                <div>
                    <strong>Fixed 24-Hour Rule Active — ${isFutureDate ? 'Future Date Locked' : 'Past Report Permanently Sealed'}</strong>
                    <div class="dlb-sub">
                        Only Today's Daily Report (${formatDisplayDate(TODAY_STR)}) can be checked or edited.
                        ${screenWin.editable ? `Multi-Device Screen Time (Section 7) remains editable within its 5-day window (${screenWin.daysLeft} ${screenWin.daysLeft === 1 ? 'day' : 'days'} left).` : 'All activities & bio logs are read-only.'}
                    </div>
                </div>
            </div>
            <button type="button" class="btn btn-gold btn-sm" onclick="changeActiveReportDate('${TODAY_STR}', ${isModal})">
                <span class="material-symbols-outlined">today</span> Open Today's Report
            </button>
        </div>` : ''}

        <!-- DATE SELECTOR, SICK SHIELD, CHECK ALL & RESET DAY (Log 5 AM Button Removed) -->
        <div class="surface-card" style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="field-label" style="margin:0;">Date:</span>
                    <input type="date" value="${dateStr}" class="form-input" style="width:auto; padding:5px 10px;"
                        onchange="changeActiveReportDate(this.value, ${isModal})">
                    ${dateStr !== TODAY_STR ? `<button type="button" class="btn btn-gold btn-sm" onclick="changeActiveReportDate('${TODAY_STR}', ${isModal})">Today</button>` : ''}
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn ${report.warMode && report.warMode.active ? 'btn-gold' : 'btn-outline'} btn-sm" ${isLocked ? 'disabled' : ''} onclick="toggleWarModeForDate('${dateStr}', ${isModal})" title="General Rule: Opposite Reaction &amp; Ego Energy Divert to War Mode (100% Focus)">
                        <span class="material-symbols-outlined">bolt</span>
                        <span>${report.warMode && report.warMode.active ? 'WAR MODE ACTIVE ⚡' : 'War Mode'}</span>
                    </button>
                    <button type="button" class="btn ${isFrozen ? 'btn-soft-indigo' : 'btn-outline'} btn-sm" onclick="toggleStreakFreezeForDate('${dateStr}', ${isModal})" title="Protect active streak during genuine illness or travel (Max 2/month)">
                        <span class="material-symbols-outlined">shield</span>
                        <span>${isFrozen ? 'Shield Active ✓' : `Sick Shield (${2 - monthFreezesUsed}/2)`}</span>
                    </button>
                    <button type="button" class="btn btn-soft-emerald btn-sm" ${isLocked ? 'disabled' : ''} onclick="confirmAndMarkAllUnits('${dateStr}', ${isModal})">
                        <span class="material-symbols-outlined">done_all</span> Check All
                    </button>
                    <button type="button" class="btn btn-danger-outline btn-sm" ${isLocked ? 'disabled' : ''} onclick="deleteDayReport('${dateStr}', ${isModal})">
                        <span class="material-symbols-outlined">restart_alt</span> Reset Day
                    </button>
                </div>
            </div>

            <input type="text" class="form-input" value="${escHtml(report.instruction || '')}" ${isLocked ? 'disabled' : ''}
                placeholder="Daily Focus Summary / Note (optional)..."
                oninput="updateDayInstruction('${dateStr}', this.value)">
        </div>

        ${report.warMode && report.warMode.active ? `
        <div class="surface-card" style="margin-bottom:14px; padding:13px 16px; background:linear-gradient(135deg, #FFFBEB 0%, #EFF6FF 100%); border:1.5px solid #F59E0B; border-left:5px solid #D97706;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                    <span class="mono-pill pill-gold" style="font-size:0.65rem;">⚡ WAR MODE ENGAGED • OPPOSITE REACTION PROTOCOL</span>
                    <div style="font-size:0.88rem; font-weight:800; color:var(--navy); margin-top:4px;">
                        Ego Energy Diverted to 100% Daily Report Execution — Zero Conflict, Unstoppable Output
                    </div>
                    <div style="font-size:0.76rem; color:var(--text-secondary); margin-top:2px;">
                        Trigger Logged: <strong>${escHtml(report.warMode.trigger || 'High-Intensity Focus Surge')}</strong> • Activated ${escHtml(report.warMode.activatedAt || '')}
                    </div>
                </div>
                <button type="button" class="btn btn-outline btn-sm no-print" onclick="renderTab('subject_code')">View Code Rule</button>
            </div>
        </div>` : ''}

        <!-- MANDATORY ACTIVITIES VERIFICATION PANEL -->
        <div class="mandatory-status-panel ${comp.isDayPassed ? 'msp-passed' : (comp.missingUnits.length > 0 ? 'msp-alert' : '')}" id="mandatory-panel-${domScope}">
            ${buildMandatoryPanelInnerHtml(comp, domScope)}
        </div>

        <div class="${isLocked ? 'locked-report-body' : ''}">

        <!-- TOP 3 MORNING PRIORITIES (Uses Existing Persisted report.morningPlan • #5) -->
        ${(() => {
            const mp = Array.isArray(report.morningPlan) && report.morningPlan.length === 3
                ? report.morningPlan
                : [{ text: '', done: false }, { text: '', done: false }, { text: '', done: false }];
            const yStr = getDateOffsetStr(dateStr, -1);
            const yNc = (portalDB.reports && portalDB.reports[yStr] && portalDB.reports[yStr].nightClosure) || {};
            const yWin = (yNc.todayWin || '').trim();
            const yFix = (yNc.tomorrowFix || '').trim();
            return `
            <div class="surface-card" style="margin-bottom:14px; padding:11px 14px; border-left:3px solid var(--blue);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                    <span class="field-label" style="margin:0; color:var(--navy);">🌅 Top 3 Morning Priorities</span>
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${yWin ? `<span class="mono-pill pill-emerald" style="font-size:0.65rem;" title="${escHtml(yWin)}">✅ Winning Habit: ${escHtml(yWin.slice(0, 50))}</span>` : ''}
                        ${yFix ? `<span class="mono-pill pill-crimson" style="font-size:0.65rem;" title="${escHtml(yFix)}">🚫 Quit Mistake: ${escHtml(yFix.slice(0, 50))}</span>` : ''}
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px;">
                    ${mp.map((item, idx) => `
                        <div style="display:flex; align-items:center; gap:6px;">
                            <input type="checkbox" ${item.done ? 'checked' : ''} ${isLocked ? 'disabled' : ''}
                                onchange="updateMorningPlanItem('${dateStr}', ${idx}, 'done', this.checked)" style="width:16px; height:16px; cursor:pointer;">
                            <input type="text" class="form-input" style="padding:5px 9px; font-size:0.78rem; ${item.done ? 'text-decoration:line-through; color:var(--text-muted);' : ''}" ${isLocked ? 'disabled' : ''}
                                placeholder="Priority ${idx + 1}..." value="${escHtml(item.text || '')}"
                                oninput="updateMorningPlanItem('${dateStr}', ${idx}, 'text', this.value)">
                        </div>
                    `).join('')}
                </div>
            </div>`;
        })()}

        <!-- SYNCHRONIZED ACTIVE GOALS STRIP (LINKED TO GOALS & REVISION HUB) -->
        ${(() => {
            const gs = (portalDB && portalDB.goalsSync) ? portalDB.goalsSync : { shortTerm: [], longTerm: [] };
            const activeShort = (gs.shortTerm || []).filter(g => (Number(g.progressPct) || 0) < 100).slice(0, 3);
            const activeLong = (gs.longTerm || []).filter(g => (Number(g.progressPct) || 0) < 100).slice(0, 2);
            const combined = [...activeShort.map(g => ({ ...g, horizon: 'Short-Term' })), ...activeLong.map(g => ({ ...g, horizon: 'Long-Term' }))];
            if (combined.length === 0) {
                return `
                <div class="surface-card no-print" style="margin-bottom:14px; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#F8FBFF;">
                    <span style="font-size:0.77rem; font-weight:700; color:var(--text-secondary);">🎯 Synchronize Short-Term &amp; Long-Term Syllabus Goals with Today's Daily Report</span>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:3px 10px; font-size:0.73rem;" onclick="renderTab('goals_revision')">+ Open Goals &amp; Revision Sync</button>
                </div>`;
            }
            return `
            <div class="surface-card" style="margin-bottom:14px; padding:11px 14px; border-left:3px solid #059669;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                    <span class="field-label" style="margin:0; color:var(--navy);">🎯 Synchronized Active Goals (${combined.length})</span>
                    <button type="button" class="btn btn-outline btn-sm no-print" style="padding:2px 9px; font-size:0.71rem;" onclick="renderTab('goals_revision')">Manage Goals &amp; Revisions →</button>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
                    ${combined.map(g => {
                        const pct = Math.max(0, Math.min(100, Number(g.progressPct) || 0));
                        return `
                        <div style="border:1px solid var(--border-light); border-radius:9px; padding:7px 10px; background:var(--bg-subtle);">
                            <div style="display:flex; justify-content:space-between; font-size:0.72rem; font-weight:800; color:var(--navy);">
                                <span>${escHtml(g.title)}</span>
                                <span style="color:#059669;">${pct}%</span>
                            </div>
                            <div style="height:5px; background:#E2E8F0; border-radius:999px; overflow:hidden; margin-top:5px;">
                                <div style="width:${pct}%; height:100%; background:#059669;"></div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>`;
        })()}
    `;

    const bio = report.bioAudit;

    // RENDER 1 SUPPLEMENTARY MODULE (TOP) + 5 LOCKED STUDY MODULES (1 TO 5)
    html += `<div class="admin-section-label" style="margin:6px 0 8px 2px;">Supplementary Module (1) — 15% (Mandatory)</div>`;

    activeSchema.forEach(unit => {
        const earned = getUnitEarnedPercentage(report, unit, dateStr);
        const isFull = Math.abs(earned - unit.weight) < 0.02;
        const unitTopicVal = (report.unitNotes && report.unitNotes[unit.id]) ? report.unitNotes[unit.id] : '';

        // SUPPLEMENTARY MODULE 1: EXERCISE & HEALTH (15% — Min 10% Mandatory incl. Boxing 5% & Self Control 1%)
        if (unit.type === 'exercise_complex') {
            const rData = report.runningData || {};
            const runKmVal = rData.runKm !== '' && rData.runKm !== undefined ? rData.runKm : (rData.totalRunDistanceKm || '');
            const runEarned = getRunningCapEarnedWeight(report, dateStr);
            const runDirect = typeof getRunningDirectEarnedWeight === 'function' ? getRunningDirectEarnedWeight(report) : 0;
            const compInfo = typeof getHeavyWorkoutEarnedInfo === 'function' ? getHeavyWorkoutEarnedInfo(report.heavyWorkoutMinutes, dateStr) : { weight: 0, fireStar: 0 };
            const isLegacyCompCap = Boolean(typeof SCHEMA_V8_4_EFFECTIVE_DATE === 'string' && dateStr < SCHEMA_V8_4_EFFECTIVE_DATE);
            const compMaxLabel = isLegacyCompCap ? '4%' : '5%';
            const compTiers = (typeof getHeavyWorkoutTiersForDate === 'function')
                ? getHeavyWorkoutTiersForDate(dateStr)
                : (typeof HEAVY_WORKOUT_TIERS !== 'undefined' ? HEAVY_WORKOUT_TIERS : []);
            const hasWalk = Boolean(walkingSectionOpenState[dateStr] || rData.walkEnabled || parseFloat(rData.walkKm) > 0);
            const boxInfo = getBoxingEarnedInfo(report.boxingMinutes);
            const exBypassId = (report.rewardBypasses && report.rewardBypasses.exerciseSubId) || '';
            const boxEarned = getExerciseSubItemEarnedWeight(report, { id: 'ex_boxing', weight: 5.0 }, dateStr);
            const boxingDone = boxEarned >= 4.99 || exBypassId === 'ex_boxing';
            const selfCtrlDone = Boolean(bio && bio.selfControl === 'YES') || exBypassId === 'ex_self_control';
            const exMinMet = (earned >= ((typeof MANDATORY_EXERCISE_MIN_WEIGHT === 'number' ? MANDATORY_EXERCISE_MIN_WEIGHT : 10) - 0.01)) && boxingDone && selfCtrlDone;

            const runSummaryText = buildRunningSummaryText(report, dateStr);

            const medEarned = getExerciseSubItemEarnedWeight(report, { id: 'ex_meditation', weight: 4.0 }, dateStr);
            const medLabel = report.meditationMinutes !== '' ? `${report.meditationMinutes} Min (${medEarned}%)` : 'Click to enter Meditation minutes (20 Min = 4% Full)';

            const boxLabel = report.boxingMinutes !== ''
                ? `${report.boxingMinutes} Min (${boxInfo.weight}%${boxInfo.silverStar ? ' + Silver Star 🥈' : ''})`
                : 'Click to enter Boxing minutes (20 Min = 5% Full)';

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : (!exMinMet ? 'mandatory-pending-card' : '')}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleGroupMaster('${dateStr}', 'exercise', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                <span class="mono-pill ${exMinMet ? 'pill-emerald' : 'pill-crimson'}" id="ex-mand-pill-${domScope}" style="font-size:0.64rem;">MANDATORY • MIN 10% (INCL. BOXING 5% &amp; SELF CONTROL 1%)</span>
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                            </div>
                            <p>${escHtml(unit.subtitle)}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="sub-grid-2col">
                        ${unit.subItems.map(sub => {
                            const subEarned = getExerciseSubItemEarnedWeight(report, sub, dateStr);
                            const checked = subEarned > 0;

                            if (sub.isRunningSpecial) {
                                const isDrawerOpen = !!runningDrawerOpenState[dateStr];
                                const isCompOpen = !!compensationDrawerOpenState[dateStr];
                                const compActive = compInfo.weight > 0 && runDirect < 5.0;
                                const isRunningCompletedFull = runDirect >= 5.0;
                                return `
                                <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1; flex-wrap:wrap;" onclick="handleRunningRowClick('${dateStr}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}">
                                            <span class="material-symbols-outlined">check</span>
                                        </div>
                                        <div>
                                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                                <span>Running</span>
                                                ${exBypassId === 'ex_running' ? `<span class="mono-pill comp-fire-pill" style="font-size:0.6rem; padding:1px 7px;">🔥 Bypassed (6 🔥)</span>` : ''}
                                            </div>
                                            <div id="running-summary-subtext-${domScope}" style="font-size:0.73rem; color:var(--blue); font-weight:700;">${escHtml(runSummaryText)}</div>
                                        </div>
                                    </div>
                                    <div style="display:flex; align-items:center; gap:8px; margin-left:auto; flex-shrink:0;">
                                        <button type="button" id="compensation-btn-${domScope}"
                                            class="comp-trigger-btn ${compActive ? 'comp-active' : (isCompOpen ? 'comp-open' : '')}"
                                            onclick="event.stopPropagation(); toggleCompensationDrawer('${dateStr}', ${isModal})"
                                            title="If Running is not completed, click Compensation for Heavy Workout / Gym Full Body Exercise (Max ${compMaxLabel} • 50m+ = Fire Star 🔥)">
                                            <span class="material-symbols-outlined">fitness_center</span>
                                            <span>Compensation${compActive ? ` (${compInfo.weight}%${compInfo.fireStar ? ' 🔥' : ''})` : ''}</span>
                                        </button>
                                        <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                    </div>
                                </div>

                                <div class="exercise-sub-drawer comp-drawer ${isCompOpen ? 'open' : ''}" id="compensation-drawer-${domScope}">
                                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                            <strong style="font-size:0.84rem; color:var(--navy);">Heavy Workout / Gym Full Body Exercise</strong>
                                            <span class="mono-pill pill-gold" style="font-size:0.62rem;">${isLegacyCompCap ? 'COMPENSATION • MAX 4% (1% RESERVED FOR RUNNING)' : 'COMPENSATION • MAX 5% (FULL RUNNING REPLACEMENT)'}</span>
                                        </div>
                                        <span id="comp-fire-pill-${domScope}" class="mono-pill comp-fire-pill" style="font-size:0.66rem; display:${compInfo.fireStar && !isRunningCompletedFull ? 'inline-flex' : 'none'};">🔥 Fire Star Badge Earned (+1 Reward)</span>
                                    </div>
                                    <div id="comp-running-note-${domScope}" class="comp-running-done-note" style="display:${isRunningCompletedFull ? 'flex' : 'none'};">
                                        <span>Running (5.0% Full) is already completed today. Compensation (Max ${compMaxLabel}) applies only when Running is not completed.</span>
                                        <button type="button" class="btn btn-outline btn-sm" onclick="clearRunningData('${dateStr}', ${isModal})">Clear Running</button>
                                    </div>
                                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                                        <input type="number" id="comp-minutes-input-${domScope}" min="0" max="240" class="form-input" style="max-width:160px;" placeholder="Enter Minutes..."
                                            value="${escHtml(report.heavyWorkoutMinutes || '')}" ${isRunningCompletedFull ? 'disabled' : ''}
                                            oninput="selectHeavyWorkoutMinutes('${dateStr}', this.value, ${isModal}, true)">
                                        <span class="muted-inline">${isLegacyCompCap ? '20m = 2% • 30m = 3% • 40m = 4% Max • 50m+ = 4% + Fire Star Badge 🔥' : '20m = 2% • 30m = 3% • 40m = 4% • 50m+ = 5% Max + Fire Star Badge 🔥'}</span>
                                    </div>
                                    <div class="chip-row">
                                        ${compTiers.map(t => `
                                            <span class="select-chip ${String(report.heavyWorkoutMinutes) === t.min ? 'active' : ''} ${isRunningCompletedFull ? 'chip-disabled' : ''}"
                                                onclick="${isRunningCompletedFull ? `showToast('Running 5% is already completed. Clear Running to use Compensation.')` : `selectHeavyWorkoutMinutes('${dateStr}', '${t.min}', ${isModal}, false)`}">${t.label}</span>
                                        `).join('')}
                                    </div>
                                </div>

                                <div class="running-mode-drawer ${isDrawerOpen ? 'open' : ''}" id="running-drawer-${domScope}">
                                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                                        <span class="mono-pill">1 KM = 2% &nbsp;•&nbsp; 2 KM = 3.5% &nbsp;•&nbsp; 3+ KM = 5% Full</span>
                                        <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                            <button type="button" class="btn ${hasWalk ? 'btn-soft-indigo' : 'btn-outline'} btn-sm" onclick="toggleWalkingInsideRunning('${dateStr}', ${isModal})">
                                                <span class="material-symbols-outlined">directions_walk</span>
                                                <span>${hasWalk ? 'Walking Active' : '+ Walking (Optional)'}</span>
                                            </button>
                                            <button type="button" class="btn btn-outline btn-sm" onclick="openExerciseStatsModal()">Analytics</button>
                                            <button type="button" class="btn btn-danger-outline btn-sm" onclick="clearRunningData('${dateStr}', ${isModal})">Clear</button>
                                        </div>
                                    </div>

                                    <!-- ROW 1: TOTAL RUNNING KM + TOTAL RUNNING TIME -->
                                    <div class="run-two-col-row">
                                        <div>
                                            <label class="field-label">Total Running Distance (KM) *</label>
                                            <input type="number" step="0.01" min="0" id="rm-run-input-${domScope}" class="form-input" placeholder="e.g., 3.5 or 5.0 KM"
                                                value="${escHtml(runKmVal)}" oninput="autoSyncTotalRunningDistance('${dateStr}', this.value, ${isModal})">
                                        </div>
                                        <div>
                                            <label class="field-label">Total Running Time (Minutes : Seconds)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" class="form-input" placeholder="Minutes" value="${escHtml(rData.totalRunTimeMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'totalRunTimeMin', this.value, ${isModal})">
                                                <input type="number" min="0" max="59" class="form-input" placeholder="Seconds" value="${escHtml(rData.totalRunTimeSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'totalRunTimeSec', this.value, ${isModal})">
                                            </div>
                                        </div>
                                    </div>

                                    <!-- ROW 2: 1.6 KM TIME + 5 KM TIME -->
                                    <div class="run-two-col-row" style="margin-top:10px;">
                                        <div>
                                            <label class="field-label">1.6 KM Split Time (Minutes : Seconds)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" class="form-input" placeholder="Minutes" value="${escHtml(rData.run16KmMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run16KmMin', this.value, ${isModal})">
                                                <input type="number" min="0" max="59" class="form-input" placeholder="Seconds" value="${escHtml(rData.run16KmSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run16KmSec', this.value, ${isModal})">
                                            </div>
                                        </div>
                                        <div>
                                            <label class="field-label">5 KM Split Time (Minutes : Seconds)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" class="form-input" placeholder="Minutes" value="${escHtml(rData.run5KmMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run5KmMin', this.value, ${isModal})">
                                                <input type="number" min="0" max="59" class="form-input" placeholder="Seconds" value="${escHtml(rData.run5KmSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run5KmSec', this.value, ${isModal})">
                                            </div>
                                        </div>
                                    </div>

                                    <!-- SEPARATE OPTIONAL WALKING SUB-BOX -->
                                    <div class="walking-optional-box ${hasWalk ? 'open' : ''}" id="walking-subbox-${domScope}">
                                        <div class="field-label" style="color:var(--blue); margin-bottom:6px;">Optional Walking Log (Tracked in Exercise Analytics)</div>
                                        <div class="run-two-col-row">
                                            <div>
                                                <label class="field-label">Walking Distance (KM)</label>
                                                <input type="number" step="0.01" min="0" class="form-input" placeholder="e.g., 2.0 KM"
                                                    value="${escHtml(rData.walkKm || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'walkKm', this.value, ${isModal})">
                                            </div>
                                            <div>
                                                <label class="field-label">Walking Time (Minutes : Seconds)</label>
                                                <div class="time-pair-box">
                                                    <input type="number" min="0" class="form-input" placeholder="Minutes" value="${escHtml(rData.walkTimeMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'walkTimeMin', this.value, ${isModal})">
                                                    <input type="number" min="0" max="59" class="form-input" placeholder="Seconds" value="${escHtml(rData.walkTimeSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'walkTimeSec', this.value, ${isModal})">
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div style="margin-top:10px; display:flex; justify-content:flex-end;">
                                        <button type="button" class="btn btn-emerald btn-sm" onclick="submitRunningModule('${dateStr}', ${isModal})">Save Running &amp; Walking</button>
                                    </div>
                                </div>`;
                            }

                            if (sub.isMeditationSpecial) {
                                const isMedOpen = !!meditationDrawerOpenState[dateStr];
                                return `
                                <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1;" onclick="toggleMeditationDrawer('${dateStr}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                        <div>
                                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                                <span>Meditation</span>
                                                ${exBypassId === 'ex_meditation' ? `<span class="mono-pill comp-fire-pill" style="font-size:0.6rem; padding:1px 7px;">🔥 Bypassed (6 🔥)</span>` : ''}
                                            </div>
                                            <div id="meditation-summary-subtext-${domScope}" style="font-size:0.72rem; color:var(--text-secondary);">${escHtml(medLabel)}</div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                </div>
                                <div class="exercise-sub-drawer ${isMedOpen ? 'open' : ''}" id="meditation-drawer-${domScope}">
                                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                                        <input type="number" min="0" max="180" class="form-input" style="max-width:160px;" placeholder="Enter Minutes..."
                                            value="${escHtml(report.meditationMinutes || '')}" oninput="selectMeditationMinutes('${dateStr}', this.value, ${isModal}, true)">
                                        <span class="muted-inline">Or quick select:</span>
                                    </div>
                                    <div class="chip-row">
                                        ${MEDITATION_TIERS.map(t => `
                                            <span class="select-chip ${String(report.meditationMinutes) === t.min ? 'active' : ''}"
                                                onclick="selectMeditationMinutes('${dateStr}', '${t.min}', ${isModal}, false)">${t.label}</span>
                                        `).join('')}
                                    </div>
                                </div>`;
                            }

                            if (sub.isBoxingSpecial) {
                                const isBoxOpen = !!boxingDrawerOpenState[dateStr];
                                const boxMet20 = parseFloat(report.boxingMinutes) >= (typeof MANDATORY_BOXING_MIN === 'number' ? MANDATORY_BOXING_MIN : 20);
                                return `
                                <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1;" onclick="toggleBoxingDrawer('${dateStr}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                        <div>
                                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                                <span>Boxing (20 Min • 5%)</span>
                                                <span class="mono-pill ${boxMet20 || boxingDone ? 'pill-emerald' : 'pill-crimson'}" id="box-mand-pill-${domScope}" style="font-size:0.62rem; padding:1px 7px;">MANDATORY • 5%</span>
                                                ${exBypassId === 'ex_boxing' ? `<span class="mono-pill comp-fire-pill" style="font-size:0.6rem; padding:1px 7px;">🔥 Bypassed (6 🔥)</span>` : ''}
                                            </div>
                                            <div id="boxing-summary-subtext-${domScope}" style="font-size:0.72rem; color:var(--text-secondary);">${escHtml(boxLabel)}</div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                </div>
                                <div class="exercise-sub-drawer ${isBoxOpen ? 'open' : ''}" id="boxing-drawer-${domScope}">
                                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                                        <input type="number" min="0" max="180" class="form-input" style="max-width:160px;" placeholder="Enter Minutes..."
                                            value="${escHtml(report.boxingMinutes || '')}" oninput="selectBoxingMinutes('${dateStr}', this.value, ${isModal}, true)">
                                        <span class="muted-inline">20m = 5% Full • 40m+ earns Silver Star 🥈</span>
                                    </div>
                                    <div class="chip-row">
                                        ${BOXING_TIERS.map(t => `
                                            <span class="select-chip ${String(report.boxingMinutes) === t.min ? 'active' : ''}"
                                                onclick="selectBoxingMinutes('${dateStr}', '${t.min}', ${isModal}, false)">${t.label}</span>
                                        `).join('')}
                                    </div>
                                </div>`;
                            }

                            if (sub.isSelfControlSpecial) {
                                const scBypassed = exBypassId === 'ex_self_control';
                                const scYes = bio.selfControl === 'YES' || scBypassed;
                                const scNo = bio.selfControl === 'NO' && !scBypassed;
                                const scLocked = scYes || scNo;
                                const scDisabledAttr = (scLocked || isLocked) ? 'disabled' : '';
                                return `
                                <div class="sub-item-row ${scYes ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1; flex-wrap:wrap; gap:10px; cursor:default;">
                                    <div class="sub-item-name" style="cursor:${scLocked || isLocked ? 'default' : 'pointer'};" ${(!scLocked && !isLocked) ? `onclick="requestSelfControlConfirmation('${dateStr}', 'YES', '${domScope}')"` : ''}>
                                        <div class="mandate-checkbox ${scYes ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                        <div>
                                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                                <span>Self Control (1%)</span>
                                                <span class="mono-pill ${scYes ? 'pill-emerald' : 'pill-crimson'}" id="sc-mand-pill-${domScope}" style="font-size:0.62rem; padding:1px 7px;">MANDATORY • 1%</span>
                                                ${scBypassed
                                                    ? `<span class="mono-pill comp-fire-pill" style="font-size:0.6rem; padding:1px 7px;">🔥 Bypassed (6 🔥)</span>`
                                                    : (scLocked
                                                        ? `<span class="mono-pill" style="font-size:0.61rem; padding:1px 7px; background:#F1F5F9; color:#334155; border-color:#CBD5E1;">🔒 LOCKED (ONE-TIME)</span>`
                                                        : `<span class="mono-pill" style="font-size:0.61rem; padding:1px 7px; background:#FEF3C7; color:#B45309; border-color:#FCD34D;">ONE-TIME CHOICE</span>`)}
                                            </div>
                                            <div style="font-size:0.72rem; color:var(--text-secondary);">Zero Shorts + Zero Porn + Zero Group Fights + 7 hrs Sleep (Full Day)</div>
                                        </div>
                                    </div>
                                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-left:auto;">
                                        <button type="button" class="select-chip ${scYes ? 'active-green' : ''}" style="padding:5px 12px; font-size:0.76rem; ${scLocked && !scYes ? 'opacity:0.45; cursor:not-allowed;' : ''}" ${scDisabledAttr}
                                            onclick="requestSelfControlConfirmation('${dateStr}', 'YES', '${domScope}')">Yes (Maintained) • +1%</button>
                                        <button type="button" class="select-chip ${scNo ? 'active-red' : ''}" style="padding:5px 12px; font-size:0.76rem; ${scLocked && !scNo ? 'opacity:0.45; cursor:not-allowed;' : ''}" ${scDisabledAttr}
                                            onclick="requestSelfControlConfirmation('${dateStr}', 'NO', '${domScope}')">No • 0%</button>
                                        <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}%</span>
                                    </div>
                                </div>`;
                            }

                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                    <span>${escHtml(sub.name)}</span>
                                </div>
                                <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>

                    <div class="topic-entry-bar">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input" placeholder="Exercise &amp; health note or focus..."
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                    </div>
                </div>
            </div>

            <div class="admin-section-label" style="margin:14px 0 8px 2px;">${(() => {
                const studyCount = activeSchema.filter(u => u.group === 'study').length;
                const studyHrs = (typeof SCHEMA_V8_4_EFFECTIVE_DATE === 'string' && dateStr >= SCHEMA_V8_4_EFFECTIVE_DATE)
                    ? '~13 hrs'
                    : (typeof SCHEMA_V8_EFFECTIVE_DATE === 'string' && dateStr < SCHEMA_V8_EFFECTIVE_DATE ? '~9 hrs 45 min' : '~11 hrs 50 min');
                return `Study Modules (1 to ${studyCount}) — 85% (Pure Study ${studyHrs} • Min Pass: 40%)`;
            })()}</div>`;
        }

        // STRUCTURED MULTI-SECTION STUDY MODULES (SCR / Sub-items Checklist)
        else if (unit.type === 'subitems_checklist') {
            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''} ${unit.mandatory && !isFull ? 'mandatory-pending-card' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${unit.mandatory ? `<span class="mono-pill ${isFull ? 'pill-emerald' : 'pill-crimson'}" style="font-size:0.64rem;">MANDATORY • FLOOR RULE</span>` : ''}
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem;">★ Bypassed (${report.rewardBypasses.studyCostGold}★${report.rewardBypasses.studyCostSilver ? `+${report.rewardBypasses.studyCostSilver}🥈` : ''})</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                                ${(() => {
                                    const tm = getModuleTimerMinForDate(dateStr, unit.id);
                                    return tm > 0 ? `<span class="mono-pill pill-emerald" style="font-size:0.63rem;">⏱ Timer: ${tm}m</span>` : '';
                                })()}
                            </div>
                            <p>${escHtml(unit.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="sub-grid-2col" style="grid-template-columns:1fr;">
                        ${(unit.subItems || []).map(sub => {
                            const checked = !!report.checks[sub.id];
                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}">
                                        <span class="material-symbols-outlined">check</span>
                                    </div>
                                    <div>
                                        <div>${escHtml(sub.name)}</div>
                                        ${sub.time ? `<div style="font-size:0.71rem; color:var(--text-muted); font-weight:600;">Target Time: ${escHtml(sub.time)}</div>` : ''}
                                    </div>
                                </div>
                                <span class="sub-weight">${sub.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>
                    <div class="topic-entry-bar" style="margin-top:10px;">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter topic covered...')}"
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // V8.4 MODULE 02: CSAT (8% • Rotating Math / Reasoning SCR + Alternate Subject Practice)
        else if (unit.type === 'csat_rotating') {
            const FULL_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const dow = new Date(dateStr + 'T00:00:00').getDay();
            const dayName = FULL_DAY_NAMES[dow] || '';
            const isViewingToday = (dateStr === TODAY_STR);
            const tracks = unit.tracks || [];
            const activeTrack = tracks.find(t => Array.isArray(t.scheduleDays) && t.scheduleDays.includes(dow)) || tracks[0];

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem;">★ Bypassed</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                                ${(() => {
                                    const tm = getModuleTimerMinForDate(dateStr, unit.id);
                                    return tm > 0 ? `<span class="mono-pill pill-emerald" style="font-size:0.63rem;">⏱ Timer: ${tm}m</span>` : '';
                                })()}
                            </div>
                            <p>${escHtml(unit.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                        <span class="mono-pill" style="font-size:0.68rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">
                            ${isViewingToday ? `Today is ${dayName}` : `Selected Day: ${dayName}`} • Active Track: <strong>${escHtml(activeTrack ? activeTrack.name : '')} SCR + ${escHtml(activeTrack && activeTrack.altPractice ? activeTrack.altPractice.name : '')}</strong>
                        </span>
                    </div>

                    <div class="sub-grid-2col" style="align-items:start;">
                        ${tracks.map(track => {
                            const isScheduledToday = Array.isArray(track.scheduleDays) && track.scheduleDays.includes(dow);
                            const trackEarned = typeof getCsatTrackEarnedPercentage === 'function' ? getCsatTrackEarnedPercentage(report, track) : 0;
                            const trackFull = Math.abs(trackEarned - (track.weight || 8)) < 0.02;
                            const activeBadgeText = isViewingToday ? `TODAY • ${dayName.toUpperCase()}` : `${dayName.toUpperCase()} • SCHEDULED`;
                            return `
                            <div class="ma-track-card ${isScheduledToday ? 'ma-track-today' : ''} ${trackFull ? 'ma-track-complete' : ''}" id="csat-track-${domScope}-${track.id}" style="padding:10px;">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; cursor:pointer;"
                                     onclick="toggleCsatTrackAll('${dateStr}', '${unit.id}', '${track.id}', ${isModal})">
                                    <div>
                                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                            <strong style="font-size:0.84rem; color:var(--navy);">${escHtml(track.name)}</strong>
                                            ${isScheduledToday ? `<span class="mono-pill pill-emerald" style="font-size:0.6rem; padding:1px 7px;">${escHtml(activeBadgeText)}</span>` : ''}
                                        </div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); font-weight:600; margin-top:2px;">${escHtml(track.scheduleLabel || '')}</div>
                                    </div>
                                    <span class="mono-pill ${trackFull ? 'pill-emerald' : ''}" id="csat-track-w-${domScope}-${track.id}" style="font-size:0.66rem; flex-shrink:0;">${trackEarned}% / ${track.weight}%</span>
                                </div>

                                <div style="font-size:0.67rem; font-weight:800; color:var(--text-muted); letter-spacing:0.04em; text-transform:uppercase; margin-bottom:5px;">Standard Class Rule (1 hr)</div>
                                <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:8px;">
                                    ${(track.scrItems || []).map(item => {
                                        const checked = !!report.checks[item.id];
                                        return `
                                        <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${item.id}" style="padding:6px 9px;"
                                             onclick="toggleCheckItem('${dateStr}', '${item.id}', ${isModal})">
                                            <div class="sub-item-name">
                                                <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${item.id}">
                                                    <span class="material-symbols-outlined">check</span>
                                                </div>
                                                <span style="font-size:0.8rem;">${escHtml(item.name)}</span>
                                            </div>
                                            <span class="sub-weight" style="font-size:0.74rem;">${item.weight}%</span>
                                        </div>`;
                                    }).join('')}
                                </div>

                                ${track.altPractice ? (() => {
                                    const hw = track.altPractice;
                                    const hwChecked = !!report.checks[hw.id];
                                    return `
                                    <div style="font-size:0.67rem; font-weight:800; color:var(--blue); letter-spacing:0.04em; text-transform:uppercase; margin-bottom:5px;">Alternate Subject Practice (${escHtml(hw.time || '30 min')})</div>
                                    <div class="sub-item-row ma-hw-subrow ${hwChecked ? 'checked-row' : ''}" id="sub-row-${domScope}-${hw.id}" style="padding:7px 9px;"
                                         onclick="toggleCheckItem('${dateStr}', '${hw.id}', ${isModal})">
                                        <div class="sub-item-name">
                                            <span class="ma-hw-branch" aria-hidden="true">↳</span>
                                            <div class="mandate-checkbox ${hwChecked ? 'checked' : ''}" id="sub-cb-${domScope}-${hw.id}">
                                                <span class="material-symbols-outlined">check</span>
                                            </div>
                                            <span style="font-size:0.8rem; font-weight:700;">${escHtml(hw.name)}</span>
                                        </div>
                                        <span class="sub-weight" style="font-size:0.74rem;">${hw.weight}%</span>
                                    </div>`;
                                })() : ''}
                            </div>`;
                        }).join('')}
                    </div>

                    <div class="topic-entry-bar" style="margin-top:10px;">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter CSAT topic...')}"
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // V8.4 MODULE 04: CSE P2I (20% MANDATORY • Grouped Foundation Class-1 & Class-2 with SCR)
        else if (unit.type === 'grouped_sections') {
            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''} ${unit.mandatory && !isFull ? 'mandatory-pending-card' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${unit.mandatory ? `<span class="mono-pill ${isFull ? 'pill-emerald' : 'pill-crimson'}" style="font-size:0.64rem;">MANDATORY • FLOOR RULE</span>` : ''}
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem;">★ Bypassed</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                                ${(() => {
                                    const tm = getModuleTimerMinForDate(dateStr, unit.id);
                                    return tm > 0 ? `<span class="mono-pill pill-emerald" style="font-size:0.63rem;">⏱ Timer: ${tm}m</span>` : '';
                                })()}
                            </div>
                            <p>${escHtml(unit.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="objective-two-sections">
                        ${(unit.sections || []).map((sec, sIdx) => {
                            let secEarned = 0;
                            (sec.subItems || []).forEach(s => { if (report.checks[s.id]) secEarned += s.weight; });
                            secEarned = Math.round(secEarned * 100) / 100;
                            const secFull = Math.abs(secEarned - sec.weight) < 0.02;
                            return `
                            <div class="obj-section-box" id="grp-sec-${domScope}-${sec.id}">
                                <div class="obj-sec-title" style="display:flex; justify-content:space-between; align-items:center; gap:6px; cursor:pointer;"
                                     onclick="toggleGroupedSectionAll('${dateStr}', '${unit.id}', '${sec.id}', ${isModal})">
                                    <span>${sIdx + 1}. ${escHtml(sec.title)} ${sec.time ? `(${escHtml(sec.time)})` : ''}</span>
                                    <span class="mono-pill ${secFull ? 'pill-emerald' : ''}" id="grp-sec-w-${domScope}-${sec.id}" style="font-size:0.64rem;">${secEarned}% / ${sec.weight}%</span>
                                </div>
                                <div style="font-size:0.66rem; font-weight:700; color:var(--text-muted); margin-bottom:6px;">Standard Class Rule (SCR)</div>
                                <div class="obj-items-stack">
                                    ${(sec.subItems || []).map(item => {
                                        const checked = !!report.checks[item.id];
                                        return `
                                        <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${item.id}" onclick="toggleCheckItem('${dateStr}', '${item.id}', ${isModal})">
                                            <div class="sub-item-name">
                                                <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${item.id}"><span class="material-symbols-outlined">check</span></div>
                                                <span>${escHtml(item.name)}</span>
                                            </div>
                                            <span class="sub-weight">${item.weight}%</span>
                                        </div>`;
                                    }).join('')}
                                </div>
                            </div>`;
                        }).join('')}
                    </div>

                    <div class="topic-entry-bar" style="margin-top:10px;">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter CSE Foundation Class-1 & Class-2 topics...')}"
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // MODULE 05: MATHEMATICAL APTITUDE (8% = 7% Main + 1% Alt. Homework) AND GENERAL SCIENCE (7%) = 15%
        else if (unit.type === 'math_science_combo') {
            const FULL_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const dow = new Date(dateStr + 'T00:00:00').getDay(); // 0=Sun, 1=Mon..6=Sat
            const dayName = FULL_DAY_NAMES[dow] || '';
            const isViewingToday = (dateStr === TODAY_STR);
            const isMathDay = [0, 1, 3, 5].includes(dow);
            const scheduledLabel = isMathDay
                ? 'Mathematics (7%) + Reasoning Homework (1%)'
                : 'Reasoning (7%) + Mathematics Homework (1%)';

            const maCfg = unit.mathAptitude || { weight: 8.0, time: '~45–60 min', items: [] };
            const maItems = maCfg.items || [];
            const maEarned = (typeof getMathAptitudeEarnedPercentage === 'function')
                ? getMathAptitudeEarnedPercentage(report, maCfg)
                : 0;

            const sciCfg = unit.scienceItem || { id: 'sci_general', name: 'General Science (Lecture / Revision)', time: '~45–60 min', weight: 7.0 };
            const sciChecked = report.checks[sciCfg.id] === true
                || (report.checks[sciCfg.id] === undefined && (report.checks['unit_2_science'] === true || isLegacyUnitCompleted(report, 'unit_2_science')));

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem; margin-top:2px;">★ Bypassed (${report.rewardBypasses.studyCostGold}★${report.rewardBypasses.studyCostSilver ? `+${report.rewardBypasses.studyCostSilver}🥈` : ''})</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                            </div>
                            <p>${escHtml(unit.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <!-- PART A: MATHEMATICAL APTITUDE (8%: 7% MAIN + 1% ALTERNATING HOMEWORK SUB-COLUMN) -->
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <span style="font-size:0.78rem; font-weight:800; color:var(--text-primary); letter-spacing:0.02em; text-transform:uppercase;">
                                1. Mathematical Aptitude
                            </span>
                            <span class="mono-pill ${maEarned > 0 ? 'pill-emerald' : ''}" id="ma-earned-pill-${domScope}-${unit.id}" style="font-size:0.64rem;">
                                ${maEarned}% / ${maCfg.weight}%
                            </span>
                        </div>
                        <span class="mono-pill" style="font-size:0.68rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">
                            ${isViewingToday ? `Today is ${dayName}` : `Selected Day: ${dayName}`} • Active: <strong>${escHtml(scheduledLabel)}</strong>
                        </span>
                    </div>

                    <div class="sub-grid-2col" style="margin-bottom:14px;">
                        ${maItems.map(sub => {
                            const checked = !!report.checks[sub.id];
                            const hw = sub.homeworkItem;
                            const hwChecked = hw ? (report.checks[hw.id] === true || (checked && report.checks[hw.id] === undefined)) : false;
                            const trackEarned = (checked ? sub.weight : 0) + (hw && hwChecked ? hw.weight : 0);
                            const isScheduledToday = Array.isArray(sub.scheduleDays) && sub.scheduleDays.includes(dow);
                            const activeBadgeText = isViewingToday
                                ? `TODAY • ${dayName.toUpperCase()}`
                                : `${dayName.toUpperCase()} • SCHEDULED`;
                            return `
                            <div class="ma-track-card ${isScheduledToday ? 'ma-track-today' : ''} ${(checked && hwChecked) ? 'ma-track-complete' : ''}" id="ma-track-${domScope}-${sub.id}">
                                <div class="sub-item-row ma-main-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}"
                                     onclick="toggleMathAptitudeTrack('${dateStr}', '${sub.id}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}">
                                            <span class="material-symbols-outlined">check</span>
                                        </div>
                                        <div>
                                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                                <span style="font-weight:700;">${escHtml(sub.name)}</span>
                                                ${isScheduledToday ? `<span class="mono-pill pill-emerald" style="font-size:0.6rem; padding:1px 7px;">${escHtml(activeBadgeText)}</span>` : ''}
                                            </div>
                                            <div style="font-size:0.71rem; color:${isScheduledToday ? 'var(--blue)' : 'var(--text-muted)'}; font-weight:600; margin-top:2px;">
                                                Days: ${escHtml(sub.scheduleLabel || '')}
                                            </div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${trackEarned}% / ${sub.weight + (hw ? hw.weight : 0)}%</span>
                                </div>
                                ${hw ? `
                                <div class="sub-item-row ma-hw-subrow ${hwChecked ? 'checked-row' : ''}" id="sub-row-${domScope}-${hw.id}"
                                     onclick="event.stopPropagation(); toggleCheckItem('${dateStr}', '${hw.id}', ${isModal})">
                                    <div class="sub-item-name">
                                        <span class="ma-hw-branch" aria-hidden="true">↳</span>
                                        <div class="mandate-checkbox ${hwChecked ? 'checked' : ''}" id="sub-cb-${domScope}-${hw.id}">
                                            <span class="material-symbols-outlined">check</span>
                                        </div>
                                        <div>
                                            <span style="font-size:0.78rem; font-weight:700;">${escHtml(hw.name)}</span>
                                            <span style="font-size:0.68rem; color:var(--text-muted); margin-left:4px;">(Sub-Column • Auto-ticks with ${escHtml(sub.name)})</span>
                                        </div>
                                    </div>
                                    <span class="sub-weight" style="font-size:0.74rem;">${hw.weight}%</span>
                                </div>` : ''}
                            </div>`;
                        }).join('')}
                    </div>

                    <!-- PART B: GENERAL SCIENCE (7%) -->
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                        <span style="font-size:0.78rem; font-weight:800; color:var(--text-primary); letter-spacing:0.02em; text-transform:uppercase;">
                            2. General Science
                        </span>
                        <span class="mono-pill ${sciChecked ? 'pill-emerald' : ''}" id="sci-earned-pill-${domScope}-${unit.id}" style="font-size:0.64rem;">
                            ${sciChecked ? sciCfg.weight : 0}% / ${sciCfg.weight}%
                        </span>
                    </div>

                    <div class="sub-grid-2col" style="grid-template-columns:1fr;">
                        <div class="sub-item-row ${sciChecked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sciCfg.id}" onclick="toggleCheckItem('${dateStr}', '${sciCfg.id}', ${isModal})">
                            <div class="sub-item-name">
                                <div class="mandate-checkbox ${sciChecked ? 'checked' : ''}" id="sub-cb-${domScope}-${sciCfg.id}">
                                    <span class="material-symbols-outlined">check</span>
                                </div>
                                <div>
                                    <div style="font-weight:700;">${escHtml(sciCfg.name)}</div>
                                    ${sciCfg.time ? `<div style="font-size:0.71rem; color:var(--text-muted); font-weight:600;">Target Time: ${escHtml(sciCfg.time)}</div>` : ''}
                                </div>
                            </div>
                            <span class="sub-weight">${sciCfg.weight}%</span>
                        </div>
                    </div>

                    <div class="topic-entry-bar" style="margin-top:10px;">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter Mathematics / Reasoning & General Science topic...')}"
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // LEGACY DAY-SCHEDULE DUAL MODULE (Backward Compatibility)
        else if (unit.type === 'day_schedule_dual') {
            const dow = new Date(dateStr + 'T00:00:00').getDay(); // 0=Sun,1=Mon..6=Sat
            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem; margin-top:2px;">★ Bypassed (${report.rewardBypasses.studyCostGold}★${report.rewardBypasses.studyCostSilver ? `+${report.rewardBypasses.studyCostSilver}🥈` : ''})</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                            </div>
                            <p>${escHtml(unit.subtitle || '')}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="sub-grid-2col">
                        ${(unit.subItems || []).map(sub => {
                            const checked = !!report.checks[sub.id];
                            const isScheduledToday = Array.isArray(sub.scheduleDays) && sub.scheduleDays.includes(dow);
                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="${isScheduledToday ? 'border-color:var(--blue); background:#F8FBFF;' : ''}" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}">
                                        <span class="material-symbols-outlined">check</span>
                                    </div>
                                    <div>
                                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                            <span>${escHtml(sub.name)}</span>
                                            ${isScheduledToday ? `<span class="mono-pill pill-emerald" style="font-size:0.6rem; padding:1px 6px;">TODAY</span>` : ''}
                                        </div>
                                        <div style="font-size:0.71rem; color:var(--text-muted); font-weight:600;">${escHtml(sub.scheduleLabel || '')}</div>
                                    </div>
                                </div>
                                <span class="sub-weight">${sub.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>
                    <div class="topic-entry-bar" style="margin-top:10px;">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter Mathematics or Reasoning topic...')}"
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // DIRECT-TICK STUDY MODULES (Modules 1 to 8: Science, Math, Reasoning, NCERT, English, CAP, P2I, Parcham)
        else if (unit.type === 'direct_topic') {
            html += `
            <div class="unit-card direct-study-card ${isFull ? 'completed-unit' : ''} ${unit.mandatory && !isFull ? 'mandatory-pending-card' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleDirectUnit('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${unit.mandatory ? `<span class="mono-pill ${isFull ? 'pill-emerald' : 'pill-crimson'}">MANDATORY • ${escHtml(unit.mandatorySlot || 'DAILY')}</span>` : ''}
                                ${unit.priority === 'HIGH' ? `<span class="mono-pill pill-gold">★ ${escHtml(unit.priorityLabel || 'HIGH PRIORITY • COMPLETE AFTER MANDATORY')}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-topic-footer">
                    <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                    <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                        placeholder="${escHtml(unit.topicPlaceholder || `Enter ${unit.title} Lecture / Study Topic...`)}"
                        value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                    <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                </div>
            </div>`;
        }

        // MODULE 9: OBJECTIVE RESOLUTION (Primary Section + Main Section)
        else if (unit.type === 'objective_split') {
            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem;">★ Bypassed (${report.rewardBypasses.studyCostGold}★${report.rewardBypasses.studyCostSilver ? `+${report.rewardBypasses.studyCostSilver}🥈` : ''})</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                            </div>
                            ${unit.subtitle ? `<p>${escHtml(unit.subtitle)}</p>` : ''}
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="objective-two-sections">
                        <div class="obj-section-box">
                            <div class="obj-sec-title">1. Primary Section (4.5%)</div>
                            <div class="obj-items-stack">
                                ${(unit.primaryItems || []).map(item => {
                                    const checked = !!report.checks[item.id];
                                    return `
                                    <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${item.id}" onclick="toggleCheckItem('${dateStr}', '${item.id}', ${isModal})">
                                        <div class="sub-item-name">
                                            <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${item.id}"><span class="material-symbols-outlined">check</span></div>
                                            <span>${escHtml(item.name)}</span>
                                        </div>
                                        <span class="sub-weight">${item.weight}%</span>
                                    </div>`;
                                }).join('')}
                            </div>
                        </div>

                        <div class="obj-section-box">
                            <div class="obj-sec-title">2. Main Section (4.5%)</div>
                            <div class="obj-items-stack">
                                ${(unit.mainItems || []).map(item => {
                                    const checked = !!report.checks[item.id];
                                    return `
                                    <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${item.id}" onclick="toggleCheckItem('${dateStr}', '${item.id}', ${isModal})">
                                        <div class="sub-item-name">
                                            <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${item.id}"><span class="material-symbols-outlined">check</span></div>
                                            <span>${escHtml(item.name)}</span>
                                        </div>
                                        <span class="sub-weight">${item.weight}%</span>
                                    </div>`;
                                }).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="topic-entry-bar" style="margin-top:10px;">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter Objective Resolution Topic / Book Chapter...')}"
                            value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // MODULE 03: ANSWER WRITING + INTERVIEW (15% — 24h Lock on Completion/Qs/MaxMarks • 15-Day Window on Obtained Marks ONLY)
        else if (unit.type === 'answer_writing') {
            const aw = report.answerWriting || { completed: false, topic: '', questionCount: 0, questions: [] };
            const qCount = aw.questionCount || 0;
            const qs = aw.questions || [];
            const awTopic = aw.topic || unitTopicVal || '';
            const awMarksWin = (typeof getAnswerMarksWindowInfo === 'function')
                ? getAnswerMarksWindowInfo(dateStr)
                : { editable: !isFutureDate, daysLeft: isFutureDate ? 0 : 15, isFuture: isFutureDate };

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleAnswerWritingUnit('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem;">★ Bypassed (${report.rewardBypasses.studyCostGold}★${report.rewardBypasses.studyCostSilver ? `+${report.rewardBypasses.studyCostSilver}🥈` : ''})</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                            </div>
                            ${unit.subtitle ? `<p>${escHtml(unit.subtitle)}</p>` : ''}
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}">
                            <span class="material-symbols-outlined">check</span>
                        </div>
                    </div>
                </div>

                <div class="unit-sub-body">
                    ${Array.isArray(unit.subItems) && unit.subItems.length > 0 ? `
                    <div class="sub-grid-2col" style="grid-template-columns:1fr; margin-bottom:12px;">
                        ${unit.subItems.map(sub => {
                            const checked = sub.id === 'aw_writing'
                                ? Boolean(report.checks['aw_writing'] === true || aw.completed === true)
                                : Boolean(report.checks[sub.id] === true);
                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}">
                                        <span class="material-symbols-outlined">check</span>
                                    </div>
                                    <div>
                                        <div>${escHtml(sub.name)}</div>
                                        ${sub.time ? `<div style="font-size:0.71rem; color:var(--text-muted); font-weight:600;">Target Time: ${escHtml(sub.time)}</div>` : ''}
                                    </div>
                                </div>
                                <span class="sub-weight">${sub.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>` : ''}

                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                        <div>
                            <span class="field-label" style="margin-bottom:4px;">1. Select Number of Questions Written</span>
                            <div class="chip-row">
                                ${[1, 2, 3, 4, 5].map(n => `
                                    <button type="button" class="select-chip ${qCount === n ? 'active' : ''}"
                                        onclick="setAnswerWritingQuestionCount('${dateStr}', ${n}, ${isModal})">${n} ${n === 1 ? 'Question' : 'Questions'}</button>
                                `).join('')}
                                <input type="number" min="0" max="15" class="form-input" style="width:86px; padding:4px 8px; font-size:0.77rem;"
                                    placeholder="Custom" value="${qCount > 5 ? qCount : ''}"
                                    onchange="setAnswerWritingQuestionCount('${dateStr}', this.value, ${isModal})">
                            </div>
                        </div>
                        <button type="button" class="btn btn-soft-indigo btn-sm" onclick="openAnswerWritingBoardModal()">
                            <span class="material-symbols-outlined">table_chart</span> Open Monthly Marks View Board →
                        </button>
                    </div>

                    ${qs.length > 0 ? (() => {
                        const papersList = (typeof UPSC_ANSWER_PAPERS !== 'undefined') ? UPSC_ANSWER_PAPERS : [];
                        const missingPapersCount = qs.filter(q => typeof isQuestionPaperValid === 'function' ? !isQuestionPaperValid(q) : !q.paper).length;
                        return `
                        ${missingPapersCount > 0 ? `
                        <div style="margin-bottom:8px; padding:7px 11px; border-radius:8px; background:var(--crimson-soft); border:1px solid var(--crimson-border); font-size:0.75rem; font-weight:700; color:var(--crimson); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                            <span>⚠ Paper Selection Mandatory: Choose UPSC Paper (or Custom Paper) for ${missingPapersCount} question(s) to credit Answer Writing (+8%).</span>
                        </div>` : ''}
                        <div class="data-table-wrap" style="margin-bottom:10px;">
                            <table class="clean-data-table">
                                <thead>
                                    <tr>
                                        <th>Question</th>
                                        <th>UPSC Paper (Mandatory *)</th>
                                        <th>Question Text (Optional)</th>
                                        <th>Word Limit</th>
                                        <th>Total Marks</th>
                                        <th>Obtained Marks (${awMarksWin.editable ? `15-Day Window: ${awMarksWin.daysLeft}d Left` : (awMarksWin.isFuture ? 'Future Locked' : '15-Day Window Closed')})</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${qs.map((q, qIdx) => {
                                        const paperValid = typeof isQuestionPaperValid === 'function' ? isQuestionPaperValid(q) : Boolean(q.paper);
                                        return `
                                        <tr>
                                            <td><strong>Question ${qIdx + 1}</strong></td>
                                            <td style="min-width:200px;">
                                                <select class="form-select" style="padding:5px 8px; border-color:${paperValid ? 'var(--border-strong)' : 'var(--crimson)'};" ${isLocked ? 'disabled' : ''}
                                                    onchange="updateAnswerWritingQuestionField('${dateStr}', ${qIdx}, 'paper', this.value, ${isModal}, true)">
                                                    <option value="">Select Paper *</option>
                                                    ${papersList.map(p => `<option value="${escHtml(p.value)}" ${q.paper === p.value ? 'selected' : ''}>${escHtml(p.label)}</option>`).join('')}
                                                </select>
                                                ${q.paper === 'Custom Paper' ? `
                                                    <input type="text" class="form-input" style="margin-top:5px; padding:4px 8px; font-size:0.75rem; border-color:${(q.customPaper || '').trim() ? 'var(--border-strong)' : 'var(--crimson)'};"
                                                        ${isLocked ? 'disabled' : ''} placeholder="Enter Custom Paper / Topic *"
                                                        value="${escHtml(q.customPaper || '')}"
                                                        oninput="updateAnswerWritingQuestionField('${dateStr}', ${qIdx}, 'customPaper', this.value, ${isModal}, false)">` : ''}
                                            </td>
                                            <td style="min-width:190px;">
                                                <input type="text" class="form-input" style="padding:5px 8px; font-size:0.76rem;" ${isLocked ? 'disabled' : ''}
                                                    placeholder="Write question (optional)..."
                                                    value="${escHtml(q.questionText || '')}"
                                                    oninput="updateAnswerWritingQuestionField('${dateStr}', ${qIdx}, 'questionText', this.value, ${isModal}, false)">
                                            </td>
                                            <td>
                                                <select class="form-select" style="max-width:120px; padding:5px 8px;" ${isLocked ? 'disabled' : ''}
                                                    onchange="updateAnswerWritingQuestionField('${dateStr}', ${qIdx}, 'wordLimit', this.value, ${isModal}, false)">
                                                    ${['100', '150', '200', '250', '300', '500'].map(w => `<option value="${w}" ${String(q.wordLimit) === w ? 'selected' : ''}>${w} Words</option>`).join('')}
                                                </select>
                                            </td>
                                            <td>
                                                <select class="form-select" style="max-width:115px; padding:5px 8px;" ${isLocked ? 'disabled' : ''}
                                                    onchange="updateAnswerWritingQuestionField('${dateStr}', ${qIdx}, 'maxMarks', this.value, ${isModal}, false)">
                                                    ${['10', '12.5', '15', '20', '25', '50'].map(m => `<option value="${m}" ${String(q.maxMarks) === m ? 'selected' : ''}>${m} Marks</option>`).join('')}
                                                </select>
                                            </td>
                                            <td class="${awMarksWin.editable ? 'aw-marks-unlocked' : ''}">
                                                <input type="number" min="0" max="${escHtml(q.maxMarks || '50')}" step="0.25" class="form-input" style="max-width:135px; padding:5px 9px;" ${!awMarksWin.editable ? 'disabled' : ''}
                                                    placeholder="${awMarksWin.editable ? 'Obtained Marks' : '15d Window Closed'}"
                                                    value="${escHtml(q.obtainedMarks !== undefined ? q.obtainedMarks : '')}"
                                                    oninput="updateAnswerWritingQuestionField('${dateStr}', ${qIdx}, 'obtainedMarks', this.value, ${isModal}, false)">
                                            </td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>`;
                    })() : ''}

                    <div style="font-size:0.74rem; color:var(--blue); font-weight:700; margin-bottom:8px;" data-aw-summary="${dateStr}"></div>

                    <div class="topic-entry-bar">
                        <span class="sub-branch-arrow" aria-hidden="true">↳</span>
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input sub-topic-input"
                            placeholder="${escHtml(unit.topicPlaceholder || 'Enter Answer Writing Subject & Question Topic...')}"
                            value="${escHtml(awTopic)}" oninput="saveAnswerWritingTopic('${dateStr}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm sub-revise-btn" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // FALLBACK CUSTOM SUB-ITEM MODULES (From Module Customizer if any)
        else {
            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${escHtml(unit.codeLabel)}</div>
                        <div class="unit-title-group">
                            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                <h4>${escHtml(unit.title)}</h4>
                                ${(report.rewardBypasses && report.rewardBypasses.studyUnitId === unit.id) ? `<span class="mono-pill comp-fire-pill" style="font-size:0.63rem;">★ Bypassed (${report.rewardBypasses.studyCostGold}★${report.rewardBypasses.studyCostSilver ? `+${report.rewardBypasses.studyCostSilver}🥈` : ''})</span>` : ''}
                                ${unit.timeTarget ? `<span class="mono-pill" style="font-size:0.64rem;">${escHtml(unit.timeTarget)}</span>` : ''}
                                ${unit.idealPhase ? `<span class="mono-pill" style="font-size:0.64rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">Ideal: ${escHtml(unit.idealPhase)}</span>` : ''}
                            </div>
                            ${unit.subtitle ? `<p>${escHtml(unit.subtitle)}</p>` : ''}
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}"><span class="material-symbols-outlined">check</span></div>
                    </div>
                </div>
                <div class="unit-topic-footer">
                    <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input" placeholder="Enter ${escHtml(unit.title)} topic..."
                        value="${escHtml(unitTopicVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                    <button type="button" class="btn btn-outline btn-sm" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                </div>
            </div>`;
        }
    });

    // DAILY BIO-RHYTHM & 4-DEVICE SCREEN TIME TELEMETRY (ZERO PENALTY!)
    const sleepHourOptions = ['5 Hrs', '6 Hrs', '6.5 Hrs', '7 Hrs', '7.5 Hrs', '8 Hrs', '9 Hrs'];
    const sleepCycleOptions = ['10:00 PM - 04:00 AM', '10:30 PM - 05:00 AM', '11:00 PM - 05:00 AM', '12:00 AM - 06:00 AM'];
    const moodOptions = ['Excellent', 'Focused', 'Good', 'Neutral', 'Stressed', 'Tired'];
    const overthinkingOptions = ['None', 'Low', 'Moderate', 'High'];

    html += `
        <div class="bio-audit-card">
            <div class="bio-audit-header">
                <div>
                    <h3 class="editorial-title">Health and Focus Discipline</h3>
                </div>
                <button type="button" class="btn btn-outline btn-sm" onclick="openScreenTimeStatsModal()">
                    <span class="material-symbols-outlined">devices</span> Screen Analytics
                </button>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
                <div class="bio-block">
                    <div class="bio-label">
                        <span>1. Total Sleep Duration</span>
                        <span style="color:var(--emerald);">${escHtml(bio.sleepHours || 'Not Set')}</span>
                    </div>
                    <div class="chip-row" style="margin-bottom:8px;">
                        ${sleepHourOptions.map(hr => `
                            <span class="select-chip ${bio.sleepHours === hr ? 'active' : ''}"
                                onclick="selectBioOption('${dateStr}', 'sleepHours', '${hr}', '${domScope}')">${hr}</span>
                        `).join('')}
                    </div>
                    <input type="text" class="form-input" placeholder="Or enter custom sleep duration..."
                        value="${escHtml(bio.sleepHours || '')}" oninput="updateBioText('${dateStr}', 'sleepHours', this.value)">
                </div>

                <div class="bio-block">
                    <div class="bio-label">
                        <span>2. Sleep Cycle Window</span>
                        <span style="color:var(--emerald);">${escHtml(bio.sleepCycle || 'Not Set')}</span>
                    </div>
                    <div class="chip-row" style="margin-bottom:8px;">
                        ${sleepCycleOptions.map(cyc => `
                            <span class="select-chip ${bio.sleepCycle === cyc ? 'active' : ''}"
                                onclick="selectBioOption('${dateStr}', 'sleepCycle', '${cyc}', '${domScope}')">${cyc}</span>
                        `).join('')}
                    </div>
                    <input type="text" class="form-input" placeholder="Or enter custom sleep window..."
                        value="${escHtml(bio.sleepCycle || '')}" oninput="updateBioText('${dateStr}', 'sleepCycle', this.value)">
                </div>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:12px;">
                <div class="bio-block" style="margin-bottom:0;">
                    <div class="bio-label">
                        <span>3. Impulse Control</span>
                        <span>${bio.lustControl === 'YES' ? 'Yes' : (bio.lustControl === 'NO' ? 'No' : '-')}</span>
                    </div>
                    <div class="chip-row">
                        <span class="select-chip ${bio.lustControl === 'YES' ? 'active-green' : ''}"
                            onclick="selectBioOption('${dateStr}', 'lustControl', 'YES', '${domScope}')">Yes (Maintained)</span>
                        <span class="select-chip ${bio.lustControl === 'NO' ? 'active-red' : ''}"
                            onclick="selectBioOption('${dateStr}', 'lustControl', 'NO', '${domScope}')">No</span>
                    </div>
                </div>

                <div class="bio-block" style="margin-bottom:0;">
                    <div class="bio-label">
                        <span>4. Mood State</span>
                        <span style="color:var(--blue);">${escHtml(bio.mood || 'Not Set')}</span>
                    </div>
                    <div class="chip-row">
                        ${moodOptions.map(m => `
                            <span class="select-chip ${bio.mood === m ? 'active' : ''}"
                                onclick="selectBioOption('${dateStr}', 'mood', '${m}', '${domScope}')">${m}</span>
                        `).join('')}
                    </div>
                </div>

                <div class="bio-block" style="margin-bottom:0;">
                    <div class="bio-label">
                        <span>5. Overthinking</span>
                        <span style="color:var(--blue);">${escHtml(bio.overthinking || 'Not Set')}</span>
                    </div>
                    <div class="chip-row">
                        ${overthinkingOptions.map(ot => `
                            <span class="select-chip ${bio.overthinking === ot ? 'active' : ''}"
                                onclick="selectBioOption('${dateStr}', 'overthinking', '${ot}', '${domScope}')">${ot}</span>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="bio-block">
                <div class="bio-label"><span>6. Daily Reflection &amp; Study Note</span></div>
                <textarea class="form-textarea" rows="2" placeholder="Write personal reflection, completion factor, or obstacle note..."
                    oninput="updateBioText('${dateStr}', 'generalRemark', this.value)">${escHtml(bio.generalRemark || '')}</textarea>
            </div>

            <!-- 7. 4-DEVICE SCREEN TIME TELEMETRY (5-DAY EDIT WINDOW • MOBILE > 60m WASTE = -5% PENALTY FROM 18 DEC 2026) -->
            ${(() => {
                const mobPen = (typeof getMobileScreenPenaltyDetails === 'function')
                    ? getMobileScreenPenaltyDetails(dateStr)
                    : { active: false, totalMin: 0, genuineMin: 0, wasteMin: 0, penalty: 0, threshold: 60 };
                const isEncOpen = Boolean(enclosureDrawerOpenState[dateStr] || (parseInt(bio.mobileGenuineMin, 10) || 0) > 0);
                const penPillText = !mobPen.active
                    ? '0% Penalty (Legacy Date)'
                    : (mobPen.penalty > 0
                        ? `⚠ -5% Mobile Penalty (Waste: ${mobPen.wasteMin}m > 60m)`
                        : (mobPen.totalMin > 0
                            ? `0% Penalty (Waste: ${mobPen.wasteMin}m ≤ 60m)`
                            : 'Mobile Waste > 60m = -5% Penalty'));
                return `
            <div class="bio-block ${screenWin.editable ? 'screen-unlocked-zone' : ''}" style="margin-bottom:0; background:#F8FAFC; border-color:${mobPen.penalty > 0 ? 'var(--crimson)' : (screenWin.editable ? 'var(--blue)' : 'var(--border-strong)')};">
                <div class="bio-label">
                    <span>7. Multi-Device Screen Time Log (Mobile • Tablet • Laptop • Earbuds)</span>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                        <span class="mono-pill ${screenWin.editable ? 'pill-emerald' : 'pill-crimson'}">
                            ${screenWin.editable
                                ? `5-Day Edit Window Open (${screenWin.daysLeft} ${screenWin.daysLeft === 1 ? 'Day' : 'Days'} Left)`
                                : (screenWin.isFuture ? 'Future Date Locked' : '5-Day Window Closed (Sealed)')}
                        </span>
                        <span id="mob-penalty-pill-${domScope}" class="mono-pill ${mobPen.penalty > 0 ? 'pill-crimson' : 'pill-emerald'}">${penPillText}</span>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(195px, 1fr)); gap:10px; margin-bottom:10px;">
                    <div class="device-input-card">
                        <label class="field-label">Mobile Screen Time ${mobPen.active ? '(>60m Waste = -5%)' : ''}</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" class="form-input" placeholder="Hrs" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.mobileHr || '')}"
                                oninput="updateBioText('${dateStr}', 'mobileHr', this.value, '${domScope}')">
                            <input type="number" min="0" max="59" class="form-input" placeholder="Min" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.mobileMin || '')}"
                                oninput="updateBioText('${dateStr}', 'mobileMin', this.value, '${domScope}')">
                        </div>
                        <button type="button" class="btn ${isEncOpen ? 'btn-soft-indigo' : 'btn-outline'} btn-sm" style="width:100%; margin-top:7px; justify-content:space-between; font-size:0.72rem; padding:4px 8px;"
                            onclick="toggleEnclosureBox('${dateStr}', '${domScope}')">
                            <span>📦 Enclosure Name (Genuine Use)</span>
                            <span id="enclosure-btn-badge-${domScope}">${mobPen.genuineMin > 0 ? `-${mobPen.genuineMin}m` : '▾'}</span>
                        </button>
                    </div>

                    <div class="device-input-card">
                        <label class="field-label">Tablet Screen Time</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" class="form-input" placeholder="Hrs" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.tabletHr || '')}"
                                oninput="updateBioText('${dateStr}', 'tabletHr', this.value, '${domScope}')">
                            <input type="number" min="0" max="59" class="form-input" placeholder="Min" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.tabletMin || '')}"
                                oninput="updateBioText('${dateStr}', 'tabletMin', this.value, '${domScope}')">
                        </div>
                    </div>

                    <div class="device-input-card">
                        <label class="field-label">Laptop Screen Time</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" class="form-input" placeholder="Hrs" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.laptopHr || '')}"
                                oninput="updateBioText('${dateStr}', 'laptopHr', this.value, '${domScope}')">
                            <input type="number" min="0" max="59" class="form-input" placeholder="Min" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.laptopMin || '')}"
                                oninput="updateBioText('${dateStr}', 'laptopMin', this.value, '${domScope}')">
                        </div>
                    </div>

                    <div class="device-input-card">
                        <label class="field-label">Earbuds Usage Time</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" class="form-input" placeholder="Hrs" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.earbudsHr || '')}"
                                oninput="updateBioText('${dateStr}', 'earbudsHr', this.value, '${domScope}')">
                            <input type="number" min="0" max="59" class="form-input" placeholder="Min" ${!screenWin.editable ? 'disabled' : ''} value="${escHtml(bio.earbudsMin || '')}"
                                oninput="updateBioText('${dateStr}', 'earbudsMin', this.value, '${domScope}')">
                        </div>
                    </div>
                </div>

                <!-- ENCLOSURE NAME BOX (DEDUCT POSITIVE / GENUINE MOBILE USE MINUTES) -->
                <div id="enclosure-drawer-${domScope}" class="exercise-sub-drawer ${isEncOpen ? 'open' : ''}" style="margin-bottom:10px; background:#FFFFFF; border:1px solid var(--blue); border-radius:9px; padding:${isEncOpen ? '10px 12px' : '0 12px'};">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                        <span style="font-size:0.75rem; font-weight:800; color:var(--navy);">Enclosure Name — Positive / Genuine Mobile Use Deduction</span>
                        <span id="enclosure-calc-line-${domScope}" class="mono-pill ${mobPen.penalty > 0 ? 'pill-crimson' : 'pill-emerald'}" style="font-size:0.68rem;">
                            Total ${mobPen.totalMin}m − Genuine ${mobPen.genuineMin}m = Waste ${mobPen.wasteMin}m (${mobPen.penalty > 0 ? '-5% Penalty' : '0% Penalty ✓'})
                        </span>
                    </div>
                    <div style="display:grid; grid-template-columns:minmax(150px, 210px) 1fr; gap:8px;">
                        <div>
                            <label class="field-label">Genuine / Positive Use (Minutes)</label>
                            <input type="number" min="0" max="1440" class="form-input" placeholder="e.g., 40 Min" ${!screenWin.editable ? 'disabled' : ''}
                                value="${escHtml(bio.mobileGenuineMin || '')}"
                                oninput="updateBioText('${dateStr}', 'mobileGenuineMin', this.value, '${domScope}')">
                        </div>
                        <div>
                            <label class="field-label">Genuine Use Reason / Purpose (Optional)</label>
                            <input type="text" class="form-input" placeholder="e.g., StudyIQ class, PDF notes, urgent family call..." ${!screenWin.editable ? 'disabled' : ''}
                                value="${escHtml(bio.mobileGenuineNote || '')}"
                                oninput="updateBioText('${dateStr}', 'mobileGenuineNote', this.value, '${domScope}')">
                        </div>
                    </div>
                </div>

                <input type="text" class="form-input" placeholder="Device usage purpose note (optional)..." ${!screenWin.editable ? 'disabled' : ''}
                    value="${escHtml(bio.screenRemark || '')}" oninput="updateBioText('${dateStr}', 'screenRemark', this.value, '${domScope}')">
            </div>`;
            })()}
        </div><!-- /.bio-audit-card -->

        <!-- NIGHT CLOSURE (Uses Existing Persisted report.nightClosure • #5) -->
        ${(() => {
            const nc = report.nightClosure || { todayWin: '', tomorrowFix: '', sealed: false };
            return `
            <div class="surface-card" style="margin-top:14px; padding:14px 16px; border-left:3px solid var(--navy);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <span class="field-label" style="margin:0; color:var(--navy);">🌙 Night Closure &amp; Carry-Forward</span>
                    <button type="button" class="btn btn-soft-emerald btn-sm" ${isLocked ? 'disabled' : ''} onclick="saveNightClosureAndLogWin('${dateStr}', ${isModal})">
                        <span class="material-symbols-outlined">auto_awesome</span> Save &amp; Log Winning Habit
                    </button>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">
                    <div>
                        <label class="field-label" style="margin-bottom:2px; color:var(--emerald);">Winning Habit</label>
                        <div style="font-size:0.72rem; color:var(--text-secondary); margin-bottom:6px;">What benefited me today that I should adopt permanently?</div>
                        <input type="text" class="form-input" ${isLocked ? 'disabled' : ''} placeholder="Write the beneficial habit to keep permanently..."
                            value="${escHtml(nc.todayWin || '')}" oninput="updateNightClosureField('${dateStr}', 'todayWin', this.value)">
                    </div>
                    <div>
                        <label class="field-label" style="margin-bottom:2px; color:var(--crimson);">Harmful Mistake</label>
                        <div style="font-size:0.72rem; color:var(--text-secondary); margin-bottom:6px;">What mistake caused me harm today that I must quit completely?</div>
                        <input type="text" class="form-input" ${isLocked ? 'disabled' : ''} placeholder="Write the harmful mistake to quit completely..."
                            value="${escHtml(nc.tomorrowFix || '')}" oninput="updateNightClosureField('${dateStr}', 'tomorrowFix', this.value)">
                    </div>
                </div>
            </div>`;
        })()}

        <!-- SYNCHRONIZED ACTIVE GOALS STRIP (LINKED TO GOALS & REVISION HUB) -->
        ${(() => {
            const gs = (portalDB && portalDB.goalsSync) ? portalDB.goalsSync : { shortTerm: [], longTerm: [] };
            const activeShort = (gs.shortTerm || []).filter(g => (Number(g.progressPct) || 0) < 100).slice(0, 3);
            const activeLong = (gs.longTerm || []).filter(g => (Number(g.progressPct) || 0) < 100).slice(0, 2);
            const combined = [...activeShort.map(g => ({ ...g, horizon: 'Short-Term' })), ...activeLong.map(g => ({ ...g, horizon: 'Long-Term' }))];
            if (combined.length === 0) {
                return `
                <div class="surface-card no-print" style="margin-bottom:14px; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#F8FBFF;">
                    <span style="font-size:0.77rem; font-weight:700; color:var(--text-secondary);">🎯 Synchronize Short-Term &amp; Long-Term Syllabus Goals with Today's Daily Report</span>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:3px 10px; font-size:0.73rem;" onclick="renderTab('goals_revision')">+ Open Goals &amp; Revision Sync</button>
                </div>`;
            }
            return `
            <div class="surface-card" style="margin-bottom:14px; padding:11px 14px; border-left:3px solid #059669;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                    <span class="field-label" style="margin:0; color:var(--navy);">🎯 Synchronized Active Goals (${combined.length})</span>
                    <button type="button" class="btn btn-outline btn-sm no-print" style="padding:2px 9px; font-size:0.71rem;" onclick="renderTab('goals_revision')">Manage Goals &amp; Revisions →</button>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
                    ${combined.map(g => {
                        const pct = Math.max(0, Math.min(100, Number(g.progressPct) || 0));
                        return `
                        <div style="border:1px solid var(--border-light); border-radius:9px; padding:7px 10px; background:var(--bg-subtle);">
                            <div style="display:flex; justify-content:space-between; font-size:0.72rem; font-weight:800; color:var(--navy);">
                                <span>${escHtml(g.title)}</span>
                                <span style="color:#059669;">${pct}%</span>
                            </div>
                            <div style="height:5px; background:#E2E8F0; border-radius:999px; overflow:hidden; margin-top:5px;">
                                <div style="width:${pct}%; height:100%; background:#059669;"></div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>`;
        })()}

        <!-- SUPPLEMENTARY MODULE 2 (BOTTOM): PROJECT GOLDEN STAR (0% Weightage • ~30 Min • White Star Reward) -->
        ${buildProjectGoldenStarSectionHtml(dateStr, report, domScope, isModal, isLocked)}

        </div><!-- /.locked-report-body -->

        <button type="button" class="btn btn-primary btn-block" style="margin-top:16px;" ${isLocked ? 'disabled' : ''} onclick="submitAndConfirmReport('${dateStr}', ${isModal})">
            <span class="material-symbols-outlined">verified</span>
            Save Daily Activity Report (Score: <span id="bottom-btn-pct-${domScope}">${totalPct}%</span>)
        </button>
    `;

    container.innerHTML = html;
    updateAnswerWritingSummaryPillDOM(dateStr);
}

/* SURGICAL NO-BLINK DOM UPDATER WITH LIVE FLOATING HUD DELTA */
function refreshReportDOMSurgically(dateStr, isModal, deltaPct = 0) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const report = ensureReportStructure(portalDB.reports[dateStr]);
    const totalPct = calculateReportPercentage(dateStr);
    const remPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100);
    const comp = evaluateMandatoryCompliance(dateStr);
    const starsCount = getStarsForPercentage(totalPct, dateStr);
    const starsStr = starsCount > 0 ? ' ★'.repeat(starsCount) : '';
    const silverStar = getDayBoxingSilverStar(dateStr);
    const fireStar = typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(dateStr) : 0;
    const whiteStar = typeof getDayWhiteStar === 'function' ? getDayWhiteStar(dateStr) : 0;
    const domScope = isModal ? 'modal' : 'page';

    const fillEl = document.getElementById(`fg-bar-fill-${domScope}`);
    if (fillEl) fillEl.style.width = `${totalPct}%`;
    const pctTextEl = document.getElementById(`fg-pct-text-${domScope}`);
    if (pctTextEl) pctTextEl.textContent = `${totalPct}%`;
    const remTextEl = document.getElementById(`fg-rem-text-${domScope}`);
    if (remTextEl) remTextEl.textContent = `${remPct}% Remaining`;
    const starsEl = document.getElementById(`fg-stars-${domScope}`);
    if (starsEl) starsEl.textContent = starsStr;
    const silverEl = document.getElementById(`fg-silver-${domScope}`);
    if (silverEl) silverEl.textContent = silverStar ? ' 🥈' : '';
    const fireEl = document.getElementById(`fg-fire-${domScope}`);
    if (fireEl) fireEl.textContent = fireStar ? ' 🔥' : '';
    const whiteEl = document.getElementById(`fg-white-star-${domScope}`);
    if (whiteEl) {
        whiteEl.innerHTML = (whiteStar && typeof buildWhiteStarLogoSvg === 'function') ? buildWhiteStarLogoSvg(18, true) : '';
    }
    refreshProjectGoldenStarCardDOM(dateStr, report, domScope, isModal, isPastDateLocked(dateStr));

    const mandSumEl = document.getElementById(`fg-mandatory-summary-${domScope}`);
    if (mandSumEl) {
        mandSumEl.textContent = `Mandatory Standard: ${comp.isDayPassed ? 'Passed (40%+ & Mandatory Completed ✓)' : `${comp.completedReqCount}/${comp.totalReqCount} Requirements Completed`}`;
    }
    const bottomBtnPct = document.getElementById(`bottom-btn-pct-${domScope}`);
    if (bottomBtnPct) bottomBtnPct.textContent = `${totalPct}%`;

    // Update Mandatory Status Panel
    const mPanel = document.getElementById(`mandatory-panel-${domScope}`);
    if (mPanel) {
        mPanel.className = `mandatory-status-panel ${comp.isDayPassed ? 'msp-passed' : (comp.missingUnits.length > 0 ? 'msp-alert' : '')}`;
        mPanel.innerHTML = buildMandatoryPanelInnerHtml(comp, domScope);
    }

    // Update Fixed Floating HUD with Live +/- Delta
    const hudEl = document.getElementById(`daily-floating-hud-${domScope}`);
    if (hudEl) {
        hudEl.innerHTML = buildFloatingHudInnerHtml(dateStr, comp, domScope, deltaPct);
        if (deltaPct !== 0) {
            if (hudDeltaTimer) clearTimeout(hudDeltaTimer);
            hudDeltaTimer = setTimeout(() => {
                const latestComp = evaluateMandatoryCompliance(dateStr);
                const h2 = document.getElementById(`daily-floating-hud-${domScope}`);
                if (h2) h2.innerHTML = buildFloatingHudInnerHtml(dateStr, latestComp, domScope, 0);
            }, 3400);
        }
    }

    // Exercise Subtexts
    const runSubTextEl = document.getElementById(`running-summary-subtext-${domScope}`);
    if (runSubTextEl) {
        runSubTextEl.textContent = buildRunningSummaryText(report, dateStr);
    }
    const compBtnEl = document.getElementById(`compensation-btn-${domScope}`);
    if (compBtnEl) {
        const runDirect = typeof getRunningDirectEarnedWeight === 'function' ? getRunningDirectEarnedWeight(report) : 0;
        const compInfo = typeof getHeavyWorkoutEarnedInfo === 'function' ? getHeavyWorkoutEarnedInfo(report.heavyWorkoutMinutes, dateStr) : { weight: 0, fireStar: 0 };
        const compActive = compInfo.weight > 0 && runDirect < 5.0;
        compBtnEl.classList.toggle('comp-active', compActive);
        const spanEl = compBtnEl.querySelector('span:last-child');
        if (spanEl) spanEl.textContent = `Compensation${compActive ? ` (${compInfo.weight}%${compInfo.fireStar ? ' 🔥' : ''})` : ''}`;
        const compFirePill = document.getElementById(`comp-fire-pill-${domScope}`);
        if (compFirePill) compFirePill.style.display = (compInfo.fireStar && runDirect < 5.0) ? 'inline-flex' : 'none';
        const compRunNote = document.getElementById(`comp-running-note-${domScope}`);
        if (compRunNote) compRunNote.style.display = (runDirect >= 5.0) ? 'flex' : 'none';
        const compInput = document.getElementById(`comp-minutes-input-${domScope}`);
        if (compInput) compInput.disabled = (runDirect >= 5.0);
    }

    const medSubTextEl = document.getElementById(`meditation-summary-subtext-${domScope}`);
    if (medSubTextEl) {
        const medEarned = getExerciseSubItemEarnedWeight(report, { id: 'ex_meditation', weight: 4.0 });
        medSubTextEl.textContent = report.meditationMinutes !== '' ? `${report.meditationMinutes} Min (${medEarned}%)` : 'Click to enter Meditation minutes (20 Min = 4% Full)';
    }

    const boxSubTextEl = document.getElementById(`boxing-summary-subtext-${domScope}`);
    if (boxSubTextEl) {
        const boxInfo = getBoxingEarnedInfo(report.boxingMinutes);
        boxSubTextEl.textContent = report.boxingMinutes !== '' ? `${report.boxingMinutes} Min (${boxInfo.weight}%${boxInfo.silverStar ? ' + Silver Star 🥈' : ''})` : 'Click to enter Boxing minutes (20 Min = 5% Full)';
    }

    getActiveMandateSchema(dateStr).forEach(unit => {
        const earned = getUnitEarnedPercentage(report, unit, dateStr);
        const isFull = Math.abs(earned - unit.weight) < 0.02;

        const cardEl = document.getElementById(`unit-card-${domScope}-${unit.id}`);
        if (cardEl) {
            cardEl.classList.toggle('completed-unit', isFull);
            if (unit.type === 'exercise_complex') {
                const exBypassId = (report.rewardBypasses && report.rewardBypasses.exerciseSubId) || '';
                const boxEarned = getExerciseSubItemEarnedWeight(report, { id: 'ex_boxing', weight: 5.0 });
                const boxingDone = boxEarned >= 4.99 || exBypassId === 'ex_boxing';
                const selfCtrlDone = Boolean(report.bioAudit && report.bioAudit.selfControl === 'YES') || exBypassId === 'ex_self_control';
                const exMinMet = (earned >= ((typeof MANDATORY_EXERCISE_MIN_WEIGHT === 'number' ? MANDATORY_EXERCISE_MIN_WEIGHT : 10) - 0.01)) && boxingDone && selfCtrlDone;
                cardEl.classList.toggle('mandatory-pending-card', !exMinMet);
                const exPill = document.getElementById(`ex-mand-pill-${domScope}`);
                if (exPill) exPill.className = `mono-pill ${exMinMet ? 'pill-emerald' : 'pill-crimson'}`;
                const boxPill = document.getElementById(`box-mand-pill-${domScope}`);
                if (boxPill) boxPill.className = `mono-pill ${boxingDone ? 'pill-emerald' : 'pill-crimson'}`;
                const scPill = document.getElementById(`sc-mand-pill-${domScope}`);
                if (scPill) scPill.className = `mono-pill ${selfCtrlDone ? 'pill-emerald' : 'pill-crimson'}`;
            } else if (unit.mandatory) {
                cardEl.classList.toggle('mandatory-pending-card', !isFull);
            }
        }
        const unitBadge = document.getElementById(`unit-badge-${domScope}-${unit.id}`);
        if (unitBadge) {
            unitBadge.textContent = `${earned}% / ${unit.weight}%`;
            unitBadge.classList.toggle('earned', isFull);
        }
        document.getElementById(`unit-cb-${domScope}-${unit.id}`)?.classList.toggle('checked', isFull);

        if (unit.type === 'exercise_complex') {
            unit.subItems.forEach(sub => {
                const subEarned = getExerciseSubItemEarnedWeight(report, sub, dateStr);
                const checked = subEarned > 0;
                document.getElementById(`sub-row-${domScope}-${sub.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${sub.id}`)?.classList.toggle('checked', checked);
                const wEl = document.getElementById(`sub-w-${domScope}-${sub.id}`);
                if (wEl) {
                    const arrow = (sub.isRunningSpecial || sub.isMeditationSpecial || sub.isBoxingSpecial) ? ' ▾' : '';
                    wEl.textContent = `${subEarned}% / ${sub.weight}%${arrow}`;
                }
            });
        } else if (unit.type === 'csat_rotating') {
            (unit.tracks || []).forEach(track => {
                (track.scrItems || []).forEach(item => {
                    const checked = !!report.checks[item.id];
                    document.getElementById(`sub-row-${domScope}-${item.id}`)?.classList.toggle('checked-row', checked);
                    document.getElementById(`sub-cb-${domScope}-${item.id}`)?.classList.toggle('checked', checked);
                });
                if (track.altPractice) {
                    const hwChecked = !!report.checks[track.altPractice.id];
                    document.getElementById(`sub-row-${domScope}-${track.altPractice.id}`)?.classList.toggle('checked-row', hwChecked);
                    document.getElementById(`sub-cb-${domScope}-${track.altPractice.id}`)?.classList.toggle('checked', hwChecked);
                }
                const trackEarned = typeof getCsatTrackEarnedPercentage === 'function' ? getCsatTrackEarnedPercentage(report, track) : 0;
                const trackFull = Math.abs(trackEarned - (track.weight || 8)) < 0.02;
                const trackBox = document.getElementById(`csat-track-${domScope}-${track.id}`);
                if (trackBox) trackBox.classList.toggle('ma-track-complete', trackFull);
                const trackW = document.getElementById(`csat-track-w-${domScope}-${track.id}`);
                if (trackW) {
                    trackW.textContent = `${trackEarned}% / ${track.weight}%`;
                    trackW.className = `mono-pill ${trackFull ? 'pill-emerald' : ''}`;
                }
            });
        } else if (unit.type === 'grouped_sections') {
            (unit.sections || []).forEach(sec => {
                let secEarned = 0;
                (sec.subItems || []).forEach(item => {
                    const checked = !!report.checks[item.id];
                    if (checked) secEarned += item.weight;
                    document.getElementById(`sub-row-${domScope}-${item.id}`)?.classList.toggle('checked-row', checked);
                    document.getElementById(`sub-cb-${domScope}-${item.id}`)?.classList.toggle('checked', checked);
                });
                secEarned = Math.round(secEarned * 100) / 100;
                const secFull = Math.abs(secEarned - sec.weight) < 0.02;
                const secW = document.getElementById(`grp-sec-w-${domScope}-${sec.id}`);
                if (secW) {
                    secW.textContent = `${secEarned}% / ${sec.weight}%`;
                    secW.className = `mono-pill ${secFull ? 'pill-emerald' : ''}`;
                }
            });
        } else if (unit.type === 'math_science_combo') {
            const maCfg = unit.mathAptitude || { weight: 8.0, items: [] };
            const maItems = maCfg.items || [];
            maItems.forEach(item => {
                const checked = !!report.checks[item.id];
                document.getElementById(`sub-row-${domScope}-${item.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${item.id}`)?.classList.toggle('checked', checked);

                const hw = item.homeworkItem;
                const hwChecked = hw ? (report.checks[hw.id] === true || (checked && report.checks[hw.id] === undefined)) : false;
                if (hw) {
                    document.getElementById(`sub-row-${domScope}-${hw.id}`)?.classList.toggle('checked-row', hwChecked);
                    document.getElementById(`sub-cb-${domScope}-${hw.id}`)?.classList.toggle('checked', hwChecked);
                }
                const trackBox = document.getElementById(`ma-track-${domScope}-${item.id}`);
                if (trackBox) trackBox.classList.toggle('ma-track-complete', checked && hwChecked);

                const trackEarned = (checked ? item.weight : 0) + (hw && hwChecked ? hw.weight : 0);
                const wEl = document.getElementById(`sub-w-${domScope}-${item.id}`);
                if (wEl) wEl.textContent = `${trackEarned}% / ${item.weight + (hw ? hw.weight : 0)}%`;
            });
            const maEarned = (typeof getMathAptitudeEarnedPercentage === 'function')
                ? getMathAptitudeEarnedPercentage(report, maCfg)
                : 0;
            const maPill = document.getElementById(`ma-earned-pill-${domScope}-${unit.id}`);
            if (maPill) {
                maPill.textContent = `${maEarned}% / ${maCfg.weight}%`;
                maPill.className = `mono-pill ${maEarned > 0 ? 'pill-emerald' : ''}`;
            }

            const sciCfg = unit.scienceItem || { id: 'sci_general', weight: 7.0 };
            const sciChecked = report.checks[sciCfg.id] === true
                || (report.checks[sciCfg.id] === undefined && (report.checks['unit_2_science'] === true || isLegacyUnitCompleted(report, 'unit_2_science')));
            document.getElementById(`sub-row-${domScope}-${sciCfg.id}`)?.classList.toggle('checked-row', sciChecked);
            document.getElementById(`sub-cb-${domScope}-${sciCfg.id}`)?.classList.toggle('checked', sciChecked);
            const sciPill = document.getElementById(`sci-earned-pill-${domScope}-${unit.id}`);
            if (sciPill) {
                sciPill.textContent = `${sciChecked ? sciCfg.weight : 0}% / ${sciCfg.weight}%`;
                sciPill.className = `mono-pill ${sciChecked ? 'pill-emerald' : ''}`;
            }
        } else if (unit.type === 'subitems_checklist' || unit.type === 'day_schedule_dual') {
            (unit.subItems || []).forEach(item => {
                const checked = !!report.checks[item.id];
                document.getElementById(`sub-row-${domScope}-${item.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${item.id}`)?.classList.toggle('checked', checked);
            });
        } else if (unit.type === 'answer_writing' && Array.isArray(unit.subItems)) {
            const aw = report.answerWriting || {};
            unit.subItems.forEach(item => {
                const checked = item.id === 'aw_writing'
                    ? Boolean(report.checks['aw_writing'] === true || aw.completed === true)
                    : Boolean(report.checks[item.id] === true);
                document.getElementById(`sub-row-${domScope}-${item.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${item.id}`)?.classList.toggle('checked', checked);
            });
        } else if (unit.type === 'objective_split') {
            [...(unit.primaryItems || []), ...(unit.mainItems || [])].forEach(item => {
                const checked = !!report.checks[item.id];
                document.getElementById(`sub-row-${domScope}-${item.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${item.id}`)?.classList.toggle('checked', checked);
            });
        }
    });

    // Mobile Screen Penalty & Genuine Use Enclosure live DOM sync
    const mobPen = (typeof getMobileScreenPenaltyDetails === 'function')
        ? getMobileScreenPenaltyDetails(dateStr)
        : { active: false, totalMin: 0, genuineMin: 0, wasteMin: 0, penalty: 0, threshold: 60 };
    const mobPill = document.getElementById(`mob-penalty-pill-${domScope}`);
    if (mobPill) {
        mobPill.className = `mono-pill ${mobPen.penalty > 0 ? 'pill-crimson' : 'pill-emerald'}`;
        mobPill.textContent = !mobPen.active
            ? '0% Penalty (Legacy Date)'
            : (mobPen.penalty > 0
                ? `⚠ -5% Mobile Penalty (Waste: ${mobPen.wasteMin}m > 60m)`
                : (mobPen.totalMin > 0
                    ? `0% Penalty (Waste: ${mobPen.wasteMin}m ≤ 60m)`
                    : 'Mobile Waste > 60m = -5% Penalty'));
    }
    const encLine = document.getElementById(`enclosure-calc-line-${domScope}`);
    if (encLine) {
        encLine.className = `mono-pill ${mobPen.penalty > 0 ? 'pill-crimson' : 'pill-emerald'}`;
        encLine.textContent = `Total ${mobPen.totalMin}m − Genuine ${mobPen.genuineMin}m = Waste ${mobPen.wasteMin}m (${mobPen.penalty > 0 ? '-5% Penalty' : '0% Penalty ✓'})`;
    }
    const encBadge = document.getElementById(`enclosure-btn-badge-${domScope}`);
    if (encBadge) encBadge.textContent = mobPen.genuineMin > 0 ? `-${mobPen.genuineMin}m` : '▾';

    if (typeof updateHeaderBadge === 'function') updateHeaderBadge();
}

/* MODULE INTERACTION HANDLERS */
const SCREEN_TIME_FIELD_KEYS = [
    'mobileHr', 'mobileMin', 'mobileGenuineMin', 'mobileGenuineNote',
    'tabletHr', 'tabletMin', 'laptopHr', 'laptopMin', 'earbudsHr', 'earbudsMin', 'screenRemark'
];

function guardTodayOnlyEdit(dateStr) {
    if (typeof isDateEditableTodayOnly === 'function' && !isDateEditableTodayOnly(dateStr)) {
        const isFuture = dateStr > TODAY_STR;
        showToast(isFuture
            ? `Fixed 24-Hour Rule: Future date (${formatDisplayDate(dateStr)}) cannot be edited.`
            : `Fixed 24-Hour Rule: Only Today's Daily Report (${formatDisplayDate(TODAY_STR)}) can be edited.`);
        return false;
    }
    return true;
}

function findItemMetaInSchema(checkId, dateStr) {
    const schema = getActiveMandateSchema(dateStr);
    for (let i = 0; i < schema.length; i++) {
        const u = schema[i];
        if (u.id === checkId) {
            return { unitId: u.id, unitTitle: u.title, itemName: u.title, weight: u.weight };
        }
        if (Array.isArray(u.subItems)) {
            const s = u.subItems.find(x => x.id === checkId);
            if (s) return { unitId: u.id, unitTitle: u.title, itemName: s.name, weight: s.weight };
        }
        if (u.type === 'csat_rotating') {
            for (const track of (u.tracks || [])) {
                const scr = (track.scrItems || []).find(x => x.id === checkId);
                if (scr) return { unitId: u.id, unitTitle: u.title, itemName: `${track.name} — ${scr.name}`, weight: scr.weight };
                if (track.altPractice && track.altPractice.id === checkId) {
                    return { unitId: u.id, unitTitle: u.title, itemName: `${track.name} — ${track.altPractice.name}`, weight: track.altPractice.weight };
                }
            }
        }
        if (u.type === 'grouped_sections') {
            for (const sec of (u.sections || [])) {
                const s = (sec.subItems || []).find(x => x.id === checkId);
                if (s) return { unitId: u.id, unitTitle: u.title, itemName: `${sec.title} — ${s.name}`, weight: s.weight };
            }
        }
        if (u.type === 'math_science_combo') {
            const maItems = (u.mathAptitude && u.mathAptitude.items) || [];
            const ms = maItems.find(x => x.id === checkId);
            if (ms) return { unitId: u.id, unitTitle: u.title, itemName: `Mathematical Aptitude — ${ms.name}`, weight: ms.weight };
            for (let j = 0; j < maItems.length; j++) {
                const hw = maItems[j].homeworkItem;
                if (hw && hw.id === checkId) {
                    return { unitId: u.id, unitTitle: u.title, itemName: `${maItems[j].name} — ${hw.name}`, weight: hw.weight };
                }
            }
            if (u.scienceItem && u.scienceItem.id === checkId) {
                return { unitId: u.id, unitTitle: u.title, itemName: u.scienceItem.name, weight: u.scienceItem.weight };
            }
        }
        if (u.type === 'objective_split') {
            const allObj = [...(u.primaryItems || []), ...(u.mainItems || [])];
            const os = allObj.find(x => x.id === checkId);
            if (os) return { unitId: u.id, unitTitle: u.title, itemName: os.name, weight: os.weight };
        }
    }
    return { unitId: '', unitTitle: 'Daily Report', itemName: checkId, weight: 0 };
}

function requestSelfControlConfirmation(dateStr, choice, domScope) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const existing = rep.bioAudit && rep.bioAudit.selfControl;
    if (existing === 'YES' || existing === 'NO') {
        showToast('Self Control is already locked for today (One-Time Selection Only).');
        return;
    }

    closeSelfControlConfirmModal();
    const isYes = (choice === 'YES');
    const modal = document.createElement('div');
    modal.id = 'sc-confirm-modal-overlay';
    modal.className = 'sc-confirm-backdrop';
    modal.innerHTML = `
        <div class="sc-confirm-card" role="dialog" aria-modal="true" aria-labelledby="sc-confirm-title">
            <div class="sc-confirm-icon ${isYes ? 'sci-yes' : 'sci-no'}">
                <span class="material-symbols-outlined">${isYes ? 'verified_user' : 'gpp_maybe'}</span>
            </div>
            <h3 id="sc-confirm-title" class="sc-confirm-title">
                ${isYes ? 'Are you sure to confirm YES? (+1%)' : 'Confirm Self Control — NO (0%)'}
            </h3>
            <p class="sc-confirm-body">
                ${isYes
                    ? 'Confirm that you truly maintained <strong>100% Self Control</strong> today (Zero Shorts + Zero Porn + Zero Group Fights + 7 hrs Sleep). This is a proud discipline achievement — once confirmed, your choice will be <strong>permanently locked</strong> for today and cannot be changed.'
                    : 'Honesty builds real discipline. Confirming <strong>NO</strong> will record <strong>0%</strong> and mark today\'s mandatory Self Control requirement as incomplete. Once confirmed, this choice will be <strong>permanently locked</strong> for today and cannot be changed.'}
            </p>
            <div class="sc-confirm-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="closeSelfControlConfirmModal()">Cancel</button>
                <button type="button" class="btn ${isYes ? 'btn-emerald' : 'btn-danger-outline'} btn-sm"
                    onclick="confirmAndLockSelfControl('${dateStr}', '${choice}', '${domScope}')">
                    <span class="material-symbols-outlined">${isYes ? 'lock' : 'check'}</span>
                    ${isYes ? 'Yes, Lock Achievement (+1%)' : 'OK, Confirm No (0%)'}
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function closeSelfControlConfirmModal() {
    const existing = document.getElementById('sc-confirm-modal-overlay');
    if (existing) existing.remove();
}

function confirmAndLockSelfControl(dateStr, choice, domScope) {
    closeSelfControlConfirmModal();
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const existing = rep.bioAudit && rep.bioAudit.selfControl;
    if (existing === 'YES' || existing === 'NO') {
        showToast('Self Control is already locked for today.');
        return;
    }

    rep.bioAudit.selfControl = choice;
    rep.checks['ex_self_control'] = (choice === 'YES');
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(
            rep,
            'ex_self_control',
            'unit_1_exercise',
            'Exercise & Health',
            choice === 'YES' ? 'Self Control — Maintained (YES)' : 'Self Control — Not Maintained (NO)',
            choice === 'YES' ? (typeof SELF_CONTROL_WEIGHT === 'number' ? SELF_CONTROL_WEIGHT : 1.0) : 0,
            choice === 'YES',
            choice === 'YES' ? 'LOCKED_YES' : 'LOCKED_NO'
        );
    }
    rep.updatedAt = new Date().toISOString();
    playTacticalSound(choice === 'YES' ? 'fanfare' : 'tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    renderDailyReportPage(getActiveReportContainer(domScope === 'modal'), dateStr, domScope === 'modal', newPct - prevPct);
    showToast(choice === 'YES'
        ? 'Self Control Locked: YES (+1%) ✓'
        : 'Self Control Locked: NO (0%)');
}

function getActiveReportContainer(isModal) {
    return isModal
        ? document.getElementById('overlay-report-container')
        : (document.getElementById('daily-report-mount') || document.getElementById('main-content'));
}

function toggleDirectUnit(dateStr, unitId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema().find(u => u.id === unitId);
    const currentlyDone = unit ? (getUnitEarnedPercentage(rep, unit) >= unit.weight - 0.02) : !!rep.checks[unitId];
    const nextState = !currentlyDone;
    rep.checks[unitId] = nextState;
    if (!rep.unitTimestamps) rep.unitTimestamps = {};
    if (nextState) {
        const now = new Date();
        rep.unitTimestamps[unitId] = {
            time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
            iso: now.toISOString()
        };
    } else {
        delete rep.unitTimestamps[unitId];
    }
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, unitId, unitId, unit ? unit.title : unitId, unit ? unit.title : unitId, unit ? unit.weight : 0, nextState);
    }
    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    if (newPct >= 100) playTacticalSound('fanfare');
    refreshReportDOMSurgically(dateStr, isModal, newPct - prevPct);
}

function toggleAnswerWritingUnit(dateStr, unitId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema(dateStr).find(u => u.id === unitId);
    const turnOn = unit ? (getUnitEarnedPercentage(rep, unit, dateStr) < unit.weight - 0.02) : !(rep.checks[unitId] === true || rep.answerWriting.completed === true);
    if (turnOn && rep.answerWriting.questionCount === 0) {
        ensureAnswerWritingQuestionsCount(rep.answerWriting, 1);
    }
    const papersOk = typeof areAllAnswerPapersSelected === 'function' ? areAllAnswerPapersSelected(rep.answerWriting) : true;
    const writingOn = turnOn && papersOk;
    const subs = (unit && Array.isArray(unit.subItems)) ? unit.subItems : [
        { id: 'aw_summary', name: 'Without Seeing Summary Writing', weight: 2 },
        { id: 'aw_writing', name: 'Answer Writing (2 Questions)', weight: 8 }
    ];
    subs.forEach(s => {
        if (s.id === 'aw_writing') {
            rep.checks['aw_writing'] = writingOn;
            if (typeof recordActivityTimestamp === 'function') {
                recordActivityTimestamp(rep, 'aw_writing', unitId, unit ? unit.title : 'Answer Writing', s.name, writingOn ? s.weight : 0, writingOn);
            }
        } else {
            rep.checks[s.id] = turnOn;
            if (typeof recordActivityTimestamp === 'function') {
                recordActivityTimestamp(rep, s.id, unitId, unit ? unit.title : 'Answer Writing', s.name, turnOn ? s.weight : 0, turnOn);
            }
        }
    });
    rep.checks[unitId] = writingOn && turnOn;
    rep.answerWriting.completed = writingOn;
    saveDB(false);
    if (turnOn && !papersOk) {
        showToast('Select mandatory UPSC Paper (or Custom Paper) for each question to credit Answer Writing (+8%)!');
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
        return;
    }
    playTacticalSound('tick');
    refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
}

function toggleCsatTrackAll(dateStr, unitId, trackId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema(dateStr).find(u => u.id === unitId);
    const track = unit && (unit.tracks || []).find(t => t.id === trackId);
    if (!track) return;

    const currentEarned = typeof getCsatTrackEarnedPercentage === 'function' ? getCsatTrackEarnedPercentage(rep, track) : 0;
    const turnOn = currentEarned < (track.weight || 8) - 0.02;
    (track.scrItems || []).forEach(item => {
        rep.checks[item.id] = turnOn;
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, item.id, unit.id, unit.title, `${track.name} — ${item.name}`, item.weight, turnOn);
        }
    });
    if (track.altPractice) {
        rep.checks[track.altPractice.id] = turnOn;
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, track.altPractice.id, unit.id, unit.title, `${track.name} — ${track.altPractice.name}`, track.altPractice.weight, turnOn);
        }
    }
    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    if (newPct >= 100) playTacticalSound('fanfare');
    refreshReportDOMSurgically(dateStr, isModal, newPct - prevPct);
}

function toggleGroupedSectionAll(dateStr, unitId, secId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema(dateStr).find(u => u.id === unitId);
    const sec = unit && (unit.sections || []).find(s => s.id === secId);
    if (!sec) return;

    let secEarned = 0;
    (sec.subItems || []).forEach(s => { if (rep.checks[s.id]) secEarned += s.weight; });
    const turnOn = secEarned < (sec.weight || 10) - 0.02;
    (sec.subItems || []).forEach(s => {
        rep.checks[s.id] = turnOn;
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, s.id, unit.id, unit.title, `${sec.title} — ${s.name}`, s.weight, turnOn);
        }
    });
    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    if (newPct >= 100) playTacticalSound('fanfare');
    refreshReportDOMSurgically(dateStr, isModal, newPct - prevPct);
}

function toggleMathAptitudeTrack(dateStr, trackId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema().find(u => u.type === 'math_science_combo');
    const maItems = (unit && unit.mathAptitude && unit.mathAptitude.items) || [];
    const track = maItems.find(x => x.id === trackId);
    if (!track) return;

    const turnOn = !rep.checks[trackId];
    rep.checks[trackId] = turnOn;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, trackId, unit.id, unit.title, `Mathematical Aptitude — ${track.name}`, track.weight, turnOn);
    }
    if (track.homeworkItem) {
        rep.checks[track.homeworkItem.id] = turnOn;
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, track.homeworkItem.id, unit.id, unit.title, `${track.name} — ${track.homeworkItem.name}`, track.homeworkItem.weight, turnOn);
        }
    }

    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    if (newPct >= 100) playTacticalSound('fanfare');
    refreshReportDOMSurgically(dateStr, isModal, newPct - prevPct);
}

function toggleCheckItem(dateStr, checkId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (checkId === 'ex_self_control') {
        requestSelfControlConfirmation(dateStr, 'YES', isModal ? 'modal' : 'page');
        return;
    }
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (checkId === 'aw_writing') {
        const nextAw = !rep.checks[checkId];
        if (nextAw) {
            if (!rep.answerWriting.questions || rep.answerWriting.questions.length === 0) {
                ensureAnswerWritingQuestionsCount(rep.answerWriting, 1);
                rep.checks['aw_writing'] = false;
                rep.answerWriting.completed = false;
                saveDB(false);
                showToast('Select mandatory UPSC Paper for Q1 to complete Answer Writing (+8%)!');
                renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
                return;
            }
            if (typeof areAllAnswerPapersSelected === 'function' && !areAllAnswerPapersSelected(rep.answerWriting)) {
                showToast('Paper Selection Mandatory: Please choose UPSC Paper (or Custom Paper) for every question first!');
                return;
            }
        }
    }
    rep.checks[checkId] = !rep.checks[checkId];
    if (checkId === 'aw_writing') {
        rep.answerWriting.completed = !!rep.checks[checkId];
    }
    if (typeof recordActivityTimestamp === 'function') {
        const meta = findItemMetaInSchema(checkId, dateStr);
        recordActivityTimestamp(rep, checkId, meta.unitId, meta.unitTitle, meta.itemName, meta.weight, !!rep.checks[checkId]);
    }
    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    if (newPct >= 100) playTacticalSound('fanfare');
    refreshReportDOMSurgically(dateStr, isModal, newPct - prevPct);
}

function toggleUnitMasterAll(dateStr, unitId, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema(dateStr).find(u => u.id === unitId);
    if (!unit) return;

    const turnOn = getUnitEarnedPercentage(rep, unit, dateStr) < unit.weight - 0.02;
    if (unit.type === 'csat_rotating') {
        const dow = new Date(dateStr + 'T00:00:00').getDay();
        const tracks = unit.tracks || [];
        if (turnOn) {
            const todayTrack = tracks.find(t => Array.isArray(t.scheduleDays) && t.scheduleDays.includes(dow)) || tracks[0];
            if (todayTrack) {
                (todayTrack.scrItems || []).forEach(item => {
                    rep.checks[item.id] = true;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, item.id, unit.id, unit.title, `${todayTrack.name} — ${item.name}`, item.weight, true);
                });
                if (todayTrack.altPractice) {
                    rep.checks[todayTrack.altPractice.id] = true;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, todayTrack.altPractice.id, unit.id, unit.title, `${todayTrack.name} — ${todayTrack.altPractice.name}`, todayTrack.altPractice.weight, true);
                }
            }
        } else {
            tracks.forEach(t => {
                (t.scrItems || []).forEach(item => {
                    if (rep.checks[item.id]) {
                        rep.checks[item.id] = false;
                        if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, item.id, unit.id, unit.title, `${t.name} — ${item.name}`, item.weight, false);
                    }
                });
                if (t.altPractice && rep.checks[t.altPractice.id]) {
                    rep.checks[t.altPractice.id] = false;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, t.altPractice.id, unit.id, unit.title, `${t.name} — ${t.altPractice.name}`, t.altPractice.weight, false);
                }
            });
        }
        rep.checks[unit.id] = turnOn;
    } else if (unit.type === 'grouped_sections') {
        (unit.sections || []).forEach(sec => {
            (sec.subItems || []).forEach(s => {
                rep.checks[s.id] = turnOn;
                if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, `${sec.title} — ${s.name}`, s.weight, turnOn);
            });
        });
        rep.checks[unit.id] = turnOn;
    } else if (unit.type === 'math_science_combo') {
        const dow = new Date(dateStr + 'T00:00:00').getDay();
        const maItems = (unit.mathAptitude && unit.mathAptitude.items) || [];
        const sciId = (unit.scienceItem && unit.scienceItem.id) || 'sci_general';
        if (turnOn) {
            const todayItem = maItems.find(s => Array.isArray(s.scheduleDays) && s.scheduleDays.includes(dow)) || maItems[0];
            if (todayItem) {
                rep.checks[todayItem.id] = true;
                if (typeof recordActivityTimestamp === 'function') {
                    recordActivityTimestamp(rep, todayItem.id, unit.id, unit.title, `Mathematical Aptitude — ${todayItem.name}`, todayItem.weight, true);
                }
                if (todayItem.homeworkItem) {
                    rep.checks[todayItem.homeworkItem.id] = true;
                    if (typeof recordActivityTimestamp === 'function') {
                        recordActivityTimestamp(rep, todayItem.homeworkItem.id, unit.id, unit.title, `${todayItem.name} — ${todayItem.homeworkItem.name}`, todayItem.homeworkItem.weight, true);
                    }
                }
            }
            rep.checks[sciId] = true;
            if (typeof recordActivityTimestamp === 'function') {
                recordActivityTimestamp(rep, sciId, unit.id, unit.title, unit.scienceItem ? unit.scienceItem.name : 'General Science', unit.scienceItem ? unit.scienceItem.weight : 7, true);
            }
        } else {
            maItems.forEach(s => {
                if (rep.checks[s.id]) {
                    rep.checks[s.id] = false;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, `Mathematical Aptitude — ${s.name}`, s.weight, false);
                }
                if (s.homeworkItem && rep.checks[s.homeworkItem.id]) {
                    rep.checks[s.homeworkItem.id] = false;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.homeworkItem.id, unit.id, unit.title, `${s.name} — ${s.homeworkItem.name}`, s.homeworkItem.weight, false);
                }
            });
            rep.checks[sciId] = false;
            if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, sciId, unit.id, unit.title, 'General Science', 7, false);
            rep.checks['unit_2_science'] = false;
            rep.checks['unit_math_aptitude'] = false;
        }
        rep.checks[unit.id] = turnOn;
    } else if (unit.type === 'objective_split') {
        [...(unit.primaryItems || []), ...(unit.mainItems || [])].forEach(i => {
            rep.checks[i.id] = turnOn;
            if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, i.id, unit.id, unit.title, i.name, i.weight, turnOn);
        });
        rep.checks[unit.id] = turnOn;
    } else if (unit.subItems) {
        unit.subItems.forEach(s => {
            rep.checks[s.id] = turnOn;
            if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, s.name, s.weight, turnOn);
        });
        rep.checks[unit.id] = turnOn;
    } else {
        rep.checks[unit.id] = turnOn;
        if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, unit.id, unit.id, unit.title, unit.title, unit.weight, turnOn);
    }

    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
}

function toggleGroupMaster(dateStr, groupType, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (typeof isStrictDisciplineModeActive === 'function' && isStrictDisciplineModeActive()) {
        showToast('Strict Discipline Mode Active: Log Running, Boxing & Meditation individually.');
        return;
    }
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (groupType === 'exercise') {
        const exUnit = getActiveMandateSchema().find(u => u.type === 'exercise_complex') || MANDATE_SCHEMA[0];
        const nonScWeight = 14.0;
        const nonScEarned = getExerciseSubItemEarnedWeight(rep, { id: 'ex_running', weight: 5 })
            + getExerciseSubItemEarnedWeight(rep, { id: 'ex_boxing', weight: 5 })
            + getExerciseSubItemEarnedWeight(rep, { id: 'ex_meditation', weight: 4 });
        const turnOn = nonScEarned < nonScWeight - 0.02;
        exUnit.subItems.forEach(s => {
            if (s.id === 'ex_self_control') return; // Self Control requires explicit one-time confirmation
            rep.checks[s.id] = turnOn;
            if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, exUnit.id, exUnit.title, s.name, s.weight, turnOn);
        });
        rep.runningData.runKm = turnOn ? (parseFloat(rep.runningData.runKm) >= 3 ? rep.runningData.runKm : '3.0') : '';
        rep.runningData.totalRunDistanceKm = rep.runningData.runKm;
        rep.runningData.runningCapTier = turnOn ? '3KM' : '';
        if (!turnOn) rep.heavyWorkoutMinutes = '';
        rep.meditationMinutes = turnOn ? '20' : '';
        rep.boxingMinutes = turnOn ? '20' : '';
        rep.updatedAt = new Date().toISOString();
        playTacticalSound('tick');
        saveDB(false);
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
        if (turnOn && !(rep.bioAudit && (rep.bioAudit.selfControl === 'YES' || rep.bioAudit.selfControl === 'NO'))) {
            showToast('Exercise ticked! Please confirm Self Control (1%) separately using its One-Time button.');
        }
    }
}

function confirmAndMarkAllUnits(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (typeof isStrictDisciplineModeActive === 'function' && isStrictDisciplineModeActive()) {
        showToast('Strict Discipline Mode Active: One-click "Check All" is disabled. Tick each module honestly.');
        return;
    }
    const ok = window.confirm(`Confirm: Mark ALL modules as completed for ${formatDisplayDate(dateStr)}? (Self Control requires its own One-Time confirmation.)`);
    if (!ok) return;
    markAllUnits(dateStr, true, isModal);
}

function markAllUnits(dateStr, state, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const dow = new Date(dateStr + 'T00:00:00').getDay();
    getActiveMandateSchema(dateStr).forEach(unit => {
        if (unit.type === 'exercise_complex') {
            unit.subItems.forEach(s => {
                if (s.id === 'ex_self_control') return; // Never bypass one-time Self Control lock
                rep.checks[s.id] = state;
                if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, s.name, s.weight, state);
            });
            rep.runningData.runKm = state ? '3.0' : '';
            rep.runningData.totalRunDistanceKm = state ? '3.0' : '';
            rep.runningData.runningCapTier = state ? '3KM' : '';
            if (!state) rep.heavyWorkoutMinutes = '';
            rep.meditationMinutes = state ? '20' : '';
            rep.boxingMinutes = state ? '20' : '';
            if (state && !rep.wakeupLog) rep.wakeupLog = '05:00 AM';
        } else if (unit.type === 'csat_rotating') {
            const tracks = unit.tracks || [];
            if (state) {
                const todayTrack = tracks.find(t => Array.isArray(t.scheduleDays) && t.scheduleDays.includes(dow)) || tracks[0];
                if (todayTrack) {
                    (todayTrack.scrItems || []).forEach(item => {
                        rep.checks[item.id] = true;
                        if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, item.id, unit.id, unit.title, `${todayTrack.name} — ${item.name}`, item.weight, true);
                    });
                    if (todayTrack.altPractice) {
                        rep.checks[todayTrack.altPractice.id] = true;
                        if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, todayTrack.altPractice.id, unit.id, unit.title, `${todayTrack.name} — ${todayTrack.altPractice.name}`, todayTrack.altPractice.weight, true);
                    }
                }
            } else {
                tracks.forEach(t => {
                    (t.scrItems || []).forEach(item => { rep.checks[item.id] = false; });
                    if (t.altPractice) rep.checks[t.altPractice.id] = false;
                });
            }
            rep.checks[unit.id] = state;
        } else if (unit.type === 'grouped_sections') {
            (unit.sections || []).forEach(sec => {
                (sec.subItems || []).forEach(s => {
                    rep.checks[s.id] = state;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, `${sec.title} — ${s.name}`, s.weight, state);
                });
            });
            rep.checks[unit.id] = state;
        } else if (unit.type === 'math_science_combo') {
            const maItems = (unit.mathAptitude && unit.mathAptitude.items) || [];
            const sciId = (unit.scienceItem && unit.scienceItem.id) || 'sci_general';
            if (state) {
                const todayItem = maItems.find(s => Array.isArray(s.scheduleDays) && s.scheduleDays.includes(dow)) || maItems[0];
                if (todayItem) {
                    rep.checks[todayItem.id] = true;
                    if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, todayItem.id, unit.id, unit.title, `Mathematical Aptitude — ${todayItem.name}`, todayItem.weight, true);
                    if (todayItem.homeworkItem) {
                        rep.checks[todayItem.homeworkItem.id] = true;
                        if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, todayItem.homeworkItem.id, unit.id, unit.title, `${todayItem.name} — ${todayItem.homeworkItem.name}`, todayItem.homeworkItem.weight, true);
                    }
                }
                rep.checks[sciId] = true;
                if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, sciId, unit.id, unit.title, 'General Science', 7, true);
            } else {
                maItems.forEach(s => {
                    rep.checks[s.id] = false;
                    if (s.homeworkItem) rep.checks[s.homeworkItem.id] = false;
                });
                rep.checks[sciId] = false;
                rep.checks['unit_2_science'] = false;
                rep.checks['unit_math_aptitude'] = false;
            }
            rep.checks[unit.id] = state;
        } else if (unit.type === 'objective_split') {
            [...(unit.primaryItems || []), ...(unit.mainItems || [])].forEach(i => { rep.checks[i.id] = state; });
            rep.checks[unit.id] = state;
        } else if (unit.type === 'answer_writing') {
            rep.checks[unit.id] = state;
            (unit.subItems || []).forEach(s => {
                rep.checks[s.id] = state;
                if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, s.name, s.weight, state);
            });
            rep.answerWriting.completed = state;
            if (state && rep.answerWriting.questionCount === 0) ensureAnswerWritingQuestionsCount(rep.answerWriting, 1);
        } else if (unit.subItems) {
            unit.subItems.forEach(s => {
                rep.checks[s.id] = state;
                if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, s.id, unit.id, unit.title, s.name, s.weight, state);
            });
            rep.checks[unit.id] = state;
        } else {
            rep.checks[unit.id] = state;
            if (typeof recordActivityTimestamp === 'function') recordActivityTimestamp(rep, unit.id, unit.id, unit.title, unit.title, unit.weight, state);
        }
    });
    rep.updatedAt = new Date().toISOString();
    playTacticalSound(state ? 'fanfare' : 'tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
}

function deleteDayReport(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const ok = window.confirm(`Reset checks, topics, and telemetry for ${formatDisplayDate(dateStr)}? (Locked Self Control choice is preserved.)`);
    if (!ok) return;
    const prevRep = ensureReportStructure(portalDB.reports[dateStr] || createBlankReport(''));
    const backupSnapshot = JSON.parse(JSON.stringify(prevRep));
    const lockedSelfControl = (prevRep.bioAudit && (prevRep.bioAudit.selfControl === 'YES' || prevRep.bioAudit.selfControl === 'NO'))
        ? prevRep.bioAudit.selfControl
        : '';
    const fresh = createBlankReport('');
    if (lockedSelfControl) {
        fresh.bioAudit.selfControl = lockedSelfControl;
        fresh.checks['ex_self_control'] = (lockedSelfControl === 'YES');
        if (prevRep.itemTimestamps && prevRep.itemTimestamps['ex_self_control']) {
            fresh.itemTimestamps['ex_self_control'] = prevRep.itemTimestamps['ex_self_control'];
        }
    }
    if (prevRep.rewardBypasses && (prevRep.rewardBypasses.exerciseSubId || prevRep.rewardBypasses.studyUnitId)) {
        fresh.rewardBypasses = JSON.parse(JSON.stringify(prevRep.rewardBypasses));
    }
    portalDB.reports[dateStr] = fresh;
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast(`Report Reset for ${formatDisplayDate(dateStr)}`, {
        undoLabel: 'Undo Reset',
        duration: 5500,
        onUndo: () => {
            portalDB.reports[dateStr] = ensureReportStructure(backupSnapshot);
            saveDB(false);
            renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
            showToast('Daily Report Restored ✓');
        }
    });
}

function unlockPastDateWithReason(dateStr, isModal) {
    showToast('Fixed 24-Hour Rule: Past & Future dates are permanently sealed and cannot be unlocked.');
}

function toggleWarModeForDate(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (rep.warMode && rep.warMode.active) {
        if (!window.confirm('Deactivate War Mode banner for today?')) return;
        rep.warMode = { active: false, trigger: '', activatedAt: '' };
        saveDB(false);
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
        showToast('War Mode Deactivated');
        return;
    }
    const trig = window.prompt(
        'ACTIVATE WAR MODE (Opposite Reaction & Ego Energy Divert):\nChoose or enter Trigger (1: Hostile Enemy Look | 2: Shrinking/Suspicious Environment | 3: Gossip/Demeaning Talk | 4: Neighbour Conflict | or custom):',
        'Opposite Reaction — 100% Daily Report Focus'
    );
    if (trig === null) return;
    const map = {
        '1': 'Hostile Enemy Presence / Provocative Look',
        '2': 'Shrinking / Suspicious Environment',
        '3': 'Gossip & Demeaning Talk',
        '4': 'Neighbour / Adversary Preparing for Conflict'
    };
    const label = map[trig.trim()] || trig.trim() || 'High-Intensity Focus Surge';
    rep.warMode = {
        active: true,
        trigger: label,
        activatedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    };
    rep.updatedAt = new Date().toISOString();
    if (typeof playTacticalSound === 'function') playTacticalSound('fanfare');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast('⚡ WAR MODE ACTIVATED — Channel 100% Energy into Today\'s Daily Report!');
}

function toggleStreakFreezeForDate(dateStr, isModal) {
    const yesterdayStr = getDateOffsetStr(TODAY_STR, -1);
    if (dateStr !== TODAY_STR && dateStr !== yesterdayStr) {
        showToast('Sick Shield can only be applied on Today or Yesterday (no retroactive or future shields).');
        return;
    }
    if (!portalDB.streakFreezes) portalDB.streakFreezes = {};
    if (!portalDB.streakFreezeUsedCount) portalDB.streakFreezeUsedCount = {};
    const ym = dateStr.slice(0, 7);
    if (portalDB.streakFreezes[dateStr]) {
        if (dateStr !== TODAY_STR) {
            showToast('Past Sick Shield cannot be removed to recycle monthly quota.');
            return;
        }
        delete portalDB.streakFreezes[dateStr];
        saveDB(false);
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
        showToast('Streak Shield Removed (monthly quota remains consumed)');
        return;
    }
    const usedActive = getMonthlyFreezeCount(ym);
    const usedTotal = Math.max(usedActive, portalDB.streakFreezeUsedCount[ym] || 0);
    if (usedTotal >= 2) {
        showToast('Monthly limit reached: Max 2 Sick/Emergency Shields per month.');
        return;
    }
    const reason = window.prompt('Sick / Emergency Shield protects your streak without awarding stars. Enter reason:', 'Rest & Recovery');
    if (reason === null) return;
    portalDB.streakFreezes[dateStr] = {
        reason: (reason || 'Recovery Shield').trim(),
        appliedAt: new Date().toISOString()
    };
    portalDB.streakFreezeUsedCount[ym] = usedTotal + 1;
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast('🛡️ Streak Shield Activated');
}

function updateDayInstruction(dateStr, text) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    portalDB.reports[dateStr].instruction = text;
    saveDB(false);
}

function saveUnitNote(dateStr, unitId, text) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.unitNotes[unitId] = text;
    saveDB(false);
}

function pushUnitNoteToRevision(dateStr, unitId, unitTitle) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const note = (rep.unitNotes && rep.unitNotes[unitId])
        ? rep.unitNotes[unitId].trim()
        : (unitId === 'unit_11_answer' && rep.answerWriting ? (rep.answerWriting.topic || '').trim() : '');
    const label = note ? `${unitTitle}: ${note}` : `${unitTitle} (${dateStr})`;
    portalDB.revisionQueue.unshift({
        id: 'rev_' + Date.now(),
        title: label,
        date: dateStr
    });
    saveDB(false);
    showToast('Topic Added to Revision Queue ✓');
}

function buildRunningSummaryText(report, dateStr) {
    const rData = (report && report.runningData) ? report.runningData : {};
    const runKmVal = rData.runKm !== '' && rData.runKm !== undefined ? rData.runKm : (rData.totalRunDistanceKm || '');
    const runDirect = typeof getRunningDirectEarnedWeight === 'function' ? getRunningDirectEarnedWeight(report) : 0;
    const compInfo = typeof getHeavyWorkoutEarnedInfo === 'function' ? getHeavyWorkoutEarnedInfo(report && report.heavyWorkoutMinutes, dateStr) : { weight: 0, fireStar: 0 };
    const heavyMin = parseFloat(report && report.heavyWorkoutMinutes) || 0;

    if (parseFloat(runKmVal) > 0 || runDirect > 0) {
        const walkBit = parseFloat(rData.walkKm) > 0 ? ` • Walk: ${rData.walkKm} KM (${rData.walkTimeMin || 0}m)` : '';
        const compBit = (runDirect < 5.0 && compInfo.weight > runDirect)
            ? ` • Comp: Heavy Workout ${heavyMin}m (${compInfo.weight}%${compInfo.fireStar ? ' + 🔥' : ''})`
            : '';
        return `${runKmVal || '3'} KM (${rData.totalRunTimeMin || 0}m ${rData.totalRunTimeSec || 0}s) • 1.6K: ${rData.run16KmMin || 0}m ${rData.run16KmSec || 0}s • 5K: ${rData.run5KmMin || 0}m ${rData.run5KmSec || 0}s${walkBit}${compBit}`;
    }
    if (heavyMin > 0) {
        return `Compensation: Heavy Workout / Gym Full Body Exercise — ${report.heavyWorkoutMinutes} Min (${compInfo.weight}%${compInfo.fireStar ? ' + Fire Star 🔥' : ''})`;
    }
    return 'Click to enter Running KM & Time (3 KM = 5% Full • ~25 min)';
}

function handleRunningRowClick(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    runningDrawerOpenState[dateStr] = !runningDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`running-drawer-${domScope}`)?.classList.toggle('open', !!runningDrawerOpenState[dateStr]);
}

function toggleCompensationDrawer(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    compensationDrawerOpenState[dateStr] = !compensationDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`compensation-drawer-${domScope}`)?.classList.toggle('open', !!compensationDrawerOpenState[dateStr]);
    document.getElementById(`compensation-btn-${domScope}`)?.classList.toggle('comp-open', !!compensationDrawerOpenState[dateStr]);
}

function selectHeavyWorkoutMinutes(dateStr, minsStr, isModal, keepOpen = false) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const runDirect = typeof getRunningDirectEarnedWeight === 'function' ? getRunningDirectEarnedWeight(rep) : 0;
    const m = parseFloat(minsStr) || 0;
    if (runDirect >= 5.0 && m > 0) {
        showToast('Running 5% is already completed today. Clear Running to use Compensation.');
        return;
    }
    rep.heavyWorkoutMinutes = minsStr;
    const compInfo = getHeavyWorkoutEarnedInfo(minsStr, dateStr);
    const totalEarned = getRunningCapEarnedWeight(rep, dateStr);
    rep.checks['ex_running'] = totalEarned > 0;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(
            rep,
            'ex_running',
            'unit_1_exercise',
            'Exercise & Health',
            m > 0 ? `Compensation: Heavy Workout / Gym (${m} Min${compInfo.fireStar ? ' • Fire Star 🔥' : ''})` : 'Running / Compensation',
            totalEarned,
            totalEarned > 0,
            compInfo.fireStar ? 'COMPENSATION_FIRE_STAR' : ''
        );
    }
    if (!keepOpen) playTacticalSound(compInfo.fireStar ? 'fanfare' : 'tick');
    saveDB(false);
    if (keepOpen) {
        refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    } else {
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    }
}

function toggleWalkingInsideRunning(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    walkingSectionOpenState[dateStr] = !walkingSectionOpenState[dateStr];
    rep.runningData.walkEnabled = walkingSectionOpenState[dateStr];
    saveDB(false);
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`walking-subbox-${domScope}`)?.classList.toggle('open', !!walkingSectionOpenState[dateStr]);
}

function autoSyncTotalRunningDistance(dateStr, val, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData.runKm = val;
    rep.runningData.totalRunDistanceKm = val;
    const km = parseFloat(val) || 0;
    if (km >= 5) rep.runningData.runningCapTier = '5KM_PLUS';
    else if (km >= 4) rep.runningData.runningCapTier = '4KM';
    else if (km >= 3) rep.runningData.runningCapTier = '3KM';
    else rep.runningData.runningCapTier = '';
    const earned = getRunningCapEarnedWeight(rep);
    rep.checks['ex_running'] = earned > 0;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, 'ex_running', 'unit_1_exercise', 'Exercise & Health', `Running (${km} KM)`, earned, earned > 0);
    }
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
}

function saveRunningTelemetryField(dateStr, key, val, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData[key] = val;
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal, 0);
}

function submitRunningModule(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData.submitted = true;
    runningDrawerOpenState[dateStr] = false;
    const earned = getRunningCapEarnedWeight(rep);
    if (typeof recordActivityTimestamp === 'function' && earned > 0) {
        recordActivityTimestamp(rep, 'ex_running', 'unit_1_exercise', 'Exercise & Health', `Running (${rep.runningData.runKm || 3} KM)`, earned, true);
    }
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast('Running & Walking Telemetry Saved ✓');
}

function clearRunningData(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData = createBlankReport().runningData;
    const earned = getRunningCapEarnedWeight(rep);
    rep.checks['ex_running'] = earned > 0;
    walkingSectionOpenState[dateStr] = false;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, 'ex_running', 'unit_1_exercise', 'Exercise & Health', earned > 0 ? 'Compensation: Heavy Workout' : 'Running', earned, earned > 0);
    }
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
}

function toggleMeditationDrawer(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    meditationDrawerOpenState[dateStr] = !meditationDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`meditation-drawer-${domScope}`)?.classList.toggle('open', !!meditationDrawerOpenState[dateStr]);
}

function selectMeditationMinutes(dateStr, minsStr, isModal, keepOpen = false) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.meditationMinutes = minsStr;
    const m = parseFloat(minsStr) || 0;
    rep.checks['ex_meditation'] = m > 0;
    const earned = getMeditationEarnedWeight(minsStr);
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, 'ex_meditation', 'unit_1_exercise', 'Exercise & Health', `Meditation (${m} Min)`, earned, earned > 0);
    }
    if (!keepOpen) playTacticalSound('tick');
    saveDB(false);
    if (keepOpen) {
        refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    } else {
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    }
}

function toggleBoxingDrawer(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    boxingDrawerOpenState[dateStr] = !boxingDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`boxing-drawer-${domScope}`)?.classList.toggle('open', !!boxingDrawerOpenState[dateStr]);
}

function selectBoxingMinutes(dateStr, minsStr, isModal, keepOpen = false) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.boxingMinutes = minsStr;
    const m = parseFloat(minsStr) || 0;
    rep.checks['ex_boxing'] = m > 0;
    const earned = getBoxingEarnedInfo(minsStr).weight;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, 'ex_boxing', 'unit_1_exercise', 'Exercise & Health', `Boxing (${m} Min)`, earned, earned > 0);
    }
    if (!keepOpen) playTacticalSound('tick');
    saveDB(false);
    if (keepOpen) {
        refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    } else {
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    }
}

function selectBioOption(dateStr, fieldKey, val, domScope) {
    if (fieldKey === 'selfControl') {
        requestSelfControlConfirmation(dateStr, val, domScope);
        return;
    }
    if (!guardTodayOnlyEdit(dateStr)) return;
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.bioAudit[fieldKey] = (rep.bioAudit[fieldKey] === val) ? '' : val;
    playTacticalSound('tick');
    saveDB(false);
    const newPct = calculateReportPercentage(dateStr);
    renderDailyReportPage(getActiveReportContainer(domScope === 'modal'), dateStr, domScope === 'modal', newPct - prevPct);
}

function toggleEnclosureBox(dateStr, domScope) {
    enclosureDrawerOpenState[dateStr] = !enclosureDrawerOpenState[dateStr];
    const drawer = document.getElementById(`enclosure-drawer-${domScope}`);
    if (drawer) {
        const isOpen = !!enclosureDrawerOpenState[dateStr];
        drawer.classList.toggle('open', isOpen);
        drawer.style.padding = isOpen ? '10px 12px' : '0 12px';
    }
}

function updateBioText(dateStr, fieldKey, text, domScope = 'page') {
    if (SCREEN_TIME_FIELD_KEYS.includes(fieldKey)) {
        if (typeof isScreenTimeEditable === 'function' && !isScreenTimeEditable(dateStr)) {
            showToast('Multi-Device Screen Time can only be edited within its 5-day window (not future dates).');
            return;
        }
    } else {
        if (!guardTodayOnlyEdit(dateStr)) return;
    }
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.bioAudit[fieldKey] = text;
    saveDB(false);

    if (fieldKey === 'mobileHr' || fieldKey === 'mobileMin' || fieldKey === 'mobileGenuineMin') {
        const newPct = calculateReportPercentage(dateStr);
        refreshReportDOMSurgically(dateStr, domScope === 'modal', newPct - prevPct);
    }
}

/* STUDY TIMER PER-MODULE SYNC (#1) + MORNING PLAN & NIGHT CLOSURE HANDLERS (#5) */
function getModuleTimerMinForDate(dateStr, unitId) {
    const sessions = (portalDB && Array.isArray(portalDB.studySessions)) ? portalDB.studySessions : [];
    const totalSec = sessions
        .filter(s => s && s.date === dateStr && s.unitId === unitId)
        .reduce((acc, s) => acc + (parseInt(s.durationSec, 10) || 0), 0);
    return Math.floor(totalSec / 60);
}

function updateMorningPlanItem(dateStr, idx, field, val) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (!Array.isArray(rep.morningPlan) || rep.morningPlan.length < 3) {
        rep.morningPlan = [{ text: '', done: false }, { text: '', done: false }, { text: '', done: false }];
    }
    rep.morningPlan[idx][field] = val;
    saveDB(false);
}

function updateNightClosureField(dateStr, field, val) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (!rep.nightClosure) rep.nightClosure = { todayWin: '', tomorrowFix: '', sealed: false };
    rep.nightClosure[field] = val;
    saveDB(false);
}

function saveNightClosureAndLogWin(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const winTxt = (rep.nightClosure && rep.nightClosure.todayWin || '').trim();
    if (!winTxt) {
        showToast('Enter your Winning Habit first to log it.');
        return;
    }
    if (!Array.isArray(portalDB.victoryLedger)) portalDB.victoryLedger = [];
    const todayWins = portalDB.victoryLedger.filter(v => v.date === dateStr);
    if (todayWins.length < 2 && !todayWins.some(v => (v.win || '').trim().toLowerCase() === winTxt.toLowerCase())) {
        portalDB.victoryLedger.unshift({
            id: 'win_' + Date.now(),
            date: dateStr,
            win: winTxt,
            score: calculateReportPercentage(dateStr)
        });
        showToast('Winning Habit Saved & Logged to Victory Ledger (+10 Pts) ✓');
    } else {
        showToast('Night Closure Saved ✓');
    }
    rep.nightClosure.sealed = true;
    saveDB(false);
}

function changeActiveReportDate(newDateStr, isModal) {
    if (!newDateStr) return;
    currentSelectedDate = newDateStr;
    if (isModal) {
        openDailyReportModal(newDateStr);
    } else {
        renderDailyReportPage(getActiveReportContainer(false), newDateStr, false);
    }
}

function submitAndConfirmReport(dateStr, isModal) {
    const comp = evaluateMandatoryCompliance(dateStr);
    saveDB(false);
    playTacticalSound(comp.isDayPassed ? 'fanfare' : 'tick');
    if (!comp.allMandatoryUnitsDone) {
        const names = comp.missingUnits.map(u => `${u.num}. ${u.title}`).join(', ');
        showToast(`Saved (${comp.scorePct}%) • Mandatory Incomplete: ${names}`);
    } else if (!comp.min33Met) {
        showToast(`Saved (${comp.scorePct}%) • Minimum 40% needed for Passing Status`);
    } else {
        showToast(`Daily Report Passed & Saved ✓ • Score: ${comp.scorePct}%`);
    }
    if (isModal) closeOverlay('date-editor-overlay');
}

/* ==========================================================================
   SUPPLEMENTARY MODULE 2: PROJECT GOLDEN STAR (BOTTOM OF DAILY REPORT)
   0% Weightage • Morning 15m + Evening 15m = 30m -> Radiant White Star Logo
   ========================================================================== */
function formatPgsSeconds(sec) {
    const s = Math.max(0, parseInt(sec, 10) || 0);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function buildProjectGoldenStarSectionHtml(dateStr, report, domScope, isModal, isLocked) {
    const info = typeof getProjectGoldenStarInfo === 'function'
        ? getProjectGoldenStarInfo(report)
        : { morningDone: false, eveningDone: false, morningNote: '', eveningNote: '', morningAt: '', eveningAt: '', completedMinutes: 0, totalMinutes: 30, progressPct: 0, whiteStar: 0 };

    const effDate = typeof PROJECT_GOLDEN_STAR_EFFECTIVE_DATE === 'string' ? PROJECT_GOLDEN_STAR_EFFECTIVE_DATE : '2026-12-27';
    const endDate = typeof PROJECT_GOLDEN_STAR_END_DATE === 'string' ? PROJECT_GOLDEN_STAR_END_DATE : '2026-12-31';
    const hasAnyLog = info.morningDone || info.eveningDone || info.morningNote.trim() || info.eveningNote.trim();
    if (dateStr >= endDate) return '';
    if (dateStr < effDate && !hasAnyLog) return '';

    return `<div id="pgs-mount-${domScope}">${buildProjectGoldenStarInnerHtml(dateStr, report, domScope, isModal, isLocked)}</div>`;
}

function buildProjectGoldenStarInnerHtml(dateStr, report, domScope, isModal, isLocked) {
    const info = typeof getProjectGoldenStarInfo === 'function' ? getProjectGoldenStarInfo(report) : {
        morningDone: false, eveningDone: false, morningAt: '', eveningAt: '', completedMinutes: 0, totalMinutes: 30, progressPct: 0, whiteStar: 0
    };
    const isEarned = info.whiteStar === 1;
    const smallStarSvg = typeof buildWhiteStarLogoSvg === 'function'
        ? buildWhiteStarLogoSvg(19, isEarned, isEarned ? 'ws-hero-earned' : '')
        : '';

    return `
        <div class="pgs-compact-box ${isEarned ? 'pgs-complete' : ''}" id="pgs-card-${domScope}">
            <div class="pgs-compact-head" onclick="toggleProjectGoldenStarMaster('${dateStr}', ${isModal})" title="Click to toggle both Morning &amp; Evening (30 min total)">
                <div class="pgs-compact-title">
                    <span class="pgs-mini-tag">PGS</span>
                    <strong>Project Golden Star</strong>
                    <span class="pgs-mini-meta">Supplementary • ~30m • 0%</span>
                </div>
                <div class="pgs-compact-star-pill ${isEarned ? 'earned' : ''}" title="${isEarned ? 'White Star Earned (30m Complete)' : 'Complete both Morning (15m) &amp; Evening (15m) for White Star'}">
                    ${smallStarSvg}
                    <span>${isEarned ? 'White Star ✓' : `${info.completedMinutes}/30m`}</span>
                </div>
            </div>

            <div class="pgs-two-lines">
                <button type="button" class="pgs-line-btn ${info.morningDone ? 'done' : ''}" ${isLocked ? 'disabled' : ''}
                    onclick="toggleProjectGoldenStarSlot('${dateStr}', 'morning', ${isModal})">
                    <span class="pgs-line-left">
                        <span class="mandate-checkbox pgs-sm-cb ${info.morningDone ? 'checked' : ''}" id="pgs-cb-morning-${domScope}">
                            <span class="material-symbols-outlined">check</span>
                        </span>
                        <span class="pgs-line-text"><strong>Morning (15m):</strong> Check Progress Report &amp; Start Day Loops</span>
                    </span>
                    <span class="pgs-line-right">${info.morningDone ? (info.morningAt ? `✓ ${escHtml(info.morningAt)}` : 'Done ✓') : '15 min'}</span>
                </button>

                <button type="button" class="pgs-line-btn ${info.eveningDone ? 'done' : ''}" ${isLocked ? 'disabled' : ''}
                    onclick="toggleProjectGoldenStarSlot('${dateStr}', 'evening', ${isModal})">
                    <span class="pgs-line-left">
                        <span class="mandate-checkbox pgs-sm-cb ${info.eveningDone ? 'checked' : ''}" id="pgs-cb-evening-${domScope}">
                            <span class="material-symbols-outlined">check</span>
                        </span>
                        <span class="pgs-line-text"><strong>Evening (15m):</strong> Full Review, Discussion &amp; Improvement</span>
                    </span>
                    <span class="pgs-line-right">${info.eveningDone ? (info.eveningAt ? `✓ ${escHtml(info.eveningAt)}` : 'Done ✓') : '15 min'}</span>
                </button>
            </div>
        </div>
    `;
}

function refreshProjectGoldenStarCardDOM(dateStr, report, domScope, isModal, isLocked) {
    const mount = document.getElementById(`pgs-mount-${domScope}`);
    if (mount) {
        mount.innerHTML = buildProjectGoldenStarInnerHtml(dateStr, report, domScope, isModal, isLocked);
    }
}

function toggleProjectGoldenStarSlot(dateStr, slot, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const pgs = rep.projectGoldenStar;
    const prevWhite = getProjectGoldenStarInfo(rep).whiteStar;
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    if (slot === 'morning') {
        pgs.morningDone = !pgs.morningDone;
        pgs.morningAt = pgs.morningDone ? nowTime : '';
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, 'pgs_morning', 'supp_project_golden_star', 'Project Golden Star', 'Morning Sprint (15m — Progress Audit & Start Loops)', 0, pgs.morningDone);
        }
    } else if (slot === 'evening') {
        pgs.eveningDone = !pgs.eveningDone;
        pgs.eveningAt = pgs.eveningDone ? nowTime : '';
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, 'pgs_evening', 'supp_project_golden_star', 'Project Golden Star', 'Evening Sprint (15m — Review, Discussion & Improvement)', 0, pgs.eveningDone);
        }
    }

    const newWhite = getProjectGoldenStarInfo(rep).whiteStar;
    rep.updatedAt = new Date().toISOString();
    playTacticalSound(newWhite && !prevWhite ? 'fanfare' : 'tick');
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal, 0);
    if (newWhite && !prevWhite) {
        showToast('✦ Project Golden Star Complete (30 Min) — Radiant White Star Emblem Earned!');
    }
}

function toggleProjectGoldenStarMaster(dateStr, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const pgs = rep.projectGoldenStar;
    const turnOn = !(pgs.morningDone && pgs.eveningDone);
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    pgs.morningDone = turnOn;
    pgs.eveningDone = turnOn;
    pgs.morningAt = turnOn ? (pgs.morningAt || nowTime) : '';
    pgs.eveningAt = turnOn ? (pgs.eveningAt || nowTime) : '';
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(rep, 'pgs_morning', 'supp_project_golden_star', 'Project Golden Star', 'Morning Sprint (15m — Progress Audit & Start Loops)', 0, turnOn);
        recordActivityTimestamp(rep, 'pgs_evening', 'supp_project_golden_star', 'Project Golden Star', 'Evening Sprint (15m — Review, Discussion & Improvement)', 0, turnOn);
    }
    rep.updatedAt = new Date().toISOString();
    playTacticalSound(turnOn ? 'fanfare' : 'tick');
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal, 0);
    if (turnOn) {
        showToast('✦ Project Golden Star Complete (30 Min) — Radiant White Star Emblem Earned!');
    }
}

function updateProjectGoldenStarNote(dateStr, field, val) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.projectGoldenStar[field] = val;
    saveDB(false);
}

function stopPgsSprintTimer() {
    if (pgsSprintTimerState.intervalId) {
        clearInterval(pgsSprintTimerState.intervalId);
        pgsSprintTimerState.intervalId = null;
    }
    pgsSprintTimerState.slot = null;
    pgsSprintTimerState.dateStr = null;
    pgsSprintTimerState.secondsLeft = 900;
}

function togglePgsSprintTimer(dateStr, slot, domScope, isModal) {
    if (!guardTodayOnlyEdit(dateStr)) return;
    const wasSame = (pgsSprintTimerState.slot === slot && pgsSprintTimerState.dateStr === dateStr && pgsSprintTimerState.intervalId);
    stopPgsSprintTimer();

    if (wasSame) {
        const rep = ensureReportStructure(portalDB.reports[dateStr] || createBlankReport(''));
        refreshProjectGoldenStarCardDOM(dateStr, rep, domScope, isModal, false);
        showToast('Project Golden Star 15-Min Sprint Timer Stopped');
        return;
    }

    pgsSprintTimerState.slot = slot;
    pgsSprintTimerState.dateStr = dateStr;
    pgsSprintTimerState.domScope = domScope;
    pgsSprintTimerState.secondsLeft = 900; // 15 minutes

    const rep = ensureReportStructure(portalDB.reports[dateStr] || createBlankReport(''));
    refreshProjectGoldenStarCardDOM(dateStr, rep, domScope, isModal, false);
    showToast(`⏱ Project Golden Star ${slot === 'morning' ? 'Morning' : 'Evening'} 15-Min Sprint Started!`);

    pgsSprintTimerState.intervalId = setInterval(() => {
        pgsSprintTimerState.secondsLeft--;
        const tEl = document.getElementById(`pgs-timer-${slot}-${domScope}`);
        if (tEl) tEl.textContent = formatPgsSeconds(pgsSprintTimerState.secondsLeft);
        if (pgsSprintTimerState.secondsLeft <= 0) {
            stopPgsSprintTimer();
            const r = ensureReportStructure(portalDB.reports[dateStr] || createBlankReport(''));
            const doneKey = slot === 'morning' ? 'morningDone' : 'eveningDone';
            if (!r.projectGoldenStar[doneKey]) {
                toggleProjectGoldenStarSlot(dateStr, slot, isModal);
            } else {
                playTacticalSound('fanfare');
                refreshProjectGoldenStarCardDOM(dateStr, r, domScope, isModal, false);
            }
            showToast(`✦ ${slot === 'morning' ? 'Morning' : 'Evening'} 15-Min Sprint Completed!`);
        }
    }, 1000);
}
