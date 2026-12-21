/* ==========================================================================
   js/core/reward-system.js — Fire Badges (🔥), Golden Stars (★) & Silver
   Medals (🥈) Currency, Bypass Engine, 5-Day Cooldown, 3/Month Cap, and
   Carry Forward Vault (2h Cooling -> 72h Active -> +48h Extension)
   ========================================================================== */

const REWARD_COSTS = {
    FIRE_EXERCISE_BYPASS: 6,
    STAR_STUDY_NORMAL_GOLD: 10,
    STAR_STUDY_MANDATORY_GOLD: 10,
    STAR_STUDY_MANDATORY_SILVER: 2,
    COOLDOWN_DAYS: 5,
    MAX_MONTHLY_USES: 3,
    CARRY_COOLING_MS: 2 * 60 * 60 * 1000,   // 2 hours
    CARRY_ACTIVE_MS: 72 * 60 * 60 * 1000,   // 72 hours
    CARRY_EXTEND_MS: 48 * 60 * 60 * 1000    // 48 hours
};

function ensureRewardLedgerStructure() {
    if (!portalDB.rewardLedger || typeof portalDB.rewardLedger !== 'object') {
        portalDB.rewardLedger = { usages: [], carryTransfers: [] };
    }
    if (!Array.isArray(portalDB.rewardLedger.usages)) portalDB.rewardLedger.usages = [];
    if (!Array.isArray(portalDB.rewardLedger.carryTransfers)) portalDB.rewardLedger.carryTransfers = [];
    return portalDB.rewardLedger;
}

function getMonthRawEarnedBadges(ym) {
    let fire = 0, gold = 0, silver = 0;
    Object.keys(portalDB.reports || {}).forEach(ds => {
        if (!ds.startsWith(ym)) return;
        const pct = calculateReportPercentage(ds);
        gold += getStarsForPercentage(pct, ds);
        silver += getDayBoxingSilverStar(ds);
        fire += typeof getDayHeavyWorkoutFireStar === 'function' ? getDayHeavyWorkoutFireStar(ds) : 0;
    });
    return { fire, gold, silver };
}

function getMonthSpentFromOwnPool(ym) {
    const ledger = ensureRewardLedgerStructure();
    let fire = 0, gold = 0, silver = 0;
    ledger.usages.forEach(u => {
        if (u && u.ym === ym) {
            const fm = u.fromMonth || {};
            fire += Number(fm.fire) || 0;
            gold += Number(fm.gold) || 0;
            silver += Number(fm.silver) || 0;
        }
    });
    return { fire, gold, silver };
}

function syncCarryForwardTransferStatuses(nowMs = Date.now()) {
    const ledger = ensureRewardLedgerStructure();
    let changed = false;

    ledger.carryTransfers.forEach(tr => {
        if (!tr || tr.status === 'DISMISSED' || tr.status === 'USED') return;
        const remSum = (Number(tr.remainingFire) || 0) + (Number(tr.remainingGold) || 0) + (Number(tr.remainingSilver) || 0);
        if (remSum <= 0) {
            if (tr.status !== 'USED') {
                tr.status = 'USED';
                changed = true;
            }
            return;
        }
        if (nowMs < tr.cooldownEndsAt) {
            if (tr.status !== 'COOLING') {
                tr.status = 'COOLING';
                changed = true;
            }
        } else if (nowMs < tr.expiresAt) {
            if (tr.status !== 'ACTIVE') {
                tr.status = 'ACTIVE';
                changed = true;
            }
        } else {
            if ((tr.extendedCount || 0) === 0) {
                if (tr.status !== 'EXPIRED_EXTENDABLE') {
                    tr.status = 'EXPIRED_EXTENDABLE';
                    changed = true;
                }
            } else {
                if (tr.status !== 'DISMISSED') {
                    tr.status = 'DISMISSED';
                    changed = true;
                }
            }
        }
    });

    if (changed && typeof saveDB === 'function') {
        saveDB(false);
    }
    return ledger.carryTransfers;
}

