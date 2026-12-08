/* ==========================================================================
   js/governance/constitution-view.js — 2-Column Supreme Constitution Chancery
   ========================================================================== */

async function renderConstitutionView(container) {
    await mountViewTemplate(container, 'constitution.html');

    const switcherMount = document.getElementById('const-office-switcher-mount');
    if (switcherMount) switcherMount.innerHTML = buildOfficeNavigationHeader('Constitution');

    const allRecords = portalDB.laws || [];
    const totalLawsEl = document.getElementById('const-total-laws-count');
    const totalBillsEl = document.getElementById('const-total-bills-count');
    if (totalLawsEl) totalLawsEl.textContent = allRecords.length;
    if (totalBillsEl) totalBillsEl.textContent = (portalDB.parliamentBills || []).length;

    const categories = [
        { id: 'ALL',                                 label: 'All Enacted Articles' },
        { id: 'New Constitutional Article',          label: 'Supreme Articles' },
        { id: 'Sub-Clause Addition',                 label: 'Sub-Clauses' },
        { id: 'Sovereign Rule / Mandate',            label: 'Sovereign Rules' },
        { id: 'Official Guidance / Directive',       label: 'Official Guidance' },
        { id: 'Constitutional Schedule / Penal Code', label: 'Schedules & Penal Codes' },
        { id: 'Constitutional Amendment',            label: 'Amendments' }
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

        // Sidebar Category List
        const catMount = document.getElementById('const-category-list');
        if (catMount) {
            catMount.innerHTML = categories.map(cat => {
                const count = cat.id === 'ALL'
                    ? allRecords.length
                    : allRecords.filter(r => (r.category || 'New Constitutional Article') === cat.id).length;
                return `
                    <button type="button" class="cat-nav-row ${activeConstitutionCategoryFilter === cat.id ? 'active' : ''}"
                        onclick="selectConstitutionCategory('${cat.id}')">
                        <span>${escHtml(cat.label)}</span>
                        <span class="mono-pill">${count}</span>
                    </button>
                `;
            }).join('');
        }

        // Sidebar Table of Contents
        const tocMount = document.getElementById('const-toc-list');
        if (tocMount) {
            tocMount.innerHTML = filtered.length === 0
                ? `<div style="font-size:0.75rem; color:var(--text-muted);">No matching articles.</div>`
                : filtered.map(rec => `
                    <div class="toc-link-item" onclick="document.getElementById('charter-card-${rec.id}')?.scrollIntoView({behavior:'smooth'})">
                        <div style="font-family:var(--font-mono); font-size:0.66rem; color:var(--gold); font-weight:700;">${escHtml(rec.code)}</div>
                        <div>${escHtml(rec.title)}</div>
                    </div>
                `).join('');
        }

        // Pending Transfers Banner
        const transferringBills = (portalDB.parliamentBills || []).filter(
            b => b.stage === 'CONST_TRANSFER_32M' || b.stage === 'CONST_ENACTED_24H_WAIT'
        );
        const transMount = document.getElementById('const-transferring-mount');
        if (transMount) {
            transMount.innerHTML = transferringBills.length === 0 ? '' : `
                <div class="surface-card" style="margin-bottom:16px; border-color:var(--gold-border); background:var(--gold-soft);">
                    <div class="field-label" style="color:var(--gold);">Pending Constitutional Transfer &amp; 24-Hour Enforcement</div>
                    ${transferringBills.map(tb => `
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:8px 0; border-top:1px solid var(--gold-border);">
                            <div>
                                <div style="font-size:0.72rem; font-weight:800; color:var(--gold);">${tb.stage === 'CONST_TRANSFER_32M' ? '32-Minute Transfer to Constitution Active' : 'Enacted • 24-Hour Enforcement Countdown'}</div>
                                <div style="font-weight:800; color:var(--navy);">${escHtml(tb.code)} — ${escHtml(tb.title)}</div>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span data-bill-countdown="${tb.id}" class="mono-pill pill-gold" style="font-size:0.85rem; padding:5px 11px;">00m : 00s</span>
                                <button type="button" class="btn btn-gold btn-sm" onclick="fastForwardBillStageTimer('${tb.id}')">Complete Now</button>
                                <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${tb.id}')">A4 Dossier</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // Main Parchment Reader Cards
        const readerMount = document.getElementById('const-articles-mount');
        if (readerMount) {
            if (filtered.length === 0) {
                readerMount.innerHTML = `
                    <div class="surface-card text-center" style="padding:42px 20px;">
                        <span class="material-symbols-outlined" style="font-size:40px; color:var(--gold);">menu_book</span>
                        <h3 style="margin-top:8px; color:var(--navy);">No Constitutional Articles Match This Filter</h3>
                        <p class="muted-sub" style="margin:6px 0 14px 0;">Adjust the category filter or introduce a new draft bill in the General Assembly.</p>
                        <button type="button" class="btn btn-gold" onclick="openNewDraftModal()">+ Introduce New Bill in General Assembly</button>
                    </div>
                `;
            } else {
                const nowMs = Date.now();
                readerMount.innerHTML = filtered.map(rec => {
                    const isEnforced = !rec.enforcedAt || nowMs >= rec.enforcedAt;
                    const badgeTxt = isEnforced ? 'ENACTED & ENFORCED' : '24H ENFORCEMENT PENDING';
                    return `
                        <article class="charter-parchment-card" id="charter-card-${rec.id}">
                            <div class="charter-top-meta">
                                <div>
                                    <span class="mono-pill pill-gold">${escHtml(rec.category || 'Constitutional Article')}</span>
                                    <span class="mono-pill" style="margin-left:5px;">${escHtml(rec.code)}</span>
                                </div>
                                <span class="mono-pill" style="background:var(--emerald-soft); color:var(--emerald); border-color:var(--emerald-border);">${badgeTxt}</span>
                            </div>

                            <h2 class="charter-heading">${escHtml(rec.title)}</h2>
                            <div class="charter-body-text">${escHtml(rec.content)}</div>

                            <div class="charter-footer-seal no-print">
                                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                    ${rec.billId ? `<button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${rec.billId}')"><span class="material-symbols-outlined">history_edu</span> A4 Bill Dossier</button>` : ''}
                                    <button type="button" class="btn btn-gold btn-sm" onclick="openNewDraftModal('${rec.id}')"><span class="material-symbols-outlined">edit_document</span> Propose Amendment</button>
                                    <button type="button" class="btn btn-outline btn-sm" onclick="triggerHDPrint()"><span class="material-symbols-outlined">print</span> Print</button>
                                </div>
                                <div style="display:flex; align-items:center; gap:8px;">
                                    <img src="assets/state-emblem-india.svg" alt="Seal" style="width:28px; height:28px; object-fit:contain;">
                                    <div style="text-align:right;">
                                        <div style="font-family:var(--font-editorial); font-style:italic; font-weight:700; font-size:0.86rem; color:var(--navy);">Sovereign Chancery Seal</div>
                                        <div style="font-family:var(--font-mono); font-size:0.63rem; color:var(--text-muted);">Enacted: ${escHtml(rec.date)}</div>
                                    </div>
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
}

function selectConstitutionCategory(catId) {
    activeConstitutionCategoryFilter = catId;
    renderConstitutionView(document.getElementById('main-content'));
}
