/* ==========================================================================
   js/governance/engine.js — Bicameral Parliament, Executive & Judiciary Engine
   ========================================================================== */

let activeGovernanceOffice = 'GA'; // 'Constitution' | 'GA' | 'SA' | 'Executive' | 'Judiciary' | 'History'
let activeChamberBillId = null;
let activeConstitutionCategoryFilter = 'ALL';
let constitutionSearchQuery = '';
let showChamberHistoryLog = false;

function buildOfficeNavigationHeader(activeKey) {
    const bills = (typeof portalDB !== 'undefined' && portalDB && Array.isArray(portalDB.parliamentBills)) ? portalDB.parliamentBills : [];
    const lawsLen = (typeof portalDB !== 'undefined' && portalDB && Array.isArray(portalDB.laws)) ? portalDB.laws.length : 1;
    const gaCnt = bills.filter(b => b.stage && b.stage.startsWith('GA_')).length;
    const saCnt = bills.filter(b => b.stage && b.stage.startsWith('SA_')).length;
    const exCnt = bills.filter(b => b.stage && (b.stage.startsWith('EXEC_') || b.stage === 'CONST_TRANSFER_32M')).length;
    const jdCnt = bills.filter(b => b.stage && b.stage.startsWith('JUD_')).length;

    const offices = [
        { key: 'Constitution', label: `Supreme Constitution (${lawsLen})`, cls: 'active-const', icon: 'menu_book' },
        { key: 'GA',           label: `General Assembly 250${gaCnt ? ' • ' + gaCnt : ''}`, cls: 'active-ga', icon: 'groups' },
        { key: 'SA',           label: `Special Assembly 90${saCnt ? ' • ' + saCnt : ''}`,  cls: 'active-sa', icon: 'verified_user' },
        { key: 'Executive',    label: `Executive Office${exCnt ? ' • ' + exCnt : ''}`,     cls: 'active-exec', icon: 'workspace_premium' },
        { key: 'Judiciary',    label: `Supreme Court 17${jdCnt ? ' • ' + jdCnt : ''}`,     cls: 'active-jud',  icon: 'gavel' },
        { key: 'History',      label: `Bill Archive (${bills.length})`,                    cls: 'active-hist', icon: 'history_edu' }
    ];

    return `
        <div class="office-switcher-ribbon">
            ${offices.map(o => `
                <button type="button" class="office-tab-pill ${o.key === activeKey ? o.cls : ''}"
                    onclick="switchSovereignOffice('${o.key}')">
                    <span class="material-symbols-outlined" style="font-size:16px;">${o.icon}</span>
                    <span>${o.label}</span>
                </button>
            `).join('')}
        </div>
    `;
}

function switchSovereignOffice(officeKey) {
    showChamberHistoryLog = false;
    activeGovernanceOffice = officeKey;
    if (officeKey === 'Constitution') {
        renderTab('constitution');
    } else {
        renderTab('governance');
    }
}

function toggleOfficeLogDrawer() {
    showChamberHistoryLog = !showChamberHistoryLog;
    renderTab('governance', true);
}

function getRequiredVotes(chamber, majorityType) {
    if (chamber === 'GA') {
        if (majorityType === 'Exceptional') return { req: 230, total: 250, label: 'Exceptional Majority (230/250)' };
        if (majorityType === 'Special')     return { req: 190, total: 250, label: 'Special Majority (190/250)' };
        return { req: 126, total: 250, label: 'General Majority (126/250)' };
    }
    if (chamber === 'SA') {
        if (majorityType === 'Exceptional') return { req: 78, total: 90, label: 'Exceptional Majority (78/90)' };
        if (majorityType === 'Special')     return { req: 60, total: 90, label: 'Special Majority (60/90)' };
        return { req: 40, total: 90, label: 'General Majority (40/90)' };
    }
    if (chamber === 'JUD') {
        if (majorityType === 'Exceptional') return { req: 15, total: 17, label: 'Exceptional Bench Majority (15/17)' };
        if (majorityType === 'Special')     return { req: 12, total: 17, label: 'Special Bench Majority (12/17)' };
        return { req: 9,  total: 17, label: 'Simple Bench Majority (9/17)' };
    }
    return { req: 1, total: 1, label: 'Majority' };
}

function appendBillTimeline(bill, wing, actionTitle, detailText) {
    const nowStr = new Date().toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    });
    if (!Array.isArray(bill.timeline)) bill.timeline = [];
    bill.timeline.push({ time: nowStr, timestamp: Date.now(), wing, actionTitle, detailText });

    if (!Array.isArray(bill.chatFeed)) bill.chatFeed = [];
    const senderMap = {
        GA: 'General Assembly Speaker (250 House)',
        SA: 'Special Assembly Chair (90 Senate)',
        EXEC: 'Executive Cabinet Secretariat',
        JUD: 'Chief Justice (17-Judge Bench)',
        CONST: 'Supreme Constitutional Chancery'
    };
    bill.chatFeed.push({
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        time: nowStr,
        wing,
        sender: senderMap[wing] || 'Constitutional Chancery',
        title: actionTitle,
        text: detailText
    });

    const logEntry = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        billId: bill.id,
        billCode: bill.code,
        billTitle: bill.title,
        time: nowStr,
        wing,
        actionTitle,
        detailText
    };
    if (wing === 'GA') portalDB.assemblyLogs.general.unshift(logEntry);
    if (wing === 'SA') portalDB.assemblyLogs.special.unshift(logEntry);
    if (wing === 'EXEC') portalDB.assemblyLogs.executive.unshift(logEntry);
    if (wing === 'JUD') portalDB.assemblyLogs.judiciary.unshift(logEntry);
    portalDB.assemblyLogs.constitutionalHistory.unshift(logEntry);
}