function getCarryForwardVaultSummary(currentYm = TODAY_STR.slice(0, 7)) {
    syncCarryForwardTransferStatuses();
    const ledger = ensureRewardLedgerStructure();

    // Collect all past months strictly before currentYm that have reports
    const pastMonthSet = new Set();
    Object.keys(portalDB.reports || {}).forEach(ds => {
        const ym = ds.slice(0, 7);
        if (ym && ym < currentYm) pastMonthSet.add(ym);
    });
    const pastMonths = Array.from(pastMonthSet).sort();

    let totalUnspentFire = 0, totalUnspentGold = 0, totalUnspentSilver = 0;
    const monthBreakdown = [];

    pastMonths.forEach(ym => {
        const earned = getMonthRawEarnedBadges(ym);
        const spentOwn = getMonthSpentFromOwnPool(ym);
        const remFire = Math.max(0, earned.fire - spentOwn.fire);
        const remGold = Math.max(0, earned.gold - spentOwn.gold);
        const remSilver = Math.max(0, earned.silver - spentOwn.silver);
        if (earned.fire > 0 || earned.gold > 0 || earned.silver > 0) {
            monthBreakdown.push({ ym, earned, spentOwn, remFire, remGold, remSilver });
        }
        totalUnspentFire += remFire;
        totalUnspentGold += remGold;
        totalUnspentSilver += remSilver;
    });

    // Subtract amounts already allocated out of Carry Forward via transfers
    let allocatedFire = 0, allocatedGold = 0, allocatedSilver = 0;
    ledger.carryTransfers.forEach(tr => {
        if (!tr) return;
        allocatedFire += Number(tr.fire) || 0;
        allocatedGold += Number(tr.gold) || 0;
        allocatedSilver += Number(tr.silver) || 0;
    });

    return {
        available: {
            fire: Math.max(0, totalUnspentFire - allocatedFire),
            gold: Math.max(0, totalUnspentGold - allocatedGold),
            silver: Math.max(0, totalUnspentSilver - allocatedSilver)
        },
        totalUnspentBeforeTransfers: {
            fire: totalUnspentFire,
            gold: totalUnspentGold,
            silver: totalUnspentSilver
        },
        allocated: {
            fire: allocatedFire,
            gold: allocatedGold,
            silver: allocatedSilver
        },
        monthBreakdown
    };
}

function getCooldownStatusForCategory(category, todayStr = TODAY_STR) {
    const ledger = ensureRewardLedgerStructure();
    const list = ledger.usages
        .filter(u => u && u.category === category)
        .sort((a, b) => (b.dateStr || '').localeCompare(a.dateStr || '') || (b.timestamp || 0) - (a.timestamp || 0));

    if (list.length === 0) {
        return { ready: true, daysSince: null, daysLeft: 0, lastDate: null };
    }
    const last = list[0];
    const dLast = new Date(last.dateStr + 'T00:00:00');
    const dToday = new Date(todayStr + 'T00:00:00');
    const diffDays = Math.round((dToday - dLast) / 86400000);
    const reqGap = REWARD_COSTS.COOLDOWN_DAYS;
    const ready = diffDays >= reqGap;
    return {
        ready,
        daysSince: diffDays,
        daysLeft: ready ? 0 : Math.max(1, reqGap - diffDays),
        lastDate: last.dateStr
    };
}

function getThisMonthWallet(ym = TODAY_STR.slice(0, 7)) {
    syncCarryForwardTransferStatuses();
    const ledger = ensureRewardLedgerStructure();
    const earned = getMonthRawEarnedBadges(ym);
    const spentOwn = getMonthSpentFromOwnPool(ym);

    const ownRemaining = {
        fire: Math.max(0, earned.fire - spentOwn.fire),
        gold: Math.max(0, earned.gold - spentOwn.gold),
        silver: Math.max(0, earned.silver - spentOwn.silver)
    };

    const carryActive = { fire: 0, gold: 0, silver: 0 };
    const activeTransfers = ledger.carryTransfers.filter(tr => tr && tr.targetYm === ym && tr.status === 'ACTIVE');
    activeTransfers.forEach(tr => {
        carryActive.fire += Number(tr.remainingFire) || 0;
        carryActive.gold += Number(tr.remainingGold) || 0;
        carryActive.silver += Number(tr.remainingSilver) || 0;
    });

    const fireUsesThisMonth = ledger.usages.filter(u => u && u.ym === ym && u.category === 'fire_exercise').length;
    const starUsesThisMonth = ledger.usages.filter(u => u && u.ym === ym && u.category === 'star_study').length;

    return {
        ym,
        earned,
        spentOwn,
        ownRemaining,
        carryActive,
        available: {
            fire: ownRemaining.fire + carryActive.fire,
            gold: ownRemaining.gold + carryActive.gold,
            silver: ownRemaining.silver + carryActive.silver
        },
        fireUsesThisMonth,
        starUsesThisMonth,
        fireCooldown: getCooldownStatusForCategory('fire_exercise', TODAY_STR),
        starCooldown: getCooldownStatusForCategory('star_study', TODAY_STR)
    };
}

