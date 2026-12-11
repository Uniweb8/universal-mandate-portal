/* ==========================================================================
   js/core/scoring.js — Exact 100.00% Weightage Engine, Zero-Penalty Screen
   Telemetry, Mandatory Compliance System (Science + Parcham + 33% Min) & Stars
   ========================================================================== */

function getMeditationEarnedWeight(minutesStr) {
    if (minutesStr === '' || minutesStr === null || minutesStr === undefined) return 0;
    const m = parseFloat(minutesStr);
    if (isNaN(m) || m <= 0) return 0;
    if (m >= 40) return 2.0;
    if (m >= 30) return 1.9;
    if (m >= 25) return 1.8;
    if (m >= 20) return 1.6;
    if (m >= 15) return 1.3;
    if (m >= 10) return 0.7;
    if (m >= 5)  return 0.3;
    return 0;
}

function getBoxingEarnedInfo(minutesStr) {
    if (minutesStr === '' || minutesStr === null || minutesStr === undefined) {
        return { weight: 0, silverStar: 0 };
    }
    const m = parseFloat(minutesStr);
    if (isNaN(m) || m <= 0) return { weight: 0, silverStar: 0 };
    if (m >= 40) return { weight: 5.0, silverStar: 1 };
    if (m >= 30) return { weight: 5.0, silverStar: 0 };
    if (m >= 25) return { weight: 4.5, silverStar: 0 };
    if (m >= 20) return { weight: 4.0, silverStar: 0 };
    if (m >= 15) return { weight: 3.0, silverStar: 0 };
    if (m >= 10) return { weight: 2.0, silverStar: 0 };
    if (m >= 5)  return { weight: 1.0, silverStar: 0 };
    return { weight: 0, silverStar: 0 };
}

/* Running Weightage: Minimum 3 KM required (3–3.99 KM = 6.0%, 4–4.99 KM = 7.5%, 5.0+ KM = 9.0%) */
function getRunningCapEarnedWeight(rep) {
    if (!rep || !rep.runningData) return 0;
    const rd = rep.runningData;
    const kmVal = rd.runKm !== '' && rd.runKm !== undefined ? rd.runKm : rd.totalRunDistanceKm;
    const km = parseFloat(kmVal);
    if (!isNaN(km) && km > 0) {
        if (km >= 5) return 9.0;
        if (km >= 4) return 7.5;
        if (km >= 3) return 6.0;
        return 0; // Minimum 3 KM rule
    }
    // Backward compatibility with legacy cap tiers
    if (rd.runningCapTier === '5KM_PLUS') return 9.0;
    if (rd.runningCapTier === '4KM') return 7.5;
    if (rd.runningCapTier === '3KM') return 6.0;
    return rep.checks && rep.checks['ex_running'] ? 9.0 : 0;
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

    if (unit.type === 'answer_writing') {
        const aw = rep.answerWriting || {};
        if (rep.checks[unit.id] === true || aw.completed === true) return unit.weight;
        return 0;
    }

    if (unit.type === 'subitems_with_topics') {
        let sum = 0;
        (unit.subItems || []).forEach(s => { if (rep.checks[s.id]) sum += s.weight; });
        if (sum === 0 && rep.checks[unit.id]) return unit.weight;
        return Math.round(sum * 100) / 100;
    }

    return rep.checks[unit.id] ? unit.weight : 0;
}

/* Screen Time Penalty System Abolished — Always 0% Deduction */
function calculateMobileScreenPenalty() {
    return 0;
}

function getSelfControlEarnedWeight(rep) {
    const scWeight = typeof SELF_CONTROL_WEIGHT === 'number' ? SELF_CONTROL_WEIGHT : 2.0;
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
    total += getSelfControlEarnedWeight(rep);
    return Math.min(100, Math.round(total * 100) / 100);
}

function calculateReportPercentage(dateStr) {
    return calculateRawReportPercentage(dateStr);
}

/* ==========================================================================
   MANDATORY COMPLIANCE ENGINE (5 Requirements:
   1. Study Module 1: Science [08:00 AM – 09:00 AM]
   2. Study Module 8: Parcham Classes [06:00 PM – 09:00 PM]
   3. Boxing (Minimum 20 Minutes inside Exercise & Health)
   4. Self Control (Yes Maintained — 2% Standalone Mandatory Category)
   5. Minimum Daily Passing Score: 33%)
   ========================================================================== */
function evaluateMandatoryCompliance(dateStr) {
    const scorePct = calculateReportPercentage(dateStr);
    const rep = portalDB.reports[dateStr] ? ensureReportStructure(portalDB.reports[dateStr]) : createBlankReport('');
    const schema = getActiveMandateSchema();
    const minThreshold = typeof MINIMUM_PASSING_SCORE === 'number' ? MINIMUM_PASSING_SCORE : 33;
    const minBoxMin = typeof MANDATORY_BOXING_MIN === 'number' ? MANDATORY_BOXING_MIN : 20;

    const mandatoryUnits = schema.filter(u => u.mandatory);
    const unitStatuses = mandatoryUnits.map(u => {
        const earned = getUnitEarnedPercentage(rep, u);
        const done = earned >= (u.weight - 0.02);
        return {
            id: u.id,
            num: u.mandatoryNum || u.number || u.codeLabel,
            label: `${u.mandatoryNum || u.number || u.codeLabel}. ${u.title}`,
            codeLabel: u.codeLabel,
            title: u.title,
            slot: u.mandatorySlot || 'Daily Mandatory',
            weight: u.weight,
            done
        };
    });

    // Mandatory Boxing (20+ Min)
    const boxMins = parseFloat(rep.boxingMinutes);
    const boxingDone = (!isNaN(boxMins) && boxMins >= minBoxMin) || (rep.boxingMinutes === '' && rep.checks && rep.checks['ex_boxing'] === true);
    unitStatuses.push({
        id: 'unit_1_exercise',
        num: 'EX',
        label: `Boxing (${minBoxMin}m+)`,
        codeLabel: 'EX',
        title: `Boxing (${minBoxMin}m+)`,
        slot: 'Exercise Mandatory',
        weight: 5.0,
        done: boxingDone
    });

    // Mandatory Self Control (2%)
    const selfCtrlDone = Boolean(rep.bioAudit && rep.bioAudit.selfControl === 'YES');
    unitStatuses.push({
        id: 'unit_self_control',
        num: 'SC',
        label: 'Self Control',
        codeLabel: 'SC',
        title: 'Self Control',
        slot: 'Mandatory Discipline',
        weight: typeof SELF_CONTROL_WEIGHT === 'number' ? SELF_CONTROL_WEIGHT : 2.0,
        done: selfCtrlDone
    });

    const missingUnits = unitStatuses.filter(u => !u.done);
    const allMandatoryUnitsDone = missingUnits.length === 0;
    const min33Met = scorePct >= minThreshold;
    const isFrozen = Boolean(portalDB.streakFreezes && portalDB.streakFreezes[dateStr]);
    const isDayPassed = min33Met && allMandatoryUnitsDone;

    return {
        scorePct,
        minThreshold,
        min33Met,
        unitStatuses,
        missingUnits,
        allMandatoryUnitsDone,
        isFrozen,
        isDayPassed,
        completedReqCount: unitStatuses.filter(u => u.done).length + (min33Met ? 1 : 0),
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
