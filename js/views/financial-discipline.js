/* ==========================================================================
   js/views/financial-discipline.js — Complete Financial Discipline OS:
   1. Overview & Quick Switcher (3 Pillars: Rule Book, Banking System, Statement)
   2. Rule Book (Enact, Amend with Version History, Repeal with Audit Log + A4 Sheet)
   3. Banking System:
      - 5 Banks: SBI (₹1,000 min), UBGB (₹1,000 min), BOB (₹1,000 min),
        UMBI (₹1,000 min), Physical Cash PC (₹1,500 min + Live Denomination Controller)
      - 3 Funds: Emergency Fund (₹5,000 min), Future Fund (₹2,000 min), Saving Fund (₹10,000 min)
   4. Master Bank Statement (Unified History + Filters + Printable A4 Statement)
   ========================================================================== */

let activeFinSection = 'overview'; // 'overview' | 'rules' | 'banks' | 'funds' | 'statement'
let activeBankKey = 'SBI';         // 'SBI' | 'UBGB' | 'BOB' | 'UMBI' | 'PC'
let activeFundKey = 'EMERGENCY';   // 'EMERGENCY' | 'FUTURE' | 'SAVING'
let finRuleFilter = 'ACTIVE';      // 'ACTIVE' | 'REPEALED' | 'ALL'
let finStmtCatFilter = 'ALL';      // 'ALL' | 'BANK' | 'CASH' | 'FUND' | 'RULE'
let finStmtSearch = '';
let finRuleEditingId = null;

function formatINR(num) {
    const val = Number(num) || 0;
    return '₹' + val.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function getFinDB() {
    if (!portalDB.financial) portalDB.financial = buildDefaultFinancialDB();
    return portalDB.financial;
}

function appendFinancialLedger(entry) {
    const fin = getFinDB();
    const now = new Date();
    const record = {
        id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        date: entry.date || getRealTodayStr(),
        time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
        timestamp: now.getTime(),
        scope: entry.scope || 'BANK',          // 'BANK' | 'CASH' | 'FUND' | 'RULE'
        accountId: entry.accountId || '-',
        accountName: entry.accountName || '-',
        type: entry.type || 'CREDIT',          // 'CREDIT' | 'DEBIT' | 'TRANSFER' | 'RULE'
        amount: Number(entry.amount) || 0,
        balanceAfter: entry.balanceAfter !== undefined ? Number(entry.balanceAfter) : null,
        category: entry.category || 'General',
        reason: entry.reason || ''
    };
    fin.ledger.unshift(record);
    return record;
}

function computeFinancialSummary() {
    const fin = getFinDB();
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const fundKeys = ['EMERGENCY', 'FUTURE', 'SAVING'];

    let totalBanks = 0, totalCash = 0, totalFunds = 0;
    const alerts = [];
    let compliantCount = 0;

    bankKeys.forEach(k => {
        const b = fin.banks[k];
        if (!b) return;
        const bal = Number(b.balance) || 0;
        if (k === 'PC') totalCash += bal;
        else totalBanks += bal;
        if (bal >= b.minBalance) {
            compliantCount++;
        } else {
            alerts.push({
                id: k,
                kind: 'bank',
                name: `${b.shortName} (${b.fullName})`,
                balance: bal,
                min: b.minBalance,
                shortfall: Math.round((b.minBalance - bal) * 100) / 100
            });
        }
    });

    fundKeys.forEach(k => {
        const f = fin.funds[k];
        if (!f) return;
        const bal = Number(f.balance) || 0;
        totalFunds += bal;
        if (bal >= f.minBalance) {
            compliantCount++;
        } else {
            alerts.push({
                id: k,
                kind: 'fund',
                name: f.name,
                balance: bal,
                min: f.minBalance,
                shortfall: Math.round((f.minBalance - bal) * 100) / 100
            });
        }
    });

    return {
        totalBanks,
        totalCash,
        totalLiquid: totalBanks + totalCash,
        totalFunds,
        grandTotal: totalBanks + totalCash + totalFunds,
        compliantCount,
        totalTracked: 8,
        alerts
    };
}

function switchFinancialSection(sec, subKey) {
    activeFinSection = sec;
    if (sec === 'banks' && subKey) activeBankKey = subKey;
    if (sec === 'funds' && subKey) activeFundKey = subKey;
    finRuleEditingId = null;
    renderFinancialDisciplineView(document.getElementById('main-content'));
}

async function renderFinancialDisciplineView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'financial-discipline.html');

    const fin = getFinDB();
    const sum = computeFinancialSummary();

    // QUICK ACCESS NAVIGATION RIBBON (Instant 1-click access to deep banks, funds, rules & statement)
    const ribbonMount = document.getElementById('fin-quick-ribbon-mount');
    if (ribbonMount) {
        const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
        ribbonMount.innerHTML = `
            <div class="fin-quick-ribbon">
                <button type="button" class="fin-q-pill ${activeFinSection === 'overview' ? 'active' : ''}" onclick="switchFinancialSection('overview')">
                    <span class="material-symbols-outlined">dashboard</span> Overview
                </button>
                <button type="button" class="fin-q-pill ${activeFinSection === 'rules' ? 'active' : ''}" onclick="switchFinancialSection('rules')">
                    <span class="material-symbols-outlined">policy</span> Rule Book (${fin.rules.filter(r => r.status === 'ACTIVE').length})
                </button>
                <span class="fin-q-sep"></span>
                ${bankKeys.map(k => {
                    const b = fin.banks[k];
                    const low = (Number(b.balance) || 0) < b.minBalance;
                    return `
                        <button type="button" class="fin-q-pill ${activeFinSection === 'banks' && activeBankKey === k ? 'active' : ''} ${low ? 'pill-low-warn' : ''}"
                            onclick="switchFinancialSection('banks', '${k}')">
                            <span>${escHtml(b.shortName)}</span>
                            <small>${formatINR(b.balance)}</small>
                            ${low ? '<i class="low-dot" title="Below Mandatory Minimum"></i>' : ''}
                        </button>
                    `;
                }).join('')}
                <span class="fin-q-sep"></span>
                <button type="button" class="fin-q-pill ${activeFinSection === 'funds' ? 'active' : ''}" onclick="switchFinancialSection('funds')">
                    <span class="material-symbols-outlined">savings</span> Funds (${formatINR(sum.totalFunds)})
                </button>
                <button type="button" class="fin-q-pill ${activeFinSection === 'statement' ? 'active' : ''}" onclick="switchFinancialSection('statement')">
                    <span class="material-symbols-outlined">receipt_long</span> Statement (${fin.ledger.length})
                </button>
            </div>
        `;
    }

    const ws = document.getElementById('fin-workspace-mount');
    if (!ws) return;

    if (activeFinSection === 'rules') {
        ws.innerHTML = buildFinancialRuleBookHtml(fin);
    } else if (activeFinSection === 'banks') {
        ws.innerHTML = buildBankingSystemHtml(fin, sum);
    } else if (activeFinSection === 'funds') {
        ws.innerHTML = buildFundsVaultHtml(fin, sum);
    } else if (activeFinSection === 'statement') {
        ws.innerHTML = buildMasterStatementHtml(fin, sum);
    } else {
        ws.innerHTML = buildFinancialOverviewHtml(fin, sum);
    }
}

