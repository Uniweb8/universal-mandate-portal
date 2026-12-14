/* ==========================================================================
   js/governance/constitution-view.js — 7-Chamber Supreme Constitution Portal
   Light A4 Official Gazette Paper Architecture, Complete PDF Book Mode,
   Categorized Article Switcher, Core Constitution, Limitations, Rules & Laws,
   Chronicle of Constitution, Supreme Court Verdicts & Miscellaneous Provisions
   ========================================================================== */

let activeConstSection = 'hub'; // 'hub' | 'supreme_menu' | 'complete' | 'categorized' | 'core' | 'limitations' | 'rules_laws' | 'chronicle' | 'sc_verdicts' | 'misc'
let activeConstCatFilter = 'ALL';
let activeConstSelectedArticleId = null; // null = show category cards, string = open single A4 article sheet
let activeConstSearch = '';

function navigateConstitutionSection(section, opts = {}) {
    activeConstSection = section || 'hub';
    if (typeof opts.category === 'string') activeConstCatFilter = opts.category;
    if (opts.articleId !== undefined) activeConstSelectedArticleId = opts.articleId;
    else if (section !== 'categorized') activeConstSelectedArticleId = null;
    paintConstitutionPortal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openCategorizedArticle(articleId) {
    activeConstSection = 'categorized';
    activeConstSelectedArticleId = articleId;
    paintConstitutionPortal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectConstitutionCategory(catId) {
    activeConstCatFilter = catId || 'ALL';
    activeConstSelectedArticleId = null;
    paintConstitutionPortal();
}

function formatConstitutionalClausesHtml(rawText) {
    const lines = String(rawText || '').split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return '';
    return lines.map(trimmed => {
        if (/^(CLAUSE|SECTION|PART|ARTICLE)\s+[IVX0-9]+/i.test(trimmed)) {
            return `<div class="a4-clause-heading">${escHtml(trimmed)}</div>`;
        }
        // Highlight "Label: rest" or "(1) / 1." lines as crisp bullet cards
        const colonMatch = trimmed.match(/^([A-Za-z0-9\s\(\)\-\/&]{2,42}:)\s+(.+)$/);
        if (colonMatch) {
            return `<div class="a4-subclause-row"><strong>${escHtml(colonMatch[1])}</strong> ${escHtml(colonMatch[2])}</div>`;
        }
        if (/^\([a-z0-9]+\)/i.test(trimmed) || /^\d+[\.\)]/.test(trimmed) || /^[-•]/.test(trimmed)) {
            return `<div class="a4-subclause-row">${escHtml(trimmed.replace(/^[-•]\s*/, ''))}</div>`;
        }
        return `<div class="a4-subclause-row">${escHtml(trimmed)}</div>`;
    }).join('');
}

function getUnifiedConstitutionalArticles() {
    const coreList = (typeof CORE_CONSTITUTION_ARTICLES !== 'undefined' ? CORE_CONSTITUTION_ARTICLES : []).map(a => ({
        ...a,
        originType: 'CORE'
    }));
    const enactedLaws = (portalDB.laws || []).map((law, idx) => ({
        id: law.id || `enacted_${idx}`,
        number: coreList.length + idx + 1,
        code: law.code || `ARTICLE ${coreList.length + idx + 1}`,
        part: law.category || 'Enacted Parliamentary Provision',
        categoryKey: law.category || 'Enacted Article',
        categoryLabel: law.category || 'Enacted Article',
        isCore: false,
        originType: 'ORIGINAL',
        title: law.title || 'Enacted Constitutional Provision',
        subtitle: `Enacted via Sovereign Parliamentary Process • ${law.majorityType || 'Supreme Charter'}`,
        enactedDate: law.date || TODAY_STR,
        enforcedAt: law.enforcedAt || null,
        majorityType: law.majorityType || 'Parliamentary Enactment',
        status: (!law.enforcedAt || Date.now() >= law.enforcedAt)
            ? 'SUPREME LAW • ENACTED & ENFORCED'
            : 'ENACTED • 24H ENFORCEMENT ACTIVE',
        billId: law.billId || null,
        content: law.content || '',
        plainTextSummary: law.content || ''
    }));
    return [...coreList, ...enactedLaws];
}

function copyConstitutionalArticleText(articleId) {
    const unified = getUnifiedConstitutionalArticles();
    let txt = '';
    if (articleId === 'core_preamble' && typeof CORE_CONSTITUTION_PREAMBLE !== 'undefined') {
        const p = CORE_CONSTITUTION_PREAMBLE;
        const body = (p.points || []).map(pt => `• ${pt.head}: ${pt.text}`).join('\n');
        txt = `${p.title}\n\n${p.leadLine}\n${body}\n\n${p.closingLine}`;
    } else {
        const found = unified.find(a => a.id === articleId);
        if (!found) return;
        txt = `${found.code} — ${found.title}\nStatus: ${found.status}\n\n${found.plainTextSummary || found.content || ''}`;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('Constitutional Text Copied ✓'));
    } else {
        showToast('Clipboard copy unavailable.');
    }
}

/* ==========================================================================
   SHARED A4 PAPER SHEET RENDERERS (PREAMBLE + ARTICLES)
   ========================================================================== */