function openNewDraftModal(amendLawId = '') {
    const amendInput = document.getElementById('law-target-amend-id');
    const catEl = document.getElementById('law-category');
    const majEl = document.getElementById('law-majority-type');
    const codeEl = document.getElementById('law-code');
    const titleEl = document.getElementById('law-title');
    const contentEl = document.getElementById('law-content');
    const modalTitle = document.getElementById('law-modal-title');
    if (!catEl) return;

    amendInput.value = amendLawId || '';
    if (amendLawId) {
        const existing = (portalDB.laws || []).find(l => l.id === amendLawId);
        if (existing) {
            catEl.value = 'Constitutional Amendment';
            majEl.value = 'Special';
            codeEl.value = existing.code + ' (Amendment)';
            titleEl.value = existing.title;
            contentEl.value = existing.content;
            if (modalTitle) modalTitle.textContent = `Propose Constitutional Amendment to ${existing.code}`;
        }
    } else {
        catEl.value = 'New Constitutional Article';
        majEl.value = 'General';
        codeEl.value = `Article ${(portalDB.laws || []).length + 1} • Part I`;
        titleEl.value = '';
        contentEl.value = '';
        if (modalTitle) modalTitle.textContent = 'Introduce Legislative Draft to General Assembly (250)';
    }
    openOverlay('law-editor-overlay');
}

function openAmendmentSelectorModal() {
    if (!portalDB.laws || portalDB.laws.length === 0) {
        showToast('No existing Constitutional Article to amend. Introduce a New Draft first.');
        return;
    }
    if (portalDB.laws.length === 1) {
        openNewDraftModal(portalDB.laws[0].id);
        return;
    }
    const listTxt = portalDB.laws.map((l, i) => `${i + 1}. ${l.code || 'Art'} — ${l.title}`).join('\n');
    const pick = window.prompt(`Select Article number to amend (1–${portalDB.laws.length}):\n\n${listTxt}`, '1');
    if (pick === null) return;
    const idx = (parseInt(pick, 10) || 1) - 1;
    const chosen = portalDB.laws[Math.max(0, Math.min(portalDB.laws.length - 1, idx))];
    if (chosen) openNewDraftModal(chosen.id);
}

function submitDraftToGeneralAssembly() {
    const amendId = document.getElementById('law-target-amend-id').value.trim();
    const category = document.getElementById('law-category').value;
    const majorityType = document.getElementById('law-majority-type').value;
    const code = document.getElementById('law-code').value.trim() || `Article ${(portalDB.laws || []).length + 1}`;
    const title = document.getElementById('law-title').value.trim();
    const content = document.getElementById('law-content').value.trim();

    if (!title || !content) {
        showToast('Please enter both the Official Heading and Detailed Provisions.');
        return;
    }

    const nowMs = Date.now();
    const newBill = {
        id: 'bill_' + nowMs,
        amendTargetId: amendId || null,
        category,
        majorityType,
        code,
        title,
        content,
        createdAt: nowMs,
        createdDateStr: getRealTodayStr(),
        stage: 'GA_READING_3M',
        stageStartedAt: nowMs,
        stageEndsAt: nowMs + (180 * 1000),
        currentQuestionIndex: 0,
        gaAnswers: [],
        saAnswers: [],
        judAnswers: [],
        gaVoteResult: null,
        saVoteResult: null,
        judVoteResult: null,
        execRound: 1,
        judRound: 1,
        execReconsiderFromJudiciary: false,
        execForcedJudicialAccept: false,
        reconsiderHistory: [],
        remarks: [],
        chatFeed: [],
        timeline: [],
        transferCompletesAt: null,
        enforcedAt: null
    };

    const majInfo = getRequiredVotes('GA', majorityType);
    appendBillTimeline(
        newBill,
        'GA',
        'Draft Introduced on General Assembly Floor (250 Members)',
        `Category: ${category} | Code: ${code} | Required: ${majInfo.label}. 3-Minute Floor Reading Timer started.`
    );

    portalDB.parliamentBills.unshift(newBill);
    activeChamberBillId = newBill.id;
    activeGovernanceOffice = 'GA';

    saveDB(false);
    closeOverlay('law-editor-overlay');
    renderTab('governance');
    showToast('Draft Introduced in General Assembly (250)');
}

function simulateHouseVote(chamber, majorityType, answersList) {
    const maj = getRequiredVotes(chamber, majorityType);
    const totalMembers = maj.total;
    const reqVotes = maj.req;

    const validAnswers = (answersList || []).filter(a => a && a.answer && a.answer.trim().length >= 2).length;
    const totalExpected = chamber === 'GA' ? 25 : (chamber === 'SA' ? 10 : 9);
    const completionRatio = Math.min(1, validAnswers / Math.max(1, totalExpected));

    let yesVotes = 0;
    if (completionRatio >= 0.8) {
        const surplus = Math.floor((totalMembers - reqVotes) * (0.45 + (Math.random() * 0.45)));
        yesVotes = Math.min(totalMembers, reqVotes + Math.max(2, surplus));
    } else {
        yesVotes = Math.max(10, Math.floor(reqVotes * 0.72));
    }
    const noVotes = totalMembers - yesVotes;
    const passed = yesVotes >= reqVotes;

    return {
        chamber,
        totalMembers,
        reqVotes,
        yesVotes,
        noVotes,
        passed,
        majorityLabel: maj.label,
        votedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    };
}

