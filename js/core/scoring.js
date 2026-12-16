/* ==========================================================================
   js/core/scoring.js — Exact 100.00% Weightage Engine, Zero-Penalty Screen
   Telemetry, Mandatory Compliance System (Science + Parcham + 33% Min) & Stars
   ========================================================================== */

function getMeditationEarnedWeight(minutesStr) {
    if (minutesStr === '' || minutesStr === null || minutesStr === undefined) return 0;
    const m = parseFloat(minutesStr);
    if (isNaN(m) || m <= 0) return 0;
    if (m >= 20) return 4.0;
    if (m >= 15) return 3.0;
    if (m >= 10) return 2.0;
    if (m >= 5)  return 1.0;
    return 0;
}

function getBoxingEarnedInfo(minutesStr) {
    if (minutesStr === '' || minutesStr === null || minutesStr === undefined) {
        return { weight: 0, silverStar: 0 };
    }
    const m = parseFloat(minutesStr);
    if (isNaN(m) || m <= 0) return { weight: 0, silverStar: 0 };
    if (m >= 40) return { weight: 5.0, silverStar: 1 };
    if (m >= 20) return { weight: 5.0, silverStar: 0 };
    if (m >= 15) return { weight: 3.75, silverStar: 0 };
    if (m >= 10) return { weight: 2.5, silverStar: 0 };
    if (m >= 5)  return { weight: 1.25, silverStar: 0 };
    return { weight: 0, silverStar: 0 };
}

/* Running Weightage: 3+ KM = 5.0% Full (2 KM = 3.5%, 1 KM = 2.0%) */
function getRunningCapEarnedWeight(rep) {
    if (!rep) return 0;
    const rd = rep.runningData || {};
    const kmVal = rd.runKm !== '' && rd.runKm !== undefined ? rd.runKm : rd.totalRunDistanceKm;
    const km = parseFloat(kmVal);
    if (!isNaN(km) && km > 0) {
        if (km >= 3) return 5.0;
        if (km >= 2) return 3.5;
        if (km >= 1) return 2.0;
        return 0;
    }
    if (rd.runningCapTier === '5KM_PLUS' || rd.runningCapTier === '4KM' || rd.runningCapTier === '3KM') return 5.0;
    return rep.checks && rep.checks['ex_running'] ? 5.0 : 0;
}

function getExerciseSubItemEarnedWeight(rep, sub) {
    if (!rep) return 0;
    if (sub.id === 'ex_running') return getRunningCapEarnedWeight(rep);
    if (sub.id === 'ex_meditation') {
        if (rep.meditationMinutes !== undefined && rep.meditationMinutes !== '') {
            return getMeditationEarnedWeight(rep.meditationMinutes);
        }
        return rep.checks && rep.checks['ex_meditation'] ? sub.weight : 0;
    }
    if (sub.id === 'ex_boxing') {
        if (rep.boxingMinutes !== undefined && rep.boxingMinutes !== '') {
            return getBoxingEarnedInfo(rep.boxingMinutes).weight;
        }
        return rep.checks && rep.checks['ex_boxing'] ? sub.weight : 0;
    }
    if (sub.id === 'ex_self_control') {
        return getSelfControlEarnedWeight(rep);
    }
    return rep.checks && rep.checks[sub.id] ? sub.weight : 0;
}

function isLegacyUnitCompleted(rep, unitId) {
    const c = rep.checks || {};
    if (unitId === 'unit_2_science') return Boolean(c['sci_lecture'] || c['sci_notes']);
    if (unitId === 'unit_3_math') return Boolean(c['math_lec_1'] || c['math_prac_1']);
    if (unitId === 'unit_4_reasoning') return Boolean(c['reas_lecture']);
    if (unitId === 'unit_5_ncert') return Boolean(c['ncert_lecture']);
    if (unitId === 'unit_6_english') return Boolean(c['eng_lecture']);
    if (unitId === 'unit_7_cap') return Boolean(c['cap_lec_1']);
    if (unitId === 'unit_8_p2i') return Boolean(c['p2i_lec_1']);
    if (unitId === 'unit_9_parcham') return Boolean(rep.parchamTierChoice);
    return false;
}

