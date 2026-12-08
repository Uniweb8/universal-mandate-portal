/* ==========================================================================
   js/views/analytics-modals.js — Light-Theme Stock SVG Curves, Pie & Matrices
   (Pure Light Theme — Crisp white canvas & high-contrast gridlines)
   ========================================================================== */

let exStatsRange = 'monthly';
let screenStatsRange = 'monthly';

function buildStockMarketSVG(dataPoints, labels, strokeColor, fillColorRgba, unitSuffix = '') {
    const w = 780;
    const h = 215;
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
        ${p.val > 0 ? `<text x="${p.x.toFixed(1)}" y="${(p.y - 7).toFixed(1)}" text-anchor="middle" fill="#142442" font-size="8.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${p.val}${unitSuffix}</text>` : ''}
        ${(idx % step === 0 || idx === n - 1) ? `<text x="${p.x.toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="#64748B" font-size="9" font-family="Plus Jakarta Sans, sans-serif">${escHtml(p.lbl)}</text>` : ''}
    `).join('');

    return `
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block; background:#FAFBFD; border-radius:10px; border:1px solid #EEF2F6;">
            ${gridLines}
            <polygon points="${areaPoints}" fill="${fillColorRgba}" />
            <polyline points="${polyPoints}" fill="none" stroke="${strokeColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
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
    let totalRunKm = 0, totalSilverStars = 0;
    let totalRunSecAll = 0, totalOnlyExSecAll = 0, totalCombSecAll = 0, totalMedSecAll = 0, totalBoxSecAll = 0;
    let best16kSec = null, best5kSec = null;

    const rows = dates.map((ds, idx) => {
        const rep = ensureReportStructure(portalDB.reports[ds]);
        const r = rep.runningData || {};
        const runKm = parseFloat(r.totalRunDistanceKm || r.runKm) || 0;
        const runSec = ((parseInt(r.totalRunTimeMin) || 0) * 60) + (parseInt(r.totalRunTimeSec) || 0);
        const s16kSec = ((parseInt(r.run16KmMin) || 0) * 60) + (parseInt(r.run16KmSec) || 0);
        const s5kSec = ((parseInt(r.run5KmMin) || 0) * 60) + (parseInt(r.run5KmSec) || 0);
        const onlyExSec = ((parseInt(r.onlyExerciseHr) || 0) * 3600) + ((parseInt(r.onlyExerciseMin) || 0) * 60) + (parseInt(r.onlyExerciseSec) || 0);
        const combSec = ((parseInt(r.combinedActivityHr) || 0) * 3600) + ((parseInt(r.combinedActivityMin) || 0) * 60) + (parseInt(r.combinedActivitySec) || 0);
        const medMin = parseFloat(rep.meditationMinutes) || 0;
        const boxInfo = getBoxingEarnedInfo(rep.boxingMinutes);
        const boxMin = parseFloat(rep.boxingMinutes) || 0;

        totalRunKm += runKm;
        totalRunSecAll += runSec;
        totalOnlyExSecAll += onlyExSec;
        totalCombSecAll += combSec;
        totalMedSecAll += medMin * 60;
        totalBoxSecAll += boxMin * 60;
        totalSilverStars += boxInfo.silverStar;

        if (s16kSec > 0 && (best16kSec === null || s16kSec < best16kSec)) best16kSec = s16kSec;
        if (s5kSec > 0 && (best5kSec === null || s5kSec < best5kSec)) best5kSec = s5kSec;

        const prevRep = idx > 0 ? ensureReportStructure(portalDB.reports[dates[idx - 1]]) : rep;
        const prevRunKm = parseFloat(prevRep.runningData.totalRunDistanceKm || prevRep.runningData.runKm) || 0;
        const gapKm = (runKm - prevRunKm).toFixed(2);

        return {
            ds, runKm, gapKm,
            capTier: r.runningCapTier === '5KM_PLUS' ? '5KM+ (10%)' : (r.runningCapTier === '4KM' ? '4KM (7%)' : (r.runningCapTier === '3KM' ? '3KM (5%)' : '-')),
            totRunTimeStr: formatSecToHMS(runSec),
            s16kStr: formatSecToHMS(s16kSec),
            s5kStr: formatSecToHMS(s5kSec),
            onlyExStr: formatSecToHMS(onlyExSec),
            combStr: formatSecToHMS(combSec),
            s16kMinDec: s16kSec > 0 ? Math.round((s16kSec / 60) * 100) / 100 : 0,
            medMin,
            medEarned: getMeditationEarnedWeight(rep.meditationMinutes),
            boxMin,
            boxEarned: boxInfo.weight,
            silverStar: boxInfo.silverStar,
            fullSet: rep.fullSetChoice || '-',
            wakeup: rep.wakeupLog || '-',
            exPct: getUnitEarnedPercentage(rep, MANDATE_SCHEMA[0])
        };
    });

    const rawSumSec = totalRunSecAll + totalOnlyExSecAll + totalMedSecAll + totalBoxSecAll;
    const hasExTime = rawSumSec > 0;
    const pRun = hasExTime ? Math.round((totalRunSecAll / rawSumSec) * 100) : 0;
    const pEx = hasExTime ? Math.round((totalOnlyExSecAll / rawSumSec) * 100) : 0;
    const pMed = hasExTime ? Math.round((totalMedSecAll / rawSumSec) * 100) : 0;
    const pBox = hasExTime ? Math.max(0, 100 - (pRun + pEx + pMed)) : 0;
    const exPieGrad = hasExTime
        ? `conic-gradient(#0F7B55 0% ${pRun}%, #D97706 ${pRun}% ${pRun + pEx}%, #5B21B6 ${pRun + pEx}% ${pRun + pEx + pMed}%, #B42338 ${pRun + pEx + pMed}% 100%)`
        : '#E2E8F0';

    const shortLabels = rows.map(r => r.ds.slice(8) + ' ' + MONTH_NAMES[parseInt(r.ds.slice(5, 7)) - 1].slice(0, 3));
    const runStockSvg = buildStockMarketSVG(rows.map(r => r.runKm), shortLabels, '#0F7B55', 'rgba(15, 123, 85, 0.12)', 'k');
    const splitStockSvg = buildStockMarketSVG(rows.map(r => r.s16kMinDec), shortLabels, '#283593', 'rgba(40, 53, 147, 0.10)', 'm');

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div style="display:flex; gap:8px;">
                <button type="button" class="btn ${exStatsRange === 'weekly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openExerciseStatsModal('weekly')">Last 7 Days</button>
                <button type="button" class="btn ${exStatsRange === 'monthly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openExerciseStatsModal('monthly')">${MONTH_NAMES[calMonth]} ${calYear}</button>
            </div>
            <span class="mono-pill">EXERCISE MODULE MAX = 18.5%</span>
        </div>

        <div class="stats-kpi-grid">
            <div class="stats-kpi-card"><div class="k-val">${totalRunKm.toFixed(2)} KM</div><div class="k-lbl">Total Running Distance</div></div>
            <div class="stats-kpi-card"><div class="k-val">${best16kSec ? formatSecToHMS(best16kSec) : '--'}</div><div class="k-lbl">Best 1.6 KM Split</div></div>
            <div class="stats-kpi-card"><div class="k-val">${best5kSec ? formatSecToHMS(best5kSec) : '--'}</div><div class="k-lbl">Best 5 KM Split</div></div>
            <div class="stats-kpi-card"><div class="k-val">${formatSecToHMS(totalCombSecAll)}</div><div class="k-lbl">Total Combined Time</div></div>
            <div class="stats-kpi-card"><div class="k-val">${Math.round(totalMedSecAll / 60)} Mins</div><div class="k-lbl">Total Meditation</div></div>
            <div class="stats-kpi-card"><div class="k-val">${Math.round(totalBoxSecAll / 60)}m (${totalSilverStars} ★)</div><div class="k-lbl">Boxing &amp; Silver Stars</div></div>
        </div>

        <div class="stock-chart-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <div>
                    <span class="mono-pill">RUNNING TELEMETRY CURVE</span>
                    <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin-top:3px;">Daily Running Distance (KM) &amp; Day-over-Day Delta</h3>
                </div>
                <span class="mono-pill pill-gold">TOTAL: ${totalRunKm.toFixed(2)} KM</span>
            </div>
            <div class="stock-ticker-strip">
                ${rows.slice(-7).map(r => `<span class="ticker-badge">${formatShortDate(r.ds)}: <b>${r.runKm}KM</b> <span style="color:${parseFloat(r.gapKm) >= 0 ? 'var(--emerald)' : 'var(--crimson)'};">(${parseFloat(r.gapKm) >= 0 ? '+' + r.gapKm : r.gapKm})</span></span>`).join('')}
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
                    <span class="mono-pill">TIME SHARE BREAKDOWN</span>
                    <div><span style="color:#0F7B55;">●</span> Running: <b>${pRun}%</b> (${formatSecToHMS(totalRunSecAll)})</div>
                    <div><span style="color:#D97706;">●</span> Exercise: <b>${pEx}%</b> (${formatSecToHMS(totalOnlyExSecAll)})</div>
                    <div><span style="color:#5B21B6;">●</span> Meditation: <b>${pMed}%</b> (${Math.round(totalMedSecAll / 60)}m)</div>
                    <div><span style="color:#B42338;">●</span> Boxing: <b>${pBox}%</b> (${Math.round(totalBoxSecAll / 60)}m)</div>
                </div>
            </div>

            <div class="stock-chart-card" style="margin-bottom:0;">
                <div style="font-size:0.8rem; font-weight:800; color:var(--indigo); margin-bottom:6px;">1.6 KM Split Pace Trend (Minutes)</div>
                ${splitStockSvg}
            </div>
        </div>

        <h3 class="section-heading" style="margin-bottom:8px;">Complete Exercise Telemetry Table</h3>
        <div class="stats-table-wrapper">
            <table class="stats-box-table">
                <thead>
                    <tr>
                        <th>Date</th><th>Wakeup</th><th>Cap Tier</th><th>Run KM</th><th>Delta</th>
                        <th>Run Time</th><th>1.6K Split</th><th>5K Split</th><th>Only Ex.</th>
                        <th>Combined</th><th>Full Set</th><th>Meditation</th><th>Boxing</th><th>Score</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(r => `
                        <tr>
                            <td style="font-weight:800;">${formatShortDate(r.ds)}</td>
                            <td>${escHtml(r.wakeup)}</td>
                            <td style="font-weight:700; color:var(--gold);">${r.capTier}</td>
                            <td style="font-weight:800; color:var(--emerald);">${r.runKm} KM</td>
                            <td style="color:${parseFloat(r.gapKm) >= 0 ? 'var(--emerald)' : 'var(--crimson)'}; font-weight:700;">${parseFloat(r.gapKm) >= 0 ? '+' + r.gapKm : r.gapKm}</td>
                            <td>${r.totRunTimeStr}</td>
                            <td>${r.s16kStr}</td>
                            <td>${r.s5kStr}</td>
                            <td>${r.onlyExStr}</td>
                            <td style="font-weight:700;">${r.combStr}</td>
                            <td>${r.fullSet}</td>
                            <td>${r.medMin ? `${r.medMin}m (${r.medEarned}%)` : '-'}</td>
                            <td>${r.boxMin ? `${r.boxMin}m (${r.boxEarned}%)` : '-'}${r.silverStar ? ' 🥈★' : ''}</td>
                            <td style="font-weight:800; color:var(--navy);">${r.exPct}% / 18.5%</td>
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
    let totalMobMin = 0, totalTabMin = 0, totalEarMin = 0, totalPenDed = 0;

    const rows = dates.map(ds => {
        const rep = ensureReportStructure(portalDB.reports[ds]);
        const bio = rep.bioAudit;
        const mobM = ((parseInt(bio.mobileHr) || 0) * 60) + (parseInt(bio.mobileMin) || 0);
        const tabM = ((parseInt(bio.tabletHr) || 0) * 60) + (parseInt(bio.tabletMin) || 0);
        const earM = ((parseInt(bio.earbudsHr) || 0) * 60) + (parseInt(bio.earbudsMin) || 0);
        const pen = calculateMobileScreenPenalty(ds);
        const rawE = calculateRawReportPercentage(ds);
        const netE = calculateReportPercentage(ds);

        totalMobMin += mobM;
        totalTabMin += tabM;
        totalEarMin += earM;
        totalPenDed += pen;

        const fmt = m => m > 0 ? `${Math.floor(m / 60)}h ${m % 60}m` : '0h 0m';
        return {
            ds, mobM, tabM, earM, pen, rawE, netE,
            mobHrDec: Math.round((mobM / 60) * 100) / 100,
            mobStr: fmt(mobM),
            tabStr: fmt(tabM),
            earStr: fmt(earM),
            remark: bio.screenRemark || bio.generalRemark || '-',
            lust: bio.lustControl || '-',
            selfCtrl: bio.selfControl || '-',
            sleep: bio.sleepHours || '-'
        };
    });

    const rawDevMin = totalMobMin + totalTabMin + totalEarMin;
    const hasDevTime = rawDevMin > 0;
    const pMob = hasDevTime ? Math.round((totalMobMin / rawDevMin) * 100) : 0;
    const pTab = hasDevTime ? Math.round((totalTabMin / rawDevMin) * 100) : 0;
    const pEar = hasDevTime ? Math.max(0, 100 - (pMob + pTab)) : 0;
    const devPieGrad = hasDevTime
        ? `conic-gradient(#283593 0% ${pMob}%, #0F7B55 ${pMob}% ${pMob + pTab}%, #5B21B6 ${pMob + pTab}% 100%)`
        : '#E2E8F0';
    const fmtTot = m => `${Math.floor(m / 60)}h ${m % 60}m`;
    const shortLabels = rows.map(r => r.ds.slice(8) + ' ' + MONTH_NAMES[parseInt(r.ds.slice(5, 7)) - 1].slice(0, 3));
    const mobStockSvg = buildStockMarketSVG(rows.map(r => r.mobHrDec), shortLabels, '#B42338', 'rgba(180, 35, 56, 0.11)', 'h');

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div style="display:flex; gap:8px;">
                <button type="button" class="btn ${screenStatsRange === 'weekly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openScreenTimeStatsModal('weekly')">Last 7 Days</button>
                <button type="button" class="btn ${screenStatsRange === 'monthly' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="openScreenTimeStatsModal('monthly')">${MONTH_NAMES[calMonth]} ${calYear}</button>
            </div>
            <span class="mono-pill" style="color:var(--crimson); border-color:var(--crimson-border); background:var(--crimson-soft);">MOBILE PENALTY: 0% TO -80%</span>
        </div>

        <div class="stats-kpi-grid">
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--indigo);">${fmtTot(totalMobMin)}</div><div class="k-lbl">Total Mobile Screen Time</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--crimson);">-${totalPenDed.toFixed(1)}%</div><div class="k-lbl">Cumulative Penalty Deducted</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--emerald);">${fmtTot(totalTabMin)}</div><div class="k-lbl">Total Tablet Time (0% Pen)</div></div>
            <div class="stats-kpi-card"><div class="k-val" style="color:var(--violet);">${fmtTot(totalEarMin)}</div><div class="k-lbl">Total Earbuds Time (0% Pen)</div></div>
        </div>

        <div class="stock-chart-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <div>
                    <span class="mono-pill">MOBILE SCREEN &amp; PENALTY CURVE</span>
                    <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin-top:3px;">Daily Mobile Hours &amp; Mandate Deductions</h3>
                </div>
                <span class="mono-pill" style="color:var(--crimson);">TOTAL DEDUCTED: -${totalPenDed.toFixed(1)}%</span>
            </div>
            <div class="stock-ticker-strip">
                ${rows.slice(-7).map(r => `<span class="ticker-badge">${formatShortDate(r.ds)}: <b>${r.mobStr}</b> | Pen: <b style="color:var(--crimson);">-${r.pen}%</b> | Net: <b style="color:var(--emerald);">${r.netE}%</b></span>`).join('')}
            </div>
            ${mobStockSvg}
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:14px; margin-bottom:16px;">
            <div class="pie-card-fixed">
                <div class="pie-ring-visual" style="background:${devPieGrad};">
                    <div style="width:82px; height:82px; border-radius:50%; background:#FFFFFF; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:0.7rem; font-weight:800; text-align:center;">
                        <span>Devices</span>
                        <span style="font-size:0.62rem; color:var(--text-secondary);">${fmtTot(rawDevMin)}</span>
                    </div>
                </div>
                <div style="flex:1; font-size:0.78rem; font-weight:700; display:flex; flex-direction:column; gap:5px;">
                    <span class="mono-pill">DEVICE SHARE PIE</span>
                    <div><span style="color:#283593;">●</span> Mobile: <b>${pMob}%</b> (${fmtTot(totalMobMin)})</div>
                    <div><span style="color:#0F7B55;">●</span> Tablet: <b>${pTab}%</b> (${fmtTot(totalTabMin)})</div>
                    <div><span style="color:#5B21B6;">●</span> Earbuds: <b>${pEar}%</b> (${fmtTot(totalEarMin)})</div>
                </div>
            </div>

            <div class="surface-card">
                <div style="font-size:0.78rem; font-weight:800; color:var(--crimson); margin-bottom:8px;">CONSTITUTIONAL MOBILE PENALTY SLABS</div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; font-size:0.72rem; font-weight:700;">
                    ${MOBILE_PENALTY_TIERS.map(pt => `
                        <div style="padding:4px 7px; background:var(--bg-subtle); border-radius:6px; border:1px solid var(--border-light); display:flex; justify-content:space-between;">
                            <span>${escHtml(pt.label.split('→')[0])}</span>
                            <b style="color:${pt.penalty > 0 ? 'var(--crimson)' : 'var(--emerald)'};">${pt.penalty > 0 ? '-' + pt.penalty + '%' : '0%'}</b>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <h3 class="section-heading" style="margin-bottom:8px;">Daily Device Usage, Self-Control &amp; Penalty Matrix</h3>
        <div class="stats-table-wrapper">
            <table class="stats-box-table">
                <thead>
                    <tr>
                        <th>Date</th><th>Mobile</th><th>Penalty</th><th>Earned %</th><th>Net %</th>
                        <th>Tablet</th><th>Earbuds</th><th>Self Ctrl</th><th>Lust Ctrl</th><th>Sleep</th><th>Remark</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(r => `
                        <tr>
                            <td style="font-weight:800;">${formatShortDate(r.ds)}</td>
                            <td style="color:var(--indigo); font-weight:700;">${r.mobStr}</td>
                            <td style="color:var(--crimson); font-weight:800;">${r.pen > 0 ? '-' + r.pen + '%' : '0%'}</td>
                            <td>${r.rawE}%</td>
                            <td style="font-weight:800; color:var(--emerald);">${r.netE}%</td>
                            <td>${r.tabStr}</td>
                            <td>${r.earStr}</td>
                            <td style="color:${r.selfCtrl === 'YES' ? 'var(--emerald)' : 'var(--crimson)'}; font-weight:700;">${escHtml(r.selfCtrl)}</td>
                            <td style="color:${r.lust === 'YES' ? 'var(--emerald)' : 'var(--crimson)'}; font-weight:700;">${escHtml(r.lust)}</td>
                            <td>${escHtml(r.sleep)}</td>
                            <td style="max-width:160px; overflow:hidden; text-overflow:ellipsis;" title="${escHtml(r.remark)}">${escHtml(r.remark)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}
