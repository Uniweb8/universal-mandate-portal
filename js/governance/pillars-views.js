/* ==========================================================================
   js/governance/pillars-views.js — 4 Distinct Institutional Interfaces:
   1. General Assembly (250 Hemicycle & 5-Stage Pipeline)
   2. Special Assembly (90 Senate Council & 10-Point Scrutiny Matrix)
   3. Executive Secretariat (Presidential Dispatch Folder & Stamp Desk)
   4. 17-Judge Supreme Court (Tiered 17-Justice Bench & Hearing Courtroom)
   + Constitutional Bill History Archive
   ========================================================================== */

async function renderGovernanceView(container) {
    if (activeGovernanceOffice === 'Constitution') {
        return renderConstitutionView(container);
    }
    if (activeGovernanceOffice === 'SA') {
        return renderSpecialAssemblyView(container);
    }
    if (activeGovernanceOffice === 'Executive') {
        return renderExecutiveCabinetView(container);
    }
    if (activeGovernanceOffice === 'Judiciary') {
        return renderJudiciaryCourtView(container);
    }
    if (activeGovernanceOffice === 'History') {
        return renderConstitutionalHistoryArchive(container);
    }
    return renderGeneralAssemblyView(container);
}

function renderOfficeHistoryDrawerHtml(title, logs) {
    if (!showChamberHistoryLog) return '';
    return `
        <div class="surface-card" style="margin-bottom:14px; border-color:var(--navy); max-height:250px; overflow-y:auto;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="mono-pill">${escHtml(title)} (Click entry for A4 Dossier)</span>
                <button type="button" class="btn btn-outline btn-sm" onclick="toggleOfficeLogDrawer()">Close</button>
            </div>
            ${logs.length === 0
                ? `<div class="muted-sub">No official journal entries recorded yet.</div>`
                : logs.map(lg => `
                    <div style="padding:7px 8px; border-bottom:1px solid var(--border-light); font-size:0.78rem; cursor:pointer; display:flex; justify-content:space-between; gap:10px;"
                        onclick="openBillDossierModal('${lg.billId}')">
                        <div>
                            <strong style="color:var(--navy);">[${escHtml(lg.billCode)}] ${escHtml(lg.actionTitle)}</strong> — ${escHtml(lg.billTitle)}
                            <div style="font-size:0.73rem; color:var(--text-secondary);">${escHtml(lg.detailText)}</div>
                        </div>
                        <span style="font-family:var(--font-mono); font-size:0.68rem; color:var(--text-muted); white-space:nowrap;">${escHtml(lg.time)}</span>
                    </div>
                `).join('')}
        </div>
    `;
}

/* ==========================================================================
   1. GENERAL ASSEMBLY (250-MEMBER LOWER HOUSE HEMICYCLE INTERFACE)
   ========================================================================== */
