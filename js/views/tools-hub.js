/* ==========================================================================
   js/views/tools-hub.js — Deduplicated Command Hub (16 Genuine Tools),
   Study Timer, Multi-Exam Target Manager, Backlog, Revision & Topic Search
   ========================================================================== */

let activeToolCategory = 'ALL';
let toolSearchQuery = '';
let topicSearchQueryText = '';

function waiveTodayMobilePenaltyForStudy() {
    const ym = TODAY_STR.slice(0, 7);
    const usedThisMonth = getMonthlyWaiverCount(ym);
    if (usedThisMonth >= 3) {
        showToast('Monthly Waiver Cap Reached (3/3 used this month). Discipline rules strictly enforced!');
        return;
    }
    const reason = window.prompt(
        `Academic Study Waiver (${usedThisMonth + 1} of 3 allowed this month).\nSpecify exact study purpose (e.g., 2hr Online Polity Lecture on Mobile):`,
        ''
    );
    if (!reason || reason.trim().length < 6) {
        showToast('Waiver cancelled — enter a genuine study reason (min 6 characters).');
        return;
    }
    const rep = ensureReportStructure(portalDB.reports[TODAY_STR]);
    rep.bioAudit.mobileHr = '0';
    rep.bioAudit.mobileMin = '45';
    rep.bioAudit.mobilePenaltyTierId = 'PEN_0';
    rep.bioAudit.screenRemark = `Academic Study Waiver (${usedThisMonth + 1}/3): ${reason.trim()}`;
    if (!Array.isArray(portalDB.waiverLog)) portalDB.waiverLog = [];
    portalDB.waiverLog.unshift({
        date: TODAY_STR,
        reason: reason.trim(),
        appliedAt: new Date().toISOString()
    });
    saveDB(false);
    if (currentTab === 'features') renderToolsHubView();
    showToast(`Study Waiver Applied (${usedThisMonth + 1}/3 this month) — Penalty 0%`);
}

function triggerPWAInstall() {
    if (window.deferredInstallPrompt) {
        window.deferredInstallPrompt.prompt();
        window.deferredInstallPrompt.userChoice.then((choice) => {
            if (choice && choice.outcome === 'accepted') {
                showToast('Installing Universal Mandate Portal App ✓');
            }
            window.deferredInstallPrompt = null;
        });
    } else {
        showToast('Tip: Use Browser Menu (⋮) → "Install App" / "Add to Home Screen" on live HTTPS site.');
    }
}

function addCustomRewardItem() {
    const titleEl = document.getElementById('reward-title-input');
    const costEl = document.getElementById('reward-cost-input');
    const title = titleEl ? titleEl.value.trim() : '';
    const cost = Math.max(10, parseInt(costEl ? costEl.value : '100', 10) || 100);
    if (!title) {
        showToast('Enter a reward name first.');
        return;
    }
    if (!Array.isArray(portalDB.rewards)) portalDB.rewards = [];
    portalDB.rewards.unshift({ id: 'rew_' + Date.now(), title, cost, icon: 'redeem' });
    if (titleEl) titleEl.value = '';
    saveDB(false);
    renderToolsHubView();
    showToast(`Reward Added (${cost} Pts)`);
}

function redeemRewardItem(rewId) {
    const rew = (portalDB.rewards || []).find(r => r.id === rewId);
    if (!rew) return;
    const avail = calculateAvailableMandatePoints();
    if (avail < rew.cost) {
        showToast(`Need ${rew.cost - avail} more Mandate Points to unlock "${rew.title}". Keep grinding!`);
        return;
    }
    const ok = window.confirm(`Redeem "${rew.title}" for ${rew.cost} Mandate Points? You earned it!`);
    if (!ok) return;
    portalDB.spentPoints = (portalDB.spentPoints || 0) + rew.cost;
    if (!Array.isArray(portalDB.redeemedRewards)) portalDB.redeemedRewards = [];
    portalDB.redeemedRewards.unshift({
        id: 'red_' + Date.now(),
        title: rew.title,
        cost: rew.cost,
        date: TODAY_STR
    });
    playTacticalSound('fanfare');
    saveDB(false);
    renderToolsHubView();
    showToast(`🎉 Redeemed: ${rew.title} (-${rew.cost} Pts)`);
}

