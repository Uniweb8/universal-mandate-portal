/* ==========================================================================
   js/views/customizer-reportcard.js — Universal Module & Subject Customizer
   (#11) & 1-Click Monthly Executive A4 Report Card (#13)
   ========================================================================== */

let draftCustomSchema = [];

function openModuleCustomizerModal() {
    draftCustomSchema = JSON.parse(JSON.stringify(getActiveMandateSchema()));
    renderModuleCustomizerEditor();
    openOverlay('module-customizer-overlay');
}

function applySchemaPresetToDraft(presetKey) {
    const preset = UNIVERSAL_SCHEMA_PRESETS[presetKey];
    if (!preset) return;
    const built = typeof preset.build === 'function' ? preset.build() : preset.schema;
    if (!Array.isArray(built)) return;
    draftCustomSchema = JSON.parse(JSON.stringify(built));
    if (!portalDB.settings) portalDB.settings = { strictMode: false, activePreset: presetKey };
    portalDB.settings.activePreset = presetKey;
    renderModuleCustomizerEditor();
    showToast(`Loaded Preset: ${preset.name || preset.label} (Click Save to Apply)`);
}

function getDraftTotalWeight() {
    const sum = draftCustomSchema.reduce((acc, u) => acc + (parseFloat(u.weight) || 0), 0);
    return Math.round(sum * 100) / 100;
}

function updateDraftModuleField(idx, field, val) {
    const u = draftCustomSchema[idx];
    if (!u) return;
    if (field === 'weight') {
        const num = Math.max(0.5, Math.min(80, parseFloat(val) || 0));
        u.weight = Math.round(num * 100) / 100;
        rebalanceUnitSubItemsWeight(u);
        updateCustomizerSumBadge();
    } else {
        u[field] = val;
    }
}

function rebalanceUnitSubItemsWeight(unit) {
    if (unit.type === 'objective_split') {
        const allItems = [...(unit.primaryItems || []), ...(unit.mainItems || [])];
        if (allItems.length === 0) return;
        const oldSum = allItems.reduce((a, s) => a + (parseFloat(s.weight) || 0), 0);
        const target = parseFloat(unit.weight) || 0;
        let running = 0;
        allItems.forEach((s, i) => {
            if (i === allItems.length - 1) {
                s.weight = Math.max(0.25, Math.round((target - running) * 100) / 100);
            } else {
                const scaled = Math.max(0.25, Math.round(((s.weight / Math.max(0.1, oldSum)) * target) * 100) / 100);
                s.weight = scaled;
                running += scaled;
            }
        });
        return;
    }
    if (unit.type !== 'subitems_with_topics' || !Array.isArray(unit.subItems) || unit.subItems.length === 0) return;
    const oldSum = unit.subItems.reduce((a, s) => a + (parseFloat(s.weight) || 0), 0);
    const target = parseFloat(unit.weight) || 0;
    if (oldSum <= 0 || target <= 0) {
        const each = Math.round((target / unit.subItems.length) * 100) / 100;
        unit.subItems.forEach((s, i) => {
            s.weight = (i === unit.subItems.length - 1)
                ? Math.round((target - each * (unit.subItems.length - 1)) * 100) / 100
                : each;
        });
        return;
    }
    let running = 0;
    unit.subItems.forEach((s, i) => {
        if (i === unit.subItems.length - 1) {
            s.weight = Math.max(0.25, Math.round((target - running) * 100) / 100);
        } else {
            const scaled = Math.max(0.25, Math.round(((s.weight / oldSum) * target) * 100) / 100);
            s.weight = scaled;
            running += scaled;
        }
    });
}

function autoBalanceDraftSchemaTo100() {
    const total = getDraftTotalWeight();
    if (Math.abs(total - 100) < 0.01) {
        showToast('Already balanced at 100.00% ✓');
        return;
    }
    const diff = Math.round((100 - total) * 100) / 100;
    const adjustableIdx = draftCustomSchema.findIndex(u => u.type !== 'exercise_complex');
    if (adjustableIdx === -1) {
        showToast('No adjustable study module found to auto-balance.');
        return;
    }
    const targetUnit = draftCustomSchema[adjustableIdx];
    const newW = Math.round((targetUnit.weight + diff) * 100) / 100;
    if (newW < 1) {
        showToast('Difference too large for a single module — please adjust weights manually.');
        return;
    }
    targetUnit.weight = newW;
    rebalanceUnitSubItemsWeight(targetUnit);
    renderModuleCustomizerEditor();
    showToast(`Auto-balanced "${targetUnit.title}" to ${newW}% (Total: 100.00%)`);
}