function buildPreambleA4SheetHtml(sheetLabel = 'PREAMBLE SHEET') {
    const p = CORE_CONSTITUTION_PREAMBLE;
    return `
        <article class="constitution-a4-sheet a4-preamble-sheet" id="charter-card-core_preamble">
            <div class="a4-ornament-frame">
                <div class="a4-gazette-header a4-preamble-header">
                    <img src="assets/state-emblem-india.svg" alt="State Emblem of India" class="a4-gazette-emblem a4-emblem-lg">
                    <div class="a4-gazette-eyebrow">THE SOVEREIGN UNIVERSAL CONSTITUTION • OFFICIAL CHARTER</div>
                    <div class="a4-gazette-meta-strip">
                        <span>${escHtml(sheetLabel)}</span>
                        <span>•</span>
                        <span>FOUNDATIONAL PREAMBLE</span>
                        <span>•</span>
                        <span>ENACTED ${escHtml(p.enactedDate)}</span>
                    </div>
                    <h2 class="a4-preamble-heading">PREAMBLE</h2>
                    <span class="a4-badge badge-gold">SUPREME SOVEREIGN CHARTER</span>
                </div>

                <div class="a4-preamble-body">
                    <p class="preamble-lead">${escHtml(p.leadLine)}</p>
                    <ul class="preamble-points">
                        ${(p.points || []).map(pt => `<li><strong>${escHtml(pt.head)}:</strong> ${escHtml(pt.text)}</li>`).join('')}
                    </ul>
                    <p class="preamble-closing">${escHtml(p.closingLine)}</p>
                </div>

                <div class="a4-preamble-pillars">
                    ${p.pillars.map(pil => `
                        <div class="pp-card">
                            <span class="material-symbols-outlined">${pil.icon}</span>
                            <strong>${escHtml(pil.label)}</strong>
                            <small>${escHtml(pil.note)}</small>
                        </div>
                    `).join('')}
                </div>

                <div class="a4-gazette-footer">
                    <div class="a4-seal-left">
                        <img src="assets/state-emblem-india.svg" alt="Official Seal" style="width:28px; height:28px; object-fit:contain;">
                        <div>
                            <div style="font-size:0.78rem; font-weight:800; color:var(--navy);">Authenticated Sovereign Preamble Seal</div>
                            <div style="font-size:0.68rem; color:var(--text-muted);">Adopted &amp; Enacted: ${escHtml(p.enactedDate)} • Universal Mandate OS</div>
                        </div>
                    </div>
                    <div class="a4-actions-right no-print">
                        <button type="button" class="btn btn-outline btn-sm" onclick="copyConstitutionalArticleText('core_preamble')">
                            <span class="material-symbols-outlined">content_copy</span> Copy Preamble
                        </button>
                        <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                            <span class="material-symbols-outlined">print</span> Print A4
                        </button>
                    </div>
                </div>
            </div>
        </article>
    `;
}

