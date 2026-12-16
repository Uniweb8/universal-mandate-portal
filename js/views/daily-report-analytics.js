/* ==========================================================================
   js/views/daily-report-analytics.js — Interactive Daily Report Analytics Page
   Particular Date • Weekly • Monthly | Pie Charts, Bar/Trend Charts,
   Chronological Study Tracker Flowchart & Peak Productivity Hour Analysis
   ========================================================================== */

let dailyAnalyticsState = {
    tab: 'date', // 'date' | 'weekly' | 'monthly'
    date: '',
    month: new Date().getMonth(),
    year: new Date().getFullYear()
};

const DRA_MODULE_COLORS = [
    '#059669', // EX Exercise & Health
    '#2563EB', // 01 English & Newspaper
    '#7C3AED', // 02 StudyIQ P2I Class
    '#D97706', // 03 Answer Writing + Interview
    '#0891B2', // 04 Deep Self-Study
    '#DC2626'  // 05 Mathematical Aptitude & General Science
];

function openDailyReportAnalyticsPage(dateStr) {
    dailyAnalyticsState.date = dateStr || currentSelectedDate || TODAY_STR;
    const d = new Date(dailyAnalyticsState.date + 'T00:00:00');
    if (!isNaN(d.getTime())) {
        dailyAnalyticsState.month = d.getMonth();
        dailyAnalyticsState.year = d.getFullYear();
    }
    dailyAnalyticsState.tab = 'date';
    renderTab('daily_analytics');
}

function setDailyAnalyticsTab(tabName) {
    dailyAnalyticsState.tab = tabName;
    const main = document.getElementById('main-content');
    if (main) renderDailyReportAnalyticsView(main);
}

function setDailyAnalyticsDate(newDateStr) {
    if (!newDateStr) return;
    dailyAnalyticsState.date = newDateStr;
    dailyAnalyticsState.tab = 'date';
    const d = new Date(newDateStr + 'T00:00:00');
    if (!isNaN(d.getTime())) {
        dailyAnalyticsState.month = d.getMonth();
        dailyAnalyticsState.year = d.getFullYear();
    }
    const main = document.getElementById('main-content');
    if (main) renderDailyReportAnalyticsView(main);
}

function shiftDailyAnalyticsDate(offsetDays) {
    const base = dailyAnalyticsState.date || TODAY_STR;
    const next = getDateOffsetStr(base, offsetDays);
    setDailyAnalyticsDate(next);
}

function setDailyAnalyticsMonthYear(monthIdx, yearVal) {
    dailyAnalyticsState.month = parseInt(monthIdx, 10);
    dailyAnalyticsState.year = parseInt(yearVal, 10);
    const main = document.getElementById('main-content');
    if (main) renderDailyReportAnalyticsView(main);
}

