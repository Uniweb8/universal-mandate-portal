/* ==========================================================================
   js/views/satyamev-plus.js — Satyamev Plus Interactive Quiz & Practice Hub
   100% Light Theme • Auto-Opening Current Month • Date-Wise Topic Quiz Sets
   Interactive Runner • SVG Accuracy Graphs • Complete Practice Register
   Antigravity / Gemini JSON Quiz Importer
   ========================================================================== */

let spState = {
    screen: 'hub',          // 'hub' | 'subject' | 'runner' | 'result' | 'register'
    subjectId: 'english',
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    viewMode: 'datewise',   // 'datewise' | 'all_topics'
    searchQuery: '',
    importOpen: false,
    regSubjectFilter: 'all',
    regMonthFilter: '',
    runner: null,           // active quiz attempt state
    lastResult: null        // completed quiz summary for result screen
};

let spTimerInterval = null;
let spSpeakingTimerInterval = null;
let spSpeakingActiveId = null;
let spSpeakingSecLeft = 120;
let spShowRuleBox = false;

function ensureSatyamevDB() {
    if (!portalDB.satyamevPlus || typeof portalDB.satyamevPlus !== 'object') {
        portalDB.satyamevPlus = { customSets: [], register: [] };
    }
    if (!Array.isArray(portalDB.satyamevPlus.customSets)) portalDB.satyamevPlus.customSets = [];
    if (!Array.isArray(portalDB.satyamevPlus.register)) portalDB.satyamevPlus.register = [];
    return portalDB.satyamevPlus;
}

function getAllSatyamevSets(subjectId = null) {
    const db = ensureSatyamevDB();
    const builtIn = (typeof SATYAMEV_QUIZ_SETS !== 'undefined' && Array.isArray(SATYAMEV_QUIZ_SETS)) ? SATYAMEV_QUIZ_SETS : [];
    const merged = [...db.customSets, ...builtIn];
    const filtered = subjectId ? merged.filter(s => s.subjectId === subjectId) : merged;
    return filtered.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function getSatyamevSubjectMeta(subjectId) {
    const list = (typeof SATYAMEV_SUBJECTS !== 'undefined') ? SATYAMEV_SUBJECTS : [];
    return list.find(s => s.id === subjectId) || list[0] || {
        id: subjectId, name: subjectId, moduleTag: 'Study Module', dailyQuota: 'Practice Set',
        quotaRule: '', icon: 'quiz', accent: '#0B5ED7', softBg: '#EFF6FF', border: '#BFDBFE'
    };
}

function getRegisterForSubject(subjectId = null) {
    const db = ensureSatyamevDB();
    const list = subjectId ? db.register.filter(r => r.subjectId === subjectId) : db.register;
    return [...list].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

function getBestAttemptForSet(setId) {
    const db = ensureSatyamevDB();
    const attempts = db.register.filter(r => r.setId === setId);
    if (attempts.length === 0) return null;
    attempts.sort((a, b) => (b.accuracyPct || 0) - (a.accuracyPct || 0));
    return { best: attempts[0], count: attempts.length };
}

function stopSatyamevTimer() {
    if (spTimerInterval) {
        clearInterval(spTimerInterval);
        spTimerInterval = null;
    }
    if (spSpeakingTimerInterval) {
        clearInterval(spSpeakingTimerInterval);
        spSpeakingTimerInterval = null;
    }
}

function getSpGradeBadgeHtml(pct) {
    if (pct >= 85) return `<span class="sp-grade-badge sp-grade-a">A+ Sovereign</span>`;
    if (pct >= 70) return `<span class="sp-grade-badge sp-grade-b">A Strong</span>`;
    if (pct >= 50) return `<span class="sp-grade-badge sp-grade-c">B Solid</span>`;
    return `<span class="sp-grade-badge sp-grade-d">C Revise</span>`;
}

function buildSpAnimatedRingSvg(pct, color = '#0B5ED7') {
    const r = 21, circ = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const offset = circ - (clamped / 100) * circ;
    return `
        <svg class="sp-ring-svg" viewBox="0 0 52 52" aria-label="${clamped}% mastery">
            <circle cx="26" cy="26" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="5"></circle>
            <circle class="sp-ring-progress" cx="26" cy="26" r="${r}" fill="none" stroke="${color}" stroke-width="5"
                stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
                transform="rotate(-90 26 26)"></circle>
            <text x="26" y="29" text-anchor="middle" font-size="11" font-weight="800" fill="#0F233C">${clamped}%</text>
        </svg>
    `;
}

function buildSpWeeklyVolumeSvg(attempts, accentColor = '#0B5ED7') {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const ds = getDateOffsetStr(TODAY_STR, -i);
        const qs = (attempts || []).filter(a => a.dateStr === ds).reduce((s, r) => s + (r.totalQuestions || 0), 0);
        days.push({ ds, label: ds.slice(8), qs });
    }
    const maxQ = Math.max(15, ...days.map(d => d.qs));
    const w = 360, h = 135, padL = 28, padB = 22, padT = 16, padR = 10;
    const plotH = h - padT - padB;
    const barW = (w - padL - padR) / 7;

    return `
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block;" aria-label="7-Day Question Volume">
            ${days.map((d, i) => {
                const bh = d.qs > 0 ? Math.max(6, (d.qs / maxQ) * plotH) : 3;
                const x = padL + i * barW + 8;
                const y = padT + plotH - bh;
                const fill = d.ds === TODAY_STR ? '#059669' : (d.qs > 0 ? accentColor : '#E2E8F0');
                return `
                    <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(barW - 16).toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}">
                        <title>${d.ds}: ${d.qs} Qs</title>
                    </rect>
                    ${d.qs > 0 ? `<text x="${(x + (barW - 16) / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#0F233C">${d.qs}</text>` : ''}
                    <text x="${(x + (barW - 16) / 2).toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${d.ds === TODAY_STR ? '#059669' : '#64748B'}">${d.label}</text>
                `;
            }).join('')}
        </svg>
    `;
}

async function renderSatyamevPlusView(container, initialSubjectId = null) {
    stopSatyamevTimer();
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'satyamev-plus.html');

    // Auto-select current real month & year on entry
    const now = typeof getServerNowDate === 'function' ? getServerNowDate() : new Date();
    spState.month = now.getMonth();
    spState.year = now.getFullYear();
    if (initialSubjectId) {
        spState.subjectId = initialSubjectId;
        spState.screen = 'subject';
    } else if (spState.screen !== 'hub' && spState.screen !== 'subject' && spState.screen !== 'register') {
        spState.screen = 'hub';
    }
    spState.importOpen = false;
    renderSatyamevCurrentScreen();
}

