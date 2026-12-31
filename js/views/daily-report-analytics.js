/* ==========================================================================
   js/views/daily-report-analytics.js — Enhanced Interactive Daily Report Analytics
   Particular Date • Weekly • Monthly | Animated Donut/Pie Charts, SVG Line/Area
   Trend Graphs, Clickable Bar Charts, Chronological Study Flowchart &
   Structured Table-Box Matrices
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

/* HELPER: TOTAL SCREEN TIME MINUTES FOR A REPORT */
function getReportTotalScreenMins(rep) {
    if (!rep || !rep.bioAudit) return 0;
    const b = rep.bioAudit;
    const toMin = (h, m) => (parseInt(h, 10) || 0) * 60 + (parseInt(m, 10) || 0);
    return toMin(b.mobileHr, b.mobileMin)
        + toMin(b.tabletHr, b.tabletMin)
        + toMin(b.laptopHr, b.laptopMin)
        + toMin(b.earbudsHr, b.earbudsMin);
}

function formatMinsShort(mins) {
    if (!mins || mins <= 0) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/* ENHANCED ANIMATED SVG DONUT / PIE CHART BUILDER */
function buildSvgDonutChart(segments, centerTop, centerBottom, size = 200) {
    const r = 72;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;
    const total = segments.reduce((acc, s) => acc + Math.max(0, s.value), 0);

    let offset = 0;
    const circles = segments.filter(s => s.value > 0).map(s => {
        const pct = total > 0 ? (s.value / total) : 0;
        const dash = pct * circ;
        const seg = `<circle class="dra-donut-seg" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="24"
            stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}"
            transform="rotate(-90 ${cx} ${cy})">
            <title>${escHtml(s.label)}: ${s.value}</title>
        </circle>`;
        offset += dash;
        return seg;
    }).join('');

    return `
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="dra-donut-svg" role="img" aria-label="Distribution chart">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="24"></circle>
            ${circles}
            <circle cx="${cx}" cy="${cy}" r="${r - 17}" fill="#FFFFFF" stroke="#F1F5F9" stroke-width="1.5"></circle>
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="800" fill="#0B2545">${escHtml(centerTop)}</text>
            <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748B">${escHtml(centerBottom)}</text>
        </svg>
    `;
}

/* INTERACTIVE SVG LINE / AREA TREND GRAPH BUILDER */
function buildSvgLineAreaChart(points, opts = {}) {
    // points: [{ label, value (0-100), tooltip, onClickDate }]
    const width = opts.width || 560;
    const height = opts.height || 185;
    const padL = 34, padR = 16, padT = 18, padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const gradId = opts.gradId || ('draGrad_' + Math.random().toString(36).slice(2, 7));
    const strokeColor = opts.strokeColor || '#2563EB';
    const passVal = typeof MINIMUM_PASSING_SCORE === 'number' ? MINIMUM_PASSING_SCORE : 40;

    if (!points || points.length === 0) {
        return `<div class="dra-empty-state">No data points available for trend graph yet.</div>`;
    }

    const n = points.length;
    const coords = points.map((p, idx) => {
        const x = n === 1 ? (padL + plotW / 2) : (padL + (idx / (n - 1)) * plotW);
        const clamped = Math.max(0, Math.min(100, Number(p.value) || 0));
        const y = padT + plotH - (clamped / 100) * plotH;
        return { x, y, ...p, value: clamped };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const passY = padT + plotH - (passVal / 100) * plotH;

    // Show sparse X labels if many points
    const step = n > 14 ? 3 : (n > 8 ? 2 : 1);

    return `
        <div class="dra-line-chart-wrap">
            <svg viewBox="0 0 ${width} ${height}" class="dra-line-svg" role="img" aria-label="Score progression trend graph">
                <defs>
                    <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.28"></stop>
                        <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.02"></stop>
                    </linearGradient>
                </defs>

                <!-- Horizontal Grid Lines (0%, 40%, 100%) -->
                <line x1="${padL}" y1="${padT}" x2="${width - padR}" y2="${padT}" stroke="#E2E8F0" stroke-width="1"></line>
                <line x1="${padL}" y1="${padT + plotH}" x2="${width - padR}" y2="${padT + plotH}" stroke="#CBD5E1" stroke-width="1"></line>
                <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="9" font-weight="700" fill="#94A3B8">100%</text>
                <text x="${padL - 6}" y="${padT + plotH + 3}" text-anchor="end" font-size="9" font-weight="700" fill="#94A3B8">0%</text>

                <!-- 40% Minimum Passing Threshold Line -->
                <line x1="${padL}" y1="${passY.toFixed(1)}" x2="${width - padR}" y2="${passY.toFixed(1)}" stroke="#DC2626" stroke-width="1.2" stroke-dasharray="4 4"></line>
                <text x="${padL - 6}" y="${(passY + 3).toFixed(1)}" text-anchor="end" font-size="9" font-weight="800" fill="#DC2626">${passVal}%</text>

                <!-- Area Fill & Curve -->
                ${n > 1 ? `<path d="${areaPath}" fill="url(#${gradId})" class="dra-area-path"></path>` : ''}
                ${n > 1 ? `<path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="dra-line-path"></path>` : ''}

                <!-- Interactive Data Nodes -->
                ${coords.map((c, idx) => `
                    <g class="dra-point-group" ${c.onClickDate ? `style="cursor:pointer;" onclick="setDailyAnalyticsDate('${c.onClickDate}')"` : ''}>
                        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${n > 20 ? 3.5 : 5}"
                            fill="${c.value >= passVal ? '#059669' : (c.value > 0 ? '#D97706' : '#94A3B8')}"
                            stroke="#FFFFFF" stroke-width="1.8">
                            <title>${escHtml(c.tooltip || `${c.label}: ${c.value}%`)}</title>
                        </circle>
                        ${(idx % step === 0 || idx === n - 1) ? `
                            <text x="${c.x.toFixed(1)}" y="${height - 7}" text-anchor="middle" font-size="9" font-weight="700" fill="#64748B">${escHtml(c.label)}</text>
                        ` : ''}
                    </g>
                `).join('')}
            </svg>
        </div>
    `;
}

/* COLLECT CHRONOLOGICAL TIMESTAMPS FOR A SINGLE DATE */
function getDateChronologicalEvents(dateStr) {
    const raw = portalDB.reports[dateStr];
    if (!raw) return [];
    const rep = ensureReportStructure(raw);
    const events = [];

    Object.values(rep.itemTimestamps || {}).forEach(ev => {
        if (ev && ev.iso) events.push(ev);
    });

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

    // 3. Inject completed Study Timer sessions for this date into Execution Flowchart (#1)
    ((portalDB && portalDB.studySessions) || []).forEach(sess => {
        if (sess && sess.date === dateStr && (sess.completedAt || sess.timestamp)) {
            const iso = sess.completedAt || sess.timestamp;
            const d = new Date(iso);
            const mins = Math.max(1, Math.round((parseInt(sess.durationSec, 10) || 0) / 60));
            events.push({
                itemKey: 'timer_' + (sess.id || iso),
                unitId: sess.unitId || '',
                unitTitle: `⏱ Study Timer (${sess.unitTitle || 'Deep Work'})`,
                itemName: `Deep-Work Session: ${sess.goal || sess.unitTitle || 'Focused Study'} (${mins}m)`,
                weight: 0,
                time: isNaN(d.getTime()) ? 'Timer' : d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
                iso: isNaN(d.getTime()) ? new Date(dateStr + 'T12:00:00').toISOString() : d.toISOString(),
                hour: isNaN(d.getTime()) ? 12 : d.getHours()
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
    if (hour >= 4 && hour < 8) return 0;
    if (hour >= 8 && hour < 12) return 1;
    if (hour >= 12 && hour < 16) return 2;
    if (hour >= 16 && hour < 20) return 3;
    return 4;
}

const TIME_BUCKET_LABELS = [
    'Early Morning (4–8 AM)',
    'Morning (8–12 PM)',
    'Afternoon (12–4 PM)',
    'Evening (4–8 PM)',
    'Night (8 PM–4 AM)'
];

/* HELPER: LOGGED TOPIC / NOTE FOR A MODULE (Blank if not written) */
function getUnitLoggedTopicText(rep, unitId) {
    if (!rep) return '';
    if (unitId === 'unit_11_answer') {
        const awT = rep.answerWriting && rep.answerWriting.topic ? rep.answerWriting.topic.trim() : '';
        const nT = rep.unitNotes && rep.unitNotes[unitId] ? rep.unitNotes[unitId].trim() : '';
        return awT || nT || '';
    }
    const direct = (rep.unitNotes && rep.unitNotes[unitId]) ? rep.unitNotes[unitId].trim() : '';
    if (direct) return direct;
    if (unitId === 'unit_math_science' && rep.unitNotes) {
        const parts = [rep.unitNotes['unit_math_aptitude'], rep.unitNotes['unit_2_science']]
            .map(v => (v || '').trim()).filter(Boolean);
        return parts.join(' • ');
    }
    return '';
}

function getDayTopicsCompactSummary(rep) {
    if (!rep) return '';
    const schema = getActiveMandateSchema();
    const parts = [];
    schema.forEach(u => {
        const t = getUnitLoggedTopicText(rep, u.id);
        if (t) parts.push(`${u.codeLabel}: ${t}`);
    });
    return parts.join(' | ');
}

/* BUILD COMPLETE SUB-ACTIVITY MATRIX ROWS FOR A SINGLE DATE */
function buildDetailedActivityRowsForDate(dateStr, rep) {
    const schema = getActiveMandateSchema(dateStr);
    const rows = [];
    const tsMap = rep.itemTimestamps || {};
    const getTs = (key) => (tsMap[key] && tsMap[key].time) ? tsMap[key].time : '—';

    schema.forEach((u, uIdx) => {
        const color = DRA_MODULE_COLORS[uIdx % DRA_MODULE_COLORS.length];
        const unitNote = getUnitLoggedTopicText(rep, u.id);

        if (u.type === 'exercise_complex') {
            (u.subItems || []).forEach(sub => {
                const earned = getExerciseSubItemEarnedWeight(rep, sub, dateStr);
                let detail = unitNote || '—';
                if (sub.id === 'ex_running') {
                    const km = rep.runningData && (rep.runningData.runKm || rep.runningData.totalRunDistanceKm);
                    const compMin = parseFloat(rep.heavyWorkoutMinutes) || 0;
                    const compInfo = typeof getHeavyWorkoutEarnedInfo === 'function' ? getHeavyWorkoutEarnedInfo(rep.heavyWorkoutMinutes, dateStr) : { weight: 0, fireStar: 0 };
                    const runDirect = typeof getRunningDirectEarnedWeight === 'function' ? getRunningDirectEarnedWeight(rep) : 0;
                    if (km && parseFloat(km) > 0) {
                        detail = `${km} KM Run${parseFloat(rep.runningData.walkKm) > 0 ? ` • ${rep.runningData.walkKm} KM Walk` : ''}${runDirect < 5.0 && compInfo.weight > runDirect ? ` • Comp: ${compMin}m (${compInfo.weight}%${compInfo.fireStar ? ' 🔥' : ''})` : ''}`;
                    } else if (compMin > 0) {
                        detail = `Compensation: Heavy Workout / Gym (${compMin} Min${compInfo.fireStar ? ' • Fire Star 🔥' : ''})`;
                    } else {
                        detail = 'Not logged';
                    }
                } else if (sub.id === 'ex_boxing') {
                    detail = rep.boxingMinutes ? `${rep.boxingMinutes} Min${getBoxingEarnedInfo(rep.boxingMinutes).silverStar ? ' (Silver Star 🥈)' : ''}` : 'Not logged';
                } else if (sub.id === 'ex_meditation') {
                    detail = rep.meditationMinutes ? `${rep.meditationMinutes} Min` : 'Not logged';
                } else if (sub.id === 'ex_self_control') {
                    const sc = rep.bioAudit && rep.bioAudit.selfControl;
                    detail = sc === 'YES' ? 'Maintained (Locked ✓)' : (sc === 'NO' ? 'Not Maintained (Locked)' : 'Pending One-Time Choice');
                }
                rows.push({
                    code: u.codeLabel,
                    moduleTitle: u.title,
                    color,
                    itemName: sub.name,
                    done: earned >= sub.weight - 0.01,
                    partial: earned > 0 && earned < sub.weight - 0.01,
                    time: getTs(sub.id),
                    earned,
                    max: sub.weight,
                    detail
                });
            });
        } else if (u.type === 'csat_rotating') {
            const tracks = u.tracks || [];
            const dow = new Date(dateStr + 'T00:00:00').getDay();
            let chosen = tracks.find(t => getCsatTrackEarnedPercentage(rep, t) > 0)
                || tracks.find(t => Array.isArray(t.scheduleDays) && t.scheduleDays.includes(dow))
                || tracks[0];
            if (chosen) {
                (chosen.scrItems || []).forEach(item => {
                    const done = rep.checks[item.id] === true;
                    rows.push({
                        code: u.codeLabel,
                        moduleTitle: u.title,
                        color,
                        itemName: `${chosen.name} — ${item.name}`,
                        done,
                        partial: false,
                        time: getTs(item.id),
                        earned: done ? item.weight : 0,
                        max: item.weight,
                        detail: unitNote || '—'
                    });
                });
                if (chosen.altPractice) {
                    const hw = chosen.altPractice;
                    const done = rep.checks[hw.id] === true;
                    rows.push({
                        code: u.codeLabel,
                        moduleTitle: u.title,
                        color,
                        itemName: `${chosen.name} — ${hw.name}`,
                        done,
                        partial: false,
                        time: getTs(hw.id),
                        earned: done ? hw.weight : 0,
                        max: hw.weight,
                        detail: unitNote || '—'
                    });
                }
            }
        } else if (u.type === 'grouped_sections') {
            (u.sections || []).forEach(sec => {
                (sec.subItems || []).forEach(item => {
                    const done = rep.checks[item.id] === true;
                    rows.push({
                        code: u.codeLabel,
                        moduleTitle: u.title,
                        color,
                        itemName: `${sec.title} — ${item.name}`,
                        done,
                        partial: false,
                        time: getTs(item.id),
                        earned: done ? item.weight : 0,
                        max: item.weight,
                        detail: unitNote || '—'
                    });
                });
            });
        } else if (u.type === 'math_science_combo') {
            const maCfg = u.mathAptitude || { weight: 8, items: [] };
            const mathDone = !!rep.checks['ma_math'];
            const reasHwDone = rep.checks['ma_reasoning_hw'] === true || (mathDone && rep.checks['ma_reasoning_hw'] === undefined);
            const reasDone = !!rep.checks['ma_reasoning'];
            const mathHwDone = rep.checks['ma_math_hw'] === true || (reasDone && rep.checks['ma_math_hw'] === undefined);
            const maEarned = (typeof getMathAptitudeEarnedPercentage === 'function')
                ? getMathAptitudeEarnedPercentage(rep, maCfg)
                : ((mathDone || reasDone || !!rep.checks['unit_math_aptitude']) ? maCfg.weight : 0);
            const maTime = mathDone ? getTs('ma_math') : (reasDone ? getTs('ma_reasoning') : (reasHwDone ? getTs('ma_reasoning_hw') : (mathHwDone ? getTs('ma_math_hw') : '—')));

            let maDetail = unitNote;
            if (!maDetail) {
                const bits = [];
                if (mathDone) bits.push('Mathematics (7%)');
                if (reasHwDone) bits.push('Reasoning HW (1%)');
                if (reasDone) bits.push('Reasoning (7%)');
                if (mathHwDone) bits.push('Mathematics HW (1%)');
                maDetail = bits.length > 0 ? bits.join(' + ') : 'Pending';
            }
            rows.push({
                code: u.codeLabel,
                moduleTitle: u.title,
                color,
                itemName: 'Mathematical Aptitude (7% Main + 1% Alt. Homework)',
                done: maEarned >= maCfg.weight - 0.01,
                partial: maEarned > 0 && maEarned < maCfg.weight - 0.01,
                time: maTime,
                earned: maEarned,
                max: maCfg.weight,
                detail: maDetail
            });
            const sciCfg = u.scienceItem || { id: 'sci_general', name: 'General Science (Lecture / Revision)', weight: 7 };
            const sciDone = rep.checks[sciCfg.id] === true || (rep.checks[sciCfg.id] === undefined && !!rep.checks['unit_2_science']);
            rows.push({
                code: u.codeLabel,
                moduleTitle: u.title,
                color,
                itemName: sciCfg.name,
                done: sciDone,
                partial: false,
                time: getTs(sciCfg.id),
                earned: sciDone ? sciCfg.weight : 0,
                max: sciCfg.weight,
                detail: unitNote || '—'
            });
        } else if (u.type === 'answer_writing') {
            const aw = rep.answerWriting || {};
            const qs = aw.questions || [];
            const awObt = qs.reduce((s, q) => s + (parseFloat(q.obtainedMarks) || 0), 0);
            const awMax = qs.reduce((s, q) => s + (parseFloat(q.maxMarks) || 0), 0);
            (u.subItems || []).forEach(sub => {
                const done = sub.id === 'aw_writing'
                    ? Boolean(rep.checks['aw_writing'] === true || aw.completed === true)
                    : Boolean(rep.checks[sub.id] === true);
                let awDetail = '';
                if (sub.id === 'aw_writing') {
                    const qParts = qs.map(q => {
                        const pLbl = (typeof getQuestionPaperDisplay === 'function') ? getQuestionPaperDisplay(q) : (q.paper || '');
                        const qTxt = (q.questionText || '').trim();
                        return `Q${q.qNo}${pLbl ? ` [${pLbl}]` : ''}${qTxt ? `: ${qTxt}` : ''}`;
                    });
                    const pieces = [];
                    if (qs.length > 0) pieces.push(`${qs.length} Qs`);
                    if (awMax > 0) pieces.push(`Marks: ${awObt}/${awMax}`);
                    if (qParts.length > 0) pieces.push(qParts.join(' | '));
                    if (aw.topic) pieces.push(aw.topic);
                    awDetail = pieces.join(' • ') || '—';
                } else {
                    awDetail = unitNote || '—';
                }
                const detail = awDetail;
                rows.push({
                    code: u.codeLabel,
                    moduleTitle: u.title,
                    color,
                    itemName: sub.name,
                    done,
                    partial: false,
                    time: getTs(sub.id),
                    earned: done ? sub.weight : 0,
                    max: sub.weight,
                    detail
                });
            });
        } else if (Array.isArray(u.subItems) && u.subItems.length > 0) {
            u.subItems.forEach(sub => {
                const done = !!rep.checks[sub.id];
                rows.push({
                    code: u.codeLabel,
                    moduleTitle: u.title,
                    color,
                    itemName: sub.name,
                    done,
                    partial: false,
                    time: getTs(sub.id),
                    earned: done ? sub.weight : 0,
                    max: sub.weight,
                    detail: unitNote
                });
            });
        }
    });
    return rows;
}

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

            <div class="surface-card dra-hero-card" style="margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                    <div>
                        <div class="fp-title">Study Tracker &amp; Execution Telemetry</div>
                        <h2 style="margin:2px 0 4px; font-size:1.38rem; color:var(--navy);">Daily Report Analytics</h2>
                        <div style="font-size:0.78rem; color:var(--text-secondary);">
                            Animated pie charts, score trend graphs, chronological study flowchart &amp; structured table-box reports.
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
   TAB 1: PARTICULAR DATE ANALYTICS
   ========================================================================== */
function buildParticularDateAnalyticsHtml(dateStr) {
    const rep = portalDB.reports[dateStr] ? ensureReportStructure(portalDB.reports[dateStr]) : createBlankReport('');
    const schema = getActiveMandateSchema(dateStr);
    const totalPct = calculateReportPercentage(dateStr);
    const remPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100);
    const comp = evaluateMandatoryCompliance(dateStr);
    const events = getDateChronologicalEvents(dateStr);
    const detailRows = buildDetailedActivityRowsForDate(dateStr, rep);
    const doneSubCount = detailRows.filter(r => r.done).length;
    const screenTotalMin = getReportTotalScreenMins(rep);
    const mobPen = (typeof getMobileScreenPenaltyDetails === 'function')
        ? getMobileScreenPenaltyDetails(dateStr)
        : { active: false, totalMin: 0, genuineMin: 0, wasteMin: 0, penalty: 0 };
    const nc = rep.nightClosure || { todayWin: '', tomorrowFix: '' };

    const moduleBreakdown = schema.map((u, idx) => {
        const earned = getUnitEarnedPercentage(rep, u, dateStr);
        const fillPct = u.weight > 0 ? Math.round((earned / u.weight) * 100) : 0;
        return {
            id: u.id,
            code: u.codeLabel,
            group: u.group,
            title: u.title,
            earned,
            max: u.weight,
            fillPct,
            color: DRA_MODULE_COLORS[idx % DRA_MODULE_COLORS.length]
        };
    });

    const suppEarned = moduleBreakdown.filter(m => m.group === 'supplementary').reduce((s, m) => s + m.earned, 0);
    const studyEarned = Math.round((totalPct - suppEarned) * 100) / 100;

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

    // Cumulative Score Progression Line Graph Points
    let cumScore = 0;
    const progressionPts = events.length > 0
        ? [
            { label: 'Start', value: 0, tooltip: 'Start of Day: 0%' },
            ...events.map(ev => {
                cumScore = Math.min(100, Math.round((cumScore + (ev.weight || 0)) * 100) / 100);
                const shortT = (ev.time || '').replace(/:\d{2}\s/, ' ');
                return {
                    label: shortT || 'Log',
                    value: cumScore,
                    tooltip: `${ev.time} — ${ev.itemName} (+${ev.weight || 0}%) → Total ${cumScore}%`
                };
            })
        ]
        : [];

    // Hourly buckets
    const bucketCounts = [0, 0, 0, 0, 0];
    events.forEach(ev => {
        const b = getTimeBucketIndex(typeof ev.hour === 'number' ? ev.hour : new Date(ev.iso).getHours());
        bucketCounts[b]++;
    });
    const maxBucket = Math.max(1, ...bucketCounts);

    return `
        <!-- DATE NAVIGATOR -->
        <div class="surface-card dra-anim-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(-1)">← Prev Day</button>
                <input type="date" class="form-input" style="width:auto; padding:5px 10px;" value="${dateStr}"
                    onchange="setDailyAnalyticsDate(this.value)">
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(1)">Next Day →</button>
                ${dateStr !== TODAY_STR ? `<button type="button" class="btn btn-gold btn-sm" onclick="setDailyAnalyticsDate('${TODAY_STR}')">Today</button>` : ''}
            </div>
            <div style="font-size:0.86rem; font-weight:800; color:var(--navy);">
                ${formatDisplayDate(dateStr)}${dateStr === TODAY_STR ? ' (Today)' : ''}
            </div>
        </div>

        <!-- KPI CARDS -->
        <div class="dra-kpi-grid">
            <div class="dra-kpi-card dra-anim-card" style="--d:1;">
                <div class="dra-kpi-label">Total Daily Score</div>
                <div class="dra-kpi-val" style="color:${totalPct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${totalPct}%</div>
                <div class="dra-kpi-sub">Supp ${suppEarned}%/15% • Study ${studyEarned}%/85%${mobPen.penalty > 0 ? ` • <strong style="color:var(--crimson);">-${mobPen.penalty}% Mob Penalty</strong>` : ''}</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:2;">
                <div class="dra-kpi-label">Mandatory Status</div>
                <div class="dra-kpi-val" style="color:${comp.isDayPassed ? 'var(--emerald)' : 'var(--crimson)'};">
                    ${comp.isDayPassed ? 'PASSED ✓' : 'PENDING'}
                </div>
                <div class="dra-kpi-sub">${comp.completedReqCount}/${comp.totalReqCount} requirements met</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:3;">
                <div class="dra-kpi-label">Activities Completed</div>
                <div class="dra-kpi-val" style="color:var(--blue);">${doneSubCount} / ${detailRows.length}</div>
                <div class="dra-kpi-sub">${completedModulesCount}/${schema.length} full modules • ${events.length} timestamps</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:4;">
                <div class="dra-kpi-label">Execution Span &amp; Screen</div>
                <div class="dra-kpi-val" style="font-size:0.98rem; color:var(--navy);">${escHtml(activeWindowTxt)}</div>
                <div class="dra-kpi-sub">Total Screen Time: <strong>${formatMinsShort(screenTotalMin)}</strong></div>
            </div>
        </div>

        <!-- PIE CHART + MODULE MASTERY BAR CHART -->
        <div class="dra-charts-grid">
            <div class="surface-card dra-anim-card" style="--d:2;">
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

            <div class="surface-card dra-anim-card" style="--d:3;">
                <div class="dra-card-head">
                    <h4>Module-Wise Completion Graph</h4>
                    <span class="mono-pill">1 Supplementary + 5 Study</span>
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

        <!-- CUMULATIVE SCORE PROGRESSION LINE GRAPH -->
        <div class="surface-card dra-anim-card" style="margin-top:14px; --d:3;">
            <div class="dra-card-head">
                <h4>Daily Score Progression Curve (Momentum Graph)</h4>
                <span class="mono-pill pill-emerald">${events.length} Timestamped Points</span>
            </div>
            ${progressionPts.length > 0
                ? buildSvgLineAreaChart(progressionPts, { strokeColor: '#059669', gradId: 'draDayGrad' })
                : `<div class="dra-empty-state">Tick activities on Today's Daily Report to plot your real-time score progression curve.</div>`}
        </div>

        <!-- STRUCTURED TABLE-BOX: COMPLETE MODULE & SUB-ACTIVITY BREAKDOWN -->
        <div class="surface-card dra-anim-card" style="margin-top:14px; --d:4;">
            <div class="dra-card-head">
                <h4>Complete Daily Activity Matrix (Table-Box Report)</h4>
                <span class="mono-pill">${doneSubCount} Completed • ${detailRows.length - doneSubCount} Pending</span>
            </div>
            <div class="dra-table-box-wrap">
                <table class="dra-table-box">
                    <thead>
                        <tr>
                            <th>Module</th>
                            <th>Activity / Sub-Category</th>
                            <th>Status</th>
                            <th>Completed At</th>
                            <th>Weightage</th>
                            <th>Logged Detail / Telemetry</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${detailRows.map(r => `
                            <tr class="${r.done ? 'dra-row-done' : (r.partial ? 'dra-row-partial' : '')}">
                                <td>
                                    <span class="dra-mod-chip" style="border-left:3px solid ${r.color};">${escHtml(r.code)}</span>
                                </td>
                                <td style="font-weight:700; color:var(--navy);">${escHtml(r.itemName)}</td>
                                <td>
                                    ${r.done
                                        ? `<span class="mono-pill pill-emerald" style="font-size:0.65rem;">Completed ✓</span>`
                                        : (r.partial
                                            ? `<span class="mono-pill pill-gold" style="font-size:0.65rem;">Partial</span>`
                                            : `<span class="mono-pill" style="font-size:0.65rem; color:#64748B;">Pending</span>`)}
                                </td>
                                <td class="dra-mono-cell">${escHtml(r.time)}</td>
                                <td class="dra-mono-cell" style="font-weight:800; color:${r.done ? 'var(--emerald)' : 'var(--navy)'};">${r.earned}% / ${r.max}%</td>
                                <td style="color:var(--text-secondary); font-size:0.75rem;">${escHtml(r.detail)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <!-- CHRONOLOGICAL STUDY TRACKER FLOWCHART + TIME-OF-DAY & BIO SNAPSHOT -->
        <div class="dra-charts-grid" style="margin-top:14px;">
            <div class="surface-card dra-anim-card" style="--d:4;">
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
                            const gapHtml = idx > 0
                                ? `<div class="dra-flow-connector"><span>↓ ${formatDurationGap(events[idx - 1].iso, ev.iso)}</span></div>`
                                : `<div class="dra-flow-connector"><span>↓</span></div>`;
                            const evTopic = ev.unitId ? getUnitLoggedTopicText(rep, ev.unitId) : '';
                            return `
                                ${gapHtml}
                                <div class="dra-flow-node">
                                    <div class="dra-flow-time">${escHtml(ev.time || '—')}</div>
                                    <div class="dra-flow-content">
                                        <div class="dra-flow-title">${escHtml(ev.itemName || ev.itemKey)}</div>
                                        <div class="dra-flow-unit">${escHtml(ev.unitTitle || '')}</div>
                                        ${evTopic ? `<div style="font-size:0.72rem; color:var(--blue); font-weight:600; margin-top:2px;">📝 ${escHtml(evTopic)}</div>` : ''}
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

            <div class="surface-card dra-anim-card" style="--d:5;">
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
                    <h4>Health, Self Control &amp; Screen Snapshot</h4>
                </div>
                <div class="dra-bio-mini-grid">
                    <div class="dra-bio-pill"><span>Self Control</span><strong>${escHtml(rep.bioAudit.selfControl || 'Pending')}</strong></div>
                    <div class="dra-bio-pill"><span>Sleep</span><strong>${escHtml(rep.bioAudit.sleepHours || '—')}</strong></div>
                    <div class="dra-bio-pill"><span>Mood</span><strong>${escHtml(rep.bioAudit.mood || '—')}</strong></div>
                    <div class="dra-bio-pill"><span>Overthinking</span><strong>${escHtml(rep.bioAudit.overthinking || '—')}</strong></div>
                    <div class="dra-bio-pill"><span>Screen Total</span><strong>${formatMinsShort(screenTotalMin)}</strong></div>
                    <div class="dra-bio-pill"><span>Running</span><strong>${rep.runningData.runKm ? `${rep.runningData.runKm} KM` : '—'}</strong></div>
                    <div class="dra-bio-pill"><span>Mobile Waste</span><strong>${mobPen.totalMin > 0 ? `${mobPen.wasteMin}m (Gen: ${mobPen.genuineMin}m)` : '—'}</strong></div>
                    <div class="dra-bio-pill"><span>Mobile Penalty</span><strong style="color:${mobPen.penalty > 0 ? 'var(--crimson)' : 'var(--emerald)'};">${mobPen.penalty > 0 ? `-${mobPen.penalty}%` : '0%'}</strong></div>
                </div>
            </div>
        </div>

        <!-- LOGGED MODULE TOPICS, WINNING HABIT & HARMFUL MISTAKE (TABLE-BOX) -->
        <div class="surface-card dra-anim-card" style="margin-top:14px; --d:5;">
            <div class="dra-card-head">
                <h4>Logged Module Topics, Winning Habit &amp; Harmful Mistake</h4>
                <span class="mono-pill">${formatDisplayDate(dateStr)}</span>
            </div>
            <div class="dra-table-box-wrap">
                <table class="dra-table-box">
                    <thead>
                        <tr>
                            <th style="width:80px;">Code</th>
                            <th style="width:240px;">Module / Reflection</th>
                            <th>Logged Detail</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rep.instruction && rep.instruction.trim() ? `
                            <tr>
                                <td><span class="dra-mod-chip" style="border-left:3px solid var(--navy);">DAY</span></td>
                                <td style="font-weight:700; color:var(--navy);">Daily Focus Summary</td>
                                <td style="color:var(--navy); font-weight:600;">${escHtml(rep.instruction.trim())}</td>
                            </tr>
                        ` : ''}
                        ${schema.map((u, idx) => {
                            const topicTxt = getUnitLoggedTopicText(rep, u.id);
                            return `
                                <tr>
                                    <td><span class="dra-mod-chip" style="border-left:3px solid ${DRA_MODULE_COLORS[idx % DRA_MODULE_COLORS.length]};">${escHtml(u.codeLabel)}</span></td>
                                    <td style="font-weight:700; color:var(--navy);">${escHtml(u.title)}</td>
                                    <td style="color:var(--navy); font-weight:${topicTxt ? '600' : '400'};">${topicTxt ? escHtml(topicTxt) : ''}</td>
                                </tr>
                            `;
                        }).join('')}
                        <tr class="${(nc.todayWin || '').trim() ? 'dra-row-done' : ''}">
                            <td><span class="dra-mod-chip" style="border-left:3px solid var(--emerald);">WIN</span></td>
                            <td style="font-weight:700; color:var(--emerald);">Winning Habit (Adopt Permanently)</td>
                            <td style="color:var(--navy); font-weight:600;">${(nc.todayWin || '').trim() ? escHtml(nc.todayWin.trim()) : ''}</td>
                        </tr>
                        <tr>
                            <td><span class="dra-mod-chip" style="border-left:3px solid var(--crimson);">QUIT</span></td>
                            <td style="font-weight:700; color:var(--crimson);">Harmful Mistake (Quit Completely)</td>
                            <td style="color:var(--navy); font-weight:600;">${(nc.tomorrowFix || '').trim() ? escHtml(nc.tomorrowFix.trim()) : ''}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/* ==========================================================================
   TAB 2: WEEKLY REPORT ANALYTICS (LINE + BAR + PIE + 7-DAY MATRIX TABLE-BOX)
   ========================================================================== */
function buildWeeklyAnalyticsHtml(endDateStr) {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        dates.push(getDateOffsetStr(endDateStr, -i));
    }
    const schema = getActiveMandateSchema();
    const dayStats = dates.map(ds => {
        const rep = portalDB.reports[ds] ? ensureReportStructure(portalDB.reports[ds]) : createBlankReport('');
        const pct = calculateReportPercentage(ds);
        const comp = evaluateMandatoryCompliance(ds);
        const d = new Date(ds + 'T00:00:00');
        const shortDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
        const unitScores = {};
        schema.forEach(u => { unitScores[u.id] = getUnitEarnedPercentage(rep, u, ds); });
        return {
            ds,
            shortDay,
            pct,
            comp,
            unitScores,
            sc: rep.bioAudit.selfControl || '—',
            screenMin: getReportTotalScreenMins(rep),
            topicsSummary: getDayTopicsCompactSummary(rep)
        };
    });

    const avgPct = Math.round((dayStats.reduce((s, d) => s + d.pct, 0) / 7) * 10) / 10;
    const passCount = dayStats.filter(d => d.comp.isDayPassed).length;
    const bestDay = dayStats.reduce((best, d) => (d.pct > best.pct ? d : best), dayStats[0]);
    const totalStars = dayStats.reduce((s, d) => s + getStarsForPercentage(d.pct, d.ds), 0);

    const moduleStats = schema.map((u, idx) => {
        let earnedSum = 0;
        dates.forEach(ds => {
            const rep = portalDB.reports[ds];
            if (rep) earnedSum += getUnitEarnedPercentage(rep, u, ds);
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
    const linePts = dayStats.map(d => ({
        label: `${d.shortDay} ${d.ds.slice(8)}`,
        value: d.pct,
        tooltip: `${formatDisplayDate(d.ds)}: ${d.pct}% (${d.comp.isDayPassed ? 'Passed' : 'Incomplete'})`,
        onClickDate: d.ds
    }));

    return `
        <div class="surface-card dra-anim-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(-7)">← Prev 7 Days</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="shiftDailyAnalyticsDate(7)">Next 7 Days →</button>
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:var(--navy);">
                7-Day Window: ${formatShortDate(dates[0])} — ${formatShortDate(dates[6])}
            </div>
        </div>

        <div class="dra-kpi-grid">
            <div class="dra-kpi-card dra-anim-card" style="--d:1;">
                <div class="dra-kpi-label">7-Day Average</div>
                <div class="dra-kpi-val" style="color:${avgPct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${avgPct}%</div>
                <div class="dra-kpi-sub">Passing benchmark: 40%</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:2;">
                <div class="dra-kpi-label">Passed Days</div>
                <div class="dra-kpi-val" style="color:var(--blue);">${passCount} / 7</div>
                <div class="dra-kpi-sub">${Math.round((passCount / 7) * 100)}% weekly compliance</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:3;">
                <div class="dra-kpi-label">Best Day Score</div>
                <div class="dra-kpi-val" style="color:var(--emerald);">${bestDay.pct}%</div>
                <div class="dra-kpi-sub">${formatShortDate(bestDay.ds)} (${bestDay.shortDay})</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:4;">
                <div class="dra-kpi-label">Gold Stars Earned</div>
                <div class="dra-kpi-val" style="color:#D97706;">${totalStars} ★</div>
                <div class="dra-kpi-sub">90%+ passed days earn stars</div>
            </div>
        </div>

        <!-- 7-DAY LINE/AREA TREND GRAPH -->
        <div class="surface-card dra-anim-card" style="margin-bottom:14px; --d:2;">
            <div class="dra-card-head">
                <h4>7-Day Score Trend Line Graph</h4>
                <span class="mono-pill">Click any point to inspect day</span>
            </div>
            ${buildSvgLineAreaChart(linePts, { strokeColor: '#2563EB', gradId: 'draWeekGrad' })}
        </div>

        <div class="dra-charts-grid">
            <div class="surface-card dra-anim-card" style="--d:3;">
                <div class="dra-card-head">
                    <h4>7-Day Daily Score Bar Chart</h4>
                    <span class="mono-pill">Click bar to inspect</span>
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

            <div class="surface-card dra-anim-card" style="--d:4;">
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

        <!-- 7-DAY STRUCTURED COMPARISON MATRIX TABLE-BOX -->
        <div class="surface-card dra-anim-card" style="margin-top:14px; --d:4;">
            <div class="dra-card-head">
                <h4>7-Day Module-by-Module Matrix (Table-Box)</h4>
                <span class="mono-pill">Click any row to open Particular Date</span>
            </div>
            <div class="dra-table-box-wrap">
                <table class="dra-table-box">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Score</th>
                            <th>Status</th>
                            ${schema.map(u => `<th>${escHtml(u.codeLabel)} (${u.weight}%)</th>`).join('')}
                            <th>Self Ctrl</th>
                            <th>Screen</th>
                            <th>Topics Logged</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dayStats.map(d => `
                            <tr style="cursor:pointer;" class="${d.comp.isDayPassed ? 'dra-row-done' : ''}" onclick="setDailyAnalyticsDate('${d.ds}')">
                                <td style="font-weight:800; color:var(--navy); white-space:nowrap;">${formatShortDate(d.ds)} (${d.shortDay})</td>
                                <td class="dra-mono-cell" style="font-weight:800; color:${d.pct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${d.pct}%</td>
                                <td>
                                    <span class="mono-pill ${d.comp.isDayPassed ? 'pill-emerald' : 'pill-crimson'}" style="font-size:0.64rem;">
                                        ${d.comp.isDayPassed ? 'Pass ✓' : 'Pending'}
                                    </span>
                                </td>
                                ${schema.map(u => {
                                    const val = d.unitScores[u.id] || 0;
                                    return `<td class="dra-mono-cell" style="color:${val >= u.weight - 0.02 ? 'var(--emerald)' : (val > 0 ? 'var(--navy)' : '#94A3B8')}; font-weight:${val > 0 ? '800' : '600'};">${val}%</td>`;
                                }).join('')}
                                <td class="dra-mono-cell">${escHtml(d.sc)}</td>
                                <td class="dra-mono-cell">${formatMinsShort(d.screenMin)}</td>
                                <td style="max-width:220px; font-size:0.73rem; color:var(--text-secondary);" title="${escHtml(d.topicsSummary)}">${d.topicsSummary ? escHtml(d.topicsSummary) : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/* ==========================================================================
   TAB 3: MONTHLY REPORT ANALYTICS (LINE + BAR + PIE + TABLE-BOXES)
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
        const rep = portalDB.reports[ds] ? ensureReportStructure(portalDB.reports[ds]) : createBlankReport('');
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
        const exUnit = schema[0];
        const exEarned = exUnit ? getUnitEarnedPercentage(rep, exUnit, ds) : 0;
        const studyEarned = Math.round((pct - exEarned) * 100) / 100;
        dayRows.push({
            day,
            ds,
            pct,
            comp,
            touched,
            exEarned,
            studyEarned,
            runKm: rep.runningData.runKm || '',
            boxMin: rep.boxingMinutes || '',
            medMin: rep.meditationMinutes || '',
            sc: rep.bioAudit.selfControl || '—',
            topicsSummary: getDayTopicsCompactSummary(rep)
        });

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
        let fullDays = 0;
        dayRows.forEach(r => {
            if (r.touched && portalDB.reports[r.ds]) {
                const e = getUnitEarnedPercentage(portalDB.reports[r.ds], u, r.ds);
                sum += e;
                if (e >= u.weight - 0.02) fullDays++;
            }
        });
        const avgEarned = activeDaysCount > 0 ? Math.round((sum / activeDaysCount) * 10) / 10 : 0;
        const pctOfMax = u.weight > 0 ? Math.round((avgEarned / u.weight) * 100) : 0;
        return {
            code: u.codeLabel,
            title: u.title,
            fullDays,
            avgEarned,
            max: u.weight,
            pctOfMax,
            color: DRA_MODULE_COLORS[idx % DRA_MODULE_COLORS.length]
        };
    });

    const monthLinePts = dayRows.map(r => ({
        label: String(r.day),
        value: r.pct,
        tooltip: `${formatDisplayDate(r.ds)}: ${r.pct}% (${r.comp.isDayPassed ? 'Passed' : 'Incomplete'})`,
        onClickDate: r.ds
    }));

    const yearOptions = [year - 1, year, year + 1];

    return `
        <div class="surface-card dra-anim-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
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
            <div class="dra-kpi-card dra-anim-card" style="--d:1;">
                <div class="dra-kpi-label">Monthly Active Avg</div>
                <div class="dra-kpi-val" style="color:${avgActivePct >= 40 ? 'var(--emerald)' : 'var(--crimson)'};">${avgActivePct}%</div>
                <div class="dra-kpi-sub">Across ${activeDaysCount} logged days</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:2;">
                <div class="dra-kpi-label">Days Passed</div>
                <div class="dra-kpi-val" style="color:var(--emerald);">${passedDays} / ${daysInMonth}</div>
                <div class="dra-kpi-sub">${failedTouchedDays} incomplete • ${untouchedDays} untouched</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:3;">
                <div class="dra-kpi-label">Best Monthly Score</div>
                <div class="dra-kpi-val" style="color:var(--blue);">${bestDay.pct}%</div>
                <div class="dra-kpi-sub">${bestDay.ds ? formatShortDate(bestDay.ds) : '—'}</div>
            </div>
            <div class="dra-kpi-card dra-anim-card" style="--d:4;">
                <div class="dra-kpi-label">Peak Study Window</div>
                <div class="dra-kpi-val" style="font-size:0.94rem; color:var(--navy);">
                    ${monthBuckets.some(c => c > 0) ? TIME_BUCKET_LABELS[monthBuckets.indexOf(Math.max(...monthBuckets))] : 'No Timestamps Yet'}
                </div>
                <div class="dra-kpi-sub">Based on activity timestamps</div>
            </div>
        </div>

        <!-- MONTHLY LINE/AREA TREND GRAPH -->
        <div class="surface-card dra-anim-card" style="margin-bottom:14px; --d:2;">
            <div class="dra-card-head">
                <h4>${MONTH_NAMES[month]} ${year} — Score Trajectory Line Graph</h4>
                <span class="mono-pill">Click any dot to inspect day</span>
            </div>
            ${buildSvgLineAreaChart(monthLinePts, { strokeColor: '#7C3AED', gradId: 'draMonthGrad' })}
        </div>

        <!-- FULL-MONTH DAILY BAR TREND -->
        <div class="surface-card dra-anim-card" style="margin-bottom:14px; --d:3;">
            <div class="dra-card-head">
                <h4>${MONTH_NAMES[month]} ${year} — Day-by-Day Bar Chart</h4>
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
            <div class="surface-card dra-anim-card" style="--d:3;">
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

            <div class="surface-card dra-anim-card" style="--d:4;">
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

        <!-- MODULE-WISE MONTHLY MASTERY TABLE-BOX -->
        <div class="surface-card dra-anim-card" style="margin-top:14px; --d:4;">
            <div class="dra-card-head">
                <h4>Monthly Module Mastery Table-Box</h4>
                <span class="mono-pill">Active Days: ${activeDaysCount}</span>
            </div>
            <div class="dra-table-box-wrap">
                <table class="dra-table-box">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Module Name</th>
                            <th>100% Completed Days</th>
                            <th>Avg Earned / Max</th>
                            <th>Mastery %</th>
                            <th>Standing</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${moduleMonthly.map(m => `
                            <tr>
                                <td><span class="dra-mod-chip" style="border-left:3px solid ${m.color};">${escHtml(m.code)}</span></td>
                                <td style="font-weight:700; color:var(--navy);">${escHtml(m.title)}</td>
                                <td class="dra-mono-cell">${m.fullDays} / ${daysInMonth}</td>
                                <td class="dra-mono-cell">${m.avgEarned}% / ${m.max}%</td>
                                <td class="dra-mono-cell" style="font-weight:800; color:${m.pctOfMax >= 70 ? 'var(--emerald)' : (m.pctOfMax >= 40 ? '#D97706' : 'var(--crimson)')};">${m.pctOfMax}%</td>
                                <td>
                                    <span class="mono-pill ${m.pctOfMax >= 70 ? 'pill-emerald' : (m.pctOfMax >= 40 ? 'pill-gold' : 'pill-crimson')}" style="font-size:0.64rem;">
                                        ${m.pctOfMax >= 70 ? 'Strong' : (m.pctOfMax >= 40 ? 'Moderate' : 'Needs Focus')}
                                    </span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <!-- FULL-MONTH DAILY LOG TABLE-BOX -->
        <div class="surface-card dra-anim-card" style="margin-top:14px; --d:5;">
            <div class="dra-card-head">
                <h4>${MONTH_NAMES[month]} ${year} — Full Daily Log Table-Box</h4>
                <span class="mono-pill">Click any row to inspect day</span>
            </div>
            <div class="dra-table-box-wrap" style="max-height:360px; overflow-y:auto;">
                <table class="dra-table-box">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Total %</th>
                            <th>Status</th>
                            <th>Exercise (15%)</th>
                            <th>Study (85%)</th>
                            <th>Run KM</th>
                            <th>Boxing</th>
                            <th>Meditation</th>
                            <th>Self Ctrl</th>
                            <th>Topics Logged</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dayRows.map(r => `
                            <tr style="cursor:pointer;" class="${r.comp.isDayPassed ? 'dra-row-done' : ''}" onclick="setDailyAnalyticsDate('${r.ds}')">
                                <td style="font-weight:800; color:var(--navy); white-space:nowrap;">${formatShortDate(r.ds)}</td>
                                <td class="dra-mono-cell" style="font-weight:800; color:${r.pct >= 40 ? 'var(--emerald)' : (r.pct > 0 ? 'var(--crimson)' : '#94A3B8')};">${r.pct}%</td>
                                <td>
                                    ${r.touched
                                        ? `<span class="mono-pill ${r.comp.isDayPassed ? 'pill-emerald' : 'pill-crimson'}" style="font-size:0.63rem;">${r.comp.isDayPassed ? 'Pass ✓' : 'Incomplete'}</span>`
                                        : `<span style="font-size:0.72rem; color:#94A3B8;">—</span>`}
                                </td>
                                <td class="dra-mono-cell">${r.exEarned}%</td>
                                <td class="dra-mono-cell">${r.studyEarned}%</td>
                                <td class="dra-mono-cell">${r.runKm ? `${r.runKm}k` : '—'}</td>
                                <td class="dra-mono-cell">${r.boxMin ? `${r.boxMin}m` : '—'}</td>
                                <td class="dra-mono-cell">${r.medMin ? `${r.medMin}m` : '—'}</td>
                                <td class="dra-mono-cell">${escHtml(r.sc)}</td>
                                <td style="max-width:220px; font-size:0.73rem; color:var(--text-secondary);" title="${escHtml(r.topicsSummary)}">${r.topicsSummary ? escHtml(r.topicsSummary) : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <!-- BEHAVIORAL MIRROR CORRELATIONS (#10) + STUDY TIMER DEEP-WORK BREAKDOWN (#14) -->
        ${buildBehavioralAndDeepWorkAnalyticsSectionHtml('monthly')}
    `;
}

function buildBehavioralAndDeepWorkAnalyticsSectionHtml(scope) {
    const insights = typeof computeBehavioralInsights === 'function' ? computeBehavioralInsights() : [];
    const dw = typeof getDeepWorkStats === 'function' ? getDeepWorkStats(scope === 'weekly' ? 'weekly' : 'monthly') : { totalSec: 0, breakdown: [] };
    const totalMin = Math.floor((dw.totalSec || 0) / 60);
    const maxSec = Math.max(1, ...(dw.breakdown || []).map(b => b.sec || 0));

    return `
        <div class="dra-charts-grid" style="margin-top:14px;">
            <div class="surface-card dra-anim-card" style="--d:5;">
                <div class="dra-card-head">
                    <h4>Behavioral Mirror Correlations</h4>
                    <span class="mono-pill">Bio-Rhythm vs Study Score</span>
                </div>
                ${insights.length === 0 ? `
                    <div class="dra-empty-state">Log Sleep, Running, Mood &amp; Screen Time across multiple days to unlock behavioral correlations.</div>
                ` : `
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        ${insights.map(ins => `
                            <div style="padding:9px 12px; border-radius:9px; background:var(--bg-subtle); border:1px solid var(--border-light); font-size:0.78rem; color:var(--navy);">
                                <strong>${escHtml(ins.title || 'Insight')}:</strong> ${escHtml(ins.text || ins.detail || '')}
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>

            <div class="surface-card dra-anim-card" style="--d:6;">
                <div class="dra-card-head">
                    <h4>Study Timer Deep-Work by Module</h4>
                    <span class="mono-pill pill-emerald">Total: ${Math.floor(totalMin / 60)}h ${totalMin % 60}m</span>
                </div>
                ${(!dw.breakdown || dw.breakdown.length === 0) ? `
                    <div class="dra-empty-state">Complete Study Timer sessions linked to modules to see your module-wise focus breakdown here.</div>
                ` : `
                    <div class="dra-bars-stack">
                        ${dw.breakdown.map(b => {
                            const mins = Math.round((b.sec || 0) / 60);
                            const w = Math.round(((b.sec || 0) / maxSec) * 100);
                            return `
                                <div class="dra-bar-item">
                                    <div class="dra-bar-meta">
                                        <span><strong>${escHtml(b.title || b.unitId)}</strong></span>
                                        <span>${Math.floor(mins / 60)}h ${mins % 60}m</span>
                                    </div>
                                    <div class="dra-bar-track">
                                        <div class="dra-bar-fill" style="width:${Math.max(8, w)}%; background:#0891B2;"></div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `}
            </div>
        </div>
    `;
}
