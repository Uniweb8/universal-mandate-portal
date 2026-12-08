/* ==========================================================================
   js/views/tools-hub.js — Deduplicated Command Hub (16 Genuine Tools),
   Study Timer, Multi-Exam Target Manager, Backlog, Revision & Topic Search
   ========================================================================== */

let activeToolCategory = 'ALL';
let toolSearchQuery = '';
let topicSearchQueryText = '';

function waiveTodayMobilePenaltyForStudy() {
    const rep = ensureReportStructure(portalDB.reports[TODAY_STR]);
    rep.bioAudit.mobileHr = '0';
    rep.bioAudit.mobileMin = '45';
    rep.bioAudit.mobilePenaltyTierId = 'PEN_0';
    rep.bioAudit.screenRemark = 'Academic Study Waiver: Mobile used strictly for academic lectures.';
    saveDB(false);
    if (currentTab === 'features') renderToolsHubView();
    showToast('Mobile Penalty Waived Under Academic Study Clause (0%)');
}

function getAllLoggedLectureTopics() {
    const results = [];
    const dates = Object.keys(portalDB.reports || {}).sort().reverse();
    dates.forEach(ds => {
        const rep = portalDB.reports[ds];
        if (!rep) return;
        if (rep.subTopics) {
            Object.keys(rep.subTopics).forEach(subKey => {
                const val = rep.subTopics[subKey];
                if (val && val.trim()) results.push({ date: ds, code: subKey.toUpperCase(), text: val.trim() });
            });
        }
        if (rep.unitNotes) {
            Object.keys(rep.unitNotes).forEach(uKey => {
                const val = rep.unitNotes[uKey];
                if (val && val.trim()) results.push({ date: ds, code: uKey.toUpperCase(), text: val.trim() });
            });
        }
    });
    return results;
}

function addBacklogItem() {
    const input = document.getElementById('backlog-new-input');
    if (!input || !input.value.trim()) return;
    portalDB.backlogs.unshift({
        id: 'bl_' + Date.now(),
        text: input.value.trim(),
        date: getRealTodayStr(),
        done: false
    });
    input.value = '';
    saveDB(false);
    renderToolsHubView();
    showToast('Added to Backlog Register');
}

function toggleBacklogItem(id) {
    const item = (portalDB.backlogs || []).find(b => b.id === id);
    if (item) {
        item.done = !item.done;
        saveDB(false);
        renderToolsHubView();
    }
}

function removeRevisionItem(id) {
    portalDB.revisionQueue = (portalDB.revisionQueue || []).filter(r => r.id !== id);
    saveDB(false);
    renderToolsHubView();
}