function addNewCustomStudyModule() {
    if (typeof STUDY_MODULES_LOCKED !== 'undefined' && STUDY_MODULES_LOCKED) {
        showToast('Locked: No additional study modules can be added (1 Supplementary + 5 Study Modules fixed at 100%).');
        return;
    }
    const nextNum = draftCustomSchema.length + 1;
    const uid = 'custom_mod_' + Date.now();
    draftCustomSchema.push({
        id: uid,
        codeLabel: `UNIT ${nextNum}`,
        title: `Custom Study Module ${nextNum}`,
        subtitle: 'Custom Subject / Deep Practice',
        weight: 5.0,
        type: 'direct_topic',
        topicPlaceholder: 'Enter Custom Module Topic...'
    });
    renderModuleCustomizerEditor();
    showToast('Added Custom Module — adjust weights so total equals 100.00%');
}

function removeDraftCustomModule(idx) {
    if (typeof STUDY_MODULES_LOCKED !== 'undefined' && STUDY_MODULES_LOCKED) {
        showToast('Locked: Core modules cannot be deleted (1 Supplementary + 5 Study Modules constitutionally fixed at 100%).');
        return;
    }
    const u = draftCustomSchema[idx];
    if (!u) return;
    if (u.type === 'exercise_complex') {
        showToast('Core Exercise & Conditioning module cannot be deleted.');
        return;
    }
    draftCustomSchema.splice(idx, 1);
    draftCustomSchema.forEach((m, i) => { m.codeLabel = `UNIT ${i + 1}`; });
    renderModuleCustomizerEditor();
}

function updateCustomizerSumBadge() {
    const total = getDraftTotalWeight();
    const isExact = Math.abs(total - 100) < 0.01;
    const badge = document.getElementById('customizer-total-badge');
    if (badge) {
        badge.textContent = isExact
            ? `Total Weightage: 100.00% ✓ Ready to Save`
            : `Total Weightage: ${total}% (Need ${total < 100 ? '+' : ''}${Math.round((100 - total) * 100) / 100}%)`;
        badge.style.background = isExact ? 'var(--emerald-soft)' : 'var(--crimson-soft)';
        badge.style.color = isExact ? 'var(--emerald)' : 'var(--crimson)';
        badge.style.borderColor = isExact ? 'var(--emerald-border)' : 'var(--crimson-border)';
    }
}

function renderModuleCustomizerEditor() {
    const mount = document.getElementById('module-customizer-container');
    if (!mount) return;
    const activePreset = (portalDB.settings && portalDB.settings.activePreset) || 'upsc_default';
    const total = getDraftTotalWeight();
    const isExact = Math.abs(total - 100) < 0.01;

    mount.innerHTML = `
        <div class="surface-card" style="margin-bottom:14px; background:linear-gradient(135deg, #EEF2FF, #F5F3FF); border-color:var(--indigo-border);">
            <div class="field-label" style="color:var(--indigo); margin-bottom:8px;">1. Choose a Universal Preset (Auto-100%)</div>
            <div class="chip-row">
                ${Object.keys(UNIVERSAL_SCHEMA_PRESETS).map(key => {
                    const p = UNIVERSAL_SCHEMA_PRESETS[key];
                    const pLabel = p.name || p.label || key;
                    return `
                        <button type="button" class="select-chip ${activePreset === key ? 'active' : ''}"
                            onclick="applySchemaPresetToDraft('${key}')">${escHtml(pLabel)}</button>
                    `;
                }).join('')}
            </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <span id="customizer-total-badge" class="mono-pill" style="background:${isExact ? 'var(--emerald-soft)' : 'var(--crimson-soft)'}; color:${isExact ? 'var(--emerald)' : 'var(--crimson)'}; border-color:${isExact ? 'var(--emerald-border)' : 'var(--crimson-border)'};">
                ${isExact ? 'Total Weightage: 100.00% ✓ Ready to Save' : `Total Weightage: ${total}% (Need ${total < 100 ? '+' : ''}${Math.round((100 - total) * 100) / 100}%)`}
            </span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" disabled title="Locked: 1 Supplementary + 5 Study Modules (100% Fixed)">
                    <span class="material-symbols-outlined">lock</span> Add Module (Locked)
                </button>
                <button type="button" class="btn btn-danger-outline btn-sm" onclick="resetCustomSchemaToDefault()">
                    Reset Default
                </button>
            </div>
        </div>

        <div class="customizer-modules-list">
            ${draftCustomSchema.map((u, idx) => {
                const weightLocked = (u.type === 'exercise_complex');
                return `
                <div class="customizer-row">
                    <div class="cr-code">${escHtml(u.codeLabel)}</div>
                    <div class="cr-fields">
                        <input type="text" class="form-input" value="${escHtml(u.title)}" placeholder="Module Title"
                            oninput="updateDraftModuleField(${idx}, 'title', this.value)">
                        <input type="text" class="form-input" value="${escHtml(u.subtitle)}" placeholder="Subtitle / Focus"
                            oninput="updateDraftModuleField(${idx}, 'subtitle', this.value)">
                    </div>
                    <div class="cr-weight">
                        <input type="number" step="0.25" min="0.5" max="80" class="form-input text-center"
                            value="${u.weight}" ${weightLocked ? 'disabled title="Complex telemetry module weight is fixed"' : ''}
                            oninput="updateDraftModuleField(${idx}, 'weight', this.value)">
                        <span class="cr-pct-sym">%</span>
                    </div>
                    ${u.type !== 'exercise_complex' ? `
                        <button type="button" class="btn btn-danger-outline btn-sm" onclick="removeDraftCustomModule(${idx})" title="Remove Module">
                            <span class="material-symbols-outlined">delete</span>
                        </button>
                    ` : `<span class="mono-pill" style="font-size:0.65rem;">CORE</span>`}
                </div>`;
            }).join('')}
        </div>

        <button type="button" class="btn btn-primary btn-block" style="margin-top:16px;" onclick="saveCustomMandateSchema()">
            <span class="material-symbols-outlined">save</span> Save &amp; Activate Custom Module Blueprint
        </button>
    `;
}