function checkParliamentTimersTick() {
    if (!portalDB.parliamentBills || portalDB.parliamentBills.length === 0) return;
    const nowMs = Date.now();
    let stateChanged = false;

    portalDB.parliamentBills.forEach(bill => {
        if (bill.stage === 'GA_READING_3M' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            bill.stage = 'GA_QUESTION_HOUR';
            bill.currentQuestionIndex = 0;
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = null;
            appendBillTimeline(bill, 'GA', 'General Assembly Question Hour Opened (25 Questions)', '3-Minute Floor Reading completed.');
            stateChanged = true;
        } else if (bill.stage === 'GA_PRE_VOTE_1M' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            bill.stage = 'GA_VOTING_29S';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (29 * 1000);
            appendBillTimeline(bill, 'GA', 'General Assembly Division Voting Started (29s)', '250 Members casting electronic ballots.');
            stateChanged = true;
        } else if (bill.stage === 'GA_VOTING_29S' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            const voteRes = simulateHouseVote('GA', bill.majorityType, bill.gaAnswers);
            bill.gaVoteResult = voteRes;
            bill.stage = 'GA_RESULT_32S';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (32 * 1000);
            appendBillTimeline(bill, 'GA', `General Assembly Vote: ${voteRes.passed ? 'PASSED' : 'FAILED'} (${voteRes.yesVotes}/${voteRes.totalMembers})`, `Required: ${voteRes.majorityLabel}.`);
            playTacticalSound(voteRes.passed ? 'fanfare' : 'tick');
            stateChanged = true;
        } else if (bill.stage === 'GA_RESULT_32S' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            if (bill.gaVoteResult && bill.gaVoteResult.passed) {
                bill.stage = 'SA_READING_3M';
                bill.stageStartedAt = nowMs;
                bill.stageEndsAt = nowMs + (180 * 1000);
                bill.currentQuestionIndex = 0;
                appendBillTimeline(bill, 'SA', 'Transmitted to Special Assembly Senate (90 Members)', '3-Minute Upper-House Reading Timer started.');
            } else {
                bill.stage = 'GA_FAILED';
                bill.stageEndsAt = null;
            }
            stateChanged = true;
        } else if (bill.stage === 'SA_READING_3M' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            bill.stage = 'SA_QUESTION_HOUR';
            bill.currentQuestionIndex = 0;
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = null;
            appendBillTimeline(bill, 'SA', 'Special Assembly Scrutiny Started (10 Questions)', 'Upper-House constitutional review opened.');
            stateChanged = true;
        } else if (bill.stage === 'SA_PRE_VOTE_1M' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            bill.stage = 'SA_VOTING_29S';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (29 * 1000);
            appendBillTimeline(bill, 'SA', 'Special Assembly Roll-Call Vote Started (29s)', '90 Senators casting ballots.');
            stateChanged = true;
        } else if (bill.stage === 'SA_VOTING_29S' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            const voteRes = simulateHouseVote('SA', bill.majorityType, bill.saAnswers);
            bill.saVoteResult = voteRes;
            bill.stage = 'SA_RESULT_32S';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (32 * 1000);
            appendBillTimeline(bill, 'SA', `Special Assembly Vote: ${voteRes.passed ? 'PASSED' : 'FAILED'} (${voteRes.yesVotes}/${voteRes.totalMembers})`, `Required: ${voteRes.majorityLabel}.`);
            playTacticalSound(voteRes.passed ? 'fanfare' : 'tick');
            stateChanged = true;
        } else if (bill.stage === 'SA_RESULT_32S' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            if (bill.saVoteResult && bill.saVoteResult.passed) {
                bill.stage = 'EXEC_ROUND_1';
                bill.execRound = 1;
                bill.stageStartedAt = nowMs;
                bill.stageEndsAt = null;
                appendBillTimeline(bill, 'EXEC', 'Dispatched to Executive Secretariat Desk (Round 1)', 'Awaiting Executive Assent, Veto, or Reconsideration.');
            } else {
                bill.stage = 'SA_FAILED';
                bill.stageEndsAt = null;
            }
            stateChanged = true;
        } else if (bill.stage === 'JUD_WAIT_1M' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            bill.stage = 'JUD_QUESTION_HOUR';
            bill.currentQuestionIndex = 0;
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = null;
            appendBillTimeline(bill, 'JUD', '17-Judge Constitutional Bench Hearing Opened (9 Questions)', 'Judicial scrutiny started.');
            stateChanged = true;
        } else if (bill.stage === 'JUD_VOTING_29S' && bill.stageEndsAt && nowMs >= bill.stageEndsAt) {
            const voteRes = simulateHouseVote('JUD', bill.majorityType, bill.judAnswers);
            bill.judVoteResult = voteRes;
            bill.stage = 'JUD_DECISION_GATE';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = null;
            appendBillTimeline(bill, 'JUD', `17-Judge Bench Vote: ${voteRes.yesVotes}/17 Justices in Favour`, 'Ready for Formal Judicial Order.');
            playTacticalSound('fanfare');
            stateChanged = true;
        } else if (bill.stage === 'CONST_TRANSFER_32M' && bill.transferCompletesAt && nowMs >= bill.transferCompletesAt) {
            finalizeBillTransferToConstitution(bill);
            stateChanged = true;
        } else if (bill.stage === 'CONST_ENACTED_24H_WAIT' && bill.enforcedAt && nowMs >= bill.enforcedAt) {
            bill.stage = 'CONST_ENFORCED_PERMANENT';
            const lawObj = (portalDB.laws || []).find(l => l.billId === bill.id || l.id === bill.enactedLawId);
            if (lawObj) lawObj.status = 'SUPREME LAW • ENACTED & ENFORCED';
            appendBillTimeline(bill, 'CONST', 'Law Permanently Enforced Across Sovereign Mandate (24h Completed)', 'Active permanent enforcement.');
            stateChanged = true;
        }
    });

    updateLiveChamberCountdownDOM();

    if (stateChanged) {
        saveDB(false);
        const activeEl = document.activeElement;
        const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');
        if (!isTyping && (currentTab === 'governance' || currentTab === 'constitution')) {
            renderTab(currentTab, true);
        }
    }
}

