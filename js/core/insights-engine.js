/* ==========================================================================
   js/core/insights-engine.js — Spaced Repetition (1/3/7/21d),
   Personal Behavioral Correlation Insights & Deep-Work Session Analytics
   ========================================================================== */

/* 1. SPACED REPETITION ENGINE (Ebbinghaus Curve: Day +1, +3, +7, +21) */
const SPACED_INTERVALS = [1, 3, 7, 21];

function getDueSpacedRevisions(targetDateStr = TODAY_STR) {
    const dueList = [];
    const reports = portalDB.reports || {};
    const doneMap = portalDB.spacedRevisionsDone || {};
    const schema = getActiveMandateSchema();

    const findLabelForSubKey = (subKey) => {
        for (const u of schema) {
            if (u.id === subKey) return u.title;
            const lists = [u.subItems, u.lectureItems, u.practiceItems, u.extraItems];
            for (const arr of lists) {
                if (!Array.isArray(arr)) continue;
                const found = arr.find(i => i.id === subKey);
                if (found) return `${u.title} — ${found.name}`;
            }
        }
        return subKey === 'parcham_subject_topic' ? 'Parcham Classes' : subKey;
    };

    SPACED_INTERVALS.forEach(daysAgo => {
        const srcDate = getDateOffsetStr(targetDateStr, -daysAgo);
        const rep = reports[srcDate];
        if (!rep) return;

        if (rep.subTopics) {
            Object.keys(rep.subTopics).forEach(k => {
                const topic = (rep.subTopics[k] || '').trim();
                if (!topic) return;
                const revKey = `${srcDate}|topic_${k}|${targetDateStr}`;
                dueList.push({
                    revKey,
                    srcDate,
                    daysAgo,
                    stageLabel: `Day +${daysAgo}`,
                    moduleLabel: findLabelForSubKey(k),
                    topic,
                    done: !!doneMap[revKey]
                });
            });
        }
        if (rep.unitNotes) {
            Object.keys(rep.unitNotes).forEach(uId => {
                const note = (rep.unitNotes[uId] || '').trim();
                if (!note) return;
                const revKey = `${srcDate}|note_${uId}|${targetDateStr}`;
                dueList.push({
                    revKey,
                    srcDate,
                    daysAgo,
                    stageLabel: `Day +${daysAgo}`,
                    moduleLabel: findLabelForSubKey(uId),
                    topic: note,
                    done: !!doneMap[revKey]
                });
            });
        }
    });

    return dueList;
}

function toggleSpacedRevisionDone(revKey) {
    if (!portalDB.spacedRevisionsDone) portalDB.spacedRevisionsDone = {};
    portalDB.spacedRevisionsDone[revKey] = !portalDB.spacedRevisionsDone[revKey];
    playTacticalSound('tick');
    saveDB(false);
    renderTab(currentTab, true);
    showToast(portalDB.spacedRevisionsDone[revKey] ? 'Revision Completed (+5 Mandate Pts)' : 'Revision Marked Pending');
}

