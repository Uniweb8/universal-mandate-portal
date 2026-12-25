/* ==========================================================================
   js/views/goals-revision.js — Topics, Short-Term & Long-Term Goals
   Synchronized with Daily Report + Daily, Weekly & Monthly Revision Modules
   ========================================================================== */

let grActiveTab = 'goals'; // 'goals' | 'daily_rev' | 'weekly_rev' | 'monthly_rev'

const DAILY_REVISION_SLOTS = [
    { id: 'dr_eng_notes',  module: '01. English & Editorial Analysis', task: 'Revision of Printed Notes (Pre-Lecture Recall)' },
    { id: 'dr_cse_recall', module: '02. CSE Foundation Class',         task: 'Pre-Class 5m Recall + Immediate Post-Class Revision & Previous CAP' },
    { id: 'dr_deep_pages', module: '03. Deep Self-Study',              task: 'Revise Yesterday\'s Highlighted NCERT / Standard Book Pages' },
    { id: 'dr_aw_diary',   module: '04. Answer Writing + Interview',   task: 'Quick Recall of Previous Day Keywords, Diagrams & Personality Notes' },
    { id: 'dr_sci_notes',  module: '05. Science (Daily)',              task: 'Revision of Science Class Notes before New Lecture' },
    { id: 'dr_mr_notes',   module: '05. Mathematics & Reasoning',      task: 'Revision of Class Notes + Fair Notes (Day-1 & Day-2 Track)' }
];

function ensureGoalsSyncDB() {
    if (!portalDB.goalsSync || typeof portalDB.goalsSync !== 'object') {
        portalDB.goalsSync = {
            shortTerm: [],
            longTerm: [],
            dailyRevisionChecks: {},
            weeklyRevisionChecks: {},
            monthlyRevisionChecks: {}
        };
    }
    if (!Array.isArray(portalDB.goalsSync.shortTerm)) portalDB.goalsSync.shortTerm = [];
    if (!Array.isArray(portalDB.goalsSync.longTerm)) portalDB.goalsSync.longTerm = [];
    if (!portalDB.goalsSync.dailyRevisionChecks || typeof portalDB.goalsSync.dailyRevisionChecks !== 'object') {
        portalDB.goalsSync.dailyRevisionChecks = {};
    }
    if (!portalDB.goalsSync.weeklyRevisionChecks || typeof portalDB.goalsSync.weeklyRevisionChecks !== 'object') {
        portalDB.goalsSync.weeklyRevisionChecks = {};
    }
    if (!portalDB.goalsSync.monthlyRevisionChecks || typeof portalDB.goalsSync.monthlyRevisionChecks !== 'object') {
        portalDB.goalsSync.monthlyRevisionChecks = {};
    }
    return portalDB.goalsSync;
}

async function renderGoalsRevisionView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'goals-revision.html');
    renderGoalsRevisionContent();
}

function setGoalsRevisionTab(tab) {
    grActiveTab = tab;
    renderGoalsRevisionContent();
}

function collectDailyTopicsInRange(daysBack) {
    const items = [];
    const schema = getActiveMandateSchema();
    for (let i = 0; i < daysBack; i++) {
        const ds = getDateOffsetStr(TODAY_STR, -i);
        const rep = portalDB.reports && portalDB.reports[ds];
        if (!rep) continue;
        schema.forEach(u => {
            if (u.group !== 'study') return;
            const note = (rep.unitNotes && rep.unitNotes[u.id] || '').trim()
                || (u.id === 'unit_11_answer' && rep.answerWriting ? (rep.answerWriting.topic || '').trim() : '');
            if (note) {
                items.push({
                    key: `${ds}_${u.id}`,
                    dateStr: ds,
                    unitId: u.id,
                    unitLabel: `${u.codeLabel}. ${u.title}`,
                    topic: note
                });
            }
        });
    }
    return items;
}