function updateLiveChamberCountdownDOM() {
    const nowMs = Date.now();
    document.querySelectorAll('[data-bill-countdown]').forEach(el => {
        const billId = el.getAttribute('data-bill-countdown');
        const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
        if (!bill) return;
        let targetMs = bill.stageEndsAt;
        if (bill.stage === 'CONST_TRANSFER_32M') targetMs = bill.transferCompletesAt;
        if (bill.stage === 'CONST_ENACTED_24H_WAIT') targetMs = bill.enforcedAt;

        if (targetMs && targetMs > nowMs) {
            const remSec = Math.ceil((targetMs - nowMs) / 1000);
            const h = Math.floor(remSec / 3600);
            const m = Math.floor((remSec % 3600) / 60);
            const s = remSec % 60;
            el.textContent = h > 0
                ? `${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`
                : `${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`;
        } else {
            el.textContent = '00m : 00s';
        }
    });
}

function isStrictDisciplineModeActive() {
    return Boolean(portalDB && portalDB.settings && portalDB.settings.strictMode);
}

async function toggleStrictDisciplineMode() {
    if (!portalDB.settings) portalDB.settings = { strictMode: false, activePreset: 'upsc_default' };
    if (portalDB.settings.strictMode) {
        // Turning OFF requires Security Key (if registered) or explicit confirmation + reason
        if (typeof verifySecurityKeyAgainstCloud === 'function' && typeof sovereignAuthState !== 'undefined' && sovereignAuthState && sovereignAuthState.registered) {
            const enteredKey = window.prompt('Security Check: Enter your 12-character Sovereign Security Key to turn Strict Discipline Mode OFF:', '');
            if (!enteredKey) return;
            const res = await verifySecurityKeyAgainstCloud(enteredKey);
            if (!res.ok) {
                showToast('Strict Mode remains ON: ' + (res.error || 'Invalid Security Key'));
                return;
            }
        } else {
            const reason = window.prompt('Enter a genuine reason (min 10 chars) to turn Strict Discipline Mode OFF:', '');
            if (!reason || reason.trim().length < 10) {
                showToast('Strict Mode remains ON — valid reason required.');
                return;
            }
        }
    }
    portalDB.settings.strictMode = !portalDB.settings.strictMode;
    saveDB(false);
    showToast(portalDB.settings.strictMode
        ? 'Strict Discipline Mode ON — Skip Timer, Check All & JSON Import locked!'
        : 'Strict Discipline Mode OFF — Standard mode active');
    if (currentTab === 'features') renderToolsHubView();
    else if (currentTab === 'governance') renderTab('governance', true);
}

function fastForwardBillStageTimer(billId) {
    if (isStrictDisciplineModeActive()) {
        showToast('Strict Discipline Mode Active: Skipping chamber timers is disabled.');
        return;
    }
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;
    const nowMs = Date.now() - 1000;
    if (bill.stageEndsAt) bill.stageEndsAt = nowMs;
    if (bill.transferCompletesAt && bill.stage === 'CONST_TRANSFER_32M') bill.transferCompletesAt = nowMs;
    if (bill.enforcedAt && bill.stage === 'CONST_ENACTED_24H_WAIT') bill.enforcedAt = nowMs;
    checkParliamentTimersTick();
    renderTab(currentTab, true);
    showToast('Stage Timer Completed');
}