/* 2. PERSONAL BEHAVIORAL CORRELATION INSIGHTS ENGINE */
function computeBehavioralInsights() {
    const reports = portalDB.reports || {};
    const dates = Object.keys(reports).filter(ds => hasDayBeenTouched(ds));
    const insights = [];

    if (dates.length < 2) {
        return [
            {
                icon: 'auto_awesome',
                tone: 'indigo',
                title: 'Behavioral Mirror Ready',
                text: 'Log at least 2–3 daily reports with Sleep, Running & Screen Time to unlock automated personal performance correlations.'
            }
        ];
    }

    // Correlation A: Sleep >= 6.5h vs < 6.5h
    let goodSleepSum = 0, goodSleepN = 0, lowSleepSum = 0, lowSleepN = 0;
    // Correlation B: Running days vs Non-Running days
    let runDaySum = 0, runDayN = 0, runCtrlYes = 0, noRunSum = 0, noRunN = 0;
    // Correlation C: Mobile <= 1h vs > 2h
    let lowMobSum = 0, lowMobN = 0, highMobSum = 0, highMobN = 0;
    // Best Weekday
    const weekdaySums = [0, 0, 0, 0, 0, 0, 0];
    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];

    dates.forEach(ds => {
        const rep = ensureReportStructure(reports[ds]);
        const net = calculateReportPercentage(ds);
        const bio = rep.bioAudit || {};

        const [y, m, d] = ds.split('-').map(Number);
        const wd = new Date(y, m - 1, d).getDay();
        weekdaySums[wd] += net;
        weekdayCounts[wd]++;

        const sleepNum = parseFloat(bio.sleepHours);
        if (!isNaN(sleepNum) && sleepNum > 0) {
            if (sleepNum >= 6.5) { goodSleepSum += net; goodSleepN++; }
            else { lowSleepSum += net; lowSleepN++; }
        }

        const didRun = getRunningCapEarnedWeight(rep) > 0;
        if (didRun) {
            runDaySum += net; runDayN++;
            if (bio.selfControl === 'YES') runCtrlYes++;
        } else {
            noRunSum += net; noRunN++;
        }

        const mobMin = ((parseInt(bio.mobileHr) || 0) * 60) + (parseInt(bio.mobileMin) || 0);
        if (bio.mobileHr !== '' || bio.mobileMin !== '') {
            if (mobMin <= 60) { lowMobSum += net; lowMobN++; }
            else if (mobMin >= 120) { highMobSum += net; highMobN++; }
        }
    });

    if (goodSleepN > 0 && lowSleepN > 0) {
        const gAvg = (goodSleepSum / goodSleepN).toFixed(1);
        const lAvg = (lowSleepSum / lowSleepN).toFixed(1);
        insights.push({
            icon: 'bedtime',
            tone: 'violet',
            title: 'Sleep ↔ Performance Mirror',
            text: `With 6.5+ hrs sleep your Net Score averages ${gAvg}%, compared to ${lAvg}% on under-slept days.`
        });
    }

    if (runDayN > 0) {
        const rAvg = (runDaySum / runDayN).toFixed(1);
        const ctrlPct = Math.round((runCtrlYes / runDayN) * 100);
        insights.push({
            icon: 'directions_run',
            tone: 'emerald',
            title: 'Exercise Momentum Factor',
            text: `On Running days (${runDayN} logged), your average Net Score is ${rAvg}%${noRunN > 0 ? ` vs ${(noRunSum / noRunN).toFixed(1)}% on non-running days` : ''} with ${ctrlPct}% Self-Control.`
        });
    }

    if (lowMobN > 0 && highMobN > 0) {
        const lmAvg = (lowMobSum / lowMobN).toFixed(1);
        const hmAvg = (highMobSum / highMobN).toFixed(1);
        insights.push({
            icon: 'phonelink_erase',
            tone: 'crimson',
            title: 'Screen-Time Impact',
            text: `Keeping mobile under 1 hr yields ${lmAvg}% average Net Score versus ${hmAvg}% when exceeding 2 hours.`
        });
    }

    // Best Weekday
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let bestWd = -1, bestWdAvg = -1;
    for (let i = 0; i < 7; i++) {
        if (weekdayCounts[i] > 0) {
            const avg = weekdaySums[i] / weekdayCounts[i];
            if (avg > bestWdAvg) { bestWdAvg = avg; bestWd = i; }
        }
    }
    if (bestWd !== -1) {
        insights.push({
            icon: 'trending_up',
            tone: 'gold',
            title: 'Peak Consistency Day',
            text: `${dayNames[bestWd]} is currently your strongest day of the week, averaging ${bestWdAvg.toFixed(1)}% Net Score across ${weekdayCounts[bestWd]} logged session(s).`
        });
    }

    return insights;
}

/* 3. DEEP-WORK STUDY SESSION ANALYTICS */
function getDeepWorkStats(rangeType = 'today', targetDateStr = TODAY_STR) {
    const sessions = portalDB.studySessions || [];
    let filtered = [];

    if (rangeType === 'today') {
        filtered = sessions.filter(s => s.date === targetDateStr);
    } else if (rangeType === 'weekly') {
        const validDates = new Set(getDatesForRange('weekly'));
        filtered = sessions.filter(s => validDates.has(s.date));
    } else if (rangeType === 'monthly') {
        const validDates = new Set(getDatesForRange('monthly'));
        filtered = sessions.filter(s => validDates.has(s.date));
    } else {
        filtered = sessions;
    }

    let totalSec = 0;
    const byModule = {};
    filtered.forEach(s => {
        const dur = parseInt(s.durationSec) || 0;
        totalSec += dur;
        const label = s.moduleTitle || 'General Deep Work';
        byModule[label] = (byModule[label] || 0) + dur;
    });

    const breakdown = Object.keys(byModule)
        .map(title => ({ title, durationSec: byModule[title] }))
        .sort((a, b) => b.durationSec - a.durationSec);

    return {
        totalSec,
        sessionCount: filtered.length,
        breakdown,
        sessions: filtered
    };
}
