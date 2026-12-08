/* ==========================================================================
   js/views/daily-report.js — 10-Module Daily Report & Surgical DOM Updater
   ========================================================================== */

let runningDrawerOpenState = {};
let fullSetDrawerOpenState = {};
let meditationDrawerOpenState = {};
let boxingDrawerOpenState = {};

async function renderDailyReportView(container, dateStr) {
    await mountViewTemplate(container, 'daily-report.html');
    const mount = document.getElementById('daily-report-mount') || container;
    renderDailyReportPage(mount, dateStr, false);
}

function openDailyReportModal(dateStr) {
    const titleEl = document.getElementById('overlay-date-title');
    if (titleEl) titleEl.textContent = `Daily Mandate Report — ${formatDisplayDate(dateStr)}`;
    const container = document.getElementById('overlay-report-container');
    if (container) renderDailyReportPage(container, dateStr, true);
    openOverlay('date-editor-overlay');
}

function renderDailyReportPage(container, dateStr, isModal = false) {
    if (!portalDB.reports[dateStr]) {
        portalDB.reports[dateStr] = createBlankReport('');
    }
    const report = ensureReportStructure(portalDB.reports[dateStr]);
    const rawPct = calculateRawReportPercentage(dateStr);
    const penaltyPct = calculateMobileScreenPenalty(dateStr);
    const totalPct = calculateReportPercentage(dateStr);
    const remPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100);
    const starsCount = getStarsForPercentage(totalPct);
    const starsStr = starsCount > 0 ? ' ★'.repeat(starsCount) : '';
    const silverStar = getDayBoxingSilverStar(dateStr);
    const domScope = isModal ? 'modal' : 'page';

    const activeSchema = getActiveMandateSchema();
    const isLocked = isPastDateLocked(dateStr);
    const isFrozen = Boolean(portalDB.streakFreezes && portalDB.streakFreezes[dateStr]);
    const monthFreezesUsed = getMonthlyFreezeCount(dateStr.slice(0, 7));
    const dwTodayMin = (typeof getDeepWorkStats === 'function') ? Math.floor((getDeepWorkStats('today', dateStr).totalSec || 0) / 60) : 0;
    const dwTodayTxt = dwTodayMin > 0 ? ` • Deep Work: ${Math.floor(dwTodayMin / 60)}h ${dwTodayMin % 60}m` : '';

    let html = `
        ${!isModal ? `
        <div class="view-toolbar no-print">
            <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                <span class="material-symbols-outlined">arrow_back</span> Home
            </button>
            <div class="toolbar-actions">
                <button type="button" class="btn btn-soft-emerald btn-sm" onclick="openExerciseStatsModal()">
                    <span class="material-symbols-outlined">monitoring</span> Exercise Analytics
                </button>
                <button type="button" class="btn btn-soft-indigo btn-sm" onclick="openScreenTimeStatsModal()">
                    <span class="material-symbols-outlined">devices</span> Screen &amp; Penalty
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="speakDailyBriefing('${dateStr}')">
                    <span class="material-symbols-outlined">volume_up</span> Audio Brief
                </button>
                <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                    <span class="material-symbols-outlined">picture_as_pdf</span> Save PDF
                </button>
            </div>
        </div>` : ''}

        <!-- CLEAN LIGHT STICKY PROGRESS BAR -->
        <div class="sticky-progress-wrapper">
            <div class="floating-progress-card">
                <div class="fp-left">
                    <div class="fp-title">
                        Daily Mandate Completion
                        <span id="fg-stars-${domScope}" style="color:#D97706;">${starsStr}</span>
                        <span id="fg-silver-${domScope}">${silverStar ? ' 🥈★' : ''}</span>
                        ${isFrozen ? '<span class="mono-pill" style="background:#E0F2FE; color:#0284C7; border-color:#7DD3FC; margin-left:6px;">🛡️ Streak Shield</span>' : ''}
                    </div>
                    <div class="fp-date">${formatDisplayDate(dateStr)}${dateStr === TODAY_STR ? ' (Today)' : ''}${dwTodayTxt}</div>
                    <div class="fp-breakdown" id="fg-penalty-breakdown-${domScope}">
                        Earned: ${rawPct}% &nbsp;|&nbsp; Penalty: -${penaltyPct}% &nbsp;|&nbsp; Net: ${totalPct}%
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
        </div>

        ${isLocked ? `
        <div class="day-lock-banner no-print">
            <div class="dlb-left">
                <span class="material-symbols-outlined">lock</span>
                <div>
                    <strong>24-Hour Anti-Cheating Seal Active</strong>
                    <div class="dlb-sub">Past reports older than yesterday are sealed to keep your discipline record authentic.</div>
                </div>
            </div>
            <button type="button" class="btn btn-gold btn-sm" onclick="unlockPastDateWithReason('${dateStr}', ${isModal})">
                <span class="material-symbols-outlined">lock_open</span> Unlock with Reason
            </button>
        </div>` : ''}

        <!-- DATE SELECTOR, 05:00 AM WAKEUP, STREAK SHIELD & PRIMARY DIRECTIVE -->
        <div class="surface-card" style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="field-label" style="margin:0;">Date:</span>
                    <input type="date" value="${dateStr}" class="form-input" style="width:auto; padding:5px 10px;"
                        onchange="changeActiveReportDate(this.value, ${isModal})">
                    ${dateStr !== TODAY_STR ? `<button type="button" class="btn btn-gold btn-sm" onclick="changeActiveReportDate('${TODAY_STR}', ${isModal})">Today</button>` : ''}
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn ${report.checks['ex_wakeup'] ? 'btn-emerald' : 'btn-outline'} btn-sm" ${isLocked ? 'disabled' : ''} onclick="logWakeupTime('${dateStr}', ${isModal})">
                        <span class="material-symbols-outlined">wb_twilight</span>
                        <span id="wakeup-btn-txt-${domScope}">${report.checks['ex_wakeup'] ? `05:00 AM Dawn (${report.wakeupLog || 'Logged'}) ✓` : 'Log 05:00 AM Wakeup (0.5%)'}</span>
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
                placeholder="Primary Daily Directive / Focus Summary (shown on Weekly & Monthly views)..."
                oninput="updateDayInstruction('${dateStr}', this.value)">
        </div>

        <div class="${isLocked ? 'locked-report-body' : ''}">

        <!-- MORNING PLAN: 3 NON-NEGOTIABLE TARGETS -->
        <div class="morning-ritual-card">
            <div class="mr-header">
                <div>
                    <span class="mono-pill pill-gold">MORNING RITUAL • 3 NON-NEGOTIABLES</span>
                    <h3>Today's Top 3 Mission Targets</h3>
                </div>
                <span class="mr-count">${report.morningPlan.filter(t => t.done).length} / 3 Completed</span>
            </div>
            <div class="morning-targets-grid">
                ${report.morningPlan.slice(0, 3).map((tgt, idx) => `
                    <div class="morning-target-item ${tgt.done ? 'done-target' : ''}">
                        <button type="button" class="mandate-checkbox ${tgt.done ? 'checked' : ''}" onclick="toggleMorningTarget('${dateStr}', ${idx}, ${isModal})" aria-label="Toggle Target ${idx + 1}">
                            <span class="material-symbols-outlined">check</span>
                        </button>
                        <input type="text" class="form-input" placeholder="Non-Negotiable #${idx + 1} (e.g., 50 Math PYQs / 5KM Run)..."
                            value="${escHtml(tgt.text || '')}" oninput="saveMorningTargetText('${dateStr}', ${idx}, this.value)">
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    // RENDER ALL ACTIVE MODULES
    activeSchema.forEach(unit => {
        const earned = getUnitEarnedPercentage(report, unit);
        const isFull = Math.abs(earned - unit.weight) < 0.02;
        const unitNoteVal = (report.unitNotes && report.unitNotes[unit.id]) ? report.unitNotes[unit.id] : '';

        // MODULE 1: EXERCISE & CONDITIONING (18.5%)
        if (unit.type === 'exercise_complex') {
            const rData = report.runningData;
            const capLabel = rData.runningCapTier === '3KM' ? '3 KM Cap (5%)'
                : (rData.runningCapTier === '4KM' ? '4 KM Cap (7%)'
                : (rData.runningCapTier === '5KM_PLUS' ? '5 KM+ Cap (10%)' : 'Select 3KM / 4KM / 5KM+'));

            let runSummaryBadge = capLabel;
            if (rData.submitted || rData.totalRunDistanceKm || rData.runningCapTier) {
                const distTxt = rData.totalRunDistanceKm || rData.runKm || (rData.runningCapTier === '5KM_PLUS' ? '5+' : (rData.runningCapTier === '4KM' ? '4' : (rData.runningCapTier === '3KM' ? '3' : '0')));
                const combTxt = (rData.combinedActivityHr || rData.combinedActivityMin || rData.combinedActivitySec)
                    ? ` • Combined: ${rData.combinedActivityHr ? rData.combinedActivityHr + 'h ' : ''}${rData.combinedActivityMin || 0}m ${rData.combinedActivitySec || 0}s` : '';
                runSummaryBadge = `${capLabel} • ${distTxt} KM | 1.6K: ${rData.run16KmMin || 0}m ${rData.run16KmSec || 0}s | 5K: ${rData.run5KmMin || 0}m ${rData.run5KmSec || 0}s${combTxt}`;
            }

            const setLabel = report.fullSetChoice === 'YES' ? 'Yes (1.0%)'
                : (report.fullSetChoice === 'PARTIAL' ? 'Partial (0.5%)'
                : (report.fullSetChoice === 'NO' ? 'No (0%)' : 'Select Yes / Partial / No'));

            const medEarned = getExerciseSubItemEarnedWeight(report, { id: 'ex_meditation', weight: 2.0 });
            const medLabel = report.meditationMinutes !== '' ? `${report.meditationMinutes} Min (${medEarned}%)` : 'Select Duration (0–40m)';

            const boxInfo = getBoxingEarnedInfo(report.boxingMinutes);
            const boxLabel = report.boxingMinutes !== ''
                ? `${report.boxingMinutes} Min (${boxInfo.weight}%${boxInfo.silverStar ? ' + Silver Star' : ''})`
                : 'Select Duration (0–40m)';

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleGroupMaster('${dateStr}', 'exercise', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${unit.codeLabel}</div>
                        <div class="unit-title-group">
                            <h4>${escHtml(unit.title)}</h4>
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
                            const subEarned = getExerciseSubItemEarnedWeight(report, sub);
                            const checked = subEarned > 0;

                            if (sub.isRunningSpecial) {
                                const isDrawerOpen = !!runningDrawerOpenState[dateStr];
                                return `
                                <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1;" onclick="handleRunningRowClick('${dateStr}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}">
                                            <span class="material-symbols-outlined">check</span>
                                        </div>
                                        <div>
                                            <div>${escHtml(sub.name)}</div>
                                            <div id="running-summary-subtext-${domScope}" style="font-size:0.72rem; color:var(--gold); font-weight:700;">${escHtml(runSummaryBadge)}</div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                </div>

                                <div class="running-mode-drawer ${isDrawerOpen ? 'open' : ''}" id="running-drawer-${domScope}">
                                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:6px;">
                                        <span class="field-label" style="margin:0;">1. Select Running Distance Cap</span>
                                        <div style="display:flex; gap:6px;">
                                            <button type="button" class="btn btn-soft-emerald btn-sm" onclick="openExerciseStatsModal()">Analytics</button>
                                            <button type="button" class="btn btn-danger-outline btn-sm" onclick="clearRunningData('${dateStr}', ${isModal})">Clear</button>
                                        </div>
                                    </div>
                                    <div class="rm-mode-tabs">
                                        ${RUNNING_CAP_TIERS.map(cap => `
                                            <button type="button" class="rm-tab-btn ${rData.runningCapTier === cap.id ? 'active' : ''}" id="rcap-btn-${cap.id}-${domScope}"
                                                onclick="selectRunningCapTier('${dateStr}', '${cap.id}', ${isModal})">${escHtml(cap.label)}</button>
                                        `).join('')}
                                    </div>

                                    <span class="field-label">2. Activity Mode &amp; Split-Time Telemetry</span>
                                    <div class="rm-mode-tabs">
                                        <button type="button" class="rm-tab-btn ${rData.mode === 'running' ? 'active' : ''}" id="rm-btn-running-${domScope}" onclick="selectRunningMode('${dateStr}', 'running', ${isModal})">Running</button>
                                        <button type="button" class="rm-tab-btn ${rData.mode === 'walking' ? 'active' : ''}" id="rm-btn-walking-${domScope}" onclick="selectRunningMode('${dateStr}', 'walking', ${isModal})">Walking</button>
                                        <button type="button" class="rm-tab-btn ${rData.mode === 'hybrid' ? 'active' : ''}" id="rm-btn-hybrid-${domScope}" onclick="selectRunningMode('${dateStr}', 'hybrid', ${isModal})">Hybrid (Run + Walk)</button>
                                    </div>

                                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px; margin-bottom:10px;">
                                        <div id="rm-run-field-${domScope}" style="display:${(rData.mode === 'running' || rData.mode === 'hybrid') ? 'block' : 'none'};">
                                            <label class="field-label">Run Distance (KM)</label>
                                            <input type="number" step="0.01" min="0" id="rm-run-input-${domScope}" class="form-input" placeholder="e.g. 5.0" value="${escHtml(rData.runKm || '')}"
                                                oninput="autoSyncTotalRunningDistance('${dateStr}', this.value, ${isModal})">
                                        </div>
                                        <div id="rm-walk-field-${domScope}" style="display:${(rData.mode === 'walking' || rData.mode === 'hybrid') ? 'block' : 'none'};">
                                            <label class="field-label">Walk Distance (KM)</label>
                                            <input type="number" step="0.01" min="0" id="rm-walk-input-${domScope}" class="form-input" placeholder="e.g. 2.5" value="${escHtml(rData.walkKm || '')}"
                                                oninput="saveRunningTelemetryField('${dateStr}', 'walkKm', this.value)">
                                        </div>
                                        <div>
                                            <label class="field-label">Total Run Distance (KM)</label>
                                            <input type="number" step="0.01" min="0" id="rm-total-run-dist-${domScope}" class="form-input" placeholder="Total KM" value="${escHtml(rData.totalRunDistanceKm || rData.runKm || '')}"
                                                oninput="autoSyncTotalRunningDistance('${dateStr}', this.value, ${isModal})">
                                        </div>
                                    </div>

                                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(195px, 1fr)); gap:8px; margin-bottom:10px;">
                                        <div>
                                            <label class="field-label">Total Run Time (M : S)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" id="rm-tot-min-${domScope}" class="form-input" placeholder="Min" value="${escHtml(rData.totalRunTimeMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'totalRunTimeMin', this.value)">
                                                <input type="number" min="0" max="59" id="rm-tot-sec-${domScope}" class="form-input" placeholder="Sec" value="${escHtml(rData.totalRunTimeSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'totalRunTimeSec', this.value)">
                                            </div>
                                        </div>
                                        <div>
                                            <label class="field-label">1.6 KM Split (M : S)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" id="rm-16k-min-${domScope}" class="form-input" placeholder="Min" value="${escHtml(rData.run16KmMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run16KmMin', this.value)">
                                                <input type="number" min="0" max="59" id="rm-16k-sec-${domScope}" class="form-input" placeholder="Sec" value="${escHtml(rData.run16KmSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run16KmSec', this.value)">
                                            </div>
                                        </div>
                                        <div>
                                            <label class="field-label">5 KM Split (M : S)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" id="rm-5k-min-${domScope}" class="form-input" placeholder="Min" value="${escHtml(rData.run5KmMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run5KmMin', this.value)">
                                                <input type="number" min="0" max="59" id="rm-5k-sec-${domScope}" class="form-input" placeholder="Sec" value="${escHtml(rData.run5KmSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'run5KmSec', this.value)">
                                            </div>
                                        </div>
                                        <div>
                                            <label class="field-label">Only Exercise (H : M : S)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" id="rm-onlyex-hr-${domScope}" class="form-input" placeholder="Hr" value="${escHtml(rData.onlyExerciseHr || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'onlyExerciseHr', this.value)">
                                                <input type="number" min="0" max="59" id="rm-onlyex-min-${domScope}" class="form-input" placeholder="Min" value="${escHtml(rData.onlyExerciseMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'onlyExerciseMin', this.value)">
                                                <input type="number" min="0" max="59" id="rm-onlyex-sec-${domScope}" class="form-input" placeholder="Sec" value="${escHtml(rData.onlyExerciseSec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'onlyExerciseSec', this.value)">
                                            </div>
                                        </div>
                                        <div>
                                            <label class="field-label">Combined Total (H : M : S)</label>
                                            <div class="time-pair-box">
                                                <input type="number" min="0" id="rm-comb-hr-${domScope}" class="form-input" placeholder="Hr" value="${escHtml(rData.combinedActivityHr || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'combinedActivityHr', this.value)">
                                                <input type="number" min="0" max="59" id="rm-comb-min-${domScope}" class="form-input" placeholder="Min" value="${escHtml(rData.combinedActivityMin || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'combinedActivityMin', this.value)">
                                                <input type="number" min="0" max="59" id="rm-comb-sec-${domScope}" class="form-input" placeholder="Sec" value="${escHtml(rData.combinedActivitySec || '')}" oninput="saveRunningTelemetryField('${dateStr}', 'combinedActivitySec', this.value)">
                                            </div>
                                        </div>
                                    </div>
                                    <button type="button" class="btn btn-emerald btn-sm" onclick="submitRunningModule('${dateStr}', ${isModal})">Save Running Telemetry</button>
                                </div>`;
                            }

                            if (sub.isFullSetSpecial) {
                                const isSetOpen = !!fullSetDrawerOpenState[dateStr];
                                return `
                                <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1;" onclick="toggleFullSetDrawer('${dateStr}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                        <div>
                                            <div>${escHtml(sub.name)}</div>
                                            <div id="fullset-summary-subtext-${domScope}" style="font-size:0.72rem; color:var(--text-secondary);">Status: ${setLabel}</div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                </div>
                                <div class="exercise-sub-drawer ${isSetOpen ? 'open' : ''}" id="fullset-drawer-${domScope}">
                                    <div class="chip-row">
                                        <span class="select-chip ${report.fullSetChoice === 'YES' ? 'active-green' : ''}" onclick="selectFullSetOption('${dateStr}', 'YES', ${isModal})">Yes — Complete Set (1.0%)</span>
                                        <span class="select-chip ${report.fullSetChoice === 'PARTIAL' ? 'active' : ''}" onclick="selectFullSetOption('${dateStr}', 'PARTIAL', ${isModal})">Partial Set (0.5%)</span>
                                        <span class="select-chip ${report.fullSetChoice === 'NO' ? 'active-red' : ''}" onclick="selectFullSetOption('${dateStr}', 'NO', ${isModal})">No (0%)</span>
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
                                            <div>${escHtml(sub.name)}</div>
                                            <div id="meditation-summary-subtext-${domScope}" style="font-size:0.72rem; color:var(--text-secondary);">${medLabel}</div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                </div>
                                <div class="exercise-sub-drawer ${isMedOpen ? 'open' : ''}" id="meditation-drawer-${domScope}">
                                    <div class="chip-row">
                                        ${MEDITATION_TIERS.map(t => `
                                            <span class="select-chip ${String(report.meditationMinutes) === t.min ? 'active' : ''}"
                                                onclick="selectMeditationMinutes('${dateStr}', '${t.min}', ${isModal})">${t.label}</span>
                                        `).join('')}
                                    </div>
                                </div>`;
                            }

                            if (sub.isBoxingSpecial) {
                                const isBoxOpen = !!boxingDrawerOpenState[dateStr];
                                return `
                                <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" style="grid-column: 1 / -1;" onclick="toggleBoxingDrawer('${dateStr}', ${isModal})">
                                    <div class="sub-item-name">
                                        <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                        <div>
                                            <div>${escHtml(sub.name)}</div>
                                            <div id="boxing-summary-subtext-${domScope}" style="font-size:0.72rem; color:var(--text-secondary);">${boxLabel}</div>
                                        </div>
                                    </div>
                                    <span class="sub-weight" id="sub-w-${domScope}-${sub.id}">${subEarned}% / ${sub.weight}% ▾</span>
                                </div>
                                <div class="exercise-sub-drawer ${isBoxOpen ? 'open' : ''}" id="boxing-drawer-${domScope}">
                                    <div class="chip-row">
                                        ${BOXING_TIERS.map(t => `
                                            <span class="select-chip ${String(report.boxingMinutes) === t.min ? 'active' : ''}"
                                                onclick="selectBoxingMinutes('${dateStr}', '${t.min}', ${isModal})">${t.label}</span>
                                        `).join('')}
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

                    <div style="margin-top:10px; display:flex; gap:6px;">
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input" placeholder="Exercise & conditioning note..."
                            value="${escHtml(unitNoteVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Queue</button>
                    </div>
                </div>
            </div>`;
        }

        // MODULE 3: MATHEMATICS DUAL-MODE (14%)
        else if (unit.type === 'math_special') {
            const activeMode = report.mathActiveMode || 'lecture';
            const activeItems = activeMode === 'practice' ? unit.practiceItems : unit.lectureItems;
            const fChecked = !!report.checks[unit.formulaItem.id];

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${unit.codeLabel}</div>
                        <div class="unit-title-group">
                            <h4>${escHtml(unit.title)}</h4>
                            <p>${escHtml(unit.subtitle)}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}"><span class="material-symbols-outlined">check</span></div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="math-mode-switch-bar">
                        <button type="button" class="math-mode-btn ${activeMode === 'lecture' ? 'active' : ''}" onclick="switchMathSectionMode('${dateStr}', 'lecture', ${isModal})">Lecture Mode (13%)</button>
                        <button type="button" class="math-mode-btn ${activeMode === 'practice' ? 'active' : ''}" onclick="switchMathSectionMode('${dateStr}', 'practice', ${isModal})">Practice Mode (13%)</button>
                    </div>

                    <div class="sub-grid-2col" style="margin-bottom:9px;">
                        ${activeItems.map(sub => {
                            const checked = !!report.checks[sub.id];
                            const topicVal = (report.subTopics && report.subTopics[sub.id]) ? report.subTopics[sub.id] : '';
                            if (sub.hasTopic) {
                                return `
                                <div class="sub-item-card ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}">
                                    <div style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                        <div class="sub-item-name">
                                            <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                            <span>${escHtml(sub.name)}</span>
                                        </div>
                                        <span class="sub-weight">${sub.weight}%</span>
                                    </div>
                                    <input type="text" class="lecture-topic-inline" placeholder="Enter ${escHtml(sub.name)} topic..."
                                        value="${escHtml(topicVal)}" oninput="saveSubItemTopic('${dateStr}', '${sub.id}', this.value)">
                                </div>`;
                            }
                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                    <span>${escHtml(sub.name)}</span>
                                </div>
                                <span class="sub-weight">${sub.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>

                    <div class="sub-item-row ${fChecked ? 'checked-row' : ''}" id="sub-row-${domScope}-${unit.formulaItem.id}" onclick="toggleCheckItem('${dateStr}', '${unit.formulaItem.id}', ${isModal})">
                        <div class="sub-item-name">
                            <div class="mandate-checkbox ${fChecked ? 'checked' : ''}" id="sub-cb-${domScope}-${unit.formulaItem.id}"><span class="material-symbols-outlined">check</span></div>
                            <span>${escHtml(unit.formulaItem.name)} (Independent 1%)</span>
                        </div>
                        <span class="sub-weight">${unit.formulaItem.weight}%</span>
                    </div>

                    <div style="margin-top:10px; display:flex; gap:6px;">
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input" placeholder="Mathematics chapter summary..."
                            value="${escHtml(unitNoteVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // MODULE 9: PARCHAM CLASSES (12.25%)
        else if (unit.type === 'parcham_special') {
            const activeTierId = report.parchamTierChoice || '';
            const parTopicVal = (report.subTopics && report.subTopics['parcham_subject_topic']) ? report.subTopics['parcham_subject_topic'] : '';

            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${unit.codeLabel}</div>
                        <div class="unit-title-group">
                            <h4>${escHtml(unit.title)}</h4>
                            <p>${escHtml(unit.subtitle)}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}"><span class="material-symbols-outlined">check</span></div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <span class="field-label">Subject Completion Tier (Single Select — Up to 10%)</span>
                    <div class="sub-grid-2col" style="margin-bottom:8px;">
                        ${unit.completionTiers.map(t => {
                            const isSel = activeTierId === t.id;
                            return `
                            <div class="sub-item-row ${isSel ? 'checked-row' : ''}" id="par-tier-row-${domScope}-${t.id}" onclick="selectParchamCompletionTier('${dateStr}', '${t.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${isSel ? 'checked' : ''}" id="par-tier-cb-${domScope}-${t.id}"><span class="material-symbols-outlined">check</span></div>
                                    <span>${escHtml(t.name)}</span>
                                </div>
                                <span class="sub-weight">${t.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>

                    <input type="text" class="lecture-topic-inline" style="margin-bottom:10px;" placeholder="Enter Parcham Subject & Lecture Topic..."
                        value="${escHtml(parTopicVal)}" oninput="saveSubItemTopic('${dateStr}', 'parcham_subject_topic', this.value)">

                    <span class="field-label">Independent Notes &amp; Books (2.25% Total)</span>
                    <div class="sub-grid-2col">
                        ${unit.extraItems.map(ext => {
                            const checked = !!report.checks[ext.id];
                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${ext.id}" onclick="toggleCheckItem('${dateStr}', '${ext.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${ext.id}"><span class="material-symbols-outlined">check</span></div>
                                    <span>${escHtml(ext.name)}</span>
                                </div>
                                <span class="sub-weight">${ext.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>

                    <div style="margin-top:10px; display:flex; gap:6px;">
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input" placeholder="Parcham revision note..."
                            value="${escHtml(unitNoteVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }

        // STANDARD STUDY MODULES
        else {
            html += `
            <div class="unit-card ${isFull ? 'completed-unit' : ''}" id="unit-card-${domScope}-${unit.id}">
                <div class="unit-card-header" onclick="toggleUnitMasterAll('${dateStr}', '${unit.id}', ${isModal})">
                    <div class="unit-left">
                        <div class="unit-num">${unit.codeLabel}</div>
                        <div class="unit-title-group">
                            <h4>${escHtml(unit.title)}</h4>
                            <p>${escHtml(unit.subtitle)}</p>
                        </div>
                    </div>
                    <div class="unit-right">
                        <span class="weight-badge ${isFull ? 'earned' : ''}" id="unit-badge-${domScope}-${unit.id}">${earned}% / ${unit.weight}%</span>
                        <div class="mandate-checkbox ${isFull ? 'checked' : ''}" id="unit-cb-${domScope}-${unit.id}"><span class="material-symbols-outlined">check</span></div>
                    </div>
                </div>
                <div class="unit-sub-body">
                    <div class="sub-grid-2col">
                        ${unit.subItems.map(sub => {
                            const checked = !!report.checks[sub.id];
                            const topicVal = (report.subTopics && report.subTopics[sub.id]) ? report.subTopics[sub.id] : '';
                            if (sub.hasTopic) {
                                return `
                                <div class="sub-item-card ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}">
                                    <div style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                        <div class="sub-item-name">
                                            <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                            <span>${escHtml(sub.name)}</span>
                                        </div>
                                        <span class="sub-weight">${sub.weight}%</span>
                                    </div>
                                    <input type="text" class="lecture-topic-inline" placeholder="Enter ${escHtml(sub.name)} topic..."
                                        value="${escHtml(topicVal)}" oninput="saveSubItemTopic('${dateStr}', '${sub.id}', this.value)">
                                </div>`;
                            }
                            return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" id="sub-row-${domScope}-${sub.id}" onclick="toggleCheckItem('${dateStr}', '${sub.id}', ${isModal})">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}" id="sub-cb-${domScope}-${sub.id}"><span class="material-symbols-outlined">check</span></div>
                                    <span>${escHtml(sub.name)}</span>
                                </div>
                                <span class="sub-weight">${sub.weight}%</span>
                            </div>`;
                        }).join('')}
                    </div>

                    <div style="margin-top:10px; display:flex; gap:6px;">
                        <input type="text" id="note-input-${domScope}-${unit.id}" class="form-input" placeholder="${escHtml(unit.title)} summary or revision note..."
                            value="${escHtml(unitNoteVal)}" oninput="saveUnitNote('${dateStr}', '${unit.id}', this.value)">
                        <button type="button" class="btn btn-outline btn-sm" onclick="pushUnitNoteToRevision('${dateStr}', '${unit.id}', '${escHtml(unit.title)}')">+ Revise</button>
                    </div>
                </div>
            </div>`;
        }
    });

    // BIO-RHYTHM, DISCIPLINE & MOBILE SCREEN PENALTY ENGINE
    const bio = report.bioAudit;
    const sleepHourOptions = ['4 Hrs', '5 Hrs', '6 Hrs', '6.5 Hrs', '7 Hrs', '7.5 Hrs', '8 Hrs', '9 Hrs', '10 Hrs'];
    const sleepCycleOptions = ['09:00 PM - 03:00 AM', '10:00 PM - 04:00 AM', '10:30 PM - 05:00 AM', '11:00 PM - 05:00 AM', '12:00 AM - 06:00 AM'];
    const moodOptions = ['Excellent', 'Focused', 'Good', 'Neutral', 'Stressed', 'Low', 'Tired'];
    const overthinkingOptions = ['None', 'Low', 'Moderate', 'High', 'Extreme'];

    html += `
        <div class="bio-audit-card">
            <div class="bio-audit-header">
                <div>
                    <span class="mono-pill">DAILY BIO-RHYTHM &amp; SCREEN PENALTY AUDIT</span>
                    <h3 class="editorial-title" style="margin-top:3px;">Sleep, Self-Control, Reflection &amp; Screen Penalty</h3>
                </div>
                <button type="button" class="btn btn-soft-indigo btn-sm" onclick="openScreenTimeStatsModal()">
                    <span class="material-symbols-outlined">devices</span> Screen Analytics
                </button>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
                <div class="bio-block">
                    <div class="bio-label">
                        <span>1. Total Sleep Duration</span>
                        <span id="bio-sleep-hr-display-${domScope}" style="color:var(--emerald);">${escHtml(bio.sleepHours || 'Not Set')}</span>
                    </div>
                    <div class="chip-row" style="margin-bottom:8px;">
                        ${sleepHourOptions.map(hr => `
                            <span class="select-chip ${bio.sleepHours === hr ? 'active' : ''}" data-bio-group="sleepHours-${domScope}" data-bio-val="${hr}"
                                onclick="selectBioOption('${dateStr}', 'sleepHours', '${hr}', '${domScope}')">${hr}</span>
                        `).join('')}
                    </div>
                    <input type="text" class="form-input" placeholder="Or type custom duration..."
                        value="${escHtml(bio.sleepHours || '')}" oninput="updateBioText('${dateStr}', 'sleepHours', this.value, '${domScope}')">
                </div>

                <div class="bio-block">
                    <div class="bio-label">
                        <span>2. Sleep Cycle Bracket</span>
                        <span id="bio-sleep-cycle-display-${domScope}" style="color:var(--emerald);">${escHtml(bio.sleepCycle || 'Not Set')}</span>
                    </div>
                    <div class="chip-row" style="margin-bottom:8px;">
                        ${sleepCycleOptions.map(cyc => `
                            <span class="select-chip ${bio.sleepCycle === cyc ? 'active' : ''}" data-bio-group="sleepCycle-${domScope}" data-bio-val="${cyc}"
                                onclick="selectBioOption('${dateStr}', 'sleepCycle', '${cyc}', '${domScope}')">${cyc}</span>
                        `).join('')}
                    </div>
                    <input type="text" class="form-input" placeholder="Or type custom cycle..."
                        value="${escHtml(bio.sleepCycle || '')}" oninput="updateBioText('${dateStr}', 'sleepCycle', this.value, '${domScope}')">
                </div>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px; margin-bottom:12px;">
                <div class="bio-block" style="margin-bottom:0;">
                    <div class="bio-label">
                        <span>3. Self-Control</span>
                        <span id="bio-sc-display-${domScope}">${escHtml(bio.selfControl || '-')}</span>
                    </div>
                    <div class="chip-row">
                        <span class="select-chip ${bio.selfControl === 'YES' ? 'active-green' : ''}" data-bio-group="selfControl-${domScope}" data-bio-val="YES"
                            onclick="selectBioOption('${dateStr}', 'selfControl', 'YES', '${domScope}')">Yes (Maintained)</span>
                        <span class="select-chip ${bio.selfControl === 'NO' ? 'active-red' : ''}" data-bio-group="selfControl-${domScope}" data-bio-val="NO"
                            onclick="selectBioOption('${dateStr}', 'selfControl', 'NO', '${domScope}')">No</span>
                    </div>
                </div>

                <div class="bio-block" style="margin-bottom:0;">
                    <div class="bio-label">
                        <span>4. Impulse / Lust Control</span>
                        <span id="bio-lc-display-${domScope}">${bio.lustControl === 'YES' ? 'Yes' : (bio.lustControl === 'NO' ? 'No' : '-')}</span>
                    </div>
                    <div class="chip-row">
                        <span class="select-chip ${bio.lustControl === 'YES' ? 'active-green' : ''}" data-bio-group="lustControl-${domScope}" data-bio-val="YES"
                            onclick="selectBioOption('${dateStr}', 'lustControl', 'YES', '${domScope}')">Yes (Maintained)</span>
                        <span class="select-chip ${bio.lustControl === 'NO' ? 'active-red' : ''}" data-bio-group="lustControl-${domScope}" data-bio-val="NO"
                            onclick="selectBioOption('${dateStr}', 'lustControl', 'NO', '${domScope}')">No</span>
                    </div>
                </div>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
                <div class="bio-block">
                    <div class="bio-label">
                        <span>5. Mood State</span>
                        <span id="bio-mood-display-${domScope}" style="color:var(--indigo);">${escHtml(bio.mood || 'Not Set')}</span>
                    </div>
                    <div class="chip-row">
                        ${moodOptions.map(m => `
                            <span class="select-chip ${bio.mood === m ? 'active' : ''}" data-bio-group="mood-${domScope}" data-bio-val="${m}"
                                onclick="selectBioOption('${dateStr}', 'mood', '${m}', '${domScope}')">${m}</span>
                        `).join('')}
                    </div>
                </div>

                <div class="bio-block">
                    <div class="bio-label">
                        <span>6. Overthinking Intensity</span>
                        <span id="bio-ot-display-${domScope}" style="color:var(--indigo);">${escHtml(bio.overthinking || 'Not Set')}</span>
                    </div>
                    <div class="chip-row">
                        ${overthinkingOptions.map(ot => `
                            <span class="select-chip ${bio.overthinking === ot ? 'active' : ''}" data-bio-group="overthinking-${domScope}" data-bio-val="${ot}"
                                onclick="selectBioOption('${dateStr}', 'overthinking', '${ot}', '${domScope}')">${ot}</span>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="bio-block">
                <div class="bio-label"><span>7. Daily Reflection / Discipline Remark</span></div>
                <textarea class="form-textarea" rows="2" placeholder="Write personal reflection or observation for today..."
                    oninput="updateBioText('${dateStr}', 'generalRemark', this.value, '${domScope}')">${escHtml(bio.generalRemark || '')}</textarea>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; margin-bottom:12px;">
                <div class="bio-block" style="margin-bottom:0; background:var(--emerald-soft); border-color:var(--emerald-border);">
                    <div class="bio-label" style="color:var(--emerald);"><span>8. Study Completion Factor (If Completed)</span></div>
                    <textarea class="form-textarea" rows="2" placeholder="What drove successful completion today?"
                        oninput="updateBioText('${dateStr}', 'studyCompletedReason', this.value, '${domScope}')">${escHtml(bio.studyCompletedReason || '')}</textarea>
                </div>
                <div class="bio-block" style="margin-bottom:0; background:var(--crimson-soft); border-color:var(--crimson-border);">
                    <div class="bio-label" style="color:var(--crimson);"><span>9. Deficit / Obstacle Factor (If Incomplete)</span></div>
                    <textarea class="form-textarea" rows="2" placeholder="Why did study targets remain incomplete & corrective plan..."
                        oninput="updateBioText('${dateStr}', 'studyIncompleteReason', this.value, '${domScope}')">${escHtml(bio.studyIncompleteReason || '')}</textarea>
                </div>
            </div>

            <!-- 10. MOBILE SCREEN TIME PENALTY ENGINE -->
            <div class="bio-block" style="margin-bottom:0; border-color:var(--crimson-border); background:#FFFBFB;">
                <div class="bio-label" style="color:var(--crimson);">
                    <span>10. Mobile Screen Time Penalty Engine (0% to -80%) + Tablet &amp; Earbuds</span>
                    <span id="live-penalty-pill-${domScope}" class="mono-pill" style="background:var(--crimson); color:#FFF; border-color:var(--crimson);">
                        Earned: ${rawPct}% | Penalty: -${penaltyPct}% | Net: ${totalPct}%
                    </span>
                </div>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:10px; margin-bottom:10px;">
                    <div style="background:#FFFFFF; padding:10px; border-radius:9px; border:1px solid var(--crimson-border);">
                        <label class="field-label" style="color:var(--crimson);">Mobile Screen Time (Penalty Active)</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" id="mob-hr-input-${domScope}" class="form-input" placeholder="Hours" value="${escHtml(bio.mobileHr || '')}"
                                oninput="updateMobileScreenTimeAndPenalty('${dateStr}', 'mobileHr', this.value, ${isModal})">
                            <input type="number" min="0" max="59" id="mob-min-input-${domScope}" class="form-input" placeholder="Minutes" value="${escHtml(bio.mobileMin || '')}"
                                oninput="updateMobileScreenTimeAndPenalty('${dateStr}', 'mobileMin', this.value, ${isModal})">
                        </div>
                    </div>
                    <div style="background:#FFFFFF; padding:10px; border-radius:9px; border:1px solid var(--border-light);">
                        <label class="field-label" style="color:var(--emerald);">Tablet Screen Time (0% Penalty)</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" class="form-input" placeholder="Hours" value="${escHtml(bio.tabletHr || '')}" oninput="updateBioText('${dateStr}', 'tabletHr', this.value, '${domScope}')">
                            <input type="number" min="0" max="59" class="form-input" placeholder="Minutes" value="${escHtml(bio.tabletMin || '')}" oninput="updateBioText('${dateStr}', 'tabletMin', this.value, '${domScope}')">
                        </div>
                    </div>
                    <div style="background:#FFFFFF; padding:10px; border-radius:9px; border:1px solid var(--border-light);">
                        <label class="field-label" style="color:var(--violet);">Earbuds Usage Time (0% Penalty)</label>
                        <div class="time-pair-box">
                            <input type="number" min="0" max="24" class="form-input" placeholder="Hours" value="${escHtml(bio.earbudsHr || '')}" oninput="updateBioText('${dateStr}', 'earbudsHr', this.value, '${domScope}')">
                            <input type="number" min="0" max="59" class="form-input" placeholder="Minutes" value="${escHtml(bio.earbudsMin || '')}" oninput="updateBioText('${dateStr}', 'earbudsMin', this.value, '${domScope}')">
                        </div>
                    </div>
                </div>

                <span class="field-label" style="color:var(--crimson);">Quick Select Penalty Slab:</span>
                <div class="chip-row" style="margin-bottom:10px;">
                    ${MOBILE_PENALTY_TIERS.map(pt => `
                        <span class="select-chip ${bio.mobilePenaltyTierId === pt.id ? 'active-red' : ''}" data-pen-chip="${domScope}" data-pen-id="${pt.id}"
                            onclick="selectMobilePenaltySlab('${dateStr}', '${pt.id}', ${isModal})">${escHtml(pt.label)}</span>
                    `).join('')}
                </div>

                <input type="text" class="form-input" placeholder="Screen usage note (purpose of mobile/tablet usage)..."
                    value="${escHtml(bio.screenRemark || '')}" oninput="updateBioText('${dateStr}', 'screenRemark', this.value, '${domScope}')">
            </div>
        </div>

        <!-- NIGHT 2-MINUTE CLOSURE RITUAL (VICTORY LEDGER FEED) -->
        <div class="night-closure-card">
            <div class="nc-header">
                <span class="mono-pill" style="background:#EDE9FE; color:#6D28D9; border-color:#C4B5FD;">NIGHT 2-MINUTE CLOSURE RITUAL</span>
                <h3>Seal the Day &amp; Log Your Victory</h3>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px;">
                <div>
                    <label class="field-label" style="color:var(--emerald);">Today's #1 Win (Auto-Saved to Victory Ledger +10 Pts)</label>
                    <input type="text" class="form-input" placeholder="e.g., Finished 5KM run + 2 Math chapters without phone distraction"
                        value="${escHtml(report.nightClosure.todayWin || '')}" oninput="updateNightClosureField('${dateStr}', 'todayWin', this.value)">
                </div>
                <div>
                    <label class="field-label" style="color:var(--indigo);">Tomorrow's #1 Improvement Focus</label>
                    <input type="text" class="form-input" placeholder="e.g., Start P2I lecture immediately at 07:00 AM"
                        value="${escHtml(report.nightClosure.tomorrowFix || '')}" oninput="updateNightClosureField('${dateStr}', 'tomorrowFix', this.value)">
                </div>
            </div>
        </div>

        </div><!-- /.locked-report-body -->

        <button type="button" class="btn btn-primary btn-block" style="margin-top:16px;" ${isLocked ? 'disabled' : ''} onclick="submitAndConfirmReport('${dateStr}', ${isModal})">
            <span class="material-symbols-outlined">verified</span>
            Save &amp; Seal Complete Daily Report (Net: <span id="bottom-btn-pct-${domScope}">${totalPct}%</span>)
        </button>
    `;

    container.innerHTML = html;
}

/* SURGICAL NO-BLINK DOM UPDATER */
function refreshReportDOMSurgically(dateStr, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const report = ensureReportStructure(portalDB.reports[dateStr]);
    const rawPct = calculateRawReportPercentage(dateStr);
    const penaltyPct = calculateMobileScreenPenalty(dateStr);
    const totalPct = calculateReportPercentage(dateStr);
    const remPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100);
    const starsCount = getStarsForPercentage(totalPct);
    const starsStr = starsCount > 0 ? ' ★'.repeat(starsCount) : '';
    const silverStar = getDayBoxingSilverStar(dateStr);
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
    if (silverEl) silverEl.textContent = silverStar ? ' 🥈★' : '';

    const breakdownEl = document.getElementById(`fg-penalty-breakdown-${domScope}`);
    if (breakdownEl) breakdownEl.textContent = `Earned: ${rawPct}%  |  Penalty: -${penaltyPct}%  |  Net: ${totalPct}%`;
    const penPillEl = document.getElementById(`live-penalty-pill-${domScope}`);
    if (penPillEl) penPillEl.textContent = `Earned: ${rawPct}% | Penalty: -${penaltyPct}% | Net: ${totalPct}%`;
    const bottomBtnPct = document.getElementById(`bottom-btn-pct-${domScope}`);
    if (bottomBtnPct) bottomBtnPct.textContent = `${totalPct}%`;

    const wakeupTxtEl = document.getElementById(`wakeup-btn-txt-${domScope}`);
    if (wakeupTxtEl) {
        wakeupTxtEl.textContent = report.checks['ex_wakeup']
            ? `05:00 AM Dawn (${report.wakeupLog || 'Logged'}) ✓`
            : 'Log 05:00 AM Wakeup (0.5%)';
    }

    const rData = report.runningData;
    const runSubTextEl = document.getElementById(`running-summary-subtext-${domScope}`);
    if (runSubTextEl) {
        const capLabel = rData.runningCapTier === '3KM' ? '3 KM Cap (5%)' : (rData.runningCapTier === '4KM' ? '4 KM Cap (7%)' : (rData.runningCapTier === '5KM_PLUS' ? '5 KM+ Cap (10%)' : 'Select 3KM / 4KM / 5KM+'));
        const distTxt = rData.totalRunDistanceKm || rData.runKm || '0';
        runSubTextEl.textContent = `${capLabel} • ${distTxt} KM | 1.6K: ${rData.run16KmMin || 0}m ${rData.run16KmSec || 0}s | 5K: ${rData.run5KmMin || 0}m ${rData.run5KmSec || 0}s`;
    }

    const setSubTextEl = document.getElementById(`fullset-summary-subtext-${domScope}`);
    if (setSubTextEl) {
        const setLabel = report.fullSetChoice === 'YES' ? 'Yes (1.0%)' : (report.fullSetChoice === 'PARTIAL' ? 'Partial (0.5%)' : (report.fullSetChoice === 'NO' ? 'No (0%)' : 'Select Yes / Partial / No'));
        setSubTextEl.textContent = `Status: ${setLabel}`;
    }

    const medSubTextEl = document.getElementById(`meditation-summary-subtext-${domScope}`);
    if (medSubTextEl) {
        const medEarned = getExerciseSubItemEarnedWeight(report, { id: 'ex_meditation', weight: 2.0 });
        medSubTextEl.textContent = report.meditationMinutes !== '' ? `${report.meditationMinutes} Min (${medEarned}%)` : 'Select Duration (0–40m)';
    }

    const boxSubTextEl = document.getElementById(`boxing-summary-subtext-${domScope}`);
    if (boxSubTextEl) {
        const boxInfo = getBoxingEarnedInfo(report.boxingMinutes);
        boxSubTextEl.textContent = report.boxingMinutes !== '' ? `${report.boxingMinutes} Min (${boxInfo.weight}%${boxInfo.silverStar ? ' + Silver Star' : ''})` : 'Select Duration (0–40m)';
    }

    getActiveMandateSchema().forEach(unit => {
        const earned = getUnitEarnedPercentage(report, unit);
        const isFull = Math.abs(earned - unit.weight) < 0.02;

        document.getElementById(`unit-card-${domScope}-${unit.id}`)?.classList.toggle('completed-unit', isFull);
        const unitBadge = document.getElementById(`unit-badge-${domScope}-${unit.id}`);
        if (unitBadge) {
            unitBadge.textContent = `${earned}% / ${unit.weight}%`;
            unitBadge.classList.toggle('earned', isFull);
        }
        document.getElementById(`unit-cb-${domScope}-${unit.id}`)?.classList.toggle('checked', isFull);

        if (unit.type === 'exercise_complex') {
            unit.subItems.forEach(sub => {
                const subEarned = getExerciseSubItemEarnedWeight(report, sub);
                const checked = subEarned > 0;
                document.getElementById(`sub-row-${domScope}-${sub.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${sub.id}`)?.classList.toggle('checked', checked);
                const wEl = document.getElementById(`sub-w-${domScope}-${sub.id}`);
                if (wEl) {
                    const arrow = (sub.isRunningSpecial || sub.isFullSetSpecial || sub.isMeditationSpecial || sub.isBoxingSpecial) ? ' ▾' : '';
                    wEl.textContent = `${subEarned}% / ${sub.weight}%${arrow}`;
                }
            });
        } else if (unit.type === 'math_special') {
            const activeList = report.mathActiveMode === 'practice' ? unit.practiceItems : unit.lectureItems;
            activeList.forEach(sub => {
                const checked = !!report.checks[sub.id];
                document.getElementById(`sub-row-${domScope}-${sub.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${sub.id}`)?.classList.toggle('checked', checked);
            });
            const fChecked = !!report.checks[unit.formulaItem.id];
            document.getElementById(`sub-row-${domScope}-${unit.formulaItem.id}`)?.classList.toggle('checked-row', fChecked);
            document.getElementById(`sub-cb-${domScope}-${unit.formulaItem.id}`)?.classList.toggle('checked', fChecked);
        } else if (unit.type === 'parcham_special') {
            unit.completionTiers.forEach(t => {
                const isSel = report.parchamTierChoice === t.id;
                document.getElementById(`par-tier-row-${domScope}-${t.id}`)?.classList.toggle('checked-row', isSel);
                document.getElementById(`par-tier-cb-${domScope}-${t.id}`)?.classList.toggle('checked', isSel);
            });
            unit.extraItems.forEach(ext => {
                const checked = !!report.checks[ext.id];
                document.getElementById(`sub-row-${domScope}-${ext.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${ext.id}`)?.classList.toggle('checked', checked);
            });
        } else if (unit.subItems) {
            unit.subItems.forEach(sub => {
                const checked = !!report.checks[sub.id];
                document.getElementById(`sub-row-${domScope}-${sub.id}`)?.classList.toggle('checked-row', checked);
                document.getElementById(`sub-cb-${domScope}-${sub.id}`)?.classList.toggle('checked', checked);
            });
        }
    });

    if (typeof updateHeaderBadge === 'function') updateHeaderBadge();
}

/* MODULE INTERACTION HANDLERS */
function getActiveReportContainer(isModal) {
    return isModal
        ? document.getElementById('overlay-report-container')
        : (document.getElementById('daily-report-mount') || document.getElementById('main-content'));
}

function toggleCheckItem(dateStr, checkId, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.checks[checkId] = !rep.checks[checkId];
    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    if (calculateReportPercentage(dateStr) >= 100) playTacticalSound('fanfare');
    refreshReportDOMSurgically(dateStr, isModal);
}

function saveSubItemTopic(dateStr, subId, text) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.subTopics[subId] = text;
    saveDB(false);
}

function switchMathSectionMode(dateStr, newMode, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.mathActiveMode = newMode;
    const mathUnit = getActiveMandateSchema().find(u => u.type === 'math_special');
    if (mathUnit) {
        if (newMode === 'lecture') mathUnit.practiceItems.forEach(i => rep.checks[i.id] = false);
        else mathUnit.lectureItems.forEach(i => rep.checks[i.id] = false);
    }
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function selectParchamCompletionTier(dateStr, tierId, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.parchamTierChoice = (rep.parchamTierChoice === tierId) ? '' : tierId;
    playTacticalSound('tick');
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal);
}

function toggleUnitMasterAll(dateStr, unitId, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const unit = getActiveMandateSchema().find(u => u.id === unitId);
    if (!unit) return;

    const turnOn = getUnitEarnedPercentage(rep, unit) < unit.weight;
    if (unit.type === 'math_special') {
        const activeList = rep.mathActiveMode === 'practice' ? unit.practiceItems : unit.lectureItems;
        activeList.forEach(i => rep.checks[i.id] = turnOn);
        rep.checks[unit.formulaItem.id] = turnOn;
    } else if (unit.type === 'parcham_special') {
        rep.parchamTierChoice = turnOn ? 'par_100' : '';
        unit.extraItems.forEach(e => rep.checks[e.id] = turnOn);
    } else if (unit.subItems) {
        unit.subItems.forEach(s => rep.checks[s.id] = turnOn);
    }

    playTacticalSound('tick');
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal);
}

function toggleGroupMaster(dateStr, groupType, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (groupType === 'exercise') {
        const exUnit = getActiveMandateSchema().find(u => u.type === 'exercise_complex') || MANDATE_SCHEMA[0];
        const turnOn = getUnitEarnedPercentage(rep, exUnit) < exUnit.weight;
        exUnit.subItems.forEach(s => rep.checks[s.id] = turnOn);
        rep.runningData.runningCapTier = turnOn ? '5KM_PLUS' : '';
        rep.fullSetChoice = turnOn ? 'YES' : '';
        rep.meditationMinutes = turnOn ? '40' : '';
        rep.boxingMinutes = turnOn ? '30' : '';
        if (turnOn && !rep.wakeupLog) rep.wakeupLog = '05:00 AM';
        playTacticalSound('tick');
        saveDB(false);
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    }
}

function confirmAndMarkAllUnits(dateStr, isModal) {
    const ok = window.confirm(`Confirm: Mark ALL modules as 100% completed for ${formatDisplayDate(dateStr)}? Only confirm if you genuinely completed every target.`);
    if (!ok) return;
    markAllUnits(dateStr, true, isModal);
}

function markAllUnits(dateStr, state, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    getActiveMandateSchema().forEach(unit => {
        if (unit.type === 'exercise_complex') {
            unit.subItems.forEach(s => rep.checks[s.id] = state);
            rep.runningData.runningCapTier = state ? '5KM_PLUS' : '';
            rep.fullSetChoice = state ? 'YES' : '';
            rep.meditationMinutes = state ? '40' : '';
            rep.boxingMinutes = state ? '30' : '';
            if (state && !rep.wakeupLog) rep.wakeupLog = '05:00 AM';
        } else if (unit.type === 'math_special') {
            const activeList = rep.mathActiveMode === 'practice' ? unit.practiceItems : unit.lectureItems;
            activeList.forEach(i => rep.checks[i.id] = state);
            rep.checks[unit.formulaItem.id] = state;
        } else if (unit.type === 'parcham_special') {
            rep.parchamTierChoice = state ? 'par_100' : '';
            unit.extraItems.forEach(e => rep.checks[e.id] = state);
        } else if (unit.subItems) {
            unit.subItems.forEach(s => rep.checks[s.id] = state);
        }
    });
    playTacticalSound(state ? 'fanfare' : 'tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function deleteDayReport(dateStr, isModal) {
    const ok = window.confirm(`Reset ALL checks, notes, and telemetry for ${formatDisplayDate(dateStr)}? You can undo within 5 seconds.`);
    if (!ok) return;
    const backupSnapshot = JSON.parse(JSON.stringify(portalDB.reports[dateStr] || createBlankReport('')));
    portalDB.reports[dateStr] = createBlankReport('');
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
    const reason = window.prompt(`Enter genuine reason to unlock past report (${formatDisplayDate(dateStr)}):`, '');
    if (!reason || reason.trim().length < 5) {
        showToast('Unlock cancelled — enter a valid reason (min 5 characters).');
        return;
    }
    if (!portalDB.dayLockOverrides) portalDB.dayLockOverrides = {};
    portalDB.dayLockOverrides[dateStr] = {
        reason: reason.trim(),
        unlockedAt: new Date().toISOString()
    };
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast(`Past Date Unlocked & Logged in Audit Trail`);
}

function toggleStreakFreezeForDate(dateStr, isModal) {
    if (!portalDB.streakFreezes) portalDB.streakFreezes = {};
    const ym = dateStr.slice(0, 7);
    if (portalDB.streakFreezes[dateStr]) {
        delete portalDB.streakFreezes[dateStr];
        saveDB(false);
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
        showToast('Streak Shield Removed for ' + formatDisplayDate(dateStr));
        return;
    }
    const used = getMonthlyFreezeCount(ym);
    if (used >= 2) {
        showToast('Monthly limit reached: Max 2 Sick/Emergency Shields per month.');
        return;
    }
    const reason = window.prompt('Emergency / Sick-Day Shield protects your active streak without awarding stars. Enter reason (e.g., Fever / Exam Travel):', 'Rest & Recovery');
    if (reason === null) return;
    portalDB.streakFreezes[dateStr] = {
        reason: (reason || 'Recovery Shield').trim(),
        appliedAt: new Date().toISOString()
    };
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast('🛡️ Streak Shield Activated for ' + formatDisplayDate(dateStr));
}

function toggleMorningTarget(dateStr, idx, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (rep.morningPlan[idx]) {
        rep.morningPlan[idx].done = !rep.morningPlan[idx].done;
        playTacticalSound('tick');
        saveDB(false);
        renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    }
}

function saveMorningTargetText(dateStr, idx, text) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (rep.morningPlan[idx]) {
        rep.morningPlan[idx].text = text;
        saveDB(false);
    }
}

function updateNightClosureField(dateStr, field, val) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.nightClosure[field] = val;
    saveDB(false);
}

function updateDayInstruction(dateStr, text) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    portalDB.reports[dateStr].instruction = text;
    saveDB(false);
}

function saveUnitNote(dateStr, unitId, text) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.unitNotes[unitId] = text;
    saveDB(false);
}

function pushUnitNoteToRevision(dateStr, unitId, unitTitle) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const note = (rep.unitNotes && rep.unitNotes[unitId]) ? rep.unitNotes[unitId].trim() : '';
    const label = note ? `${unitTitle}: ${note}` : `${unitTitle} (${dateStr})`;
    portalDB.revisionQueue.unshift({
        id: 'rev_' + Date.now(),
        title: label,
        date: dateStr
    });
    saveDB(false);
    showToast('Added to Active Revision Queue');
}

function logWakeupTime(dateStr, isModal) {
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport();
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (rep.checks['ex_wakeup']) {
        rep.checks['ex_wakeup'] = false;
        rep.wakeupLog = '';
    } else {
        const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        rep.checks['ex_wakeup'] = true;
        rep.wakeupLog = nowStr;
    }
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function handleRunningRowClick(dateStr, isModal) {
    runningDrawerOpenState[dateStr] = !runningDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`running-drawer-${domScope}`)?.classList.toggle('open', !!runningDrawerOpenState[dateStr]);
}

function selectRunningCapTier(dateStr, capId, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData.runningCapTier = (rep.runningData.runningCapTier === capId) ? '' : capId;
    rep.checks['ex_running'] = Boolean(rep.runningData.runningCapTier);
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function selectRunningMode(dateStr, mode, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData.mode = mode;
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function autoSyncTotalRunningDistance(dateStr, val, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData.runKm = val;
    rep.runningData.totalRunDistanceKm = val;
    const km = parseFloat(val) || 0;
    if (km >= 5) rep.runningData.runningCapTier = '5KM_PLUS';
    else if (km >= 4) rep.runningData.runningCapTier = '4KM';
    else if (km >= 3) rep.runningData.runningCapTier = '3KM';
    rep.checks['ex_running'] = Boolean(rep.runningData.runningCapTier);
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal);
}

function saveRunningTelemetryField(dateStr, key, val) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData[key] = val;
    saveDB(false);
}

function submitRunningModule(dateStr, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData.submitted = true;
    runningDrawerOpenState[dateStr] = false;
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
    showToast('Running Telemetry Saved');
}

function clearRunningData(dateStr, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.runningData = createBlankReport().runningData;
    rep.checks['ex_running'] = false;
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function toggleFullSetDrawer(dateStr, isModal) {
    fullSetDrawerOpenState[dateStr] = !fullSetDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`fullset-drawer-${domScope}`)?.classList.toggle('open', !!fullSetDrawerOpenState[dateStr]);
}

function selectFullSetOption(dateStr, choice, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.fullSetChoice = choice;
    rep.checks['ex_set'] = (choice === 'YES' || choice === 'PARTIAL');
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function toggleMeditationDrawer(dateStr, isModal) {
    meditationDrawerOpenState[dateStr] = !meditationDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`meditation-drawer-${domScope}`)?.classList.toggle('open', !!meditationDrawerOpenState[dateStr]);
}

function selectMeditationMinutes(dateStr, minsStr, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.meditationMinutes = minsStr;
    rep.checks['ex_meditation'] = parseFloat(minsStr) > 0;
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function toggleBoxingDrawer(dateStr, isModal) {
    boxingDrawerOpenState[dateStr] = !boxingDrawerOpenState[dateStr];
    const domScope = isModal ? 'modal' : 'page';
    document.getElementById(`boxing-drawer-${domScope}`)?.classList.toggle('open', !!boxingDrawerOpenState[dateStr]);
}

function selectBoxingMinutes(dateStr, minsStr, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.boxingMinutes = minsStr;
    rep.checks['ex_boxing'] = parseFloat(minsStr) > 0;
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
}

function selectBioOption(dateStr, fieldKey, val, domScope) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.bioAudit[fieldKey] = (rep.bioAudit[fieldKey] === val) ? '' : val;
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(domScope === 'modal'), dateStr, domScope === 'modal');
}

function updateBioText(dateStr, fieldKey, text, domScope) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.bioAudit[fieldKey] = text;
    saveDB(false);
}

function updateMobileScreenTimeAndPenalty(dateStr, fieldKey, val, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.bioAudit[fieldKey] = val;
    rep.bioAudit.mobilePenaltyTierId = '';
    saveDB(false);
    refreshReportDOMSurgically(dateStr, isModal);
}

function selectMobilePenaltySlab(dateStr, slabId, isModal) {
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.bioAudit.mobilePenaltyTierId = (rep.bioAudit.mobilePenaltyTierId === slabId) ? '' : slabId;
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal);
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
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const winTxt = (rep.nightClosure && rep.nightClosure.todayWin) ? rep.nightClosure.todayWin.trim() : '';
    if (winTxt) {
        rep.nightClosure.sealed = true;
        if (!Array.isArray(portalDB.victoryLedger)) portalDB.victoryLedger = [];
        const existingIdx = portalDB.victoryLedger.findIndex(v => v.date === dateStr);
        if (existingIdx !== -1) {
            portalDB.victoryLedger[existingIdx].win = winTxt;
            portalDB.victoryLedger[existingIdx].score = calculateReportPercentage(dateStr);
        } else {
            portalDB.victoryLedger.unshift({
                id: 'win_' + Date.now(),
                date: dateStr,
                win: winTxt,
                score: calculateReportPercentage(dateStr)
            });
        }
    }
    saveDB(false);
    playTacticalSound('fanfare');
    showToast(`Daily Report Sealed • Net Score: ${calculateReportPercentage(dateStr)}%${winTxt ? ' • Victory Logged (+10 Pts)' : ''}`);
    if (isModal) closeOverlay('date-editor-overlay');
}
