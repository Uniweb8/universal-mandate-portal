/* ==========================================================================
   js/views/reward-views.js — Badges & Stars Usage Modal, Statistics,
   Reward Rules & Regulation Panel, and 3-Step Carry Forward Ledger Modal
   ========================================================================== */

let activeBadgesUsageTab = 'use'; // 'use' | 'stats' | 'rules'
let cfWizardState = { step: 1, fire: 0, gold: 0, silver: 0 };

function openBadgesUsageModal(tab = 'use') {
    activeBadgesUsageTab = tab;
    const container = document.getElementById('badges-usage-container');
    if (container) renderBadgesUsageContent(container);
    openOverlay('badges-usage-overlay');
}

function switchBadgesUsageTab(tab) {
    activeBadgesUsageTab = tab;
    const container = document.getElementById('badges-usage-container');
    if (container) renderBadgesUsageContent(container);
}

function handleUseFireBypassClick(dateStr, subId) {
    const elig = getFireBypassEligibility(dateStr, subId);
    if (!elig.ok) {
        showToast(elig.reason);
        return;
    }
    const ok = window.confirm(
        `EMERGENCY BYPASS CONFIRMATION\n\n` +
        `Spend 6 Fire Badges (🔥) to bypass "${elig.sub.name}" (+${elig.sub.weight}%) for ${formatDisplayDate(dateStr)}?\n\n` +
        `• Triggers 5-day Fire Badge cooldown.\n` +
        `• Uses 1 of 3 monthly Fire Badge slots.\n` +
        `• Use only in genuine emergencies.`
    );
    if (!ok) return;
    if (executeFireBypass(dateStr, subId)) {
        const container = document.getElementById('badges-usage-container');
        if (container) renderBadgesUsageContent(container);
        if (typeof currentTab !== 'undefined' && currentTab === 'monthly' && typeof renderMonthlyReport === 'function') {
            renderMonthlyReport(document.getElementById('main-content'));
        }
        if (typeof updateHeaderBadge === 'function') updateHeaderBadge();
    }
}

function handleUseStarBypassClick(dateStr, unitId) {
    const elig = getStarBypassEligibility(dateStr, unitId);
    if (!elig.ok) {
        showToast(elig.reason);
        return;
    }
    const costTxt = elig.costSilver > 0
        ? `${elig.costGold} Golden Stars (★) + ${elig.costSilver} Silver Medals (🥈)`
        : `${elig.costGold} Golden Stars (★)`;
    const ok = window.confirm(
        `EMERGENCY MODULE BYPASS CONFIRMATION\n\n` +
        `Spend ${costTxt} to bypass "${elig.unit.title}" (+${elig.unit.weight}%) for ${formatDisplayDate(dateStr)}?\n\n` +
        `• Triggers 5-day Star/Medal cooldown.\n` +
        `• Uses 1 of 3 monthly Star/Medal slots.\n` +
        `• Use only in genuine emergencies.`
    );
    if (!ok) return;
    if (executeStarBypass(dateStr, unitId)) {
        const container = document.getElementById('badges-usage-container');
        if (container) renderBadgesUsageContent(container);
        if (typeof currentTab !== 'undefined' && currentTab === 'monthly' && typeof renderMonthlyReport === 'function') {
            renderMonthlyReport(document.getElementById('main-content'));
        }
        if (typeof updateHeaderBadge === 'function') updateHeaderBadge();
    }
}