function isFireBypassTimeWindowOpen() {
    const now = typeof getServerNowDate === 'function' ? getServerNowDate() : new Date();
    const h = now.getHours();
    return h >= 20 && h < 24;
}

function getFireBypassEligibility(dateStr, subId) {
    const realToday = typeof getRealTodayStr === 'function' ? getRealTodayStr() : TODAY_STR;
    if (dateStr !== realToday) {
        return { ok: false, reason: 'Rewards bypass can only be applied on Today\'s Daily Report.' };
    }
    if (!isFireBypassTimeWindowOpen()) {
        return { ok: false, reason: 'Fire Badges bypass is only allowed between 8:00 PM and 12:00 AM.' };
    }
    const rep = ensureReportStructure(portalDB.reports[dateStr] || createBlankReport(''));
    const bp = rep.rewardBypasses || {};
    if (bp.exerciseSubId) {
        return { ok: false, reason: `Already bypassed "${bp.exerciseSubId}" in Exercise & Health today.` };
    }
    const exUnit = getActiveMandateSchema().find(u => u.type === 'exercise_complex');
    const sub = exUnit && (exUnit.subItems || []).find(s => s.id === subId);
    if (!sub) return { ok: false, reason: 'Invalid Exercise subcategory.' };
    if (getExerciseSubItemEarnedWeight(rep, sub) >= sub.weight - 0.01) {
        return { ok: false, reason: `${sub.name} is already completed today.` };
    }
    const ym = dateStr.slice(0, 7);
    const wallet = getThisMonthWallet(ym);
    if (wallet.fireUsesThisMonth >= REWARD_COSTS.MAX_MONTHLY_USES) {
        return { ok: false, reason: `Monthly limit reached: Max ${REWARD_COSTS.MAX_MONTHLY_USES} Fire Badge uses per month.` };
    }
    if (!wallet.fireCooldown.ready) {
        return { ok: false, reason: `5-Day Cooldown active: ${wallet.fireCooldown.daysLeft} day(s) left (last used ${wallet.fireCooldown.lastDate}).` };
    }
    if (wallet.available.fire < REWARD_COSTS.FIRE_EXERCISE_BYPASS) {
        return { ok: false, reason: `Need ${REWARD_COSTS.FIRE_EXERCISE_BYPASS} Fire Badges (Available: ${wallet.available.fire}).` };
    }
    return { ok: true, sub, costFire: REWARD_COSTS.FIRE_EXERCISE_BYPASS };
}

function getStarBypassEligibility(dateStr, unitId) {
    const realToday = typeof getRealTodayStr === 'function' ? getRealTodayStr() : TODAY_STR;
    if (dateStr !== realToday) {
        return { ok: false, reason: 'Study Module bypass can only be applied on Today\'s Daily Report.' };
    }
    const rep = ensureReportStructure(portalDB.reports[dateStr] || createBlankReport(''));
    const bp = rep.rewardBypasses || {};
    if (bp.studyUnitId) {
        return { ok: false, reason: 'Already bypassed a Study Module today (max 1 per day).' };
    }
    const unit = getActiveMandateSchema().find(u => u.id === unitId && u.group === 'study');
    if (!unit) return { ok: false, reason: 'Invalid Study Module.' };
    if (getUnitEarnedPercentage(rep, unit) >= unit.weight - 0.02) {
        return { ok: false, reason: `${unit.title} is already 100% completed today.` };
    }
    const isMand = !!unit.mandatory;
    const costGold = isMand ? REWARD_COSTS.STAR_STUDY_MANDATORY_GOLD : REWARD_COSTS.STAR_STUDY_NORMAL_GOLD;
    const costSilver = isMand ? REWARD_COSTS.STAR_STUDY_MANDATORY_SILVER : 0;

    const ym = dateStr.slice(0, 7);
    const wallet = getThisMonthWallet(ym);
    if (wallet.starUsesThisMonth >= REWARD_COSTS.MAX_MONTHLY_USES) {
        return { ok: false, reason: `Monthly limit reached: Max ${REWARD_COSTS.MAX_MONTHLY_USES} Star/Medal uses per month.` };
    }
    if (!wallet.starCooldown.ready) {
        return { ok: false, reason: `5-Day Cooldown active: ${wallet.starCooldown.daysLeft} day(s) left (last used ${wallet.starCooldown.lastDate}).` };
    }
    if (wallet.available.gold < costGold || wallet.available.silver < costSilver) {
        return {
            ok: false,
            reason: isMand
                ? `Need ${costGold} Golden Stars + ${costSilver} Silver Medals (Available: ${wallet.available.gold} ★, ${wallet.available.silver} 🥈).`
                : `Need ${costGold} Golden Stars (Available: ${wallet.available.gold} ★).`
        };
    }
    return { ok: true, unit, isMand, costGold, costSilver };
}

