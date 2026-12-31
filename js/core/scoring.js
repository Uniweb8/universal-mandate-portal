/* ==========================================================================
   js/core/scoring.js — Exact 100.00% Weightage Engine, Zero-Penalty Screen
   Telemetry, Mandatory Compliance System (EX Min 10% + SC 1% + P2I 25% + 40% Min)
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

/* Heavy Workout / Gym Full Body Exercise (Running Compensation: Max 5% from 2026-12-31; Max 4% prior; 50m+ = Fire Star 🔥) */
function getHeavyWorkoutEarnedInfo(minutesStr, dateStr) {
    if (minutesStr === '' || minutesStr === null || minutesStr === undefined) {
        return { weight: 0, fireStar: 0 };
    }
    const m = parseFloat(minutesStr);
    if (isNaN(m) || m < 20) return { weight: 0, fireStar: 0 };
    const isLegacyCap = Boolean(dateStr && typeof SCHEMA_V8_4_EFFECTIVE_DATE === 'string' && dateStr < SCHEMA_V8_4_EFFECTIVE_DATE);
    if (m >= 50) return { weight: isLegacyCap ? 4.0 : 5.0, fireStar: 1 };
    if (m >= 40) return { weight: 4.0, fireStar: 0 };
    if (m >= 30) return { weight: 3.0, fireStar: 0 };
    return { weight: 2.0, fireStar: 0 };
}

/* Direct Running Weightage: 3+ KM = 5.0% Full (2 KM = 3.5%, 1 KM = 2.0%) */
function getRunningDirectEarnedWeight(rep) {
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
    const hasHeavyComp = getHeavyWorkoutEarnedInfo(rep.heavyWorkoutMinutes).weight > 0;
    if (!hasHeavyComp && rep.checks && rep.checks['ex_running']) return 5.0;
    return 0;
}

/* Running Subcategory Weightage: Running up to 5.0%, or Heavy Workout Compensation (Max 5.0% from 2026-12-31, Max 4.0% prior) */
function getRunningCapEarnedWeight(rep, dateStr) {
    if (!rep) return 0;
    const runDirect = getRunningDirectEarnedWeight(rep);
    const compWeight = getHeavyWorkoutEarnedInfo(rep.heavyWorkoutMinutes, dateStr).weight;
    return Math.min(5.0, Math.max(runDirect, compWeight));
}