/* ==========================================================================
   VIEW 1: FINANCIAL DISCIPLINE OVERVIEW (3 PILLARS + COMPLIANCE RADAR)
   ========================================================================== */
function buildFinancialOverviewHtml(fin, sum) {
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const fundKeys = ['EMERGENCY', 'FUTURE', 'SAVING'];

    return `
        <div class="surface-card fin-hero-card">
            <div>
                <span class="mono-pill">SOVEREIGN TREASURY &amp; MONETARY GOVERNANCE</span>
                <h1 class="editorial-title" style="margin-top:4px; font-size:1.38rem;">Financial Discipline Command</h1>
            </div>
            <div class="fin-hero-kpis">
                <div class="fin-kpi-tile">
                    <span>TOTAL PORTFOLIO</span>
                    <strong style="color:var(--navy);">${formatINR(sum.grandTotal)}</strong>
                </div>
                <div class="fin-kpi-tile">
                    <span>BANKS + CASH</span>
                    <strong style="color:var(--blue);">${formatINR(sum.totalLiquid)}</strong>
                </div>
                <div class="fin-kpi-tile">
                    <span>3 RESERVE FUNDS</span>
                    <strong style="color:var(--emerald);">${formatINR(sum.totalFunds)}</strong>
                </div>
                <div class="fin-kpi-tile">
                    <span>MIN BALANCE COMPLIANCE</span>
                    <strong style="color:${sum.alerts.length === 0 ? 'var(--emerald)' : 'var(--crimson)'};">${sum.compliantCount} / ${sum.totalTracked}</strong>
                </div>
            </div>
        </div>

        <!-- 3 PRIMARY BUTTONS: RULE BOOK, BANKING SYSTEM, BANK STATEMENT -->
        <div class="fin-three-pillars-grid">
            <button type="button" class="fin-pillar-btn" onclick="switchFinancialSection('rules')">
                <div class="fp-icon-box"><span class="material-symbols-outlined">policy</span></div>
                <div class="fp-text">
                    <h3>Rule Book</h3>
                    <span>Financial Laws, Enactment, Amendment &amp; Repeal</span>
                </div>
                <span class="mono-pill">${fin.rules.filter(r => r.status === 'ACTIVE').length} Active</span>
            </button>

            <button type="button" class="fin-pillar-btn" onclick="switchFinancialSection('banks', 'SBI')">
                <div class="fp-icon-box"><span class="material-symbols-outlined">account_balance</span></div>
                <div class="fp-text">
                    <h3>Banking System</h3>
                    <span>5 Banks (SBI, UBGB, BOB, UMBI, Cash) &amp; 3 Funds</span>
                </div>
                <span class="mono-pill">${formatINR(sum.grandTotal)}</span>
            </button>

            <button type="button" class="fin-pillar-btn" onclick="switchFinancialSection('statement')">
                <div class="fp-icon-box"><span class="material-symbols-outlined">receipt_long</span></div>
                <div class="fp-text">
                    <h3>Bank Statement</h3>
                    <span>Complete Audit History &amp; A4 Printable Ledger</span>
                </div>
                <span class="mono-pill">${fin.ledger.length} Entries</span>
            </button>
        </div>

        <!-- MANDATORY MINIMUM BALANCE SHORTFALL ALERTS -->
        ${sum.alerts.length > 0 ? `
            <div class="fin-alert-board">
                <div class="fab-head">
                    <span class="material-symbols-outlined">warning</span>
                    <strong>Mandatory Minimum Balance Alerts (${sum.alerts.length} Below Minimum)</strong>
                </div>
                <div class="fab-alerts-grid">
                    ${sum.alerts.map(a => `
                        <div class="fab-alert-item" onclick="switchFinancialSection('${a.kind === 'bank' ? 'banks' : 'funds'}', '${a.id}')">
                            <div>
                                <strong>${escHtml(a.name)}</strong>
                                <div class="fab-sub">Current: ${formatINR(a.balance)} • Required Min: ${formatINR(a.min)}</div>
                            </div>
                            <span class="mono-pill pill-crimson">Short by ${formatINR(a.shortfall)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : `
            <div class="surface-card" style="margin-bottom:14px; background:var(--emerald-soft); border-color:var(--emerald-border); display:flex; align-items:center; gap:10px;">
                <span class="material-symbols-outlined" style="color:var(--emerald);">verified</span>
                <strong style="color:var(--emerald); font-size:0.86rem;">All 5 Banks &amp; 3 Sovereign Funds Meet Mandatory Minimum Balances ✓</strong>
            </div>
        `}

        <!-- QUICK ACCESS SNAPSHOT: 5 BANKS & 3 FUNDS -->
        <div class="fin-overview-split">
            <div class="surface-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 class="section-heading">5 Banking Accounts &amp; Physical Cash</h3>
                    <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('banks', 'SBI')">Open Banks →</button>
                </div>
                <div class="fin-mini-list">
                    ${bankKeys.map(k => {
                        const b = fin.banks[k];
                        const ok = (Number(b.balance) || 0) >= b.minBalance;
                        return `
                            <div class="fin-mini-row" onclick="switchFinancialSection('banks', '${k}')">
                                <div>
                                    <strong style="color:var(--navy);">${escHtml(b.shortName)} — ${escHtml(b.fullName)}</strong>
                                    <div style="font-size:0.72rem; color:${ok ? 'var(--emerald)' : 'var(--crimson)'}; font-weight:700;">
                                        ${ok ? `Compliant (Min ${formatINR(b.minBalance)}) ✓` : `Below Min ${formatINR(b.minBalance)} — Short ${formatINR(b.minBalance - b.balance)}`}
                                    </div>
                                </div>
                                <strong style="font-size:0.96rem; color:${ok ? 'var(--navy)' : 'var(--crimson)'};">${formatINR(b.balance)}</strong>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div class="surface-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 class="section-heading">3 Sovereign Reserve Funds</h3>
                    <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('funds')">Manage Funds →</button>
                </div>
                <div class="fin-mini-list">
                    ${fundKeys.map(k => {
                        const f = fin.funds[k];
                        const ok = (Number(f.balance) || 0) >= f.minBalance;
                        const pct = Math.min(100, Math.round(((Number(f.balance) || 0) / f.minBalance) * 100));
                        return `
                            <div class="fin-mini-row" style="flex-direction:column; align-items:stretch; gap:6px;" onclick="switchFinancialSection('funds', '${k}')">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <strong style="color:var(--navy);">${escHtml(f.name)}</strong>
                                    <strong style="color:${ok ? 'var(--emerald)' : 'var(--crimson)'};">${formatINR(f.balance)} / ${formatINR(f.minBalance)}</strong>
                                </div>
                                <div style="height:6px; background:var(--bg-muted); border-radius:99px; overflow:hidden;">
                                    <div style="height:100%; width:${pct}%; background:${ok ? 'var(--emerald)' : 'var(--crimson)'}; border-radius:99px;"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

/* ==========================================================================
   VIEW 2: FINANCIAL RULE BOOK (ENACT, AMEND, REPEAL + A4 GAZETTE DESIGN)
   ========================================================================== */
function buildFinancialRuleBookHtml(fin) {
    const rules = fin.rules || [];
    const filtered = rules.filter(r => finRuleFilter === 'ALL' || r.status === finRuleFilter);
    const editTarget = finRuleEditingId ? rules.find(r => r.id === finRuleEditingId) : null;

    return `
        <div class="surface-card" style="margin-bottom:14px; border-top:3px solid var(--navy);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
                <div>
                    <span class="mono-pill">FINANCIAL CONSTITUTION &amp; RULE BOOK</span>
                    <h2 class="editorial-title" style="margin-top:3px;">${editTarget ? `Amend Financial Rule (${escHtml(editTarget.code)})` : 'Enact New Financial Rule or Law'}</h2>
                </div>
                <div class="chip-row no-print">
                    <button type="button" class="select-chip ${finRuleFilter === 'ACTIVE' ? 'active' : ''}" onclick="finRuleFilter='ACTIVE'; renderFinancialDisciplineView()">Active (${rules.filter(r => r.status === 'ACTIVE').length})</button>
                    <button type="button" class="select-chip ${finRuleFilter === 'REPEALED' ? 'active' : ''}" onclick="finRuleFilter='REPEALED'; renderFinancialDisciplineView()">Repealed (${rules.filter(r => r.status === 'REPEALED').length})</button>
                    <button type="button" class="select-chip ${finRuleFilter === 'ALL' ? 'active' : ''}" onclick="finRuleFilter='ALL'; renderFinancialDisciplineView()">All (${rules.length})</button>
                </div>
            </div>

            <div class="fin-rule-form no-print">
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; margin-bottom:10px;">
                    <div>
                        <label class="field-label">Rule Code *</label>
                        <input type="text" id="fin-rule-code" class="form-input" placeholder="e.g., FIN-ACT-03"
                            value="${editTarget ? escHtml(editTarget.code) : `FIN-ACT-${String(rules.length + 1).padStart(2, '0')}`}">
                    </div>
                    <div>
                        <label class="field-label">Category *</label>
                        <select id="fin-rule-cat" class="form-select">
                            ${['Mandatory Minimum Reserve', 'Spending & Audit Discipline', 'Investment & Savings Policy', 'Cash Handling Protocol', 'Emergency Withdrawal Law'].map(c => `
                                <option value="${c}" ${editTarget && editTarget.category === c ? 'selected' : ''}>${c}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="field-label">Official Rule Title *</label>
                        <input type="text" id="fin-rule-title" class="form-input" placeholder="Enter concise rule heading..."
                            value="${editTarget ? escHtml(editTarget.title) : ''}">
                    </div>
                </div>

                <div class="form-group">
                    <label class="field-label">Clauses &amp; Financial Provisions *</label>
                    <textarea id="fin-rule-clauses" class="form-textarea" rows="4" placeholder="CLAUSE 1 — ...&#10;Write clear binding rules, limits & conditions...">${editTarget ? escHtml(editTarget.clauses) : ''}</textarea>
                </div>

                ${editTarget ? `
                    <div class="form-group">
                        <label class="field-label" style="color:var(--gold);">Mandatory Amendment Reason *</label>
                        <input type="text" id="fin-rule-amend-reason" class="form-input" placeholder="Explain why this financial rule is being amended...">
                    </div>
                ` : ''}

                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" onclick="saveFinancialRuleAction()">
                        <span class="material-symbols-outlined">${editTarget ? 'edit_document' : 'gavel'}</span>
                        <span>${editTarget ? 'Ratify & Save Amendment' : 'Enact Financial Rule into Gazette'}</span>
                    </button>
                    ${editTarget ? `<button type="button" class="btn btn-outline btn-sm" onclick="finRuleEditingId=null; renderFinancialDisciplineView()">Cancel Amendment</button>` : ''}
                </div>
            </div>
        </div>

        <!-- OFFICIAL A4 FINANCIAL GAZETTE RULE SHEETS -->
        ${filtered.length === 0 ? `
            <div class="surface-card text-center" style="padding:36px;">No financial rules in this category.</div>
        ` : filtered.map((r, idx) => `
            <article class="constitution-a4-sheet fin-rule-sheet ${r.status === 'REPEALED' ? 'rule-repealed' : ''}">
                <div class="a4-gazette-header">
                    <img src="assets/state-emblem-india.svg" alt="Official Emblem" class="a4-gazette-emblem">
                    <div class="a4-gazette-eyebrow">FINANCIAL DISCIPLINE DIRECTORATE • OFFICIAL RULE BOOK NOTIFICATION</div>
                    <div class="a4-gazette-meta-strip">
                        <span>${escHtml(r.code)}</span>
                        <span>•</span>
                        <span>${escHtml(r.category)}</span>
                        <span>•</span>
                        <span>Version ${r.version || 1}</span>
                    </div>
                    <h2 class="a4-gazette-title">${escHtml(r.title)}</h2>
                    <span class="mono-pill ${r.status === 'ACTIVE' ? 'pill-emerald' : 'pill-crimson'}">
                        ${r.status === 'ACTIVE' ? 'ENFORCED FINANCIAL LAW ✓' : 'REPEALED / ARCHIVED'}
                    </span>
                </div>

                <div class="a4-gazette-body">
                    ${typeof formatConstitutionalClausesHtml === 'function' ? formatConstitutionalClausesHtml(r.clauses) : `<p style="white-space:pre-wrap;">${escHtml(r.clauses)}</p>`}
                    ${Array.isArray(r.amendments) && r.amendments.length > 0 ? `
                        <div style="margin-top:16px; padding:10px 12px; background:var(--bg-subtle); border:1px solid var(--border-light); border-radius:8px; font-size:0.76rem;">
                            <strong style="color:var(--navy);">Amendment &amp; Revision History:</strong>
                            ${r.amendments.map(a => `<div style="margin-top:4px; color:var(--text-secondary);">• <b>[${escHtml(a.date)}]</b> ${escHtml(a.action)}: ${escHtml(a.reason)}</div>`).join('')}
                        </div>
                    ` : ''}
                </div>

                <div class="a4-gazette-footer">
                    <div style="font-size:0.73rem; color:var(--text-muted); font-weight:700;">
                        Enacted: ${escHtml(r.enactedDate || TODAY_STR)} • Recorded in Master Bank Statement
                    </div>
                    <div class="a4-actions-right no-print">
                        ${r.status === 'ACTIVE' ? `
                            <button type="button" class="btn btn-outline btn-sm" onclick="startAmendFinancialRule('${r.id}')">
                                <span class="material-symbols-outlined">edit_document</span> Amend
                            </button>
                            <button type="button" class="btn btn-danger-outline btn-sm" onclick="repealFinancialRule('${r.id}')">
                                <span class="material-symbols-outlined">cancel</span> Repeal Rule
                            </button>
                        ` : `
                            <button type="button" class="btn btn-soft-emerald btn-sm" onclick="restoreFinancialRule('${r.id}')">
                                <span class="material-symbols-outlined">restore</span> Re-Enact Rule
                            </button>
                        `}
                        <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                            <span class="material-symbols-outlined">print</span> Print A4
                        </button>
                    </div>
                </div>
            </article>
        `).join('')}
    `;
}

function saveFinancialRuleAction() {
    const fin = getFinDB();
    const code = document.getElementById('fin-rule-code')?.value.trim();
    const category = document.getElementById('fin-rule-cat')?.value || 'General';
    const title = document.getElementById('fin-rule-title')?.value.trim();
    const clauses = document.getElementById('fin-rule-clauses')?.value.trim();
    if (!code || !title || !clauses) {
        showToast('Enter Rule Code, Title, and Clauses.');
        return;
    }

    if (finRuleEditingId) {
        const reason = document.getElementById('fin-rule-amend-reason')?.value.trim() || '';
        if (reason.length < 4) {
            showToast('Enter a valid Amendment Reason (min 4 characters).');
            return;
        }
        const rule = fin.rules.find(r => r.id === finRuleEditingId);
        if (rule) {
            rule.code = code;
            rule.category = category;
            rule.title = title;
            rule.clauses = clauses;
            rule.version = (rule.version || 1) + 1;
            if (!Array.isArray(rule.amendments)) rule.amendments = [];
            rule.amendments.unshift({ date: getRealTodayStr(), action: `Amended to v${rule.version}`, reason });
            appendFinancialLedger({
                scope: 'RULE', accountId: code, accountName: 'Rule Book',
                type: 'RULE', amount: 0, category: 'Amendment',
                reason: `Amended "${title}" (v${rule.version}): ${reason}`
            });
        }
        finRuleEditingId = null;
        showToast('Financial Rule Amended & Logged ✓');
    } else {
        const newRule = {
            id: 'fin_rule_' + Date.now(),
            code, category, title, clauses,
            status: 'ACTIVE',
            version: 1,
            enactedDate: getRealTodayStr(),
            amendments: []
        };
        fin.rules.unshift(newRule);
        appendFinancialLedger({
            scope: 'RULE', accountId: code, accountName: 'Rule Book',
            type: 'RULE', amount: 0, category: 'New Rule Enacted',
            reason: `Enacted "${title}" (${category})`
        });
        showToast('New Financial Rule Enacted into Gazette ✓');
    }
    playTacticalSound('fanfare');
    saveDB(false);
    renderFinancialDisciplineView();
}

function startAmendFinancialRule(ruleId) {
    finRuleEditingId = ruleId;
    renderFinancialDisciplineView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function repealFinancialRule(ruleId) {
    const fin = getFinDB();
    const rule = fin.rules.find(r => r.id === ruleId);
    if (!rule) return;
    const reason = window.prompt(`Repeal "${rule.title}"?\nEnter official Repeal Reason (logged in Master Statement):`, '');
    if (!reason || reason.trim().length < 4) {
        showToast('Repeal cancelled — enter a valid reason.');
        return;
    }
    rule.status = 'REPEALED';
    if (!Array.isArray(rule.amendments)) rule.amendments = [];
    rule.amendments.unshift({ date: getRealTodayStr(), action: 'Repealed', reason: reason.trim() });
    appendFinancialLedger({
        scope: 'RULE', accountId: rule.code, accountName: 'Rule Book',
        type: 'RULE', amount: 0, category: 'Rule Repealed',
        reason: `Repealed "${rule.title}": ${reason.trim()}`
    });
    saveDB(false);
    renderFinancialDisciplineView();
    showToast('Financial Rule Repealed & Logged');
}

function restoreFinancialRule(ruleId) {
    const fin = getFinDB();
    const rule = fin.rules.find(r => r.id === ruleId);
    if (!rule) return;
    rule.status = 'ACTIVE';
    rule.amendments.unshift({ date: getRealTodayStr(), action: 'Re-Enacted', reason: 'Restored to active enforcement' });
    appendFinancialLedger({
        scope: 'RULE', accountId: rule.code, accountName: 'Rule Book',
        type: 'RULE', amount: 0, category: 'Rule Re-Enacted',
        reason: `Re-Enacted "${rule.title}"`
    });
    saveDB(false);
    renderFinancialDisciplineView();
    showToast('Financial Rule Re-Enacted ✓');
}

/* ==========================================================================
   VIEW 3: BANKING SYSTEM — 5 BANKS (SBI, UBGB, BOB, UMBI, PHYSICAL CASH PC)
   ========================================================================== */
function buildBankingSystemHtml(fin, sum) {
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const bank = fin.banks[activeBankKey] || fin.banks.SBI;
    const bal = Number(bank.balance) || 0;
    const isBelowMin = bal < bank.minBalance;
    const shortfall = Math.max(0, Math.round((bank.minBalance - bal) * 100) / 100);
    const pctToMin = Math.min(100, Math.round((bal / Math.max(1, bank.minBalance)) * 100));
    const acctLedger = (fin.ledger || []).filter(tx => tx.accountId === bank.id).slice(0, 20);

    const otherTargets = [
        ...bankKeys.filter(k => k !== bank.id).map(k => ({ val: `BANK:${k}`, label: `Bank: ${fin.banks[k].shortName} (${fin.banks[k].fullName})` })),
        ...['EMERGENCY', 'FUTURE', 'SAVING'].map(k => ({ val: `FUND:${k}`, label: `Fund: ${fin.funds[k].name}` }))
    ];

    const pcDenomHtml = bank.id === 'PC' ? buildPhysicalCashDenominationHtml(bank) : '';

    return `
        <!-- BANKING SYSTEM SUB-SWITCHER: BANKS (5) vs FUNDS (3) -->
        <div class="surface-card" style="margin-bottom:14px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm" onclick="switchFinancialSection('banks', '${bank.id}')">
                    <span class="material-symbols-outlined">account_balance</span> Banks &amp; Cash (5)
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('funds')">
                    <span class="material-symbols-outlined">savings</span> Reserve Funds (3)
                </button>
            </div>
            <div class="chip-row">
                ${bankKeys.map(k => {
                    const b = fin.banks[k];
                    return `
                        <button type="button" class="select-chip ${k === bank.id ? 'active' : ''}" onclick="switchFinancialSection('banks', '${k}')">
                            ${escHtml(b.shortName)} (${formatINR(b.balance)})
                        </button>
                    `;
                }).join('')}
            </div>
        </div>

        <!-- ACTIVE BANK TERMINAL HEADER -->
        <div class="bank-terminal-card ${isBelowMin ? 'bank-low-border' : 'bank-ok-border'}">
            <div class="btc-top">
                <div style="display:flex; align-items:center; gap:13px;">
                    <div class="btc-icon" style="background:${bank.accent || 'var(--navy)'};">
                        <span class="material-symbols-outlined">${bank.icon || 'account_balance'}</span>
                    </div>
                    <div>
                        <span class="mono-pill">${bank.type === 'cash' ? 'ONLINE-CONTROLLED PHYSICAL WALLET' : 'OFFICIAL BANK ACCOUNT TERMINAL'}</span>
                        <h2 class="editorial-title" style="margin-top:2px;">${escHtml(bank.shortName)} — ${escHtml(bank.fullName)}</h2>
                    </div>
                </div>
                <div class="btc-balance-box">
                    <span>AVAILABLE BALANCE</span>
                    <strong style="color:${isBelowMin ? 'var(--crimson)' : 'var(--emerald)'};">${formatINR(bal)}</strong>
                </div>
            </div>

            <!-- MANDATORY MINIMUM BALANCE MONITOR -->
            <div class="min-bal-monitor ${isBelowMin ? 'mbm-warn' : 'mbm-ok'}">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
                    <span style="font-size:0.8rem; font-weight:800;">
                        ${isBelowMin
                            ? `⚠️ Minimum Balance Alert: Current balance is below mandatory ${formatINR(bank.minBalance)} — Short by ${formatINR(shortfall)}! Replenish soon.`
                            : `✓ Mandatory Minimum Balance (${formatINR(bank.minBalance)}) Maintained Successfully`}
                    </span>
                    <span class="mono-pill ${isBelowMin ? 'pill-crimson' : 'pill-emerald'}">Min Req: ${formatINR(bank.minBalance)}</span>
                </div>
                <div style="height:7px; background:rgba(15,35,60,0.08); border-radius:99px; overflow:hidden;">
                    <div style="height:100%; width:${pctToMin}%; background:${isBelowMin ? 'var(--crimson)' : 'var(--emerald)'}; border-radius:99px; transition:width 0.3s ease;"></div>
                </div>
            </div>
        </div>

        <!-- TRANSACTION CONSOLE: DEPOSIT, WITHDRAW, OR TRANSFER -->
        <div class="fin-tx-layout">
            <div class="surface-card">
                <h3 class="section-heading" style="margin-bottom:10px;">
                    ${bank.id === 'PC' ? 'Physical Cash Credit / Spend / Deposit Console' : `${escHtml(bank.shortName)} Deposit, Withdraw & Transfer Console`}
                </h3>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:10px; margin-bottom:10px;">
                    <div>
                        <label class="field-label">Transaction Type *</label>
                        <select id="fin-tx-type" class="form-select" onchange="onFinTxTypeChange()">
                            <option value="CREDIT">+ Deposit / Credit (Add ₹)</option>
                            <option value="DEBIT">- Withdraw / Spend (Deduct ₹)</option>
                            <option value="TRANSFER">⇄ Transfer to Another Bank / Fund</option>
                        </select>
                    </div>
                    <div>
                        <label class="field-label">Amount (₹) *</label>
                        <input type="number" id="fin-tx-amount" class="form-input" min="1" step="0.01" placeholder="e.g., 500">
                    </div>
                    <div>
                        <label class="field-label">Category</label>
                        <select id="fin-tx-category" class="form-select">
                            <option value="Income / Allowance">Income / Allowance</option>
                            <option value="Study / Books / Exam">Study / Books / Exam</option>
                            <option value="Essentials & Food">Essentials &amp; Food</option>
                            <option value="Travel & Transport">Travel &amp; Transport</option>
                            <option value="ATM Cash Withdrawal">ATM Cash Withdrawal</option>
                            <option value="Fund Allocation">Fund Allocation</option>
                            <option value="Bills & Utilities">Bills &amp; Utilities</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>

                <div id="fin-tx-transfer-target-wrap" style="display:none; margin-bottom:10px;">
                    <label class="field-label">Transfer Destination (Bank or Reserve Fund) *</label>
                    <select id="fin-tx-target" class="form-select">
                        ${otherTargets.map(t => `<option value="${t.val}">${escHtml(t.label)}</option>`).join('')}
                    </select>
                </div>

                <div class="form-group">
                    <label class="field-label">Transaction Reason / Remark *</label>
                    <input type="text" id="fin-tx-reason" class="form-input" placeholder="Write exact reason (e.g., Monthly allowance, UPSC books, Emergency deposit)...">
                </div>

                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary" onclick="executeBankTransaction('${bank.id}')">
                        <span class="material-symbols-outlined">check_circle</span> Confirm &amp; Record Transaction
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('statement')">
                        View Full Master Statement →
                    </button>
                </div>
            </div>

            ${pcDenomHtml}
        </div>

        <!-- ACCOUNT MINI STATEMENT -->
        <div class="section-bar">
            <h3 class="section-heading">${escHtml(bank.shortName)} Statement History (${acctLedger.length} Recent)</h3>
            <button type="button" class="btn btn-outline btn-sm no-print" onclick="triggerHDPrint()">
                <span class="material-symbols-outlined">print</span> Print ${escHtml(bank.shortName)} Statement
            </button>
        </div>
        ${buildLedgerTableHtml(acctLedger)}
    `;
}

function buildPhysicalCashDenominationHtml(pcBank) {
    const d = pcBank.denominations || { '500': 0, '200': 0, '100': 0, '50': 0, '20': 0, '10': 0, 'coins': 0 };
    const notes = [
        { k: '500', mult: 500, label: '₹500 Notes' },
        { k: '200', mult: 200, label: '₹200 Notes' },
        { k: '100', mult: 100, label: '₹100 Notes' },
        { k: '50',  mult: 50,  label: '₹50 Notes' },
        { k: '20',  mult: 20,  label: '₹20 Notes' },
        { k: '10',  mult: 10,  label: '₹10 Notes' },
        { k: 'coins', mult: 1, label: 'Coins (₹ Total)' }
    ];
    const countedTotal = notes.reduce((acc, n) => acc + ((parseInt(d[n.k], 10) || 0) * n.mult), 0);

    return `
        <div class="surface-card" style="border-top:3px solid var(--gold-bright);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
                <h3 class="section-heading">Physical Cash Note Counter (Online Control)</h3>
                <span class="mono-pill pill-gold" id="pc-counted-total-pill">Counted: ${formatINR(countedTotal)}</span>
            </div>
            <div class="denom-grid">
                ${notes.map(n => `
                    <div class="denom-row">
                        <label>${n.label}</label>
                        <input type="number" min="0" class="form-input" style="width:76px; padding:5px 8px;"
                            value="${d[n.k] || 0}" oninput="updatePhysicalDenomination('${n.k}', this.value)">
                    </div>
                `).join('')}
            </div>
            <button type="button" class="btn btn-gold btn-block btn-sm" style="margin-top:10px;" onclick="syncPhysicalCashFromCounter()">
                <span class="material-symbols-outlined">sync</span> Sync Wallet Balance to Counted Cash
            </button>
        </div>
    `;
}

function updatePhysicalDenomination(key, val) {
    const fin = getFinDB();
    if (!fin.banks.PC.denominations) fin.banks.PC.denominations = {};
    fin.banks.PC.denominations[key] = Math.max(0, parseInt(val, 10) || 0);
    const d = fin.banks.PC.denominations;
    const tot = (d['500'] || 0) * 500 + (d['200'] || 0) * 200 + (d['100'] || 0) * 100
        + (d['50'] || 0) * 50 + (d['20'] || 0) * 20 + (d['10'] || 0) * 10 + (d['coins'] || 0);
    const pill = document.getElementById('pc-counted-total-pill');
    if (pill) pill.textContent = `Counted: ${formatINR(tot)}`;
    saveDB(false);
}

function syncPhysicalCashFromCounter() {
    const fin = getFinDB();
    const d = fin.banks.PC.denominations || {};
    const counted = (d['500'] || 0) * 500 + (d['200'] || 0) * 200 + (d['100'] || 0) * 100
        + (d['50'] || 0) * 50 + (d['20'] || 0) * 20 + (d['10'] || 0) * 10 + (d['coins'] || 0);
    const prev = Number(fin.banks.PC.balance) || 0;
    const diff = counted - prev;
    if (diff === 0) {
        showToast('Physical Cash wallet already matches note counter ✓');
        return;
    }
    fin.banks.PC.balance = counted;
    appendFinancialLedger({
        scope: 'CASH', accountId: 'PC', accountName: 'Physical Cash (PC)',
        type: diff > 0 ? 'CREDIT' : 'DEBIT',
        amount: Math.abs(diff),
        balanceAfter: counted,
        category: 'Wallet Denomination Sync',
        reason: `Cash count reconciliation (${formatINR(prev)} → ${formatINR(counted)})`
    });
    playTacticalSound('tick');
    saveDB(false);
    renderFinancialDisciplineView();
    showToast(`Physical Cash Synced to ${formatINR(counted)} ✓`);
}

function onFinTxTypeChange() {
    const t = document.getElementById('fin-tx-type')?.value;
    const wrap = document.getElementById('fin-tx-transfer-target-wrap');
    if (wrap) wrap.style.display = (t === 'TRANSFER') ? 'block' : 'none';
}

function executeBankTransaction(bankKey) {
    const fin = getFinDB();
    const bank = fin.banks[bankKey];
    if (!bank) return;

    const txType = document.getElementById('fin-tx-type')?.value || 'CREDIT';
    const amount = parseFloat(document.getElementById('fin-tx-amount')?.value);
    const category = document.getElementById('fin-tx-category')?.value || 'General';
    const reason = document.getElementById('fin-tx-reason')?.value.trim() || '';

    if (isNaN(amount) || amount <= 0) {
        showToast('Enter a valid amount greater than ₹0.');
        return;
    }
    if (reason.length < 3) {
        showToast('Please enter a clear Transaction Reason.');
        return;
    }

    const curBal = Number(bank.balance) || 0;
    const scope = bank.id === 'PC' ? 'CASH' : 'BANK';

    if (txType === 'CREDIT') {
        bank.balance = Math.round((curBal + amount) * 100) / 100;
        appendFinancialLedger({
            scope, accountId: bank.id, accountName: `${bank.shortName} (${bank.fullName})`,
            type: 'CREDIT', amount, balanceAfter: bank.balance, category, reason
        });
        showToast(`Deposited ${formatINR(amount)} to ${bank.shortName} ✓`);
    } else if (txType === 'DEBIT') {
        const nextBal = Math.round((curBal - amount) * 100) / 100;
        if (nextBal < 0) {
            showToast(`Insufficient balance in ${bank.shortName} (Available: ${formatINR(curBal)}).`);
            return;
        }
        if (nextBal < bank.minBalance) {
            const ok = window.confirm(`Warning: This withdrawal drops ${bank.shortName} to ${formatINR(nextBal)}, which is BELOW the mandatory minimum of ${formatINR(bank.minBalance)}. Proceed?`);
            if (!ok) return;
        }
        bank.balance = nextBal;
        appendFinancialLedger({
            scope, accountId: bank.id, accountName: `${bank.shortName} (${bank.fullName})`,
            type: 'DEBIT', amount, balanceAfter: bank.balance, category, reason
        });
        showToast(`Withdrawn ${formatINR(amount)} from ${bank.shortName}`);
    } else if (txType === 'TRANSFER') {
        const destStr = document.getElementById('fin-tx-target')?.value || '';
        const [destKind, destId] = destStr.split(':');
        const nextBal = Math.round((curBal - amount) * 100) / 100;
        if (nextBal < 0) {
            showToast(`Insufficient balance in ${bank.shortName} for transfer.`);
            return;
        }
        if (nextBal < bank.minBalance) {
            const ok = window.confirm(`Notice: Transfer drops ${bank.shortName} below mandatory minimum (${formatINR(bank.minBalance)}). Continue?`);
            if (!ok) return;
        }
        bank.balance = nextBal;
        let destLabel = destId;
        if (destKind === 'BANK' && fin.banks[destId]) {
            fin.banks[destId].balance = Math.round(((Number(fin.banks[destId].balance) || 0) + amount) * 100) / 100;
            destLabel = fin.banks[destId].shortName;
            appendFinancialLedger({
                scope: destId === 'PC' ? 'CASH' : 'BANK',
                accountId: destId, accountName: `${fin.banks[destId].shortName} (${fin.banks[destId].fullName})`,
                type: 'CREDIT', amount, balanceAfter: fin.banks[destId].balance,
                category: 'Inter-Account Transfer', reason: `Received from ${bank.shortName}: ${reason}`
            });
        } else if (destKind === 'FUND' && fin.funds[destId]) {
            fin.funds[destId].balance = Math.round(((Number(fin.funds[destId].balance) || 0) + amount) * 100) / 100;
            destLabel = fin.funds[destId].name;
            appendFinancialLedger({
                scope: 'FUND',
                accountId: destId, accountName: fin.funds[destId].name,
                type: 'CREDIT', amount, balanceAfter: fin.funds[destId].balance,
                category: 'Fund Allocation', reason: `Funded from ${bank.shortName}: ${reason}`
            });
        }
        appendFinancialLedger({
            scope, accountId: bank.id, accountName: `${bank.shortName} (${bank.fullName})`,
            type: 'TRANSFER', amount, balanceAfter: bank.balance,
            category: 'Transfer Out', reason: `Transferred to ${destLabel}: ${reason}`
        });
        showToast(`Transferred ${formatINR(amount)} from ${bank.shortName} → ${destLabel} ✓`);
    }

    playTacticalSound('tick');
    saveDB(false);
    renderFinancialDisciplineView();
}

/* ==========================================================================
   VIEW 4: 3 SOVEREIGN RESERVE FUNDS (EMERGENCY ₹5K, FUTURE ₹2K, SAVING ₹10K)
   ========================================================================== */
function buildFundsVaultHtml(fin, sum) {
    const fundKeys = ['EMERGENCY', 'FUTURE', 'SAVING'];
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const fundLedger = (fin.ledger || []).filter(tx => tx.scope === 'FUND').slice(0, 20);

    return `
        <div class="surface-card" style="margin-bottom:14px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('banks', 'SBI')">
                    <span class="material-symbols-outlined">account_balance</span> Banks &amp; Cash (5)
                </button>
                <button type="button" class="btn btn-primary btn-sm" onclick="switchFinancialSection('funds')">
                    <span class="material-symbols-outlined">savings</span> Reserve Funds (3)
                </button>
            </div>
            <span class="mono-pill pill-emerald">Total Reserve Funds: ${formatINR(sum.totalFunds)}</span>
        </div>

        <div class="fin-funds-grid">
            ${fundKeys.map(k => {
                const f = fin.funds[k];
                const bal = Number(f.balance) || 0;
                const ok = bal >= f.minBalance;
                const pct = Math.min(100, Math.round((bal / Math.max(1, f.minBalance)) * 100));
                const short = Math.max(0, Math.round((f.minBalance - bal) * 100) / 100);
                return `
                    <div class="surface-card fund-vault-card ${ok ? 'fund-ok' : 'fund-low'}">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                            <div style="display:flex; align-items:center; gap:9px;">
                                <div class="fv-icon"><span class="material-symbols-outlined">${f.icon}</span></div>
                                <div>
                                    <h3 style="font-size:0.98rem; font-weight:800; color:var(--navy);">${escHtml(f.name)}</h3>
                                    <div style="font-size:0.72rem; color:var(--text-secondary);">${escHtml(f.purpose)}</div>
                                </div>
                            </div>
                        </div>

                        <div style="margin:12px 0;">
                            <div style="display:flex; justify-content:space-between; align-items:baseline;">
                                <strong style="font-size:1.35rem; color:${ok ? 'var(--emerald)' : 'var(--crimson)'};">${formatINR(bal)}</strong>
                                <span style="font-size:0.75rem; font-weight:800; color:var(--text-secondary);">Min: ${formatINR(f.minBalance)}</span>
                            </div>
                            <div style="height:7px; background:var(--bg-muted); border-radius:99px; overflow:hidden; margin-top:6px;">
                                <div style="height:100%; width:${pct}%; background:${ok ? 'var(--emerald)' : 'var(--crimson)'}; border-radius:99px;"></div>
                            </div>
                            <div style="font-size:0.72rem; font-weight:700; margin-top:5px; color:${ok ? 'var(--emerald)' : 'var(--crimson)'};">
                                ${ok ? '✓ Mandatory Minimum Achieved' : `⚠️ Short by ${formatINR(short)} — Complete ASAP`}
                            </div>
                        </div>

                        <div style="display:grid; gap:7px; padding-top:10px; border-top:1px solid var(--border-light);">
                            <input type="number" min="1" step="0.01" id="fund-amt-${k}" class="form-input" placeholder="Amount (₹)">
                            <select id="fund-src-${k}" class="form-select" style="font-size:0.78rem;">
                                <option value="EXTERNAL">External / Direct Deposit</option>
                                ${bankKeys.map(bk => `<option value="${bk}">Link to ${fin.banks[bk].shortName} (${formatINR(fin.banks[bk].balance)})</option>`).join('')}
                            </select>
                            <input type="text" id="fund-rsn-${k}" class="form-input" placeholder="Reason (required)...">
                            <div style="display:flex; gap:6px;">
                                <button type="button" class="btn btn-emerald btn-sm" style="flex:1;" onclick="executeFundAction('${k}', 'CREDIT')">+ Add to Fund</button>
                                <button type="button" class="btn btn-danger-outline btn-sm" style="flex:1;" onclick="executeFundAction('${k}', 'DEBIT')">- Withdraw</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>

        <div class="section-bar">
            <h3 class="section-heading">Reserve Funds Transaction History (${fundLedger.length})</h3>
        </div>
        ${buildLedgerTableHtml(fundLedger)}
    `;
}

function executeFundAction(fundKey, action) {
    const fin = getFinDB();
    const fund = fin.funds[fundKey];
    if (!fund) return;
    const amount = parseFloat(document.getElementById(`fund-amt-${fundKey}`)?.value);
    const srcKey = document.getElementById(`fund-src-${fundKey}`)?.value || 'EXTERNAL';
    const reason = document.getElementById(`fund-rsn-${fundKey}`)?.value.trim() || '';

    if (isNaN(amount) || amount <= 0) { showToast('Enter a valid amount.'); return; }
    if (reason.length < 3) { showToast('Enter a clear reason for this fund operation.'); return; }

    if (action === 'CREDIT') {
        if (srcKey !== 'EXTERNAL' && fin.banks[srcKey]) {
            const b = fin.banks[srcKey];
            if ((Number(b.balance) || 0) < amount) {
                showToast(`Insufficient balance in ${b.shortName}.`);
                return;
            }
            b.balance = Math.round(((Number(b.balance) || 0) - amount) * 100) / 100;
            appendFinancialLedger({
                scope: srcKey === 'PC' ? 'CASH' : 'BANK',
                accountId: srcKey, accountName: `${b.shortName} (${b.fullName})`,
                type: 'TRANSFER', amount, balanceAfter: b.balance,
                category: 'Fund Deposit', reason: `Allocated to ${fund.name}: ${reason}`
            });
        }
        fund.balance = Math.round(((Number(fund.balance) || 0) + amount) * 100) / 100;
        appendFinancialLedger({
            scope: 'FUND', accountId: fund.id, accountName: fund.name,
            type: 'CREDIT', amount, balanceAfter: fund.balance,
            category: 'Fund Contribution', reason: `${srcKey !== 'EXTERNAL' ? 'From ' + srcKey + ': ' : ''}${reason}`
        });
        showToast(`Added ${formatINR(amount)} to ${fund.name} ✓`);
    } else {
        const next = Math.round(((Number(fund.balance) || 0) - amount) * 100) / 100;
        if (next < 0) { showToast(`Insufficient balance in ${fund.name}.`); return; }
        if (next < fund.minBalance) {
            const ok = window.confirm(`Warning: Drawing ${formatINR(amount)} drops ${fund.name} below mandatory minimum (${formatINR(fund.minBalance)}). Confirm?`);
            if (!ok) return;
        }
        fund.balance = next;
        if (srcKey !== 'EXTERNAL' && fin.banks[srcKey]) {
            const b = fin.banks[srcKey];
            b.balance = Math.round(((Number(b.balance) || 0) + amount) * 100) / 100;
            appendFinancialLedger({
                scope: srcKey === 'PC' ? 'CASH' : 'BANK',
                accountId: srcKey, accountName: `${b.shortName} (${b.fullName})`,
                type: 'CREDIT', amount, balanceAfter: b.balance,
                category: 'Fund Withdrawal In', reason: `From ${fund.name}: ${reason}`
            });
        }
        appendFinancialLedger({
            scope: 'FUND', accountId: fund.id, accountName: fund.name,
            type: 'DEBIT', amount, balanceAfter: fund.balance,
            category: 'Fund Withdrawal', reason
        });
        showToast(`Withdrawn ${formatINR(amount)} from ${fund.name}`);
    }

    playTacticalSound('tick');
    saveDB(false);
    renderFinancialDisciplineView();
}

/* ==========================================================================
   VIEW 5: MASTER BANK STATEMENT (ALL HISTORY + FILTERS + A4 PRINT)
   ========================================================================== */
function buildMasterStatementHtml(fin, sum) {
    const q = finStmtSearch.trim().toLowerCase();
    const filtered = (fin.ledger || []).filter(tx => {
        const matchScope = finStmtCatFilter === 'ALL' || tx.scope === finStmtCatFilter;
        const matchQ = !q
            || (tx.accountName && tx.accountName.toLowerCase().includes(q))
            || (tx.reason && tx.reason.toLowerCase().includes(q))
            || (tx.category && tx.category.toLowerCase().includes(q))
            || (tx.date && tx.date.includes(q));
        return matchScope && matchQ;
    });

    const totalCredits = filtered.filter(t => t.type === 'CREDIT').reduce((a, t) => a + (Number(t.amount) || 0), 0);
    const totalDebits = filtered.filter(t => t.type === 'DEBIT' || t.type === 'TRANSFER').reduce((a, t) => a + (Number(t.amount) || 0), 0);

    return `
        <div class="surface-card no-print" style="margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div class="chip-row">
                ${[
                    { id: 'ALL',  lbl: 'All History' },
                    { id: 'BANK', lbl: 'Banks (SBI/UBGB/BOB/UMBI)' },
                    { id: 'CASH', lbl: 'Physical Cash' },
                    { id: 'FUND', lbl: 'Funds (3)' },
                    { id: 'RULE', lbl: 'Rule Book Laws' }
                ].map(c => `
                    <button type="button" class="select-chip ${finStmtCatFilter === c.id ? 'active' : ''}"
                        onclick="finStmtCatFilter='${c.id}'; renderFinancialDisciplineView()">${c.lbl}</button>
                `).join('')}
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
                <input type="text" class="form-input" style="max-width:230px;" placeholder="Search bank, reason, date..."
                    value="${escHtml(finStmtSearch)}" oninput="finStmtSearch=this.value; renderFinancialDisciplineView()">
                <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                    <span class="material-symbols-outlined">print</span> Print A4 Statement
                </button>
            </div>
        </div>

        <!-- PRINTABLE A4 OFFICIAL FINANCIAL STATEMENT -->
        <div class="constitution-a4-sheet" style="max-width:100%; padding:28px 32px;">
            <div class="a4-gazette-header" style="margin-bottom:16px;">
                <img src="assets/state-emblem-india.svg" alt="State Emblem" class="a4-gazette-emblem">
                <div class="a4-gazette-eyebrow">UNIVERSAL MANDATE PORTAL • OFFICIAL CONSOLIDATED BANK &amp; GOVERNANCE STATEMENT</div>
                <h2 class="a4-gazette-title" style="margin-bottom:4px;">Master Financial Discipline Statement</h2>
                <div style="font-size:0.78rem; color:var(--text-secondary); font-weight:700;">
                    Generated: ${formatDisplayDate(TODAY_STR)} &nbsp;•&nbsp;
                    Total Portfolio: <strong style="color:var(--navy);">${formatINR(sum.grandTotal)}</strong> &nbsp;•&nbsp;
                    Credits: <strong style="color:var(--emerald);">+${formatINR(totalCredits)}</strong> &nbsp;•&nbsp;
                    Debits/Transfers: <strong style="color:var(--crimson);">-${formatINR(totalDebits)}</strong>
                </div>
            </div>

            ${buildLedgerTableHtml(filtered)}
        </div>
    `;
}

function buildLedgerTableHtml(entries) {
    if (!entries || entries.length === 0) {
        return `<div class="surface-card text-center" style="padding:28px; color:var(--text-muted);">No transactions or rule records logged yet.</div>`;
    }
    return `
        <div class="data-table-wrap">
            <table class="clean-data-table">
                <thead>
                    <tr>
                        <th>Date &amp; Time</th>
                        <th>Account / Module</th>
                        <th>Type</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Balance After</th>
                        <th>Reason / Official Detail</th>
                    </tr>
                </thead>
                <tbody>
                    ${entries.map(tx => {
                        const isCredit = tx.type === 'CREDIT';
                        const isRule = tx.type === 'RULE';
                        const badgeCls = isRule ? 'pill-gold' : (isCredit ? 'pill-emerald' : 'pill-crimson');
                        return `
                            <tr>
                                <td style="white-space:nowrap; font-size:0.76rem;">
                                    <strong>${escHtml(tx.date)}</strong><br>
                                    <span style="color:var(--text-muted);">${escHtml(tx.time || '')}</span>
                                </td>
                                <td style="font-weight:800; color:var(--navy);">${escHtml(tx.accountName)}</td>
                                <td><span class="mono-pill ${badgeCls}">${escHtml(tx.type)}</span></td>
                                <td style="font-size:0.77rem;">${escHtml(tx.category)}</td>
                                <td style="font-weight:800; color:${isRule ? 'var(--navy)' : (isCredit ? 'var(--emerald)' : 'var(--crimson)')};">
                                    ${isRule ? '—' : `${isCredit ? '+' : '-'}${formatINR(tx.amount)}`}
                                </td>
                                <td style="font-weight:700;">${tx.balanceAfter !== null && tx.balanceAfter !== undefined ? formatINR(tx.balanceAfter) : '—'}</td>
                                <td style="max-width:280px; font-size:0.78rem;">${escHtml(tx.reason)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}