/* SVG DONUT / PIE CHART BUILDER */
function buildSvgDonutChart(segments, centerTop, centerBottom, size = 190) {
    const r = 68;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;
    const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);

    let offset = 0;
    const circles = segments.filter(s => s.value > 0).map(s => {
        const pct = total > 0 ? (s.value / total) : 0;
        const dash = pct * circ;
        const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="24"
            stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}"
            transform="rotate(-90 ${cx} ${cy})">
            <title>${escHtml(s.label)}: ${s.value}%</title>
        </circle>`;
        offset += dash;
        return seg;
    }).join('');

    return `
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="dra-donut-svg" role="img" aria-label="Distribution chart">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="24"></circle>
            ${circles}
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="800" fill="#0B2545">${escHtml(centerTop)}</text>
            <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748B">${escHtml(centerBottom)}</text>
        </svg>
    `;
}

/* COLLECT CHRONOLOGICAL TIMESTAMPS FOR A SINGLE DATE */
function getDateChronologicalEvents(dateStr) {
    const raw = portalDB.reports[dateStr];
    if (!raw) return [];
    const rep = ensureReportStructure(raw);
    const events = [];

    // 1. From rep.itemTimestamps (new detailed tracker)
    Object.values(rep.itemTimestamps || {}).forEach(ev => {
        if (ev && ev.iso) events.push(ev);
    });

    // 2. Fallback from legacy rep.unitTimestamps if not already present
    Object.entries(rep.unitTimestamps || {}).forEach(([uid, ts]) => {
        if (ts && ts.iso && !events.some(e => e.itemKey === uid)) {
            const unit = getActiveMandateSchema().find(u => u.id === uid);
            const d = new Date(ts.iso);
            events.push({
                itemKey: uid,
                unitId: uid,
                unitTitle: unit ? unit.title : uid,
                itemName: unit ? unit.title : uid,
                weight: unit ? unit.weight : 0,
                time: ts.time || '',
                iso: ts.iso,
                hour: isNaN(d.getTime()) ? 0 : d.getHours()
            });
        }
    });

    events.sort((a, b) => new Date(a.iso) - new Date(b.iso));
    return events;
}

function formatDurationGap(isoA, isoB) {
    const diffMs = Math.max(0, new Date(isoB) - new Date(isoA));
    const mins = Math.round(diffMs / 60000);
    if (mins < 1) return '< 1 min';
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function getTimeBucketIndex(hour) {
    if (hour >= 4 && hour < 8) return 0;   // Early Morning (4-8 AM)
    if (hour >= 8 && hour < 12) return 1;  // Morning (8-12 PM)
    if (hour >= 12 && hour < 16) return 2; // Afternoon (12-4 PM)
    if (hour >= 16 && hour < 20) return 3; // Evening (4-8 PM)
    return 4;                              // Night (8 PM - 4 AM)
}

const TIME_BUCKET_LABELS = [
    'Early Morning (4–8 AM)',
    'Morning (8–12 PM)',
    'Afternoon (12–4 PM)',
    'Evening (4–8 PM)',
    'Night (8 PM–4 AM)'
];

async function renderDailyReportAnalyticsView(container) {
    if (!dailyAnalyticsState.date) dailyAnalyticsState.date = currentSelectedDate || TODAY_STR;
    const activeTab = dailyAnalyticsState.tab || 'date';

    let bodyHtml = '';
    if (activeTab === 'date') {
        bodyHtml = buildParticularDateAnalyticsHtml(dailyAnalyticsState.date);
    } else if (activeTab === 'weekly') {
        bodyHtml = buildWeeklyAnalyticsHtml(dailyAnalyticsState.date);
    } else {
        bodyHtml = buildMonthlyAnalyticsHtml(dailyAnalyticsState.year, dailyAnalyticsState.month);
    }

    container.innerHTML = `
        <div class="dra-wrap">
            <div class="view-toolbar no-print">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('daily')">
                        <span class="material-symbols-outlined">arrow_back</span> Back to Daily Report
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                        <span class="material-symbols-outlined">home</span> Home
                    </button>
                </div>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Save PDF
                    </button>
                </div>
            </div>

            <div class="surface-card" style="margin-bottom:14px; border-left:4px solid var(--navy);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                    <div>
                        <div class="fp-title">Study Tracker &amp; Execution Telemetry</div>
                        <h2 style="margin:2px 0 4px; font-size:1.35rem; color:var(--navy);">Daily Report Analytics</h2>
                        <div style="font-size:0.78rem; color:var(--text-secondary);">
                            Chronological completion timeline, module weightage breakdown, weekly consistency &amp; monthly mastery trends.
                        </div>
                    </div>
                    <div class="dra-tabs no-print">
                        <button type="button" class="dra-tab-btn ${activeTab === 'date' ? 'active' : ''}" onclick="setDailyAnalyticsTab('date')">
                            <span class="material-symbols-outlined">today</span> Particular Date
                        </button>
                        <button type="button" class="dra-tab-btn ${activeTab === 'weekly' ? 'active' : ''}" onclick="setDailyAnalyticsTab('weekly')">
                            <span class="material-symbols-outlined">date_range</span> Weekly Report
                        </button>
                        <button type="button" class="dra-tab-btn ${activeTab === 'monthly' ? 'active' : ''}" onclick="setDailyAnalyticsTab('monthly')">
                            <span class="material-symbols-outlined">calendar_month</span> Monthly Report
                        </button>
                    </div>
                </div>
            </div>

            ${bodyHtml}
        </div>
    `;
}

/* ==========================================================================
   TAB 1: PARTICULAR DATE ANALYTICS (PIE + BAR + FLOWCHART + HOURLY BUCKETS)
   ========================================================================== */
function buildParticularDateAnalyticsHtml(dateStr) {
    const rep = portalDB.reports[dateStr] ? ensureReportStructure(portalDB.reports[dateStr]) : createBlankReport('');
    const schema = getActiveMandateSchema();
    const totalPct = calculateReportPercentage(dateStr);
    const remPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100);
    const comp = evaluateMandatoryCompliance(dateStr);
    const events = getDateChronologicalEvents(dateStr);

    const moduleBreakdown = schema.map((u, idx) => {
        const earned = getUnitEarnedPercentage(rep, u);
        const fillPct = u.weight > 0 ? Math.round((earned / u.weight) * 100) : 0;
        return {
            id: u.id,
            code: u.codeLabel,
            title: u.title,
            earned,
            max: u.weight,
            fillPct,
            color: DRA_MODULE_COLORS[idx % DRA_MODULE_COLORS.length]
        };
    });

    const donutSegments = [
        ...moduleBreakdown.map(m => ({ label: `${m.code}. ${m.title}`, value: m.earned, color: m.color })),
        { label: 'Remaining', value: remPct, color: '#E2E8F0' }
    ];

    const completedModulesCount = moduleBreakdown.filter(m => m.earned >= m.max - 0.02).length;
    const firstEv = events[0];
    const lastEv = events[events.length - 1];
    const activeWindowTxt = (firstEv && lastEv)
        ? (events.length === 1 ? firstEv.time : `${firstEv.time} → ${lastEv.time}`)
        : 'No Timestamps Yet';

    // Hourly buckets
    const bucketCounts = [0, 0, 0, 0, 0];
    events.forEach(ev => {
        const b = getTimeBucketIndex(typeof ev.hour === 'number' ? ev.hour : new Date(ev.iso).getHours());
        bucketCounts[b]++;
    });
    const maxBucket = Math.max(1, ...bucketCounts);

    // Running cumulative % for flowchart
    let runningScore = 0;

    return `
        <!-- DATE NAVIGATOR -->
        <div class="surface-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(-1)">← Prev Day</button>
                <input type="date" class="form-input" style="width:auto; padding:5px 10px;" value="${dateStr}"
                    onchange="setDailyAnalyticsDate(this.value)">
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(1)">Next Day →</button>
                ${dateStr !== TODAY_STR ? `<button type="button" class="btn btn-gold btn-sm" onclick="setDailyAnalyticsDate('${TODAY_STR}')">Today</button>` : ''}
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:var(--navy);">
                ${formatDisplayDate(dateStr)}${dateStr === TODAY_STR ? ' (Today)' : ''}
            </div>
        </div>

        <!-- KPI CARDS -->
        <div class="dra-kpi-grid">
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Total Daily Score</div>
                <div class="dra-kpi-val" style="color:${totalPct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${totalPct}%</div>
                <div class="dra-kpi-sub">${remPct}% remaining • Min Pass 40%</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Mandatory Status</div>
                <div class="dra-kpi-val" style="color:${comp.isDayPassed ? 'var(--emerald)' : 'var(--crimson)'};">
                    ${comp.isDayPassed ? 'PASSED ✓' : 'PENDING'}
                </div>
                <div class="dra-kpi-sub">${comp.completedReqCount}/${comp.totalReqCount} requirements met</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Modules Completed</div>
                <div class="dra-kpi-val" style="color:var(--blue);">${completedModulesCount} / ${schema.length}</div>
                <div class="dra-kpi-sub">${events.length} timestamped completions</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Active Execution Window</div>
                <div class="dra-kpi-val" style="font-size:1.02rem; color:var(--navy);">${escHtml(activeWindowTxt)}</div>
                <div class="dra-kpi-sub">First to last ticked activity</div>
            </div>
        </div>

        <!-- PIE CHART + MODULE MASTERY BAR CHART -->
        <div class="dra-charts-grid">
            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Score Contribution Pie Chart</h4>
                    <span class="mono-pill">${totalPct}% / 100%</span>
                </div>
                <div class="dra-pie-layout">
                    ${buildSvgDonutChart(donutSegments, `${totalPct}%`, 'Earned')}
                    <div class="dra-legend-list">
                        ${moduleBreakdown.map(m => `
                            <div class="dra-legend-row">
                                <span class="dra-legend-dot" style="background:${m.color};"></span>
                                <span class="dra-legend-name">${escHtml(m.code)}. ${escHtml(m.title)}</span>
                                <strong class="dra-legend-val">${m.earned}% / ${m.max}%</strong>
                            </div>
                        `).join('')}
                        <div class="dra-legend-row">
                            <span class="dra-legend-dot" style="background:#CBD5E1;"></span>
                            <span class="dra-legend-name">Remaining</span>
                            <strong class="dra-legend-val">${remPct}%</strong>
                        </div>
                    </div>
                </div>
            </div>

            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Module-Wise Completion Graph</h4>
                    <span class="mono-pill">6 Locked Modules</span>
                </div>
                <div class="dra-bars-stack">
                    ${moduleBreakdown.map(m => `
                        <div class="dra-bar-item">
                            <div class="dra-bar-meta">
                                <span><strong>${escHtml(m.code)}.</strong> ${escHtml(m.title)}</span>
                                <span>${m.earned}% / ${m.max}% (${m.fillPct}%)</span>
                            </div>
                            <div class="dra-bar-track">
                                <div class="dra-bar-fill" style="width:${m.fillPct}%; background:${m.color};"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <!-- CHRONOLOGICAL STUDY TRACKER FLOWCHART + TIME-OF-DAY DISTRIBUTION -->
        <div class="dra-charts-grid" style="margin-top:14px;">
            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Activity Execution Flowchart (Time-Stamped)</h4>
                    <span class="mono-pill pill-emerald">${events.length} Events</span>
                </div>
                ${events.length === 0 ? `
                    <div class="dra-empty-state">
                        No activity completion timestamps recorded for ${formatDisplayDate(dateStr)} yet.
                        Tick activities on Today's Daily Report to automatically build your chronological study flowchart!
                    </div>
                ` : `
                    <div class="dra-flowchart">
                        <div class="dra-flow-start">Start of Day • ${formatDisplayDate(dateStr)}</div>
                        ${events.map((ev, idx) => {
                            runningScore = Math.min(100, Math.round((runningScore + (ev.weight || 0)) * 100) / 100);
                            const gapHtml = idx > 0
                                ? `<div class="dra-flow-connector"><span>↓ ${formatDurationGap(events[idx - 1].iso, ev.iso)}</span></div>`
                                : `<div class="dra-flow-connector"><span>↓</span></div>`;
                            return `
                                ${gapHtml}
                                <div class="dra-flow-node">
                                    <div class="dra-flow-time">${escHtml(ev.time || '—')}</div>
                                    <div class="dra-flow-content">
                                        <div class="dra-flow-title">${escHtml(ev.itemName || ev.itemKey)}</div>
                                        <div class="dra-flow-unit">${escHtml(ev.unitTitle || '')}</div>
                                    </div>
                                    <div class="dra-flow-badge">+${ev.weight || 0}%</div>
                                </div>
                            `;
                        }).join('')}
                        <div class="dra-flow-connector"><span>↓</span></div>
                        <div class="dra-flow-end">Total Recorded Score: ${totalPct}%</div>
                    </div>
                `}
            </div>

            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Productivity by Time of Day</h4>
                    <span class="mono-pill">Hourly Buckets</span>
                </div>
                <div class="dra-bars-stack" style="margin-bottom:16px;">
                    ${TIME_BUCKET_LABELS.map((lbl, idx) => {
                        const cnt = bucketCounts[idx];
                        const w = Math.round((cnt / maxBucket) * 100);
                        return `
                            <div class="dra-bar-item">
                                <div class="dra-bar-meta">
                                    <span>${lbl}</span>
                                    <strong>${cnt} ${cnt === 1 ? 'activity' : 'activities'}</strong>
                                </div>
                                <div class="dra-bar-track">
                                    <div class="dra-bar-fill" style="width:${cnt > 0 ? Math.max(8, w) : 0}%; background:#2563EB;"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="dra-card-head" style="margin-top:12px;">
                    <h4>Health, Self Control &amp; Focus Snapshot</h4>
                </div>
                <div class="dra-bio-mini-grid">
                    <div class="dra-bio-pill"><span>Self Control</span><strong>${escHtml(rep.bioAudit.selfControl || 'Pending')}</strong></div>
                    <div class="dra-bio-pill"><span>Sleep</span><strong>${escHtml(rep.bioAudit.sleepHours || '—')}</strong></div>
                    <div class="dra-bio-pill"><span>Mood</span><strong>${escHtml(rep.bioAudit.mood || '—')}</strong></div>
                    <div class="dra-bio-pill"><span>Overthinking</span><strong>${escHtml(rep.bioAudit.overthinking || '—')}</strong></div>
                </div>
            </div>
        </div>
    `;
}

/* ==========================================================================
   TAB 2: WEEKLY REPORT ANALYTICS (7-DAY TREND + PIE + CONSISTENCY)
   ========================================================================== */
function buildWeeklyAnalyticsHtml(endDateStr) {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        dates.push(getDateOffsetStr(endDateStr, -i));
    }
    const schema = getActiveMandateSchema();
    const dayStats = dates.map(ds => {
        const pct = calculateReportPercentage(ds);
        const comp = evaluateMandatoryCompliance(ds);
        const d = new Date(ds + 'T00:00:00');
        const shortDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
        return { ds, shortDay, pct, comp };
    });

    const avgPct = Math.round((dayStats.reduce((s, d) => s + d.pct, 0) / 7) * 10) / 10;
    const passCount = dayStats.filter(d => d.comp.isDayPassed).length;
    const bestDay = dayStats.reduce((best, d) => (d.pct > best.pct ? d : best), dayStats[0]);
    const totalStars = dayStats.reduce((s, d) => s + getStarsForPercentage(d.pct, d.ds), 0);

    // Module-wise 7-day average
    const moduleStats = schema.map((u, idx) => {
        let earnedSum = 0;
        dates.forEach(ds => {
            const rep = portalDB.reports[ds];
            if (rep) earnedSum += getUnitEarnedPercentage(rep, u);
        });
        const avgEarned = Math.round((earnedSum / 7) * 10) / 10;
        const pctOfMax = u.weight > 0 ? Math.round((avgEarned / u.weight) * 100) : 0;
        return {
            code: u.codeLabel,
            title: u.title,
            avgEarned,
            max: u.weight,
            pctOfMax,
            color: DRA_MODULE_COLORS[idx % DRA_MODULE_COLORS.length]
        };
    });

    const pieSegs = moduleStats.map(m => ({ label: `${m.code}. ${m.title}`, value: m.avgEarned, color: m.color }));

    return `
        <div class="surface-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(-7)">← Prev 7 Days</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(7)">Next 7 Days →</button>
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:var(--navy);">
                7-Day Window: ${formatShortDate(dates[0])} — ${formatShortDate(dates[6])}
            </div>
        </div>

        <div class="dra-kpi-grid">
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">7-Day Average</div>
                <div class="dra-kpi-val" style="color:${avgPct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${avgPct}%</div>
                <div class="dra-kpi-sub">Passing benchmark: 40%</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Passed Days</div>
                <div class="dra-kpi-val" style="color:var(--blue);">${passCount} / 7</div>
                <div class="dra-kpi-sub">${Math.round((passCount / 7) * 100)}% weekly compliance</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Best Day Score</div>
                <div class="dra-kpi-val" style="color:var(--emerald);">${bestDay.pct}%</div>
                <div class="dra-kpi-sub">${formatShortDate(bestDay.ds)} (${bestDay.shortDay})</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Gold Stars Earned</div>
                <div class="dra-kpi-val" style="color:#D97706;">${totalStars} ★</div>
                <div class="dra-kpi-sub">90%+ passed days earn stars</div>
            </div>
        </div>

        <div class="dra-charts-grid">
            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>7-Day Daily Score Bar Chart</h4>
                    <span class="mono-pill">Click any bar to inspect day</span>
                </div>
                <div class="dra-vbar-chart">
                    <div class="dra-pass-line" style="bottom:40%;" title="40% Minimum Passing Line"><span>40% Pass</span></div>
                    ${dayStats.map(d => `
                        <button type="button" class="dra-vbar-col" onclick="setDailyAnalyticsDate('${d.ds}')" title="Inspect ${formatDisplayDate(d.ds)} (${d.pct}%)">
                            <span class="dra-vbar-val">${d.pct}%</span>
                            <div class="dra-vbar-track">
                                <div class="dra-vbar-fill" style="height:${d.pct}%; background:${d.comp.isDayPassed ? '#059669' : (d.pct >= 40 ? '#D97706' : '#DC2626')};"></div>
                            </div>
                            <span class="dra-vbar-lbl">${d.shortDay}</span>
                            <span class="dra-vbar-date">${d.ds.slice(8)}</span>
                        </button>
                    `).join('')}
                </div>
            </div>

            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Weekly Module Contribution Pie</h4>
                    <span class="mono-pill">Avg ${avgPct}% / Day</span>
                </div>
                <div class="dra-pie-layout">
                    ${buildSvgDonutChart(pieSegs, `${avgPct}%`, '7d Avg')}
                    <div class="dra-legend-list">
                        ${moduleStats.map(m => `
                            <div class="dra-legend-row">
                                <span class="dra-legend-dot" style="background:${m.color};"></span>
                                <span class="dra-legend-name">${escHtml(m.code)}. ${escHtml(m.title)}</span>
                                <strong class="dra-legend-val">${m.pctOfMax}%</strong>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>

        <div class="surface-card" style="margin-top:14px;">
            <div class="dra-card-head">
                <h4>Module-Wise 7-Day Mastery</h4>
            </div>
            <div class="dra-bars-stack">
                ${moduleStats.map(m => `
                    <div class="dra-bar-item">
                        <div class="dra-bar-meta">
                            <span><strong>${escHtml(m.code)}.</strong> ${escHtml(m.title)}</span>
                            <span>Avg ${m.avgEarned}% / ${m.max}% (${m.pctOfMax}%)</span>
                        </div>
                        <div class="dra-bar-track">
                            <div class="dra-bar-fill" style="width:${m.pctOfMax}%; background:${m.color};"></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/* ==========================================================================
   TAB 3: MONTHLY REPORT ANALYTICS (TREND + PASS/FAIL PIE + PEAK HOURS)
   ========================================================================== */
function buildMonthlyAnalyticsHtml(year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const schema = getActiveMandateSchema();
    const dayRows = [];
    let passedDays = 0;
    let failedTouchedDays = 0;
    let untouchedDays = 0;
    let totalScoreSum = 0;
    let activeDaysCount = 0;
    let bestDay = { day: 1, ds: '', pct: 0 };
    const monthBuckets = [0, 0, 0, 0, 0];

    for (let day = 1; day <= daysInMonth; day++) {
        const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const pct = calculateReportPercentage(ds);
        const comp = evaluateMandatoryCompliance(ds);
        const touched = hasDayBeenTouched(ds) || pct > 0;
        if (touched) {
            activeDaysCount++;
            totalScoreSum += pct;
            if (comp.isDayPassed) passedDays++;
            else failedTouchedDays++;
        } else {
            untouchedDays++;
        }
        if (pct >= bestDay.pct) bestDay = { day, ds, pct };
        dayRows.push({ day, ds, pct, comp, touched });

        getDateChronologicalEvents(ds).forEach(ev => {
            const b = getTimeBucketIndex(typeof ev.hour === 'number' ? ev.hour : new Date(ev.iso).getHours());
            monthBuckets[b]++;
        });
    }

    const avgActivePct = activeDaysCount > 0 ? Math.round((totalScoreSum / activeDaysCount) * 10) / 10 : 0;
    const maxMonthBucket = Math.max(1, ...monthBuckets);

    const outcomeSegs = [
        { label: 'Passed Days', value: passedDays, color: '#059669' },
        { label: 'Failed / Incomplete', value: failedTouchedDays, color: '#DC2626' },
        { label: 'Untouched Days', value: untouchedDays, color: '#E2E8F0' }
    ];

    const moduleMonthly = schema.map((u, idx) => {
        let sum = 0;
        dayRows.forEach(r => {
            if (r.touched && portalDB.reports[r.ds]) {
                sum += getUnitEarnedPercentage(portalDB.reports[r.ds], u);
            }
        });
        const avgEarned = activeDaysCount > 0 ? Math.round((sum / activeDaysCount) * 10) / 10 : 0;
        const pctOfMax = u.weight > 0 ? Math.round((avgEarned / u.weight) * 100) : 0;
        return {
            code: u.codeLabel,
            title: u.title,
            avgEarned,
            max: u.weight,
            pctOfMax,
            color: DRA_MODULE_COLORS[idx % DRA_MODULE_COLORS.length]
        };
    });

    const yearOptions = [year - 1, year, year + 1];

    return `
        <div class="surface-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <select class="form-select" style="width:auto; padding:5px 10px;" onchange="setDailyAnalyticsMonthYear(this.value, ${year})">
                    ${MONTH_NAMES.map((mName, idx) => `<option value="${idx}" ${idx === month ? 'selected' : ''}>${mName}</option>`).join('')}
                </select>
                <select class="form-select" style="width:auto; padding:5px 10px;" onchange="setDailyAnalyticsMonthYear(${month}, this.value)">
                    ${yearOptions.map(y => `<option value="${y}" ${y === year ? 'selected' : ''}>${y}</option>`).join('')}
                </select>
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:var(--navy);">
                ${MONTH_NAMES[month]} ${year} (${daysInMonth} Days)
            </div>
        </div>

        <div class="dra-kpi-grid">
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Monthly Active Avg</div>
                <div class="dra-kpi-val" style="color:${avgActivePct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${avgActivePct}%</div>
                <div class="dra-kpi-sub">Across ${activeDaysCount} logged days</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Days Passed</div>
                <div class="dra-kpi-val" style="color:var(--emerald);">${passedDays} / ${daysInMonth}</div>
                <div class="dra-kpi-sub">${failedTouchedDays} incomplete • ${untouchedDays} untouched</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Best Monthly Score</div>
                <div class="dra-kpi-val" style="color:var(--blue);">${bestDay.pct}%</div>
                <div class="dra-kpi-sub">${bestDay.ds ? formatShortDate(bestDay.ds) : '—'}</div>
            </div>
            <div class="dra-kpi-card">
                <div class="dra-kpi-label">Peak Study Window</div>
                <div class="dra-kpi-val" style="font-size:0.96rem; color:var(--navy);">
                    ${monthBuckets.some(c => c > 0) ? TIME_BUCKET_LABELS[monthBuckets.indexOf(Math.max(...monthBuckets))] : 'No Timestamps Yet'}
                </div>
                <div class="dra-kpi-sub">Based on activity timestamps</div>
            </div>
        </div>

        <!-- FULL-MONTH DAILY BAR TREND -->
        <div class="surface-card" style="margin-bottom:14px;">
            <div class="dra-card-head">
                <h4>${MONTH_NAMES[month]} ${year} — Day-by-Day Performance Graph</h4>
                <span class="mono-pill">Click any day bar to open its report</span>
            </div>
            <div class="dra-month-bars-wrap">
                <div class="dra-pass-line" style="bottom:40%;"><span>40%</span></div>
                ${dayRows.map(r => `
                    <button type="button" class="dra-mbar-col" onclick="setDailyAnalyticsDate('${r.ds}')" title="${formatDisplayDate(r.ds)}: ${r.pct}%">
                        <div class="dra-mbar-track">
                            <div class="dra-mbar-fill" style="height:${r.pct}%; background:${r.comp.isDayPassed ? '#059669' : (r.pct >= 40 ? '#D97706' : (r.pct > 0 ? '#DC2626' : '#E2E8F0'))};"></div>
                        </div>
                        <span class="dra-mbar-lbl">${r.day}</span>
                    </button>
                `).join('')}
            </div>
        </div>

        <div class="dra-charts-grid">
            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Monthly Outcome Pie Chart</h4>
                    <span class="mono-pill">${daysInMonth} Days</span>
                </div>
                <div class="dra-pie-layout">
                    ${buildSvgDonutChart(outcomeSegs, `${passedDays}`, 'Passed')}
                    <div class="dra-legend-list">
                        <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#059669;"></span><span class="dra-legend-name">Passed Days</span><strong class="dra-legend-val">${passedDays}</strong></div>
                        <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#DC2626;"></span><span class="dra-legend-name">Failed / Incomplete</span><strong class="dra-legend-val">${failedTouchedDays}</strong></div>
                        <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#CBD5E1;"></span><span class="dra-legend-name">Untouched Days</span><strong class="dra-legend-val">${untouchedDays}</strong></div>
                    </div>
                </div>
            </div>

            <div class="surface-card">
                <div class="dra-card-head">
                    <h4>Monthly Peak Productivity Hours</h4>
                    <span class="mono-pill">Time-of-Day Distribution</span>
                </div>
                <div class="dra-bars-stack">
                    ${TIME_BUCKET_LABELS.map((lbl, idx) => {
                        const cnt = monthBuckets[idx];
                        const w = Math.round((cnt / maxMonthBucket) * 100);
                        return `
                            <div class="dra-bar-item">
                                <div class="dra-bar-meta">
                                    <span>${lbl}</span>
                                    <strong>${cnt} completions</strong>
                                </div>
                                <div class="dra-bar-track">
                                    <div class="dra-bar-fill" style="width:${cnt > 0 ? Math.max(8, w) : 0}%; background:#7C3AED;"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>

        <div class="surface-card" style="margin-top:14px;">
            <div class="dra-card-head">
                <h4>Monthly Module Mastery Breakdown</h4>
                <span class="mono-pill">Avg on Active Days</span>
            </div>
            <div class="dra-bars-stack">
                ${moduleMonthly.map(m => `
                    <div class="dra-bar-item">
                        <div class="dra-bar-meta">
                            <span><strong>${escHtml(m.code)}.</strong> ${escHtml(m.title)}</span>
                            <span>Avg ${m.avgEarned}% / ${m.max}% (${m.pctOfMax}%)</span>
                        </div>
                        <div class="dra-bar-track">
                            <div class="dra-bar-fill" style="width:${m.pctOfMax}%; background:${m.color};"></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}
