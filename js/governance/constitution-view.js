/* ==========================================================================
   js/governance/constitution-view.js — A4 Official Gazette Supreme Constitution
   ========================================================================== */

function formatConstitutionalClausesHtml(rawText) {
    const lines = String(rawText || '').split('\n');
    return lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed) return `<div style="height:8px;"></div>`;
        if (/^CLAUSE\s+\d+/i.test(trimmed) || /^SECTION\s+\d+/i.test(trimmed) || /^PART\s+[IVX0-9]+/i.test(trimmed)) {
            return `<div class="a4-clause-heading">${escHtml(trimmed)}</div>`;
        }
        if (/^\([a-z0-9]+\)/i.test(trimmed) || /^\d+\./.test(trimmed)) {
            return `<div class="a4-subclause-row">${escHtml(trimmed)}</div>`;
        }
        return `<p class="a4-clause-para">${escHtml(trimmed)}</p>`;
    }).join('');
}

function copyConstitutionalArticleText(lawId) {
    const law = (portalDB.laws || []).find(l => l.id === lawId);
    if (!law) return;
    const txt = `${law.code} — ${law.title}\nStatus: ${law.status}\n\n${law.content}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('Constitutional Article Copied ✓'));
    } else {
        showToast('Clipboard copy unavailable.');
    }
}

let constitutionFilterOpen = false;

function toggleConstitutionFilterDrawer(forceState) {
    constitutionFilterOpen = (typeof forceState === 'boolean') ? forceState : !constitutionFilterOpen;
    const body = document.getElementById('const-filter-body');
    const chev = document.getElementById('const-filter-chevron');
    const btn = document.getElementById('const-filter-toggle-btn');
    if (body) body.classList.toggle('open', constitutionFilterOpen);
    if (chev) chev.classList.toggle('rotated', constitutionFilterOpen);
    if (btn) btn.setAttribute('aria-expanded', String(constitutionFilterOpen));
}

async function renderConstitutionView(container) {
    await mountViewTemplate(container, 'constitution.html');

    const switcherMount = document.getElementById('const-office-switcher-mount');
    if (switcherMount) switcherMount.innerHTML = buildOfficeNavigationHeader('Constitution');

    const allRecords = portalDB.laws || [];

    const categories = [
        { id: 'ALL',                                  label: 'All Enacted Articles' },
        { id: 'New Constitutional Article',           label: 'Supreme Articles' },
        { id: 'Sub-Clause Addition',                  label: 'Sub-Clauses' },
        { id: 'Sovereign Rule / Mandate',             label: 'Sovereign Rules' },
        { id: 'Official Guidance / Directive',        label: 'Official Directives' },
        { id: 'Constitutional Schedule / Penal Code', label: 'Schedules & Standards' },
        { id: 'Constitutional Amendment',             label: 'Amendments' }
    ];

    const paintFilteredConstitution = () => {
        const q = constitutionSearchQuery.trim().toLowerCase();
        const filtered = allRecords.filter(rec => {
            const matchCat = (activeConstitutionCategoryFilter === 'ALL')
                || (rec.category === activeConstitutionCategoryFilter)
                || (!rec.category && activeConstitutionCategoryFilter === 'New Constitutional Article');
            const matchSearch = !q
                || (rec.title && rec.title.toLowerCase().includes(q))
                || (rec.code && rec.code.toLowerCase().includes(q))
                || (rec.content && rec.content.toLowerCase().includes(q));
            return matchCat && matchSearch;
        });

        const activeCatObj = categories.find(c => c.id === activeConstitutionCategoryFilter) || categories[0];
        const pillEl = document.getElementById('const-active-filter-pill');
        if (pillEl) pillEl.textContent = `${activeCatObj.label} (${filtered.length})`;

        const catMount = document.getElementById('const-category-list');
        if (catMount) {
            catMount.innerHTML = categories.map(cat => {
                const count = cat.id === 'ALL'
                    ? allRecords.length
                    : allRecords.filter(r => (r.category || 'New Constitutional Article') === cat.id).length;
                return `
                    <button type="button" class="const-cat-chip ${activeConstitutionCategoryFilter === cat.id ? 'active' : ''}"
                        onclick="selectConstitutionCategory('${cat.id}')">
                        <span>${escHtml(cat.label)}</span>
                        <span class="cc-cnt">${count}</span>
                    </button>
                `;
            }).join('');
        }

        const tocMount = document.getElementById('const-toc-list');
        if (tocMount) {
            tocMount.innerHTML = filtered.length === 0
                ? `<div style="font-size:0.74rem; color:var(--text-muted);">No matching articles.</div>`
                : filtered.map((rec, idx) => `
                    <div class="toc-link-item toc-compact-item" onclick="toggleConstitutionFilterDrawer(false); document.getElementById('charter-card-${rec.id}')?.scrollIntoView({behavior:'smooth'})">
                        <span class="toc-sheet-tag">SHEET ${String(idx + 1).padStart(2, '0')} • ${escHtml(rec.code)}</span>
                        <span class="toc-title-txt">${escHtml(rec.title)}</span>
                    </div>
                `).join('');
        }

        const transferringBills = (portalDB.parliamentBills || []).filter(
            b => b.stage === 'CONST_TRANSFER_32M' || b.stage === 'CONST_ENACTED_24H_WAIT'
        );
        const transMount = document.getElementById('const-transferring-mount');
        if (transMount) {
            transMount.innerHTML = transferringBills.length === 0 ? '' : `
                <div class="surface-card" style="margin-bottom:16px; border-left:4px solid var(--gold-bright);">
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

        // Render Genuine A4 Constitutional Gazette Paper Sheets
        const readerMount = document.getElementById('const-articles-mount');
        if (readerMount) {
            if (filtered.length === 0) {
                readerMount.innerHTML = `
                    <div class="surface-card text-center" style="padding:42px 20px;">
                        <span class="material-symbols-outlined" style="font-size:40px; color:var(--navy);">menu_book</span>
                        <h3 style="margin-top:8px; color:var(--navy);">No Constitutional Articles Match This Filter</h3>
                        <p class="muted-sub" style="margin:6px 0 14px 0;">Adjust the filter or introduce a new legislative bill in the General Assembly.</p>
                        <button type="button" class="btn btn-primary" onclick="openNewDraftModal()">+ Introduce New Bill in General Assembly</button>
                    </div>
                `;
            } else {
                const nowMs = Date.now();
                readerMount.innerHTML = filtered.map((rec, idx) => {
                    const isEnforced = !rec.enforcedAt || nowMs >= rec.enforcedAt;
                    const badgeTxt = isEnforced ? 'SUPREME LAW • ENACTED & ENFORCED' : 'ENACTED • 24H ENFORCEMENT ACTIVE';
                    return `
                        <article class="constitution-a4-sheet" id="charter-card-${rec.id}">
                            <div class="a4-gazette-header">
                                <img src="assets/state-emblem-india.svg" alt="State Emblem of India" class="a4-gazette-emblem">
                                <div class="a4-gazette-eyebrow">THE SOVEREIGN UNIVERSAL CONSTITUTION • OFFICIAL GAZETTE RECORD</div>
                                <div class="a4-gazette-meta-strip">
                                    <span>GAZETTE SHEET ${String(idx + 1).padStart(2, '0')}</span>
                                    <span>•</span>
                                    <span>${escHtml(rec.code)}</span>
                                    <span>•</span>
                                    <span>${escHtml(rec.category || 'Constitutional Article')}</span>
                                </div>
                                <h2 class="a4-gazette-title">${escHtml(rec.title)}</h2>
                                <span class="mono-pill ${isEnforced ? 'pill-emerald' : 'pill-gold'}">${badgeTxt}</span>
                            </div>

                            <div class="a4-gazette-body">
                                ${formatConstitutionalClausesHtml(rec.content)}
                            </div>

                            <div class="a4-gazette-footer">
                                <div class="a4-seal-left">
                                    <img src="assets/state-emblem-india.svg" alt="Seal" style="width:28px; height:28px; object-fit:contain;">
                                    <div>
                                        <div style="font-size:0.78rem; font-weight:800; color:var(--navy);">Authenticated Constitutional Seal</div>
                                        <div style="font-size:0.68rem; color:var(--text-muted);">Enacted Date: ${escHtml(rec.date || TODAY_STR)} • Majority: ${escHtml(rec.majorityType || 'Supreme Charter')}</div>
                                    </div>
                                </div>
                                <div class="a4-actions-right no-print">
                                    <button type="button" class="btn btn-outline btn-sm" onclick="copyConstitutionalArticleText('${rec.id}')">
                                        <span class="material-symbols-outlined">content_copy</span> Copy Text
                                    </button>
                                    ${rec.billId ? `<button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${rec.billId}')"><span class="material-symbols-outlined">history_edu</span> Dossier</button>` : ''}
                                    <button type="button" class="btn btn-outline btn-sm" onclick="openNewDraftModal('${rec.id}')">
                                        <span class="material-symbols-outlined">edit_document</span> Amend
                                    </button>
                                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                                        <span class="material-symbols-outlined">print</span> Print A4
                                    </button>
                                </div>
                            </div>
                        </article>
                    `;
                }).join('');
            }
        }
        updateLiveChamberCountdownDOM();
    };

    const searchEl = document.getElementById('const-search-input');
    if (searchEl) {
        searchEl.value = constitutionSearchQuery;
        searchEl.oninput = (e) => {
            constitutionSearchQuery = e.target.value;
            paintFilteredConstitution();
        };
    }

    paintFilteredConstitution();
    toggleConstitutionFilterDrawer(constitutionFilterOpen);
}

function selectConstitutionCategory(catId) {
    activeConstitutionCategoryFilter = catId;
    constitutionFilterOpen = false;
    renderConstitutionView(document.getElementById('main-content'));
}