function getUnitEarnedPercentage(report, unit) {
    if (!report || !unit) return 0;
    const rep = ensureReportStructure(report);

    if (unit.type === 'exercise_complex') {
        let sum = 0;
        (unit.subItems || []).forEach(s => { sum += getExerciseSubItemEarnedWeight(rep, s); });
        return Math.min(unit.weight, Math.round(sum * 100) / 100);
    }

    if (unit.type === 'direct_topic') {
        if (rep.checks[unit.id] === true) return unit.weight;
        if (rep.checks[unit.id] === false) return 0;
        if (isLegacyUnitCompleted(rep, unit.id)) return unit.weight;
        return 0;
    }

    if (unit.type === 'objective_split') {
        if (rep.checks[unit.id] === true) {
            const anySubExplicit = [...(unit.primaryItems || []), ...(unit.mainItems || [])].some(i => rep.checks[i.id] !== undefined);
            if (!anySubExplicit) return unit.weight;
        }
        let sum = 0;
        (unit.primaryItems || []).forEach(i => { if (rep.checks[i.id]) sum += i.weight; });
        (unit.mainItems || []).forEach(i => { if (rep.checks[i.id]) sum += i.weight; });
        return Math.min(unit.weight, Math.round(sum * 100) / 100);
    }

    if (unit.type === 'subitems_checklist' || unit.type === 'subitems_with_topics') {
        let sum = 0;
        (unit.subItems || []).forEach(s => { if (rep.checks[s.id]) sum += s.weight; });
        if (sum === 0 && rep.checks[unit.id] === true) {
            const anySubExplicit = (unit.subItems || []).some(s => rep.checks[s.id] !== undefined);
            if (!anySubExplicit) return unit.weight;
        }
        return Math.min(unit.weight, Math.round(sum * 100) / 100);
    }

    if (unit.type === 'day_schedule_dual') {
        const anyChecked = (unit.subItems || []).some(s => rep.checks[s.id] === true) || rep.checks[unit.id] === true;
        return anyChecked ? unit.weight : 0;
    }

    if (unit.type === 'math_science_combo') {
        let sum = 0;
        const maCfg = unit.mathAptitude || { weight: 8.0, items: [] };
        const maDone = (maCfg.items || []).some(s => rep.checks[s.id] === true) || rep.checks['unit_math_aptitude'] === true;
        if (maDone) sum += (maCfg.weight || 8.0);

        const sciCfg = unit.scienceItem || { id: 'sci_general', weight: 7.0 };
        const sciDone = rep.checks[sciCfg.id] === true
            || (rep.checks[sciCfg.id] === undefined && (rep.checks['unit_2_science'] === true || isLegacyUnitCompleted(rep, 'unit_2_science')));
        if (sciDone) sum += (sciCfg.weight || 7.0);

        return Math.min(unit.weight, Math.round(sum * 100) / 100);
    }

    if (unit.type === 'answer_writing') {
        const aw = rep.answerWriting || {};
        if (Array.isArray(unit.subItems) && unit.subItems.length > 0) {
            let sum = 0;
            const writingSub = unit.subItems.find(s => s.id === 'aw_writing');
            const interviewSub = unit.subItems.find(s => s.id === 'aw_interview');
            if (writingSub && (rep.checks['aw_writing'] === true || aw.completed === true)) {
                sum += writingSub.weight;
            }
            if (interviewSub && rep.checks['aw_interview'] === true) {
                sum += interviewSub.weight;
            }
            if (sum === 0 && rep.checks[unit.id] === true && rep.checks['aw_writing'] === undefined && rep.checks['aw_interview'] === undefined) {
                return unit.weight;
            }
            return Math.min(unit.weight, Math.round(sum * 100) / 100);
        }
        if (rep.checks[unit.id] === true || aw.completed === true) return unit.weight;
        return 0;
    }

    return rep.checks[unit.id] ? unit.weight : 0;
}

/* Screen Time Penalty System Abolished — Always 0% Deduction */
function calculateMobileScreenPenalty() {
    return 0;
}

function getSelfControlEarnedWeight(rep) {
    const scWeight = typeof SELF_CONTROL_WEIGHT === 'number' ? SELF_CONTROL_WEIGHT : 1.0;
    return (rep && rep.bioAudit && rep.bioAudit.selfControl === 'YES') ? scWeight : 0;
}

function calculateRawReportPercentage(dateStr) {
    const report = portalDB.reports[dateStr];
    if (!report) return 0;
    const rep = ensureReportStructure(report);

    let total = 0;
    getActiveMandateSchema().forEach(unit => {
        total += getUnitEarnedPercentage(rep, unit);
    });
    return Math.min(100, Math.round(total * 100) / 100);
}

function calculateReportPercentage(dateStr) {
    return calculateRawReportPercentage(dateStr);
}

/* ==========================================================================
   MANDATORY COMPLIANCE ENGINE (3 Requirements:
   1. EX. Exercise & Health (Min 10% out of 15% — Incl. Boxing 5% & Self Control 1% Mandatory)
   2. 02. StudyIQ P2I Class (25% Mandatory — Floor Rule)
   3. Minimum Daily Passing Score: 40% [39% = FAIL, 40%+ = PASS])
   ========================================================================== */