function getExerciseSubItemEarnedWeight(rep, sub, dateStr) {
    if (!rep) return 0;
    if (rep.rewardBypasses && rep.rewardBypasses.exerciseSubId === sub.id) {
        return sub.weight;
    }
    if (sub.id === 'ex_running') return getRunningCapEarnedWeight(rep, dateStr);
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

function getMathAptitudeEarnedPercentage(rep, maCfg) {
    if (!rep || !rep.checks) return 0;
    const cfg = maCfg || { weight: 8.0, items: [] };
    const maxW = cfg.weight || 8.0;
    const items = cfg.items || [];
    let bestGroup = 0;

    items.forEach(item => {
        const mainChecked = rep.checks[item.id] === true;
        const hw = item.homeworkItem;
        const hwVal = hw ? rep.checks[hw.id] : undefined;
        let groupSum = 0;
        if (mainChecked) {
            if (hw && hwVal === undefined) {
                // Backward compatibility for pre-v7.9.2 reports without explicit HW key
                groupSum = (item.weight || 7.0) + (hw.weight || 1.0);
            } else {
                groupSum = (item.weight || 7.0) + (hwVal === true ? (hw.weight || 1.0) : 0);
            }
        } else if (hw && hwVal === true) {
            groupSum = hw.weight || 1.0;
        }
        if (groupSum > bestGroup) bestGroup = groupSum;
    });

    if (bestGroup === 0 && rep.checks['unit_math_aptitude'] === true) {
        const anySub = items.some(s => rep.checks[s.id] !== undefined || (s.homeworkItem && rep.checks[s.homeworkItem.id] !== undefined));
        if (!anySub) bestGroup = maxW;
    }

    return Math.min(maxW, Math.round(bestGroup * 100) / 100);
}

function getCsatTrackEarnedPercentage(rep, track) {
    if (!rep || !rep.checks || !track) return 0;
    let sum = 0;
    (track.scrItems || []).forEach(item => {
        if (rep.checks[item.id] === true) sum += (item.weight || 0);
    });
    if (track.altPractice && rep.checks[track.altPractice.id] === true) {
        sum += (track.altPractice.weight || 0);
    }
    return Math.min(track.weight || 8.0, Math.round(sum * 100) / 100);
}

function getCsatEarnedPercentage(rep, unit) {
    if (!rep || !rep.checks || !unit) return 0;
    let best = 0;
    (unit.tracks || []).forEach(track => {
        const s = getCsatTrackEarnedPercentage(rep, track);
        if (s > best) best = s;
    });
    return Math.min(unit.weight || 8.0, Math.round(best * 100) / 100);
}

function getUnitEarnedPercentage(report, unit, dateStr) {
    if (!report || !unit) return 0;
    if (dateStr && typeof SCHEMA_V8_4_EFFECTIVE_DATE === 'string' && dateStr < SCHEMA_V8_4_EFFECTIVE_DATE) {
        const histSchema = getActiveMandateSchema(dateStr);
        const histMatch = histSchema.find(u => u.id === unit.id);
        if (histMatch) unit = histMatch;
    }
    const rep = ensureReportStructure(report);

    if (unit.group === 'study' && rep.rewardBypasses && rep.rewardBypasses.studyUnitId === unit.id) {
        return unit.weight;
    }

    if (unit.type === 'exercise_complex') {
        let sum = 0;
        (unit.subItems || []).forEach(s => { sum += getExerciseSubItemEarnedWeight(rep, s, dateStr); });
        return Math.min(unit.weight, Math.round(sum * 100) / 100);
    }

    if (unit.type === 'csat_rotating') {
        return getCsatEarnedPercentage(rep, unit);
    }

    if (unit.type === 'grouped_sections') {
        let sum = 0;
        (unit.sections || []).forEach(sec => {
            (sec.subItems || []).forEach(s => {
                if (rep.checks[s.id] === true) sum += (s.weight || 0);
            });
        });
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
        let sum = getMathAptitudeEarnedPercentage(rep, unit.mathAptitude);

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
            unit.subItems.forEach(s => {
                if (s.id === 'aw_writing') {
                    if (rep.checks['aw_writing'] === true || aw.completed === true) sum += s.weight;
                } else if (rep.checks[s.id] === true) {
                    sum += s.weight;
                }
            });
            const anySubExplicit = unit.subItems.some(s => rep.checks[s.id] !== undefined);
            if (sum === 0 && rep.checks[unit.id] === true && !anySubExplicit) {
                return unit.weight;
            }
            return Math.min(unit.weight, Math.round(sum * 100) / 100);
        }
        if (rep.checks[unit.id] === true || aw.completed === true) return unit.weight;
        return 0;
    }

    return rep.checks[unit.id] ? unit.weight : 0;
}

/* Mobile Screen Time Penalty (Effective from 2026-12-18):
   If Net Waste Mobile Time (Total Mobile - Genuine/Positive Use) > 60 min => -5% Penalty */
function getMobileScreenPenaltyDetails(dateStr) {
    const effDate = typeof MOBILE_PENALTY_EFFECTIVE_DATE === 'string' ? MOBILE_PENALTY_EFFECTIVE_DATE : '2026-12-18';
    const threshold = typeof MOBILE_PENALTY_THRESHOLD_MIN === 'number' ? MOBILE_PENALTY_THRESHOLD_MIN : 60;
    const penAmount = typeof MOBILE_PENALTY_AMOUNT === 'number' ? MOBILE_PENALTY_AMOUNT : 5.0;
    const active = Boolean(dateStr && dateStr >= effDate);
    const report = portalDB && portalDB.reports ? portalDB.reports[dateStr] : null;
    if (!report) {
        return { active, totalMin: 0, genuineMin: 0, wasteMin: 0, penalty: 0, threshold };
    }
    const bio = ensureReportStructure(report).bioAudit || {};
    const totalMin = Math.max(0, ((parseInt(bio.mobileHr, 10) || 0) * 60) + (parseInt(bio.mobileMin, 10) || 0));
    const rawGenuine = Math.max(0, parseInt(bio.mobileGenuineMin, 10) || 0);
    const genuineMin = Math.min(totalMin, rawGenuine);
    const wasteMin = Math.max(0, totalMin - genuineMin);
    const penalty = (active && wasteMin > threshold) ? penAmount : 0;
    return { active, totalMin, genuineMin, wasteMin, penalty, threshold };
}

