/* ==========================================================================
   js/views/weekly-report.js — 7-Day Report & 10-Module Mastery Radar
   ========================================================================== */

async function renderWeeklyReport(container) {
    await mountViewTemplate(container, 'weekly-report.html');

    const days = [];
    let totalCompleted = 0;
    const now = new Date();

    for (let i = 0; i < 7; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const rawPct = calculateRawReportPercentage(ds);
        const penPct = calculateMobileScreenPenalty(ds);
        const pct = calculateReportPercentage(ds);
        const incomplete = Math.max(0, Math.round((100 - pct) * 100) / 100);
        const rep = portalDB.reports[ds];
        totalCompleted += pct;
        days.push({
            dateStr: ds,
            display: formatDisplayDate(ds),
            rawPct,
            penPct,
            pct,
            incomplete,
            instruction: rep && rep.instruction ? rep.instruction : 'No directive recorded'
        });
    }

    const avgCompleted = (totalCompleted / 7).toFixed(1);
    const avgIncomplete = (100 - parseFloat(avgCompleted)).toFixed(1);

    const avgEl = document.getElementById('weekly-avg-completed');
    const defEl = document.getElementById('weekly-avg-deficit');
    if (avgEl) avgEl.textContent = `${avgCompleted}%`;
    if (defEl) defEl.textContent = `${avgIncomplete}%`;

    const radarGrid = document.getElementById('weekly-unit-radar-grid');
    if (radarGrid) {
        const schema = getActiveMandateSchema();
        const barColors = ['#059669', '#0284C7', '#4F46E5', '#7C3AED', '#D97706', '#DB2777', '#0D9488', '#6D28D9', '#EA580C', '#2563EB'];
        radarGrid.innerHTML = schema.map((u, idx) => {
            let sumEarned = 0;
            for (let i = 0; i < 7; i++) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
                const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                const earned = getUnitEarnedPercentage(portalDB.reports[ds], u);
                sumEarned += (earned / Math.max(0.1, u.weight)) * 100;
            }
            const unitAvgPct = Math.round(sumEarned / 7);
            const col = barColors[idx % barColors.length];
            return `
                <div class="radar-unit-tile">
                    <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:800; margin-bottom:5px;">
                        <span>${escHtml(u.title)} (${u.weight}%)</span>
                        <span style="color:${col};">${unitAvgPct}%</span>
                    </div>
                    <div style="width:100%; height:7px; background:#E2E8F0; border-radius:99px; overflow:hidden;">
                        <div style="height:100%; width:${unitAvgPct}%; background:${col}; border-radius:99px;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const dwWeek = getDeepWorkStats('weekly');
    const daysList = document.getElementById('weekly-days-list');
    if (daysList) {
        const dwCard = `
            <div class="surface-card" style="margin-bottom:8px; background:linear-gradient(135deg, #EEF2FF, #F5F3FF); border-color:#C4B5FD;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <div>
                        <span class="mono-pill" style="background:#FFFFFF; color:var(--indigo);">7-DAY DEEP-WORK STUDY TIMER LOG</span>
                        <div style="font-size:0.9rem; font-weight:800; color:var(--navy); margin-top:4px;">
                            Total Focused Time: ${formatSecToHMS(dwWeek.totalSec)} (${dwWeek.sessionCount} Sessions)
                        </div>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" onclick="openTimerModal()">+ Start Study Session</button>
                </div>
                ${dwWeek.breakdown.length > 0 ? `
                    <div class="chip-row" style="margin-top:8px;">
                        ${dwWeek.breakdown.map(b => `<span class="select-chip" style="background:#FFFFFF;">${escHtml(b.title)}: <b>${formatSecToHMS(b.durationSec)}</b></span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
        daysList.innerHTML = dwCard + days.map(d => `
            <div class="weekly-day-row" onclick="openDailyReportModal('${d.dateStr}')">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <div>
                        <strong style="font-size:0.9rem; color:var(--navy);">${d.display}</strong>
                        ${d.dateStr === TODAY_STR ? `<span class="mono-pill pill-gold" style="margin-left:6px;">TODAY</span>` : ''}
                        <div style="font-size:0.77rem; color:var(--text-secondary); margin-top:2px;">Directive: ${escHtml(d.instruction)}</div>
                    </div>
                    <div style="text-align:right;">
                        <span style="font-family:var(--font-mono); font-size:0.96rem; font-weight:800; color:var(--emerald);">Net: ${d.pct}%</span>
                        <div style="font-family:var(--font-mono); font-size:0.7rem; color:${d.penPct > 0 ? 'var(--crimson)' : 'var(--text-secondary)'};">
                            Earned: ${d.rawPct}%${d.penPct > 0 ? ` | Penalty: -${d.penPct}%` : ''} | Deficit: ${d.incomplete}%
                        </div>
                    </div>
                </div>
                <div class="weekly-progress-track">
                    <div class="weekly-progress-fill" style="width:${d.pct}%;"></div>
                </div>
            </div>
        `).join('');
    }
}