function saveCustomMandateSchema() {
    const total = getDraftTotalWeight();
    if (Math.abs(total - 100) >= 0.05) {
        showToast(`Total weightage is ${total}%. Please adjust or click Auto-Balance so total = 100.00%.`);
        return;
    }
    draftCustomSchema.forEach((u, i) => {
        u.codeLabel = `UNIT ${i + 1}`;
        rebalanceUnitSubItemsWeight(u);
    });
    portalDB.customSchema = JSON.parse(JSON.stringify(draftCustomSchema));
    saveDB(false);
    closeOverlay('module-customizer-overlay');
    if (typeof populateStudyTimerModuleSelect === 'function') populateStudyTimerModuleSelect();
    renderTab(currentTab, true);
    showToast('Universal Module Blueprint Saved & Activated ✓');
}

function resetCustomSchemaToDefault() {
    portalDB.customSchema = null;
    if (!portalDB.settings) portalDB.settings = { strictMode: false, activePreset: 'upsc_default' };
    portalDB.settings.activePreset = 'upsc_default';
    draftCustomSchema = JSON.parse(JSON.stringify(MANDATE_SCHEMA));
    saveDB(false);
    renderModuleCustomizerEditor();
    if (typeof populateStudyTimerModuleSelect === 'function') populateStudyTimerModuleSelect();
    showToast('Restored Default 1 Supplementary + 5 Study Standard');
}

/* ==========================================================================
   1-CLICK MONTHLY EXECUTIVE A4 REPORT CARD (#13)
   ========================================================================== */