async function renderToolsHubView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'tools-hub.html');

    // Focus Audio Button
    const audioMount = document.getElementById('hub-audio-btn-mount');
    if (audioMount) {
        audioMount.innerHTML = `
            <button type="button" class="btn ${isFocusNoisePlaying ? 'btn-crimson' : 'btn-primary'}" onclick="toggleFocusAmbientSound()">
                <span class="material-symbols-outlined">graphic_eq</span>
                <span>${isFocusNoisePlaying ? 'Stop Focus Audio' : 'Play Brown-Noise Focus Audio'}</span>
            </button>
        `;
    }

    // 1. Backlog List
    const blList = document.getElementById('hub-backlog-list');
    if (blList) {
        blList.innerHTML = (!portalDB.backlogs || portalDB.backlogs.length === 0)
            ? `<div class="muted-sub" style="padding:8px 0;">No pending backlog items.</div>`
            : portalDB.backlogs.map(b => `
                <div class="wp-list-row" style="cursor:pointer;" onclick="toggleBacklogItem('${b.id}')">
                    <span style="text-decoration:${b.done ? 'line-through' : 'none'}; font-weight:600; color:${b.done ? 'var(--text-muted)' : 'var(--navy)'};">
                        ${b.done ? '✓' : '○'} ${escHtml(b.text)}
                    </span>
                    <span style="font-family:var(--font-mono); font-size:0.68rem; color:var(--text-muted);">${escHtml(b.date)}</span>
                </div>
            `).join('');
    }

    // 2. Revision Queue
    const revCount = document.getElementById('hub-revision-count');
    if (revCount) revCount.textContent = (portalDB.revisionQueue || []).length;
    const revList = document.getElementById('hub-revision-list');
    if (revList) {
        revList.innerHTML = (!portalDB.revisionQueue || portalDB.revisionQueue.length === 0)
            ? `<div class="muted-sub" style="padding:8px 0;">Use "+ Revise" inside any Daily Report module to queue topics here.</div>`
            : portalDB.revisionQueue.map(r => `
                <div class="wp-list-row">
                    <span><strong>${escHtml(r.title)}</strong> <small style="color:var(--text-muted);">(${escHtml(r.date)})</small></span>
                    <button type="button" class="btn btn-soft-emerald btn-sm" onclick="removeRevisionItem('${r.id}')">Done</button>
                </div>
            `).join('');
    }

    // 3. Lecture Topic Archive Search
    const allTopics = getAllLoggedLectureTopics();
    const topCount = document.getElementById('hub-topics-count');
    if (topCount) topCount.textContent = allTopics.length;

    const paintTopicResults = () => {
        const q = topicSearchQueryText.trim().toLowerCase();
        const filtered = allTopics.filter(t => !q || t.text.toLowerCase().includes(q) || t.code.toLowerCase().includes(q) || t.date.includes(q)).slice(0, 15);
        const listEl = document.getElementById('hub-topics-list');
        if (listEl) {
            listEl.innerHTML = filtered.length === 0
                ? `<div class="muted-sub" style="padding:8px 0;">No matching lecture topics logged yet.</div>`
                : filtered.map(t => `
                    <div class="wp-list-row" style="cursor:pointer;" onclick="openDailyReportModal('${t.date}')">
                        <span><b style="color:var(--indigo); font-family:var(--font-mono); font-size:0.72rem;">[${escHtml(t.date)}]</b> ${escHtml(t.text)}</span>
                    </div>
                `).join('');
        }
    };

    const topicInput = document.getElementById('topic-archive-search-input');
    if (topicInput) {
        topicInput.value = topicSearchQueryText;
        topicInput.oninput = (e) => {
            topicSearchQueryText = e.target.value;
            paintTopicResults();
        };
    }
    paintTopicResults();

    // 16 Genuine, Non-Duplicate Command Tools
    const catMeta = {
        CLOUD:      { label: 'Cloud & Export', bg: 'var(--emerald-soft)', col: 'var(--emerald)' },
        STUDY:      { label: 'Study & Audio',  bg: 'var(--indigo-soft)',  col: 'var(--indigo)' },
        ANALYTICS:  { label: 'Analytics',      bg: 'var(--gold-soft)',    col: 'var(--gold)' },
        GOVERNANCE: { label: 'Governance',     bg: 'var(--violet-soft)',  col: 'var(--violet)' }
    };

    const genuineTools = [
        { id: 't1',  cat: 'CLOUD',      icon: 'cloud_sync',      title: 'Force Cloud Sync',             desc: 'Synchronize local portal database immediately with Firebase Realtime DB.', btn: 'Sync Now', action: () => { saveDB(false); showToast('Cloud Sync Triggered'); } },
        { id: 't2',  cat: 'CLOUD',      icon: 'folder_copy',     title: 'Full JSON Backup Export',      desc: 'Download complete portable snapshot of all reports, bills, exams & laws.', btn: 'Download JSON', action: () => exportDatabaseBackup() },
        { id: 't3',  cat: 'CLOUD',      icon: 'table_view',      title: 'Excel (.CSV) Telemetry Export', desc: 'Export all daily scores, running splits, sleep & screen penalties to CSV.', btn: 'Export CSV', action: () => exportTelemetryToCSV() },
        { id: 't4',  cat: 'CLOUD',      icon: 'picture_as_pdf',  title: 'Multi-Page HD A4 PDF Print',   desc: 'Generate clean A4 printouts of any open report, analytics matrix, or law.', btn: 'Print A4 PDF', action: () => triggerHDPrint() },
        { id: 't5',  cat: 'CLOUD',      icon: 'content_copy',    title: 'Copy Daily Report Summary',    desc: 'Copy formatted text summary of today\'s Earned %, Penalty & Net Score.', btn: 'Copy Summary', action: () => copyReportSummary(TODAY_STR) },
        { id: 't6',  cat: 'STUDY',      icon: 'timer',           title: 'Custom H:M:S Study Timer',     desc: 'Deep-work & mock-exam countdown timer with Pomodoro and marathon presets.', btn: 'Open Timer', action: () => openTimerModal() },
        { id: 't7',  cat: 'STUDY',      icon: 'flag',            title: 'Exam Target D-Day Manager',    desc: `Manage upcoming competitive exam dates (${(portalDB.exams || []).length} active).`, btn: 'Manage Exams', action: () => openOverlay('exam-modal-overlay') },
        { id: 't8',  cat: 'STUDY',      icon: 'graphic_eq',      title: 'Brown-Noise Focus Synthesizer', desc: `Web-Audio ambient concentration sound (${isFocusNoisePlaying ? 'Playing' : 'Ready'}).`, btn: isFocusNoisePlaying ? 'Stop Audio' : 'Start Audio', action: () => toggleFocusAmbientSound() },
        { id: 't9',  cat: 'STUDY',      icon: 'record_voice_over', title: 'Voice Audio Briefing (TTS)', desc: 'Read aloud today\'s Earned %, Screen Penalty, Net Score & Active Streak.', btn: 'Speak Briefing', action: () => speakDailyBriefing(TODAY_STR) },
        { id: 't10', cat: 'STUDY',      icon: 'volume_up',       title: 'Tactical UI Sound Feedback',   desc: `Toggle completion & checkbox chime feedback (${soundEnabled ? 'Enabled' : 'Muted'}).`, btn: soundEnabled ? 'Mute Chimes' : 'Enable Chimes', action: () => { soundEnabled = !soundEnabled; renderToolsHubView(); } },
        { id: 't11', cat: 'ANALYTICS',  icon: 'monitoring',      title: 'Exercise Analytics Terminal',  desc: 'Trend curves, activity share pie chart, and 1.6KM / 5KM personal bests.', btn: 'Open Terminal', action: () => openExerciseStatsModal('monthly') },
        { id: 't12', cat: 'ANALYTICS',  icon: 'devices',         title: 'Screen & Penalty Analytics',   desc: 'Mobile hours curve, device share pie, and 14-slab constitutional deductions.', btn: 'Open Screen Stats', action: () => openScreenTimeStatsModal('monthly') },
        { id: 't13', cat: 'ANALYTICS',  icon: 'emoji_events',    title: 'Academic Screen-Penalty Waiver', desc: 'Waive today\'s mobile deduction if mobile was used strictly for lectures.', btn: 'Apply Study Waiver', action: () => waiveTodayMobilePenaltyForStudy() },
        { id: 't14', cat: 'GOVERNANCE', icon: 'post_add',        title: 'Introduce Legislative Bill',   desc: 'Draft a new Article, Rule, or Amendment for the 250-Member General Assembly.', btn: 'Draft Bill', action: () => openNewDraftModal() },
        { id: 't15', cat: 'GOVERNANCE', icon: 'menu_book',       title: 'Supreme Constitution Chancery', desc: 'Browse enacted Articles, Rules & Schedules in the 2-column Charter reader.', btn: 'Open Chancery', action: () => renderTab('constitution') },
        { id: 't16', cat: 'GOVERNANCE', icon: 'history_edu',     title: 'A4 Bill Lifecycle Archive',    desc: 'Inspect full passage transcripts, vote tallies & judicial orders.', btn: 'View Archive', action: () => switchSovereignOffice('History') }
    ];

    const paintToolsGrid = () => {
        const chipsEl = document.getElementById('hub-category-chips');
        if (chipsEl) {
            const cats = [
                { id: 'ALL', label: `All Tools (${genuineTools.length})` },
                { id: 'CLOUD', label: 'Cloud & Export' },
                { id: 'STUDY', label: 'Study & Audio' },
                { id: 'ANALYTICS', label: 'Analytics' },
                { id: 'GOVERNANCE', label: 'Governance' }
            ];
            chipsEl.innerHTML = cats.map(c => `
                <button type="button" class="select-chip ${activeToolCategory === c.id ? 'active' : ''}"
                    onclick="activeToolCategory='${c.id}'; renderToolsHubView()">
                    ${escHtml(c.label)}
                </button>
            `).join('');
        }

        const q = toolSearchQuery.trim().toLowerCase();
        const filtered = genuineTools.filter(t => {
            const matchCat = (activeToolCategory === 'ALL') || (t.cat === activeToolCategory);
            const matchQ = !q || t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q);
            return matchCat && matchQ;
        });

        const gridEl = document.getElementById('hub-tools-grid');
        if (gridEl) {
            gridEl.innerHTML = filtered.map(t => {
                const st = catMeta[t.cat] || catMeta.CLOUD;
                return `
                    <div class="tool-card">
                        <div>
                            <div class="tool-card-top">
                                <div class="tool-icon-box" style="background:${st.bg}; color:${st.col};">
                                    <span class="material-symbols-outlined">${t.icon}</span>
                                </div>
                                <span class="mono-pill" style="background:${st.bg}; color:${st.col};">${st.label}</span>
                            </div>
                            <h4>${escHtml(t.title)}</h4>
                            <p>${escHtml(t.desc)}</p>
                        </div>
                        <button type="button" class="btn btn-outline btn-sm" id="hub-action-${t.id}" style="align-self:flex-start;">
                            ${escHtml(t.btn)} →
                        </button>
                    </div>
                `;
            }).join('');

            filtered.forEach(t => {
                const btn = document.getElementById(`hub-action-${t.id}`);
                if (btn) btn.onclick = t.action;
            });
        }
    };

    const searchInput = document.getElementById('hub-tool-search');
    if (searchInput) {
        searchInput.value = toolSearchQuery;
        searchInput.oninput = (e) => {
            toolSearchQuery = e.target.value;
            paintToolsGrid();
        };
    }

    paintToolsGrid();
}