function submitChamberQuestionAnswer(billId, chamber) {
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;
    const inputEl = document.getElementById(`q-ans-input-${billId}`);
    const ansText = inputEl ? inputEl.value.trim() : '';
    if (!ansText) {
        showToast('Please enter a response to the question.');
        return;
    }
    if (isStrictDisciplineModeActive() && ansText.length < 20) {
        showToast('Strict Mode requires a thoughtful justification (at least 20 characters).');
        return;
    }

    const nowMs = Date.now();
    if (chamber === 'GA') {
        const qIndex = bill.currentQuestionIndex || 0;
        const qText = GA_25_QUESTIONS[qIndex] || `Question ${qIndex + 1}`;
        bill.gaAnswers.push({ qNum: qIndex + 1, question: qText, answer: ansText, time: new Date().toLocaleTimeString() });
        appendBillTimeline(bill, 'GA', `GA Question ${qIndex + 1}/25 Answered`, `Q: ${qText}\nA: ${ansText}`);
        if (qIndex + 1 < GA_25_QUESTIONS.length) {
            bill.currentQuestionIndex = qIndex + 1;
        } else {
            bill.stage = 'GA_PRE_VOTE_1M';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (60 * 1000);
            appendBillTimeline(bill, 'GA', 'All 25 GA Questions Completed', '1-Minute Pre-Voting Deliberation Timer started.');
        }
    } else if (chamber === 'SA') {
        const qIndex = bill.currentQuestionIndex || 0;
        const qText = SA_10_QUESTIONS[qIndex] || `Question ${qIndex + 1}`;
        bill.saAnswers.push({ qNum: qIndex + 1, question: qText, answer: ansText, time: new Date().toLocaleTimeString() });
        appendBillTimeline(bill, 'SA', `Senate Question ${qIndex + 1}/10 Answered`, `Q: ${qText}\nA: ${ansText}`);
        if (qIndex + 1 < SA_10_QUESTIONS.length) {
            bill.currentQuestionIndex = qIndex + 1;
        } else {
            bill.stage = 'SA_PRE_VOTE_1M';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (60 * 1000);
            appendBillTimeline(bill, 'SA', 'All 10 Senate Questions Completed', '1-Minute Pre-Voting Timer started.');
        }
    } else if (chamber === 'JUD') {
        const qIndex = bill.currentQuestionIndex || 0;
        const qText = JUD_9_QUESTIONS[qIndex] || `Legal Question ${qIndex + 1}`;
        bill.judAnswers.push({ qNum: qIndex + 1, question: qText, answer: ansText, time: new Date().toLocaleTimeString() });
        appendBillTimeline(bill, 'JUD', `Bench Question ${qIndex + 1}/9 Answered`, `Q: ${qText}\nA: ${ansText}`);
        if (qIndex + 1 < JUD_9_QUESTIONS.length) {
            bill.currentQuestionIndex = qIndex + 1;
        } else {
            bill.stage = 'JUD_VOTING_29S';
            bill.stageStartedAt = nowMs;
            bill.stageEndsAt = nowMs + (29 * 1000);
            appendBillTimeline(bill, 'JUD', 'All 9 Judicial Questions Completed', '17-Judge Bench Voting (29s) initiated.');
        }
    }

    playTacticalSound('tick');
    saveDB(false);
    renderTab(currentTab, true);
}

function fillQuickTemplateAnswer(billId, templateText) {
    const inputEl = document.getElementById(`q-ans-input-${billId}`);
    if (inputEl) {
        inputEl.value = templateText;
        inputEl.focus();
    }
}

function completeAllRemainingQuestionsBatch(billId, chamber) {
    if (isStrictDisciplineModeActive()) {
        showToast('Strict Discipline Mode Active: Batch-verifying questions is disabled. Answer thoughtfully one by one.');
        return;
    }
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;
    const nowMs = Date.now();

    if (chamber === 'GA') {
        for (let i = bill.currentQuestionIndex || 0; i < GA_25_QUESTIONS.length; i++) {
            bill.gaAnswers.push({
                qNum: i + 1,
                question: GA_25_QUESTIONS[i],
                answer: 'Affirmed: Essential for Sovereign Discipline, sustainable daily execution, and aligned with the Universal Mandate Standard.',
                time: new Date().toLocaleTimeString()
            });
        }
        bill.stage = 'GA_PRE_VOTE_1M';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (60 * 1000);
        appendBillTimeline(bill, 'GA', 'All 25 General Assembly Questions Verified', '1-Minute Pre-Voting Timer started.');
    } else if (chamber === 'SA') {
        for (let i = bill.currentQuestionIndex || 0; i < SA_10_QUESTIONS.length; i++) {
            bill.saAnswers.push({
                qNum: i + 1,
                question: SA_10_QUESTIONS[i],
                answer: 'Senate Affirmation: Anti-misuse safeguards verified and constitutional placement confirmed.',
                time: new Date().toLocaleTimeString()
            });
        }
        bill.stage = 'SA_PRE_VOTE_1M';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (60 * 1000);
        appendBillTimeline(bill, 'SA', 'All 10 Special Assembly Questions Verified', '1-Minute Pre-Voting Timer started.');
    } else if (chamber === 'JUD') {
        for (let i = bill.currentQuestionIndex || 0; i < JUD_9_QUESTIONS.length; i++) {
            bill.judAnswers.push({
                qNum: i + 1,
                question: JUD_9_QUESTIONS[i],
                answer: 'Judicial Submission: Complies with Basic Structure Doctrine, Natural Justice, and Article 1.',
                time: new Date().toLocaleTimeString()
            });
        }
        bill.stage = 'JUD_VOTING_29S';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (29 * 1000);
        appendBillTimeline(bill, 'JUD', 'All 9 Constitutional Bench Questions Verified', '29-Second 17-Judge Bench Voting started.');
    }

    playTacticalSound('tick');
    saveDB(false);
    renderTab(currentTab, true);
    showToast('All Questions Answered & Verified');
}

