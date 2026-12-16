/* ==========================================================================
   js/views/financial-discipline.js — Multi-Screen Themed Financial Discipline Portal:
   1. Clean 4-Button Portal Home (Rule Book, Banking System, Bank Statement, Overview)
   2. Overview (Portfolio KPIs, 5 Banks Snapshot & 3 Funds Snapshot — Zero Clutter)
   3. Banking System Hub (5 Official Logo Cards: SBI, UBGB, BOB, UMBI, PC + Funds Button)
   4. Dedicated Official-Themed Bank Dashboards (SBI, UBGB, BOB, UMBI, PC)
   5. Dedicated Reserve Funds Hub & Individual Themed Fund Dashboards (Emergency, Future, Saving)
   6. Themed Financial Rule Book & Master Bank Statement (Back Buttons on Every Screen)
   ========================================================================== */

let activeFinSection = 'home';     // 'home' | 'overview' | 'rules' | 'banks_hub' | 'bank_detail' | 'funds_hub' | 'fund_detail' | 'statement'
let activeBankKey = 'SBI';         // 'SBI' | 'UBGB' | 'BOB' | 'UMBI' | 'PC'
let activeFundKey = 'EMERGENCY';   // 'EMERGENCY' | 'FUTURE' | 'SAVING'
let activeBankTxMode = 'CREDIT';   // 'CREDIT' | 'DEBIT' | 'TRANSFER'
let activeFundTxMode = 'CREDIT';   // 'CREDIT' | 'DEBIT'
let finRuleFilter = 'ACTIVE';      // 'ACTIVE' | 'REPEALED' | 'ALL'
let finStmtCatFilter = 'ALL';      // 'ALL' | 'BANK' | 'CASH' | 'FUND' | 'RULE'
let finStmtSearch = '';
let finRuleEditingId = null;

const BANK_BRAND_META = {
    SBI: {
        shortName: 'SBI',
        fullName: 'State Bank of India',
        tagline: 'Pure Banking, Nothing Else • Personal Sovereign Account',
        logo: 'assets/logos/sbi-logo.svg',
        logoAlt: 'State Bank of India Logo',
        themeClass: 'fin-theme-sbi',
        badgeText: 'PUBLIC SECTOR BANKING TERMINAL',
        logoBg: '#FFFFFF'
    },
    UBGB: {
        shortName: 'UBGB',
        fullName: 'Uttar Bihar Gramin Bank',
        tagline: 'Regional Heritage Banking • Trusted Deposit Terminal',
        logo: 'assets/logos/ubgb-logo.jpg',
        logoAlt: 'Uttar Bihar Gramin Bank Logo',
        themeClass: 'fin-theme-ubgb',
        badgeText: 'REGIONAL RURAL BANKING TERMINAL',
        logoBg: '#FFFFFF'
    },
    BOB: {
        shortName: 'BOB',
        fullName: 'Bank of Baroda',
        tagline: "India's International Bank • Digital Treasury Account",
        logo: 'assets/logos/bob-logo.png',
        logoAlt: 'Bank of Baroda Logo',
        themeClass: 'fin-theme-bob',
        badgeText: 'BARODA DIGITAL BANKING TERMINAL',
        logoBg: '#FFFFFF'
    },
    UMBI: {
        shortName: 'UMBI',
        fullName: 'Universal Mandate Bank of India',
        tagline: 'Sovereign Mandate Reserve • Official Institutional Vault',
        logo: 'assets/state-emblem-india.svg',
        logoAlt: 'State Emblem of India — UMBI',
        themeClass: 'fin-theme-umbi',
        badgeText: 'SOVEREIGN MANDATE TREASURY BANK',
        logoBg: '#FFFDF7'
    },
    PC: {
        shortName: 'PC',
        fullName: 'Physical Cash',
        tagline: 'Online-Controlled Cash Wallet & Denomination Vault',
        logo: 'assets/logos/pc-cash.svg',
        logoAlt: 'Physical Cash Wallet Logo',
        themeClass: 'fin-theme-pc',
        badgeText: 'PHYSICAL CASH WALLET CONSOLE',
        logoBg: '#ECFDF5'
    }
};

const FUND_BRAND_META = {
    EMERGENCY: {
        id: 'EMERGENCY',
        title: 'Emergency Fund',
        subtitle: 'Immediate Medical, Crisis & Contingency Shield',
        icon: 'health_and_safety',
        themeClass: 'fin-theme-fund-emergency',
        badgeText: 'PRIORITY CONTINGENCY SHIELD'
    },
    FUTURE: {
        id: 'FUTURE',
        title: 'Future Fund',
        subtitle: 'Higher Education, Exam Milestones & Strategic Growth',
        icon: 'rocket_launch',
        themeClass: 'fin-theme-fund-future',
        badgeText: 'STRATEGIC HORIZON RESERVE'
    },
    SAVING: {
        id: 'SAVING',
        title: 'Saving Fund',
        subtitle: 'Long-Term Wealth Preservation & Capital Compounding',
        icon: 'savings',
        themeClass: 'fin-theme-fund-saving',
        badgeText: 'SOVEREIGN CAPITAL TREASURY'
    }
};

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
    let compliantCount = 0;

    bankKeys.forEach(k => {
        const b = fin.banks[k];
        if (!b) return;
        const bal = Number(b.balance) || 0;
        if (k === 'PC') totalCash += bal;
        else totalBanks += bal;
        if (bal >= b.minBalance) compliantCount++;
    });

    fundKeys.forEach(k => {
        const f = fin.funds[k];
        if (!f) return;
        const bal = Number(f.balance) || 0;
        totalFunds += bal;
        if (bal >= f.minBalance) compliantCount++;
    });

    return {
        totalBanks,
        totalCash,
        totalLiquid: totalBanks + totalCash,
        totalFunds,
        grandTotal: totalBanks + totalCash + totalFunds,
        compliantCount,
        totalTracked: 8
    };
}