function evaluateMandatoryCompliance(dateStr) {
    const scorePct = calculateReportPercentage(dateStr);
    const rep = portalDB.reports[dateStr] ? ensureReportStructure(portalDB.reports[dateStr]) : createBlankReport('');
    const schema = getActiveMandateSchema();
    const minThreshold = typeof MINIMUM_PASSING_SCORE === 'number' ? MINIMUM_PASSING_SCORE : 40;
    const minExWeight = typeof MANDATORY_EXERCISE_MIN_WEIGHT === 'number' ? MANDATORY_EXERCISE_MIN_WEIGHT : 10.0;

    const unitStatuses = [];

    // 1. Mandatory Exercise & Health (Min 10% out of 15%, including Mandatory Boxing 5% & Self Control 1%)
    const exUnit = schema.find(u => u.type === 'exercise_complex');
    if (exUnit) {
        const exEarned = getUnitEarnedPercentage(rep, exUnit);
        const exReq = typeof exUnit.mandatoryMinWeight === 'number' ? exUnit.mandatoryMinWeight : minExWeight;
        const boxEarned = getExerciseSubItemEarnedWeight(rep, { id: 'ex_boxing', weight: 5.0 });
        const boxingDone = boxEarned >= 4.99;
        const selfCtrlDone = Boolean(rep.bioAudit && rep.bioAudit.selfControl === 'YES');
        const exDone = (exEarned >= (exReq - 0.01)) && boxingDone && selfCtrlDone;
        const pendingParts = [];
        if (!boxingDone) pendingParts.push('Boxing 5% Pending');
        if (!selfCtrlDone) pendingParts.push('Self Control 1% Pending');
        unitStatuses.push({
            id: exUnit.id,
            num: 'EX',
            label: `EX. Exercise (Min ${exReq}% • Boxing 5% • Self Control 1%)`,
            codeLabel: 'EX',
            title: pendingParts.length > 0
                ? `Exercise & Health (${exEarned}% / Min ${exReq}% • ${pendingParts.join(', ')})`
                : `Exercise & Health (${exEarned}% / Min ${exReq}% • Boxing ✓ • Self Control ✓)`,
            slot: `Min ${exReq}% Incl. Boxing 5% & Self Control 1%`,
            weight: exReq,
            done: exDone
        });
    }

    // 2. Mandatory Study Modules (StudyIQ P2I Class 25%)
    schema.filter(u => u.mandatory && u.type !== 'exercise_complex').forEach(u => {
        const earned = getUnitEarnedPercentage(rep, u);
        const done = earned >= (u.weight - 0.02);
        unitStatuses.push({
            id: u.id,
            num: u.mandatoryNum || u.number || u.codeLabel,
            label: `${u.codeLabel}. ${u.title}`,
            codeLabel: u.codeLabel,
            title: u.title,
            slot: u.mandatorySlot || 'Daily Mandatory',
            weight: u.weight,
            done
        });
    });

    const missingUnits = unitStatuses.filter(u => !u.done);
    const allMandatoryUnitsDone = missingUnits.length === 0;
    const min40Met = scorePct >= minThreshold;
    const isFrozen = Boolean(portalDB.streakFreezes && portalDB.streakFreezes[dateStr]);
    const isDayPassed = min40Met && allMandatoryUnitsDone;

    return {
        scorePct,
        minThreshold,
        min40Met,
        min33Met: min40Met, // backward-compatible alias
        unitStatuses,
        missingUnits,
        allMandatoryUnitsDone,
        isFrozen,
        isDayPassed,
        completedReqCount: unitStatuses.filter(u => u.done).length + (min40Met ? 1 : 0),
        totalReqCount: unitStatuses.length + 1
    };
}

function getDayBoxingSilverStar(dateStr) {
    const rep = portalDB.reports[dateStr];
    if (!rep) return 0;
    return getBoxingEarnedInfo(rep.boxingMinutes).silverStar;
}

function calculateTotalSilverStars() {
    let s = 0;
    Object.keys(portalDB.reports || {}).forEach(ds => {
        s += getDayBoxingSilverStar(ds);
    });
    return s;
}