async function renderGeneralAssemblyView(container) {
    await mountViewTemplate(container, 'general-assembly.html');

    document.getElementById('ga-office-switcher-mount').innerHTML = buildOfficeNavigationHeader('GA');
    const logs = portalDB.assemblyLogs.general || [];
    const logCountEl = document.getElementById('ga-log-count');
    if (logCountEl) logCountEl.textContent = logs.length;
    document.getElementById('ga-history-drawer-mount').innerHTML = renderOfficeHistoryDrawerHtml('General Assembly Official Journal', logs);

    const gaBills = (portalDB.parliamentBills || []).filter(b => b.stage.startsWith('GA_'));
    let bill = gaBills.find(b => b.id === activeChamberBillId) || gaBills[0] || null;
    if (bill) activeChamberBillId = bill.id;

    // Update Hemicycle Bar
    if (bill) {
        const maj = getRequiredVotes('GA', bill.majorityType);
        const pct = ((maj.req / 250) * 100).toFixed(1);
        const qLbl = document.getElementById('ga-quorum-label');
        const fill = document.getElementById('ga-hemicycle-fill');
        if (qLbl) qLbl.textContent = `${maj.req} / 250 Required (${bill.majorityType})`;
        if (fill) fill.style.width = `${pct}%`;
    }

    // Bill Selector Tabs
    document.getElementById('ga-bill-tabs-mount').innerHTML = gaBills.length > 1 ? `
        <div class="chip-row" style="margin-bottom:12px;">
            ${gaBills.map(cb => `
                <button type="button" class="select-chip ${bill && bill.id === cb.id ? 'active' : ''}"
                    onclick="activeChamberBillId='${cb.id}'; renderTab('governance', true)">
                    ${escHtml(cb.code)}: ${escHtml(cb.title)}
                </button>
            `).join('')}
        </div>
    ` : '';

    const ws = document.getElementById('ga-floor-workspace-mount');
    if (!bill) {
        ws.innerHTML = `
            <div class="surface-card text-center" style="padding:44px 20px;">
                <span class="material-symbols-outlined" style="font-size:44px; color:var(--emerald);">groups</span>
                <h3 style="margin-top:8px; color:var(--navy);">No Active Bill on the General Assembly Floor</h3>
                <p class="muted-sub" style="max-width:520px; margin:6px auto 16px auto;">
                    All new Constitutional Articles, Mandates, and Amendments originate here in the 250-Member Lower House.
                </p>
                <button type="button" class="btn btn-emerald" onclick="openNewDraftModal()">
                    <span class="material-symbols-outlined">post_add</span> + Introduce Legislative Draft
                </button>
            </div>
        `;
        return;
    }

    const stagesOrder = ['GA_READING_3M', 'GA_QUESTION_HOUR', 'GA_PRE_VOTE_1M', 'GA_VOTING_29S', 'GA_RESULT_32S'];
    const curStageIdx = Math.max(0, stagesOrder.indexOf(bill.stage));
    const stepLabels = ['1. Floor Reading (3m)', '2. Question Hour (25)', '3. Pre-Vote (1m)', '4. Division Vote (29s)', '5. Speaker Result'];

    const qIndex = bill.currentQuestionIndex || 0;
    const activeQText = GA_25_QUESTIONS[qIndex] || 'All 25 Questions Answered';
    const lastReconsider = (bill.reconsiderHistory && bill.reconsiderHistory.length > 0)
        ? bill.reconsiderHistory[bill.reconsiderHistory.length - 1] : null;

    ws.innerHTML = `
        <!-- 5-STAGE PIPELINE STEPPER -->
        <div class="stage-pipeline-bar">
            ${stepLabels.map((lbl, idx) => `
                <div class="pipeline-step ${idx === curStageIdx ? 'active' : (idx < curStageIdx ? 'done' : '')}">${lbl}</div>
            `).join('')}
        </div>

        <div class="ga-split-floor">
            <!-- LEFT: LEGISLATIVE TEXT & FLOOR HANSARD -->
            <div class="chamber-feed-card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                    <div>
                        <span class="mono-pill" style="background:var(--emerald-soft); color:var(--emerald); border-color:var(--emerald-border);">${escHtml(bill.category)}</span>
                        <h3 style="font-size:1.05rem; font-weight:800; color:var(--navy); margin-top:4px;">${escHtml(bill.code)} — ${escHtml(bill.title)}</h3>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${bill.id}')">A4 Dossier</button>
                </div>

                <div style="background:var(--bg-subtle); border:1px solid var(--border-light); border-radius:10px; padding:12px; font-size:0.84rem; line-height:1.6; white-space:pre-wrap;">${escHtml(bill.content)}</div>

                ${lastReconsider ? `
                    <div style="margin-top:12px; background:var(--crimson-soft); border:1px solid var(--crimson-border); border-radius:10px; padding:12px;">
                        <div class="field-label" style="color:var(--crimson);">Reconsideration Directive (${escHtml(lastReconsider.by)})</div>
                        <div style="font-size:0.78rem; margin-bottom:6px;"><b>Reason:</b> ${escHtml(lastReconsider.reason)} &nbsp;|&nbsp; <b>Changes:</b> ${escHtml(lastReconsider.requiredChanges)}</div>
                        <input type="text" id="reconsider-edit-title-${bill.id}" class="form-input" style="margin-bottom:6px;" value="${escHtml(bill.title)}">
                        <textarea id="reconsider-edit-content-${bill.id}" class="form-textarea" rows="3" style="margin-bottom:6px;">${escHtml(bill.content)}</textarea>
                        <button type="button" class="btn btn-crimson btn-sm" onclick="updateBillTextDuringReconsideration('${bill.id}')">Save Amended Text</button>
                    </div>
                ` : ''}

                <div class="field-label" style="margin-top:14px;">Live Floor Hansard Transcript</div>
                <div class="hansard-stream">
                    ${(bill.chatFeed || []).slice().reverse().map(msg => `
                        <div class="hansard-entry" style="border-left-color:var(--emerald);">
                            <div style="display:flex; justify-content:space-between; font-size:0.69rem; font-weight:800; color:var(--emerald);">
                                <span>${escHtml(msg.sender)}</span>
                                <span style="color:var(--text-muted);">${escHtml(msg.time)}</span>
                            </div>
                            <div style="font-size:0.8rem; font-weight:800; color:var(--navy); margin-top:2px;">${escHtml(msg.title)}</div>
                            <div style="font-size:0.76rem; color:var(--text-secondary); white-space:pre-wrap;">${escHtml(msg.text)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- RIGHT: SPEAKER PODIUM, TIMERS & 25-QUESTION DELIBERATION -->
            <div class="chamber-podium-card">
                ${bill.stage === 'GA_QUESTION_HOUR' ? `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                        <span class="mono-pill" style="background:var(--emerald-soft); color:var(--emerald);">QUESTION ${qIndex + 1} OF 25</span>
                        ${isStrictDisciplineModeActive()
                            ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Mode: Min 20 Chars</span>`
                            : `<button type="button" class="btn btn-soft-emerald btn-sm" onclick="completeAllRemainingQuestionsBatch('${bill.id}', 'GA')">Verify All 25 Qs</button>`}
                    </div>
                    <div style="font-size:0.88rem; font-weight:800; color:var(--navy); margin-bottom:10px; line-height:1.45;">${escHtml(activeQText)}</div>
                    <textarea id="q-ans-input-${bill.id}" class="form-textarea" rows="4" placeholder="State your floor justification before the 250 Members..."></textarea>
                    ${isStrictDisciplineModeActive() ? '' : `
                    <div class="chip-row" style="margin:8px 0 12px 0;">
                        <button type="button" class="chip-btn" onclick="fillQuickTemplateAnswer('${bill.id}', 'Strictly necessary for daily discipline, zero negative side-effects, and aligned with the Universal Mandate Standard.')">+ Standard Affirmation</button>
                    </div>`}
                    <button type="button" class="btn btn-emerald btn-block" onclick="submitChamberQuestionAnswer('${bill.id}', 'GA')">
                        Submit Floor Response (${qIndex + 1}/25) →
                    </button>
                ` : `
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="field-label" style="margin:0;">Active Floor Stage: ${escHtml(bill.stage)}</span>
                        ${isStrictDisciplineModeActive()
                            ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Timer Locked</span>`
                            : `<button type="button" class="btn btn-gold btn-sm" onclick="fastForwardBillStageTimer('${bill.id}')">Skip Timer</button>`}
                    </div>
                    <div class="countdown-readout" data-bill-countdown="${bill.id}">00m : 00s</div>
                    ${bill.gaVoteResult ? `
                        <div class="surface-card" style="background:var(--emerald-soft); border-color:var(--emerald-border); text-align:center; margin-top:8px;">
                            <div style="font-weight:800; color:var(--emerald); font-size:0.95rem;">
                                ${bill.gaVoteResult.passed ? 'PASSED LOWER HOUSE' : 'DEFEATED'} — ${bill.gaVoteResult.yesVotes} AYE / ${bill.gaVoteResult.noVotes} NAY
                            </div>
                        </div>
                    ` : ''}
                `}

                <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-light);">
                    <label class="field-label">Record Official Floor Remark</label>
                    <div class="inline-input-row">
                        <input type="text" id="chamber-remark-input-${bill.id}" class="form-input" placeholder="Add speaker or member remark...">
                        <button type="button" class="btn btn-outline btn-sm" onclick="addChamberFloorRemark('${bill.id}', 'GA')">Record</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    updateLiveChamberCountdownDOM();
}