function spNavigate(screen, subjectId = null) {
    stopSatyamevTimer();
    spState.screen = screen;
    if (subjectId) {
        spState.subjectId = subjectId;
        // Automatically open Current Month whenever entering a Subject Dashboard
        const now = typeof getServerNowDate === 'function' ? getServerNowDate() : new Date();
        spState.month = now.getMonth();
        spState.year = now.getFullYear();
    }
    spState.importOpen = false;
    renderSatyamevCurrentScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderSatyamevCurrentScreen() {
    const mount = document.getElementById('satyamev-plus-mount');
    if (!mount) return;
    if (spState.screen === 'hub') renderSatyamevHub(mount);
    else if (spState.screen === 'subject') renderSatyamevSubjectDashboard(mount);
    else if (spState.screen === 'runner') renderSatyamevQuizRunner(mount);
    else if (spState.screen === 'result') renderSatyamevResultScreen(mount);
    else if (spState.screen === 'register') renderSatyamevMasterRegister(mount);
}

/* ==========================================================================
   SVG CHART HELPERS (Crisp Light-Theme Graphs)
   ========================================================================== */
function buildSpAccuracyLineSvg(attempts, accentColor = '#0B5ED7') {
    const recent = [...attempts].reverse().slice(-12);
    if (recent.length === 0) {
        return `<div style="padding:28px 12px; text-align:center; color:var(--text-muted); font-size:0.8rem;">Complete your first quiz set to plot live accuracy curve 📈</div>`;
    }
    const w = 420, h = 155, padL = 34, padR = 16, padT = 16, padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const pts = recent.map((a, idx) => {
        const x = recent.length === 1 ? padL + plotW / 2 : padL + (idx / (recent.length - 1)) * plotW;
        const pct = Math.max(0, Math.min(100, Number(a.accuracyPct) || 0));
        const y = padT + plotH - (pct / 100) * plotH;
        return { x, y, pct, label: (a.dateStr || '').slice(5) || `#${idx + 1}` };
    });
    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaPath = pts.length > 1
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    return `
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block;" aria-label="Accuracy Trend Chart">
            <defs>
                <linearGradient id="spLineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.22"></stop>
                    <stop offset="100%" stop-color="${accentColor}" stop-opacity="0.01"></stop>
                </linearGradient>
            </defs>
            ${[0, 50, 100].map(val => {
                const gy = padT + plotH - (val / 100) * plotH;
                return `
                    <line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="#E2E8F0" stroke-dasharray="3,3" stroke-width="1"></line>
                    <text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="9.5" fill="#64748B" font-weight="700">${val}%</text>
                `;
            }).join('')}
            ${areaPath ? `<path d="${areaPath}" fill="url(#spLineGrad)"></path>` : ''}
            ${pts.length > 1 ? `<path d="${linePath}" fill="none" stroke="${accentColor}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>` : ''}
            ${pts.map(p => `
                <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="#FFFFFF" stroke="${accentColor}" stroke-width="2.4">
                    <title>${p.label}: ${p.pct}%</title>
                </circle>
                <text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" text-anchor="middle" font-size="9" fill="#0F233C" font-weight="800">${p.pct}%</text>
                <text x="${p.x.toFixed(1)}" y="${h - 7}" text-anchor="middle" font-size="8.5" fill="#64748B" font-weight="600">${p.label}</text>
            `).join('')}
        </svg>
    `;
}

function buildSpSubjectBarSvg() {
    const subjects = (typeof SATYAMEV_SUBJECTS !== 'undefined') ? SATYAMEV_SUBJECTS : [];
    const rows = subjects.map(s => {
        const regs = getRegisterForSubject(s.id);
        const avg = regs.length > 0 ? Math.round(regs.reduce((sum, r) => sum + (r.accuracyPct || 0), 0) / regs.length) : 0;
        const sets = getAllSatyamevSets(s.id).length;
        return { name: s.name.split(' ')[0], fullName: s.name, avg, attempts: regs.length, sets, color: s.accent };
    });
    return `
        <div style="display:flex; flex-direction:column; gap:9px;">
            ${rows.map(r => `
                <div>
                    <div style="display:flex; justify-content:space-between; font-size:0.75rem; font-weight:700; color:var(--navy); margin-bottom:3px;">
                        <span>${escHtml(r.fullName)}</span>
                        <span style="color:var(--text-secondary);">${r.attempts > 0 ? `${r.avg}% Avg (${r.attempts} runs)` : `${r.sets} Set(s) Ready`}</span>
                    </div>
                    <div style="height:9px; background:#EEF2F8; border-radius:999px; overflow:hidden;">
                        <div style="width:${r.attempts > 0 ? Math.max(6, r.avg) : 0}%; height:100%; background:${r.color}; border-radius:999px; transition:width 0.4s ease;"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

/* ==========================================================================
   SCREEN 1: SATYAMEV PLUS HUB (ALL SUBJECTS TAGGED TO STUDY MODULES)
   ========================================================================== */
function renderSatyamevHub(mount) {
    const subjects = (typeof SATYAMEV_SUBJECTS !== 'undefined') ? SATYAMEV_SUBJECTS : [];
    const allSets = getAllSatyamevSets();
    const allReg = getRegisterForSubject();
    const totalQsSolved = allReg.reduce((sum, r) => sum + (r.totalQuestions || 0), 0);
    const overallAcc = allReg.length > 0
        ? Math.round(allReg.reduce((sum, r) => sum + (r.accuracyPct || 0), 0) / allReg.length)
        : 0;
    const todaySetsCount = allSets.filter(s => s.date === TODAY_STR).length;

    mount.innerHTML = `
        <div class="sp-shell">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Home
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('subject_code')">
                        <span class="material-symbols-outlined">menu_book</span> Subject Code
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="spNavigate('register')">
                        <span class="material-symbols-outlined">table_chart</span> Master Practice Register (${allReg.length})
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="toggleSpImportDrawer()">
                        <span class="material-symbols-outlined">add_circle</span> + Add / Paste Quiz Set
                    </button>
                </div>
            </div>

            <!-- LIGHT-THEME PREMIUM HERO -->
            <div class="sp-hero">
                <div class="sp-hero-top">
                    <div>
                        <span class="mono-pill" style="background:#DBEAFE; color:#1D4ED8; border-color:#93C5FD;">SATYAMEV PLUS • OFFICIAL PRACTICE &amp; QUIZ PORTAL</span>
                        <h1 class="sp-hero-title">Satyamev Plus Practice Arena</h1>
                        <p class="sp-hero-sub">
                            Study-module tagged practice dashboards with auto-opening current month timelines, Antigravity/Gemini topic quiz sets, instant explanation analysis, accuracy graphs, and a permanent Practice Register.
                        </p>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <span class="mono-pill pill-emerald">📅 Today: ${formatDisplayDate(TODAY_STR)}</span>
                        <span class="mono-pill pill-gold">⚡ ${todaySetsCount} Set(s) Active Today</span>
                    </div>
                </div>

                <div class="sp-kpi-strip">
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:var(--blue);">${allSets.length}</div>
                        <div class="sp-kpi-lbl">Total Quiz Sets</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:var(--emerald);">${allReg.length}</div>
                        <div class="sp-kpi-lbl">Practice Sessions Logged</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:var(--navy);">${totalQsSolved}</div>
                        <div class="sp-kpi-lbl">Questions Practiced</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:#D97706;">${allReg.length > 0 ? overallAcc + '%' : '—'}</div>
                        <div class="sp-kpi-lbl">Overall Accuracy</div>
                    </div>
                </div>
            </div>

            ${spState.importOpen ? buildSpImportDrawerHtml() : ''}

            <!-- SUBJECT PORTALS GRID (TAGGED TO STUDY MODULES) -->
            <div class="section-bar" style="margin-bottom:10px;">
                <h2 class="section-heading">Select Subject Quiz Dashboard (Tagged to Study Modules)</h2>
                <span class="mono-pill">Click any subject to open Current Month (${MONTH_NAMES[spState.month]} ${spState.year})</span>
            </div>

            <div class="sp-subjects-grid">
                ${subjects.map((sub, idx) => {
                    const subSets = getAllSatyamevSets(sub.id);
                    const subRegs = getRegisterForSubject(sub.id);
                    const avgAcc = subRegs.length > 0
                        ? Math.round(subRegs.reduce((a, r) => a + (r.accuracyPct || 0), 0) / subRegs.length)
                        : null;
                    const todayReady = subSets.filter(s => s.date === TODAY_STR).length;
                    return `
                        <div class="sp-subject-card" style="--sp-accent:${sub.accent}; --sp-soft:${sub.softBg}; --sp-border:${sub.border}; animation-delay:${idx * 45}ms;"
                             onclick="spNavigate('subject', '${sub.id}')">
                            <div class="sp-sc-top">
                                <div class="sp-sc-icon">
                                    <span class="material-symbols-outlined">${sub.icon}</span>
                                </div>
                                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                                    <span class="sp-sc-mod-tag">${escHtml(sub.moduleTag)}</span>
                                    <span class="mono-pill" style="font-size:0.64rem;">${escHtml(sub.dailyQuota)}</span>
                                </div>
                            </div>
                            <div>
                                <h3 class="sp-sc-title">${escHtml(sub.name)}</h3>
                                <p class="sp-sc-quota">${escHtml(sub.quotaRule)}</p>
                            </div>
                            <div class="sp-sc-stats-row">
                                <span>📚 ${subSets.length} Set(s)${todayReady ? ` • <strong style="color:${sub.accent};">${todayReady} Today</strong>` : ''}</span>
                                ${avgAcc !== null ? buildSpAnimatedRingSvg(avgAcc, sub.accent) : `<span style="font-size:0.72rem; color:var(--text-muted);">Ready to Start</span>`}
                                <span class="sp-sc-enter">Open <span class="material-symbols-outlined" style="font-size:16px;">arrow_forward</span></span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- HUB ANALYTICS GRAPHS -->
            <div class="sp-charts-grid">
                <div class="sp-chart-card">
                    <div class="sp-chart-head">
                        <h3>Overall Accuracy Trajectory</h3>
                        <span class="mono-pill">Last 12 Runs • Target 75%</span>
                    </div>
                    ${buildSpAccuracyLineSvg(allReg, '#0B5ED7')}
                </div>
                <div class="sp-chart-card">
                    <div class="sp-chart-head">
                        <h3>Last 7-Day Question Volume</h3>
                        <span class="mono-pill pill-emerald">Daily Quiz Activity</span>
                    </div>
                    ${buildSpWeeklyVolumeSvg(allReg, '#0B5ED7')}
                </div>
                <div class="sp-chart-card">
                    <div class="sp-chart-head">
                        <h3>Subject-Wise Mastery &amp; Readiness</h3>
                        <span class="mono-pill">${subjects.length} Tagged Subjects</span>
                    </div>
                    ${buildSpSubjectBarSvg()}
                </div>
            </div>
        </div>
    `;
}

/* ==========================================================================
   SCREEN 2: SUBJECT DASHBOARD (AUTO-OPEN CURRENT MONTH + DATE-WISE SETS)
   ========================================================================== */
function renderSatyamevSubjectDashboard(mount) {
    const sub = getSatyamevSubjectMeta(spState.subjectId);
    const allSubSets = getAllSatyamevSets(sub.id);
    const subRegs = getRegisterForSubject(sub.id);
    const ymKey = `${spState.year}-${String(spState.month + 1).padStart(2, '0')}`;
    const qLower = (spState.searchQuery || '').trim().toLowerCase();

    const setsInMonth = allSubSets.filter(s => {
        const inMonth = (s.date || '').startsWith(ymKey);
        const matchesQ = !qLower || (s.topic || '').toLowerCase().includes(qLower) || (s.subtitle || '').toLowerCase().includes(qLower);
        return (spState.viewMode === 'all_topics' ? true : inMonth) && matchesQ;
    });

    // Group sets by date descending
    const dateGroupsMap = {};
    setsInMonth.forEach(s => {
        const d = s.date || TODAY_STR;
        if (!dateGroupsMap[d]) dateGroupsMap[d] = [];
        dateGroupsMap[d].push(s);
    });
    const sortedDates = Object.keys(dateGroupsMap).sort((a, b) => b.localeCompare(a));

    // Per-month counts for the 12 month pills
    const monthCounts = Array(12).fill(0);
    allSubSets.forEach(s => {
        if (s.date && s.date.startsWith(String(spState.year) + '-')) {
            const mIdx = parseInt(s.date.slice(5, 7), 10) - 1;
            if (mIdx >= 0 && mIdx < 12) monthCounts[mIdx]++;
        }
    });

    const totalSolved = subRegs.reduce((a, r) => a + (r.totalQuestions || 0), 0);
    const totalCorrect = subRegs.reduce((a, r) => a + (r.correct || 0), 0);
    const totalWrong = subRegs.reduce((a, r) => a + (r.wrong || 0), 0);
    const totalSkip = subRegs.reduce((a, r) => a + (r.skipped || 0), 0);
    const avgAcc = subRegs.length > 0 ? Math.round(subRegs.reduce((a, r) => a + (r.accuracyPct || 0), 0) / subRegs.length) : 0;
    const bestAcc = subRegs.length > 0 ? Math.max(...subRegs.map(r => r.accuracyPct || 0)) : 0;

    const donutHtml = (typeof buildSvgDonutChart === 'function' && totalSolved > 0)
        ? buildSvgDonutChart([
            { label: 'Correct', value: totalCorrect, color: '#059669' },
            { label: 'Wrong', value: totalWrong, color: '#DC2626' },
            { label: 'Skipped', value: totalSkip, color: '#D97706' }
        ], `${avgAcc}%`, 'Avg Accuracy', 155)
        : `<div style="padding:26px 10px; text-align:center; color:var(--text-muted); font-size:0.79rem;">Attempt a quiz set to view Correct / Wrong / Skipped distribution</div>`;

    mount.innerHTML = `
        <div class="sp-shell" style="--sp-accent:${sub.accent}; --sp-soft:${sub.softBg}; --sp-border:${sub.border};">
            <div class="view-toolbar no-print">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="spNavigate('hub')">
                        <span class="material-symbols-outlined">arrow_back</span> All Subjects
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                        <span class="material-symbols-outlined">home</span> Home
                    </button>
                </div>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="spShowRuleBox=!spShowRuleBox; renderSatyamevCurrentScreen();">
                        <span class="material-symbols-outlined">gavel</span> ${spShowRuleBox ? 'Hide Subject Rule' : 'Subject Code Rule'}
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="spNavigate('register')">
                        <span class="material-symbols-outlined">table_chart</span> Master Register
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="toggleSpImportDrawer()">
                        <span class="material-symbols-outlined">add_circle</span> + Add ${escHtml(sub.name)} Quiz Set
                    </button>
                </div>
            </div>

            <!-- SUBJECT HERO -->
            <div class="sp-hero" style="border-top-color:${sub.accent};">
                <div class="sp-hero-top">
                    <div style="display:flex; align-items:center; gap:14px;">
                        <div class="sp-sc-icon" style="width:54px; height:54px;">
                            <span class="material-symbols-outlined" style="font-size:30px;">${sub.icon}</span>
                        </div>
                        <div>
                            <span class="sp-sc-mod-tag">${escHtml(sub.moduleTag)} • ${escHtml(sub.dailyQuota)}</span>
                            <h1 class="sp-hero-title" style="margin-top:4px;">${escHtml(sub.name)} Dashboard</h1>
                            <p class="sp-hero-sub">${escHtml(sub.quotaRule)}</p>
                        </div>
                    </div>
                    <span class="mono-pill pill-emerald">📅 Current Date: ${formatDisplayDate(TODAY_STR)}</span>
                </div>

                <div class="sp-kpi-strip">
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:${sub.accent};">${allSubSets.length}</div>
                        <div class="sp-kpi-lbl">Available Quiz Sets</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:var(--emerald);">${subRegs.length}</div>
                        <div class="sp-kpi-lbl">Attempts Logged</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val">${subRegs.length > 0 ? avgAcc + '%' : '—'}</div>
                        <div class="sp-kpi-lbl">Average Accuracy</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-val" style="color:#D97706;">${subRegs.length > 0 ? bestAcc + '%' : '—'}</div>
                        <div class="sp-kpi-lbl">Personal Best</div>
                    </div>
                </div>
            </div>

            ${spShowRuleBox ? `
                <div class="sp-rule-ribbon">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:4px;">
                        <strong>📜 Subject Code Execution Protocol — ${escHtml(sub.name)} (${escHtml(sub.moduleTag)})</strong>
                        <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.7rem;" onclick="renderTab('subject_code')">Open Full B&amp;W Subject Code →</button>
                    </div>
                    <div><strong>Daily Quota:</strong> ${escHtml(sub.dailyQuota)} &nbsp;|&nbsp; ${escHtml(sub.quotaRule)}</div>
                </div>
            ` : ''}

            ${spState.importOpen ? buildSpImportDrawerHtml(sub.id) : ''}

            <!-- SUBJECT ANALYTICS GRAPHS -->
            <div class="sp-charts-grid">
                <div class="sp-chart-card">
                    <div class="sp-chart-head">
                        <h3>${escHtml(sub.name)} Accuracy Trend</h3>
                        <span class="mono-pill">${subRegs.length} Attempt(s)</span>
                    </div>
                    ${buildSpAccuracyLineSvg(subRegs, sub.accent)}
                </div>
                <div class="sp-chart-card">
                    <div class="sp-chart-head">
                        <h3>Question Outcome Breakdown</h3>
                        <span class="mono-pill">${totalSolved} Qs Solved</span>
                    </div>
                    <div style="display:flex; align-items:center; justify-content:center; gap:18px; flex-wrap:wrap;">
                        ${donutHtml}
                        ${totalSolved > 0 ? `
                        <div style="display:flex; flex-direction:column; gap:6px; font-size:0.78rem; font-weight:700;">
                            <div style="color:#059669;">● Correct: ${totalCorrect}</div>
                            <div style="color:#DC2626;">● Wrong: ${totalWrong}</div>
                            <div style="color:#D97706;">● Skipped: ${totalSkip}</div>
                        </div>` : ''}
                    </div>
                </div>
            </div>

            <!-- AUTO-OPENING CURRENT MONTH BAR & FILTER CONTROLS -->
            <div class="sp-month-bar-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <strong style="font-size:0.88rem; color:var(--navy);">Monthly Practice Calendar:</strong>
                        <select class="form-select" style="width:auto; padding:4px 10px; font-size:0.78rem;" onchange="setSpYear(this.value)">
                            ${[2025, 2026, 2027, 2028].map(y => `<option value="${y}" ${spState.year === y ? 'selected' : ''}>${y}</option>`).join('')}
                        </select>
                        <div class="chip-row">
                            <button type="button" class="select-chip ${spState.viewMode === 'datewise' ? 'active' : ''}" onclick="setSpViewMode('datewise')">Date-Wise (${MONTH_NAMES[spState.month]})</button>
                            <button type="button" class="select-chip ${spState.viewMode === 'all_topics' ? 'active' : ''}" onclick="setSpViewMode('all_topics')">All Topics (${allSubSets.length})</button>
                        </div>
                    </div>
                    <input type="text" class="form-input" style="max-width:240px; padding:5px 10px; font-size:0.78rem;"
                        placeholder="Search topic heading..." value="${escHtml(spState.searchQuery)}"
                        oninput="setSpSearchQuery(this.value)">
                </div>

                <div class="sp-month-pills">
                    ${MONTH_NAMES.map((mName, mIdx) => `
                        <button type="button" class="sp-month-pill ${spState.month === mIdx && spState.viewMode === 'datewise' ? 'active' : ''}"
                            onclick="setSpMonth(${mIdx})">
                            <span>${mName.slice(0, 3)}</span>
                            ${monthCounts[mIdx] > 0 ? `<span class="sp-mp-cnt">${monthCounts[mIdx]}</span>` : ''}
                        </button>
                    `).join('')}
                </div>

                ${(() => {
                    const daysInM = new Date(spState.year, spState.month + 1, 0).getDate();
                    const setDateSet = new Set(allSubSets.filter(s => (s.date || '').startsWith(ymKey)).map(s => s.date));
                    const pracDateSet = new Set(subRegs.filter(r => (r.dateStr || '').startsWith(ymKey)).map(r => r.dateStr));
                    let strip = `<div class="sp-mini-cal-strip">`;
                    for (let d = 1; d <= daysInM; d++) {
                        const ds = `${ymKey}-${String(d).padStart(2, '0')}`;
                        const hasS = setDateSet.has(ds);
                        const isP = pracDateSet.has(ds);
                        const isT = ds === TODAY_STR;
                        strip += `<button type="button" class="sp-cal-day-pill ${hasS ? 'has-set' : ''} ${isP ? 'practiced' : ''} ${isT ? 'is-today' : ''}"
                            ${hasS ? `onclick="scrollSpToDateGroup('${ds}')"` : 'disabled'}
                            title="${formatDisplayDate(ds)}${hasS ? ' • Practice Set Available' : ''}${isP ? ' • Practiced ✓' : ''}">${d}</button>`;
                    }
                    strip += `</div>`;
                    return strip;
                })()}
            </div>

            ${sub.id === 'speaking_personality' ? buildSpSpeakingStudioHtml() : ''}

            <!-- CURRENT DATE SPOTLIGHT + DATE-WISE PRACTICE SETS -->
            ${sortedDates.length === 0 ? `
                <div class="surface-card" style="text-align:center; padding:28px 18px; margin-bottom:16px;">
                    <span class="material-symbols-outlined" style="font-size:34px; color:var(--text-muted);">event_note</span>
                    <h3 style="margin:6px 0 4px 0; color:var(--navy); font-size:0.98rem;">No ${escHtml(sub.name)} Quiz Sets in ${MONTH_NAMES[spState.month]} ${spState.year} Yet</h3>
                    <p class="muted-sub" style="margin-bottom:12px;">Ask Antigravity or Gemini to add a Topic Quiz Set for today (${formatDisplayDate(TODAY_STR)}), or paste JSON directly below.</p>
                    <button type="button" class="btn btn-primary btn-sm" onclick="toggleSpImportDrawer()">
                        <span class="material-symbols-outlined">add_circle</span> + Add / Paste Quiz Set for ${formatDisplayDate(TODAY_STR)}
                    </button>
                </div>
            ` : sortedDates.map(ds => {
                const isToday = ds === TODAY_STR;
                const sets = dateGroupsMap[ds];
                return `
                    <div class="sp-date-group ${isToday ? 'is-today' : ''}" id="sp-date-group-${ds}">
                        <div class="sp-date-head">
                            <div class="sp-date-label">
                                <span class="material-symbols-outlined" style="color:${isToday ? 'var(--blue)' : 'var(--text-muted)'}; font-size:19px;">calendar_today</span>
                                <span>${formatDisplayDate(ds)}</span>
                                ${isToday ? `<span class="mono-pill pill-emerald" style="font-size:0.64rem;">CURRENT DATE • TODAY</span>` : ''}
                            </div>
                            <span class="mono-pill">${sets.length} Practice Set(s)</span>
                        </div>
                        <div class="sp-sets-btn-grid">
                            ${sets.map(qs => {
                                const stats = getBestAttemptForSet(qs.id);
                                return `
                                    <button type="button" class="sp-quiz-set-btn" style="--sp-accent:${sub.accent};" onclick="startSatyamevQuiz('${escHtml(qs.id)}')">
                                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                                            <span class="mono-pill" style="font-size:0.63rem; background:${sub.softBg}; color:${sub.accent}; border-color:${sub.border};">
                                                QUIZ PRACTICE SET • ${(qs.questions || []).length} Qs
                                            </span>
                                            ${stats
                                                ? `<span class="mono-pill pill-emerald" style="font-size:0.63rem;">Best: ${stats.best.correct}/${stats.best.totalQuestions} (${stats.best.accuracyPct}%)</span>`
                                                : `<span class="mono-pill" style="font-size:0.63rem;">Not Attempted</span>`}
                                        </div>
                                        <div class="sp-qsb-topic">${escHtml(qs.topic)}</div>
                                        <div class="sp-qsb-sub">${escHtml(qs.subtitle || `${qs.difficulty || 'Standard'} • Est. ${qs.recommendedMin || 15} min`)}</div>
                                        <div class="sp-qsb-foot">
                                            <span style="font-size:0.71rem; color:var(--text-muted); font-weight:700;">⏱ ~${qs.recommendedMin || 15} min • ${escHtml(qs.difficulty || 'Standard')}</span>
                                            <span style="font-size:0.76rem; font-weight:800; color:${sub.accent};">${stats ? 'Practice Again →' : 'Start Practice →'}</span>
                                        </div>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            }).join('')}

            <!-- SUBJECT PRACTICE REGISTER TABLE -->
            <div class="surface-card" style="margin-top:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <div>
                        <h3 style="margin:0; font-size:0.95rem; color:var(--navy);">${escHtml(sub.name)} Practice Register</h3>
                        <p class="muted-sub" style="margin:2px 0 0 0;">Automatic log of every practice session — Date, Time, Topic, Total Questions, Marks &amp; Accuracy %</p>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm" onclick="exportSatyamevRegisterCSV('${sub.id}')">
                        <span class="material-symbols-outlined">download</span> Export CSV
                    </button>
                </div>
                ${buildSpRegisterTableHtml(subRegs, false)}
            </div>
        </div>
    `;
}

function setSpMonth(mIdx) {
    spState.month = mIdx;
    spState.viewMode = 'datewise';
    renderSatyamevCurrentScreen();
}
function setSpYear(yVal) {
    spState.year = parseInt(yVal, 10) || new Date().getFullYear();
    renderSatyamevCurrentScreen();
}
function setSpViewMode(mode) {
    spState.viewMode = mode;
    renderSatyamevCurrentScreen();
}
function setSpSearchQuery(val) {
    spState.searchQuery = val;
    renderSatyamevCurrentScreen();
}

/* ==========================================================================
   SCREEN 3: INTERACTIVE QUIZ RUNNER
   ========================================================================== */
function startSatyamevQuiz(setId, subsetIndices = null) {
    const allSets = getAllSatyamevSets();
    const quizSet = allSets.find(s => s.id === setId);
    if (!quizSet || !Array.isArray(quizSet.questions) || quizSet.questions.length === 0) {
        showToast('Quiz set not found or empty.');
        return;
    }

    const activeQuestions = Array.isArray(subsetIndices) && subsetIndices.length > 0
        ? subsetIndices.map(i => quizSet.questions[i]).filter(Boolean)
        : quizSet.questions;

    stopSatyamevTimer();
    spState.subjectId = quizSet.subjectId;
    spState.runner = {
        setId: quizSet.id,
        subjectId: quizSet.subjectId,
        topic: quizSet.topic + (subsetIndices ? ' (Wrong Questions Drill)' : ''),
        questions: activeQuestions,
        currentIdx: 0,
        answers: {},        // qIdx -> selected option index (0..3)
        marked: {},         // qIdx -> boolean
        instantFeedback: false,
        startedAt: Date.now(),
        elapsedSec: 0
    };
    spState.screen = 'runner';
    renderSatyamevCurrentScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    spTimerInterval = setInterval(() => {
        if (!spState.runner || spState.screen !== 'runner') {
            stopSatyamevTimer();
            return;
        }
        spState.runner.elapsedSec = Math.floor((Date.now() - spState.runner.startedAt) / 1000);
        const tEl = document.getElementById('sp-runner-timer-txt');
        if (tEl) tEl.textContent = formatSpSeconds(spState.runner.elapsedSec);
    }, 1000);
}

function formatSpSeconds(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderSatyamevQuizRunner(mount) {
    const r = spState.runner;
    if (!r) { spNavigate('subject', spState.subjectId); return; }
    const sub = getSatyamevSubjectMeta(r.subjectId);
    const total = r.questions.length;
    const q = r.questions[r.currentIdx];
    const selected = r.answers[r.currentIdx];
    const answeredCount = Object.keys(r.answers).length;
    const pctDone = Math.round((answeredCount / total) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    mount.innerHTML = `
        <div class="sp-shell">
            <div class="sp-runner-topbar">
                <div>
                    <span class="sp-sc-mod-tag" style="--sp-soft:${sub.softBg}; --sp-accent:${sub.accent}; --sp-border:${sub.border};">${escHtml(sub.name)} • Question ${r.currentIdx + 1} / ${total}</span>
                    <div style="font-size:0.96rem; font-weight:800; color:var(--navy); margin-top:3px;">${escHtml(r.topic)}</div>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="mono-pill" style="background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">
                        ⏱ <strong id="sp-runner-timer-txt">${formatSpSeconds(r.elapsedSec)}</strong>
                    </span>
                    <button type="button" class="btn ${r.instantFeedback ? 'btn-soft-indigo' : 'btn-outline'} btn-sm" onclick="toggleSpInstantMode()" title="Show answer & explanation immediately after clicking an option">
                        ${r.instantFeedback ? 'Instant Mode: ON' : 'Exam Mode'}
                    </button>
                    <button type="button" class="btn btn-emerald btn-sm" onclick="submitSatyamevQuiz()">
                        <span class="material-symbols-outlined">task_alt</span> Submit Quiz (${answeredCount}/${total})
                    </button>
                    <button type="button" class="btn btn-danger-outline btn-sm" onclick="exitSatyamevQuiz()">Exit</button>
                </div>
            </div>

            <div style="height:6px; background:#E2E8F0; border-radius:999px; overflow:hidden; margin-bottom:14px;">
                <div style="width:${pctDone}%; height:100%; background:${sub.accent}; transition:width 0.25s ease;"></div>
            </div>

            <div class="sp-runner-layout">
                <!-- QUESTION WORKSPACE -->
                <div class="sp-q-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                        <span class="mono-pill">Question ${r.currentIdx + 1} of ${total}</span>
                        ${q.subtag ? `<span class="mono-pill pill-gold">${escHtml(q.subtag)}</span>` : ''}
                    </div>

                    <div class="sp-q-text">${escHtml(q.q)}</div>

                    <div class="sp-options-stack">
                        ${(q.options || []).map((opt, oIdx) => {
                            let cls = '';
                            if (selected !== undefined) {
                                if (r.instantFeedback) {
                                    if (oIdx === q.answer) cls = 'correct';
                                    else if (oIdx === selected) cls = 'wrong';
                                } else if (oIdx === selected) {
                                    cls = 'selected';
                                }
                            }
                            return `
                                <button type="button" class="sp-opt-btn ${cls}" onclick="selectSpOption(${oIdx})">
                                    <span class="sp-opt-letter">${letters[oIdx] || oIdx + 1}</span>
                                    <span>${escHtml(opt)}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>

                    ${(r.instantFeedback && selected !== undefined) ? `
                        <div class="sp-explanation-box">
                            <strong>${selected === q.answer ? '✓ Correct Answer!' : `✗ Correct Option: ${letters[q.answer]}`}</strong><br>
                            ${escHtml(q.explanation || 'No explanation provided.')}
                        </div>
                    ` : ''}

                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:20px; padding-top:14px; border-top:1px solid var(--border-light);">
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-outline btn-sm" onclick="clearSpCurrentOption()">Clear</button>
                            <button type="button" class="btn ${r.marked[r.currentIdx] ? 'btn-gold' : 'btn-outline'} btn-sm" onclick="toggleSpMarkReview()">
                                ${r.marked[r.currentIdx] ? '★ Marked for Review' : '☆ Mark for Review'}
                            </button>
                        </div>
                        <div style="display:flex; gap:8px;">
                            <button type="button" class="btn btn-outline btn-sm" ${r.currentIdx === 0 ? 'disabled' : ''} onclick="jumpSpQuestion(${r.currentIdx - 1})">← Previous</button>
                            ${r.currentIdx < total - 1
                                ? `<button type="button" class="btn btn-primary btn-sm" onclick="jumpSpQuestion(${r.currentIdx + 1})">Save &amp; Next →</button>`
                                : `<button type="button" class="btn btn-emerald btn-sm" onclick="submitSatyamevQuiz()">Finish &amp; Submit ✓</button>`}
                        </div>
                    </div>
                </div>

                <!-- QUESTION NAVIGATOR PALETTE -->
                <aside class="sp-palette-card">
                    <div style="font-size:0.84rem; font-weight:800; color:var(--navy);">Question Palette</div>
                    <div style="font-size:0.72rem; color:var(--text-secondary); margin-top:2px;">Answered: ${answeredCount} / ${total}</div>
                    <div class="sp-palette-grid">
                        ${r.questions.map((_, i) => {
                            const isCur = i === r.currentIdx;
                            const isAns = r.answers[i] !== undefined;
                            const isMrk = !!r.marked[i];
                            const cls = `${isCur ? 'current' : ''} ${isMrk ? 'marked' : (isAns ? 'answered' : '')}`;
                            return `<button type="button" class="sp-pal-num ${cls}" onclick="jumpSpQuestion(${i})">${i + 1}</button>`;
                        }).join('')}
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:8px; font-size:0.7rem; color:var(--text-secondary); padding-top:8px; border-top:1px dashed var(--border-light);">
                        <span>🟩 Answered</span>
                        <span>🟨 Marked</span>
                        <span>⬜ Unvisited</span>
                    </div>
                </aside>
            </div>
        </div>
    `;
}

function selectSpOption(oIdx) {
    if (!spState.runner) return;
    spState.runner.answers[spState.runner.currentIdx] = oIdx;
    if (typeof playTacticalSound === 'function') playTacticalSound('tick');
    renderSatyamevCurrentScreen();
}
function clearSpCurrentOption() {
    if (!spState.runner) return;
    delete spState.runner.answers[spState.runner.currentIdx];
    renderSatyamevCurrentScreen();
}
function toggleSpMarkReview() {
    if (!spState.runner) return;
    const idx = spState.runner.currentIdx;
    spState.runner.marked[idx] = !spState.runner.marked[idx];
    renderSatyamevCurrentScreen();
}
function toggleSpInstantMode() {
    if (!spState.runner) return;
    spState.runner.instantFeedback = !spState.runner.instantFeedback;
    renderSatyamevCurrentScreen();
}
function jumpSpQuestion(idx) {
    if (!spState.runner) return;
    if (idx >= 0 && idx < spState.runner.questions.length) {
        spState.runner.currentIdx = idx;
        renderSatyamevCurrentScreen();
    }
}
function exitSatyamevQuiz() {
    if (!window.confirm('Exit this quiz without submitting?')) return;
    spState.runner = null;
    spNavigate('subject', spState.subjectId);
}

function submitSatyamevQuiz() {
    const r = spState.runner;
    if (!r) return;
    const unanswered = r.questions.length - Object.keys(r.answers).length;
    if (unanswered > 0 && !window.confirm(`You have ${unanswered} unanswered question(s). Submit quiz now?`)) {
        return;
    }

    stopSatyamevTimer();
    const durationSec = Math.max(1, Math.floor((Date.now() - r.startedAt) / 1000));
    let correct = 0, wrong = 0, skipped = 0;
    const wrongIndices = [];
    const subtagStats = {};

    r.questions.forEach((q, idx) => {
        const st = q.subtag || 'General';
        if (!subtagStats[st]) subtagStats[st] = { total: 0, correct: 0 };
        subtagStats[st].total++;
        const ans = r.answers[idx];
        if (ans === undefined) {
            skipped++;
            wrongIndices.push(idx);
        } else if (ans === q.answer) {
            correct++;
            subtagStats[st].correct++;
        } else {
            wrong++;
            wrongIndices.push(idx);
        }
    });

    const total = r.questions.length;
    const accuracyPct = Math.round((correct / Math.max(1, total)) * 100);
    const now = new Date();
    const dateStr = getRealTodayStr();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const sub = getSatyamevSubjectMeta(r.subjectId);

    const record = {
        id: 'sp_reg_' + Date.now(),
        setId: r.setId,
        subjectId: r.subjectId,
        subjectName: sub.name,
        moduleTag: sub.moduleTag,
        topic: r.topic,
        dateStr,
        timeStr,
        totalQuestions: total,
        attempted: correct + wrong,
        correct,
        wrong,
        skipped,
        marksObtained: correct,
        maxMarks: total,
        accuracyPct,
        durationSec,
        timestamp: Date.now()
    };

    const db = ensureSatyamevDB();
    db.register.unshift(record);
    saveDB(false);
    if (typeof playTacticalSound === 'function') playTacticalSound(accuracyPct >= 70 ? 'fanfare' : 'tick');

    spState.lastResult = {
        record,
        questions: r.questions,
        answers: { ...r.answers },
        wrongIndices,
        subtagStats
    };
    spState.runner = null;
    spState.screen = 'result';
    renderSatyamevCurrentScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Quiz Logged to Practice Register: ${correct}/${total} (${accuracyPct}%) ✓`);
}

/* ==========================================================================
   SCREEN 4: POST-QUIZ SCOREBOARD & EXPLANATION REVIEW
   ========================================================================== */
function renderSatyamevResultScreen(mount) {
    const res = spState.lastResult;
    if (!res) { spNavigate('subject', spState.subjectId); return; }
    const rec = res.record;
    const sub = getSatyamevSubjectMeta(rec.subjectId);
    const letters = ['A', 'B', 'C', 'D'];

    mount.innerHTML = `
        <div class="sp-shell">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm" onclick="spNavigate('subject', '${rec.subjectId}')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to ${escHtml(sub.name)} Dashboard
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="spNavigate('register')">
                        <span class="material-symbols-outlined">table_chart</span> View Register
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Print Analysis
                    </button>
                </div>
            </div>

            <div class="sp-result-banner">
                <div>
                    <span class="mono-pill pill-emerald">SAVED TO PRACTICE REGISTER • ${escHtml(rec.dateStr)} • ${escHtml(rec.timeStr)}</span>
                    <h1 class="sp-hero-title" style="margin-top:6px;">${escHtml(rec.topic)}</h1>
                    <p class="sp-hero-sub">${escHtml(sub.moduleTag)} • Completed in ${formatSpSeconds(rec.durationSec)}</p>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
                        <button type="button" class="btn btn-primary btn-sm" onclick="startSatyamevQuiz('${escHtml(rec.setId)}')">
                            <span class="material-symbols-outlined">replay</span> Re-Attempt Full Set
                        </button>
                        ${res.wrongIndices.length > 0 ? `
                        <button type="button" class="btn btn-gold btn-sm" onclick="retryWrongSatyamevQuestions()">
                            <span class="material-symbols-outlined">target</span> Practice ${res.wrongIndices.length} Wrong / Skipped Qs
                        </button>` : ''}
                    </div>
                </div>
                <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
                    <div style="text-align:center; background:#FFFFFF; border:1.5px solid #6EE7B7; border-radius:14px; padding:14px 22px;">
                        <div style="font-size:1.8rem; font-weight:800; color:#059669; line-height:1.1;">${rec.accuracyPct}%</div>
                        <div style="font-size:0.72rem; font-weight:800; color:var(--text-muted); text-transform:uppercase;">Accuracy</div>
                    </div>
                    <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; text-align:center;">
                        <div class="sp-kpi-card" style="padding:10px 14px;"><div class="sp-kpi-val" style="color:#059669; font-size:1.15rem;">${rec.correct}</div><div class="sp-kpi-lbl">Correct</div></div>
                        <div class="sp-kpi-card" style="padding:10px 14px;"><div class="sp-kpi-val" style="color:#DC2626; font-size:1.15rem;">${rec.wrong}</div><div class="sp-kpi-lbl">Wrong</div></div>
                        <div class="sp-kpi-card" style="padding:10px 14px;"><div class="sp-kpi-val" style="color:#D97706; font-size:1.15rem;">${rec.skipped}</div><div class="sp-kpi-lbl">Skipped</div></div>
                    </div>
                </div>
            </div>

            <!-- SUBTAG PERFORMANCE BREAKDOWN -->
            <div class="surface-card" style="margin-bottom:16px;">
                <h3 style="margin:0 0 10px 0; font-size:0.92rem; color:var(--navy);">Topic / Sub-Section Breakdown</h3>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
                    ${Object.keys(res.subtagStats).map(st => {
                        const obj = res.subtagStats[st];
                        const p = Math.round((obj.correct / Math.max(1, obj.total)) * 100);
                        return `
                            <div style="border:1px solid var(--border-light); border-radius:10px; padding:10px 12px; background:var(--bg-subtle);">
                                <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:800; color:var(--navy);">
                                    <span>${escHtml(st)}</span>
                                    <span>${obj.correct}/${obj.total} (${p}%)</span>
                                </div>
                                <div class="gr-progress-track"><div class="gr-progress-fill" style="width:${p}%;"></div></div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- FULL QUESTION-BY-QUESTION SOLUTIONS -->
            <h3 class="section-heading" style="margin-bottom:10px;">Detailed Question Review &amp; Explanations</h3>
            ${res.questions.map((q, idx) => {
                const userAns = res.answers[idx];
                const isCorrect = userAns === q.answer;
                const isSkip = userAns === undefined;
                const cls = isSkip ? 'rev-skip' : (isCorrect ? 'rev-correct' : 'rev-wrong');
                return `
                    <div class="sp-review-item ${cls}">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                            <span style="font-size:0.78rem; font-weight:800; color:var(--navy);">Q${idx + 1}. ${q.subtag ? `[${escHtml(q.subtag)}]` : ''}</span>
                            <span class="mono-pill ${isCorrect ? 'pill-emerald' : (isSkip ? 'pill-gold' : 'pill-crimson')}" style="font-size:0.65rem;">
                                ${isCorrect ? '✓ CORRECT (+1)' : (isSkip ? '• SKIPPED (0)' : '✗ WRONG (0)')}
                            </span>
                        </div>
                        <div style="font-size:0.86rem; font-weight:700; color:var(--text-primary); white-space:pre-line; margin-bottom:8px;">${escHtml(q.q)}</div>
                        <div style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:6px;">
                            <strong>Your Answer:</strong> ${isSkip ? 'Not Attempted' : `${letters[userAns]}. ${escHtml(q.options[userAns])}`} &nbsp;|&nbsp;
                            <strong style="color:#059669;">Correct Answer:</strong> ${letters[q.answer]}. ${escHtml(q.options[q.answer])}
                        </div>
                        <div style="font-size:0.8rem; background:#F8FAFC; border:1px solid var(--border-light); border-radius:8px; padding:8px 11px; color:var(--text-primary);">
                            <strong>Explanation:</strong> ${escHtml(q.explanation || '—')}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function retryWrongSatyamevQuestions() {
    if (!spState.lastResult || !spState.lastResult.wrongIndices.length) return;
    startSatyamevQuiz(spState.lastResult.record.setId, spState.lastResult.wrongIndices);
}

/* ==========================================================================
   SCREEN 5: MASTER PRACTICE REGISTER (ALL SUBJECTS AUDIT LOG)
   ========================================================================== */
function renderSatyamevMasterRegister(mount) {
    const subjects = (typeof SATYAMEV_SUBJECTS !== 'undefined') ? SATYAMEV_SUBJECTS : [];
    let rows = getRegisterForSubject(spState.regSubjectFilter === 'all' ? null : spState.regSubjectFilter);
    if (spState.regMonthFilter) {
        rows = rows.filter(r => (r.dateStr || '').startsWith(spState.regMonthFilter));
    }

    mount.innerHTML = `
        <div class="sp-shell">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm" onclick="spNavigate('hub')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Satyamev Plus
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="exportSatyamevRegisterCSV()">
                        <span class="material-symbols-outlined">download</span> Export Excel CSV
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Print Register PDF
                    </button>
                </div>
            </div>

            <div class="surface-card" style="margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                    <div>
                        <span class="mono-pill">SATYAMEV PLUS • PERMANENT AUDIT LOG</span>
                        <h2 class="editorial-title" style="margin-top:4px;">Master Quiz Practice Register</h2>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;" class="no-print">
                        <select class="form-select" style="width:auto; padding:5px 10px; font-size:0.78rem;" onchange="spState.regSubjectFilter=this.value; renderSatyamevCurrentScreen();">
                            <option value="all">All Subjects</option>
                            ${subjects.map(s => `<option value="${s.id}" ${spState.regSubjectFilter === s.id ? 'selected' : ''}>${escHtml(s.name)}</option>`).join('')}
                        </select>
                        <input type="month" class="form-input" style="width:auto; padding:5px 10px; font-size:0.78rem;"
                            value="${escHtml(spState.regMonthFilter)}"
                            onchange="spState.regMonthFilter=this.value; renderSatyamevCurrentScreen();">
                    </div>
                </div>
            </div>

            <div class="surface-card">
                ${buildSpRegisterTableHtml(rows, true)}
            </div>
        </div>
    `;
}

function buildSpRegisterTableHtml(rows, showSubjectCol = true) {
    if (!rows || rows.length === 0) {
        return `<div style="padding:20px; text-align:center; color:var(--text-muted); font-size:0.82rem;">No practice sessions logged yet. Start any quiz set to automatically record Date, Time, Questions &amp; Marks here.</div>`;
    }
    return `
        <div class="data-table-wrap">
            <table class="clean-data-table">
                <thead>
                    <tr>
                        <th>Date &amp; Time</th>
                        ${showSubjectCol ? '<th>Subject &amp; Module</th>' : ''}
                        <th>Topic Practice Set</th>
                        <th>Total Qs</th>
                        <th>Correct / Wrong</th>
                        <th>Marks</th>
                        <th>Accuracy</th>
                        <th>Duration</th>
                        <th class="no-print">Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(r => `
                        <tr>
                            <td><strong>${formatDisplayDate(r.dateStr)}</strong><div style="font-size:0.7rem; color:var(--text-muted);">${escHtml(r.timeStr || '')}</div></td>
                            ${showSubjectCol ? `<td><strong>${escHtml(r.subjectName || r.subjectId)}</strong><div style="font-size:0.69rem; color:var(--text-muted);">${escHtml(r.moduleTag || '')}</div></td>` : ''}
                            <td>${escHtml(r.topic)}</td>
                            <td><strong>${r.totalQuestions}</strong></td>
                            <td><span style="color:#059669; font-weight:700;">${r.correct} ✓</span> / <span style="color:#DC2626; font-weight:700;">${r.wrong} ✗</span></td>
                            <td><strong>${r.marksObtained} / ${r.maxMarks}</strong></td>
                            <td>
                                <span class="mono-pill ${r.accuracyPct >= 75 ? 'pill-emerald' : (r.accuracyPct >= 50 ? 'pill-gold' : 'pill-crimson')}">${r.accuracyPct}%</span>
                                ${getSpGradeBadgeHtml(r.accuracyPct)}
                            </td>
                            <td>${formatSpSeconds(r.durationSec || 0)}</td>
                            <td class="no-print">
                                <button type="button" class="btn btn-outline btn-sm" style="padding:3px 9px; font-size:0.72rem;" onclick="startSatyamevQuiz('${escHtml(r.setId)}')">Re-Take</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function exportSatyamevRegisterCSV(subjectId = null) {
    const rows = getRegisterForSubject(subjectId);
    if (!rows.length) {
        showToast('No practice records to export yet.');
        return;
    }
    const headers = ['Date', 'Time', 'Subject', 'Module_Tag', 'Topic', 'Total_Questions', 'Attempted', 'Correct', 'Wrong', 'Skipped', 'Marks', 'Accuracy_Pct', 'Duration_Sec'];
    const lines = [headers.join(',')];
    rows.forEach(r => {
        lines.push([
            r.dateStr, `"${r.timeStr || ''}"`, `"${r.subjectName || r.subjectId}"`, `"${r.moduleTag || ''}"`,
            `"${(r.topic || '').replace(/"/g, '""')}"`, r.totalQuestions, r.attempted, r.correct, r.wrong, r.skipped,
            `${r.marksObtained}/${r.maxMarks}`, `${r.accuracyPct}%`, r.durationSec || 0
        ].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Satyamev_Plus_Register_${getRealTodayStr()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Satyamev Plus Register (.CSV) Downloaded ✓');
}

/* ==========================================================================
   ANTIGRAVITY / GEMINI QUIZ SET IMPORTER DRAWER
   ========================================================================== */
function toggleSpImportDrawer() {
    spState.importOpen = !spState.importOpen;
    renderSatyamevCurrentScreen();
}

function buildSpImportDrawerHtml(preselectSubjectId = null) {
    const subjects = (typeof SATYAMEV_SUBJECTS !== 'undefined') ? SATYAMEV_SUBJECTS : [];
    const defSub = preselectSubjectId || spState.subjectId || 'english';
    return `
        <div class="surface-card no-print" style="margin-bottom:16px; border:1.5px solid #93C5FD; background:#F8FBFF;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <div>
                    <h3 style="margin:0; font-size:0.96rem; color:var(--navy);">+ Add / Paste New Topic Quiz Set (Antigravity / Gemini)</h3>
                    <p class="muted-sub" style="margin:2px 0 0 0;">Paste a Gemini-generated JSON array of questions below to create a live Date-Wise Practice Set immediately (synced to Firebase).</p>
                </div>
                <button type="button" class="btn btn-soft-indigo btn-sm" onclick="copyGeminiQuizPromptTemplate()">
                    <span class="material-symbols-outlined">content_copy</span> Copy Gemini Prompt Template
                </button>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; margin-bottom:10px;">
                <div>
                    <label class="field-label" for="sp-imp-subject">Subject *</label>
                    <select id="sp-imp-subject" class="form-select">
                        ${subjects.map(s => `<option value="${s.id}" ${s.id === defSub ? 'selected' : ''}>${escHtml(s.name)} (${escHtml(s.dailyQuota)})</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label class="field-label" for="sp-imp-date">Practice Date *</label>
                    <input type="date" id="sp-imp-date" class="form-input" value="${TODAY_STR}">
                </div>
                <div>
                    <label class="field-label" for="sp-imp-topic">Topic Heading *</label>
                    <input type="text" id="sp-imp-topic" class="form-input" placeholder="e.g., Tenses & Active-Passive Voice">
                </div>
                <div>
                    <label class="field-label" for="sp-imp-min">Est. Minutes</label>
                    <input type="number" id="sp-imp-min" class="form-input" value="15" min="5" max="120">
                </div>
            </div>

            <div>
                <label class="field-label" for="sp-imp-json">Questions JSON Array * — Format: <code>[{"q":"...","options":["A","B","C","D"],"answer":0,"explanation":"...","subtag":"..."}]</code></label>
                <textarea id="sp-imp-json" class="form-textarea" rows="5" placeholder='[{"q": "Sample question?", "options": ["Opt A", "Opt B", "Opt C", "Opt D"], "answer": 0, "explanation": "Because...", "subtag": "Topic"}]'></textarea>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="toggleSpImportDrawer()">Cancel</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="saveImportedSatyamevQuizSet()">
                    <span class="material-symbols-outlined">save</span> Save &amp; Publish Quiz Set
                </button>
            </div>
        </div>
    `;
}

function copyGeminiQuizPromptTemplate() {
    const promptTxt = `Generate 15 UPSC/Competitive MCQ questions in strict JSON array format (no extra text) on the topic: [INSERT TOPIC]. Each item must have exact keys: {"q": "Question text", "options": ["Option A", "Option B", "Option C", "Option D"], "answer": 0, "explanation": "Clear explanation", "subtag": "Sub-topic"}. ("answer" is 0-3 index).`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(promptTxt).then(() => showToast('Gemini Quiz Prompt Copied to Clipboard ✓')).catch(() => showToast('Prompt ready — copy from console.'));
    } else {
        window.prompt('Copy this Gemini Prompt Template:', promptTxt);
    }
}

function saveImportedSatyamevQuizSet() {
    const subjectId = (document.getElementById('sp-imp-subject') || {}).value || 'english';
    const date = (document.getElementById('sp-imp-date') || {}).value || TODAY_STR;
    const topic = ((document.getElementById('sp-imp-topic') || {}).value || '').trim();
    const recMin = parseInt((document.getElementById('sp-imp-min') || {}).value, 10) || 15;
    const rawJson = ((document.getElementById('sp-imp-json') || {}).value || '').trim();

    if (!topic) { showToast('Please enter a Topic Heading.'); return; }
    if (!rawJson) { showToast('Please paste the Questions JSON array.'); return; }

    let parsed;
    try {
        const cleaned = rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        parsed = JSON.parse(cleaned);
        if (!Array.isArray(parsed) && parsed && Array.isArray(parsed.questions)) {
            parsed = parsed.questions;
        }
    } catch (e) {
        showToast('Invalid JSON format. Please check brackets and quotes.');
        return;
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
        showToast('JSON must contain a non-empty array of questions.');
        return;
    }

    const validQs = parsed.filter(item => item && item.q && Array.isArray(item.options) && item.options.length >= 2 && typeof item.answer === 'number');
    if (validQs.length === 0) {
        showToast('No valid question objects found (need q, options[], answer index).');
        return;
    }

    const db = ensureSatyamevDB();
    db.customSets.unshift({
        id: 'sp_custom_' + Date.now(),
        subjectId,
        date,
        topic,
        subtitle: `Custom Added Practice Set (${validQs.length} Questions)`,
        difficulty: 'Custom Set',
        recommendedMin: recMin,
        questions: validQs
    });
    saveDB(false);

    spState.subjectId = subjectId;
    spState.month = parseInt(date.slice(5, 7), 10) - 1;
    spState.year = parseInt(date.slice(0, 4), 10);
    spState.importOpen = false;
    spState.screen = 'subject';
    renderSatyamevCurrentScreen();
    showToast(`Added "${topic}" (${validQs.length} Qs) to Satyamev Plus ✓`);
}

function scrollSpToDateGroup(ds) {
    const el = document.getElementById(`sp-date-group-${ds}`);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.boxShadow = '0 0 0 3px rgba(11, 94, 215, 0.28)';
        setTimeout(() => { el.style.boxShadow = ''; }, 1400);
    }
}

/* ==========================================================================
   ENGLISH SPEAKING & HARD-WORD PRONUNCIATION INTERACTIVE STUDIO
   ========================================================================== */
function buildSpSpeakingStudioHtml() {
    const drills = (typeof SATYAMEV_SPEAKING_DRILLS !== 'undefined' && Array.isArray(SATYAMEV_SPEAKING_DRILLS))
        ? SATYAMEV_SPEAKING_DRILLS : [];
    if (drills.length === 0) return '';

    return `
        <div style="margin-bottom:18px;">
            <div class="section-bar" style="margin-bottom:10px;">
                <h2 class="section-heading">🎙️ Antigravity English Speaking &amp; Hard-Word Pronunciation Drills</h2>
                <span class="mono-pill" style="background:#FFF1F2; color:#E11D48; border-color:#FECDD3;">Module 01 • Speaking + 5 Hard Word Pronunciation</span>
            </div>
            ${drills.map(dr => {
                const isRunning = spSpeakingActiveId === dr.id;
                const timeShow = isRunning ? formatSpSeconds(spSpeakingSecLeft) : formatSpSeconds(dr.durationSec || 120);
                return `
                    <div class="sp-speaking-card">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; margin-bottom:8px;">
                            <div>
                                <span class="mono-pill" style="font-size:0.64rem; background:#F0F9FF; color:#0369A1; border-color:#BAE6FD;">${escHtml(dr.category)} • ${formatDisplayDate(dr.date)}</span>
                                <h3 style="margin:5px 0 0 0; font-size:0.95rem; color:var(--navy); line-height:1.35;">${escHtml(dr.topic)}</h3>
                            </div>
                            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                                <span class="mono-pill" style="font-size:0.76rem; background:#EFF6FF; color:var(--blue); border-color:#BFDBFE;">
                                    ⏱ <strong id="sp-spk-time-${dr.id}">${timeShow}</strong>
                                </span>
                                <button type="button" class="btn ${isRunning ? 'btn-gold' : 'btn-primary'} btn-sm" onclick="toggleSpSpeakingTimer('${dr.id}', ${dr.durationSec || 120})">
                                    <span class="material-symbols-outlined">${isRunning ? 'stop' : 'mic'}</span>
                                    ${isRunning ? 'Stop Timer' : 'Start 2m Speech'}
                                </button>
                                <button type="button" class="btn btn-emerald btn-sm" onclick="logSpSpeakingSession('${dr.id}')">
                                    <span class="material-symbols-outlined">task_alt</span> Log Drill ✓
                                </button>
                            </div>
                        </div>

                        <div style="font-size:0.78rem; color:var(--text-secondary); margin-bottom:10px;">
                            <strong style="color:var(--navy);">Structured PREP Speaking Points:</strong>
                            <ul style="margin:4px 0 0 0; padding-left:18px; line-height:1.5;">
                                ${(dr.prepPoints || []).map(pt => `<li>${escHtml(pt)}</li>`).join('')}
                            </ul>
                        </div>

                        <div style="font-size:0.74rem; font-weight:800; color:#0369A1; margin-bottom:6px;">Hard Words Pronunciation Drill (Click 🔊 to Hear Exact Pronunciation):</div>
                        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(230px, 1fr)); gap:8px;">
                            ${(dr.hardWords || []).map(hw => `
                                <div class="sp-hardword-chip">
                                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                                        <div>
                                            <strong>${escHtml(hw.word)}</strong>
                                            <span class="sp-hardword-ipa">${escHtml(hw.pronunciation || '')}</span>
                                        </div>
                                        <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:0.7rem;"
                                            onclick="speakSpHardWord('${escHtml(hw.word).replace(/'/g, "\\'")}')" title="Listen Pronunciation">🔊</button>
                                    </div>
                                    <div style="font-size:0.72rem; color:var(--text-secondary); margin-top:3px;">${escHtml(hw.meaning || '')}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function toggleSpSpeakingTimer(drillId, totalSec = 120) {
    if (spSpeakingActiveId === drillId) {
        if (spSpeakingTimerInterval) clearInterval(spSpeakingTimerInterval);
        spSpeakingTimerInterval = null;
        spSpeakingActiveId = null;
        renderSatyamevCurrentScreen();
        return;
    }
    if (spSpeakingTimerInterval) clearInterval(spSpeakingTimerInterval);
    spSpeakingActiveId = drillId;
    spSpeakingSecLeft = totalSec;
    renderSatyamevCurrentScreen();
    spSpeakingTimerInterval = setInterval(() => {
        spSpeakingSecLeft--;
        const el = document.getElementById(`sp-spk-time-${drillId}`);
        if (el) el.textContent = formatSpSeconds(Math.max(0, spSpeakingSecLeft));
        if (spSpeakingSecLeft <= 0) {
            clearInterval(spSpeakingTimerInterval);
            spSpeakingTimerInterval = null;
            spSpeakingActiveId = null;
            if (typeof playTacticalSound === 'function') playTacticalSound('fanfare');
            showToast('🎙️ 2-Minute Speaking Drill Complete! Click "Log Drill ✓" to record.');
            renderSatyamevCurrentScreen();
        }
    }, 1000);
}

function speakSpHardWord(word) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(word);
            utter.lang = 'en-IN';
            utter.rate = 0.88;
            window.speechSynthesis.speak(utter);
            showToast(`🔊 Pronouncing: "${word}"`);
            return;
        } catch (e) {}
    }
    showToast(`Pronunciation: ${word}`);
}

function logSpSpeakingSession(drillId) {
    const drills = (typeof SATYAMEV_SPEAKING_DRILLS !== 'undefined') ? SATYAMEV_SPEAKING_DRILLS : [];
    const dr = drills.find(d => d.id === drillId);
    if (!dr) return;
    const scoreStr = window.prompt(`Self-Rate your English Speaking delivery for "${dr.topic.slice(0, 48)}..." (Fluency + Clarity + Pronunciation out of 10):`, '8');
    if (scoreStr === null) return;
    const score = Math.max(1, Math.min(10, parseInt(scoreStr, 10) || 8));
    const db = ensureSatyamevDB();
    db.register.unshift({
        id: 'sp_reg_' + Date.now(),
        setId: dr.id,
        subjectId: 'speaking_personality',
        subjectName: 'Speaking & Personality Lab',
        moduleTag: 'Modules 01 & 04 • Speaking + Personality Devl.',
        topic: `Speaking Drill: ${dr.topic.slice(0, 58)}`,
        dateStr: getRealTodayStr(),
        timeStr: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        totalQuestions: 10,
        attempted: 10,
        correct: score,
        wrong: 10 - score,
        skipped: 0,
        marksObtained: score,
        maxMarks: 10,
        accuracyPct: score * 10,
        durationSec: dr.durationSec || 120,
        timestamp: Date.now()
    });
    saveDB(false);
    if (typeof playTacticalSound === 'function') playTacticalSound('fanfare');
    renderSatyamevCurrentScreen();
    showToast(`🎙️ Speaking Drill Logged to Practice Register (${score}/10 • ${score * 10}%) ✓`);
}

