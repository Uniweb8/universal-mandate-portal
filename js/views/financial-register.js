/* ==========================================================================
   js/views/financial-register.js — Financial Register Study
   Part A: StudyIQ P2I Class (₹4,000) • Part B: Mathematical Aptitude & General Science (₹4,000)
   25/30 Days Auto-Attendance with Exact Timestamp & Academic Bank Dashboard
   ========================================================================== */

let finRegMonth = new Date().getMonth();
let finRegYear = new Date().getFullYear();

const FIN_REGISTER_PARTS = [
    {
        part: 'Part A',
        unitId: 'unit_8_p2i',
        title: 'StudyIQ P2I Class',
        reward: 4000,
        targetDays: 25,
        accent: '#7C3AED',
        bgSoft: '#F5F3FF'
    },
    {
        part: 'Part B',
        unitId: 'unit_math_science',
        title: 'Mathematical Aptitude and General Science',
        reward: 4000,
        targetDays: 25,
        accent: '#0B5ED7',
        bgSoft: '#EFF6FF'
    }
];

function getAcademicBankDB() {
    if (!portalDB.academicBank) {
        portalDB.academicBank = {
            balance: 0,
            pending48h: 0,
            totalTransferredToSBI: 0,
            ledger: []
        };
    }
    return portalDB.academicBank;
}

function shiftFinRegisterMonth(delta) {
    finRegMonth += delta;
    if (finRegMonth < 0) { finRegMonth = 11; finRegYear--; }
    else if (finRegMonth > 11) { finRegMonth = 0; finRegYear++; }
    renderFinancialRegisterView(document.getElementById('main-content'));
}

function isPartCompletedOnReport(rep, unitId) {
    if (!rep) return false;
    const schema = (typeof getActiveMandateSchema === 'function') ? getActiveMandateSchema() : [];
    const unit = schema.find(u => u.id === unitId);
    if (unit && typeof getUnitEarnedPercentage === 'function') {
        const earned = getUnitEarnedPercentage(rep, unit);
        if (earned >= unit.weight - 0.02) return true;
    }
    if (rep.checks && rep.checks[unitId] === true) return true;
    if (typeof isLegacyUnitCompleted === 'function' && isLegacyUnitCompleted(rep, unitId)) return true;
    return false;
}