function switchFinancialSection(sec, subKey) {
    // Support backward-compatible aliases
    if (sec === 'banks') {
        if (subKey) {
            activeFinSection = 'bank_detail';
            activeBankKey = subKey;
            activeBankTxMode = 'CREDIT';
        } else {
            activeFinSection = 'banks_hub';
        }
    } else if (sec === 'funds') {
        if (subKey) {
            activeFinSection = 'fund_detail';
            activeFundKey = subKey;
            activeFundTxMode = 'CREDIT';
        } else {
            activeFinSection = 'funds_hub';
        }
    } else {
        activeFinSection = sec;
        if (sec === 'bank_detail' && subKey) {
            activeBankKey = subKey;
            activeBankTxMode = 'CREDIT';
        }
        if (sec === 'fund_detail' && subKey) {
            activeFundKey = subKey;
            activeFundTxMode = 'CREDIT';
        }
    }
    finRuleEditingId = null;
    renderFinancialDisciplineView(document.getElementById('main-content'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function renderFinancialDisciplineView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'financial-discipline.html');

    const fin = getFinDB();
    const sum = computeFinancialSummary();
    const ws = document.getElementById('fin-workspace-mount');
    if (!ws) return;

    if (activeFinSection === 'overview') {
        ws.innerHTML = buildFinancialOverviewHtml(fin, sum);
    } else if (activeFinSection === 'rules') {
        ws.innerHTML = buildFinancialRuleBookHtml(fin);
    } else if (activeFinSection === 'banks_hub') {
        ws.innerHTML = buildBankingHubHtml(fin, sum);
    } else if (activeFinSection === 'bank_detail') {
        ws.innerHTML = buildBankDetailDashboardHtml(fin, sum);
    } else if (activeFinSection === 'funds_hub') {
        ws.innerHTML = buildFundsHubHtml(fin, sum);
    } else if (activeFinSection === 'fund_detail') {
        ws.innerHTML = buildFundDetailDashboardHtml(fin, sum);
    } else if (activeFinSection === 'statement') {
        ws.innerHTML = buildMasterStatementHtml(fin, sum);
    } else {
        ws.innerHTML = buildFinancialHomeHtml(fin, sum);
    }
}

/* ==========================================================================
   SCREEN 1: FINANCIAL DISCIPLINE PORTAL HOME (CLEAN 4-BUTTON LAUNCHPAD)
   ========================================================================== */
function buildFinancialHomeHtml(fin, sum) {
    const activeRulesCount = (fin.rules || []).filter(r => r.status === 'ACTIVE').length;
    const ledgerCount = (fin.ledger || []).length;

    return `
        <div class="fin-screen fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="renderTab('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Home
                </button>
                <div class="toolbar-actions">
                    <span class="mono-pill pill-emerald">Portfolio: ${formatINR(sum.grandTotal)}</span>
                </div>
            </div>

            <div class="fin-portal-masthead">
                <div class="fpm-left">
                    <div class="fpm-emblem-ring">
                        <span class="material-symbols-outlined">account_balance_wallet</span>
                    </div>
                    <div>
                        <span class="mono-pill">SOVEREIGN TREASURY &amp; MONETARY SYSTEM</span>
                        <h1 class="fin-display-title">Financial Discipline Portal</h1>
                        <p class="muted-sub">Select a dedicated division below to manage laws, banks, funds, statements &amp; overview.</p>
                    </div>
                </div>
            </div>

            <!-- 4 PRIMARY PORTAL BUTTONS: RULE BOOK, BANKING SYSTEM, BANK STATEMENT, OVERVIEW -->
            <div class="fin-home-four-grid">
                <button type="button" class="fin-home-tile tile-rules" onclick="switchFinancialSection('rules')">
                    <div class="fht-top">
                        <div class="fht-icon"><span class="material-symbols-outlined">policy</span></div>
                        <span class="fht-badge">${activeRulesCount} Active</span>
                    </div>
                    <div class="fht-body">
                        <h2>Rule Book</h2>
                        <p>Financial laws, enactments, amendments &amp; official A4 gazette rules</p>
                    </div>
                    <div class="fht-footer">
                        <span>Open Rule Book</span>
                        <span class="material-symbols-outlined">arrow_forward</span>
                    </div>
                </button>

                <button type="button" class="fin-home-tile tile-banking" onclick="switchFinancialSection('banks_hub')">
                    <div class="fht-top">
                        <div class="fht-icon"><span class="material-symbols-outlined">account_balance</span></div>
                        <span class="fht-badge">${formatINR(sum.grandTotal)}</span>
                    </div>
                    <div class="fht-body">
                        <h2>Banking System</h2>
                        <p>5 Official Banks (SBI, UBGB, BOB, UMBI, PC) &amp; Reserve Funds</p>
                    </div>
                    <div class="fht-footer">
                        <span>Open Banking System</span>
                        <span class="material-symbols-outlined">arrow_forward</span>
                    </div>
                </button>

                <button type="button" class="fin-home-tile tile-statement" onclick="switchFinancialSection('statement')">
                    <div class="fht-top">
                        <div class="fht-icon"><span class="material-symbols-outlined">receipt_long</span></div>
                        <span class="fht-badge">${ledgerCount} Entries</span>
                    </div>
                    <div class="fht-body">
                        <h2>Bank Statement</h2>
                        <p>Consolidated audit history, smart filters &amp; printable A4 statement</p>
                    </div>
                    <div class="fht-footer">
                        <span>Open Bank Statement</span>
                        <span class="material-symbols-outlined">arrow_forward</span>
                    </div>
                </button>

                <button type="button" class="fin-home-tile tile-overview" onclick="switchFinancialSection('overview')">
                    <div class="fht-top">
                        <div class="fht-icon"><span class="material-symbols-outlined">dashboard</span></div>
                        <span class="fht-badge">${sum.compliantCount} / ${sum.totalTracked} Met</span>
                    </div>
                    <div class="fht-body">
                        <h2>Overview</h2>
                        <p>Complete portfolio summary, banks snapshot &amp; reserve funds tracker</p>
                    </div>
                    <div class="fht-footer">
                        <span>Open Overview</span>
                        <span class="material-symbols-outlined">arrow_forward</span>
                    </div>
                </button>
            </div>
        </div>
    `;
}

/* ==========================================================================
   SCREEN 2: OVERVIEW (PORTFOLIO KPIS + 5 BANKS & 3 FUNDS SNAPSHOT — NO ALERTS BOX)
   ========================================================================== */
function buildFinancialOverviewHtml(fin, sum) {
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const fundKeys = ['EMERGENCY', 'FUTURE', 'SAVING'];

    return `
        <div class="fin-screen fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Financial Portal
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Print A4 PDF
                    </button>
                </div>
            </div>

            <div class="surface-card fin-hero-card">
                <div>
                    <span class="mono-pill">PORTFOLIO OVERVIEW &amp; TREASURY SUMMARY</span>
                    <h1 class="editorial-title" style="margin-top:4px; font-size:1.34rem;">Financial Discipline Overview</h1>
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
                        <strong style="color:${sum.compliantCount === sum.totalTracked ? 'var(--emerald)' : 'var(--crimson)'};">${sum.compliantCount} / ${sum.totalTracked}</strong>
                    </div>
                </div>
            </div>

            <div class="fin-overview-split">
                <div class="surface-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <h3 class="section-heading">5 Banking Accounts &amp; Physical Cash</h3>
                        <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('banks_hub')">Open Banking →</button>
                    </div>
                    <div class="fin-mini-list">
                        ${bankKeys.map(k => {
                            const b = fin.banks[k];
                            const meta = BANK_BRAND_META[k];
                            const ok = (Number(b.balance) || 0) >= b.minBalance;
                            return `
                                <div class="fin-mini-row" onclick="switchFinancialSection('bank_detail', '${k}')">
                                    <div style="display:flex; align-items:center; gap:10px;">
                                        <div class="fin-mini-logo" style="background:${meta.logoBg};">
                                            <img src="${meta.logo}" alt="${escHtml(meta.logoAlt)}">
                                        </div>
                                        <div>
                                            <strong style="color:var(--navy);">${escHtml(meta.shortName)} — ${escHtml(meta.fullName)}</strong>
                                            <div style="font-size:0.71rem; color:${ok ? 'var(--emerald)' : 'var(--crimson)'}; font-weight:700;">
                                                ${ok ? `Compliant (Min ${formatINR(b.minBalance)}) ✓` : `Min Required: ${formatINR(b.minBalance)}`}
                                            </div>
                                        </div>
                                    </div>
                                    <strong style="font-size:0.95rem; color:${ok ? 'var(--navy)' : 'var(--crimson)'};">${formatINR(b.balance)}</strong>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <div class="surface-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <h3 class="section-heading">3 Sovereign Reserve Funds</h3>
                        <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('funds_hub')">Open Funds →</button>
                    </div>
                    <div class="fin-mini-list">
                        ${fundKeys.map(k => {
                            const f = fin.funds[k];
                            const ok = (Number(f.balance) || 0) >= f.minBalance;
                            const pct = Math.min(100, Math.round(((Number(f.balance) || 0) / Math.max(1, f.minBalance)) * 100));
                            return `
                                <div class="fin-mini-row" style="flex-direction:column; align-items:stretch; gap:6px;" onclick="switchFinancialSection('fund_detail', '${k}')">
                                    <div style="display:flex; justify-content:space-between; align-items:center;">
                                        <strong style="color:var(--navy);">${escHtml(f.name)}</strong>
                                        <strong style="color:${ok ? 'var(--emerald)' : 'var(--crimson)'};">${formatINR(f.balance)} / ${formatINR(f.minBalance)}</strong>
                                    </div>
                                    <div style="height:6px; background:var(--bg-muted); border-radius:99px; overflow:hidden;">
                                        <div style="height:100%; width:${pct}%; background:${ok ? 'var(--emerald)' : 'var(--crimson)'}; border-radius:99px; transition:width 0.35s ease;"></div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* ==========================================================================
   SCREEN 3: BANKING SYSTEM HUB (5 OFFICIAL LOGO BANK CARDS + FUNDS BUTTON AT BOTTOM)
   ========================================================================== */
function buildBankingHubHtml(fin, sum) {
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];

    return `
        <div class="fin-screen fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Financial Portal
                </button>
                <div class="toolbar-actions">
                    <span class="mono-pill">Banks + Cash: ${formatINR(sum.totalLiquid)}</span>
                </div>
            </div>

            <div class="fin-hub-header">
                <div>
                    <span class="mono-pill">MULTI-BANK TREASURY HUB</span>
                    <h1 class="fin-display-title">Banking System</h1>
                    <p class="muted-sub">Choose a bank account to launch its dedicated official-themed banking dashboard.</p>
                </div>
            </div>

            <!-- 5 OFFICIAL BANK BUTTONS: SBI, UBGB, BOB, UMBI, PC -->
            <div class="bank-selector-grid">
                ${bankKeys.map((k, idx) => {
                    const b = fin.banks[k];
                    const meta = BANK_BRAND_META[k];
                    const bal = Number(b.balance) || 0;
                    const ok = bal >= b.minBalance;
                    return `
                        <button type="button" class="bank-brand-card ${meta.themeClass}-card" style="--stagger:${idx};"
                            onclick="switchFinancialSection('bank_detail', '${k}')">
                            <div class="bbc-logo-frame" style="background:${meta.logoBg};">
                                <img src="${meta.logo}" alt="${escHtml(meta.logoAlt)}" class="bbc-logo-img ${k === 'BOB' ? 'logo-wide' : ''}">
                            </div>
                            <div class="bbc-short">${escHtml(meta.shortName)}</div>
                            <div class="bbc-full">${escHtml(meta.fullName)}</div>
                            <div class="bbc-balance-pill ${ok ? 'bal-ok' : 'bal-low'}">
                                ${formatINR(bal)}
                            </div>
                            <div class="bbc-enter-row">
                                <span>Open Dashboard</span>
                                <span class="material-symbols-outlined">arrow_forward</span>
                            </div>
                        </button>
                    `;
                }).join('')}
            </div>

            <!-- DEDICATED FUNDS BUTTON AT THE BOTTOM OF BANKING SYSTEM -->
            <div class="fin-funds-launch-wrap">
                <button type="button" class="fin-funds-launch-btn" onclick="switchFinancialSection('funds_hub')">
                    <div class="ffl-left">
                        <div class="ffl-icon">
                            <span class="material-symbols-outlined">savings</span>
                        </div>
                        <div class="ffl-text">
                            <span class="ffl-eyebrow">SOVEREIGN RESERVE VAULTS</span>
                            <h3>Reserve Funds</h3>
                            <p>Emergency Fund • Future Fund • Saving Fund</p>
                        </div>
                    </div>
                    <div class="ffl-right">
                        <div class="ffl-total">
                            <span>TOTAL FUNDS</span>
                            <strong>${formatINR(sum.totalFunds)}</strong>
                        </div>
                        <span class="material-symbols-outlined ffl-arrow">arrow_forward</span>
                    </div>
                </button>
            </div>
        </div>
    `;
}

/* ==========================================================================
   SCREEN 4: DEDICATED OFFICIAL-THEMED BANK DASHBOARD (SBI / UBGB / BOB / UMBI / PC)
   ========================================================================== */
function setBankTxMode(mode) {
    activeBankTxMode = mode;
    const sel = document.getElementById('fin-tx-type');
    if (sel) sel.value = mode;
    document.querySelectorAll('.bank-mode-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    onFinTxTypeChange();
}

function quickFillBankAmount(val) {
    const el = document.getElementById('fin-tx-amount');
    if (el) {
        el.value = val;
        el.focus();
    }
}

function buildBankDetailDashboardHtml(fin, sum) {
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const bank = fin.banks[activeBankKey] || fin.banks.SBI;
    const meta = BANK_BRAND_META[bank.id] || BANK_BRAND_META.SBI;
    const bal = Number(bank.balance) || 0;
    const isBelowMin = bal < bank.minBalance;
    const shortfall = Math.max(0, Math.round((bank.minBalance - bal) * 100) / 100);
    const pctToMin = Math.min(100, Math.round((bal / Math.max(1, bank.minBalance)) * 100));

    const acctAllLedger = (fin.ledger || []).filter(tx => tx.accountId === bank.id);
    const acctLedger = acctAllLedger.slice(0, 25);
    const totalCredited = acctAllLedger.filter(t => t.type === 'CREDIT').reduce((a, t) => a + (Number(t.amount) || 0), 0);
    const totalDebited = acctAllLedger.filter(t => t.type === 'DEBIT' || t.type === 'TRANSFER').reduce((a, t) => a + (Number(t.amount) || 0), 0);

    const otherTargets = [
        ...bankKeys.filter(k => k !== bank.id).map(k => ({ val: `BANK:${k}`, label: `Bank: ${BANK_BRAND_META[k].shortName} (${BANK_BRAND_META[k].fullName})` })),
        ...['EMERGENCY', 'FUTURE', 'SAVING'].map(k => ({ val: `FUND:${k}`, label: `Fund: ${fin.funds[k].name}` }))
    ];

    const pcDenomHtml = bank.id === 'PC' ? buildPhysicalCashDenominationHtml(bank) : '';

    return `
        <div class="fin-screen fin-bank-dashboard ${meta.themeClass} fin-anim-enter">
            <!-- TOP CONTEXTUAL BACK BAR -->
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('banks_hub')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Banking System
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="switchFinancialSection('statement')">
                        <span class="material-symbols-outlined">receipt_long</span> Master Statement
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">print</span> Print Statement
                    </button>
                </div>
            </div>

            <!-- OFFICIAL BANK THEMED HERO BANNER -->
            <div class="bank-themed-hero">
                <div class="bth-shimmer" aria-hidden="true"></div>
                <div class="bth-top-row">
                    <div class="bth-identity">
                        <div class="bth-logo-box" style="background:${meta.logoBg};">
                            <img src="${meta.logo}" alt="${escHtml(meta.logoAlt)}" class="${bank.id === 'BOB' ? 'logo-wide' : ''}">
                        </div>
                        <div>
                            <span class="bth-pill">${escHtml(meta.badgeText)}</span>
                            <h1 class="bth-title">${escHtml(meta.shortName)} — ${escHtml(meta.fullName)}</h1>
                            <p class="bth-tagline">${escHtml(meta.tagline)}</p>
                        </div>
                    </div>

                    <div class="bth-balance-panel">
                        <span class="bth-bal-lbl">AVAILABLE BALANCE</span>
                        <div class="bth-bal-val">${formatINR(bal)}</div>
                        <span class="bth-bal-status ${isBelowMin ? 'st-low' : 'st-ok'}">
                            ${isBelowMin ? `Min Req: ${formatINR(bank.minBalance)} (Short ${formatINR(shortfall)})` : `Min ${formatINR(bank.minBalance)} Maintained ✓`}
                        </span>
                    </div>
                </div>

                <!-- MINI METRICS BAR INSIDE HERO -->
                <div class="bth-stats-strip">
                    <div class="bth-stat-chip">
                        <span>TOTAL DEPOSITS</span>
                        <strong>+${formatINR(totalCredited)}</strong>
                    </div>
                    <div class="bth-stat-chip">
                        <span>TOTAL WITHDRAWALS</span>
                        <strong>-${formatINR(totalDebited)}</strong>
                    </div>
                    <div class="bth-stat-chip">
                        <span>TRANSACTIONS</span>
                        <strong>${acctAllLedger.length}</strong>
                    </div>
                    <div class="bth-stat-chip bth-progress-chip">
                        <div style="display:flex; justify-content:space-between; width:100%; font-size:0.65rem; font-weight:800;">
                            <span>MIN BALANCE TARGET</span>
                            <span>${pctToMin}%</span>
                        </div>
                        <div class="bth-prog-track">
                            <div class="bth-prog-fill" style="width:${pctToMin}%;"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TRANSACTION CONSOLE (+ PHYSICAL CASH NOTE COUNTER FOR PC) -->
            <div class="fin-tx-layout">
                <div class="surface-card bank-console-card">
                    <div class="bcc-head">
                        <h3>${bank.id === 'PC' ? 'Physical Cash Transaction Console' : `${escHtml(meta.shortName)} Banking Console`}</h3>
                        <div class="bank-mode-tabs no-print">
                            <button type="button" class="bank-mode-tab ${activeBankTxMode === 'CREDIT' ? 'active' : ''}" data-mode="CREDIT" onclick="setBankTxMode('CREDIT')">+ Deposit</button>
                            <button type="button" class="bank-mode-tab ${activeBankTxMode === 'DEBIT' ? 'active' : ''}" data-mode="DEBIT" onclick="setBankTxMode('DEBIT')">- Withdraw</button>
                            <button type="button" class="bank-mode-tab ${activeBankTxMode === 'TRANSFER' ? 'active' : ''}" data-mode="TRANSFER" onclick="setBankTxMode('TRANSFER')">⇄ Transfer</button>
                        </div>
                    </div>

                    <select id="fin-tx-type" style="display:none;" onchange="onFinTxTypeChange()">
                        <option value="CREDIT" ${activeBankTxMode === 'CREDIT' ? 'selected' : ''}>CREDIT</option>
                        <option value="DEBIT" ${activeBankTxMode === 'DEBIT' ? 'selected' : ''}>DEBIT</option>
                        <option value="TRANSFER" ${activeBankTxMode === 'TRANSFER' ? 'selected' : ''}>TRANSFER</option>
                    </select>

                    <!-- QUICK AMOUNT CHIPS -->
                    <div class="quick-amt-row no-print">
                        <span class="qa-lbl">Quick ₹:</span>
                        ${[100, 500, 1000, 2000, 5000].map(v => `
                            <button type="button" class="qa-chip" onclick="quickFillBankAmount(${v})">₹${v.toLocaleString('en-IN')}</button>
                        `).join('')}
                    </div>

                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; margin-bottom:10px;">
                        <div>
                            <label class="field-label">Amount (₹) *</label>
                            <input type="number" id="fin-tx-amount" class="form-input" min="1" step="0.01" placeholder="Enter amount...">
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

                    <div id="fin-tx-transfer-target-wrap" style="display:${activeBankTxMode === 'TRANSFER' ? 'block' : 'none'}; margin-bottom:10px;">
                        <label class="field-label">Transfer Destination (Bank or Reserve Fund) *</label>
                        <select id="fin-tx-target" class="form-select">
                            ${otherTargets.map(t => `<option value="${t.val}">${escHtml(t.label)}</option>`).join('')}
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="field-label">Transaction Reason / Remark *</label>
                        <input type="text" id="fin-tx-reason" class="form-input" placeholder="Write exact reason (e.g., Monthly allowance, Study books, Transfer)...">
                    </div>

                    <button type="button" class="btn bank-submit-btn" onclick="executeBankTransaction('${bank.id}')">
                        <span class="material-symbols-outlined">check_circle</span> Confirm &amp; Record Transaction
                    </button>
                </div>

                ${pcDenomHtml}
            </div>

            <!-- BANK-SPECIFIC STATEMENT HISTORY -->
            <div class="section-bar">
                <h3 class="section-heading">${escHtml(meta.shortName)} Account Statement (${acctLedger.length} Recent)</h3>
                <button type="button" class="btn btn-outline btn-sm no-print" onclick="triggerHDPrint()">
                    <span class="material-symbols-outlined">print</span> Print ${escHtml(meta.shortName)} Ledger
                </button>
            </div>
            ${buildLedgerTableHtml(acctLedger)}
        </div>
    `;
}

/* ==========================================================================
   SCREEN 5: RESERVE FUNDS HUB (3 DISTINCT THEMED FUND BUTTONS)
   ========================================================================== */
function buildFundsHubHtml(fin, sum) {
    const fundKeys = ['EMERGENCY', 'FUTURE', 'SAVING'];

    return `
        <div class="fin-screen fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('banks_hub')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Banking System
                </button>
                <div class="toolbar-actions">
                    <span class="mono-pill pill-emerald">Total Funds: ${formatINR(sum.totalFunds)}</span>
                </div>
            </div>

            <div class="fin-hub-header">
                <div>
                    <span class="mono-pill">SOVEREIGN RESERVE VAULTS</span>
                    <h1 class="fin-display-title">Reserve Funds</h1>
                    <p class="muted-sub">Select any sovereign reserve fund below to open its dedicated vault dashboard.</p>
                </div>
            </div>

            <div class="funds-selector-grid">
                ${fundKeys.map((k, idx) => {
                    const f = fin.funds[k];
                    const meta = FUND_BRAND_META[k];
                    const bal = Number(f.balance) || 0;
                    const ok = bal >= f.minBalance;
                    const pct = Math.min(100, Math.round((bal / Math.max(1, f.minBalance)) * 100));
                    return `
                        <button type="button" class="fund-brand-card ${meta.themeClass}-card" style="--stagger:${idx};"
                            onclick="switchFinancialSection('fund_detail', '${k}')">
                            <div class="fbc-top">
                                <div class="fbc-icon"><span class="material-symbols-outlined">${meta.icon}</span></div>
                                <span class="fbc-pct-pill">${pct}%</span>
                            </div>
                            <h2 class="fbc-title">${escHtml(meta.title)}</h2>
                            <p class="fbc-sub">${escHtml(meta.subtitle)}</p>

                            <div class="fbc-bal-row">
                                <strong>${formatINR(bal)}</strong>
                                <span>Target: ${formatINR(f.minBalance)}</span>
                            </div>
                            <div class="fbc-bar-track">
                                <div class="fbc-bar-fill" style="width:${pct}%;"></div>
                            </div>

                            <div class="fbc-enter">
                                <span>${ok ? 'Target Achieved ✓ • Manage Vault' : 'Open Fund Dashboard'}</span>
                                <span class="material-symbols-outlined">arrow_forward</span>
                            </div>
                        </button>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

/* ==========================================================================
   SCREEN 6: INDIVIDUAL THEMED FUND DASHBOARD (EMERGENCY / FUTURE / SAVING)
   ========================================================================== */
function setFundTxMode(mode) {
    activeFundTxMode = mode;
    document.querySelectorAll('.fund-mode-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
}

function quickFillFundAmount(fundKey, val) {
    const el = document.getElementById(`fund-amt-${fundKey}`);
    if (el) {
        el.value = val;
        el.focus();
    }
}

function buildFundDetailDashboardHtml(fin, sum) {
    const fund = fin.funds[activeFundKey] || fin.funds.EMERGENCY;
    const meta = FUND_BRAND_META[fund.id] || FUND_BRAND_META.EMERGENCY;
    const bankKeys = ['SBI', 'UBGB', 'BOB', 'UMBI', 'PC'];
    const bal = Number(fund.balance) || 0;
    const ok = bal >= fund.minBalance;
    const pct = Math.min(100, Math.round((bal / Math.max(1, fund.minBalance)) * 100));
    const shortfall = Math.max(0, Math.round((fund.minBalance - bal) * 100) / 100);
    const fundLedger = (fin.ledger || []).filter(tx => tx.scope === 'FUND' && tx.accountId === fund.id).slice(0, 25);

    return `
        <div class="fin-screen fin-bank-dashboard ${meta.themeClass} fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('funds_hub')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Reserve Funds
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">print</span> Print Vault Ledger
                    </button>
                </div>
            </div>

            <div class="bank-themed-hero">
                <div class="bth-shimmer" aria-hidden="true"></div>
                <div class="bth-top-row">
                    <div class="bth-identity">
                        <div class="bth-logo-box fund-hero-icon-box">
                            <span class="material-symbols-outlined">${meta.icon}</span>
                        </div>
                        <div>
                            <span class="bth-pill">${escHtml(meta.badgeText)}</span>
                            <h1 class="bth-title">${escHtml(meta.title)}</h1>
                            <p class="bth-tagline">${escHtml(meta.subtitle)}</p>
                        </div>
                    </div>

                    <div class="bth-balance-panel">
                        <span class="bth-bal-lbl">FUND RESERVE BALANCE</span>
                        <div class="bth-bal-val">${formatINR(bal)}</div>
                        <span class="bth-bal-status ${ok ? 'st-ok' : 'st-low'}">
                            ${ok ? `Target ${formatINR(fund.minBalance)} Achieved ✓` : `Target: ${formatINR(fund.minBalance)} (${formatINR(shortfall)} remaining)`}
                        </span>
                    </div>
                </div>

                <div class="bth-stats-strip">
                    <div class="bth-stat-chip">
                        <span>MANDATORY TARGET</span>
                        <strong>${formatINR(fund.minBalance)}</strong>
                    </div>
                    <div class="bth-stat-chip">
                        <span>COMPLETION</span>
                        <strong>${pct}%</strong>
                    </div>
                    <div class="bth-stat-chip bth-progress-chip" style="grid-column: span 2;">
                        <div style="display:flex; justify-content:space-between; width:100%; font-size:0.65rem; font-weight:800;">
                            <span>VAULT FUNDING PROGRESS</span>
                            <span>${pct}%</span>
                        </div>
                        <div class="bth-prog-track">
                            <div class="bth-prog-fill" style="width:${pct}%;"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="surface-card bank-console-card" style="margin-bottom:14px;">
                <div class="bcc-head">
                    <h3>${escHtml(meta.title)} Vault Operations</h3>
                    <div class="bank-mode-tabs no-print">
                        <button type="button" class="bank-mode-tab fund-mode-tab ${activeFundTxMode === 'CREDIT' ? 'active' : ''}" data-mode="CREDIT" onclick="setFundTxMode('CREDIT')">+ Add to Fund</button>
                        <button type="button" class="bank-mode-tab fund-mode-tab ${activeFundTxMode === 'DEBIT' ? 'active' : ''}" data-mode="DEBIT" onclick="setFundTxMode('DEBIT')">- Withdraw</button>
                    </div>
                </div>

                <div class="quick-amt-row no-print">
                    <span class="qa-lbl">Quick ₹:</span>
                    ${[500, 1000, 2000, 5000, 10000].map(v => `
                        <button type="button" class="qa-chip" onclick="quickFillFundAmount('${fund.id}', ${v})">₹${v.toLocaleString('en-IN')}</button>
                    `).join('')}
                </div>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; margin-bottom:10px;">
                    <div>
                        <label class="field-label">Amount (₹) *</label>
                        <input type="number" min="1" step="0.01" id="fund-amt-${fund.id}" class="form-input" placeholder="Enter amount...">
                    </div>
                    <div>
                        <label class="field-label">Linked Account / Source</label>
                        <select id="fund-src-${fund.id}" class="form-select">
                            <option value="EXTERNAL">External / Direct Deposit</option>
                            ${bankKeys.map(bk => `<option value="${bk}">Link to ${BANK_BRAND_META[bk].shortName} (${formatINR(fin.banks[bk].balance)})</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label class="field-label">Operation Reason *</label>
                    <input type="text" id="fund-rsn-${fund.id}" class="form-input" placeholder="Write clear reason for this reserve transaction...">
                </div>

                <button type="button" class="btn bank-submit-btn" onclick="executeFundAction('${fund.id}', activeFundTxMode)">
                    <span class="material-symbols-outlined">verified</span> Execute Fund Operation
                </button>
            </div>

            <div class="section-bar">
                <h3 class="section-heading">${escHtml(meta.title)} History (${fundLedger.length})</h3>
            </div>
            ${buildLedgerTableHtml(fundLedger)}
        </div>
    `;
}

/* ==========================================================================
   SCREEN 7: FINANCIAL RULE BOOK (REGAL NAVY & GOLD GAZETTE THEME)
   ========================================================================== */
function buildFinancialRuleBookHtml(fin) {
    const rules = fin.rules || [];
    const filtered = rules.filter(r => finRuleFilter === 'ALL' || r.status === finRuleFilter);
    const editTarget = finRuleEditingId ? rules.find(r => r.id === finRuleEditingId) : null;

    return `
        <div class="fin-screen fin-rules-theme fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Financial Portal
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Print A4 Rule Book
                    </button>
                </div>
            </div>

            <div class="fin-rules-banner">
                <div class="frb-left">
                    <img src="assets/state-emblem-india.svg" alt="Official Emblem" class="frb-emblem">
                    <div>
                        <span class="frb-pill">SOVEREIGN TREASURY CONSTITUTION</span>
                        <h1 class="frb-title">Financial Discipline Rule Book</h1>
                        <p class="frb-sub">Binding monetary laws, reserve minimums, amendment history &amp; official A4 gazette notifications.</p>
                    </div>
                </div>
                <div class="chip-row no-print">
                    <button type="button" class="select-chip ${finRuleFilter === 'ACTIVE' ? 'active' : ''}" onclick="finRuleFilter='ACTIVE'; renderFinancialDisciplineView()">Active (${rules.filter(r => r.status === 'ACTIVE').length})</button>
                    <button type="button" class="select-chip ${finRuleFilter === 'REPEALED' ? 'active' : ''}" onclick="finRuleFilter='REPEALED'; renderFinancialDisciplineView()">Repealed (${rules.filter(r => r.status === 'REPEALED').length})</button>
                    <button type="button" class="select-chip ${finRuleFilter === 'ALL' ? 'active' : ''}" onclick="finRuleFilter='ALL'; renderFinancialDisciplineView()">All (${rules.length})</button>
                </div>
            </div>

            <div class="surface-card no-print" style="margin-bottom:14px; border-top:3px solid #B45309;">
                <h2 class="editorial-title" style="margin-bottom:10px; font-size:1.05rem;">${editTarget ? `Amend Financial Rule (${escHtml(editTarget.code)})` : 'Enact New Financial Rule or Law'}</h2>
                <div class="fin-rule-form">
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
                        <textarea id="fin-rule-clauses" class="form-textarea" rows="4" placeholder="CLAUSE 1 — ...&#10;Write clear binding rules, limits &amp; conditions...">${editTarget ? escHtml(editTarget.clauses) : ''}</textarea>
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

            ${filtered.length === 0 ? `
                <div class="surface-card text-center" style="padding:36px;">No financial rules in this category.</div>
            ` : filtered.map(r => `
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
        </div>
    `;
}

/* ==========================================================================
   SCREEN 8: MASTER BANK STATEMENT (ALL HISTORY + FILTERS + A4 PRINT)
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
        <div class="fin-screen fin-anim-enter">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm fin-back-btn" onclick="switchFinancialSection('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Financial Portal
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">print</span> Print A4 Statement
                    </button>
                </div>
            </div>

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
                <input type="text" class="form-input" style="max-width:230px;" placeholder="Search bank, reason, date..."
                    value="${escHtml(finStmtSearch)}" oninput="finStmtSearch=this.value; renderFinancialDisciplineView()">
            </div>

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
        </div>
    `;
}

/* ==========================================================================
   PHYSICAL CASH DENOMINATION COUNTER & SHARED ACTIONS
   ========================================================================== */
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
        <div class="surface-card pc-denom-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:6px;">
                <h3 class="section-heading">Physical Cash Note Counter</h3>
                <span class="mono-pill pill-emerald" id="pc-counted-total-pill">Counted: ${formatINR(countedTotal)}</span>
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
            <button type="button" class="btn btn-emerald btn-block btn-sm" style="margin-top:10px;" onclick="syncPhysicalCashFromCounter()">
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
    const reason = window.prompt(`Enter reason for Physical Cash reconciliation (${formatINR(prev)} → ${formatINR(counted)}):`, '');
    if (!reason || reason.trim().length < 3) {
        showToast('Cash sync cancelled — please enter a brief reconciliation reason.');
        return;
    }
    fin.banks.PC.balance = counted;
    appendFinancialLedger({
        scope: 'CASH', accountId: 'PC', accountName: 'Physical Cash (PC)',
        type: diff > 0 ? 'CREDIT' : 'DEBIT',
        amount: Math.abs(diff),
        balanceAfter: counted,
        category: 'Wallet Denomination Sync',
        reason: `${reason.trim()} (${formatINR(prev)} → ${formatINR(counted)})`
    });
    playTacticalSound('tick');
    saveDB(false);
    renderFinancialDisciplineView();
    showToast(`Physical Cash Synced to ${formatINR(counted)} ✓`);
}

function onFinTxTypeChange() {
    const t = document.getElementById('fin-tx-type')?.value || activeBankTxMode;
    const wrap = document.getElementById('fin-tx-transfer-target-wrap');
    if (wrap) wrap.style.display = (t === 'TRANSFER') ? 'block' : 'none';
}

function executeBankTransaction(bankKey) {
    const fin = getFinDB();
    const bank = fin.banks[bankKey];
    if (!bank) return;

    const txType = document.getElementById('fin-tx-type')?.value || activeBankTxMode || 'CREDIT';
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
        const isValidBankDest = (destKind === 'BANK' && fin.banks[destId] && destId !== bankKey);
        const isValidFundDest = (destKind === 'FUND' && fin.funds[destId]);
        if (!isValidBankDest && !isValidFundDest) {
            showToast('Invalid transfer destination selected (cannot transfer to the same account).');
            return;
        }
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
            const nextBankBal = Math.round(((Number(b.balance) || 0) - amount) * 100) / 100;
            if (nextBankBal < 0) {
                showToast(`Insufficient balance in ${b.shortName}.`);
                return;
            }
            if (typeof b.minBalance === 'number' && nextBankBal < b.minBalance) {
                const ok = window.confirm(`Warning: This deposit drops ${b.shortName} to ${formatINR(nextBankBal)}, below its mandatory minimum of ${formatINR(b.minBalance)}. Proceed?`);
                if (!ok) return;
            }
            b.balance = nextBankBal;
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