function addChamberFloorRemark(billId, wing) {
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;
    const remInput = document.getElementById(`chamber-remark-input-${billId}`);
    const text = remInput ? remInput.value.trim() : '';
    if (!text) {
        showToast('Enter a floor remark first.');
        return;
    }
    bill.remarks.push({ wing, text, time: new Date().toLocaleTimeString() });
    appendBillTimeline(bill, wing, `Floor Remark Recorded (${wing})`, text);
    if (remInput) remInput.value = '';
    saveDB(false);
    renderTab(currentTab, true);
}

function updateBillTextDuringReconsideration(billId) {
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;
    const newTitle = document.getElementById(`reconsider-edit-title-${billId}`)?.value.trim();
    const newContent = document.getElementById(`reconsider-edit-content-${billId}`)?.value.trim();
    if (newTitle) bill.title = newTitle;
    if (newContent) bill.content = newContent;
    appendBillTimeline(bill, 'GA', 'Draft Text Amended Under Reconsideration Directive', `Updated Heading: ${bill.title}`);
    saveDB(false);
    showToast('Amended Draft Text Saved');
}

function handleExecutiveDecision(billId, actionType) {
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;

    const reasonTxt = document.getElementById(`exec-reconsider-reason-${billId}`)?.value.trim() || '';
    const changesTxt = document.getElementById(`exec-reconsider-changes-${billId}`)?.value.trim() || '';
    const nowMs = Date.now();

    if (actionType === 'ACCEPT_TO_JUDICIARY') {
        bill.stage = 'JUD_WAIT_1M';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (60 * 1000);
        bill.currentQuestionIndex = 0;
        if (bill.execReconsiderFromJudiciary) bill.execForcedJudicialAccept = true;
        appendBillTimeline(bill, 'EXEC', 'Executive First Assent Granted → Referred to 17-Judge Supreme Court', 'Forwarded for 1-Minute Chambers Review and 9 Legal Questions.');
        activeGovernanceOffice = 'Judiciary';
        saveDB(false);
        renderTab('governance');
        showToast('Referred to 17-Judge Supreme Court');
        return;
    }

    if (actionType === 'FINAL_ACCEPT_TO_CONSTITUTION') {
        bill.stage = 'CONST_TRANSFER_32M';
        bill.stageStartedAt = nowMs;
        bill.transferCompletesAt = nowMs + (32 * 60 * 1000);
        bill.enforcedAt = nowMs + (24 * 60 * 60 * 1000);
        appendBillTimeline(bill, 'EXEC', 'Executive Final Enactment Seal Granted', '32-Minute Transfer to Supreme Constitution initiated; 24-Hour Enforcement scheduled.');
        playTacticalSound('fanfare');
        saveDB(false);
        renderTab('governance', true);
        showToast('Final Executive Seal Granted • 32-Min Transfer Active');
        return;
    }

    if (actionType === 'REJECT_BILL') {
        bill.stage = 'EXEC_REJECTED';
        bill.stageEndsAt = null;
        appendBillTimeline(bill, 'EXEC', 'Bill Vetoed / Rejected by Executive Secretariat', `Reason: ${reasonTxt || 'Executive Veto Exercised.'}`);
        saveDB(false);
        renderTab('governance', true);
        showToast('Bill Rejected by Executive Office');
        return;
    }

    if (!reasonTxt || !changesTxt) {
        showToast('Please specify both Reason and Required Changes for reconsideration.');
        return;
    }

    bill.reconsiderHistory.push({
        by: 'Executive Secretariat',
        target: actionType,
        reason: reasonTxt,
        requiredChanges: changesTxt,
        time: new Date().toLocaleString()
    });

    if (actionType === 'RECONSIDER_SA') {
        bill.stage = 'SA_READING_3M';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (180 * 1000);
        bill.currentQuestionIndex = 0;
        bill.saAnswers = [];
        appendBillTimeline(bill, 'EXEC', 'Returned to Special Assembly (90) for Reconsideration', `Reason: ${reasonTxt} | Changes: ${changesTxt}`);
        activeGovernanceOffice = 'SA';
    } else if (actionType === 'RECONSIDER_GA') {
        bill.stage = 'GA_READING_3M';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (180 * 1000);
        bill.currentQuestionIndex = 0;
        bill.gaAnswers = [];
        bill.saAnswers = [];
        appendBillTimeline(bill, 'EXEC', 'Returned to General Assembly (250) for Reconsideration', `Reason: ${reasonTxt} | Changes: ${changesTxt}`);
        activeGovernanceOffice = 'GA';
    } else if (actionType === 'RECONSIDER_JUDICIARY') {
        bill.stage = 'JUD_WAIT_1M';
        bill.judRound = 2;
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (60 * 1000);
        bill.currentQuestionIndex = 0;
        bill.judAnswers = [];
        appendBillTimeline(bill, 'EXEC', 'Referred Back to 17-Judge Supreme Court for Review', `Reason: ${reasonTxt} | Review Points: ${changesTxt}`);
        activeGovernanceOffice = 'Judiciary';
    }
    saveDB(false);
    renderTab('governance');
}