function calculateMobileScreenPenalty(dateStr) {
    return getMobileScreenPenaltyDetails(dateStr).penalty;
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
    getActiveMandateSchema(dateStr).forEach(unit => {
        total += getUnitEarnedPercentage(rep, unit, dateStr);
    });
    return Math.min(100, Math.round(total * 100) / 100);
}

function calculateReportPercentage(dateStr) {
    const raw = calculateRawReportPercentage(dateStr);
    const pen = calculateMobileScreenPenalty(dateStr);
    return Math.max(0, Math.round((raw - pen) * 100) / 100);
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
    const schema = getActiveMandateSchema(dateStr);
    const minThreshold = typeof MINIMUM_PASSING_SCORE === 'number' ? MINIMUM_PASSING_SCORE : 40;
    const minExWeight = typeof MANDATORY_EXERCISE_MIN_WEIGHT === 'number' ? MANDATORY_EXERCISE_MIN_WEIGHT : 10.0;

    const unitStatuses = [];

    // 1. Mandatory Exercise & Health (Min 10% out of 15%, including Mandatory Boxing 5% & Self Control 1%)
    const exUnit = schema.find(u => u.type === 'exercise_complex');
    if (exUnit) {
        const exEarned = getUnitEarnedPercentage(rep, exUnit, dateStr);
        const exReq = typeof exUnit.mandatoryMinWeight === 'number' ? exUnit.mandatoryMinWeight : minExWeight;
        const boxEarned = getExerciseSubItemEarnedWeight(rep, { id: 'ex_boxing', weight: 5.0 });
        const boxBypassed = Boolean(rep.rewardBypasses && rep.rewardBypasses.exerciseSubId === 'ex_boxing');
        const boxingDone = boxEarned >= 4.99 || boxBypassed;
        const scBypassed = Boolean(rep.rewardBypasses && rep.rewardBypasses.exerciseSubId === 'ex_self_control');
        const selfCtrlDone = Boolean(rep.bioAudit && rep.bioAudit.selfControl === 'YES') || scBypassed;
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

    // 2. Mandatory Study Modules (CSE Foundation Class / Legacy StudyIQ P2I Class 25%)
    schema.filter(u => u.mandatory && u.type !== 'exercise_complex').forEach(u => {
        const earned = getUnitEarnedPercentage(rep, u, dateStr);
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

function getDayHeavyWorkoutFireStar(dateStr) {
    const rep = portalDB.reports[dateStr];
    if (!rep) return 0;
    if (getRunningDirectEarnedWeight(rep) >= 5.0) return 0;
    return getHeavyWorkoutEarnedInfo(rep.heavyWorkoutMinutes).fireStar;
}

function calculateTotalFireStars() {
    let f = 0;
    Object.keys(portalDB.reports || {}).forEach(ds => {
        f += getDayHeavyWorkoutFireStar(ds);
    });
    return f;
}

/* ==========================================================================
   PROJECT GOLDEN STAR (Supplementary Module 2 • 0% Weightage • ~30 Min)
   Morning 15m + Evening 15m = 30m Complete -> 1 Radiant White Star Emblem
   ========================================================================== */
function getProjectGoldenStarInfo(rep) {
    const pgs = (rep && rep.projectGoldenStar && typeof rep.projectGoldenStar === 'object')
        ? rep.projectGoldenStar
        : {};
    const morningDone = Boolean(pgs.morningDone);
    const eveningDone = Boolean(pgs.eveningDone);
    const completedMinutes = (morningDone ? 15 : 0) + (eveningDone ? 15 : 0);
    const whiteStar = (morningDone && eveningDone) ? 1 : 0;
    return {
        morningDone,
        eveningDone,
        morningNote: pgs.morningNote || '',
        eveningNote: pgs.eveningNote || '',
        morningAt: pgs.morningAt || '',
        eveningAt: pgs.eveningAt || '',
        completedMinutes,
        totalMinutes: 30,
        progressPct: Math.round((completedMinutes / 30) * 100),
        whiteStar
    };
}

function getDayWhiteStar(dateStr) {
    const rep = portalDB && portalDB.reports ? portalDB.reports[dateStr] : null;
    if (!rep) return 0;
    return getProjectGoldenStarInfo(rep).whiteStar;
}

function calculateTotalWhiteStars() {
    let w = 0;
    Object.keys(portalDB.reports || {}).forEach(ds => {
        w += getDayWhiteStar(ds);
    });
    return w;
}

/* Bespoke Radiant White Star Emblem SVG (Designed for Pure Light Theme — Zero Black) */
let __wsSvgUidCounter = 0;
function buildWhiteStarLogoSvg(size = 18, earned = true, extraClass = '') {
    const uid = 'ws' + (++__wsSvgUidCounter);
    if (!earned) {
        return `
            <svg class="white-star-svg ws-pending ${extraClass}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <circle cx="32" cy="32" r="29" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2.2" stroke-dasharray="4 3"/>
                <circle cx="32" cy="32" r="23.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>
                <path d="M32 13.5L36.95 25.15L49.55 26.25L39.95 34.55L42.85 46.85L32 40.3L21.15 46.85L24.05 34.55L14.45 26.25L27.05 25.15L32 13.5Z"
                      fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.2" stroke-linejoin="round"/>
            </svg>
        `;
    }
    return `
        <svg class="white-star-svg ws-earned ${extraClass}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="${uid}_disc" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#38BDF8"/>
                    <stop offset="48%" stop-color="#0B5ED7"/>
                    <stop offset="100%" stop-color="#1E40AF"/>
                </linearGradient>
                <linearGradient id="${uid}_rim" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#E0F2FE"/>
                    <stop offset="50%" stop-color="#93C5FD"/>
                    <stop offset="100%" stop-color="#FFFFFF"/>
                </linearGradient>
                <linearGradient id="${uid}_star" x1="32" y1="12" x2="32" y2="49" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#FFFFFF"/>
                    <stop offset="72%" stop-color="#F8FAFC"/>
                    <stop offset="100%" stop-color="#E0F2FE"/>
                </linearGradient>
                <radialGradient id="${uid}_glow" cx="50%" cy="46%" r="48%">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
                    <stop offset="65%" stop-color="#BAE6FD" stop-opacity="0.16"/>
                    <stop offset="100%" stop-color="#0B5ED7" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <!-- Outer Platinum Halo Ring -->
            <circle cx="32" cy="32" r="30" fill="#EFF6FF" stroke="url(#${uid}_rim)" stroke-width="2.2"/>
            <!-- Luminous Cobalt Medallion Disc -->
            <circle cx="32" cy="32" r="26.5" fill="url(#${uid}_disc)"/>
            <circle cx="32" cy="32" r="24" fill="url(#${uid}_glow)" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
            <!-- Subtle Starlight Compass Rays -->
            <path d="M32 7.5V12.5M32 51.5V56.5M7.5 32H12.5M51.5 32H56.5M14.8 14.8L18.2 18.2M45.8 45.8L49.2 49.2M49.2 14.8L45.8 18.2M18.2 45.8L14.8 49.2"
                  stroke="rgba(255,255,255,0.42)" stroke-width="1.35" stroke-linecap="round"/>
            <!-- Pure Radiant Faceted White Star -->
            <path d="M32 12.2L37.45 24.45L50.8 25.75L40.65 34.55L43.7 47.65L32 40.75L20.3 47.65L23.35 34.55L13.2 25.75L26.55 24.45L32 12.2Z"
                  fill="url(#${uid}_star)" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round"/>
            <!-- Faceted Inner Crystal Highlight -->
            <path d="M32 12.2L32 32.6L37.45 24.45Z" fill="#FFFFFF" opacity="0.95"/>
            <path d="M32 32.6L50.8 25.75L40.65 34.55Z" fill="#DBEAFE" opacity="0.55"/>
            <path d="M32 32.6L20.3 47.65L32 40.75Z" fill="#DBEAFE" opacity="0.45"/>
            <circle cx="32" cy="31.5" r="2.2" fill="#FFFFFF"/>
        </svg>
    `;
}

function hasDayBeenTouched(dateStr) {
    const rep = portalDB.reports[dateStr];
    if (!rep) return false;
    const hasChecks = rep.checks && Object.values(rep.checks).some(v => v === true);
    const hasInst = rep.instruction && rep.instruction.trim().length > 0;
    const hasNotes = rep.unitNotes && Object.values(rep.unitNotes).some(v => v && v.trim().length > 0);
    const hasTopics = rep.subTopics && Object.values(rep.subTopics).some(v => v && v.trim().length > 0);
    const hasRun = rep.runningData && (rep.runningData.submitted || rep.runningData.runKm || rep.runningData.walkKm || rep.runningData.totalRunDistanceKm);
    const hasHeavy = rep.heavyWorkoutMinutes && rep.heavyWorkoutMinutes !== '' && rep.heavyWorkoutMinutes !== '0';
    const hasMed = rep.meditationMinutes && rep.meditationMinutes !== '' && rep.meditationMinutes !== '0';
    const hasBox = rep.boxingMinutes && rep.boxingMinutes !== '' && rep.boxingMinutes !== '0';
    const hasAW = rep.answerWriting && (rep.answerWriting.completed || rep.answerWriting.questionCount > 0 || (rep.answerWriting.topic && rep.answerWriting.topic.trim()));
    const hasBio = rep.bioAudit && Object.values(rep.bioAudit).some(v => v && String(v).trim().length > 0);
    const hasBypass = Boolean(rep.rewardBypasses && (rep.rewardBypasses.exerciseSubId || rep.rewardBypasses.studyUnitId));
    const hasPgs = Boolean(rep.projectGoldenStar && (rep.projectGoldenStar.morningDone || rep.projectGoldenStar.eveningDone || (rep.projectGoldenStar.morningNote || '').trim() || (rep.projectGoldenStar.eveningNote || '').trim()));
    return Boolean(hasChecks || hasInst || hasNotes || hasTopics || hasRun || hasHeavy || hasMed || hasBox || hasAW || hasBio || hasBypass || hasPgs);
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
    const now = typeof getServerNowDate === 'function' ? getServerNowDate() : new Date();
    const freezes = (portalDB && portalDB.streakFreezes) ? portalDB.streakFreezes : {};
    for (let i = 0; i < 3650; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const comp = evaluateMandatoryCompliance(ds);
        const isFrozen = Boolean(freezes[ds]);
        if (comp.isDayPassed || isFrozen) {
            streak++;
        } else if (i === 0) {
            // Today is still in progress: don't break yesterday's streak, but don't prematurely +1
            continue;
        } else {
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
    const firePts = calculateTotalFireStars() * 25;
    const whitePts = calculateTotalWhiteStars() * 25;
    const sessionPts = ((portalDB.studySessions || []).length) * 10;
    const revPts = Object.values(portalDB.spacedRevisionsDone || {}).filter(Boolean).length * 5;
    const winPts = ((portalDB.victoryLedger || []).length) * 10;
    return goldPts + silverPts + firePts + whitePts + sessionPts + revPts + winPts;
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

/* STRICT 24-HOUR TODAY-ONLY RULE:
   Daily Report can ONLY be edited on today itself (dateStr === realToday).
   Neither past dates nor future dates can be edited. */
function isDateEditableTodayOnly(dateStr) {
    if (!dateStr) return false;
    const realToday = (typeof getRealTodayStr === 'function') ? getRealTodayStr() : TODAY_STR;
    return dateStr === realToday;
}

function isPastDateLocked(dateStr) {
    return !isDateEditableTodayOnly(dateStr);
}

/* 5-DAY MULTI-DEVICE SCREEN TIME WINDOW (Today + past 4 days = 5 days total; future locked) */
function getScreenTimeWindowInfo(dateStr) {
    if (!dateStr) return { editable: false, daysAgo: 999, daysLeft: 0, isFuture: false };
    const realToday = (typeof getRealTodayStr === 'function') ? getRealTodayStr() : TODAY_STR;
    const dTarget = new Date(dateStr + 'T00:00:00');
    const dToday = new Date(realToday + 'T00:00:00');
    const diffDays = Math.round((dToday - dTarget) / 86400000);
    if (diffDays < 0) {
        return { editable: false, daysAgo: diffDays, daysLeft: 0, isFuture: true };
    }
    const editable = diffDays >= 0 && diffDays < 5;
    const daysLeft = editable ? (5 - diffDays) : 0;
    return { editable, daysAgo: diffDays, daysLeft, isFuture: false };
}

function isScreenTimeEditable(dateStr) {
    return getScreenTimeWindowInfo(dateStr).editable;
}

/* 15-DAY ANSWER WRITING OBTAINED MARKS WINDOW (Today + past 14 days = 15 days total; future locked) */
function getAnswerMarksWindowInfo(dateStr) {
    if (!dateStr) return { editable: false, daysAgo: 999, daysLeft: 0, isFuture: false };
    const realToday = (typeof getRealTodayStr === 'function') ? getRealTodayStr() : TODAY_STR;
    const dTarget = new Date(dateStr + 'T00:00:00');
    const dToday = new Date(realToday + 'T00:00:00');
    const diffDays = Math.round((dToday - dTarget) / 86400000);
    if (diffDays < 0) {
        return { editable: false, daysAgo: diffDays, daysLeft: 0, isFuture: true };
    }
    const editable = diffDays >= 0 && diffDays < 15;
    const daysLeft = editable ? (15 - diffDays) : 0;
    return { editable, daysAgo: diffDays, daysLeft, isFuture: false };
}

function isAnswerMarksEditable(dateStr) {
    return getAnswerMarksWindowInfo(dateStr).editable;
}

/* ACTIVITY COMPLETION TIMESTAMP & AUDIT TRACKER (Used by Daily Report Analytics) */
function recordActivityTimestamp(rep, itemKey, unitId, unitTitle, itemName, weight, isCompleted, customAction = '') {
    if (!rep) return;
    if (!rep.itemTimestamps || typeof rep.itemTimestamps !== 'object') rep.itemTimestamps = {};
    if (!Array.isArray(rep.activityLog)) rep.activityLog = [];
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const iso = now.toISOString();
    const hour = now.getHours();

    if (isCompleted) {
        rep.itemTimestamps[itemKey] = {
            itemKey,
            unitId: unitId || '',
            unitTitle: unitTitle || '',
            itemName: itemName || itemKey,
            weight: typeof weight === 'number' ? weight : 0,
            time: timeLabel,
            iso,
            hour
        };
    } else {
        delete rep.itemTimestamps[itemKey];
    }

    rep.activityLog.push({
        id: 'act_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        itemKey,
        unitId: unitId || '',
        unitTitle: unitTitle || '',
        itemName: itemName || itemKey,
        weight: typeof weight === 'number' ? weight : 0,
        action: customAction || (isCompleted ? 'COMPLETED' : 'UNCHECKED'),
        time: timeLabel,
        iso,
        hour
    });
    if (rep.activityLog.length > 200) {
        rep.activityLog = rep.activityLog.slice(-200);
    }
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
            const earned = getUnitEarnedPercentage(rep, u, ds);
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