/* ==========================================================================
   CUSTOM H:M:S STUDY TIMER & MULTI-EXAM TARGET MANAGER
   ========================================================================== */
let customTimerInterval = null;
let customTimerTotalSeconds = 25 * 60;
let customTimerRunning = false;

function openTimerModal() {
    openOverlay('timer-modal-overlay');
}

function applyTimerPreset(hr, min, sec) {
    document.getElementById('timer-input-hr').value = hr;
    document.getElementById('timer-input-min').value = min;
    document.getElementById('timer-input-sec').value = sec;
    setAndStartCustomTimer();
}

function setAndStartCustomTimer() {
    const hr = parseInt(document.getElementById('timer-input-hr').value) || 0;
    const min = parseInt(document.getElementById('timer-input-min').value) || 0;
    const sec = parseInt(document.getElementById('timer-input-sec').value) || 0;
    const goal = document.getElementById('timer-task-name').value.trim() || 'Deep-Work Session';

    customTimerTotalSeconds = (hr * 3600) + (min * 60) + sec;
    if (customTimerTotalSeconds <= 0) {
        showToast('Enter a duration greater than 0.');
        return;
    }

    const labelEl = document.getElementById('custom-timer-label-display');
    if (labelEl) labelEl.textContent = `Active Goal: ${goal}`;

    if (customTimerInterval) clearInterval(customTimerInterval);
    customTimerRunning = true;
    updateCustomTimerDisplay();

    customTimerInterval = setInterval(() => {
        if (customTimerTotalSeconds > 0) {
            customTimerTotalSeconds--;
            updateCustomTimerDisplay();
        } else {
            clearInterval(customTimerInterval);
            customTimerRunning = false;
            playTacticalSound('fanfare');
            showToast('Study Timer Completed!');
            const miniEl = document.getElementById('header-timer-mini');
            if (miniEl) miniEl.textContent = 'Done!';
        }
    }, 1000);

    showToast(`Timer Started (${hr}h ${min}m ${sec}s)`);
}