function buildArticleA4SheetHtml(article, sheetIdx, options = {}) {
    const { hideOriginTag = false } = options;
    const isEnforced = !article.enforcedAt || Date.now() >= article.enforcedAt;
    const badgeTxt = article.status || (isEnforced ? 'SUPREME LAW • ENACTED & ENFORCED' : 'ENACTED • 24H ENFORCEMENT ACTIVE');
    const bodyHtml = typeof article.renderRichHtml === 'function'
        ? article.renderRichHtml()
        : formatConstitutionalClausesHtml(article.content || '');

    return `
        <article class="constitution-a4-sheet" id="charter-card-${escHtml(article.id)}">
            <div class="a4-gazette-header">
                <img src="assets/state-emblem-india.svg" alt="State Emblem of India" class="a4-gazette-emblem">
                <div class="a4-gazette-eyebrow">THE SOVEREIGN UNIVERSAL CONSTITUTION • OFFICIAL GAZETTE RECORD</div>
                <div class="a4-gazette-meta-strip">
                    <span>GAZETTE SHEET ${String(sheetIdx).padStart(2, '0')}</span>
                    <span>•</span>
                    <span>${escHtml(article.code)}</span>
                    <span>•</span>
                    <span>${escHtml(article.part || article.categoryLabel || 'Constitutional Article')}</span>
                </div>
                <h2 class="a4-gazette-title">${escHtml(article.title)}</h2>
                ${article.subtitle ? `<p class="a4-gazette-subtitle">${escHtml(article.subtitle)}</p>` : ''}
                <div class="a4-header-badges">
                    <span class="mono-pill ${isEnforced ? 'pill-emerald' : 'pill-gold'}">${escHtml(badgeTxt)}</span>
                    ${(!hideOriginTag && article.isCore) ? `<span class="a4-badge badge-navy">CORE BASIC STRUCTURE</span>` : ''}
                </div>
            </div>

            <div class="a4-gazette-body">
                ${bodyHtml}
            </div>

            <div class="a4-gazette-footer">
                <div class="a4-seal-left">
                    <img src="assets/state-emblem-india.svg" alt="Official Seal" style="width:28px; height:28px; object-fit:contain;">
                    <div>
                        <div style="font-size:0.78rem; font-weight:800; color:var(--navy);">Authenticated Constitutional Seal</div>
                        <div style="font-size:0.68rem; color:var(--text-muted);">Enacted: ${escHtml(article.enactedDate || TODAY_STR)} • Authority: ${escHtml(article.majorityType || 'Supreme Charter')}</div>
                    </div>
                </div>
                <div class="a4-actions-right no-print">
                    <button type="button" class="btn btn-outline btn-sm" onclick="copyConstitutionalArticleText('${escHtml(article.id)}')">
                        <span class="material-symbols-outlined">content_copy</span> Copy Text
                    </button>
                    ${article.billId ? `<button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${escHtml(article.billId)}')"><span class="material-symbols-outlined">history_edu</span> Dossier</button>` : ''}
                    ${!article.isCore ? `<button type="button" class="btn btn-outline btn-sm" onclick="openNewDraftModal('${escHtml(article.id)}')"><span class="material-symbols-outlined">edit_document</span> Amend</button>` : `<button type="button" class="btn btn-outline btn-sm" onclick="openNewDraftModal()"><span class="material-symbols-outlined">gavel</span> Propose Amendment</button>`}
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">print</span> Print A4
                    </button>
                </div>
            </div>
        </article>
    `;
}

/* ==========================================================================
   1. MAIN 7-BUTTON SUPREME CONSTITUTION HUB
   ========================================================================== */
function renderConstitutionHubHtml() {
    const unified = getUnifiedConstitutionalArticles();
    const coreCount = (typeof CORE_CONSTITUTION_ARTICLES !== 'undefined') ? CORE_CONSTITUTION_ARTICLES.length : 0;
    const statutoryCount = (typeof DEFAULT_STATUTORY_CODES !== 'undefined' ? DEFAULT_STATUTORY_CODES.length : 0)
        + (portalDB.laws || []).filter(l => l.category === 'Sovereign Rule / Mandate' || l.category === 'Official Guidance / Directive' || l.category === 'Constitutional Schedule / Penal Code').length;
    const scVerdictsCount = (portalDB.parliamentBills || []).filter(b => b.judiciaryVerdict || (b.timeline || []).some(t => t.chamber === 'JUD')).length;
    const chronicleCount = (typeof CONSTITUTION_CHRONICLE_SEED !== 'undefined' ? CONSTITUTION_CHRONICLE_SEED.length : 0) + (portalDB.laws || []).length;

    const hubButtons = [
        {
            id: 'supreme_menu',
            num: '01',
            icon: 'menu_book',
            accent: 'hub-navy',
            tag: 'PRIMARY CHARTER • COMPLETE PDF & CATEGORIZED',
            title: 'Supreme Constitution',
            desc: 'Access the Complete Unified Constitution (scroll-through A4 PDF book) or browse Divided by Categories & Article buttons.',
            stat: `Preamble + ${unified.length} Articles`
        },
        {
            id: 'core',
            num: '02',
            icon: 'shield_with_heart',
            accent: 'hub-gold',
            tag: 'BASIC STRUCTURE DOCTRINE • ORIGIN CHARTER',
            title: 'Core Constitution',
            desc: 'Foundational Basic Structure Charter — Preamble + Articles 1–9 (Digital Prohibition, Limitations, Privacy, Finance, Conduct, Origin, Leave, Sanchit Nidhi & Study Modules).',
            stat: `${coreCount} Core Articles`
        },
        {
            id: 'limitations',
            num: '03',
            icon: 'balance',
            accent: 'hub-crimson',
            tag: 'ARTICLE 2 • SAFEGUARDS & HARD CAPS',
            title: 'Limitations',
            desc: 'Irrevocable portal adoption, 120/10/5 constitutional caps, Daily Report limits (49%/60%/10%/2%), and 3/5/2/15-day edit windows.',
            stat: '5 Core Clauses'
        },
        {
            id: 'rules_laws',
            num: '04',
            icon: 'gavel',
            accent: 'hub-blue',
            tag: 'STATUTORY CODES • PARLIAMENTARY ACTS',
            title: 'Rules & Laws',
            desc: 'Separate statutory rules, enforcement directives, conduct codes & parliamentary laws enacted under constitutional authority.',
            stat: `${statutoryCount} Active Codes`
        },
        {
            id: 'chronicle',
            num: '05',
            icon: 'history_edu',
            accent: 'hub-emerald',
            tag: 'INSCRIPTION LEDGER • BEFORE / AFTER HISTORY',
            title: 'Chronicle of Constitution',
            desc: 'Complete chronological inscription of founding enactments, every article added, clause amended, before-and-after diffs & timestamps.',
            stat: `${chronicleCount} Inscriptions`
        },
        {
            id: 'sc_verdicts',
            num: '06',
            icon: 'account_balance',
            accent: 'hub-indigo',
            tag: '17-JUDGE BENCH • BINDING PRECEDENTS',
            title: 'Supreme Court Verdict as Constitutional Law',
            desc: 'Binding constitutional doctrines and judicial orders elevated to force of law by the Sovereign Supreme Court Bench.',
            stat: `${scVerdictsCount} Verdicts`
        },
        {
            id: 'misc',
            num: '07',
            icon: 'auto_awesome_mosaic',
            accent: 'hub-slate',
            tag: 'RESIDUAL & EXPANDABLE SCHEDULES',
            title: 'Miscellaneous Provisions',
            desc: 'Residual provisions, general interpretation clauses, transitional reserves for upcoming Articles 4–10 & official gazette schedules.',
            stat: '3 Residual Chambers'
        }
    ];

    return `
        <div class="sc-hub-masthead a4-paper-card">
            <div class="sc-hm-left">
                <div class="sc-emblem-crest">
                    <img src="assets/state-emblem-india.svg" alt="State Emblem of India">
                </div>
                <div>
                    <span class="a4-badge badge-gold">SOVEREIGN CONSTITUTIONAL CHANCERY • A4 OFFICIAL GAZETTE</span>
                    <h1 class="sc-hub-title">The Sovereign Universal Constitution</h1>
                    <p class="sc-hub-sub">Supreme Governing Charter of Digital Discipline, Physical Accountability, Constitutional Limits &amp; Operational Privacy.</p>
                </div>
            </div>
            <div class="sc-hm-stats">
                <div class="sc-mini-stat"><span>ARTICLES</span><strong>${unified.length} / 120</strong></div>
                <div class="sc-mini-stat"><span>CHAMBERS</span><strong>7 Active</strong></div>
            </div>
        </div>

        <div class="sc-hub-stack">
            ${hubButtons.map((b, i) => `
                <button type="button" class="sc-hub-btn ${b.accent}" style="animation-delay:${i * 45}ms;" onclick="navigateConstitutionSection('${b.id}')">
                    <div class="shb-num">${b.num}</div>
                    <div class="shb-icon"><span class="material-symbols-outlined">${b.icon}</span></div>
                    <div class="shb-body">
                        <span class="shb-tag">${escHtml(b.tag)}</span>
                        <h2>${escHtml(b.title)}</h2>
                        <p>${escHtml(b.desc)}</p>
                    </div>
                    <div class="shb-right">
                        <span class="shb-pill">${escHtml(b.stat)}</span>
                        <span class="material-symbols-outlined shb-arrow">arrow_forward</span>
                    </div>
                </button>
            `).join('')}
        </div>
    `;
}

/* ==========================================================================
   2. SUPREME CONSTITUTION SUB-MENU (2 BUTTONS: COMPLETE & CATEGORIZED)
   ========================================================================== */
function renderSupremeConstitutionMenuHtml() {
    const unified = getUnifiedConstitutionalArticles();
    return `
        <div class="sc-sub-masthead a4-paper-card">
            <div class="sc-sub-head-row">
                <img src="assets/state-emblem-india.svg" alt="Official Emblem" class="chancery-emblem">
                <div>
                    <span class="a4-badge badge-navy">CHAMBER 01 • SUPREME CONSTITUTION</span>
                    <h1 class="sc-sub-title">Supreme Constitution Reader</h1>
                    <p class="sc-hub-sub">Core Constitution &amp; Enacted Original Articles unified as ONE equal Supreme Charter. Choose your reading mode below:</p>
                </div>
            </div>
        </div>

        <div class="sc-dual-choice-grid">
            <button type="button" class="sc-dual-card dual-complete" onclick="navigateConstitutionSection('complete')">
                <div class="sdc-top">
                    <div class="sdc-icon"><span class="material-symbols-outlined">picture_as_pdf</span></div>
                    <span class="a4-badge badge-gold">CONTINUOUS A4 BOOK FORMAT</span>
                </div>
                <h2>Complete Constitution</h2>
                <p>Read the entire Sovereign Universal Constitution from start to finish in a seamless, scrollable A4 PDF-like document—Preamble, all Core &amp; Enacted Articles presented equally as one unified book, followed by Limitations &amp; Statutory Rules appendices at the end.</p>
                <div class="sdc-meta">
                    <span><span class="material-symbols-outlined">description</span> Preamble + ${unified.length} Unified Articles + Appendices</span>
                    <span class="sdc-cta">Open Complete Book <span class="material-symbols-outlined">arrow_forward</span></span>
                </div>
            </button>

            <button type="button" class="sc-dual-card dual-categorized" onclick="navigateConstitutionSection('categorized', { category: 'ALL', articleId: null })">
                <div class="sdc-top">
                    <div class="sdc-icon"><span class="material-symbols-outlined">category</span></div>
                    <span class="a4-badge badge-navy">INTERACTIVE PART &amp; ARTICLE INDEX</span>
                </div>
                <h2>Divided by Categories</h2>
                <p>Navigate interactively by Preamble, Constitutional Parts, Categories, and individual Article buttons. Click any Part or Article card to jump straight into its A4 Gazette Sheet with instant Prev / Next switching.</p>
                <div class="sdc-meta">
                    <span><span class="material-symbols-outlined">touch_app</span> Quick Switcher &amp; Live Search</span>
                    <span class="sdc-cta">Browse Categories <span class="material-symbols-outlined">arrow_forward</span></span>
                </div>
            </button>
        </div>
    `;
}

/* ==========================================================================
   3. COMPLETE CONSTITUTION (CONTINUOUS A4 PDF-LIKE SCROLL BOOK)
   ========================================================================== */
function renderCompleteConstitutionHtml() {
    const unified = getUnifiedConstitutionalArticles();
    const statutory = (typeof DEFAULT_STATUTORY_CODES !== 'undefined') ? DEFAULT_STATUTORY_CODES : [];

    return `
        <div class="sc-reader-bar a4-paper-card no-print">
            <div class="srb-left">
                <button type="button" class="btn btn-outline btn-sm" onclick="navigateConstitutionSection('supreme_menu')">
                    <span class="material-symbols-outlined">arrow_back</span> Back
                </button>
                <div>
                    <strong style="color:var(--navy); font-size:0.9rem;">Complete Sovereign Universal Constitution (Unified A4 Book)</strong>
                    <div style="font-size:0.72rem; color:var(--text-muted);">Continuous PDF-style scroll • Core &amp; Original Enacted Articles unified with equal authority</div>
                </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="navigateConstitutionSection('categorized')">
                    <span class="material-symbols-outlined">category</span> Switch to Categorized
                </button>
                <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                    <span class="material-symbols-outlined">print</span> Print Full PDF
                </button>
            </div>
        </div>

        <!-- CONTINUOUS A4 BOOK STACK -->
        <div class="sc-complete-book-stack">
            ${buildPreambleA4SheetHtml('SHEET 00 • PREAMBLE')}

            ${unified.map((art, idx) => buildArticleA4SheetHtml(art, idx + 1, { hideOriginTag: true })).join('')}

            <!-- FINAL APPENDIX A4 SHEET: RULES, LAWS & LIMITATIONS REFERENCE -->
            <article class="constitution-a4-sheet">
                <div class="a4-gazette-header">
                    <img src="assets/state-emblem-india.svg" alt="State Emblem of India" class="a4-gazette-emblem">
                    <div class="a4-gazette-eyebrow">THE SOVEREIGN UNIVERSAL CONSTITUTION • FINAL APPENDIX</div>
                    <div class="a4-gazette-meta-strip">
                        <span>APPENDIX SHEET</span>
                        <span>•</span>
                        <span>STATUTORY RULES, LAWS &amp; LIMITATION SUMMARY</span>
                    </div>
                    <h2 class="a4-gazette-title">Schedules of Enacted Rules, Laws &amp; Hard Limitations</h2>
                    <span class="a4-badge badge-navy">END-OF-BOOK OFFICIAL REFERENCE</span>
                </div>

                <div class="a4-gazette-body">
                    <div class="a4-clause-heading">APPENDIX I — ACTIVE STATUTORY CODES &amp; REGULATIONS</div>
                    <div class="a4-table-wrap">
                        <table class="a4-law-table">
                            <thead>
                                <tr><th>Code</th><th>Statutory Title</th><th>Constitutional Authority</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                                ${statutory.map(s => `
                                    <tr>
                                        <td><strong>${escHtml(s.code)}</strong></td>
                                        <td>${escHtml(s.title)}</td>
                                        <td>${escHtml(s.authority)}</td>
                                        <td><span class="a4-badge badge-allow">${escHtml(s.status)}</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>

                    <div class="a4-clause-heading" style="margin-top:18px;">APPENDIX II — QUICK CONSTITUTIONAL LIMITATION CAPS</div>
                    <div class="a4-kpi-strip">
                        <div class="a4-kpi-box"><span class="kpi-num">120</span><strong>Max Articles</strong><small>10 Clauses / 5 Sections</small></div>
                        <div class="a4-kpi-box"><span class="kpi-num">49% / 60%</span><strong>Pass &amp; Mandatory Caps</strong><small>Max 10% / 2% Neg. Weightage</small></div>
                        <div class="a4-kpi-box"><span class="kpi-num">5 / 3 / 2 / 15d</span><strong>Edit Windows</strong><small>Study / Supp / Self-Ctrl / Health</small></div>
                    </div>
                </div>
            </article>
        </div>
    `;
}

/* ==========================================================================
   4. DIVIDED BY CATEGORIES (INTERACTIVE PART & ARTICLE BUTTONS)
   ========================================================================== */
function renderCategorizedConstitutionHtml() {
    const unified = getUnifiedConstitutionalArticles();

    // If a specific article or Preamble is open, show single A4 Sheet with Prev/Next navigation
    if (activeConstSelectedArticleId) {
        const sequence = ['core_preamble', ...unified.map(a => a.id)];
        const curIdx = sequence.indexOf(activeConstSelectedArticleId);
        const prevId = curIdx > 0 ? sequence[curIdx - 1] : null;
        const nextId = (curIdx >= 0 && curIdx < sequence.length - 1) ? sequence[curIdx + 1] : null;

        let sheetHtml = '';
        if (activeConstSelectedArticleId === 'core_preamble') {
            sheetHtml = buildPreambleA4SheetHtml('PREAMBLE');
        } else {
            const art = unified.find(a => a.id === activeConstSelectedArticleId);
            sheetHtml = art ? buildArticleA4SheetHtml(art, art.number || 1) : `<div class="a4-paper-card">Article not found.</div>`;
        }

        return `
            <div class="sc-reader-bar a4-paper-card no-print">
                <button type="button" class="btn btn-outline btn-sm" onclick="openCategorizedArticle(null)">
                    <span class="material-symbols-outlined">grid_view</span> Back to All Categories
                </button>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" ${prevId ? `onclick="openCategorizedArticle('${prevId}')"` : 'disabled'}>
                        <span class="material-symbols-outlined">chevron_left</span> Previous
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" ${nextId ? `onclick="openCategorizedArticle('${nextId}')"` : 'disabled'}>
                        Next <span class="material-symbols-outlined">chevron_right</span>
                    </button>
                </div>
            </div>
            ${sheetHtml}
        `;
    }

    // Build category chips dynamically
    const catMap = new Map();
    catMap.set('ALL', { id: 'ALL', label: 'All Parts & Articles', count: unified.length + 1 });
    catMap.set('PREAMBLE', { id: 'PREAMBLE', label: 'Preamble', count: 1 });
    unified.forEach(a => {
        const key = a.categoryKey || 'Other';
        if (!catMap.has(key)) catMap.set(key, { id: key, label: a.categoryLabel || key, count: 0 });
        catMap.get(key).count++;
    });

    const q = activeConstSearch.trim().toLowerCase();
    const showPreamble = (activeConstCatFilter === 'ALL' || activeConstCatFilter === 'PREAMBLE')
        && (!q || 'preamble sovereign universal constitution'.includes(q));
    const filteredArticles = unified.filter(a => {
        const matchCat = activeConstCatFilter === 'ALL' || a.categoryKey === activeConstCatFilter;
        const matchSearch = !q
            || (a.title && a.title.toLowerCase().includes(q))
            || (a.code && a.code.toLowerCase().includes(q))
            || (a.subtitle && a.subtitle.toLowerCase().includes(q))
            || (a.plainTextSummary && a.plainTextSummary.toLowerCase().includes(q));
        return matchCat && matchSearch;
    });

    return `
        <div class="sc-sub-masthead a4-paper-card">
            <div class="sc-sub-head-row" style="justify-content:space-between; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:12px;">
                    <img src="assets/state-emblem-india.svg" alt="Official Emblem" class="chancery-emblem">
                    <div>
                        <span class="a4-badge badge-navy">DIVIDED BY CATEGORIES • INTERACTIVE INDEX</span>
                        <h1 class="sc-sub-title">Constitutional Parts &amp; Articles</h1>
                    </div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" onclick="navigateConstitutionSection('supreme_menu')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Reader Mode
                </button>
            </div>

            <div class="sc-cat-search-bar">
                <span class="material-symbols-outlined">search</span>
                <input type="text" id="sc-cat-search-input" class="form-input" placeholder="Search Preamble, Article number, clause, or keyword..." value="${escHtml(activeConstSearch)}">
            </div>

            <div class="const-cat-pills" style="margin-top:10px;">
                ${Array.from(catMap.values()).map(cat => `
                    <button type="button" class="const-cat-chip ${activeConstCatFilter === cat.id ? 'active' : ''}" onclick="selectConstitutionCategory('${escHtml(cat.id)}')">
                        <span>${escHtml(cat.label)}</span>
                        <span class="cc-cnt">${cat.count}</span>
                    </button>
                `).join('')}
            </div>
        </div>

        <div class="sc-article-btn-grid">
            ${showPreamble ? `
                <button type="button" class="sc-art-tile tile-preamble" onclick="openCategorizedArticle('core_preamble')">
                    <div class="sat-top">
                        <span class="a4-badge badge-gold">PREAMBLE</span>
                        <span class="material-symbols-outlined sat-ico">auto_stories</span>
                    </div>
                    <h3>Preamble to the Sovereign Universal Constitution</h3>
                    <p>Foundational solemn declaration of Digital Sovereignty, Constitutional Supremacy, Accountability &amp; Stealth Privacy.</p>
                    <span class="sat-open">Read A4 Sheet <span class="material-symbols-outlined">arrow_forward</span></span>
                </button>
            ` : ''}

            ${filteredArticles.map(art => `
                <button type="button" class="sc-art-tile" onclick="openCategorizedArticle('${escHtml(art.id)}')">
                    <div class="sat-top">
                        <span class="a4-badge badge-navy">${escHtml(art.code)}</span>
                        <span class="sat-part">${escHtml(art.categoryLabel || art.part)}</span>
                    </div>
                    <h3>${escHtml(art.title)}</h3>
                    <p>${escHtml(art.subtitle || (art.plainTextSummary || '').slice(0, 130) + '...')}</p>
                    <span class="sat-open">Open Article Sheet <span class="material-symbols-outlined">arrow_forward</span></span>
                </button>
            `).join('')}

            ${(!showPreamble && filteredArticles.length === 0) ? `
                <div class="a4-paper-card text-center" style="grid-column:1 / -1; padding:32px;">
                    <h3 style="color:var(--navy);">No matching constitutional articles found.</h3>
                    <p class="muted-sub">Try clearing the search query or switching category tabs.</p>
                </div>
            ` : ''}
        </div>
    `;
}

/* ==========================================================================
   5. CORE CONSTITUTION (BASIC STRUCTURE DOCTRINE + PREAMBLE + CORE ARTICLES)
   ========================================================================== */
function renderCoreConstitutionHtml() {
    const coreArticles = (typeof CORE_CONSTITUTION_ARTICLES !== 'undefined') ? CORE_CONSTITUTION_ARTICLES : [];
    const doc = CORE_CONSTITUTION_DOCTRINE;
    return `
        <div class="a4-paper-card sc-doctrine-banner">
            <div class="sc-sub-head-row">
                <img src="assets/state-emblem-india.svg" alt="Official Emblem" class="chancery-emblem">
                <div>
                    <span class="a4-badge badge-gold">CHAMBER 02 • BASIC STRUCTURE DOCTRINE</span>
                    <h1 class="sc-sub-title">${escHtml(doc.title)}</h1>
                    <p class="sc-hub-sub">${escHtml(doc.subtitle)}</p>
                </div>
            </div>
            <div class="a4-def-box" style="margin-top:12px; margin-bottom:0;">
                <div class="a4-def-label"><span class="material-symbols-outlined">verified_user</span> CORALITY &amp; IMMUTABLE DIRECTION PRINCIPLE</div>
                <p>${escHtml(doc.summary)}</p>
            </div>
        </div>

        ${buildPreambleA4SheetHtml('CORE SHEET 00 • PREAMBLE')}
        ${coreArticles.map((art, idx) => buildArticleA4SheetHtml(art, idx + 1)).join('')}
    `;
}

/* ==========================================================================
   6. LIMITATIONS CHAMBER (ARTICLE 2 + VISUAL LIMITATION DASHBOARD)
   ========================================================================== */
function renderLimitationsChamberHtml() {
    const art2 = (typeof CORE_CONSTITUTION_ARTICLES !== 'undefined')
        ? CORE_CONSTITUTION_ARTICLES.find(a => a.id === 'core_art_2')
        : null;
    return `
        <div class="a4-paper-card sc-sub-masthead" style="border-top:4px solid #DC2626;">
            <div class="sc-sub-head-row">
                <div class="shb-icon" style="background:#FEF2F2; color:#DC2626;"><span class="material-symbols-outlined">balance</span></div>
                <div>
                    <span class="a4-badge badge-ban">CHAMBER 03 • CONSTITUTIONAL &amp; PORTAL LIMITATIONS</span>
                    <h1 class="sc-sub-title">Limitations Charter</h1>
                    <p class="sc-hub-sub">Super-protected constitutional boundaries governing website non-abandonment, article ceilings, daily report caps &amp; calendar edit windows.</p>
                </div>
            </div>
        </div>
        ${art2 ? buildArticleA4SheetHtml(art2, 2) : ''}
    `;
}

/* ==========================================================================
   7. RULES & LAWS CHAMBER (SEPARATE STATUTORY CODES — IPC/BNS MODEL)
   ========================================================================== */
function renderRulesLawsChamberHtml() {
    const statutory = (typeof DEFAULT_STATUTORY_CODES !== 'undefined') ? DEFAULT_STATUTORY_CODES : [];
    const dynamicRules = (portalDB.laws || []).filter(l =>
        l.category === 'Sovereign Rule / Mandate'
        || l.category === 'Official Guidance / Directive'
        || l.category === 'Constitutional Schedule / Penal Code'
    );

    return `
        <div class="a4-paper-card sc-sub-masthead" style="border-top:4px solid #1D4ED8;">
            <div class="sc-sub-head-row" style="justify-content:space-between; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:12px;">
                    <div class="shb-icon" style="background:#EFF6FF; color:#1D4ED8;"><span class="material-symbols-outlined">gavel</span></div>
                    <div>
                        <span class="a4-badge badge-navy">CHAMBER 04 • STATUTORY CODES &amp; ORDINARY LAWS</span>
                        <h1 class="sc-sub-title">Rules &amp; Laws Directory</h1>
                        <p class="sc-hub-sub">Separate statutory codes, operational regulations &amp; parliamentary laws enacted under the Supreme Constitution.</p>
                    </div>
                </div>
                <button type="button" class="btn btn-gold btn-sm" onclick="openNewDraftModal()">
                    <span class="material-symbols-outlined">post_add</span> Enact New Statutory Rule
                </button>
            </div>
        </div>

        <div class="sc-statutory-grid">
            ${statutory.map(s => `
                <div class="a4-paper-card sc-statute-card">
                    <div class="sat-top">
                        <span class="a4-badge badge-navy">${escHtml(s.code)}</span>
                        <span class="a4-badge badge-allow">${escHtml(s.status)}</span>
                    </div>
                    <div class="ssc-head">
                        <span class="material-symbols-outlined ssc-ico">${s.icon}</span>
                        <h3>${escHtml(s.title)}</h3>
                    </div>
                    <div class="ssc-auth">${escHtml(s.authority)}</div>
                    <p>${escHtml(s.summary)}</p>
                </div>
            `).join('')}
        </div>

        ${dynamicRules.length > 0 ? `
            <div class="admin-section-label" style="margin-top:18px;">Parliamentary Rules &amp; Directives Enacted in Session (${dynamicRules.length})</div>
            ${dynamicRules.map((law, i) => buildArticleA4SheetHtml({
                id: law.id,
                code: law.code,
                part: law.category,
                title: law.title,
                enactedDate: law.date,
                majorityType: law.majorityType,
                content: law.content,
                billId: law.billId,
                isCore: false
            }, i + 1)).join('')}
        ` : ''}
    `;
}

/* ==========================================================================
   8. CHRONICLE OF THE CONSTITUTION (ANIMATED INSCRIPTION TIMELINE)
   ========================================================================== */
function renderChronicleChamberHtml() {
    const seed = (typeof CONSTITUTION_CHRONICLE_SEED !== 'undefined') ? CONSTITUTION_CHRONICLE_SEED : [];
    const enactedEntries = (portalDB.laws || []).map(law => ({
        id: 'chr_' + law.id,
        date: law.date || TODAY_STR,
        type: law.category === 'Constitutional Amendment' ? 'CONSTITUTIONAL AMENDMENT' : 'PARLIAMENTARY ENACTMENT',
        badgeClass: law.category === 'Constitutional Amendment' ? 'badge-gold' : 'badge-navy',
        code: law.code || 'ARTICLE',
        title: law.title || 'Enacted Provision',
        category: law.category || 'Original Constitution',
        beforeText: law.previousContent ? String(law.previousContent).slice(0, 180) : 'New constitutional provision introduced via General Assembly.',
        afterText: String(law.content || '').slice(0, 240) + ((law.content || '').length > 240 ? '...' : ''),
        clausesAffected: law.majorityType || 'Parliamentary Majority'
    }));

    const allEvents = [...enactedEntries, ...seed];

    return `
        <div class="a4-paper-card sc-sub-masthead" style="border-top:4px solid #059669;">
            <div class="sc-sub-head-row">
                <div class="shb-icon" style="background:#ECFDF5; color:#059669;"><span class="material-symbols-outlined">history_edu</span></div>
                <div>
                    <span class="a4-badge badge-allow">CHAMBER 05 • OFFICIAL INSCRIPTION ARCHIVE</span>
                    <h1 class="sc-sub-title">Chronicle of the Constitution</h1>
                    <p class="sc-hub-sub">Permanent chronological inscription of every founding article, amendment, before-and-after state, clause addition, and structural milestone.</p>
                </div>
            </div>
        </div>

        <div class="sc-chronicle-timeline">
            ${allEvents.map((ev, idx) => `
                <div class="sc-chr-item a4-paper-card" style="animation-delay:${idx * 55}ms;">
                    <div class="chr-dot"></div>
                    <div class="chr-meta-row">
                        <span class="a4-badge ${ev.badgeClass}">${escHtml(ev.type)}</span>
                        <span class="chr-code">${escHtml(ev.code)}</span>
                        <span class="chr-cat">${escHtml(ev.category)}</span>
                        <span class="chr-date"><span class="material-symbols-outlined">calendar_today</span> ${escHtml(ev.date)}</span>
                    </div>
                    <h3 class="chr-title">${escHtml(ev.title)}</h3>
                    <div class="chr-diff-grid">
                        <div class="chr-diff-box diff-before">
                            <span class="diff-lbl">BEFORE / PRIOR STATE</span>
                            <p>${escHtml(ev.beforeText)}</p>
                        </div>
                        <div class="chr-diff-box diff-after">
                            <span class="diff-lbl">AFTER / INSCRIBED PROVISION</span>
                            <p>${escHtml(ev.afterText)}</p>
                        </div>
                    </div>
                    <div class="chr-foot">Scope &amp; Authority: <strong>${escHtml(ev.clausesAffected)}</strong></div>
                </div>
            `).join('')}
        </div>
    `;
}

/* ==========================================================================
   9. SUPREME COURT VERDICT AS CONSTITUTIONAL LAW
   ========================================================================== */
function renderSCVerdictsChamberHtml() {
    const bills = portalDB.parliamentBills || [];
    const scOrders = bills.filter(b => b.judiciaryVerdict || (b.timeline || []).some(t => t.chamber === 'JUD'));

    return `
        <div class="a4-paper-card sc-sub-masthead" style="border-top:4px solid #4338CA;">
            <div class="sc-sub-head-row" style="justify-content:space-between; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:12px;">
                    <div class="shb-icon" style="background:#EEF2FF; color:#4338CA;"><span class="material-symbols-outlined">account_balance</span></div>
                    <div>
                        <span class="a4-badge badge-navy">CHAMBER 06 • JUDICIAL PRECEDENT AS SUPREME LAW</span>
                        <h1 class="sc-sub-title">Supreme Court Verdict as Constitutional Law</h1>
                        <p class="sc-hub-sub">Constitutional benchmark register for 17-Judge Bench rulings designated with the binding authority of Constitutional Law.</p>
                    </div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" onclick="switchSovereignOffice('Judiciary')">
                    <span class="material-symbols-outlined">gavel</span> Open Supreme Court Bench
                </button>
            </div>

            <div class="a4-def-box" style="margin-top:12px; margin-bottom:0;">
                <div class="a4-def-label"><span class="material-symbols-outlined">gavel</span> JUDICIAL LAW-MAKING BENCHMARK</div>
                <p>When the Sovereign Supreme Court renders a constitutional verdict on a case, dispute, or statutory challenge, the Bench itself determines whether that verdict carries the force of binding <strong>Constitutional Law</strong>. Every designated verdict is automatically inscribed here alongside Parliament's enacted articles.</p>
            </div>
        </div>

        ${scOrders.length === 0 ? `
            <div class="a4-paper-card text-center" style="padding:36px 24px;">
                <img src="assets/state-emblem-india.svg" alt="Official Emblem" style="width:44px; height:44px; opacity:0.85; margin-bottom:10px;">
                <h3 style="color:var(--navy);">Supreme Court Constitutional Law Register Initialized</h3>
                <p class="muted-sub" style="max-width:560px; margin:6px auto 14px auto;">No Supreme Court verdicts have yet been elevated to Constitutional Law. Whenever the Supreme Court Bench issues a binding constitutional order or precedent, it will appear here in full A4 Gazette format.</p>
                <button type="button" class="btn btn-primary btn-sm" onclick="switchSovereignOffice('Judiciary')">Go to Supreme Court Chamber</button>
            </div>
        ` : `
            <div class="sc-statutory-grid">
                ${scOrders.map(b => `
                    <div class="a4-paper-card sc-statute-card" style="border-top:3px solid #4338CA;">
                        <div class="sat-top">
                            <span class="a4-badge badge-navy">${escHtml(b.code || 'SC VERDICT')}</span>
                            <span class="a4-badge badge-gold">${escHtml(b.stage || 'JUDICIAL ORDER')}</span>
                        </div>
                        <h3 style="color:var(--navy); margin:6px 0;">${escHtml(b.title)}</h3>
                        <p>${escHtml(b.judiciaryVerdict || 'Reviewed by the 17-Judge Supreme Court Bench.')}</p>
                        <div style="margin-top:10px;">
                            <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${escHtml(b.id)}')">Open Judicial A4 Dossier</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `}
    `;
}

/* ==========================================================================
   10. MISCELLANEOUS PROVISIONS CHAMBER
   ========================================================================== */
function renderMiscChamberHtml() {
    const items = (typeof MISCELLANEOUS_PROVISIONS_DATA !== 'undefined') ? MISCELLANEOUS_PROVISIONS_DATA : [];
    return `
        <div class="a4-paper-card sc-sub-masthead" style="border-top:4px solid #475569;">
            <div class="sc-sub-head-row">
                <div class="shb-icon" style="background:#F1F5F9; color:#334155;"><span class="material-symbols-outlined">auto_awesome_mosaic</span></div>
                <div>
                    <span class="a4-badge badge-navy">CHAMBER 07 • RESIDUAL &amp; SPECIAL PROVISIONS</span>
                    <h1 class="sc-sub-title">Miscellaneous Provisions</h1>
                    <p class="sc-hub-sub">Houses residual clauses, special schedules, interpretation rules, and provisions outside primary chambers—expandable with custom sub-categories.</p>
                </div>
            </div>
        </div>

        <div class="sc-statutory-grid">
            ${items.map(it => `
                <div class="a4-paper-card sc-statute-card">
                    <div class="sat-top">
                        <span class="a4-badge badge-gold">${escHtml(it.tag)}</span>
                    </div>
                    <div class="ssc-head">
                        <span class="material-symbols-outlined ssc-ico">${it.icon}</span>
                        <h3>${escHtml(it.title)}</h3>
                    </div>
                    <p>${escHtml(it.body)}</p>
                </div>
            `).join('')}
        </div>
    `;
}

/* ==========================================================================
   MAIN PAINT & MOUNT ENTRYPOINT
   ========================================================================== */
function paintConstitutionPortal() {
    const mount = document.getElementById('const-portal-mount');
    if (!mount) return;

    const hubBackBtn = document.getElementById('const-hub-back-btn');
    if (hubBackBtn) {
        hubBackBtn.style.display = (activeConstSection === 'hub') ? 'none' : 'inline-flex';
    }

    // Pending Parliamentary Transfers Banner
    const transferringBills = (portalDB.parliamentBills || []).filter(
        b => b.stage === 'CONST_TRANSFER_32M' || b.stage === 'CONST_ENACTED_24H_WAIT'
    );
    const transMount = document.getElementById('const-transferring-mount');
    if (transMount) {
        transMount.innerHTML = transferringBills.length === 0 ? '' : `
            <div class="surface-card" style="margin-bottom:14px; border-left:4px solid var(--gold-bright);">
                <div class="field-label" style="color:var(--gold);">Pending Constitutional Transfer &amp; 24-Hour Enforcement</div>
                ${transferringBills.map(tb => `
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:8px 0; border-top:1px solid var(--border-light);">
                        <div>
                            <div style="font-size:0.72rem; font-weight:800; color:var(--gold);">${tb.stage === 'CONST_TRANSFER_32M' ? '32-Minute Transfer to Constitution Active' : 'Enacted • 24-Hour Enforcement Countdown'}</div>
                            <div style="font-weight:800; color:var(--navy);">${escHtml(tb.code)} — ${escHtml(tb.title)}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span data-bill-countdown="${tb.id}" class="mono-pill pill-gold" style="font-size:0.84rem; padding:5px 11px;">00m : 00s</span>
                            ${isStrictDisciplineModeActive() ? '' : `<button type="button" class="btn btn-gold btn-sm" onclick="fastForwardBillStageTimer('${tb.id}')">Complete Now</button>`}
                            <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${tb.id}')">A4 Dossier</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    if (activeConstSection === 'hub') {
        mount.innerHTML = renderConstitutionHubHtml();
    } else if (activeConstSection === 'supreme_menu') {
        mount.innerHTML = renderSupremeConstitutionMenuHtml();
    } else if (activeConstSection === 'complete') {
        mount.innerHTML = renderCompleteConstitutionHtml();
    } else if (activeConstSection === 'categorized') {
        mount.innerHTML = renderCategorizedConstitutionHtml();
        const searchEl = document.getElementById('sc-cat-search-input');
        if (searchEl) {
            searchEl.oninput = (e) => {
                activeConstSearch = e.target.value;
                paintConstitutionPortal();
                const refocused = document.getElementById('sc-cat-search-input');
                if (refocused) {
                    refocused.focus();
                    refocused.setSelectionRange(refocused.value.length, refocused.value.length);
                }
            };
        }
    } else if (activeConstSection === 'core') {
        mount.innerHTML = renderCoreConstitutionHtml();
    } else if (activeConstSection === 'limitations') {
        mount.innerHTML = renderLimitationsChamberHtml();
    } else if (activeConstSection === 'rules_laws') {
        mount.innerHTML = renderRulesLawsChamberHtml();
    } else if (activeConstSection === 'chronicle') {
        mount.innerHTML = renderChronicleChamberHtml();
    } else if (activeConstSection === 'sc_verdicts') {
        mount.innerHTML = renderSCVerdictsChamberHtml();
    } else if (activeConstSection === 'misc') {
        mount.innerHTML = renderMiscChamberHtml();
    } else {
        activeConstSection = 'hub';
        mount.innerHTML = renderConstitutionHubHtml();
    }

    if (typeof updateLiveChamberCountdownDOM === 'function') {
        updateLiveChamberCountdownDOM();
    }
}

async function renderConstitutionView(container) {
    await mountViewTemplate(container, 'constitution.html');
    const switcherMount = document.getElementById('const-office-switcher-mount');
    if (switcherMount) switcherMount.innerHTML = buildOfficeNavigationHeader('Constitution');
    activeConstSection = 'hub';
    activeConstSelectedArticleId = null;
    paintConstitutionPortal();
}