function deductFromWallet(ym, reqFire, reqGold, reqSilver) {
    syncCarryForwardTransferStatuses();
    const ledger = ensureRewardLedgerStructure();
    const activeTransfers = ledger.carryTransfers
        .filter(tr => tr && tr.targetYm === ym && tr.status === 'ACTIVE')
        .sort((a, b) => (a.initiatedAt || 0) - (b.initiatedAt || 0));

    let remF = reqFire, remG = reqGold, remS = reqSilver;
    const fromCarry = { fire: 0, gold: 0, silver: 0 };
    const usedTransferIds = [];

    activeTransfers.forEach(tr => {
        let touched = false;
        if (remF > 0 && (tr.remainingFire || 0) > 0) {
            const take = Math.min(remF, tr.remainingFire);
            tr.remainingFire -= take;
            remF -= take;
            fromCarry.fire += take;
            touched = true;
        }
        if (remG > 0 && (tr.remainingGold || 0) > 0) {
            const take = Math.min(remG, tr.remainingGold);
            tr.remainingGold -= take;
            remG -= take;
            fromCarry.gold += take;
            touched = true;
        }
        if (remS > 0 && (tr.remainingSilver || 0) > 0) {
            const take = Math.min(remS, tr.remainingSilver);
            tr.remainingSilver -= take;
            remS -= take;
            fromCarry.silver += take;
            touched = true;
        }
        if (touched) usedTransferIds.push(tr.id);
    });

    syncCarryForwardTransferStatuses();
    return {
        fromCarry,
        fromMonth: { fire: remF, gold: remG, silver: remS },
        usedTransferIds
    };
}

function executeFireBypass(dateStr, subId) {
    const elig = getFireBypassEligibility(dateStr, subId);
    if (!elig.ok) {
        showToast(elig.reason);
        return false;
    }
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const ym = dateStr.slice(0, 7);
    const split = deductFromWallet(ym, elig.costFire, 0, 0);

    rep.rewardBypasses = {
        ...(rep.rewardBypasses || {}),
        exerciseSubId: subId,
        exerciseFireUsed: elig.costFire,
        exerciseAtIso: new Date().toISOString()
    };
    rep.checks[subId] = true;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(
            rep,
            subId,
            'unit_1_exercise',
            'Exercise & Health',
            `${elig.sub.name} (Bypassed via ${elig.costFire} Fire Badges 🔥)`,
            elig.sub.weight,
            true,
            'FIRE_BADGE_BYPASS'
        );
    }

    const ledger = ensureRewardLedgerStructure();
    ledger.usages.unshift({
        id: 'rew_use_' + Date.now(),
        dateStr,
        ym,
        category: 'fire_exercise',
        targetId: subId,
        targetLabel: `Exercise & Health → ${elig.sub.name} (+${elig.sub.weight}%)`,
        costFire: elig.costFire,
        costGold: 0,
        costSilver: 0,
        fromCarry: split.fromCarry,
        fromMonth: split.fromMonth,
        usedTransferIds: split.usedTransferIds,
        timestamp: Date.now(),
        iso: new Date().toISOString()
    });

    rep.updatedAt = new Date().toISOString();
    playTacticalSound('fanfare');
    saveDB(false);
    showToast(`🔥 Bypassed ${elig.sub.name} (+${elig.sub.weight}%) using ${elig.costFire} Fire Badges!`);
    return true;
}