function renderBadgesUsageContent(container) {
    TODAY_STR = getRealTodayStr();
    const ym = TODAY_STR.slice(0, 7);
    const wallet = getThisMonthWallet(ym);
    const rep = ensureReportStructure(portalDB.reports[TODAY_STR] || createBlankReport(''));
    const schema = getActiveMandateSchema();
    const exUnit = schema.find(u => u.type === 'exercise_complex');
    const studyUnits = schema.filter(u => u.group === 'study');
    const fireWinOpen = isFireBypassTimeWindowOpen();

    const tabsHtml = `
        <div class="rew-modal-tabs">
            <button type="button" class="dra-tab-btn ${activeBadgesUsageTab === 'use' ? 'active' : ''}" onclick="switchBadgesUsageTab('use')">
                <span class="material-symbols-outlined">redeem</span> Use Badges &amp; Stars
            </button>
            <button type="button" class="dra-tab-btn ${activeBadgesUsageTab === 'stats' ? 'active' : ''}" onclick="switchBadgesUsageTab('stats')">
                <span class="material-symbols-outlined">analytics</span> Statistics
            </button>
            <button type="button" class="dra-tab-btn ${activeBadgesUsageTab === 'rules' ? 'active' : ''}" onclick="switchBadgesUsageTab('rules')">
                <span class="material-symbols-outlined">gavel</span> Rules &amp; Regulation
            </button>
        </div>
    `;

    if (activeBadgesUsageTab === 'use') {
        container.innerHTML = `
            ${tabsHtml}

            <div class="rew-emergency-note">
                <span class="material-symbols-outlined">warning</span>
                <div>
                    <strong>Emergency-Only Reward Feature:</strong> Use Fire Badges (🔥), Golden Stars (★), and Silver Medals (🥈) <strong>only during genuine emergencies or unavoidable circumstances</strong>. Daily self-discipline remains the primary goal.
                </div>
            </div>

            <!-- WALLET SUMMARY STRIP -->
            <div class="rew-wallet-grid">
                <div class="rew-wallet-card rw-fire">
                    <div class="rw-top"><span>🔥 Fire Badges</span><span class="mono-pill">${wallet.fireUsesThisMonth}/3 Used</span></div>
                    <div class="rw-val">${wallet.available.fire}</div>
                    <div class="rw-sub">Month: ${wallet.ownRemaining.fire} • Carry Active: ${wallet.carryActive.fire}</div>
                    <div class="rw-cool ${wallet.fireCooldown.ready ? 'cool-ok' : 'cool-wait'}">
                        ${wallet.fireCooldown.ready ? '✓ Cooldown Ready (5d Gap OK)' : `⏳ Cooldown: ${wallet.fireCooldown.daysLeft}d left`}
                    </div>
                </div>
                <div class="rew-wallet-card rw-gold">
                    <div class="rw-top"><span>★ Golden Stars</span><span class="mono-pill">${wallet.starUsesThisMonth}/3 Used</span></div>
                    <div class="rw-val">${wallet.available.gold}</div>
                    <div class="rw-sub">Month: ${wallet.ownRemaining.gold} • Carry Active: ${wallet.carryActive.gold}</div>
                    <div class="rw-cool ${wallet.starCooldown.ready ? 'cool-ok' : 'cool-wait'}">
                        ${wallet.starCooldown.ready ? '✓ Cooldown Ready (5d Gap OK)' : `⏳ Cooldown: ${wallet.starCooldown.daysLeft}d left`}
                    </div>
                </div>
                <div class="rew-wallet-card rw-silver">
                    <div class="rw-top"><span>🥈 Silver Medals</span><span class="mono-pill">Combo Currency</span></div>
                    <div class="rw-val">${wallet.available.silver}</div>
                    <div class="rw-sub">Month: ${wallet.ownRemaining.silver} • Carry Active: ${wallet.carryActive.silver}</div>
                    <div class="rw-cool cool-ok">Required: 2 🥈 + 10 ★ for Mandatory P2I</div>
                </div>
            </div>

            <!-- SECTION 1: FIRE BADGES EXERCISE BYPASS -->
            <div class="surface-card" style="margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <div>
                        <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin:0;">1. Exercise &amp; Health Bypass (Cost: 6 Fire Badges 🔥)</h3>
                        <p style="font-size:0.75rem; color:var(--text-secondary); margin:2px 0 0;">Skip any 1 of the 4 Exercise subcategories today (${formatDisplayDate(TODAY_STR)}) with full weightage.</p>
                    </div>
                    <span class="mono-pill ${fireWinOpen ? 'pill-emerald' : 'pill-crimson'}">
                        ${fireWinOpen ? '✓ Window Open (8:00 PM – 12:00 AM)' : '🔒 Locked (Opens 8:00 PM – 12:00 AM)'}
                    </span>
                </div>
                <div class="rew-targets-grid">
                    ${((exUnit && exUnit.subItems) || []).map(sub => {
                        const elig = getFireBypassEligibility(TODAY_STR, sub.id);
                        const isBypassed = rep.rewardBypasses && rep.rewardBypasses.exerciseSubId === sub.id;
                        const isDone = getExerciseSubItemEarnedWeight(rep, sub) >= sub.weight - 0.01;
                        return `
                        <div class="rew-target-card ${isBypassed ? 'rtc-bypassed' : ''}">
                            <div class="rtc-head">
                                <strong>${escHtml(sub.name)}</strong>
                                <span class="mono-pill">${sub.weight}%</span>
                            </div>
                            <div class="rtc-meta">
                                ${isBypassed ? '<span style="color:#EA580C; font-weight:800;">🔥 Bypassed Today</span>' : (isDone ? '<span style="color:var(--emerald); font-weight:700;">✓ Already Completed</span>' : (!elig.ok ? `<span style="color:var(--text-muted);">${escHtml(elig.reason)}</span>` : '<span style="color:var(--emerald); font-weight:700;">Eligible Now</span>'))}
                            </div>
                            <button type="button" class="btn ${elig.ok ? 'btn-gold' : 'btn-outline'} btn-sm" ${elig.ok ? '' : 'disabled'}
                                onclick="handleUseFireBypassClick('${TODAY_STR}', '${sub.id}')">
                                ${isBypassed ? 'Bypassed ✓' : 'Use 6 🔥 Bypass'}
                            </button>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <!-- SECTION 2: GOLDEN STARS & SILVER MEDALS STUDY MODULE BYPASS -->
            <div class="surface-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <div>
                        <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin:0;">2. Study Modules Bypass (10 ★ Normal • 10 ★ + 2 🥈 Mandatory)</h3>
                        <p style="font-size:0.75rem; color:var(--text-secondary); margin:2px 0 0;">Skip any 1 Study Module today (${formatDisplayDate(TODAY_STR)}) with full weightage.</p>
                    </div>
                    <span class="mono-pill pill-gold">Max 1 Study Bypass / Day • 5-Day Cooldown</span>
                </div>
                <div class="rew-targets-grid">
                    ${studyUnits.map(u => {
                        const elig = getStarBypassEligibility(TODAY_STR, u.id);
                        const isBypassed = rep.rewardBypasses && rep.rewardBypasses.studyUnitId === u.id;
                        const isDone = getUnitEarnedPercentage(rep, u) >= u.weight - 0.02;
                        const costBadge = u.mandatory ? '10 ★ + 2 🥈' : '10 ★';
                        return `
                        <div class="rew-target-card ${isBypassed ? 'rtc-bypassed' : ''}">
                            <div class="rtc-head">
                                <strong>${escHtml(u.codeLabel)}. ${escHtml(u.title)}</strong>
                                <span class="mono-pill ${u.mandatory ? 'pill-crimson' : ''}">${u.weight}%${u.mandatory ? ' • MAND' : ''}</span>
                            </div>
                            <div class="rtc-meta">
                                ${isBypassed ? '<span style="color:#EA580C; font-weight:800;">★ Bypassed Today</span>' : (isDone ? '<span style="color:var(--emerald); font-weight:700;">✓ Already Completed</span>' : (!elig.ok ? `<span style="color:var(--text-muted);">${escHtml(elig.reason)}</span>` : `<span style="color:var(--emerald); font-weight:700;">Ready • Cost: ${costBadge}</span>`))}
                            </div>
                            <button type="button" class="btn ${elig.ok ? 'btn-primary' : 'btn-outline'} btn-sm" ${elig.ok ? '' : 'disabled'}
                                onclick="handleUseStarBypassClick('${TODAY_STR}', '${u.id}')">
                                ${isBypassed ? 'Bypassed ✓' : `Use ${costBadge}`}
                            </button>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        `;
        return;
    }

    if (activeBadgesUsageTab === 'stats') {
        const ledger = ensureRewardLedgerStructure();
        const totalFireEarned = calculateTotalFireStars();
        const totalGoldEarned = calculateTotalStarsEarned();
        const totalSilverEarned = calculateTotalSilverStars();
        const totalFireUsed = ledger.usages.reduce((a, u) => a + (u.costFire || 0), 0);
        const totalGoldUsed = ledger.usages.reduce((a, u) => a + (u.costGold || 0), 0);
        const totalSilverUsed = ledger.usages.reduce((a, u) => a + (u.costSilver || 0), 0);
        const vault = getCarryForwardVaultSummary(ym);

        container.innerHTML = `
            ${tabsHtml}
            <div class="stats-kpi-grid" style="margin-bottom:14px;">
                <div class="stats-kpi-card"><div class="k-val" style="color:#EA580C;">${totalFireEarned} 🔥</div><div class="k-lbl">All-Time Fire Earned (Used: ${totalFireUsed})</div></div>
                <div class="stats-kpi-card"><div class="k-val" style="color:#D97706;">${totalGoldEarned} ★</div><div class="k-lbl">All-Time Gold Earned (Used: ${totalGoldUsed})</div></div>
                <div class="stats-kpi-card"><div class="k-val" style="color:#475569;">${totalSilverEarned} 🥈</div><div class="k-lbl">All-Time Silver Earned (Used: ${totalSilverUsed})</div></div>
                <div class="stats-kpi-card"><div class="k-val" style="color:var(--blue);">${wallet.available.fire}🔥 • ${wallet.available.gold}★ • ${wallet.available.silver}🥈</div><div class="k-lbl">Available This Month</div></div>
                <div class="stats-kpi-card"><div class="k-val" style="color:var(--emerald);">${vault.available.fire}🔥 • ${vault.available.gold}★ • ${vault.available.silver}🥈</div><div class="k-lbl">Carry Forward Vault</div></div>
            </div>

            <h3 class="section-heading" style="margin-bottom:8px;">Reward Usage Audit Log (${ledger.usages.length})</h3>
            <div class="stats-table-wrapper" style="margin-bottom:16px;">
                <table class="stats-box-table">
                    <thead>
                        <tr><th>Date</th><th>Category</th><th>Bypassed Target</th><th>Spent</th><th>Source</th></tr>
                    </thead>
                    <tbody>
                        ${ledger.usages.length === 0 ? '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No badges or stars spent yet.</td></tr>' : ledger.usages.map(u => {
                            const spentParts = [];
                            if (u.costFire) spentParts.push(`${u.costFire} 🔥`);
                            if (u.costGold) spentParts.push(`${u.costGold} ★`);
                            if (u.costSilver) spentParts.push(`${u.costSilver} 🥈`);
                            const fc = u.fromCarry || {};
                            const hasCarry = (fc.fire || 0) + (fc.gold || 0) + (fc.silver || 0) > 0;
                            const hasMonth = ((u.fromMonth && ((u.fromMonth.fire || 0) + (u.fromMonth.gold || 0) + (u.fromMonth.silver || 0))) || 0) > 0;
                            const srcLabel = hasCarry && hasMonth ? 'Month + Carry Forward' : (hasCarry ? 'Carry Forward' : 'This Month');
                            return `
                            <tr>
                                <td style="font-weight:700;">${formatShortDate(u.dateStr)}</td>
                                <td><span class="mono-pill">${u.category === 'fire_exercise' ? 'Exercise Bypass' : 'Study Bypass'}</span></td>
                                <td style="font-weight:700; color:var(--navy);">${escHtml(u.targetLabel)}</td>
                                <td style="font-weight:800;">${spentParts.join(' + ')}</td>
                                <td>${srcLabel}</td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>

            <h3 class="section-heading" style="margin-bottom:8px;">Carry Forward Ledger Transfers (${ledger.carryTransfers.length})</h3>
            <div class="stats-table-wrapper">
                <table class="stats-box-table">
                    <thead>
                        <tr><th>Target Month</th><th>Transferred</th><th>Remaining</th><th>Status</th><th>Initiated</th></tr>
                    </thead>
                    <tbody>
                        ${ledger.carryTransfers.length === 0 ? '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No Carry Forward transfers initiated yet.</td></tr>' : ledger.carryTransfers.map(t => `
                            <tr>
                                <td style="font-weight:700;">${escHtml(t.targetYm)}</td>
                                <td>${t.fire}🔥 • ${t.gold}★ • ${t.silver}🥈</td>
                                <td>${t.remainingFire}🔥 • ${t.remainingGold}★ • ${t.remainingSilver}🥈</td>
                                <td><span class="mono-pill">${escHtml(t.status)}</span></td>
                                <td>${new Date(t.initiatedAt).toLocaleString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        return;
    }

    // TAB 3: RULES & REGULATION (Detailed English Specification)
    container.innerHTML = `
        ${tabsHtml}
        ${buildRewardRulesAndRegulationsHtml()}
    `;
}

function buildRewardRulesAndRegulationsHtml() {
    return `
        <div class="rew-emergency-note" style="margin-bottom:14px;">
            <span class="material-symbols-outlined">gpp_maybe</span>
            <div>
                <strong>MANDATORY DISCLAIMER — EMERGENCY USE ONLY:</strong><br>
                This Badges &amp; Stars Reward System exists solely as an emergency safety valve so rare crises do not destroy hard-earned consistency. <strong>Avoid using bypasses for convenience or laziness.</strong> True mastery comes from completing daily physical and study mandates honestly.
            </div>
        </div>

        <div class="rew-rules-grid">
            <div class="rew-rule-card">
                <h4>1. Reward Currencies — How Each Badge &amp; Star Is Earned</h4>
                <ul>
                    <li><strong>Fire Badges (🔥):</strong> Earned by logging <strong>50+ minutes</strong> of <em>Heavy Workout / Gym Full Body Exercise</em> under Running Compensation (grants 4% weightage + 1 Fire Badge 🔥).</li>
                    <li><strong>Golden Stars (★):</strong> Earned from high daily net scores (provided all mandatory gates are passed): <strong>90–93.99% = 1 ★</strong>, <strong>94–98.99% = 2 ★</strong>, <strong>99–100% = 3 ★</strong>.</li>
                    <li><strong>Silver Medals (🥈):</strong> Earned by completing <strong>40+ minutes</strong> of <em>Boxing</em> in Exercise &amp; Health (grants 5% full weightage + 1 Silver Medal 🥈).</li>
                </ul>
            </div>

            <div class="rew-rule-card">
                <h4>2. Exercise &amp; Health Bypass (6 Fire Badges 🔥)</h4>
                <ul>
                    <li><strong>Cost:</strong> <strong>6 Fire Badges (🔥)</strong> per bypass.</li>
                    <li><strong>Eligible Targets:</strong> Any <strong>1 of the 4 Exercise subcategories</strong> (Running 5%, Boxing 5% Mandatory, Meditation 4%, or Self Control 1% Mandatory).</li>
                    <li><strong>Time Window Lock:</strong> Can <strong>only</strong> be activated between <strong>8:00 PM and 12:00 AM</strong> on the current day.</li>
                    <li><strong>Effect:</strong> Awards full subcategory weightage and satisfies mandatory compliance for Boxing or Self Control without completing it physically.</li>
                </ul>
            </div>

            <div class="rew-rule-card">
                <h4>3. Study Module Bypass (Golden Stars ★ &amp; Silver Medals 🥈)</h4>
                <ul>
                    <li><strong>Normal Study Modules (01, 03, 04, 05):</strong> Costs <strong>10 Golden Stars (★)</strong> to skip any 1 module for the day with full weightage.</li>
                    <li><strong>Mandatory Study Module (02. CSE Foundation Class — 25%):</strong> Costs <strong>10 Golden Stars (★) + 2 Silver Medals (🥈)</strong>.</li>
                    <li><strong>Daily Limit:</strong> Maximum <strong>1 Study Module</strong> may be bypassed on a single day.</li>
                </ul>
            </div>

            <div class="rew-rule-card">
                <h4>4. Cooling Period &amp; Monthly Usage Ceilings</h4>
                <ul>
                    <li><strong>5-Day Cooldown Rule:</strong> A minimum <strong>5-day gap</strong> is enforced between two uses of Fire Badges (🔥), and independently between two uses of Golden Stars / Silver Medals (★ + 🥈).</li>
                    <li><strong>Monthly Usage Limit:</strong> Maximum <strong>3 uses per month</strong> for Fire Badges, and maximum <strong>3 uses per month</strong> for Golden Stars / Silver Medals.</li>
                    <li><strong>Future Rewards:</strong> Any upcoming reward tiers added later will follow this exact same Ledger, Cooldown, and Carry Forward framework.</li>
                </ul>
            </div>

            <div class="rew-rule-card" style="grid-column: 1 / -1;">
                <h4>5. Carry Forward Vault, 2-Hour Cooling, 72-Hour Expiry &amp; +48h Extension</h4>
                <ul>
                    <li><strong>Automatic Carry Forward:</strong> Unspent Fire Badges, Golden Stars, and Silver Medals from previous months move into the separate <strong>Carry Forward Badges &amp; Star Reward</strong> vault.</li>
                    <li><strong>Transfer to This Month's Ledger (3-Step Process):</strong> Select desired quantities, review terms &amp; emergency disclaimer, and confirm transfer.</li>
                    <li><strong>2-Hour Cooling Period:</strong> After initiating transfer, badges enter a <strong>2-hour cooling lock</strong> before becoming spendable in the current month's ledger.</li>
                    <li><strong>72-Hour Usage Window &amp; Auto-Dismiss:</strong> Once unlocked, transferred badges must be used within <strong>72 hours</strong> or they are automatically dismissed from the active monthly ledger.</li>
                    <li><strong>Time Extended Request (+48 Hours):</strong> If the 72-hour window expires unused, a popup/button inside Carry Forward lets you submit a <strong>Time Extended Request</strong> once per batch for an additional <strong>48 hours</strong>.</li>
                </ul>
            </div>
        </div>
    `;
}

/* ==========================================================================
   CARRY FORWARD BADGES & STAR REWARD MODAL + 3-STEP TRANSFER WIZARD
   ========================================================================== */
function openCarryForwardModal() {
    cfWizardState = { step: 1, fire: 0, gold: 0, silver: 0 };
    const container = document.getElementById('carry-forward-container');
    if (container) renderCarryForwardContent(container);
    openOverlay('carry-forward-overlay');
}

function setCfWizardStep(step) {
    cfWizardState.step = step;
    const container = document.getElementById('carry-forward-container');
    if (container) renderCarryForwardContent(container);
}

function updateCfWizardQty(key, val, maxVal) {
    const num = Math.max(0, Math.min(maxVal, parseInt(val, 10) || 0));
    cfWizardState[key] = num;
}

function proceedCfStep2() {
    const fEl = document.getElementById('cf-inp-fire');
    const gEl = document.getElementById('cf-inp-gold');
    const sEl = document.getElementById('cf-inp-silver');
    const ym = TODAY_STR.slice(0, 7);
    const vault = getCarryForwardVaultSummary(ym);
    cfWizardState.fire = Math.max(0, Math.min(vault.available.fire, parseInt(fEl ? fEl.value : cfWizardState.fire, 10) || 0));
    cfWizardState.gold = Math.max(0, Math.min(vault.available.gold, parseInt(gEl ? gEl.value : cfWizardState.gold, 10) || 0));
    cfWizardState.silver = Math.max(0, Math.min(vault.available.silver, parseInt(sEl ? sEl.value : cfWizardState.silver, 10) || 0));
    if (cfWizardState.fire + cfWizardState.gold + cfWizardState.silver <= 0) {
        showToast('Enter at least 1 Fire Badge, Golden Star, or Silver Medal to transfer.');
        return;
    }
    setCfWizardStep(2);
}

function submitCfTransferStep3() {
    const ym = TODAY_STR.slice(0, 7);
    const res = initiateCarryForwardTransfer(ym, cfWizardState.fire, cfWizardState.gold, cfWizardState.silver);
    if (!res.ok) {
        showToast(res.reason);
        return;
    }
    cfWizardState = { step: 1, fire: 0, gold: 0, silver: 0 };
    showToast('Transfer Initiated! 2-Hour Cooling Period Started ✓');
    const container = document.getElementById('carry-forward-container');
    if (container) renderCarryForwardContent(container);
}

function handleRequestExtension(transferId) {
    const res = requestCarryForwardTimeExtension(transferId);
    if (!res.ok) {
        showToast(res.reason);
        return;
    }
    showToast('⏳ Time Extended by +48 Hours ✓');
    const container = document.getElementById('carry-forward-container');
    if (container) renderCarryForwardContent(container);
}

function renderCarryForwardContent(container) {
    TODAY_STR = getRealTodayStr();
    const ym = TODAY_STR.slice(0, 7);
    const vault = getCarryForwardVaultSummary(ym);
    const ledger = ensureRewardLedgerStructure();
    const now = Date.now();
    const monthTransfers = ledger.carryTransfers.filter(t => t && t.targetYm === ym);
    const expiredExtendable = monthTransfers.filter(t => t.status === 'EXPIRED_EXTENDABLE');

    container.innerHTML = `
        ${expiredExtendable.length > 0 ? `
        <div class="rew-extend-alert">
            <div>
                <strong>⚠ 72-Hour Usage Window Expired — Transfer Auto-Dismissed</strong>
                <div style="font-size:0.78rem; margin-top:2px;">
                    You did not use ${expiredExtendable[0].remainingFire}🔥 • ${expiredExtendable[0].remainingGold}★ • ${expiredExtendable[0].remainingSilver}🥈 within 72 hours. Click <strong>Time Extended Request</strong> to get an additional <strong>48 hours</strong>.
                </div>
            </div>
            <button type="button" class="btn btn-gold btn-sm" onclick="handleRequestExtension('${expiredExtendable[0].id}')">
                <span class="material-symbols-outlined">more_time</span> Time Extended Request (+48h)
            </button>
        </div>` : ''}

        <!-- VAULT AVAILABLE BALANCE -->
        <div class="rew-wallet-grid">
            <div class="rew-wallet-card rw-fire">
                <div class="rw-top"><span>🔥 Carry Forward Fire</span></div>
                <div class="rw-val">${vault.available.fire}</div>
                <div class="rw-sub">Total Past Unspent: ${vault.totalUnspentBeforeTransfers.fire}</div>
            </div>
            <div class="rew-wallet-card rw-gold">
                <div class="rw-top"><span>★ Carry Forward Gold</span></div>
                <div class="rw-val">${vault.available.gold}</div>
                <div class="rw-sub">Total Past Unspent: ${vault.totalUnspentBeforeTransfers.gold}</div>
            </div>
            <div class="rew-wallet-card rw-silver">
                <div class="rw-top"><span>🥈 Carry Forward Silver</span></div>
                <div class="rw-val">${vault.available.silver}</div>
                <div class="rw-sub">Total Past Unspent: ${vault.totalUnspentBeforeTransfers.silver}</div>
            </div>
        </div>

        <!-- 3-STEP TRANSFER TO THIS MONTH'S LEDGER WIZARD -->
        <div class="surface-card" style="margin-bottom:14px; border-left:3px solid var(--blue);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <h3 style="font-size:0.95rem; font-weight:800; color:var(--navy); margin:0;">Transfer to This Month's Ledger (${escHtml(ym)})</h3>
                <div class="cf-steps-indicator">
                    <span class="mono-pill ${cfWizardState.step === 1 ? 'pill-emerald' : ''}">1. Select</span>
                    <span class="mono-pill ${cfWizardState.step === 2 ? 'pill-emerald' : ''}">2. Review</span>
                    <span class="mono-pill ${cfWizardState.step === 3 ? 'pill-emerald' : ''}">3. Confirm</span>
                </div>
            </div>

            ${cfWizardState.step === 1 ? `
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; margin-bottom:12px;">
                    <div>
                        <label class="field-label">Fire Badges 🔥 (Max ${vault.available.fire})</label>
                        <input type="number" id="cf-inp-fire" class="form-input" min="0" max="${vault.available.fire}" value="${cfWizardState.fire}">
                    </div>
                    <div>
                        <label class="field-label">Golden Stars ★ (Max ${vault.available.gold})</label>
                        <input type="number" id="cf-inp-gold" class="form-input" min="0" max="${vault.available.gold}" value="${cfWizardState.gold}">
                    </div>
                    <div>
                        <label class="field-label">Silver Medals 🥈 (Max ${vault.available.silver})</label>
                        <input type="number" id="cf-inp-silver" class="form-input" min="0" max="${vault.available.silver}" value="${cfWizardState.silver}">
                    </div>
                </div>
                <button type="button" class="btn btn-primary btn-sm" ${(vault.available.fire + vault.available.gold + vault.available.silver) === 0 ? 'disabled' : ''} onclick="proceedCfStep2()">
                    Step 1 → Review Transfer Rules
                </button>
            ` : (cfWizardState.step === 2 ? `
                <div class="rew-emergency-note" style="margin-bottom:10px;">
                    <span class="material-symbols-outlined">schedule</span>
                    <div>
                        <strong>Step 2 — Cooling &amp; Expiry Terms:</strong><br>
                        Transferring <strong>${cfWizardState.fire} 🔥 • ${cfWizardState.gold} ★ • ${cfWizardState.silver} 🥈</strong> to <strong>${escHtml(ym)}</strong>.<br>
                        • <strong>2-Hour Cooling Period</strong> begins immediately before badges unlock.<br>
                        • Once unlocked, you have <strong>72 Hours</strong> to use them, or they auto-dismiss (1x <strong>+48h Time Extended Request</strong> available).
                    </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="setCfWizardStep(1)">← Back</button>
                    <button type="button" class="btn btn-gold btn-sm" onclick="setCfWizardStep(3)">Step 2 → Proceed to Final Confirmation</button>
                </div>
            ` : `
                <div style="background:#F8FAFC; border:1px solid var(--border-strong); border-radius:9px; padding:12px; margin-bottom:10px;">
                    <strong style="color:var(--navy);">Step 3 — Final Emergency Confirmation</strong>
                    <p style="font-size:0.78rem; color:var(--text-secondary); margin:4px 0 0;">
                        Confirm transfer of <strong>${cfWizardState.fire} Fire Badges, ${cfWizardState.gold} Golden Stars, ${cfWizardState.silver} Silver Medals</strong> into this month's active ledger?
                    </p>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="setCfWizardStep(2)">← Back</button>
                    <button type="button" class="btn btn-emerald btn-sm" onclick="submitCfTransferStep3()">
                        <span class="material-symbols-outlined">check_circle</span> Confirm &amp; Start 2-Hour Cooling
                    </button>
                </div>
            `)}
        </div>

        <!-- CURRENT MONTH CARRY TRANSFERS -->
        <h3 class="section-heading" style="margin-bottom:8px;">This Month's Carry Forward Batches (${monthTransfers.length})</h3>
        <div class="stats-table-wrapper" style="margin-bottom:14px;">
            <table class="stats-box-table">
                <thead>
                    <tr><th>Transferred</th><th>Remaining</th><th>Status</th><th>Timer / Window</th><th>Action</th></tr>
                </thead>
                <tbody>
                    ${monthTransfers.length === 0 ? '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No batches transferred to this month yet.</td></tr>' : monthTransfers.map(t => {
                        let timerTxt = '—';
                        if (t.status === 'COOLING') timerTxt = `Cooling unlocks in ${formatRemainingDurationMs(t.cooldownEndsAt - now)}`;
                        else if (t.status === 'ACTIVE') timerTxt = `Expires in ${formatRemainingDurationMs(t.expiresAt - now)}`;
                        else if (t.status === 'EXPIRED_EXTENDABLE') timerTxt = '72h Window Expired';
                        else if (t.status === 'DISMISSED') timerTxt = 'Dismissed';
                        else if (t.status === 'USED') timerTxt = 'Fully Used ✓';
                        return `
                        <tr>
                            <td>${t.fire}🔥 • ${t.gold}★ • ${t.silver}🥈</td>
                            <td><strong>${t.remainingFire}🔥 • ${t.remainingGold}★ • ${t.remainingSilver}🥈</strong></td>
                            <td><span class="mono-pill ${t.status === 'ACTIVE' ? 'pill-emerald' : (t.status === 'EXPIRED_EXTENDABLE' || t.status === 'DISMISSED' ? 'pill-crimson' : 'pill-gold')}">${escHtml(t.status)}</span></td>
                            <td style="font-weight:700;">${escHtml(timerTxt)}</td>
                            <td>
                                ${(t.status === 'EXPIRED_EXTENDABLE' || (t.status === 'ACTIVE' && (t.extendedCount || 0) === 0))
                                    ? `<button type="button" class="btn btn-gold btn-sm" onclick="handleRequestExtension('${t.id}')">Time Extended Request (+48h)</button>`
                                    : '—'}
                            </td>
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>

        <!-- MONTH-BY-MONTH PREVIOUS VAULT BREAKDOWN -->
        <h3 class="section-heading" style="margin-bottom:8px;">Past Months Carry Forward Breakdown</h3>
        <div class="stats-table-wrapper">
            <table class="stats-box-table">
                <thead>
                    <tr><th>Month</th><th>Earned</th><th>Spent (Own Month)</th><th>Unspent Carried Forward</th></tr>
                </thead>
                <tbody>
                    ${vault.monthBreakdown.length === 0 ? '<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No previous months with earned badges/stars yet.</td></tr>' : vault.monthBreakdown.map(m => `
                        <tr>
                            <td style="font-weight:800;">${escHtml(m.ym)}</td>
                            <td>${m.earned.fire}🔥 • ${m.earned.gold}★ • ${m.earned.silver}🥈</td>
                            <td>${m.spentOwn.fire}🔥 • ${m.spentOwn.gold}★ • ${m.spentOwn.silver}🥈</td>
                            <td style="font-weight:800; color:var(--emerald);">${m.remFire}🔥 • ${m.remGold}★ • ${m.remSilver}🥈</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}