/* ==========================================================================
   2. SPECIAL ASSEMBLY (90-SENATOR UPPER-HOUSE REVISION COUNCIL INTERFACE)
   ========================================================================== */
async function renderSpecialAssemblyView(container) {
    await mountViewTemplate(container, 'special-assembly.html');

    document.getElementById('sa-office-switcher-mount').innerHTML = buildOfficeNavigationHeader('SA');
    const logs = portalDB.assemblyLogs.special || [];
    const logCountEl = document.getElementById('sa-log-count');
    if (logCountEl) logCountEl.textContent = logs.length;
    document.getElementById('sa-history-drawer-mount').innerHTML = renderOfficeHistoryDrawerHtml('Special Assembly Senate Journal', logs);

    const saBills = (portalDB.parliamentBills || []).filter(b => b.stage.startsWith('SA_'));
    let bill = saBills.find(b => b.id === activeChamberBillId) || saBills[0] || null;
    if (bill) activeChamberBillId = bill.id;

    document.getElementById('sa-bill-tabs-mount').innerHTML = saBills.length > 1 ? `
        <div class="chip-row" style="margin-bottom:12px;">
            ${saBills.map(cb => `
                <button type="button" class="select-chip ${bill && bill.id === cb.id ? 'active' : ''}"
                    onclick="activeChamberBillId='${cb.id}'; renderTab('governance', true)">
                    ${escHtml(cb.code)}: ${escHtml(cb.title)}
                </button>
            `).join('')}
        </div>
    ` : '';

    const ws = document.getElementById('sa-senate-workspace-mount');
    if (!bill) {
        ws.innerHTML = `
            <div class="surface-card text-center" style="padding:44px 20px;">
                <span class="material-symbols-outlined" style="font-size:44px; color:var(--crimson);">verified_user</span>
                <h3 style="margin-top:8px; color:var(--navy);">No Transmitted Bills Before the 90-Member Senate</h3>
                <p class="muted-sub" style="max-width:520px; margin:6px auto 16px auto;">
                    Bills appear here automatically after passing the 250-Member General Assembly vote, or when returned by the Executive for Senate reconsideration.
                </p>
                <button type="button" class="btn btn-outline" onclick="switchSovereignOffice('GA')">Go to General Assembly (250) →</button>
            </div>
        `;
        return;
    }

    const qIndex = bill.currentQuestionIndex || 0;
    const activeQText = SA_10_QUESTIONS[qIndex] || 'All 10 Senate Questions Completed';
    const maj = getRequiredVotes('SA', bill.majorityType);
    const answeredCount = (bill.saAnswers || []).length;

    ws.innerHTML = `
        <!-- LOWER-HOUSE TRANSMISSION CERTIFICATION STRIP -->
        <div class="surface-card" style="margin-bottom:14px; background:var(--crimson-soft); border-color:var(--crimson-border); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
                <span class="mono-pill" style="background:#FFFFFF; color:var(--crimson); border-color:var(--crimson-border);">TRANSMITTED FROM LOWER HOUSE</span>
                <strong style="margin-left:8px; color:var(--navy);">${escHtml(bill.code)}: ${escHtml(bill.title)}</strong>
            </div>
            <div style="font-family:var(--font-mono); font-size:0.76rem; font-weight:800; color:var(--crimson);">
                GA Passage: ${bill.gaVoteResult ? `${bill.gaVoteResult.yesVotes}/250 AYE` : 'Certified'} &nbsp;|&nbsp; Senate Threshold: ${maj.label}
            </div>
        </div>

        <div class="senate-scrutiny-layout">
            <!-- LEFT: 10-PILL SCRUTINY MATRIX & CLAUSE AUDIT -->
            <div class="chamber-feed-card">
                <div class="field-label" style="color:var(--crimson);">10-Point Constitutional Scrutiny Progress (${answeredCount}/10 Verified)</div>
                <div class="senate-checklist-grid">
                    ${Array.from({ length: 10 }, (_, idx) => `
                        <div class="senate-q-pill ${idx < answeredCount ? 'answered' : ''}">Q-${idx + 1} ${idx < answeredCount ? '✓' : ''}</div>
                    `).join('')}
                </div>

                <div class="field-label" style="margin-top:12px;">Clause Under Upper-House Review</div>
                <div style="background:var(--bg-subtle); border:1px solid var(--border-light); border-radius:10px; padding:12px; font-size:0.84rem; line-height:1.6; white-space:pre-wrap;">${escHtml(bill.content)}</div>

                <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${bill.id}')">View Complete A4 Dossier</button>
                </div>
            </div>

            <!-- RIGHT: SENATE REVISION PODIUM & ROLL-CALL -->
            <div class="chamber-podium-card">
                ${bill.stage === 'SA_QUESTION_HOUR' ? `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                        <span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">SENATE SCRUTINY ${qIndex + 1} OF 10</span>
                        ${isStrictDisciplineModeActive()
                            ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Mode: Min 20 Chars</span>`
                            : `<button type="button" class="btn btn-outline btn-sm" onclick="completeAllRemainingQuestionsBatch('${bill.id}', 'SA')">Verify All 10 Qs</button>`}
                    </div>
                    <div style="font-size:0.88rem; font-weight:800; color:var(--navy); margin-bottom:10px; line-height:1.45;">${escHtml(activeQText)}</div>
                    <textarea id="q-ans-input-${bill.id}" class="form-textarea" rows="4" placeholder="Enter constitutional safeguard justification before the 90 Senators..."></textarea>
                    ${isStrictDisciplineModeActive() ? '' : `
                    <div class="chip-row" style="margin:8px 0 12px 0;">
                        <button type="button" class="chip-btn" onclick="fillQuickTemplateAnswer('${bill.id}', 'Strict anti-misuse safeguards are embedded and equilibrium across the 10 modules is preserved.')">+ Senate Safeguard Affirmation</button>
                    </div>`}
                    <button type="button" class="btn btn-crimson btn-block" onclick="submitChamberQuestionAnswer('${bill.id}', 'SA')">
                        Submit Senate Scrutiny (${qIndex + 1}/10) →
                    </button>
                ` : `
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="field-label" style="margin:0;">Senate Stage: ${escHtml(bill.stage)}</span>
                        ${isStrictDisciplineModeActive()
                            ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Timer Locked</span>`
                            : `<button type="button" class="btn btn-gold btn-sm" onclick="fastForwardBillStageTimer('${bill.id}')">Skip Timer</button>`}
                    </div>
                    <div class="countdown-readout" data-bill-countdown="${bill.id}">00m : 00s</div>
                `}

                <div class="field-label" style="margin-top:14px;">Senate Deliberation Record</div>
                <div class="hansard-stream" style="max-height:220px;">
                    ${(bill.chatFeed || []).filter(m => m.wing === 'SA' || m.wing === 'EXEC').slice().reverse().map(msg => `
                        <div class="hansard-entry" style="border-left-color:var(--crimson);">
                            <div style="font-size:0.76rem; font-weight:800; color:var(--crimson);">${escHtml(msg.title)}</div>
                            <div style="font-size:0.74rem; color:var(--text-secondary);">${escHtml(msg.text)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    updateLiveChamberCountdownDOM();
}

/* ==========================================================================
   3. EXECUTIVE SECRETARIAT (CABINET DISPATCH FOLDER INTERFACE)
   ========================================================================== */
async function renderExecutiveCabinetView(container) {
    await mountViewTemplate(container, 'executive-office.html');

    document.getElementById('exec-office-switcher-mount').innerHTML = buildOfficeNavigationHeader('Executive');
    const logs = portalDB.assemblyLogs.executive || [];
    const logCountEl = document.getElementById('exec-log-count');
    if (logCountEl) logCountEl.textContent = logs.length;
    document.getElementById('exec-history-drawer-mount').innerHTML = renderOfficeHistoryDrawerHtml('Executive Cabinet Dispatch Log', logs);

    const pendingExecBills = (portalDB.parliamentBills || []).filter(
        b => b.stage.startsWith('EXEC_') || b.stage === 'CONST_TRANSFER_32M' || b.stage === 'CONST_ENACTED_24H_WAIT'
    );

    const mount = document.getElementById('exec-desks-mount');
    if (pendingExecBills.length === 0) {
        mount.innerHTML = `
            <div class="surface-card text-center" style="padding:44px 20px;">
                <span class="material-symbols-outlined" style="font-size:44px; color:var(--indigo);">workspace_premium</span>
                <h3 style="margin-top:8px; color:var(--navy);">Executive Dispatch Desk Clear</h3>
                <p class="muted-sub" style="margin-top:4px;">Bills passed by both General Assembly (250) and Special Assembly (90) arrive here for Presidential Assent.</p>
            </div>
        `;
        return;
    }

    mount.innerHTML = pendingExecBills.map(bill => {
        const isAfterJudAccept = (bill.stage === 'EXEC_ROUND_2_AFTER_JUD_ACCEPT');
        const isAfterJudRound2Reconsider = (bill.stage === 'EXEC_AFTER_JUD_ROUND2_RECONSIDER');
        const isFinalOnlyAccept = (bill.stage === 'EXEC_FINAL_ONLY_ACCEPT');
        const isTransferring = (bill.stage === 'CONST_TRANSFER_32M' || bill.stage === 'CONST_ENACTED_24H_WAIT');

        return `
            <div class="executive-dispatch-folder">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; margin-bottom:12px;">
                    <div>
                        <span class="mono-pill" style="background:var(--indigo-soft); color:var(--indigo); border-color:var(--indigo-border);">DISPATCH STAGE: ${escHtml(bill.stage)}</span>
                        <h2 class="editorial-title" style="margin-top:5px;">${escHtml(bill.code)} — ${escHtml(bill.title)}</h2>
                        <p class="muted-sub">${escHtml(bill.category)} • ${escHtml(bill.majorityType)} Majority</p>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${bill.id}')">Full A4 Bill Dossier</button>
                </div>

                <div style="background:var(--bg-subtle); border:1px solid var(--border-light); border-radius:10px; padding:14px; margin-bottom:14px; font-size:0.86rem; line-height:1.65; white-space:pre-wrap;">${escHtml(bill.content)}</div>

                ${isTransferring ? `
                    <div class="surface-card text-center" style="background:var(--emerald-soft); border-color:var(--emerald-border);">
                        <div class="field-label" style="color:var(--emerald);">
                            ${bill.stage === 'CONST_TRANSFER_32M' ? '32-Minute Constitutional Transfer in Progress' : 'Transferred to Constitution • 24-Hour Enforcement Active'}
                        </div>
                        <div class="countdown-readout" data-bill-countdown="${bill.id}" style="background:#FFFFFF;">00m : 00s</div>
                        ${isStrictDisciplineModeActive()
                            ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Timer Active</span>`
                            : `<button type="button" class="btn btn-emerald btn-sm" onclick="fastForwardBillStageTimer('${bill.id}')">Complete Timer Now</button>`}
                    </div>
                ` : isFinalOnlyAccept ? `
                    <div class="surface-card" style="background:var(--emerald-soft); border-color:var(--emerald-border);">
                        <div class="field-label" style="color:var(--emerald);">Re-Validated by 17-Judge Bench — Ready for Final Enactment Seal</div>
                        <button type="button" class="btn btn-emerald btn-block" onclick="handleExecutiveDecision('${bill.id}', 'FINAL_ACCEPT_TO_CONSTITUTION')">
                            Grant Final Executive Seal (Start 32-Min Transfer &amp; 24-Hr Enforcement)
                        </button>
                    </div>
                ` : isAfterJudAccept ? `
                    <div class="surface-card" style="background:var(--bg-subtle);">
                        <div class="field-label" style="color:var(--indigo);">Round 2 (Post-Judicial Validation) — Final Assent or Reconsideration</div>
                        <button type="button" class="btn btn-emerald btn-block" style="margin-bottom:12px;" onclick="handleExecutiveDecision('${bill.id}', 'FINAL_ACCEPT_TO_CONSTITUTION')">
                            1. Grant Final Executive Assent (Transfer to Constitution in 32 Mins)
                        </button>
                        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:8px; margin-bottom:8px;">
                            <input type="text" id="exec-reconsider-reason-${bill.id}" class="form-input" placeholder="Reason for reconsideration...">
                            <input type="text" id="exec-reconsider-changes-${bill.id}" class="form-input" placeholder="Specific changes required...">
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-gold btn-sm" onclick="handleExecutiveDecision('${bill.id}', 'RECONSIDER_SA')">Return to Special Assembly (90)</button>
                            <button type="button" class="btn btn-soft-indigo btn-sm" onclick="handleExecutiveDecision('${bill.id}', 'RECONSIDER_JUDICIARY')">Refer Back to Supreme Court (17)</button>
                        </div>
                    </div>
                ` : `
                    <div class="surface-card" style="background:var(--bg-subtle);">
                        <div class="field-label" style="color:var(--indigo);">Round 1 Executive Decision Terminal</div>
                        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
                            <button type="button" class="btn btn-emerald" style="flex:1;" onclick="handleExecutiveDecision('${bill.id}', '${isAfterJudRound2Reconsider ? 'FINAL_ACCEPT_TO_CONSTITUTION' : 'ACCEPT_TO_JUDICIARY'}')">
                                1. Grant First Assent (${isAfterJudRound2Reconsider ? 'Transfer to Constitution' : 'Refer to 17-Judge Supreme Court'})
                            </button>
                            <button type="button" class="btn btn-crimson" onclick="handleExecutiveDecision('${bill.id}', 'REJECT_BILL')">
                                2. Veto / Reject Bill
                            </button>
                        </div>
                        <div style="border-top:1px dashed var(--border-strong); padding-top:10px;">
                            <span class="field-label">Or Return for Legislative Reconsideration:</span>
                            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:8px; margin-bottom:8px;">
                                <input type="text" id="exec-reconsider-reason-${bill.id}" class="form-input" placeholder="Why is this bill being returned?">
                                <input type="text" id="exec-reconsider-changes-${bill.id}" class="form-input" placeholder="What amendments must be made?">
                            </div>
                            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                <button type="button" class="btn btn-gold btn-sm" onclick="handleExecutiveDecision('${bill.id}', 'RECONSIDER_SA')">3. Return to Special Assembly (90)</button>
                                <button type="button" class="btn btn-outline btn-sm" onclick="handleExecutiveDecision('${bill.id}', 'RECONSIDER_GA')">4. Return to General Assembly (250)</button>
                            </div>
                        </div>
                    </div>
                `}
            </div>
        `;
    }).join('');

    updateLiveChamberCountdownDOM();
}

/* ==========================================================================
   4. SUPREME COURT (17-JUDGE CONSTITUTIONAL BENCH COURTROOM INTERFACE)
   ========================================================================== */
async function renderJudiciaryCourtView(container) {
    await mountViewTemplate(container, 'judiciary-bench.html');

    document.getElementById('jud-office-switcher-mount').innerHTML = buildOfficeNavigationHeader('Judiciary');
    const logs = portalDB.assemblyLogs.judiciary || [];
    const logCountEl = document.getElementById('jud-log-count');
    if (logCountEl) logCountEl.textContent = logs.length;
    document.getElementById('jud-history-drawer-mount').innerHTML = renderOfficeHistoryDrawerHtml('17-Judge Constitutional Bench Roll', logs);

    const judBills = (portalDB.parliamentBills || []).filter(
        b => b.stage.startsWith('JUD_') || b.stage === 'JUD_DECISION_GATE'
    );

    const mount = document.getElementById('jud-courtroom-mount');
    if (judBills.length === 0) {
        mount.innerHTML = `
            <div class="surface-card text-center" style="padding:44px 20px;">
                <span class="material-symbols-outlined" style="font-size:44px; color:var(--violet);">gavel</span>
                <h3 style="margin-top:8px; color:var(--navy);">No Constitutional References Pending on the Bench</h3>
                <p class="muted-sub" style="margin-top:4px;">Bills granted First Assent by the Executive Secretariat are transmitted here for 17-Judge review.</p>
            </div>
        `;
        return;
    }

    mount.innerHTML = judBills.map(bill => {
        const qIndex = bill.currentQuestionIndex || 0;
        const activeQText = JUD_9_QUESTIONS[qIndex] || 'All 9 Legal Submissions Completed.';
        const judVote = bill.judVoteResult;
        const isForcedAccept = !!bill.execForcedJudicialAccept;
        const isJudRound2 = (bill.judRound >= 2);

        let seatsHtml = '';
        for (let i = 1; i <= 17; i++) {
            const isAye = judVote ? (i <= judVote.yesVotes) : (i <= 13);
            const label = i === 1 ? 'CJ-1' : `J-${i}`;
            seatsHtml += `<div class="judge-seat ${i === 1 ? 'chief-seat' : ''} ${isAye ? 'aye' : 'nay'}">${label}<br>${isAye ? 'AYE' : 'NAY'}</div>`;
        }

        return `
            <div class="courtroom-docket-card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; margin-bottom:12px;">
                    <div>
                        <span class="mono-pill" style="background:var(--violet-soft); color:var(--violet); border-color:var(--violet-border);">BENCH DOCKET • ${escHtml(bill.stage)}</span>
                        <h2 class="editorial-title" style="margin-top:5px;">${escHtml(bill.code)} — ${escHtml(bill.title)}</h2>
                        <p class="muted-sub">Required Threshold: ${getRequiredVotes('JUD', bill.majorityType).label}</p>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openBillDossierModal('${bill.id}')">Full A4 Dossier</button>
                </div>

                <div style="background:var(--bg-subtle); border:1px solid var(--border-light); border-radius:10px; padding:13px; margin-bottom:14px; font-size:0.85rem; line-height:1.6; white-space:pre-wrap;">${escHtml(bill.content)}</div>

                <!-- 17-JUDGE BENCH SEATING CHART -->
                <div class="surface-card" style="background:var(--bg-subtle); margin-bottom:14px;">
                    <div class="field-label" style="color:var(--violet);">17-Justice Constitutional Bench Division (CJ-1 Chief Justice + 16 Justices)</div>
                    <div class="judge-seats-grid">${seatsHtml}</div>
                </div>

                ${bill.stage === 'JUD_WAIT_1M' || bill.stage === 'JUD_VOTING_29S' ? `
                    <div class="surface-card text-center">
                        <div class="field-label" style="color:var(--violet);">
                            ${bill.stage === 'JUD_WAIT_1M' ? '1-Minute Judicial Chambers Review' : '29-Second 17-Justice Division Ballot'}
                        </div>
                        <div class="countdown-readout" data-bill-countdown="${bill.id}">00m : 00s</div>
                        ${isStrictDisciplineModeActive()
                            ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Timer Locked</span>`
                            : `<button type="button" class="btn btn-gold btn-sm" onclick="fastForwardBillStageTimer('${bill.id}')">Complete Timer Now</button>`}
                    </div>
                ` : bill.stage === 'JUD_QUESTION_HOUR' ? `
                    <div class="surface-card" style="border-color:var(--violet-border);">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                            <span class="mono-pill" style="background:var(--violet-soft); color:var(--violet);">JUDICIAL SUBMISSION ${qIndex + 1} OF 9</span>
                            ${isStrictDisciplineModeActive()
                                ? `<span class="mono-pill" style="background:var(--crimson-soft); color:var(--crimson);">Strict Mode: Min 20 Chars</span>`
                                : `<button type="button" class="btn btn-outline btn-sm" onclick="completeAllRemainingQuestionsBatch('${bill.id}', 'JUD')">Verify All 9 Qs</button>`}
                        </div>
                        <div style="font-size:0.88rem; font-weight:800; color:var(--navy); margin-bottom:8px;">${escHtml(activeQText)}</div>
                        <textarea id="q-ans-input-${bill.id}" class="form-textarea" rows="3" placeholder="Enter constitutional submission before the 17-Justice Bench..."></textarea>
                        ${isStrictDisciplineModeActive() ? '' : `
                        <div class="chip-row" style="margin:8px 0 10px 0;">
                            <button type="button" class="chip-btn" onclick="fillQuickTemplateAnswer('${bill.id}', 'Complies 100% with the Basic Structure Doctrine, Natural Justice, and Article 1 of the Sovereign Constitution.')">+ Basic Structure Affirmation</button>
                        </div>`}
                        <button type="button" class="btn btn-primary btn-block" onclick="submitChamberQuestionAnswer('${bill.id}', 'JUD')">
                            Submit Legal Argument (${qIndex + 1}/9) →
                        </button>
                    </div>
                ` : `
                    <div class="surface-card" style="background:var(--bg-subtle);">
                        <div class="field-label" style="color:var(--emerald);">
                            Bench Judgment Gate (${judVote ? judVote.yesVotes + '/17 Justices in Favour' : 'Bench Ready'})
                        </div>
                        <input type="text" id="jud-decision-note-${bill.id}" class="form-input" style="margin-bottom:10px;" placeholder="Judicial Bench observations or directive note...">

                        ${isForcedAccept ? `
                            <button type="button" class="btn btn-emerald btn-block" onclick="handleJudiciaryDecision('${bill.id}', 'JUD_ACCEPT')">
                                Grant Mandatory Bench Validation (Return to Executive)
                            </button>
                        ` : isJudRound2 ? `
                            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                <button type="button" class="btn btn-emerald" style="flex:1;" onclick="handleJudiciaryDecision('${bill.id}', 'JUD_ACCEPT')">1. Validate &amp; Return to Executive</button>
                                <button type="button" class="btn btn-gold" onclick="handleJudiciaryDecision('${bill.id}', 'JUD_RECONSIDER_TO_EXEC')">2. Return to Executive</button>
                                <button type="button" class="btn btn-crimson" onclick="handleJudiciaryDecision('${bill.id}', 'JUD_SEND_TO_GA_AMENDMENT')">3. Remand to GA for Amendment</button>
                            </div>
                        ` : `
                            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                <button type="button" class="btn btn-emerald" style="flex:1;" onclick="handleJudiciaryDecision('${bill.id}', 'JUD_ACCEPT')">1. Validate Constitutionality (Return to Executive)</button>
                                <button type="button" class="btn btn-gold" onclick="handleJudiciaryDecision('${bill.id}', 'JUD_RECONSIDER_TO_EXEC')">2. Return to Executive with Observations</button>
                            </div>
                        `}
                    </div>
                `}
            </div>
        `;
    }).join('');

    updateLiveChamberCountdownDOM();
}

/* ==========================================================================
   5. CONSTITUTIONAL BILL HISTORY ARCHIVE
   ========================================================================== */
async function renderConstitutionalHistoryArchive(container) {
    const bills = portalDB.parliamentBills || [];
    container.innerHTML = `
        <section class="view-section">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                    <span class="material-symbols-outlined">arrow_back</span> Home
                </button>
                <button type="button" class="btn btn-gold btn-sm" onclick="openNewDraftModal()">+ Introduce New Bill</button>
            </div>
            ${buildOfficeNavigationHeader('History')}
            <div class="surface-card" style="margin-bottom:14px;">
                <span class="mono-pill pill-gold">COMPLETE LEGISLATIVE ARCHIVE</span>
                <h1 class="editorial-title" style="margin-top:4px;">Constitutional Bill Lifecycle Dossiers (${bills.length})</h1>
                <p class="muted-sub">Click any bill record to open or print its complete A4 Legislative &amp; Judicial Dossier.</p>
            </div>
            ${bills.length === 0 ? `
                <div class="surface-card text-center" style="padding:38px 20px;">
                    <p class="muted-sub">No legislative bills have been introduced yet.</p>
                </div>
            ` : `
                <div style="display:grid; gap:10px;">
                    ${bills.map(b => `
                        <div class="surface-card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; cursor:pointer;"
                            onclick="openBillDossierModal('${b.id}')">
                            <div>
                                <span class="mono-pill">${escHtml(b.code)}</span>
                                <span class="mono-pill pill-gold" style="margin-left:5px;">${escHtml(b.majorityType)} Majority</span>
                                <h3 style="font-size:0.96rem; font-weight:800; color:var(--navy); margin-top:5px;">${escHtml(b.title)}</h3>
                                <div style="font-size:0.75rem; color:var(--text-secondary);">Stage: <b>${escHtml(b.stage)}</b> • Created: ${escHtml(b.createdDateStr || '')}</div>
                            </div>
                            <button type="button" class="btn btn-outline btn-sm">Open A4 Dossier →</button>
                        </div>
                    `).join('')}
                </div>
            `}
        </section>
    `;
}
