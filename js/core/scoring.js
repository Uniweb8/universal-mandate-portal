/* ==========================================================================
   js/core/scoring.js — Exact 100.00% Weightage, Penalty, Star & Rank Engine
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
    if (m >= 40) return { weight: 3.0, silverStar: 1 };
    if (m >= 30) return { weight: 3.0, silverStar: 0 };
    if (m >= 25) return { weight: 2.5, silverStar: 0 };
    if (m >= 20) return { weight: 2.0, silverStar: 0 };
    if (m >= 15) return { weight: 1.5, silverStar: 0 };
    if (m >= 10) return { weight: 1.0, silverStar: 0 };
    if (m >= 5)  return { weight: 0.5, silverStar: 0 };
    return { weight: 0, silverStar: 0 };
}

function getRunningCapEarnedWeight(rep) {
    if (!rep || !rep.runningData) return 0;
    const tier = rep.runningData.runningCapTier;
    if (tier === '3KM') return 5.0;
    if (tier === '4KM') return 7.0;
    if (tier === '5KM_PLUS') return 10.0;
    const km = parseFloat(rep.runningData.totalRunDistanceKm || rep.runningData.runKm) || 0;
    if (km >= 5) return 10.0;
    if (km >= 4) return 7.0;
    if (km >= 3) return 5.0;
    return rep.checks && rep.checks['ex_running'] ? 10.0 : 0;
}

function getExerciseSubItemEarnedWeight(rep, sub) {
    if (!rep) return 0;
    if (sub.id === 'ex_running') return getRunningCapEarnedWeight(rep);
    if (sub.id === 'ex_set') {
        if (rep.fullSetChoice === 'YES') return 1.0;
        if (rep.fullSetChoice === 'PARTIAL') return 0.5;
        if (rep.fullSetChoice === 'NO' || rep.fullSetChoice === '') return 0;
        return rep.checks['ex_set'] ? 1.0 : 0;
    }
    if (sub.id === 'ex_meditation') {
        if (rep.meditationMinutes !== undefined && rep.meditationMinutes !== '') {
            return getMeditationEarnedWeight(rep.meditationMinutes);
        }
        return rep.checks['ex_meditation'] ? 2.0 : 0;
    }
    if (sub.id === 'ex_boxing') {
        if (rep.boxingMinutes !== undefined && rep.boxingMinutes !== '') {
            return getBoxingEarnedInfo(rep.boxingMinutes).weight;
        }
        return rep.checks['ex_boxing'] ? 3.0 : 0;
    }
    return rep.checks && rep.checks[sub.id] ? sub.weight : 0;
}

function getUnitEarnedPercentage(report, unit) {
    if (!report) return 0;
    const rep = ensureReportStructure(report);

    if (unit.type === 'exercise_complex') {
        let sum = 0;
        unit.subItems.forEach(s => { sum += getExerciseSubItemEarnedWeight(rep, s); });
        return Math.round(sum * 100) / 100;
    }

    if (unit.type === 'subitems_with_topics') {
        let sum = 0;
        unit.subItems.forEach(s => {
            if (rep.checks[s.id]) sum += s.weight;
        });
        if (sum === 0 && rep.checks[unit.id]) return unit.weight;
        return Math.round(sum * 100) / 100;
    }

    if (unit.type === 'math_special') {
        let sum = 0;
        const activeItems = rep.mathActiveMode === 'practice' ? unit.practiceItems : unit.lectureItems;
        activeItems.forEach(item => {
            if (rep.checks[item.id]) sum += item.weight;
        });
        if (rep.checks[unit.formulaItem.id]) sum += unit.formulaItem.weight;
        return Math.round(sum * 100) / 100;
    }

    if (unit.type === 'parcham_special') {
        let sum = 0;
        const chosenTier = unit.completionTiers.find(t => t.id === rep.parchamTierChoice);
        if (chosenTier) sum += chosenTier.weight;
        unit.extraItems.forEach(ext => {
            if (rep.checks[ext.id]) sum += ext.weight;
        });
        return Math.round(sum * 100) / 100;
    }

    return rep.checks[unit.id] ? unit.weight : 0;
}

function calculateMobileScreenPenalty(dateStr) {
    const report = portalDB.reports[dateStr];
    if (!report) return 0;
    const rep = ensureReportStructure(report);
    const bio = rep.bioAudit;

    if (bio.mobilePenaltyTierId) {
        const found = MOBILE_PENALTY_TIERS.find(t => t.id === bio.mobilePenaltyTierId);
        if (found) return found.penalty;
    }

    const hr = parseInt(bio.mobileHr) || 0;
    const min = parseInt(bio.mobileMin) || 0;
    const totalMin = (hr * 60) + min;
    if (totalMin < 60) return 0;

    for (let i = 0; i < MOBILE_PENALTY_TIERS.length; i++) {
        const tier = MOBILE_PENALTY_TIERS[i];
        if (totalMin >= tier.minMinutes && totalMin <= tier.maxMinutes) {
            return tier.penalty;
        }
    }
    return 80.0;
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
    const raw = calculateRawReportPercentage(dateStr);
    const penalty = calculateMobileScreenPenalty(dateStr);
    return Math.max(0, Math.round((raw - penalty) * 100) / 100);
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
    const hasRun = rep.runningData && (rep.runningData.submitted || rep.runningData.runningCapTier || rep.runningData.totalRunDistanceKm);
    const hasSet = rep.fullSetChoice && rep.fullSetChoice !== '';
    const hasMed = rep.meditationMinutes && rep.meditationMinutes !== '' && rep.meditationMinutes !== '0';
    const hasBox = rep.boxingMinutes && rep.boxingMinutes !== '' && rep.boxingMinutes !== '0';
    const hasPar = rep.parchamTierChoice && rep.parchamTierChoice !== '';
    const hasBio = rep.bioAudit && Object.values(rep.bioAudit).some(v => v && String(v).trim().length > 0);
    return Boolean(hasChecks || hasInst || hasNotes || hasTopics || hasRun || hasSet || hasMed || hasBox || hasPar || hasBio);
}

function getStarsForPercentage(pct) {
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
        const pct = calculateReportPercentage(ds);
        const isFrozen = Boolean(freezes[ds]);
        if (pct > 0 || isFrozen) {
            streak++;
        } else if (i > 0) {
            break;
        }
    }
    return streak;
}

/* ==========================================================================
   MANDATE POINTS ECONOMY, WAIVER CAP, STREAK SHIELD & 24H DAY-LOCK HELPERS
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

function getMonthlyWaiverCount(ymPrefix = TODAY_STR.slice(0, 7)) {
    return (portalDB.waiverLog || []).filter(w => w.date && w.date.startsWith(ymPrefix)).length;
}

function getMonthlyFreezeCount(ymPrefix = TODAY_STR.slice(0, 7)) {
    return Object.keys(portalDB.streakFreezes || {}).filter(ds => ds.startsWith(ymPrefix)).length;
}

function isPastDateLocked(dateStr) {
    if (!dateStr || dateStr >= TODAY_STR) return false;
    if (portalDB.dayLockOverrides && portalDB.dayLockOverrides[dateStr]) return false;
    // Allow editing yesterday freely; lock dates strictly older than 1 day unless unlocked with reason
    const yesterdayStr = getDateOffsetStr(TODAY_STR, -1);
    return dateStr < yesterdayStr;
}

function calculateTotalStarsEarned() {
    let stars = 0;
    Object.keys(portalDB.reports || {}).forEach(ds => {
        stars += getStarsForPercentage(calculateReportPercentage(ds));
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