function renderGoalsRevisionContent() {
    const mount = document.getElementById('goals-revision-mount');
    if (!mount) return;
    const db = ensureGoalsSyncDB();
    const studyModules = getActiveMandateSchema().filter(u => u.group === 'study');
    const weeklyTopics = collectDailyTopicsInRange(7);
    const monthlyTopics = collectDailyTopicsInRange(30);

    const dDoneCount = DAILY_REVISION_SLOTS.filter(s => db.dailyRevisionChecks[`${TODAY_STR}_${s.id}`]).length;
    const wDoneCount = weeklyTopics.filter(t => db.weeklyRevisionChecks[t.key]).length;
    const mDoneCount = monthlyTopics.filter(t => db.monthlyRevisionChecks[t.key]).length;

    mount.innerHTML = `
        <div class="sp-shell">
            <div class="view-toolbar no-print">
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                        <span class="material-symbols-outlined">arrow_back</span> Home
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openTodayDailyReport()">
                        <span class="material-symbols-outlined">fact_check</span> Daily Report
                    </button>
                </div>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('subject_code')">
                        <span class="material-symbols-outlined">menu_book</span> Subject Code
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Print PDF
                    </button>
                </div>
            </div>

            <div class="sp-hero" style="border-top-color:#059669;">
                <div class="sp-hero-top">
                    <div>
                        <span class="mono-pill pill-emerald">SYNCHRONIZED WITH DAILY REPORT &amp; SUBJECT CODE</span>
                        <h1 class="sp-hero-title">Goals Synchronization &amp; Revision Modules</h1>
                        <p class="sp-hero-sub">
                            Map Short-Term &amp; Long-Term syllabus goals directly to Study Modules 01–05, and automatically consolidate Daily Report topics into structured Weekly &amp; Monthly Revision Checklists.
                        </p>
                    </div>
                </div>
                <div class="chip-row no-print" style="margin-top:14px;">
                    <button type="button" class="select-chip ${grActiveTab === 'goals' ? 'active' : ''}" onclick="setGoalsRevisionTab('goals')">
                        🎯 Short &amp; Long-Term Goals (${db.shortTerm.length + db.longTerm.length})
                    </button>
                    <button type="button" class="select-chip ${grActiveTab === 'daily_rev' ? 'active' : ''}" onclick="setGoalsRevisionTab('daily_rev')">
                        ⚡ Daily Revision Module (${dDoneCount}/${DAILY_REVISION_SLOTS.length})
                    </button>
                    <button type="button" class="select-chip ${grActiveTab === 'weekly_rev' ? 'active' : ''}" onclick="setGoalsRevisionTab('weekly_rev')">
                        📅 Weekly Revision (${wDoneCount}/${weeklyTopics.length})
                    </button>
                    <button type="button" class="select-chip ${grActiveTab === 'monthly_rev' ? 'active' : ''}" onclick="setGoalsRevisionTab('monthly_rev')">
                        🗓️ Monthly Revision (${mDoneCount}/${monthlyTopics.length})
                    </button>
                </div>
            </div>

            ${grActiveTab === 'goals' ? buildGoalsSyncTabHtml(db, studyModules) : ''}
            ${grActiveTab === 'daily_rev' ? buildDailyRevisionTabHtml(db) : ''}
            ${grActiveTab === 'weekly_rev' ? buildRevisionModuleTabHtml('weekly', weeklyTopics, db.weeklyRevisionChecks) : ''}
            ${grActiveTab === 'monthly_rev' ? buildRevisionModuleTabHtml('monthly', monthlyTopics, db.monthlyRevisionChecks) : ''}
        </div>
    `;
}