function openMonthlyExecutiveReportCard() {
    const container = document.getElementById('monthly-reportcard-container');
    if (!container) return;

    const monthName = new Date(calYear, calMonth, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const ymPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const schema = getActiveMandateSchema();

    let activeDays = 0, passedDays = 0, sumNet = 0, goldStars = 0, silverStars = 0, fireStars = 0, whiteStars = 0;
    let peakScore = 0, peakDate = '-', totalRunKm = 0, best16 = Infinity, best5k = Infinity;
    let sleepSum = 0, sleepCnt = 0, awTotalQs = 0;
    const moduleSums = {};
    schema.forEach(u => { moduleSums[u.id] = 0; });

    for (let day = 1; day <= daysInMonth; day++) {
        const ds = `${ymPrefix}-${String(day).padStart(2, '0')}`;
        const rep = portalDB.reports[ds];
        if (!rep) continue;
        const net = calculateReportPercentage(ds);
        const comp = evaluateMandatoryCompliance(ds);
        const touched = hasDayBeenTouched(ds);
        if (touched || net > 0) {
            activeDays++;
            if (comp.isDayPassed) passedDays++;
            sumNet += net;
            goldStars += getStarsForPercentage(net, ds);
            silverStars += getDayBoxingSilverStar(ds);
            fireStars += typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(ds) : 0;
            whiteStars += typeof getDayWhiteStar === 'function' ? getDayWhiteStar(ds) : 0;
            if (net >= peakScore) { peakScore = net; peakDate = formatDisplayDate(ds); }
            schema.forEach(u => {
                const earned = getUnitEarnedPercentage(rep, u, ds);
                moduleSums[u.id] += (earned / Math.max(0.1, u.weight)) * 100;
            });
            const rd = rep.runningData || {};
            totalRunKm += parseFloat(rd.runKm || rd.totalRunDistanceKm) || 0;
            const s16 = (parseInt(rd.run16KmMin) || 0) * 60 + (parseInt(rd.run16KmSec) || 0);
            if (s16 > 0 && s16 < best16) best16 = s16;
            const s5k = (parseInt(rd.run5KmMin) || 0) * 60 + (parseInt(rd.run5KmSec) || 0);
            if (s5k > 0 && s5k < best5k) best5k = s5k;
            const sl = parseFloat(rep.bioAudit && rep.bioAudit.sleepHours);
            if (!isNaN(sl) && sl > 0) { sleepSum += sl; sleepCnt++; }
            awTotalQs += (rep.answerWriting && rep.answerWriting.questionCount) || 0;
        }
    }

    const meanNet = activeDays > 0 ? Math.round((sumNet / activeDays) * 10) / 10 : 0;
    const avgSleep = sleepCnt > 0 ? (sleepSum / sleepCnt).toFixed(1) + ' Hrs' : 'N/A';
    const shieldsUsed = getMonthlyFreezeCount(ymPrefix);
    const dwMonthMin = (portalDB.studySessions || [])
        .filter(s => s.date && s.date.startsWith(ymPrefix))
        .reduce((a, s) => a + (s.durationSec ? Math.round(s.durationSec / 60) : (s.minutes || 0)), 0);

    const grade = meanNet >= 95 ? 'S+ (Sovereign Elite)'
        : (meanNet >= 85 ? 'A+ (High Command)'
        : (meanNet >= 70 ? 'A (Consistent)'
        : (meanNet >= 50 ? 'B (Developing)' : 'C (Calibration Needed)')));

    const modStats = schema.map(u => ({
        title: u.title,
        weight: u.weight,
        avgPct: activeDays > 0 ? Math.round(moduleSums[u.id] / activeDays) : 0
    }));
    const sortedMods = [...modStats].sort((a, b) => b.avgPct - a.avgPct);
    const strongest = sortedMods[0] || { title: '-', avgPct: 0 };
    const weakest = sortedMods[sortedMods.length - 1] || { title: '-', avgPct: 0 };

    const insights = (typeof computeBehavioralInsights === 'function') ? computeBehavioralInsights() : [];
    const monthWins = (portalDB.victoryLedger || []).filter(v => v.date && v.date.startsWith(ymPrefix)).slice(0, 5);
    const fmtSplit = (sec) => (sec === Infinity) ? '—' : `${Math.floor(sec / 60)}m ${sec % 60}s`;

    container.innerHTML = `
        <div class="a4-paper">
            <div class="a4-header">
                <img src="assets/state-emblem-india.svg" alt="State Emblem of India" style="width:48px; height:48px; object-fit:contain; margin-bottom:6px;">
                <div class="mono-pill pill-gold">UNIVERSAL MANDATE PORTAL • MONTHLY EXECUTIVE DOSSIER</div>
                <h1>${escHtml(monthName)} Performance Report Card</h1>
                <p style="font-size:0.82rem; color:var(--text-secondary); margin-top:4px; font-weight:700;">
                    Overall Grade: <strong style="color:var(--emerald);">${escHtml(grade)}</strong> &nbsp;•&nbsp;
                    Active Streak: <strong>${calculateActiveStreak()} Days</strong> &nbsp;•&nbsp;
                    Mandate Points: <strong>${calculateAvailableMandatePoints()} Pts</strong>
                </p>
            </div>

            <div class="rc-kpi-grid">
                <div class="rc-kpi"><span class="rc-lbl">Mandatory Passed Days</span><span class="rc-val" style="color:var(--emerald);">${passedDays} / ${daysInMonth}</span><small>Logged: ${activeDays} Days</small></div>
                <div class="rc-kpi"><span class="rc-lbl">Monthly Mean Score</span><span class="rc-val">${meanNet}%</span></div>
                <div class="rc-kpi"><span class="rc-lbl">Peak Performance</span><span class="rc-val">${peakScore}%</span><small>${escHtml(peakDate)}</small></div>
                <div class="rc-kpi"><span class="rc-lbl">Stars Earned</span><span class="rc-val">★ ${goldStars} &nbsp;|&nbsp; 🥈 ${silverStars} &nbsp;|&nbsp; 🔥 ${fireStars} &nbsp;|&nbsp; ${typeof buildWhiteStarLogoSvg === 'function' ? buildWhiteStarLogoSvg(15, true) : '✦'} ${whiteStars}</span></div>
                <div class="rc-kpi"><span class="rc-lbl">Total Running</span><span class="rc-val">${totalRunKm.toFixed(1)} KM</span><small>1.6K: ${fmtSplit(best16)} • 5K: ${fmtSplit(best5k)}</small></div>
                <div class="rc-kpi"><span class="rc-lbl">Answer Writing</span><span class="rc-val">${awTotalQs} Questions</span><small>Timer: ${Math.floor(dwMonthMin / 60)}h ${dwMonthMin % 60}m</small></div>
                <div class="rc-kpi"><span class="rc-lbl">Average Sleep</span><span class="rc-val">${avgSleep}</span><small>0% Screen Penalty</small></div>
                <div class="rc-kpi"><span class="rc-lbl">Sick / Travel Shields</span><span class="rc-val">🛡️ ${shieldsUsed} / 2</span></div>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:10px; margin:14px 0;">
                <div style="background:var(--emerald-soft); border:1px solid var(--emerald-border); border-radius:10px; padding:11px 13px;">
                    <div class="field-label" style="color:var(--emerald);">Strongest Module</div>
                    <div style="font-weight:800; color:var(--navy);">${escHtml(strongest.title)} (${strongest.avgPct}% avg)</div>
                </div>
                <div style="background:var(--crimson-soft); border:1px solid var(--crimson-border); border-radius:10px; padding:11px 13px;">
                    <div class="field-label" style="color:var(--crimson);">Primary Improvement Focus</div>
                    <div style="font-weight:800; color:var(--navy);">${escHtml(weakest.title)} (${weakest.avgPct}% avg)</div>
                </div>
            </div>

            <div class="field-label" style="margin-top:14px;">Active Modules Monthly Mastery Breakdown</div>
            <div style="display:grid; gap:7px; margin-bottom:16px;">
                ${modStats.map(m => `
                    <div style="display:grid; grid-template-columns:190px 1fr 56px; align-items:center; gap:10px; font-size:0.78rem;">
                        <span style="font-weight:700; color:var(--navy);">${escHtml(m.title)} (${m.weight}%)</span>
                        <div style="height:8px; background:var(--bg-muted); border-radius:99px; overflow:hidden;">
                            <div style="height:100%; width:${m.avgPct}%; background:linear-gradient(90deg, #4F46E5, #10B981); border-radius:99px;"></div>
                        </div>
                        <strong style="text-align:right; color:var(--indigo);">${m.avgPct}%</strong>
                    </div>
                `).join('')}
            </div>

            <div class="field-label">Personal Behavioral Mirror &amp; Correlations</div>
            <div style="display:grid; gap:7px; margin-bottom:16px;">
                ${insights.map(ins => `
                    <div style="padding:8px 11px; border:1px solid var(--border-light); border-radius:8px; background:var(--bg-subtle); font-size:0.78rem;">
                        <strong style="color:var(--navy);">${escHtml(ins.title)}:</strong> ${escHtml(ins.text || ins.detail || '')}
                    </div>
                `).join('')}
            </div>

            ${monthWins.length > 0 ? `
                <div class="field-label">Recorded Monthly Victories</div>
                <div style="display:grid; gap:6px;">
                    ${monthWins.map(w => `
                        <div style="padding:7px 10px; border-left:3px solid var(--emerald); background:var(--emerald-soft); border-radius:6px; font-size:0.78rem;">
                            <strong>[${escHtml(w.date)}]</strong> ${escHtml(w.win)} <small style="color:var(--emerald);">(${w.score}%)</small>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;

    openOverlay('monthly-reportcard-overlay');
}
