/* ==========================================================================
   js/views/answer-writing-board.js — Study Module #10 Answer Writing
   Multi-Question Word/Marks Entry & Monthly Answer Writing View Board
   ========================================================================== */

let awBoardYear = new Date().getFullYear();
let awBoardMonth = new Date().getMonth();
let awBoardPendingOnly = false;

function toggleAwBoardPendingFilter() {
    awBoardPendingOnly = !awBoardPendingOnly;
    renderAnswerWritingBoardContent();
}

function getQuestionPaperDisplay(q) {
    if (!q || !q.paper) return '';
    if (q.paper === 'Custom Paper') {
        const cp = (q.customPaper || '').trim();
        return cp ? `Custom: ${cp}` : 'Custom Paper';
    }
    return q.paper;
}

function isQuestionPaperValid(q) {
    if (!q || !q.paper) return false;
    if (q.paper === 'Custom Paper') {
        return Boolean(q.customPaper && q.customPaper.trim().length > 0);
    }
    return true;
}

function areAllAnswerPapersSelected(aw) {
    if (!aw || !Array.isArray(aw.questions) || aw.questions.length === 0) return true;
    return aw.questions.every(isQuestionPaperValid);
}

function ensureAnswerWritingQuestionsCount(aw, count) {
    const target = Math.max(0, Math.min(15, parseInt(count, 10) || 0));
    if (!Array.isArray(aw.questions)) aw.questions = [];
    while (aw.questions.length < target) {
        aw.questions.push({
            qNo: aw.questions.length + 1,
            paper: '',
            customPaper: '',
            questionText: '',
            wordLimit: '250',
            maxMarks: '15',
            obtainedMarks: '',
            evaluatedAt: ''
        });
    }
    if (aw.questions.length > target) {
        aw.questions = aw.questions.slice(0, target);
    }
    aw.questions.forEach((q, idx) => {
        q.qNo = idx + 1;
        if (q.paper === undefined) q.paper = '';
        if (q.customPaper === undefined) q.customPaper = '';
        if (q.questionText === undefined) q.questionText = '';
    });
    aw.questionCount = target;
    return aw;
}

function syncAnswerWritingCompletionFromPapers(rep, dateStr) {
    if (!rep || !rep.answerWriting) return;
    const qs = rep.answerWriting.questions || [];
    const allPapersOk = qs.length > 0 && areAllAnswerPapersSelected(rep.answerWriting);
    rep.answerWriting.completed = allPapersOk;
    rep.checks['aw_writing'] = allPapersOk;
    const isV84 = Boolean(dateStr && typeof SCHEMA_V8_4_EFFECTIVE_DATE === 'string' && dateStr >= SCHEMA_V8_4_EFFECTIVE_DATE);
    const awWeight = isV84 ? 8 : (dateStr && typeof SCHEMA_V8_EFFECTIVE_DATE === 'string' && dateStr < SCHEMA_V8_EFFECTIVE_DATE ? 10 : 8);
    rep.checks['unit_11_answer'] = isV84
        ? (allPapersOk && Boolean(rep.checks['aw_summary']))
        : (allPapersOk && Boolean(rep.checks['aw_interview']));
    if (typeof recordActivityTimestamp === 'function') {
        const paperSummary = qs.map(q => getQuestionPaperDisplay(q)).filter(Boolean).join(', ');
        recordActivityTimestamp(
            rep,
            'aw_writing',
            'unit_11_answer',
            isV84 ? 'Answer Writing & Summary Writing' : 'Answer Writing + Interview',
            `Answer Writing (${qs.length} Qs${paperSummary ? ' • ' + paperSummary : ''})`,
            allPapersOk ? awWeight : 0,
            allPapersOk
        );
    }
}