function buildGoalsSyncTabHtml(db, studyModules) {
    const recentTopics = collectDailyTopicsInRange(30);
    return `
        <div class="surface-card no-print" style="margin-bottom:16px;">
            <h3 style="margin:0 0 10px 0; font-size:0.94rem; color:var(--navy);">+ Add Synchronized Goal (Linked to Daily Report Module)</h3>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px;">
                <div>
                    <label class="field-label" for="gr-type">Goal Horizon *</label>
                    <select id="gr-type" class="form-select">
                        <option value="shortTerm">Short-Term Goal (Weekly / Monthly)</option>
                        <option value="longTerm">Long-Term Goal (3–12 Months)</option>
                    </select>
                </div>
                <div>
                    <label class="field-label" for="gr-module">Tagged Study Module *</label>
                    <select id="gr-module" class="form-select">
                        ${studyModules.map(m => `<option value="${m.id}">${m.codeLabel}. ${escHtml(m.title)}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label class="field-label" for="gr-title">Goal / Syllabus Target *</label>
                    <input type="text" id="gr-title" class="form-input" placeholder="e.g., Complete Laxmikanth Polity Ch. 1–25">
                </div>
                <div>
                    <label class="field-label" for="gr-deadline">Target Date *</label>
                    <input type="date" id="gr-deadline" class="form-input" value="${getDateOffsetStr(TODAY_STR, 14)}">
                </div>
            </div>
            <div style="margin-top:10px; display:flex; justify-content:flex-end;">
                <button type="button" class="btn btn-primary btn-sm" onclick="addSynchronizedGoal()">
                    <span class="material-symbols-outlined">add_task</span> Save Goal &amp; Sync
                </button>
            </div>
        </div>

        <div class="gr-grid-2">
            <div class="surface-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="margin:0; font-size:0.95rem; color:var(--navy);">⚡ Short-Term Goals (${db.shortTerm.length})</h3>
                    <span class="mono-pill">Weekly / Monthly Sprint</span>
                </div>
                ${db.shortTerm.length === 0
                    ? `<p class="muted-sub">No short-term goals set yet. Add targets above or ask Antigravity to populate your weekly/monthly roadmap.</p>`
                    : db.shortTerm.map(g => buildGoalCardHtml(g, 'shortTerm', recentTopics)).join('')}
            </div>

            <div class="surface-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="margin:0; font-size:0.95rem; color:var(--navy);">🏔️ Long-Term Goals (${db.longTerm.length})</h3>
                    <span class="mono-pill pill-gold">3–12 Month Milestones</span>
                </div>
                ${db.longTerm.length === 0
                    ? `<p class="muted-sub">No long-term goals set yet. Define your major UPSC / Subject completion milestones here.</p>`
                    : db.longTerm.map(g => buildGoalCardHtml(g, 'longTerm', recentTopics)).join('')}
            </div>
        </div>
    `;
}

function buildGoalCardHtml(g, bucket, recentTopics) {
    const mod = getActiveMandateSchema().find(u => u.id === g.unitId);
    const syncedCount = recentTopics.filter(t => t.unitId === g.unitId).length;
    const pct = Math.max(0, Math.min(100, Number(g.progressPct) || 0));
    return `
        <div class="gr-goal-card ${bucket === 'longTerm' ? 'long-term' : ''} ${pct >= 100 ? 'goal-done' : ''}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <div>
                    <span class="mono-pill" style="font-size:0.63rem;">${mod ? `${mod.codeLabel}. ${escHtml(mod.title)}` : 'General'}</span>
                    <div style="font-size:0.9rem; font-weight:800; color:var(--navy); margin-top:4px;">${escHtml(g.title)}</div>
                </div>
                <span class="mono-pill ${pct >= 100 ? 'pill-emerald' : 'pill-gold'}" style="font-size:0.68rem;">${pct}%</span>
            </div>
            <div class="gr-progress-track"><div class="gr-progress-fill" style="width:${pct}%;"></div></div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.72rem; color:var(--text-secondary);">
                <span>Target: <strong>${g.deadline ? formatDisplayDate(g.deadline) : 'Open'}</strong> • Synced Logs (30d): <strong>${syncedCount}</strong></span>
                <div style="display:flex; gap:5px;" class="no-print">
                    <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.7rem;" onclick="adjustGoalProgress('${bucket}', '${g.id}', 10)">+10%</button>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.7rem;" onclick="adjustGoalProgress('${bucket}', '${g.id}', -10)">-10%</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" style="padding:2px 8px; font-size:0.7rem;" onclick="deleteSynchronizedGoal('${bucket}', '${g.id}')">×</button>
                </div>
            </div>
        </div>
    `;
}

function buildRevisionModuleTabHtml(kind, topics, checksMap) {
    const isWeekly = kind === 'weekly';
    const done = topics.filter(t => checksMap[t.key]).length;
    const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;

    return `
        <div class="surface-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                <div>
                    <h3 style="margin:0; font-size:0.96rem; color:var(--navy);">
                        ${isWeekly ? 'Weekly Revision Module (Last 7 Days Auto-Synced Topics)' : 'Monthly Revision Module (Last 30 Days Auto-Synced Topics)'}
                    </h3>
                    <p class="muted-sub" style="margin:2px 0 0 0;">
                        Automatically compiled from your Daily Report topic notes across Modules 01–05. Tick each topic once revised.
                    </p>
                </div>
                <span class="mono-pill ${pct >= 80 ? 'pill-emerald' : 'pill-gold'}">${done} / ${topics.length} Revised (${pct}%)</span>
            </div>
            <div class="gr-progress-track" style="margin-bottom:14px;"><div class="gr-progress-fill" style="width:${pct}%;"></div></div>

            ${topics.length === 0 ? `
                <div style="padding:22px; text-align:center; color:var(--text-muted); font-size:0.82rem;">
                    No Daily Report topics logged in the last ${isWeekly ? '7' : '30'} days yet. Enter topic notes under Modules 01–05 in Daily Report and they will automatically appear here!
                </div>
            ` : `
                <div style="display:flex; flex-direction:column; gap:8px;">
                    ${topics.map(t => {
                        const checked = !!checksMap[t.key];
                        return `
                            <div class="sub-item-row ${checked ? 'checked-row' : ''}" onclick="toggleGoalRevisionTopic('${kind}', '${escHtml(t.key)}')">
                                <div class="sub-item-name">
                                    <div class="mandate-checkbox ${checked ? 'checked' : ''}"><span class="material-symbols-outlined">check</span></div>
                                    <div>
                                        <div style="font-weight:700;">${escHtml(t.topic)}</div>
                                        <div style="font-size:0.71rem; color:var(--text-muted);">${escHtml(t.unitLabel)} • Logged ${formatDisplayDate(t.dateStr)}</div>
                                    </div>
                                </div>
                                <span class="mono-pill ${checked ? 'pill-emerald' : ''}" style="font-size:0.65rem;">${checked ? 'REVISED ✓' : 'PENDING'}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `}
        </div>
    `;
}

function addSynchronizedGoal() {
    const bucket = (document.getElementById('gr-type') || {}).value || 'shortTerm';
    const unitId = (document.getElementById('gr-module') || {}).value || 'unit_6_english';
    const title = ((document.getElementById('gr-title') || {}).value || '').trim();
    const deadline = (document.getElementById('gr-deadline') || {}).value || '';
    if (!title) { showToast('Please enter a Goal / Syllabus Target.'); return; }
    const db = ensureGoalsSyncDB();
    db[bucket].unshift({
        id: 'goal_' + Date.now(),
        unitId,
        title,
        deadline,
        progressPct: 0,
        createdAt: new Date().toISOString()
    });
    saveDB(false);
    renderGoalsRevisionContent();
    showToast('Goal Saved & Synchronized with Daily Report ✓');
}

function adjustGoalProgress(bucket, goalId, delta) {
    const db = ensureGoalsSyncDB();
    const g = (db[bucket] || []).find(x => x.id === goalId);
    if (!g) return;
    g.progressPct = Math.max(0, Math.min(100, (Number(g.progressPct) || 0) + delta));
    saveDB(false);
    renderGoalsRevisionContent();
}

function deleteSynchronizedGoal(bucket, goalId) {
    const db = ensureGoalsSyncDB();
    db[bucket] = (db[bucket] || []).filter(x => x.id !== goalId);
    saveDB(false);
    renderGoalsRevisionContent();
    showToast('Goal Removed');
}

function buildDailyRevisionTabHtml(db) {
    const done = DAILY_REVISION_SLOTS.filter(s => db.dailyRevisionChecks[`${TODAY_STR}_${s.id}`]).length;
    const pct = Math.round((done / DAILY_REVISION_SLOTS.length) * 100);
    const dueSpaced = (typeof getDueSpacedRevisions === 'function') ? getDueSpacedRevisions().filter(r => !r.done) : [];

    return `
        <div class="surface-card" style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                <div>
                    <h3 style="margin:0; font-size:0.96rem; color:var(--navy);">Daily Subject-Wise Revision Checklist — ${formatDisplayDate(TODAY_STR)}</h3>
                    <p class="muted-sub" style="margin:2px 0 0 0;">Embedded daily revision protocol across every Study Module as mandated in Subject Code Part II &amp; III.</p>
                </div>
                <span class="mono-pill ${pct >= 80 ? 'pill-emerald' : 'pill-gold'}">${done} / ${DAILY_REVISION_SLOTS.length} Completed (${pct}%)</span>
            </div>
            <div class="gr-progress-track" style="margin-bottom:14px;"><div class="gr-progress-fill" style="width:${pct}%;"></div></div>
            <div style="display:flex; flex-direction:column; gap:8px;">
                ${DAILY_REVISION_SLOTS.map(slot => {
                    const k = `${TODAY_STR}_${slot.id}`;
                    const checked = !!db.dailyRevisionChecks[k];
                    return `
                        <div class="sub-item-row ${checked ? 'checked-row' : ''}" onclick="toggleGoalRevisionTopic('daily', '${escHtml(k)}')">
                            <div class="sub-item-name">
                                <div class="mandate-checkbox ${checked ? 'checked' : ''}"><span class="material-symbols-outlined">check</span></div>
                                <div>
                                    <div style="font-weight:700;">${escHtml(slot.task)}</div>
                                    <div style="font-size:0.71rem; color:var(--text-muted);">${escHtml(slot.module)}</div>
                                </div>
                            </div>
                            <span class="mono-pill ${checked ? 'pill-emerald' : ''}" style="font-size:0.65rem;">${checked ? 'DONE ✓' : 'PENDING'}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
        ${dueSpaced.length > 0 ? `
        <div class="surface-card">
            <h3 style="margin:0 0 8px 0; font-size:0.92rem; color:var(--navy);">Spaced Repetition Recall Due Today (1d / 3d / 7d / 21d)</h3>
            <div style="display:flex; flex-wrap:wrap; gap:7px;">
                ${dueSpaced.map(rv => `
                    <button type="button" class="select-chip" onclick="toggleSpacedRevisionDone('${escHtml(rv.id)}'); renderGoalsRevisionContent();">
                        ✓ [${rv.intervalDays}d] ${escHtml(rv.topic)}
                    </button>
                `).join('')}
            </div>
        </div>` : ''}
    `;
}

function toggleGoalRevisionTopic(kind, key) {
    const db = ensureGoalsSyncDB();
    const map = kind === 'daily'
        ? db.dailyRevisionChecks
        : (kind === 'weekly' ? db.weeklyRevisionChecks : db.monthlyRevisionChecks);
    map[key] = !map[key];
    if (typeof playTacticalSound === 'function') playTacticalSound('tick');
    saveDB(false);
    renderGoalsRevisionContent();
}