function handleJudiciaryDecision(billId, actionType) {
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) return;
    const noteTxt = document.getElementById(`jud-decision-note-${billId}`)?.value.trim() || '';
    const nowMs = Date.now();

    if (actionType === 'JUD_ACCEPT') {
        bill.stage = (bill.judRound >= 2) ? 'EXEC_FINAL_ONLY_ACCEPT' : 'EXEC_ROUND_2_AFTER_JUD_ACCEPT';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = null;
        appendBillTimeline(
            bill,
            'JUD',
            '17-Judge Constitutional Bench Validated Bill',
            `Constitutional Validity Confirmed (${bill.judVoteResult ? bill.judVoteResult.yesVotes + '/17 Justices' : 'Bench Majority'}). Returned to Executive for Final Seal.${noteTxt ? ' Note: ' + noteTxt : ''}`
        );
        activeGovernanceOffice = 'Executive';
        playTacticalSound('fanfare');
        saveDB(false);
        renderTab('governance');
        showToast('Supreme Court Validated • Returned to Executive');
        return;
    }

    if (actionType === 'JUD_RECONSIDER_TO_EXEC') {
        if (!noteTxt) {
            showToast('Enter Judicial Bench Observations before returning to Executive.');
            return;
        }
        bill.reconsiderHistory.push({
            by: '17-Judge Constitutional Bench',
            target: 'Executive Secretariat',
            reason: noteTxt,
            requiredChanges: 'Review constitutional observations',
            time: new Date().toLocaleString()
        });
        if (bill.judRound >= 2) {
            bill.stage = 'EXEC_AFTER_JUD_ROUND2_RECONSIDER';
        } else {
            bill.stage = 'EXEC_ROUND_1';
            bill.execReconsiderFromJudiciary = true;
        }
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = null;
        appendBillTimeline(bill, 'JUD', '17-Judge Bench Returned Bill to Executive for Reconsideration', `Observations: ${noteTxt}`);
        activeGovernanceOffice = 'Executive';
        saveDB(false);
        renderTab('governance');
        return;
    }

    if (actionType === 'JUD_SEND_TO_GA_AMENDMENT') {
        if (!noteTxt) {
            showToast('Specify the required Constitutional Amendment.');
            return;
        }
        bill.reconsiderHistory.push({
            by: '17-Judge Constitutional Bench',
            target: 'General Assembly (Full Amendment)',
            reason: noteTxt,
            requiredChanges: 'Mandatory Legislative Amendment in General Assembly',
            time: new Date().toLocaleString()
        });
        bill.stage = 'GA_READING_3M';
        bill.stageStartedAt = nowMs;
        bill.stageEndsAt = nowMs + (180 * 1000);
        bill.currentQuestionIndex = 0;
        bill.gaAnswers = [];
        bill.saAnswers = [];
        bill.judAnswers = [];
        bill.execRound = 1;
        bill.judRound = 1;
        bill.execReconsiderFromJudiciary = false;
        bill.execForcedJudicialAccept = false;
        appendBillTimeline(bill, 'JUD', '17-Judge Bench Remanded Bill to General Assembly for Amendment', `Directive: ${noteTxt}`);
        activeGovernanceOffice = 'GA';
        saveDB(false);
        renderTab('governance');
    }
}

function finalizeBillTransferToConstitution(bill) {
    const nowMs = Date.now();
    if (!bill.enforcedAt) bill.enforcedAt = nowMs + (24 * 60 * 60 * 1000);
    const isAlreadyEnforced = nowMs >= bill.enforcedAt;
    bill.stage = isAlreadyEnforced ? 'CONST_ENFORCED_PERMANENT' : 'CONST_ENACTED_24H_WAIT';

    const statusStr = isAlreadyEnforced
        ? `SUPREME LAW • ENACTED & ENFORCED (${bill.majorityType.toUpperCase()} MAJORITY)`
        : `ENACTED • ENFORCEMENT IN 24 HOURS (${bill.majorityType.toUpperCase()} MAJORITY)`;

    if (bill.category === 'Repeal / Delete Article' && bill.amendTargetId) {
        portalDB.laws = portalDB.laws.filter(l => l.id !== bill.amendTargetId);
        appendBillTimeline(bill, 'CONST', 'Target Constitutional Article Officially Repealed', 'Repealed via Exceptional Majority.');
    } else if (bill.amendTargetId) {
        const idx = portalDB.laws.findIndex(l => l.id === bill.amendTargetId);
        if (idx !== -1) {
            portalDB.laws[idx] = {
                ...portalDB.laws[idx],
                category: bill.category,
                code: bill.code,
                title: bill.title,
                content: bill.content,
                status: statusStr,
                date: getRealTodayStr(),
                billId: bill.id,
                enactedAt: nowMs,
                enforcedAt: bill.enforcedAt
            };
            bill.enactedLawId = portalDB.laws[idx].id;
        }
        appendBillTimeline(bill, 'CONST', 'Constitutional Amendment Codified in Constitution', '32-Minute Transfer completed.');
    } else {
        const existingLaw = portalDB.laws.find(l => l.billId === bill.id);
        if (!existingLaw) {
            const newLawId = 'law_' + nowMs;
            bill.enactedLawId = newLawId;
            portalDB.laws.unshift({
                id: newLawId,
                billId: bill.id,
                wing: 'Constitution',
                category: bill.category,
                majorityType: bill.majorityType,
                code: bill.code,
                title: bill.title,
                status: statusStr,
                date: getRealTodayStr(),
                enactedAt: nowMs,
                enforcedAt: bill.enforcedAt,
                content: bill.content
            });
        }
        appendBillTimeline(bill, 'CONST', 'New Law Enshrined in Supreme Constitution', '24-Hour Enforcement Timer active.');
    }
    playTacticalSound('fanfare');
    saveDB(false);
}

