/* ==========================================================================
   js/views/analytics-modals.js — Clean ISRO-Style SVG Telemetry Charts,
   Running + Separate Walking Analytics & 4-Device Zero-Penalty Screen Analytics
   ========================================================================== */

let exStatsRange = 'monthly';
let screenStatsRange = 'monthly';

function buildStockMarketSVG(dataPoints, labels, strokeColor, fillColorRgba, unitSuffix = '') {
    const w = 780;
    const h = 210;
    const padL = 44, padR = 20, padT = 24, padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const n = Math.max(1, dataPoints.length);
    const maxVal = Math.max(1, ...dataPoints) * 1.15;

    const pts = dataPoints.map((val, i) => {
        const x = padL + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
        const y = padT + plotH - ((val / maxVal) * plotH);
        return { x, y, val, lbl: labels[i] || '' };
    });

    const polyPoints = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPoints = `${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} ${polyPoints} ${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)}`;

    let gridLines = '';
    for (let g = 0; g <= 4; g++) {
        const gy = padT + (g / 4) * plotH;
        const gVal = ((1 - g / 4) * maxVal).toFixed(1);
        gridLines += `
            <line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="#E2E8F0" stroke-dasharray="3,3" />
            <text x="${padL - 6}" y="${gy + 3}" text-anchor="end" fill="#64748B" font-size="9.5" font-family="Plus Jakarta Sans, sans-serif">${gVal}${unitSuffix}</text>
        `;
    }

    const step = Math.max(1, Math.ceil(n / 10));
    const dotsAndLabels = pts.map((p, idx) => `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="2" />
        ${p.val > 0 ? `<text x="${p.x.toFixed(1)}" y="${(p.y - 7).toFixed(1)}" text-anchor="middle" fill="#0F233C" font-size="8.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${p.val}${unitSuffix}</text>` : ''}
        ${(idx % step === 0 || idx === n - 1) ? `<text x="${p.x.toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="#64748B" font-size="9" font-family="Plus Jakarta Sans, sans-serif">${escHtml(p.lbl)}</text>` : ''}
    `).join('');

    return `
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block; background:#FAFBFD; border-radius:10px; border:1px solid #E2E8F0;">
            ${gridLines}
            <polygon points="${areaPoints}" fill="${fillColorRgba}" />
            <polyline points="${polyPoints}" fill="none" stroke="${strokeColor}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
            ${dotsAndLabels}
        </svg>
    `;
}

function openExerciseStatsModal(range = exStatsRange) {
    exStatsRange = range;
    const container = document.getElementById('exercise-stats-container');
    if (container) renderExerciseStatsContent(container);
    openOverlay('exercise-stats-overlay');
}

function renderExerciseStatsContent(container) {
    const dates = getDatesForRange(exStatsRange);
    let totalRunKm = 0, totalWalkKm = 0, totalSilverStars = 0, totalFireStars = 0;
    let totalRunSecAll = 0, totalWalkSecAll = 0, totalMedSecAll = 0, totalBoxSecAll = 0, totalCompSecAll = 0;
    let best16kSec = null, best5kSec = null;

    const rows = dates.map((ds, idx) => {
        const rep = ensureReportStructure(portalDB.reports[ds]);
        const r = rep.runningData || {};
        const runKm = parseFloat(r.runKm || r.totalRunDistanceKm) || 0;
        const walkKm = parseFloat(r.walkKm) || 0;
        const runSec = ((parseInt(r.totalRunTimeMin) || 0) * 60) + (parseInt(r.totalRunTimeSec) || 0);
        const walkSec = ((parseInt(r.walkTimeMin) || 0) * 60) + (parseInt(r.walkTimeSec) || 0);
        const s16kSec = ((parseInt(r.run16KmMin) || 0) * 60) + (parseInt(r.run16KmSec) || 0);
        const s5kSec = ((parseInt(r.run5KmMin) || 0) * 60) + (parseInt(r.run5KmSec) || 0);
        const medMin = parseFloat(rep.meditationMinutes) || 0;
        const boxInfo = getBoxingEarnedInfo(rep.boxingMinutes);
        const boxMin = parseFloat(rep.boxingMinutes) || 0;
        const compMin = parseFloat(rep.heavyWorkoutMinutes) || 0;
        const compInfo = typeof getHeavyWorkoutEarnedInfo === 'function' ? getHeavyWorkoutEarnedInfo(rep.heavyWorkoutMinutes) : { weight: 0, fireStar: 0 };
        const fireStar = typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(ds) : 0;

        totalRunKm += runKm;
        totalWalkKm += walkKm;
        totalRunSecAll += runSec;
        totalWalkSecAll += walkSec;
        totalMedSecAll += medMin * 60;
        totalBoxSecAll += boxMin * 60;
        totalCompSecAll += compMin * 60;
        totalSilverStars += boxInfo.silverStar;
        totalFireStars += fireStar;

        if (s16kSec > 0 && (best16kSec === null || s16kSec < best16kSec)) best16kSec = s16kSec;
        if (s5kSec > 0 && (best5kSec === null || s5kSec < best5kSec)) best5kSec = s5kSec;

        const prevRep = idx > 0 ? ensureReportStructure(portalDB.reports[dates[idx - 1]]) : rep;
        const prevRunKm = parseFloat(prevRep.runningData.runKm || prevRep.runningData.totalRunDistanceKm) || 0;
        const gapKm = (runKm - prevRunKm).toFixed(2);

        const paceMinPerKm = (runKm > 0 && runSec > 0) ? (runSec / 60 / runKm) : 0;
        const paceStr = paceMinPerKm > 0
            ? `${Math.floor(paceMinPerKm)}:${String(Math.round((paceMinPerKm % 1) * 60)).padStart(2, '0')}/km`
            : '-';

        return {
            ds, runKm, walkKm, gapKm,
            totRunTimeStr: formatSecToHMS(runSec),
            paceStr,
            walkTimeStr: formatSecToHMS(walkSec),
            s16kStr: formatSecToHMS(s16kSec),
            s5kStr: formatSecToHMS(s5kSec),
            s16kMinDec: s16kSec > 0 ? Math.round((s16kSec / 60) * 100) / 100 : 0,
            medMin,
            medEarned: getMeditationEarnedWeight(rep.meditationMinutes),
            boxMin,
            boxEarned: boxInfo.weight,
            silverStar: boxInfo.silverStar,
            compMin,
            compEarned: compInfo.weight,
            fireStar,
            selfCtrl: (rep.bioAudit && rep.bioAudit.selfControl) ? rep.bioAudit.selfControl : '-',
            exPct: getUnitEarnedPercentage(rep, getActiveMandateSchema()[0] || MANDATE_SCHEMA[0])
        };
    });

    const rawSumSec = totalRunSecAll + totalWalkSecAll + totalMedSecAll + totalBoxSecAll;
    const hasExTime = rawSumSec > 0;
    const pRun = hasExTime ? Math.round((totalRunSecAll / rawSumSec) * 100) : 0;
    const pWalk = hasExTime ? Math.round((totalWalkSecAll / rawSumSec) * 100) : 0;
    const pMed = hasExTime ? Math.round((totalMedSecAll / rawSumSec) * 100) : 0;
    const pBox = hasExTime ? Math.max(0, 100 - (pRun + pWalk + pMed)) : 0;
    const exPieGrad = hasExTime
        ? `conic-gradient(#059669 0% ${pRun}%, #0B5ED7 ${pRun}% ${pRun + pWalk}%, #D97706 ${pRun + pWalk}% ${pRun + pWalk + pMed}%, #0B2545 ${pRun + pWalk + pMed}% 100%)`
        : '#E2E8F0';

    const shortLabels = rows.map(r => r.ds.slice(8) + ' ' + MONTH_NAMES[parseInt(r.ds.slice(5, 7)) - 1].slice(0, 3));
    const runStockSvg = buildStockMarketSVG(rows.map(r => r.runKm), shortLabels, '#059669', 'rgba(5, 150, 105, 0.11)', 'k');
    const splitStockSvg = buildStockMarketSVG(rows.map(r => r.s16kMinDec), shortLabels, '#0B5ED7', 'rgba(11, 94, 215, 0.10)', 'm');

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn ${exStatsRange === 'weekly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openExerciseStatsModal('weekly')">Last 7 Days</button>
                <button type="button" class="btn ${exStatsRange === 'monthly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openExerciseStatsModal('monthly')">${MONTH_NAMES[calMonth]} ${calYear}</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="closeOverlay('exercise-stats-overlay'); openScreenTimeStatsModal();">Screen Analytics →</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="closeOverlay('exercise-stats-overlay'); openAnswerWritingBoardModal();">Answer Board →</button>
            </div>
            <span class="mono-pill">EXERCISE &amp; HEALTH = ${(getActiveMandateSchema().find(u => u.type === 'exercise_complex')?.weight || 15)}%</span>
        </div>

        <div class="stats-kpi-grid">
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--emerald);">${totalRunKm.toFixed(2)} KM</div><div class="k-lbl">Total Running Distance</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--blue);">${totalWalkKm.toFixed(2)} KM</div><div class="k-lbl">Total Walking Distance</div></div>
            <div class="stats-kpi-card"><div class="k-val">${best16kSec ? formatSecToHMS(best16kSec) : '--'}</div><div class="k-lbl">Best 1.6 KM Time</div></div>
            <div class="stats-kpi-card"><div class="k-val">${best5kSec ? formatSecToHMS(best5kSec) : '--'}</div><div class="k-lbl">Best 5 KM Time</div></div>
            <div class="stats-kpi-card"><div class="k-val">${Math.round(totalMedSecAll / 60)} Mins</div><div class="k-lbl">Total Meditation</div></div>
            <div class="stats-kpi-card"><div class="k-val">${Math.round(totalBoxSecAll / 60)}m (${totalSilverStars} 🥈)</div><div class="k-lbl">Boxing &amp; Silver Stars</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:#EA580C;">${Math.round(totalCompSecAll / 60)}m (${totalFireStars} 🔥)</div><div class="k-lbl">Gym Comp &amp; Fire Stars</div></div>
        </div>

        <div class="stock-chart-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <div>
                    <span class="mono-pill">RUNNING TELEMETRY CURVE</span>
                    <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin-top:3px;">Daily Running Distance (KM)</h3>
                </div>
                <span class="mono-pill pill-emerald">RUN: ${totalRunKm.toFixed(2)} KM • WALK: ${totalWalkKm.toFixed(2)} KM</span>
            </div>
            ${runStockSvg}
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:14px; margin-bottom:16px;">
            <div class="pie-card-fixed">
                <div class="pie-ring-visual" style="background:${exPieGrad};">
                    <div style="width:82px; height:82px; border-radius:50%; background:#FFFFFF; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:0.7rem; font-weight:800; text-align:center;">
                        <span>Activity</span>
                        <span style="font-size:0.62rem; color:var(--text-secondary);">${formatSecToHMS(rawSumSec)}</span>
                    </div>
                </div>
                <div style="flex:1; font-size:0.78rem; font-weight:700; display:flex; flex-direction:column; gap:5px;">
                    <span class="mono-pill">ACTIVITY SHARE PIE</span>
                    <div><span style="color:#059669;">●</span> Running: <b>${pRun}%</b> (${formatSecToHMS(totalRunSecAll)})</div>
                    <div><span style="color:#0B5ED7;">●</span> Walking: <b>${pWalk}%</b> (${formatSecToHMS(totalWalkSecAll)})</div>
                    <div><span style="color:#D97706;">●</span> Meditation: <b>${pMed}%</b> (${Math.round(totalMedSecAll / 60)}m)</div>
                    <div><span style="color:#0B2545;">●</span> Boxing: <b>${pBox}%</b> (${Math.round(totalBoxSecAll / 60)}m)</div>
                </div>
            </div>

            <div class="stock-chart-card" style="margin-bottom:0;">
                <div style="font-size:0.8rem; font-weight:800; color:var(--blue); margin-bottom:6px;">1.6 KM Split Time Trend (Minutes)</div>
                ${splitStockSvg}
            </div>
        </div>

        <h3 class="section-heading" style="margin-bottom:8px;">Exercise, Running &amp; Walking Telemetry Log</h3>
        <div class="stats-table-wrapper">
            <table class="stats-box-table">
                <thead>
                    <tr>
                        <th>Date</th><th>Self Ctrl</th><th>Run KM</th><th>Run Time &amp; Pace</th>
                        <th>1.6K Split</th><th>5K Split</th><th>Walk KM</th><th>Walk Time</th>
                        <th>Meditation</th><th>Boxing</th><th>Earned</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(r => `
                        <tr style="cursor:pointer;" onclick="closeOverlay('exercise-stats-overlay'); openDailyReportAnalyticsPage('${r.ds}');" title="Click to open Daily Report Analytics for ${r.ds}">
                            <td style="font-weight:800;">${formatShortDate(r.ds)}</td>
                            <td><span class="mono-pill ${r.selfCtrl === 'YES' ? 'pill-emerald' : (r.selfCtrl === 'NO' ? 'pill-crimson' : '')}" style="font-size:0.65rem;">${escHtml(r.selfCtrl)}</span></td>
                            <td style="font-weight:800; color:var(--emerald);">${r.runKm > 0 ? `${r.runKm} KM` : (r.compMin > 0 ? `<span style="color:#EA580C;">Comp ${r.compMin}m (${r.compEarned}%${r.fireStar ? ' 🔥' : ''})</span>` : '0 KM')}</td>
                            <td>${r.totRunTimeStr}${r.paceStr !== '-' ? ` <small style="color:var(--blue); font-weight:700;">(${r.paceStr})</small>` : ''}</td>
                            <td>${r.s16kStr}</td>
                            <td>${r.s5kStr}</td>
                            <td style="color:var(--blue); font-weight:700;">${r.walkKm > 0 ? r.walkKm + ' KM' : '-'}</td>
                            <td>${r.walkKm > 0 ? r.walkTimeStr : '-'}</td>
                            <td>${r.medMin ? `${r.medMin}m (${r.medEarned}%)` : '-'}</td>
                            <td>${r.boxMin ? `${r.boxMin}m (${r.boxEarned}%)` : '-'}${r.silverStar ? ' 🥈' : ''}</td>
                            <td style="font-weight:800; color:var(--navy);">${r.exPct}% / ${(getActiveMandateSchema().find(u => u.type === 'exercise_complex')?.weight || 15)}%</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function openScreenTimeStatsModal(range = screenStatsRange) {
    screenStatsRange = range;
    const container = document.getElementById('screentime-stats-container');
    if (container) renderScreenTimeStatsContent(container);
    openOverlay('screentime-stats-overlay');
}

function renderScreenTimeStatsContent(container) {
    const dates = getDatesForRange(screenStatsRange);
    let totalMobMin = 0, totalTabMin = 0, totalLapMin = 0, totalEarMin = 0;

    const rows = dates.map(ds => {
        const rep = ensureReportStructure(portalDB.reports[ds]);
        const bio = rep.bioAudit;
        const mobM = ((parseInt(bio.mobileHr) || 0) * 60) + (parseInt(bio.mobileMin) || 0);
        const tabM = ((parseInt(bio.tabletHr) || 0) * 60) + (parseInt(bio.tabletMin) || 0);
        const lapM = ((parseInt(bio.laptopHr) || 0) * 60) + (parseInt(bio.laptopMin) || 0);
        const earM = ((parseInt(bio.earbudsHr) || 0) * 60) + (parseInt(bio.earbudsMin) || 0);
        const netE = calculateReportPercentage(ds);

        const mobPen = (typeof getMobileScreenPenaltyDetails === 'function')
            ? getMobileScreenPenaltyDetails(ds)
            : { active: false, totalMin: mobM, genuineMin: 0, wasteMin: mobM, penalty: 0 };

        totalMobMin += mobM;
        totalTabMin += tabM;
        totalLapMin += lapM;
        totalEarMin += earM;

        const fmt = m => m > 0 ? `${Math.floor(m / 60)}h ${m % 60}m` : '0h 0m';
        return {
            ds, mobM, tabM, lapM, earM, netE,
            mobGenM: mobPen.genuineMin,
            mobWasteM: mobPen.wasteMin,
            mobPenVal: mobPen.penalty,
            totalScreenHrDec: Math.round(((mobM + tabM + lapM) / 60) * 100) / 100,
            mobHrDec: Math.round((mobM / 60) * 100) / 100,
            mobStr: fmt(mobM),
            tabStr: fmt(tabM),
            lapStr: fmt(lapM),
            earStr: fmt(earM),
            remark: bio.screenRemark || bio.generalRemark || '-',
            selfCtrl: bio.selfControl || '-',
            sleep: bio.sleepHours || '-'
        };
    });

    const rawDevMin = totalMobMin + totalTabMin + totalLapMin + totalEarMin;
    const hasDevTime = rawDevMin > 0;
    const pMob = hasDevTime ? Math.round((totalMobMin / rawDevMin) * 100) : 0;
    const pTab = hasDevTime ? Math.round((totalTabMin / rawDevMin) * 100) : 0;
    const pLap = hasDevTime ? Math.round((totalLapMin / rawDevMin) * 100) : 0;
    const pEar = hasDevTime ? Math.max(0, 100 - (pMob + pTab + pLap)) : 0;
    const devPieGrad = hasDevTime
        ? `conic-gradient(#0B5ED7 0% ${pMob}%, #059669 ${pMob}% ${pMob + pTab}%, #0B2545 ${pMob + pTab}% ${pMob + pTab + pLap}%, #D97706 ${pMob + pTab + pLap}% 100%)`
        : '#E2E8F0';

    const fmtTot = m => `${Math.floor(m / 60)}h ${m % 60}m`;
    const shortLabels = rows.map(r => r.ds.slice(8) + ' ' + MONTH_NAMES[parseInt(r.ds.slice(5, 7)) - 1].slice(0, 3));
    const screenStockSvg = buildStockMarketSVG(rows.map(r => r.totalScreenHrDec), shortLabels, '#0B5ED7', 'rgba(11, 94, 215, 0.10)', 'h');
    const mobStockSvg = buildStockMarketSVG(rows.map(r => r.mobHrDec), shortLabels, '#D97706', 'rgba(217, 119, 6, 0.10)', 'h');

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div style="display:flex; gap:8px;">
                <button type="button" class="btn ${screenStatsRange === 'weekly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openScreenTimeStatsModal('weekly')">Last 7 Days</button>
                <button type="button" class="btn ${screenStatsRange === 'monthly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openScreenTimeStatsModal('monthly')">${MONTH_NAMES[calMonth]} ${calYear}</button>
            </div>
            <span class="mono-pill pill-gold">MOBILE WASTE &gt; 60m = -5% PENALTY (FROM 18 DEC 2026) • OTHER DEVICES 0%</span>
        </div>

        <div class="stats-kpi-grid">
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--blue);">${fmtTot(totalMobMin)}</div><div class="k-lbl">Mobile Screen Time</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--emerald);">${fmtTot(totalTabMin)}</div><div class="k-lbl">Tablet Screen Time</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--navy);">${fmtTot(totalLapMin)}</div><div class="k-lbl">Laptop Screen Time</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--gold);">${fmtTot(totalEarMin)}</div><div class="k-lbl">Earbuds Usage Time</div></div>
        </div>

        <div class="stock-chart-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <div>
                    <span class="mono-pill">COMBINED SCREEN TELEMETRY (MOBILE + TABLET + LAPTOP)</span>
                    <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin-top:3px;">Daily Screen Hours Trend</h3>
                </div>
                <span class="mono-pill">TOTAL ALL DEVICES: ${fmtTot(rawDevMin)}</span>
            </div>
            ${screenStockSvg}
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:14px; margin-bottom:16px;">
            <div class="pie-card-fixed">
                <div class="pie-ring-visual" style="background:${devPieGrad};">
                    <div style="width:82px; height:82px; border-radius:50%; background:#FFFFFF; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:0.7rem; font-weight:800; text-align:center;">
                        <span>4 Devices</span>
                        <span style="font-size:0.62rem; color:var(--text-secondary);">${fmtTot(rawDevMin)}</span>
                    </div>
                </div>
                <div style="flex:1; font-size:0.78rem; font-weight:700; display:flex; flex-direction:column; gap:5px;">
                    <span class="mono-pill">4-DEVICE SHARE BREAKDOWN</span>
                    <div><span style="color:#0B5ED7;">●</span> Mobile: <b>${pMob}%</b> (${fmtTot(totalMobMin)})</div>
                    <div><span style="color:#059669;">●</span> Tablet: <b>${pTab}%</b> (${fmtTot(totalTabMin)})</div>
                    <div><span style="color:#0B2545;">●</span> Laptop: <b>${pLap}%</b> (${fmtTot(totalLapMin)})</div>
                    <div><span style="color:#D97706;">●</span> Earbuds: <b>${pEar}%</b> (${fmtTot(totalEarMin)})</div>
                </div>
            </div>

            <div class="stock-chart-card" style="margin-bottom:0;">
                <div style="font-size:0.8rem; font-weight:800; color:var(--gold); margin-bottom:6px;">Mobile-Only Daily Hours Curve</div>
                ${mobStockSvg}
            </div>
        </div>

        <h3 class="section-heading" style="margin-bottom:8px;">Daily 4-Device Screen &amp; Bio-Rhythm Table</h3>
        <div class="stats-table-wrapper">
            <table class="stats-box-table">
                <thead>
                    <tr>
                        <th>Date</th><th>Mobile (Waste / Gen.)</th><th>Tablet</th><th>Laptop</th><th>Earbuds</th>
                        <th>Penalty</th><th>Daily Score</th><th>Self Ctrl</th><th>Sleep</th><th>Purpose / Note</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(r => `
                        <tr>
                            <td style="font-weight:800;">${formatShortDate(r.ds)}</td>
                            <td style="color:var(--blue); font-weight:700;">${r.mobStr}${r.mobM > 0 ? ` <small style="color:var(--text-muted); font-weight:600;">(W:${r.mobWasteM}m${r.mobGenM > 0 ? `/G:${r.mobGenM}m` : ''})</small>` : ''}</td>
                            <td style="color:var(--emerald); font-weight:700;">${r.tabStr}</td>
                            <td style="color:var(--navy); font-weight:700;">${r.lapStr}</td>
                            <td style="color:var(--gold); font-weight:700;">${r.earStr}</td>
                            <td style="font-weight:800; color:${r.mobPenVal > 0 ? 'var(--crimson)' : 'var(--emerald)'};">${r.mobPenVal > 0 ? `-${r.mobPenVal}%` : '0%'}</td>
                            <td style="font-weight:800; color:var(--emerald);">${r.netE}%</td>
                            <td>${escHtml(r.selfCtrl)}</td>
                            <td>${escHtml(r.sleep)}</td>
                            <td style="max-width:190px; overflow:hidden; text-overflow:ellipsis;" title="${escHtml(r.remark)}">${escHtml(r.remark)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}