function pauseResumeCustomTimer() {
    if (customTimerRunning) {
        clearInterval(customTimerInterval);
        customTimerRunning = false;
        showToast('Timer Paused');
    } else if (customTimerTotalSeconds > 0) {
        customTimerRunning = true;
        customTimerInterval = setInterval(() => {
            if (customTimerTotalSeconds > 0) {
                customTimerTotalSeconds--;
                updateCustomTimerDisplay();
            } else {
                clearInterval(customTimerInterval);
                customTimerRunning = false;
                playTacticalSound('fanfare');
                showToast('Study Timer Completed!');
            }
        }, 1000);
        showToast('Timer Resumed');
    }
}

function resetCustomTimer() {
    if (customTimerInterval) clearInterval(customTimerInterval);
    customTimerRunning = false;
    customTimerTotalSeconds = 25 * 60;
    const hrEl = document.getElementById('timer-input-hr');
    const minEl = document.getElementById('timer-input-min');
    const secEl = document.getElementById('timer-input-sec');
    if (hrEl) hrEl.value = 0;
    if (minEl) minEl.value = 25;
    if (secEl) secEl.value = 0;
    updateCustomTimerDisplay();
    const miniEl = document.getElementById('header-timer-mini');
    if (miniEl) miniEl.textContent = 'Study Timer';
    showToast('Timer Reset');
}