function openBillDossierModal(billId) {
    const bill = (portalDB.parliamentBills || []).find(b => b.id === billId);
    if (!bill) {
        showToast('Bill Dossier not found.');
        return;
    }
    const container = document.getElementById('bill-dossier-container');
    const gaVote = bill.gaVoteResult;
    const saVote = bill.saVoteResult;
    const judVote = bill.judVoteResult;

    container.innerHTML = `
        <div class="a4-paper">
            <div class="a4-header">
                <img src="assets/state-emblem-india.svg" alt="Official Emblem" style="width:46px; height:46px; object-fit:contain; margin-bottom:6px;">
                <div class="mono-pill pill-gold">UNIVERSAL SOVEREIGN CONSTITUTION • OFFICIAL BILL LIFECYCLE DOSSIER</div>
                <h1>${escHtml(bill.title)}</h1>
                <p style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px; font-weight:700;">
                    ${escHtml(bill.code)} &nbsp;•&nbsp; ${escHtml(bill.category)} &nbsp;•&nbsp; ${escHtml(bill.majorityType)} Majority &nbsp;•&nbsp; Stage: <span style="color:var(--emerald);">${escHtml(bill.stage)}</span>
                </p>
            </div>

            <div style="margin-bottom:16px; padding:14px; background:var(--bg-subtle); border:1px solid var(--border-strong); border-radius:10px;">
                <div class="field-label">Full Legislative Provision Text</div>
                <div class="a4-content">${escHtml(bill.content)}</div>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:10px; margin-bottom:16px;">
                <div style="border:1px solid var(--emerald-border); border-radius:10px; padding:10px; background:var(--emerald-soft);">
                    <div class="field-label" style="color:var(--emerald);">1. General Assembly (250)</div>
                    <div style="font-weight:800;">${gaVote ? `${gaVote.passed ? 'PASSED' : 'FAILED'} (${gaVote.yesVotes}/${gaVote.totalMembers})` : 'Pending Vote'}</div>
                    <div style="font-size:0.72rem; color:var(--text-secondary);">Questions Answered: ${(bill.gaAnswers || []).length}/25</div>
                </div>
                <div style="border:1px solid var(--crimson-border); border-radius:10px; padding:10px; background:var(--crimson-soft);">
                    <div class="field-label" style="color:var(--crimson);">2. Special Assembly (90)</div>
                    <div style="font-weight:800;">${saVote ? `${saVote.passed ? 'PASSED' : 'FAILED'} (${saVote.yesVotes}/${saVote.totalMembers})` : 'Pending Vote'}</div>
                    <div style="font-size:0.72rem; color:var(--text-secondary);">Questions Answered: ${(bill.saAnswers || []).length}/10</div>
                </div>
                <div style="border:1px solid var(--violet-border); border-radius:10px; padding:10px; background:var(--violet-soft);">
                    <div class="field-label" style="color:var(--violet);">3. 17-Judge Supreme Court</div>
                    <div style="font-weight:800;">${judVote ? `VALIDATED (${judVote.yesVotes}/17)` : 'Pending Bench'}</div>
                    <div style="font-size:0.72rem; color:var(--text-secondary);">Legal Submissions: ${(bill.judAnswers || []).length}/9</div>
                </div>
            </div>

            <div style="margin-bottom:16px;">
                <div class="field-label" style="border-bottom:1px solid var(--border-strong); padding-bottom:4px; margin-bottom:8px;">Chronological Passage &amp; Enactment Log</div>
                ${(bill.timeline || []).map((t, idx) => `
                    <div style="font-size:0.78rem; padding:7px 10px; border-left:3px solid var(--navy); background:var(--bg-subtle); margin-bottom:6px; border-radius:0 7px 7px 0;">
                        <div style="display:flex; justify-content:space-between; font-weight:800; color:var(--navy);">
                            <span>${idx + 1}. [${escHtml(t.wing)}] ${escHtml(t.actionTitle)}</span>
                            <span style="font-size:0.7rem; color:var(--text-muted);">${escHtml(t.time)}</span>
                        </div>
                        <div style="color:var(--text-secondary); margin-top:2px; white-space:pre-wrap;">${escHtml(t.detailText)}</div>
                    </div>
                `).join('')}
            </div>

            <div class="a4-footer">
                <div>
                    <div style="font-family:var(--font-mono); font-size:0.76rem; font-weight:800; color:var(--navy);">Official Chancery Seal: UNIV-CONST-${escHtml(bill.id.slice(-6))}</div>
                    <div style="font-size:0.7rem; color:var(--text-secondary);">Verified by Bicameral Parliament, Executive Secretariat &amp; 17-Judge Bench</div>
                </div>
                <div style="text-align:center; border-top:1px solid var(--navy); padding-top:4px; min-width:170px; font-family:var(--font-editorial); font-style:italic; font-size:0.95rem; color:var(--navy);">
                    Sovereign Chancery Seal<br>
                    <span style="font-family:var(--font-sans); font-size:0.65rem; font-style:normal; color:var(--text-secondary);">Universal Mandate Portal</span>
                </div>
            </div>
        </div>
    `;
    openOverlay('bill-dossier-overlay');
}