function hasDayBeenTouched(dateStr) {
    const rep = portalDB.reports[dateStr];
    if (!rep) return false;
    const hasChecks = rep.checks && Object.values(rep.checks).some(v => v === true);
    const hasInst = rep.instruction && rep.instruction.trim().length > 0;
    const hasNotes = rep.unitNotes && Object.values(rep.unitNotes).some(v => v && v.trim().length > 0);
    const hasTopics = rep.subTopics && Object.values(rep.subTopics).some(v => v && v.trim().length > 0);
    const hasRun = rep.runningData && (rep.runningData.submitted || rep.runningData.runKm || rep.runningData.walkKm || rep.runningData.totalRunDistanceKm);
    const hasMed = rep.meditationMinutes && rep.meditationMinutes !== '' && rep.meditationMinutes !== '0';
    const hasBox = rep.boxingMinutes && rep.boxingMinutes !== '' && rep.boxingMinutes !== '0';
    const hasAW = rep.answerWriting && (rep.answerWriting.completed || rep.answerWriting.questionCount > 0 || (rep.answerWriting.topic && rep.answerWriting.topic.trim()));
    const hasBio = rep.bioAudit && Object.values(rep.bioAudit).some(v => v && String(v).trim().length > 0);
    return Boolean(hasChecks || hasInst || hasNotes || hasTopics || hasRun || hasMed || hasBox || hasAW || hasBio);
}

function getStarsForPercentage(pct, dateStr) {
    if (dateStr) {
        const comp = evaluateMandatoryCompliance(dateStr);
        if (!comp.allMandatoryUnitsDone) return 0;
    }
    if (pct >= 99) return 3;
    if (pct >= 94) return 2;
    if (pct >= 90) return 1;
    return 0;
}

function calculateActiveStreak() {
    let streak = 0;
    const now = new Date();
    const freezes = (portalDB && portalDB.streakFreezes) ? portalDB.streakFreezes : {};
    for (let i = 0; i < 365; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const comp = evaluateMandatoryCompliance(ds);
        const isFrozen = Boolean(freezes[ds]);
        if (comp.isDayPassed || (i === 0 && comp.scorePct > 0) || isFrozen) {
            streak++;
        } else if (i > 0) {
            break;
        }
    }
    return streak;
}

/* ==========================================================================
   MANDATE POINTS ECONOMY, STREAK SHIELD & 24H DAY-LOCK HELPERS
   ========================================================================== */
function calculateEarnedMandatePoints() {
    const goldPts = calculateTotalStarsEarned() * 50;
    const silverPts = calculateTotalSilverStars() * 25;
    const sessionPts = ((portalDB.studySessions || []).length) * 10;
    const revPts = Object.values(portalDB.spacedRevisionsDone || {}).filter(Boolean).length * 5;
    const winPts = ((portalDB.victoryLedger || []).length) * 10;
    return goldPts + silverPts + sessionPts + revPts + winPts;
}

function calculateAvailableMandatePoints() {
    return Math.max(0, calculateEarnedMandatePoints() - (portalDB.spentPoints || 0));
}

function getMonthlyWaiverCount() {
    return 0;
}

function getMonthlyFreezeCount(ymPrefix = TODAY_STR.slice(0, 7)) {
    return Object.keys(portalDB.streakFreezes || {}).filter(ds => ds.startsWith(ymPrefix)).length;
}

function isPastDateLocked(dateStr) {
    if (!dateStr || dateStr >= TODAY_STR) return false;
    if (portalDB.dayLockOverrides && portalDB.dayLockOverrides[dateStr]) return false;
    const yesterdayStr = getDateOffsetStr(TODAY_STR, -1);
    return dateStr < yesterdayStr;
}

function calculateTotalStarsEarned() {
    let stars = 0;
    Object.keys(portalDB.reports || {}).forEach(ds => {
        stars += getStarsForPercentage(calculateReportPercentage(ds), ds);
    });
    return stars;
}

function getSovereignRankTitle() {
    const stars = calculateTotalStarsEarned();
    const streak = calculateActiveStreak();
    if (stars >= 30 || streak >= 21) return 'Supreme Sovereign';
    if (stars >= 15 || streak >= 10) return 'Imperial Commander';
    if (stars >= 5 || streak >= 5)   return 'Vanguard Officer';
    if (streak >= 1)                 return 'Active Initiate';
    return 'Sovereign Citizen';
}

function getWeakestUnitAdvisory() {
    const schema = getActiveMandateSchema();
    let lowestUnit = schema[0];
    let lowestPct = 101;
    const now = new Date();
    schema.forEach(u => {
        let sum = 0;
        for (let i = 0; i < 7; i++) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const rep = portalDB.reports[ds];
            const earned = getUnitEarnedPercentage(rep, u);
            sum += (earned / Math.max(0.1, u.weight)) * 100;
        }
        const avg = sum / 7;
        if (avg < lowestPct) {
            lowestPct = avg;
            lowestUnit = u;
        }
    });
    return { title: lowestUnit.title, avg: Math.round(lowestPct) };
}

function getDatesForRange(rangeType) {
    const dates = [];
    if (rangeType === 'weekly') {
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
        }
    } else {
        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
        for (let day = 1; day <= daysInMonth; day++) {
            dates.push(`${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
        }
    }
    return dates;
}
