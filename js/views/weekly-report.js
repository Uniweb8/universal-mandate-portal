/* ==========================================================================
   js/views/weekly-report.js — Clean Monday-to-Sunday Weekly Progress,
   Last 7-Day Rolling Breakdown & Bottom Module Completion Summary
   ========================================================================== */

let activeWeekOffset = 0; // 0 = Current Monday–Sunday week, -1 = Previous week, +1 = Next week

function shiftActiveWeek(delta) {
    activeWeekOffset += delta;
    renderWeeklyReport(document.getElementById('main-content'));
}

function resetToCurrentWeek() {
    activeWeekOffset = 0;
    renderWeeklyReport(document.getElementById('main-content'));
}

function getMondayOfOffsetWeek(weekOffset = 0) {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
    const diffToMon = dayOfWeek === 0 ? -6 : (1 - dayOfWeek);
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon + (weekOffset * 7));
}

async function renderWeeklyReport(container) {
    await mountViewTemplate(container, 'weekly-report.html');
    TODAY_STR = getRealTodayStr();

    const mondayDate = getMondayOfOffsetWeek(activeWeekOffset);
    const weekdayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const weekDays = [];
    let sumPct = 0;
    let countedDays = 0;
    let passedCount = 0;

    for (let i = 0; i < 7; i++) {
        const d = new Date(mondayDate.getFullYear(), mondayDate.getMonth(), mondayDate.getDate() + i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const pct = calculateReportPercentage(ds);
        const comp = evaluateMandatoryCompliance(ds);
        const rep = portalDB.reports[ds] ? ensureReportStructure(portalDB.reports[ds]) : null;
        const isFuture = ds > TODAY_STR;
        const touched = hasDayBeenTouched(ds);

        if (!isFuture || touched) {
            sumPct += pct;
            countedDays++;
            if (comp.isDayPassed) passedCount++;
        }

        // Gather logged topics for the day
        const topics = [];
        if (rep && rep.unitNotes) {
            Object.values(rep.unitNotes).forEach(val => {
                if (val && val.trim()) topics.push(val.trim());
            });
        }
        const rd = (rep && rep.runningData) ? rep.runningData : {};
        const runKm = parseFloat(rd.runKm || rd.totalRunDistanceKm) || 0;
        const walkKm = parseFloat(rd.walkKm) || 0;
        const awQs = (rep && rep.answerWriting) ? (rep.answerWriting.questionCount || 0) : 0;

        weekDays.push({
            dayName: weekdayNames[i],
            dateStr: ds,
            shortDate: formatDisplayDate(ds),
            isToday: ds === TODAY_STR,
            isFuture,
            touched,
            pct,
            comp,
            runKm,
            walkKm,
            awQs,
            topicsText: topics.length > 0 ? topics.slice(0, 3).join(' • ') : (rep && rep.instruction ? rep.instruction : '—')
        });
    }

    const rangeSub = document.getElementById('weekly-range-subtitle');
    if (rangeSub) {
        rangeSub.textContent = `${weekDays[0].shortDate} (Monday) — ${weekDays[6].shortDate} (Sunday)`;
    }

    const avgVal = countedDays > 0 ? (sumPct / countedDays).toFixed(1) : '0.0';
    const avgEl = document.getElementById('weekly-avg-completed');
    const passEl = document.getElementById('weekly-passed-days');
    if (avgEl) avgEl.textContent = `${avgVal}%`;
    if (passEl) passEl.textContent = `${passedCount} / 7`;

    // 1. PRIMARY MONDAY–SUNDAY TABLE
    const monSunMount = document.getElementById('weekly-mon-sun-table-mount');
    if (monSunMount) {
        monSunMount.innerHTML = `
            <div class="data-table-wrap">
                <table class="clean-data-table">
                    <thead>
                        <tr>
                            <th>Day</th>
                            <th>Date</th>
                            <th>Score</th>
                            <th>Mandatory Status (40% + EX 10% + SC + P2I)</th>
                            <th>Run / Walk</th>
                            <th>Answer Writing</th>
                            <th>Study Timer</th>
                            <th>Topics / Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${weekDays.map(w => {
                            let statusPill = `<span class="mono-pill">Upcoming</span>`;
                            if (!w.isFuture || w.touched) {
                                if (w.comp.isFrozen) {
                                    statusPill = `<span class="mono-pill" style="background:#E0F2FE; color:#0284C7; border-color:#7DD3FC;">🛡️ Sick Shield</span>`;
                                } else if (w.comp.isDayPassed) {
                                    statusPill = `<span class="mono-pill pill-emerald">PASSED ✓</span>`;
                                } else if (!w.comp.allMandatoryUnitsDone && w.pct > 0) {
                                    const missTxt = w.comp.missingUnits.map(u => `${u.num}. ${u.title}`).join(', ');
                                    statusPill = `<span class="mono-pill pill-crimson">Missing: ${escHtml(missTxt)}</span>`;
                                } else {
                                    statusPill = `<span class="mono-pill pill-crimson">Below 40% (${w.pct}%)</span>`;
                                }
                            }
                            const exStr = (w.runKm > 0 || w.walkKm > 0)
                                ? `${w.runKm > 0 ? w.runKm + ' KM Run' : ''}${w.runKm > 0 && w.walkKm > 0 ? ' + ' : ''}${w.walkKm > 0 ? w.walkKm + ' KM Walk' : ''}`
                                : '—';
                            const dayTimerSec = typeof getDeepWorkStats === 'function' ? (getDeepWorkStats('today', w.dateStr).totalSec || 0) : 0;
                            const dayTimerMin = Math.floor(dayTimerSec / 60);
                            const timerStr = dayTimerMin > 0 ? `${Math.floor(dayTimerMin / 60)}h ${dayTimerMin % 60}m` : '—';
                            return `
                                <tr style="cursor:pointer; ${w.isToday ? 'background:#F0F9FF;' : ''}" onclick="openDailyReportModal('${w.dateStr}')">
                                    <td style="font-weight:800; color:var(--navy);">
                                        ${w.dayName}
                                        ${w.isToday ? `<span class="mono-pill pill-gold" style="margin-left:5px;">TODAY</span>` : ''}
                                    </td>
                                    <td style="white-space:nowrap;">${w.shortDate}</td>
                                    <td style="font-weight:800; color:${w.isFuture && !w.touched ? 'var(--text-muted)' : (w.comp.isDayPassed ? 'var(--emerald)' : (w.pct >= 40 ? 'var(--gold)' : 'var(--crimson)'))};">
                                        ${w.isFuture && !w.touched ? '--' : `${w.pct}%`}
                                    </td>
                                    <td>${statusPill}</td>
                                    <td>${escHtml(exStr)}</td>
                                    <td>${w.awQs > 0 ? `<span class="mono-pill pill-emerald">${w.awQs} Qs</span>` : '—'}</td>
                                    <td style="font-weight:700; color:${dayTimerMin > 0 ? 'var(--blue)' : 'var(--text-muted)'};">${timerStr}</td>
                                    <td style="max-width:240px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escHtml(w.topicsText)}">${escHtml(w.topicsText)}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // 2. BOTTOM SECTION A: LAST 7-DAY ROLLING BREAKDOWN
    const rollingMount = document.getElementById('weekly-rolling-7days-mount');
    if (rollingMount) {
        const rollingDays = [];
        const now = new Date();
        for (let i = 0; i < 7; i++) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const pct = calculateReportPercentage(ds);
            const comp = evaluateMandatoryCompliance(ds);
            rollingDays.push({ ds, display: formatDisplayDate(ds), pct, comp });
        }

        rollingMount.innerHTML = `
            <div class="rolling-7-grid">
                ${rollingDays.map(r => `
                    <div class="rolling-day-box" onclick="openDailyReportModal('${r.ds}')">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                            <strong style="font-size:0.82rem; color:var(--navy);">${r.display}</strong>
                            <span style="font-size:0.92rem; font-weight:800; color:${r.comp.isDayPassed ? 'var(--emerald)' : (r.pct >= 40 ? 'var(--gold)' : 'var(--crimson)')};">${r.pct}%</span>
                        </div>
                        <div class="weekly-progress-track">
                            <div class="weekly-progress-fill" style="width:${r.pct}%; background:${r.comp.isDayPassed ? 'var(--emerald)' : 'var(--blue)'};"></div>
                        </div>
                        <div style="font-size:0.71rem; color:var(--text-secondary); margin-top:4px;">
                            ${r.comp.isDayPassed ? 'Passed (40%+ & Mandatory ✓)' : (r.comp.missingUnits.length > 0 ? `Pending: ${r.comp.missingUnits.map(u => u.title).join(', ')}` : 'Below 40% Minimum')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // 3. BOTTOM SECTION B: MODULE-WISE COMPLETION SUMMARY (Clear Days Done / 7 + Avg %)
    const radarGrid = document.getElementById('weekly-unit-radar-grid');
    if (radarGrid) {
        const schema = getActiveMandateSchema();
        radarGrid.innerHTML = `
            <div class="data-table-wrap" style="border:none;">
                <table class="clean-data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Activity / Study Module</th>
                            <th>Weight</th>
                            <th>Days Completed (Mon–Sun)</th>
                            <th>Weekly Completion Bar</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${schema.map(u => {
                            let daysDone = 0;
                            let pctSum = 0;
                            weekDays.forEach(w => {
                                const rep = portalDB.reports[w.dateStr];
                                const earned = getUnitEarnedPercentage(rep, u, w.dateStr);
                                if (earned >= u.weight - 0.02) daysDone++;
                                pctSum += (earned / Math.max(0.1, u.weight)) * 100;
                            });
                            const avgModPct = Math.round(pctSum / 7);
                            return `
                                <tr>
                                    <td><span class="mono-pill">${escHtml(u.codeLabel)}</span></td>
                                    <td style="font-weight:800; color:var(--navy);">
                                        ${escHtml(u.title)}
                                        ${u.mandatory ? `<span class="mono-pill pill-crimson" style="margin-left:6px;">Mandatory</span>` : ''}
                                    </td>
                                    <td>${u.weight}%</td>
                                    <td style="font-weight:700;">${daysDone} / 7 Days</td>
                                    <td style="min-width:170px;">
                                        <div style="display:flex; align-items:center; gap:8px;">
                                            <div style="flex:1; height:7px; background:var(--bg-muted); border-radius:99px; overflow:hidden;">
                                                <div style="height:100%; width:${avgModPct}%; background:${avgModPct >= 70 ? 'var(--emerald)' : 'var(--blue)'}; border-radius:99px;"></div>
                                            </div>
                                            <strong style="font-size:0.76rem; color:var(--navy); width:38px; text-align:right;">${avgModPct}%</strong>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
}