function getPartTimestampLabel(rep, unitId) {
    if (rep && rep.itemTimestamps) {
        const matching = Object.values(rep.itemTimestamps)
            .filter(t => t && t.unitId === unitId && t.iso)
            .sort((a, b) => new Date(b.iso) - new Date(a.iso));
        if (matching.length > 0 && matching[0].time) return matching[0].time;
    }
    if (rep && rep.unitTimestamps && rep.unitTimestamps[unitId] && rep.unitTimestamps[unitId].time) {
        return rep.unitTimestamps[unitId].time;
    }
    if (rep && rep.updatedAt) {
        try {
            return new Date(rep.updatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch (e) {}
    }
    return 'Logged';
}

async function renderFinancialRegisterView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'financial-register.html');

    const mount = document.getElementById('financial-register-mount');
    if (!mount) return;

    const daysInMonth = new Date(finRegYear, finRegMonth + 1, 0).getDate();
    const monthLabel = `${MONTH_NAMES[finRegMonth]} ${finRegYear}`;
    const lastDateStr = `${daysInMonth} ${MONTH_NAMES[finRegMonth]} ${finRegYear}`;

    const counts = {};
    FIN_REGISTER_PARTS.forEach(p => { counts[p.unitId] = 0; });
    const rows = [];

    for (let day = 1; day <= daysInMonth; day++) {
        const ds = `${finRegYear}-${String(finRegMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const rep = portalDB.reports && portalDB.reports[ds] ? ensureReportStructure(portalDB.reports[ds]) : null;
        const isToday = ds === TODAY_STR;

        const rowCells = {};
        FIN_REGISTER_PARTS.forEach(p => {
            const done = isPartCompletedOnReport(rep, p.unitId);
            if (done) counts[p.unitId]++;
            let topic = '';
            if (rep && rep.unitNotes) {
                topic = (rep.unitNotes[p.unitId] || '').trim();
                if (!topic && p.unitId === 'unit_math_science') {
                    topic = [rep.unitNotes['unit_math_aptitude'], rep.unitNotes['unit_2_science']]
                        .map(v => (v || '').trim()).filter(Boolean).join(' • ');
                }
            }
            rowCells[p.unitId] = {
                done,
                time: done ? getPartTimestampLabel(rep, p.unitId) : '',
                topic
            };
        });

        rows.push({ day, ds, isToday, cells: rowCells });
    }

    let eligibleRewardTotal = 0;
    FIN_REGISTER_PARTS.forEach(p => {
        if (counts[p.unitId] >= p.targetDays) eligibleRewardTotal += p.reward;
    });

    mount.innerHTML = `
        <div class="fin-reg-hero">
            <div class="frh-left">
                <div class="frh-icon"><span class="material-symbols-outlined">fact_check</span></div>
                <div>
                    <span class="frh-pill">STUDY-LINKED FINANCIAL ATTENDANCE REGISTER</span>
                    <h1>Financial Register Study</h1>
                    <p>Auto-synced with Daily Report ticks + exact timestamp • 25 / 30 Days Target per Part (Total ₹8,000/month)</p>
                </div>
            </div>
            <div class="month-controls-row no-print">
                <button type="button" class="month-arrow-btn" onclick="shiftFinRegisterMonth(-1)" title="Previous Month">&#8592;</button>
                <select class="month-select-box" onchange="finRegMonth = parseInt(this.value); renderFinancialRegisterView()">
                    ${MONTH_NAMES.map((m, idx) => `<option value="${idx}" ${idx === finRegMonth ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
                <button type="button" class="month-arrow-btn" onclick="shiftFinRegisterMonth(1)" title="Next Month">&#8594;</button>
                <select class="year-select-box" onchange="finRegYear = parseInt(this.value); renderFinancialRegisterView()">
                    ${[2025, 2026, 2027, 2028, 2029, 2030].map(yr => `<option value="${yr}" ${yr === finRegYear ? 'selected' : ''}>${yr}</option>`).join('')}
                </select>
            </div>
        </div>

        <!-- 3 PART SUMMARY CARDS: PART A SCIENCE (₹2000), PART B P2I (₹4000), PART C PARCHAM (₹2000) -->
        <div class="fin-reg-parts-grid">
            ${FIN_REGISTER_PARTS.map(p => {
                const c = counts[p.unitId];
                const pct = Math.min(100, Math.round((c / p.targetDays) * 100));
                const met = c >= p.targetDays;
                const rem = Math.max(0, p.targetDays - c);
                return `
                    <div class="surface-card fin-reg-part-card" style="border-top:4px solid ${p.accent};">
                        <div class="frp-top">
                            <span class="mono-pill" style="background:${p.bgSoft}; color:${p.accent};">${escHtml(p.part)}</span>
                            <strong class="frp-reward">₹${p.reward.toLocaleString('en-IN')}</strong>
                        </div>
                        <h3 class="frp-title">${escHtml(p.title)}</h3>
                        <div class="frp-progress-meta">
                            <span>Attendance: <strong>${c} / ${p.targetDays} Days</strong></span>
                            <span>${pct}%</span>
                        </div>
                        <div class="frp-track">
                            <div class="frp-fill" style="width:${pct}%; background:${met ? '#059669' : p.accent};"></div>
                        </div>
                        <div class="frp-status ${met ? 'st-ok' : 'st-wait'}">
                            ${met ? 'Target Met ✓ • Eligible for Month-End Bill' : `${rem} more days needed in ${monthLabel}`}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>

        <!-- MONTH-END PARLIAMENTARY BILL & ACADEMIC BANK PIPELINE -->
        <div class="surface-card fin-reg-pipeline-card">
            <div class="frp-pipe-head">
                <div>
                    <span class="mono-pill pill-emerald">LIVE • PARLIAMENT &amp; ACADEMIC BANK PIPELINE</span>
                    <h3 style="margin-top:4px; color:var(--navy);">Month-End Reward Bill &amp; Academic Bank Credit (${escHtml(lastDateStr)})</h3>
                    <p class="muted-sub">Eligible Reward This Month: <strong>₹${eligibleRewardTotal.toLocaleString('en-IN')}</strong> / ₹8,000 • Introduces a Treasury Reward Bill and logs credit into Academic Bank.</p>
                </div>
                <button type="button" class="btn btn-gold btn-sm" ${eligibleRewardTotal <= 0 ? 'disabled title="Complete 25/30 days in Part A or Part B to unlock"' : ''}
                    onclick="introduceFinancialRegisterRewardBill(${finRegYear}, ${finRegMonth}, ${eligibleRewardTotal})">
                    <span class="material-symbols-outlined">gavel</span> Introduce Reward Bill (₹${eligibleRewardTotal.toLocaleString('en-IN')})
                </button>
            </div>
            <div class="frp-steps-row">
                <div class="frp-step"><span>1</span><strong>25/30 Attendance</strong><small>Auto-tracked via Daily Report</small></div>
                <div class="frp-step"><span>2</span><strong>Parliament Bill</strong><small>Logged in General Assembly</small></div>
                <div class="frp-step"><span>3</span><strong>Supreme Court Order</strong><small>Review &amp; Clearance</small></div>
                <div class="frp-step"><span>4</span><strong>Academic Bank Credit</strong><small>Synced to Academic Vault</small></div>
            </div>
        </div>

        <!-- EXCEL-STYLE ATTENDANCE REGISTER TABLE -->
        <div class="surface-card" style="padding:14px 16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <h3 class="section-heading">Monthly Attendance Sheet — ${escHtml(monthLabel)} (${daysInMonth} Days)</h3>
                <span class="mono-pill">Click any date row to open Daily Report</span>
            </div>
            <div class="data-table-wrap">
                <table class="clean-data-table excel-register-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            ${FIN_REGISTER_PARTS.map(p => `<th>${escHtml(p.part)} — ${escHtml(p.title)} (₹${p.reward.toLocaleString('en-IN')})</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.map(r => `
                            <tr class="${r.isToday ? 'reg-today-row' : ''}" style="cursor:pointer;" onclick="openDailyReportModal('${r.ds}')">
                                <td style="white-space:nowrap; font-weight:800; color:var(--navy);">
                                    ${String(r.day).padStart(2, '0')} ${MONTH_NAMES[finRegMonth].slice(0, 3)} ${finRegYear}
                                    ${r.isToday ? '<span class="mono-pill pill-emerald" style="margin-left:5px; font-size:0.6rem;">TODAY</span>' : ''}
                                </td>
                                ${FIN_REGISTER_PARTS.map(p => {
                                    const cell = r.cells[p.unitId];
                                    const topicHtml = cell.topic
                                        ? `<div style="font-size:0.72rem; color:var(--text-secondary); margin-top:3px; font-weight:600;">📝 ${escHtml(cell.topic)}</div>`
                                        : '';
                                    if (cell.done) {
                                        return `<td class="reg-cell-present"><div><span class="reg-tick">✓ Present</span> <span class="reg-time">${escHtml(cell.time)}</span></div>${topicHtml}</td>`;
                                    }
                                    return `<td class="reg-cell-empty">${topicHtml || '—'}</td>`;
                                }).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

/* ==========================================================================
   ACADEMIC BANK VIEW (SOVEREIGN ACADEMIC REWARD VAULT & SBI TRANSFER PROTOCOL)
   ========================================================================== */
async function renderAcademicBankView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'academic-bank.html');

    const mount = document.getElementById('academic-bank-mount');
    if (!mount) return;

    const ab = getAcademicBankDB();
    const fmt = (n) => '₹' + (Number(n) || 0).toLocaleString('en-IN');

    mount.innerHTML = `
        <div class="acad-bank-hero">
            <div class="bth-shimmer" aria-hidden="true"></div>
            <div class="bth-top-row">
                <div class="bth-identity">
                    <div class="bth-logo-box">
                        <img src="assets/state-emblem-india.svg" alt="State Emblem of India">
                    </div>
                    <div>
                        <span class="bth-pill">SOVEREIGN ACADEMIC TREASURY • LIVE</span>
                        <h1 class="bth-title">Academic Bank</h1>
                        <p class="bth-tagline">Receives verified Financial Register Study rewards (Part A &amp; Part B) • Official Transfer to SBI via Parliament &amp; Supreme Court</p>
                    </div>
                </div>
                <div class="bth-balance-panel">
                    <span class="bth-bal-lbl">ACADEMIC BANK BALANCE</span>
                    <div class="bth-bal-val">${fmt(ab.balance)}</div>
                    <span class="bth-bal-status st-ok">Linked to SBI Account</span>
                </div>
            </div>

            <div class="bth-stats-strip">
                <div class="bth-stat-chip">
                    <span>AVAILABLE CREDITS</span>
                    <strong>${fmt(ab.balance)}</strong>
                </div>
                <div class="bth-stat-chip">
                    <span>48H CHECKING QUEUE</span>
                    <strong>${fmt(ab.pending48h)}</strong>
                </div>
                <div class="bth-stat-chip">
                    <span>TRANSFERRED TO SBI</span>
                    <strong>${fmt(ab.totalTransferredToSBI)}</strong>
                </div>
                <div class="bth-stat-chip">
                    <span>SYSTEM STATUS</span>
                    <strong>Live Synced</strong>
                </div>
            </div>
        </div>

        <!-- OFFICIAL SBI TRANSFER WORKFLOW -->
        <div class="surface-card acad-bank-workflow-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
                <div>
                    <span class="mono-pill pill-emerald">LIVE • ACADEMIC BANK → OFFICIAL SBI TRANSFER</span>
                    <h3 style="margin-top:4px; color:var(--navy);">Transfer Funds from Academic Bank → Official SBI Account</h3>
                    <p class="muted-sub">Creates an official Parliamentary Transfer Bill and credits your SBI Bank balance &amp; Master Ledger.</p>
                </div>
                <button type="button" class="btn btn-primary btn-sm" ${ab.balance <= 0 ? 'disabled title="No available Academic Bank balance to transfer"' : ''}
                    onclick="introduceAcademicBankSbiTransferBill()">
                    <span class="material-symbols-outlined">account_balance</span> Introduce SBI Transfer Bill
                </button>
            </div>

            <div class="frp-steps-row">
                <div class="frp-step"><span>1</span><strong>General Assembly Bill</strong><small>Introduce Transfer Request (On Process)</small></div>
                <div class="frp-step"><span>2</span><strong>Parliamentary Voting</strong><small>Proceedings &amp; Majority Vote (On Process)</small></div>
                <div class="frp-step"><span>3</span><strong>Supreme Court Verdict</strong><small>Final Judicial Clearance (On Process)</small></div>
                <div class="frp-step"><span>4</span><strong>Credit to SBI Bank</strong><small>Auto-credited to SBI Balance (On Process)</small></div>
            </div>
        </div>

        <!-- ACADEMIC BANK LEDGER -->
        <div class="surface-card acad-bank-ledger-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
                <h3 class="section-heading">Academic Bank Credit &amp; Transfer Ledger</h3>
                <span class="mono-pill">${(ab.ledger || []).length} Entries</span>
            </div>
            ${(!ab.ledger || ab.ledger.length === 0) ? `
                <div class="dic-empty">No Academic Bank credits or SBI transfers recorded yet. System is initialized and On Process for Parliamentary &amp; Supreme Court integration.</div>
            ` : `
                <div class="data-table-wrap">
                    <table class="clean-data-table">
                        <thead><tr><th>Date</th><th>Source / Target</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
                        <tbody>
                            ${ab.ledger.map(item => `
                                <tr>
                                    <td>${escHtml(item.date || '—')}</td>
                                    <td><strong>${escHtml(item.title || '—')}</strong></td>
                                    <td>${escHtml(item.type || 'CREDIT')}</td>
                                    <td><strong>${fmt(item.amount)}</strong></td>
                                    <td><span class="mono-pill pill-emerald">${escHtml(item.status || 'Credited')}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        </div>
    `;
}

/* LIVE TREASURY BILL & SBI TRANSFER PIPELINE HANDLERS (#3) */
function introduceFinancialRegisterRewardBill(year, month, amount) {
    if (!amount || amount <= 0) {
        showToast('No eligible reward yet — reach 25/30 days in Part A or Part B first.');
        return;
    }
    const ymKey = `${year}-${String(month + 1).padStart(2, '0')}`;
    const ab = getAcademicBankDB();
    if ((ab.ledger || []).some(l => l.ymKey === ymKey && l.type === 'REWARD_CREDIT')) {
        showToast(`Reward Bill for ${MONTH_NAMES[month]} ${year} has already been credited.`);
        return;
    }
    const ok = window.confirm(`Introduce Month-End Reward Bill for ${MONTH_NAMES[month]} ${year} (₹${amount.toLocaleString('en-IN')}) into Parliament & credit Academic Bank?`);
    if (!ok) return;

    const nowMs = typeof getServerNowMs === 'function' ? getServerNowMs() : Date.now();
    if (!Array.isArray(portalDB.parliamentBills)) portalDB.parliamentBills = [];
    portalDB.parliamentBills.unshift({
        id: 'bill_finreg_' + nowMs,
        category: 'Financial Treasury',
        majorityType: 'SIMPLE',
        code: `FIN-REG-${ymKey}`,
        title: `Study Attendance Reward Credit — ${MONTH_NAMES[month]} ${year} (₹${amount.toLocaleString('en-IN')})`,
        content: `Verified 25/30-day attendance reward credit of ₹${amount.toLocaleString('en-IN')} from Financial Register Study to Academic Bank.`,
        createdAt: nowMs,
        createdDateStr: getRealTodayStr(),
        stage: 'GA_READING_3M',
        stageStartedAt: nowMs,
        stageEndsAt: nowMs + 180000,
        currentQuestionIndex: 0,
        gaAnswers: [],
        saAnswers: []
    });

    ab.balance = Math.round(((Number(ab.balance) || 0) + amount) * 100) / 100;
    ab.ledger.unshift({
        id: 'ab_' + nowMs,
        ymKey,
        date: getRealTodayStr(),
        title: `Financial Register Reward (${MONTH_NAMES[month]} ${year})`,
        type: 'REWARD_CREDIT',
        amount,
        status: 'Credited + Bill Queued'
    });
    playTacticalSound('fanfare');
    saveDB(false);
    renderFinancialRegisterView();
    showToast(`Reward Bill Introduced & ₹${amount.toLocaleString('en-IN')} Credited to Academic Bank ✓`);
}

function introduceAcademicBankSbiTransferBill() {
    const ab = getAcademicBankDB();
    const avail = Number(ab.balance) || 0;
    if (avail <= 0) {
        showToast('Academic Bank balance is ₹0.');
        return;
    }
    const raw = window.prompt(`Enter amount to transfer from Academic Bank to Official SBI Account (Available: ₹${avail.toLocaleString('en-IN')}):`, String(avail));
    if (raw === null) return;
    const amt = Math.round((parseFloat(raw) || 0) * 100) / 100;
    if (amt <= 0 || amt > avail) {
        showToast('Enter a valid amount within your Academic Bank balance.');
        return;
    }

    const nowMs = typeof getServerNowMs === 'function' ? getServerNowMs() : Date.now();
    ab.balance = Math.round((avail - amt) * 100) / 100;
    ab.totalTransferredToSBI = Math.round(((Number(ab.totalTransferredToSBI) || 0) + amt) * 100) / 100;
    ab.ledger.unshift({
        id: 'ab_sbi_' + nowMs,
        date: getRealTodayStr(),
        title: 'Transfer to Official SBI Account',
        type: 'SBI_TRANSFER',
        amount: amt,
        status: 'Transferred to SBI ✓'
    });

    if (typeof getFinDB === 'function') {
        const fin = getFinDB();
        if (fin && fin.banks && fin.banks.SBI) {
            fin.banks.SBI.balance = Math.round(((Number(fin.banks.SBI.balance) || 0) + amt) * 100) / 100;
            if (typeof appendFinancialLedger === 'function') {
                appendFinancialLedger({
                    scope: 'BANK',
                    accountId: 'SBI',
                    accountName: `${fin.banks.SBI.shortName} (${fin.banks.SBI.fullName})`,
                    type: 'CREDIT',
                    amount: amt,
                    balanceAfter: fin.banks.SBI.balance,
                    category: 'Academic Bank Reward Transfer',
                    reason: 'Official Study Reward Transfer from Academic Bank'
                });
            }
        }
    }
    playTacticalSound('fanfare');
    saveDB(false);
    renderAcademicBankView();
    showToast(`₹${amt.toLocaleString('en-IN')} Transferred from Academic Bank → SBI ✓`);
}