function executeStarBypass(dateStr, unitId) {
    const elig = getStarBypassEligibility(dateStr, unitId);
    if (!elig.ok) {
        showToast(elig.reason);
        return false;
    }
    if (!portalDB.reports[dateStr]) portalDB.reports[dateStr] = createBlankReport('');
    const rep = ensureReportStructure(portalDB.reports[dateStr]);
    const ym = dateStr.slice(0, 7);
    const split = deductFromWallet(ym, 0, elig.costGold, elig.costSilver);

    rep.rewardBypasses = {
        ...(rep.rewardBypasses || {}),
        studyUnitId: unitId,
        studyCostGold: elig.costGold,
        studyCostSilver: elig.costSilver,
        studyAtIso: new Date().toISOString()
    };
    rep.checks[unitId] = true;
    if (typeof recordActivityTimestamp === 'function') {
        recordActivityTimestamp(
            rep,
            unitId,
            unitId,
            elig.unit.title,
            `${elig.unit.title} (Bypassed via ${elig.costGold}★${elig.costSilver ? ` + ${elig.costSilver}🥈` : ''})`,
            elig.unit.weight,
            true,
            'STAR_MODULE_BYPASS'
        );
    }

    const ledger = ensureRewardLedgerStructure();
    ledger.usages.unshift({
        id: 'rew_use_' + Date.now(),
        dateStr,
        ym,
        category: 'star_study',
        targetId: unitId,
        targetLabel: `Study Module → ${elig.unit.title} (+${elig.unit.weight}%)`,
        costFire: 0,
        costGold: elig.costGold,
        costSilver: elig.costSilver,
        fromCarry: split.fromCarry,
        fromMonth: split.fromMonth,
        usedTransferIds: split.usedTransferIds,
        timestamp: Date.now(),
        iso: new Date().toISOString()
    });

    rep.updatedAt = new Date().toISOString();
    playTacticalSound('fanfare');
    saveDB(false);
    showToast(`★ Bypassed ${elig.unit.title} (+${elig.unit.weight}%)!`);
    return true;
}

function initiateCarryForwardTransfer(targetYm, fireAmt, goldAmt, silverAmt) {
    const f = Math.max(0, parseInt(fireAmt, 10) || 0);
    const g = Math.max(0, parseInt(goldAmt, 10) || 0);
    const s = Math.max(0, parseInt(silverAmt, 10) || 0);
    if (f + g + s <= 0) {
        return { ok: false, reason: 'Select at least 1 Fire Badge, Golden Star, or Silver Medal to transfer.' };
    }
    const vault = getCarryForwardVaultSummary(targetYm);
    if (f > vault.available.fire || g > vault.available.gold || s > vault.available.silver) {
        return { ok: false, reason: 'Requested amount exceeds available Carry Forward Vault balance.' };
    }

    const now = Date.now();
    const cooldownEndsAt = now + REWARD_COSTS.CARRY_COOLING_MS;
    const expiresAt = cooldownEndsAt + REWARD_COSTS.CARRY_ACTIVE_MS;
    const ledger = ensureRewardLedgerStructure();

    const transferObj = {
        id: 'cft_' + now,
        targetYm,
        fire: f,
        gold: g,
        silver: s,
        remainingFire: f,
        remainingGold: g,
        remainingSilver: s,
        initiatedAt: now,
        cooldownEndsAt,
        expiresAt,
        extendedCount: 0,
        extendedAt: null,
        status: 'COOLING'
    };

    ledger.carryTransfers.unshift(transferObj);
    playTacticalSound('tick');
    saveDB(false);
    return { ok: true, transfer: transferObj };
}

function requestCarryForwardTimeExtension(transferId) {
    syncCarryForwardTransferStatuses();
    const ledger = ensureRewardLedgerStructure();
    const tr = ledger.carryTransfers.find(t => t.id === transferId);
    if (!tr) return { ok: false, reason: 'Transfer record not found.' };
    if ((tr.extendedCount || 0) >= 1) {
        return { ok: false, reason: 'Time extension (48h) has already been used for this batch.' };
    }
    if (tr.status !== 'EXPIRED_EXTENDABLE' && tr.status !== 'ACTIVE') {
        return { ok: false, reason: 'This transfer batch is not eligible for extension.' };
    }
    const now = Date.now();
    const baseTime = Math.max(now, tr.expiresAt || now);
    tr.expiresAt = (tr.status === 'EXPIRED_EXTENDABLE' ? now : baseTime) + REWARD_COSTS.CARRY_EXTEND_MS;
    tr.extendedCount = 1;
    tr.extendedAt = now;
    tr.status = 'ACTIVE';
    playTacticalSound('fanfare');
    saveDB(false);
    return { ok: true, transfer: tr };
}

function formatRemainingDurationMs(ms) {
    if (ms <= 0) return '0m';
    const totalSec = Math.floor(ms / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m`;
    return `${Math.max(1, m)}m`;
}