function updateCustomTimerDisplay() {
    const h = Math.floor(customTimerTotalSeconds / 3600);
    const m = Math.floor((customTimerTotalSeconds % 3600) / 60);
    const s = customTimerTotalSeconds % 60;
    const formatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    const bigEl = document.getElementById('custom-timer-big-display');
    if (bigEl) bigEl.textContent = formatted;

    const miniEl = document.getElementById('header-timer-mini');
    if (miniEl) {
        miniEl.textContent = h > 0
            ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
            : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
}

function addExamTarget() {
    const title = document.getElementById('exam-title-input')?.value.trim();
    const date = document.getElementById('exam-date-input')?.value;
    const note = document.getElementById('exam-note-input')?.value.trim();

    if (!title || !date) {
        showToast('Enter both Exam Title and Target Date.');
        return;
    }

    portalDB.exams.push({ id: 'ex_' + Date.now(), title, date, note });
    saveDB(false);
    document.getElementById('exam-title-input').value = '';
    document.getElementById('exam-date-input').value = '';
    document.getElementById('exam-note-input').value = '';
    renderExamTargetsList();
    showToast('Exam Goal Added');
}

function deleteExamTarget(id) {
    portalDB.exams = (portalDB.exams || []).filter(e => e.id !== id);
    saveDB(false);
    renderExamTargetsList();
    showToast('Exam Goal Removed');
}

function renderExamTargetsList() {
    const container = document.getElementById('exam-modal-list-container');
    if (!container) return;
    if (!portalDB.exams || portalDB.exams.length === 0) {
        container.innerHTML = `<div class="muted-sub text-center" style="padding:16px;">No exam targets added yet.</div>`;
        return;
    }
    container.innerHTML = portalDB.exams.map(ex => {
        const diff = Math.ceil((new Date(ex.date + 'T00:00:00') - new Date(TODAY_STR + 'T00:00:00')) / 86400000);
        return `
            <div class="surface-card" style="padding:11px 14px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <div>
                    <div style="font-weight:800; color:var(--navy);">${escHtml(ex.title)}</div>
                    <div style="font-size:0.75rem; color:var(--text-secondary);">Target: ${formatDisplayDate(ex.date)}${ex.note ? ' • ' + escHtml(ex.note) : ''}</div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="mono-pill pill-gold">${diff > 0 ? diff + ' Days Left' : (diff === 0 ? 'TODAY' : 'Completed')}</span>
                    <button type="button" class="btn btn-danger-outline btn-sm" onclick="deleteExamTarget('${ex.id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}
