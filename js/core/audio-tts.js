/* ==========================================================================
   js/core/audio-tts.js — Shared Single AudioContext, Focus Audio & Voice TTS
   (Fixes AudioContext leak so click feedback never stops working!)
   ========================================================================== */

let soundEnabled = true;
let sharedAudioCtx = null;
let focusAudioCtx = null;
let focusNoiseNode = null;
let isFocusNoisePlaying = false;

function getSharedAudioContext() {
    if (!sharedAudioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
}

function playTacticalSound(type = 'tick') {
    if (!soundEnabled) return;
    try {
        const ctx = getSharedAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'tick') {
            osc.frequency.setValueAtTime(660, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.06);
            gain.gain.setValueAtTime(0.05, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
            osc.start();
            osc.stop(ctx.currentTime + 0.07);
        } else if (type === 'fanfare') {
            osc.frequency.setValueAtTime(523.25, ctx.currentTime);
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
            osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        }
    } catch (e) {}
}

function toggleFocusAmbientSound() {
    try {
        if (isFocusNoisePlaying) {
            if (focusNoiseNode) focusNoiseNode.disconnect();
            if (focusAudioCtx) focusAudioCtx.close();
            focusAudioCtx = null;
            focusNoiseNode = null;
            isFocusNoisePlaying = false;
            showToast('Deep-Work Focus Audio Stopped');
            if (typeof currentTab !== 'undefined' && currentTab === 'features' && typeof renderToolsHubView === 'function') {
                renderToolsHubView();
            }
            return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        focusAudioCtx = new AudioCtx();
        const bufferSize = 2 * focusAudioCtx.sampleRate;
        const noiseBuffer = focusAudioCtx.createBuffer(1, bufferSize, focusAudioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 0.12;
        }
        focusNoiseNode = focusAudioCtx.createBufferSource();
        focusNoiseNode.buffer = noiseBuffer;
        focusNoiseNode.loop = true;
        focusNoiseNode.connect(focusAudioCtx.destination);
        focusNoiseNode.start(0);
        isFocusNoisePlaying = true;
        showToast('Deep-Work Brown Noise Focus Audio Active');
        if (typeof currentTab !== 'undefined' && currentTab === 'features' && typeof renderToolsHubView === 'function') {
            renderToolsHubView();
        }
    } catch (e) {
        showToast('Audio Synthesizer unavailable on this device.');
    }
}

function speakDailyBriefing(dateStr) {
    const targetDate = dateStr || getRealTodayStr();
    const rawPct = calculateRawReportPercentage(targetDate);
    const penPct = calculateMobileScreenPenalty(targetDate);
    const netPct = calculateReportPercentage(targetDate);
    const streak = calculateActiveStreak();
    const text = `Universal Mandate Briefing for ${formatDisplayDate(targetDate)}. Earned completion is ${rawPct} percent. Mobile screen penalty is ${penPct} percent. Net Mandate score is ${netPct} percent. Active streak is ${streak} days.`;

    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 1.0;
        window.speechSynthesis.speak(utter);
        showToast('Playing Audio Briefing...');
    } else {
        showToast('Voice synthesis is not supported on this browser.');
    }
}

function copyReportSummary(dateStr) {
    const ds = dateStr || getRealTodayStr();
    const rawPct = calculateRawReportPercentage(ds);
    const penPct = calculateMobileScreenPenalty(ds);
    const netPct = calculateReportPercentage(ds);
    const streak = calculateActiveStreak();
    const rep = ensureReportStructure(portalDB.reports[ds]);

    const lines = [
        `UNIVERSAL MANDATE REPORT — ${formatDisplayDate(ds)}`,
        `Earned: ${rawPct}% | Screen Penalty: -${penPct}% | Net Score: ${netPct}%`,
        `Active Streak: ${streak} Days | Wakeup: ${rep.wakeupLog || 'Not Logged'}`,
        `Directive: ${rep.instruction || 'Standard Execution'}`
    ];
    getActiveMandateSchema(ds).forEach(u => {
        lines.push(`• ${u.title}: ${getUnitEarnedPercentage(rep, u, ds)}% / ${u.weight}%`);
    });

    const summary = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(() => {
            showToast('Daily Report Summary Copied to Clipboard');
        }).catch(() => showToast('Could not copy to clipboard'));
    } else {
        showToast('Clipboard unavailable');
    }
}