function addManualVictoryEntry() {
    const input = document.getElementById('victory-new-input');
    const text = input ? input.value.trim() : '';
    if (!text) return;
    if (!Array.isArray(portalDB.victoryLedger)) portalDB.victoryLedger = [];
    portalDB.victoryLedger.unshift({
        id: 'win_' + Date.now(),
        date: TODAY_STR,
        win: text,
        score: calculateReportPercentage(TODAY_STR)
    });
    input.value = '';
    playTacticalSound('tick');
    saveDB(false);
    renderToolsHubView();
    showToast('Victory Logged (+10 Mandate Points) 🏆');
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

    // Strict Mode Button Sync
    const isStrict = Boolean(portalDB.settings && portalDB.settings.strictMode);
    const strictBtn = document.getElementById('hub-strict-mode-btn');
    const strictLbl = document.getElementById('hub-strict-mode-label');
    if (strictBtn) strictBtn.className = `btn ${isStrict ? 'btn-crimson' : 'btn-outline'} btn-sm`;
    if (strictLbl) strictLbl.textContent = `Strict Mode: ${isStrict ? 'ON' : 'OFF'}`;

    // Reward Store & Mandate Points Balance
    const availPts = calculateAvailableMandatePoints();
    const ptsBadge = document.getElementById('hub-points-balance');
    if (ptsBadge) ptsBadge.textContent = `${availPts} Pts Available`;

    const rewardsList = document.getElementById('hub-rewards-list');
    if (rewardsList) {
        const rews = portalDB.rewards || [];
        rewardsList.innerHTML = rews.length === 0
            ? `<div class="muted-sub">Add a healthy guilt-free reward above to unlock with earned points!</div>`
            : rews.map(r => {
                const canAfford = availPts >= r.cost;
                return `
                    <div class="wp-list-row">
                        <div>
                            <strong style="color:var(--navy);">${escHtml(r.title)}</strong>
                            <div style="font-size:0.7rem; color:var(--gold); font-weight:700;">Cost: ${r.cost} Mandate Pts</div>
                        </div>
                        <button type="button" class="btn ${canAfford ? 'btn-emerald' : 'btn-outline'} btn-sm" onclick="redeemRewardItem('${r.id}')">
                            ${canAfford ? 'Redeem ✓' : `Need ${r.cost - availPts}`}
                        </button>
                    </div>
                `;
            }).join('');
    }

    // Victory Ledger
    const wins = portalDB.victoryLedger || [];
    const winCountEl = document.getElementById('hub-victory-count');
    if (winCountEl) winCountEl.textContent = wins.length;
    const winList = document.getElementById('hub-victory-list');
    if (winList) {
        winList.innerHTML = wins.length === 0
            ? `<div class="muted-sub" style="padding:8px 0;">Log today's #1 win here or during your Night Closure Ritual in Daily Report.</div>`
            : wins.slice(0, 20).map(w => `
                <div class="wp-list-row">
                    <span><b style="color:var(--emerald);">[${escHtml(w.date)}]</b> ${escHtml(w.win)}</span>
                    <span class="mono-pill" style="font-size:0.66rem;">${w.score !== undefined ? w.score + '%' : 'WIN'}</span>
                </div>
            `).join('');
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
        { id: 't13', cat: 'ANALYTICS',  icon: 'emoji_events',    title: 'Academic Screen-Penalty Waiver', desc: `Waive today's mobile deduction for genuine lectures (${getMonthlyWaiverCount()}/3 used this month).`, btn: 'Apply Study Waiver', action: () => waiveTodayMobilePenaltyForStudy() },
        { id: 't17', cat: 'ANALYTICS',  icon: 'assignment',      title: 'Monthly Executive A4 Report Card', desc: 'Generate 1-click printable Monthly Dossier with KPIs, Mastery & Behavioral Mirror.', btn: 'Open Report Card', action: () => openMonthlyExecutiveReportCard() },
        { id: 't18', cat: 'STUDY',      icon: 'tune',            title: 'Universal Module Customizer',  desc: 'Switch presets (UPSC, SSC, JEE/NEET, Coding) or edit custom modules & weightages.', btn: 'Customize Modules', action: () => openModuleCustomizerModal() },
        { id: 't19', cat: 'GOVERNANCE', icon: 'gpp_good',        title: 'Strict Discipline Mode',       desc: `Lock Skip Timer & Verify All shortcuts in Parliament (${isStrict ? 'CURRENTLY ON' : 'CURRENTLY OFF'}).`, btn: isStrict ? 'Turn Strict OFF' : 'Turn Strict ON', action: () => toggleStrictDisciplineMode() },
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
let customTimerElapsedSeconds = 0;
let customTimerRunning = false;

function populateStudyTimerModuleSelect() {
    const sel = document.getElementById('timer-module-select');
    if (!sel) return;
    const prev = sel.value;
    const schema = getActiveMandateSchema();
    sel.innerHTML = schema.map(u => `<option value="${escHtml(u.id)}">${escHtml(u.title)} (${u.weight}%)</option>`).join('')
        + `<option value="general_deep_work">General Deep-Work / Mock Exam</option>`;
    if (prev && Array.from(sel.options).some(o => o.value === prev)) sel.value = prev;
    updateTimerTodayDeepWorkPill();
}

function updateTimerTodayDeepWorkPill() {
    const pill = document.getElementById('timer-today-deepwork-pill');
    if (!pill || typeof getDeepWorkStats !== 'function') return;
    const dwToday = getDeepWorkStats('today', TODAY_STR);
    const dwWeek = getDeepWorkStats('weekly', TODAY_STR);
    const dayMin = Math.floor((dwToday.totalSec || 0) / 60);
    const weekMin = Math.floor((dwWeek.totalSec || 0) / 60);
    pill.textContent = `Today Deep Work: ${Math.floor(dayMin / 60)}h ${dayMin % 60}m • 7-Day Total: ${Math.floor(weekMin / 60)}h ${weekMin % 60}m`;
}

function recordCompletedStudySession(minutesSpent) {
    const mins = Math.max(1, Math.round(minutesSpent));
    const sel = document.getElementById('timer-module-select');
    const unitId = sel ? sel.value : 'general_deep_work';
    const unitTitle = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : 'Deep Work';
    const goal = document.getElementById('timer-task-name')?.value.trim() || 'Focused Study Session';
    if (!Array.isArray(portalDB.studySessions)) portalDB.studySessions = [];
    portalDB.studySessions.unshift({
        id: 'ss_' + Date.now(),
        date: TODAY_STR,
        unitId,
        unitTitle,
        moduleTitle: unitTitle,
        goal,
        minutes: mins,
        durationSec: mins * 60,
        loggedAt: new Date().toISOString()
    });
    saveDB(false);
    updateTimerTodayDeepWorkPill();
    showToast(`Deep-Work Logged: ${mins}m under ${unitTitle} (+10 Mandate Pts)`);
}

function logCurrentTimerSessionManually() {
    const mins = Math.floor(customTimerElapsedSeconds / 60);
    if (mins < 1) {
        const plannedMin = (parseInt(document.getElementById('timer-input-hr')?.value) || 0) * 60
            + (parseInt(document.getElementById('timer-input-min')?.value) || 0);
        if (plannedMin <= 0) {
            showToast('Run the timer or enter minutes to log a Deep-Work session.');
            return;
        }
        const ok = window.confirm(`Timer hasn't elapsed 1 full minute yet. Log ${plannedMin} minutes manually?`);
        if (!ok) return;
        recordCompletedStudySession(plannedMin);
        return;
    }
    recordCompletedStudySession(mins);
    customTimerElapsedSeconds = 0;
}

function openTimerModal() {
    populateStudyTimerModuleSelect();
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
    customTimerElapsedSeconds = 0;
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
            customTimerElapsedSeconds++;
            updateCustomTimerDisplay();
        } else {
            clearInterval(customTimerInterval);
            customTimerRunning = false;
            playTacticalSound('fanfare');
            if (customTimerElapsedSeconds >= 60) {
                recordCompletedStudySession(customTimerElapsedSeconds / 60);
                customTimerElapsedSeconds = 0;
            } else {
                showToast('Study Timer Completed!');
            }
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
                customTimerElapsedSeconds++;
                updateCustomTimerDisplay();
            } else {
                clearInterval(customTimerInterval);
                customTimerRunning = false;
                playTacticalSound('fanfare');
                if (customTimerElapsedSeconds >= 60) {
                    recordCompletedStudySession(customTimerElapsedSeconds / 60);
                    customTimerElapsedSeconds = 0;
                } else {
                    showToast('Study Timer Completed!');
                }
            }
        }, 1000);
        showToast('Timer Resumed');
    }
}

function resetCustomTimer() {
    if (customTimerInterval) clearInterval(customTimerInterval);
    customTimerRunning = false;
    customTimerTotalSeconds = 25 * 60;
    customTimerElapsedSeconds = 0;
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