function setAnswerWritingQuestionCount(dateStr, countVal, isModal) {
    if (typeof guardTodayOnlyEdit === 'function' && !guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const count = Math.max(0, Math.min(15, parseInt(countVal, 10) || 0));
    ensureAnswerWritingQuestionsCount(rep.answerWriting, count);
    if (count > 0) {
        syncAnswerWritingCompletionFromPapers(rep, dateStr);
        if (!areAllAnswerPapersSelected(rep.answerWriting)) {
            showToast('Select mandatory UPSC Paper (or Custom Paper) for each question to credit +8%!');
        }
    } else {
        rep.answerWriting.completed = false;
        rep.checks['aw_writing'] = false;
        rep.checks['unit_11_answer'] = false;
        if (typeof recordActivityTimestamp === 'function') {
            recordActivityTimestamp(rep, 'aw_writing', 'unit_11_answer', 'Answer Writing + Interview', 'Answer Writing', 0, false);
        }
    }
    rep.updatedAt = new Date().toISOString();
    playTacticalSound('tick');
    saveDB(false);
    renderDailyReportPage(getActiveReportContainer(isModal), dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
}

function updateAnswerWritingQuestionField(dateStr, qIdx, field, val, isModal = false, rerenderReport = false) {
    if (field === 'obtainedMarks') {
        if (typeof isAnswerMarksEditable === 'function' && !isAnswerMarksEditable(dateStr)) {
            showToast('15-Day Marks Entry Window Closed: Obtained Marks can only be entered within 15 days of submission.');
            return;
        }
    } else {
        // Paper, Custom Paper, Question Text, Word Limit & Max Marks are strictly Today-only (24h lock)
        if (typeof guardTodayOnlyEdit === 'function' && !guardTodayOnlyEdit(dateStr)) return;
    }
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const prevPct = calculateReportPercentage(dateStr);
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    if (!rep.answerWriting.questions[qIdx]) return;

    let cleanVal = val;
    if (field === 'obtainedMarks' && String(val).trim() !== '') {
        const maxM = parseFloat(rep.answerWriting.questions[qIdx].maxMarks) || 100;
        let num = parseFloat(val);
        if (isNaN(num) || num < 0) num = 0;
        if (num > maxM) {
            num = maxM;
            showToast(`Obtained Marks cannot exceed Total Marks (${maxM}). Clamped to ${maxM}.`);
        }
        cleanVal = String(num);
        rep.answerWriting.questions[qIdx].evaluatedAt = getRealTodayStr();
    }
    rep.answerWriting.questions[qIdx][field] = cleanVal;

    if (field === 'paper' || field === 'customPaper') {
        syncAnswerWritingCompletionFromPapers(rep, dateStr);
    }
    rep.updatedAt = new Date().toISOString();
    saveDB(false);
    updateAnswerWritingSummaryPillDOM(dateStr);

    if (rerenderReport && typeof renderDailyReportPage === 'function') {
        const container = getActiveReportContainer(isModal);
        if (container) {
            renderDailyReportPage(container, dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
        }
    } else if ((field === 'paper' || field === 'customPaper') && typeof refreshReportDOMSurgically === 'function') {
        refreshReportDOMSurgically(dateStr, isModal, calculateReportPercentage(dateStr) - prevPct);
    }
}

function saveAnswerWritingTopic(dateStr, text) {
    if (typeof guardTodayOnlyEdit === 'function' && !guardTodayOnlyEdit(dateStr)) return;
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    rep.answerWriting.topic = text;
    rep.unitNotes['unit_11_answer'] = text;
    saveDB(false);
}

function updateAnswerWritingSummaryPillDOM(dateStr) {
    const rep = portalDB.reports[dateStr];
    if (!rep || !rep.answerWriting) return;
    const qs = rep.answerWriting.questions || [];
    let totMax = 0, totObt = 0, evalCount = 0;
    qs.forEach(q => {
        const mx = parseFloat(q.maxMarks) || 0;
        const ob = parseFloat(q.obtainedMarks);
        if (!isNaN(ob) && String(q.obtainedMarks).trim() !== '') {
            totMax += mx;
            totObt += ob;
            evalCount++;
        }
    });
    document.querySelectorAll(`[data-aw-summary="${dateStr}"]`).forEach(el => {
        if (qs.length === 0) {
            el.textContent = 'Select number of questions practiced';
        } else if (evalCount === 0) {
            el.textContent = `${qs.length} Question(s) Logged • Marks Pending Evaluation`;
        } else {
            el.textContent = `${evalCount}/${qs.length} Evaluated • Marks: ${Math.round(totObt * 100) / 100} / ${totMax}`;
        }
    });
}

function shiftAnswerWritingBoardMonth(delta) {
    awBoardMonth += delta;
    if (awBoardMonth < 0) { awBoardMonth = 11; awBoardYear--; }
    if (awBoardMonth > 11) { awBoardMonth = 0; awBoardYear++; }
    renderAnswerWritingBoardContent();
}

function openAnswerWritingBoardModal(yearOverride, monthOverride) {
    awBoardYear = typeof yearOverride === 'number' ? yearOverride : calYear;
    awBoardMonth = typeof monthOverride === 'number' ? monthOverride : calMonth;
    renderAnswerWritingBoardContent();
    openOverlay('answer-writing-board-overlay');
}

function updateBoardQuestionMarks(dateStr, qIdx, field, val) {
    updateAnswerWritingQuestionField(dateStr, qIdx, field, val);
    // Update KPI strip live if open
    const kpiBox = document.getElementById('aw-board-kpis-mount');
    if (kpiBox) {
        const stats = computeMonthlyAnswerWritingStats(awBoardYear, awBoardMonth);
        kpiBox.innerHTML = buildAnswerWritingKpisHtml(stats);
    }
}

function computeMonthlyAnswerWritingStats(year, month) {
    const ym = `${year}-${String(month + 1).padStart(2, '0')}`;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let writingDays = 0, totalQs = 0, evaluatedQs = 0, totalWords = 0, sumObt = 0, sumMax = 0;
    const entries = [];

    for (let d = 1; d <= daysInMonth; d++) {
        const ds = `${ym}-${String(d).padStart(2, '0')}`;
        const rep = portalDB.reports[ds];
        if (!rep) continue;
        const aw = ensureReportStructure(rep).answerWriting;
        const isChecked = rep.checks && rep.checks['unit_11_answer'];
        if (isChecked || aw.completed || aw.questionCount > 0 || (aw.topic && aw.topic.trim())) {
            writingDays++;
            const qs = aw.questions || [];
            totalQs += qs.length;
            qs.forEach(q => {
                totalWords += parseInt(q.wordLimit, 10) || 0;
                const ob = parseFloat(q.obtainedMarks);
                const mx = parseFloat(q.maxMarks) || 0;
                if (!isNaN(ob) && String(q.obtainedMarks).trim() !== '') {
                    evaluatedQs++;
                    sumObt += ob;
                    sumMax += mx;
                }
            });
            entries.push({ dateStr: ds, aw });
        }
    }

    const avgAccuracy = sumMax > 0 ? Math.round((sumObt / sumMax) * 1000) / 10 : null;
    return { ym, writingDays, totalQs, evaluatedQs, totalWords, sumObt: Math.round(sumObt * 100) / 100, sumMax, avgAccuracy, entries };
}

function buildAnswerWritingKpisHtml(stats) {
    return `
        <div class="stats-kpi-card">
            <div class="k-val">${stats.writingDays} Days</div>
            <div class="k-lbl">Answer Writing Days</div>
        </div>
        <div class="stats-kpi-card">
            <div class="k-val">${stats.totalQs} Qs</div>
            <div class="k-lbl">Total Questions (${stats.totalWords.toLocaleString()} Words)</div>
        </div>
        <div class="stats-kpi-card">
            <div class="k-val" style="color:var(--blue);">${stats.evaluatedQs} / ${stats.totalQs}</div>
            <div class="k-lbl">Evaluated Questions</div>
        </div>
        <div class="stats-kpi-card">
            <div class="k-val" style="color:var(--emerald);">${stats.avgAccuracy !== null ? `${stats.sumObt}/${stats.sumMax} (${stats.avgAccuracy}%)` : 'Pending Marks'}</div>
            <div class="k-lbl">Obtained / Max Marks</div>
        </div>
    `;
}

function renderAnswerWritingBoardContent() {
    const mount = document.getElementById('answer-writing-board-container');
    if (!mount) return;
    const monthLabel = `${MONTH_NAMES[awBoardMonth]} ${awBoardYear}`;
    const stats = computeMonthlyAnswerWritingStats(awBoardYear, awBoardMonth);

    mount.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="month-arrow-btn" onclick="shiftAnswerWritingBoardMonth(-1)">&#8592;</button>
                <strong style="font-size:1.02rem; color:var(--navy); min-width:155px; text-align:center;">${escHtml(monthLabel)}</strong>
                <button type="button" class="month-arrow-btn" onclick="shiftAnswerWritingBoardMonth(1)">&#8594;</button>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <button type="button" class="btn ${awBoardPendingOnly ? 'btn-gold' : 'btn-outline'} btn-sm" onclick="toggleAwBoardPendingFilter()">
                    ${awBoardPendingOnly ? 'Showing Pending Marks Only ✓' : 'Filter: Pending Marks Only'}
                </button>
                <span class="mono-pill pill-emerald">Obtained Marks Entry: 15-Day Window • Word Limit &amp; Max Marks Locked After 24h</span>
                <button type="button" class="btn btn-primary btn-sm" onclick="closeOverlay('answer-writing-board-overlay'); openTodayDailyReport();">
                    + Today's Answer Writing
                </button>
            </div>
        </div>

        <div class="stats-kpi-grid" id="aw-board-kpis-mount">
            ${buildAnswerWritingKpisHtml(stats)}
        </div>

        ${(() => {
            const accVals = [];
            const accLabels = [];
            stats.entries.forEach(ent => {
                const qs = ent.aw.questions || [];
                let o = 0, m = 0;
                qs.forEach(q => {
                    const ob = parseFloat(q.obtainedMarks);
                    const mx = parseFloat(q.maxMarks) || 0;
                    if (!isNaN(ob) && String(q.obtainedMarks).trim() !== '' && mx > 0) { o += ob; m += mx; }
                });
                if (m > 0) {
                    accVals.push(Math.round((o / m) * 100));
                    accLabels.push(formatShortDate(ent.dateStr));
                }
            });
            if (accVals.length > 0 && typeof buildStockMarketSVG === 'function') {
                return `
                <div class="surface-card" style="margin-bottom:14px; padding:12px 14px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <span style="font-size:0.78rem; font-weight:800; color:var(--navy);">Monthly Answer Writing Accuracy Trend (%)</span>
                        <span class="mono-pill pill-emerald">${accVals.length} Evaluated Days</span>
                    </div>
                    ${buildStockMarketSVG(accVals, accLabels, '#059669', 'rgba(5, 150, 105, 0.12)', '%')}
                </div>`;
            }
            return '';
        })()}

        ${stats.entries.length === 0 ? `
            <div class="surface-card text-center" style="padding:36px 20px;">
                <span class="material-symbols-outlined" style="font-size:40px; color:var(--text-muted);">edit_note</span>
                <h3 style="margin-top:8px; color:var(--navy);">No Answer Writing Sessions Logged in ${escHtml(monthLabel)}</h3>
                <p class="muted-sub" style="margin-top:4px;">Select questions &amp; word limits under Study Module 03 (Answer Writing + Interview) in Daily Report to track marks here.</p>
            </div>
        ` : `
            <div class="data-table-wrap">
                <table class="clean-data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Subject / Topic</th>
                            <th>Q#</th>
                            <th>UPSC Paper *</th>
                            <th>Question (Optional)</th>
                            <th>Word Limit</th>
                            <th>Max Marks</th>
                            <th>Obtained Marks (Live Entry)</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${stats.entries.filter(ent => {
                            if (!awBoardPendingOnly) return true;
                            const qs = ent.aw.questions || [];
                            return qs.some(q => String(q.obtainedMarks || '').trim() === '');
                        }).map(ent => {
                            const qs = ent.aw.questions && ent.aw.questions.length > 0
                                ? ent.aw.questions
                                : [{ qNo: 1, paper: '', customPaper: '', questionText: '', wordLimit: '250', maxMarks: '15', obtainedMarks: '' }];
                            const isTodayRow = (typeof isDateEditableTodayOnly === 'function') ? isDateEditableTodayOnly(ent.dateStr) : (ent.dateStr === TODAY_STR);
                            const marksWin = (typeof getAnswerMarksWindowInfo === 'function') ? getAnswerMarksWindowInfo(ent.dateStr) : { editable: true, daysLeft: 15 };
                            const papersList = (typeof UPSC_ANSWER_PAPERS !== 'undefined') ? UPSC_ANSWER_PAPERS : [];
                            return qs.map((q, qIdx) => {
                                const hasMarks = String(q.obtainedMarks).trim() !== '' && !isNaN(parseFloat(q.obtainedMarks));
                                const pct = (hasMarks && parseFloat(q.maxMarks) > 0)
                                    ? Math.round((parseFloat(q.obtainedMarks) / parseFloat(q.maxMarks)) * 100)
                                    : null;
                                const paperValid = isQuestionPaperValid(q);
                                return `
                                    <tr>
                                        ${qIdx === 0 ? `<td rowspan="${qs.length}" style="font-weight:800; color:var(--navy); white-space:nowrap;">${formatDisplayDate(ent.dateStr)}</td>` : ''}
                                        ${qIdx === 0 ? `<td rowspan="${qs.length}" style="max-width:190px;">${escHtml(ent.aw.topic || 'General Answer Practice')}</td>` : ''}
                                        <td><span class="mono-pill">Q${q.qNo || (qIdx + 1)}</span></td>
                                        <td style="min-width:190px;">
                                            <select class="form-select" style="padding:5px 8px; border-color:${paperValid ? 'var(--border-strong)' : 'var(--crimson)'};" ${!isTodayRow ? 'disabled title="Locked after 24h"' : ''}
                                                onchange="updateBoardQuestionMarks('${ent.dateStr}', ${qIdx}, 'paper', this.value); if(this.value==='Custom Paper' || '${escHtml(q.paper || '')}'==='Custom Paper') renderAnswerWritingBoardContent();">
                                                <option value="">Select Paper *</option>
                                                ${papersList.map(p => `<option value="${escHtml(p.value)}" ${q.paper === p.value ? 'selected' : ''}>${escHtml(p.label)}</option>`).join('')}
                                            </select>
                                            ${q.paper === 'Custom Paper' ? `
                                                <input type="text" class="form-input" style="margin-top:5px; padding:4px 8px; font-size:0.75rem; border-color:${(q.customPaper || '').trim() ? 'var(--border-strong)' : 'var(--crimson)'};"
                                                    ${!isTodayRow ? 'disabled' : ''} placeholder="Custom Paper / Topic *"
                                                    value="${escHtml(q.customPaper || '')}"
                                                    oninput="updateBoardQuestionMarks('${ent.dateStr}', ${qIdx}, 'customPaper', this.value)">` : ''}
                                        </td>
                                        <td style="min-width:180px;">
                                            <input type="text" class="form-input" style="padding:5px 8px; font-size:0.76rem;" ${!isTodayRow ? 'disabled title="Locked after 24h"' : ''}
                                                placeholder="Question text (optional)..."
                                                value="${escHtml(q.questionText || '')}"
                                                oninput="updateBoardQuestionMarks('${ent.dateStr}', ${qIdx}, 'questionText', this.value)">
                                        </td>
                                        <td>
                                            <input type="number" min="20" step="10" class="form-input" style="width:84px; padding:5px 8px;" ${!isTodayRow ? 'disabled title="Locked after 24h"' : ''}
                                                value="${escHtml(q.wordLimit || '250')}"
                                                oninput="updateBoardQuestionMarks('${ent.dateStr}', ${qIdx}, 'wordLimit', this.value)">
                                        </td>
                                        <td>
                                            <input type="number" min="1" step="0.5" class="form-input" style="width:78px; padding:5px 8px;" ${!isTodayRow ? 'disabled title="Locked after 24h"' : ''}
                                                value="${escHtml(q.maxMarks || '15')}"
                                                oninput="updateBoardQuestionMarks('${ent.dateStr}', ${qIdx}, 'maxMarks', this.value)">
                                        </td>
                                        <td>
                                            <input type="number" min="0" max="${escHtml(q.maxMarks || '15')}" step="0.25" class="form-input" style="width:100px; padding:5px 8px; border-color:${hasMarks ? 'var(--emerald)' : 'var(--gold-bright)'};"
                                                ${!marksWin.editable ? 'disabled title="15-Day Marks Window Closed"' : ''}
                                                placeholder="${marksWin.editable ? 'Enter Marks' : 'Locked'}"
                                                value="${escHtml(q.obtainedMarks !== undefined ? q.obtainedMarks : '')}"
                                                oninput="updateBoardQuestionMarks('${ent.dateStr}', ${qIdx}, 'obtainedMarks', this.value)">
                                        </td>
                                        <td>
                                            ${hasMarks
                                                ? `<span class="mono-pill pill-emerald">${q.obtainedMarks} / ${q.maxMarks} (${pct}%)</span>`
                                                : (marksWin.editable
                                                    ? `<span class="mono-pill pill-gold">Pending (${marksWin.daysLeft}d left)</span>`
                                                    : `<span class="mono-pill pill-crimson">15d Window Closed</span>`)}
                                        </td>
                                    </tr>
                                `;
                            }).join('');
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `}
    `;
}
