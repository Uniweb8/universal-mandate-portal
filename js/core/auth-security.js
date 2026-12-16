/* ==========================================================================
   js/core/auth-security.js — Sovereign Mono-Account Authentication,
   12-Digit Alphanumeric Security Key Gate (Zero Hardcoded Secrets),
   30-Day IP/Location Device Linking, User Device Info Table,
   Remote Device Dismissal, Email Password Reset & 25-Day / 50-Day Lock Protocol
   ========================================================================== */

const SOVEREIGN_AUTH_NODE = 'sovereign_auth';
const DEVICE_ID_LS_KEY = 'um_sovereign_device_id_v1';
const SESSION_LS_KEY = 'um_sovereign_session_v1';
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;   // 30 Days
const RECOVERY_WAIT_MS    = 25 * 24 * 60 * 60 * 1000;   // 25 Days
const CANCEL_LOCK_MS      = 50 * 24 * 60 * 60 * 1000;   // 50 Days Lock

let sovereignAuthState = null;      // Live snapshot of /sovereign_auth
let currentDeviceGeo = null;        // Cached { ip, location, isp }
let isPortalUnlocked = false;
let authModalMode = null;           // 'login' | 'register' | 'forgot_key' | 'recovery_25d' | 'dismiss_device' | 'new_key_reveal'
let dismissTargetDeviceId = null;
let newlyGeneratedKeyReveal = '';

/* --------------------------------------------------------------------------
   1. CRYPTO & DEVICE HELPERS (No Plaintext Secrets Anywhere in Code!)
   -------------------------------------------------------------------------- */
function normalizeSecurityKey(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function formatSecurityKey(raw) {
    const clean = normalizeSecurityKey(raw);
    if (clean.length === 12) {
        return `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12)}`;
    }
    return clean;
}

function generateRandom12CharKey() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(arr);
    } else {
        for (let i = 0; i < 12; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    let out = '';
    for (let i = 0; i < 12; i++) out += alphabet[arr[i] % alphabet.length];
    return out;
}

function generateRandomSaltHex() {
    const arr = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(arr);
    } else {
        for (let i = 0; i < 16; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function computeSaltedSha256(salt, rawKey) {
    const msg = `${salt}:${normalizeSecurityKey(rawKey)}`;
    const enc = new TextEncoder().encode(msg);
    const hashBuf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function getOrCreateDeviceId() {
    let id = localStorage.getItem(DEVICE_ID_LS_KEY);
    if (!id) {
        const rand = generateRandomSaltHex().slice(0, 12);
        id = `dev_${Date.now().toString(36)}_${rand}`;
        localStorage.setItem(DEVICE_ID_LS_KEY, id);
    }
    return id;
}

function detectDeviceProfile() {
    const ua = navigator.userAgent || '';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    let os = 'Unknown OS';
    if (/Android/i.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
    else if (/Windows NT/i.test(ua)) os = 'Windows';
    else if (/Mac OS X/i.test(ua)) os = 'macOS';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let browser = 'Browser';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

    let deviceType = 'Desktop';
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
        deviceType = 'Tablet';
    } else if (/Mobile|iPhone|Android/i.test(ua)) {
        deviceType = isStandalone ? 'Mobile App (PWA)' : 'Mobile';
    } else if (isStandalone) {
        deviceType = 'Desktop App (PWA)';
    }

    return {
        deviceId: getOrCreateDeviceId(),
        deviceName: `${os} • ${browser}${isStandalone ? ' (App)' : ''}`,
        deviceType,
        os,
        browser,
        appMode: isStandalone ? 'Installed App' : 'Web Browser',
        screen: `${window.screen.width}×${window.screen.height}`
    };
}

async function fetchPublicIpAndLocation() {
    if (currentDeviceGeo) return currentDeviceGeo;
    try {
        const res = await fetch('https://ipwho.is/', { cache: 'no-store' });
        if (res.ok) {
            const d = await res.json();
            if (d && d.ip) {
                const locParts = [d.city, d.region, d.country].filter(Boolean);
                currentDeviceGeo = {
                    ip: d.ip,
                    location: locParts.length ? locParts.join(', ') : 'Location Unavailable',
                    isp: (d.connection && d.connection.isp) ? d.connection.isp : ''
                };
                return currentDeviceGeo;
            }
        }
    } catch (e) {}

    try {
        const res2 = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
        if (res2.ok) {
            const d2 = await res2.json();
            currentDeviceGeo = {
                ip: d2.ip || 'Local / Offline',
                location: 'IP Linked (Geo Pending)',
                isp: ''
            };
            return currentDeviceGeo;
        }
    } catch (e) {}

    currentDeviceGeo = { ip: 'Local / Offline', location: 'Offline Device', isp: '' };
    return currentDeviceGeo;
}

function getLocalSession() {
    try {
        const raw = localStorage.getItem(SESSION_LS_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function setLocalSession(sessObj) {
    try {
        localStorage.setItem(SESSION_LS_KEY, JSON.stringify(sessObj));
    } catch (e) {}
}

function clearLocalSession() {
    try {
        localStorage.removeItem(SESSION_LS_KEY);
    } catch (e) {}
}

function formatDateTimeShort(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
}

function formatRemainingDuration(ms) {
    if (ms <= 0) return 'Expired';
    const days = Math.floor(ms / 86400000);
    const hrs = Math.floor((ms % 86400000) / 3600000);
    if (days > 0) return `${days}d ${hrs}h left`;
    const mins = Math.floor((ms % 3600000) / 60000);
    return `${hrs}h ${mins}m left`;
}

/* --------------------------------------------------------------------------
   2. BOOTSTRAP & REAL-TIME SESSION ENFORCEMENT
   -------------------------------------------------------------------------- */
function initSovereignAuthSystem() {
    if (!firebaseDB) {
        // Offline fallback: allow if local 30-day session valid
        const loc = getLocalSession();
        if (loc && loc.expiresAt > Date.now() && loc.status === 'ACTIVE') {
            isPortalUnlocked = true;
            hideSecurityGateOverlay();
        } else {
            showSecurityGateOverlay('Offline mode — enter Security Key when connected.');
        }
        return;
    }

    const myDeviceId = getOrCreateDeviceId();

    // Listen to live sovereign_auth state
    firebaseDB.ref(SOVEREIGN_AUTH_NODE).on('value', async (snap) => {
        sovereignAuthState = snap.val() || { registered: false };

        if (!sovereignAuthState.registered) {
            // No mono-account yet -> unlock so owner can register
            isPortalUnlocked = true;
            hideSecurityGateOverlay();
            refreshAuthPanelsIfVisible();
            return;
        }

        const cloudSessions = sovereignAuthState.sessions || {};
        const myCloudSession = cloudSessions[myDeviceId];
        const myLocalSession = getLocalSession();
        const now = Date.now();

        // Check if this device was remotely terminated or expired
        if (myCloudSession && myCloudSession.status === 'TERMINATED') {
            clearLocalSession();
            isPortalUnlocked = false;
            showSecurityGateOverlay('This device session was dismissed remotely. Enter Security Key to re-authenticate.');
            return;
        }

        const validCloud = myCloudSession && myCloudSession.status === 'ACTIVE' && myCloudSession.expiresAt > now;
        const validLocal = myLocalSession && myLocalSession.deviceId === myDeviceId && myLocalSession.expiresAt > now && myLocalSession.keyUpdatedAt === (sovereignAuthState.security && sovereignAuthState.security.keyUpdatedAt);

        if (validCloud && validLocal) {
            isPortalUnlocked = true;
            hideSecurityGateOverlay();
            // Heartbeat update (throttled to every 10 min)
            if (!myCloudSession.lastActiveAt || (now - myCloudSession.lastActiveAt) > 600000) {
                touchCurrentDeviceSession(myCloudSession.expiresAt);
            }
        } else {
            // Session expired or new device
            if (myCloudSession && myCloudSession.status === 'ACTIVE' && myCloudSession.expiresAt <= now) {
                firebaseDB.ref(`${SOVEREIGN_AUTH_NODE}/sessions/${myDeviceId}/status`).set('EXPIRED').catch(() => {});
            }
            clearLocalSession();
            isPortalUnlocked = false;
            showSecurityGateOverlay();
        }

        refreshAuthPanelsIfVisible();
        renderRecoveryAlertBanner();
    });
}

async function touchCurrentDeviceSession(existingExpiresAt) {
    if (!firebaseDB) return;
    const prof = detectDeviceProfile();
    const geo = await fetchPublicIpAndLocation();
    const now = Date.now();
    const expiresAt = existingExpiresAt || (now + SESSION_DURATION_MS);

    const sessionPatch = {
        deviceId: prof.deviceId,
        deviceName: prof.deviceName,
        deviceType: prof.deviceType,
        os: prof.os,
        browser: prof.browser,
        appMode: prof.appMode,
        screen: prof.screen,
        ip: geo.ip,
        location: geo.location,
        isp: geo.isp || '',
        lastActiveAt: now,
        expiresAt,
        status: 'ACTIVE'
    };

    try {
        const ref = firebaseDB.ref(`${SOVEREIGN_AUTH_NODE}/sessions/${prof.deviceId}`);
        const snap = await ref.once('value');
        const prev = snap.val();
        if (!prev || !prev.linkedAt) {
            sessionPatch.linkedAt = now;
        }
        await ref.update(sessionPatch);
    } catch (e) {}
}

/* --------------------------------------------------------------------------
   3. FULL-SCREEN "SECURITY KEY OF UNIVERSAL MANDATE" GATE
   -------------------------------------------------------------------------- */
function showSecurityGateOverlay(noticeMsg = '') {
    let root = document.getElementById('sovereign-auth-gate-root');
    if (!root) {
        root = document.createElement('div');
        root.id = 'sovereign-auth-gate-root';
        document.body.appendChild(root);
    }
    const existingInput = document.getElementById('gate-security-key-input');
    if (existingInput && !noticeMsg) return; // Don't wipe while user is typing

    root.innerHTML = `
        <div class="auth-gate-backdrop" id="auth-gate-backdrop">
            <div class="auth-gate-card">
                <div class="auth-gate-header">
                    <img src="assets/state-emblem-india.svg" alt="Official Emblem" class="auth-gate-emblem">
                    <span class="auth-gate-pill">SOVEREIGN DEVICE VERIFICATION</span>
                    <h1>Security Key of Universal Mandate</h1>
                    <p>Enter your 12-digit alphanumeric Security Key to authorize and link this device for 30 days.</p>
                </div>

                ${noticeMsg ? `<div class="auth-gate-notice">${escHtml(noticeMsg)}</div>` : ''}
                <div id="auth-gate-error" class="auth-gate-error" style="display:none;"></div>

                <form onsubmit="submitSecurityKeyGate(event)" class="auth-gate-form">
                    <label class="field-label" for="gate-security-key-input">12-Digit Alphanumeric Security Key *</label>
                    <input type="password" id="gate-security-key-input" class="form-input auth-key-input"
                        placeholder="XXXX-XXXX-XXXX" maxlength="14" autocomplete="off" required>

                    <button type="submit" id="gate-unlock-btn" class="btn btn-primary auth-gate-submit">
                        <span class="material-symbols-outlined">verified_user</span>
                        <span>Verify &amp; Link Device (30 Days)</span>
                    </button>
                </form>

                <div class="auth-gate-links">
                    <button type="button" class="auth-link-btn" onclick="openAuthActionModal('forgot_key')">
                        <span class="material-symbols-outlined">mail</span> Forgot Security Key? (Email &amp; Password)
                    </button>
                    <button type="button" class="auth-link-btn" onclick="openAuthActionModal('recovery_25d')">
                        <span class="material-symbols-outlined">schedule_send</span> Forgot Email &amp; Password? (25-Day Recovery)
                    </button>
                </div>
            </div>
        </div>
    `;
}

function hideSecurityGateOverlay() {
    const root = document.getElementById('sovereign-auth-gate-root');
    if (root) root.innerHTML = '';
}

async function verifySecurityKeyAgainstCloud(enteredKey) {
    const clean = normalizeSecurityKey(enteredKey);
    if (clean.length !== 12) {
        return { ok: false, error: 'Security Key must be exactly 12 alphanumeric characters.' };
    }
    if (!sovereignAuthState || !sovereignAuthState.security) {
        const snap = await firebaseDB.ref(SOVEREIGN_AUTH_NODE).once('value');
        sovereignAuthState = snap.val();
    }
    if (!sovereignAuthState || !sovereignAuthState.security || !sovereignAuthState.security.keyHash) {
        return { ok: false, error: 'No Security Key registered in Firebase.' };
    }
    const computed = await computeSaltedSha256(sovereignAuthState.security.keySalt, clean);
    if (computed !== sovereignAuthState.security.keyHash) {
        return { ok: false, error: 'Invalid Security Key of Universal Mandate.' };
    }
    return { ok: true };
}

async function submitSecurityKeyGate(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('gate-security-key-input');
    const errEl = document.getElementById('auth-gate-error');
    const btn = document.getElementById('gate-unlock-btn');
    if (!input) return;

    if (errEl) errEl.style.display = 'none';
    if (btn) btn.disabled = true;

    try {
        const check = await verifySecurityKeyAgainstCloud(input.value);
        if (!check.ok) {
            if (errEl) {
                errEl.textContent = check.error;
                errEl.style.display = 'block';
            }
            if (btn) btn.disabled = false;
            return;
        }

        const now = Date.now();
        const expiresAt = now + SESSION_DURATION_MS;
        const prof = detectDeviceProfile();
        await touchCurrentDeviceSession(expiresAt);

        setLocalSession({
            deviceId: prof.deviceId,
            linkedAt: now,
            expiresAt,
            keyUpdatedAt: sovereignAuthState.security.keyUpdatedAt,
            status: 'ACTIVE'
        });

        isPortalUnlocked = true;
        hideSecurityGateOverlay();
        playTacticalSound('fanfare');
        showToast('Device Authorized & Linked for 30 Days ✓');
        refreshAuthPanelsIfVisible();
        renderRecoveryAlertBanner();
    } catch (err) {
        if (errEl) {
            errEl.textContent = 'Verification failed. Check internet connection.';
            errEl.style.display = 'block';
        }
    } finally {
        if (btn) btn.disabled = false;
    }
}

function lockPortalImmediately() {
    clearLocalSession();
    isPortalUnlocked = false;
    showSecurityGateOverlay('Portal locked manually. Enter Security Key to unlock.');
}

/* --------------------------------------------------------------------------
   4. 25-DAY RECOVERY ALERT BANNER (VISIBLE ACROSS ALL DEVICES)
   -------------------------------------------------------------------------- */
function renderRecoveryAlertBanner() {
    const existing = document.getElementById('sovereign-recovery-banner');
    const req = sovereignAuthState && sovereignAuthState.recoveryRequest;
    if (!req || req.status !== 'PENDING' || !isPortalUnlocked) {
        if (existing) existing.remove();
        return;
    }

    const myId = getOrCreateDeviceId();
    const isOriginDevice = req.requestDeviceId === myId;
    const now = Date.now();
    const isReady = now >= req.activatesAt;
    const remStr = isReady ? '25-Day Wait Complete — Ready to Activate!' : formatRemainingDuration(req.activatesAt - now);

    const html = `
        <div class="recovery-alert-banner no-print" id="sovereign-recovery-banner">
            <div class="rab-left">
                <span class="material-symbols-outlined">gpp_maybe</span>
                <div>
                    <strong>25-Day Security Key Recovery Request Active</strong>
                    <div class="rab-sub">
                        Requested from: ${escHtml(req.requestDeviceName || 'Unknown Device')} (${escHtml(req.requestIp || '-')}) • ${escHtml(remStr)}
                    </div>
                </div>
            </div>
            <div class="rab-actions">
                ${isOriginDevice && isReady ? `
                    <button type="button" class="btn btn-emerald btn-sm" onclick="complete25DayRecoveryOnOriginDevice()">
                        <span class="material-symbols-outlined">key</span> Activate New Security Key
                    </button>
                ` : ''}
                ${!isOriginDevice ? `
                    <button type="button" class="btn btn-danger-outline btn-sm" onclick="cancel25DayRecoveryFromOtherDevice()">
                        <span class="material-symbols-outlined">block</span> Cancel Request (50-Day Lock)
                    </button>
                ` : `<span class="mono-pill pill-gold">Origin Device</span>`}
            </div>
        </div>
    `;

    const main = document.getElementById('main-content');
    if (main) {
        if (existing) existing.outerHTML = html;
        else main.insertAdjacentHTML('afterbegin', html);
    }
}

async function cancel25DayRecoveryFromOtherDevice() {
    const key = window.prompt('Confirm Cancellation: Enter your current 12-Digit Security Key to CANCEL this recovery request and engage a 50-Day Security Key Change Lock:', '');
    if (!key) return;

    const check = await verifySecurityKeyAgainstCloud(key);
    if (!check.ok) {
        showToast(check.error);
        return;
    }

    const now = Date.now();
    const lockUntil = now + CANCEL_LOCK_MS;
    const prof = detectDeviceProfile();

    await firebaseDB.ref(SOVEREIGN_AUTH_NODE).update({
        recoveryRequest: {
            ...sovereignAuthState.recoveryRequest,
            status: 'CANCELLED',
            cancelledAt: now,
            cancelledByDevice: prof.deviceName
        },
        'security/keyLockUntil': lockUntil,
        'security/lockReason': `Recovery cancelled from ${prof.deviceName} on ${formatDateTimeShort(now)} — 50-Day Lock Active`
    });

    playTacticalSound('tick');
    showToast('Recovery Request Cancelled • 50-Day Security Key Change Lock Engaged!');
}

async function complete25DayRecoveryOnOriginDevice() {
    const req = sovereignAuthState && sovereignAuthState.recoveryRequest;
    if (!req || req.status !== 'PENDING') return;
    const myId = getOrCreateDeviceId();
    if (req.requestDeviceId !== myId) {
        showToast('Recovery can ONLY be activated on the original requesting device.');
        return;
    }
    if (Date.now() < req.activatesAt) {
        showToast('25-day waiting period has not completed yet.');
        return;
    }

    const newKey = generateRandom12CharKey();
    const newSalt = generateRandomSaltHex();
    const newHash = await computeSaltedSha256(newSalt, newKey);
    const now = Date.now();

    // Terminate ALL previous sessions except this origin device
    const sessions = sovereignAuthState.sessions || {};
    const updatedSessions = {};
    Object.keys(sessions).forEach(devId => {
        if (devId === myId) {
            updatedSessions[devId] = { ...sessions[devId], status: 'ACTIVE', lastActiveAt: now, expiresAt: now + SESSION_DURATION_MS };
        } else {
            updatedSessions[devId] = { ...sessions[devId], status: 'TERMINATED', terminatedAt: now, terminatedReason: '25-Day Recovery Completed' };
        }
    });

    await firebaseDB.ref(SOVEREIGN_AUTH_NODE).update({
        'profile/email': req.newEmail || sovereignAuthState.profile.email,
        'security/keySalt': newSalt,
        'security/keyHash': newHash,
        'security/keyUpdatedAt': now,
        recoveryRequest: { ...req, status: 'COMPLETED', completedAt: now },
        sessions: updatedSessions
    });

    setLocalSession({
        deviceId: myId,
        linkedAt: now,
        expiresAt: now + SESSION_DURATION_MS,
        keyUpdatedAt: now,
        status: 'ACTIVE'
    });

    newlyGeneratedKeyReveal = formatSecurityKey(newKey);
    openAuthActionModal('new_key_reveal');
    showToast('25-Day Recovery Complete • All Other Sessions Terminated ✓');
}

/* --------------------------------------------------------------------------
   5. COMMAND HUB: USER DEVICE INFO TABLE + SETTINGS PANEL
   -------------------------------------------------------------------------- */
function refreshAuthPanelsIfVisible() {
    if (document.getElementById('hub-device-info-mount')) renderUserDeviceInfoPanel();
    if (document.getElementById('hub-auth-settings-mount')) renderHubAuthSettingsPanel();
}

function renderUserDeviceInfoPanel() {
    const mount = document.getElementById('hub-device-info-mount');
    if (!mount) return;

    const myId = getOrCreateDeviceId();
    const sessionsObj = (sovereignAuthState && sovereignAuthState.sessions) ? sovereignAuthState.sessions : {};
    const allSessions = Object.values(sessionsObj).sort((a, b) => (b.lastActiveAt || 0) - (a.lastActiveAt || 0));
    const now = Date.now();
    const day24Ms = 24 * 60 * 60 * 1000;

    const active24h = allSessions.filter(s => s.status === 'ACTIVE' && s.expiresAt > now && (now - (s.lastActiveAt || 0)) <= day24Ms);
    const activeOlder = allSessions.filter(s => s.status === 'ACTIVE' && s.expiresAt > now && (now - (s.lastActiveAt || 0)) > day24Ms);
    const previousHistory = allSessions.filter(s => s.status !== 'ACTIVE' || s.expiresAt <= now);

    const activeCombined = [...active24h, ...activeOlder];

    mount.innerHTML = `
        <div class="surface-card device-info-card">
            <div class="dic-header">
                <div>
                    <span class="mono-pill pill-emerald">LIVE SESSION TELEMETRY</span>
                    <h2 class="section-heading" style="margin-top:4px; font-size:1.08rem;">User Device Info &amp; Active Sessions</h2>
                    <p class="muted-sub">Tracks every Mobile, Tablet &amp; Desktop linked via IP Address &amp; Location (30-Day Session Window).</p>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                    <span class="mono-pill">Active (24h): ${active24h.length}</span>
                    <span class="mono-pill">Total Active: ${activeCombined.length}</span>
                    <span class="mono-pill">Previous Logs: ${previousHistory.length}</span>
                </div>
            </div>

            <div class="dic-sub-title">Active Devices (Last 24 Hours &amp; Current 30-Day Sessions)</div>
            ${activeCombined.length === 0 ? `
                <div class="dic-empty">No active sessions linked yet.</div>
            ` : `
                <div class="data-table-wrap" style="margin-bottom:14px;">
                    <table class="clean-data-table">
                        <thead>
                            <tr>
                                <th>Device &amp; Mode</th>
                                <th>IP Address</th>
                                <th>Location Address</th>
                                <th>Last Active</th>
                                <th>Session Expiry</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${activeCombined.map(s => {
                                const isMe = s.deviceId === myId;
                                const isWithin24h = (now - (s.lastActiveAt || 0)) <= day24Ms;
                                return `
                                    <tr class="${isMe ? 'current-device-row' : ''}">
                                        <td>
                                            <div style="font-weight:800; color:var(--navy);">
                                                ${escHtml(s.deviceName || 'Device')}
                                                ${isMe ? '<span class="mono-pill pill-emerald" style="margin-left:5px; font-size:0.62rem;">THIS DEVICE</span>' : ''}
                                            </div>
                                            <div style="font-size:0.71rem; color:var(--text-muted);">${escHtml(s.deviceType || '')} • ${escHtml(s.appMode || '')}</div>
                                        </td>
                                        <td style="font-family:'JetBrains Mono', monospace; font-size:0.76rem; font-weight:700;">${escHtml(s.ip || '—')}</td>
                                        <td style="font-size:0.77rem;">${escHtml(s.location || '—')}</td>
                                        <td style="font-size:0.74rem; white-space:nowrap;">
                                            ${formatDateTimeShort(s.lastActiveAt)}
                                            ${isWithin24h ? '<div style="color:var(--emerald); font-weight:800; font-size:0.66rem;">● Active in 24h</div>' : ''}
                                        </td>
                                        <td style="font-size:0.74rem; font-weight:700; color:var(--blue);">${formatRemainingDuration(s.expiresAt - now)}</td>
                                        <td>
                                            <button type="button" class="btn btn-danger-outline btn-sm" onclick="startDismissDevice('${escHtml(s.deviceId)}')">
                                                <span class="material-symbols-outlined">logout</span> Dismiss Device
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `}

            <div class="dic-sub-title">Previous Device History (Expired / Dismissed / Older Months)</div>
            ${previousHistory.length === 0 ? `
                <div class="dic-empty">No previous expired or dismissed device sessions recorded yet.</div>
            ` : `
                <div class="data-table-wrap">
                    <table class="clean-data-table">
                        <thead>
                            <tr>
                                <th>Device &amp; Type</th>
                                <th>IP Address</th>
                                <th>Location Address</th>
                                <th>First Linked</th>
                                <th>Last Seen</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${previousHistory.map(s => `
                                <tr>
                                    <td>
                                        <strong style="color:var(--navy);">${escHtml(s.deviceName || 'Device')}</strong>
                                        <div style="font-size:0.71rem; color:var(--text-muted);">${escHtml(s.deviceType || '')}</div>
                                    </td>
                                    <td style="font-family:'JetBrains Mono', monospace; font-size:0.75rem;">${escHtml(s.ip || '—')}</td>
                                    <td style="font-size:0.76rem;">${escHtml(s.location || '—')}</td>
                                    <td style="font-size:0.73rem;">${formatDateTimeShort(s.linkedAt)}</td>
                                    <td style="font-size:0.73rem;">${formatDateTimeShort(s.lastActiveAt)}</td>
                                    <td>
                                        <span class="mono-pill ${s.status === 'TERMINATED' ? 'pill-crimson' : 'pill-gold'}">
                                            ${escHtml(s.status === 'TERMINATED' ? 'Dismissed' : 'Expired')}
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `}
        </div>
    `;
}

function renderHubAuthSettingsPanel() {
    const mount = document.getElementById('hub-auth-settings-mount');
    if (!mount) return;

    const isReg = Boolean(sovereignAuthState && sovereignAuthState.registered);
    const prof = (sovereignAuthState && sovereignAuthState.profile) ? sovereignAuthState.profile : null;
    const sec = (sovereignAuthState && sovereignAuthState.security) ? sovereignAuthState.security : {};
    const now = Date.now();
    const isLocked50d = sec.keyLockUntil && sec.keyLockUntil > now;

    mount.innerHTML = `
        <div class="surface-card hub-settings-card">
            <div class="hsc-head">
                <div style="display:flex; align-items:center; gap:11px;">
                    <div class="hsc-icon"><span class="material-symbols-outlined">settings</span></div>
                    <div>
                        <span class="mono-pill">SOVEREIGN MONO-ACCOUNT SETTINGS</span>
                        <h2 class="section-heading" style="margin-top:2px; font-size:1.08rem;">Account Settings, Login &amp; Registration</h2>
                    </div>
                </div>
                <span class="mono-pill ${isReg ? 'pill-emerald' : 'pill-gold'}">
                    ${isReg ? 'Mono-Account Active ✓' : 'Unregistered'}
                </span>
            </div>

            ${isReg && prof ? `
                <div class="hsc-profile-strip">
                    <div><span>OWNER NAME</span><strong>${escHtml(prof.name)}</strong></div>
                    <div><span>EMAIL ID</span><strong>${escHtml(prof.email)}</strong></div>
                    <div><span>DATE OF BIRTH</span><strong>${escHtml(prof.dobDisplay || prof.dob || '—')}</strong></div>
                    <div><span>KEY STATUS</span><strong>${isLocked50d ? `Locked (${formatRemainingDuration(sec.keyLockUntil - now)})` : 'Active (12-Char Hash)'}</strong></div>
                </div>
            ` : ''}

            ${isLocked50d ? `
                <div class="auth-lock50-banner">
                    <span class="material-symbols-outlined">lock_clock</span>
                    <span><strong>50-Day Security Key Change Lock Active:</strong> ${escHtml(sec.lockReason || 'Recovery was cancelled from another device.')} (${formatRemainingDuration(sec.keyLockUntil - now)})</span>
                </div>
            ` : ''}

            <div class="hsc-actions-grid">
                <button type="button" class="btn btn-primary btn-sm" onclick="openAuthActionModal('login')">
                    <span class="material-symbols-outlined">login</span> Login
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openAuthActionModal('register')">
                    <span class="material-symbols-outlined">person_add</span> Registration ${isReg ? '(Mono Locked)' : ''}
                </button>
                <button type="button" class="btn btn-gold btn-sm" onclick="openAuthActionModal('forgot_key')" ${isLocked50d ? 'disabled' : ''}>
                    <span class="material-symbols-outlined">key</span> Forgot / New Security Key
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="sendFirebasePasswordResetNow()">
                    <span class="material-symbols-outlined">forward_to_inbox</span> Email Password Reset Link
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openAuthActionModal('recovery_25d')" ${isLocked50d ? 'disabled' : ''}>
                    <span class="material-symbols-outlined">schedule_send</span> 25-Day Key Recovery
                </button>
                <button type="button" class="btn btn-danger-outline btn-sm" onclick="lockPortalImmediately()">
                    <span class="material-symbols-outlined">lock</span> Lock This Device
                </button>
            </div>
        </div>
    `;
}

/* --------------------------------------------------------------------------
   6. AUTH ACTION MODALS (LOGIN, REGISTRATION, DISMISS, FORGOT KEY, 25D RECOVERY)
   -------------------------------------------------------------------------- */
function startDismissDevice(deviceId) {
    dismissTargetDeviceId = deviceId;
    openAuthActionModal('dismiss_device');
}

function closeAuthActionModal() {
    const el = document.getElementById('sovereign-auth-modal-root');
    if (el) el.remove();
    authModalMode = null;
}

function openAuthActionModal(mode) {
    authModalMode = mode;
    let root = document.getElementById('sovereign-auth-modal-root');
    if (!root) {
        root = document.createElement('div');
        root.id = 'sovereign-auth-modal-root';
        document.body.appendChild(root);
    }

    const isReg = Boolean(sovereignAuthState && sovereignAuthState.registered);
    let title = '';
    let bodyHtml = '';

    if (mode === 'login') {
        title = 'Owner Login (Firebase Authentication)';
        bodyHtml = `
            <form onsubmit="handleOwnerLoginSubmit(event)">
                <div class="form-group">
                    <label class="field-label">Owner Email ID *</label>
                    <input type="email" id="am-login-email" class="form-input" placeholder="Enter registered email..." required>
                </div>
                <div class="form-group">
                    <label class="field-label">Password *</label>
                    <input type="password" id="am-login-pass" class="form-input" placeholder="Enter Firebase password..." required>
                </div>
                <div id="am-err" class="auth-gate-error" style="display:none;"></div>
                <div style="display:flex; gap:8px; justify-content:space-between; flex-wrap:wrap; margin-top:12px;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="sendFirebasePasswordResetNow()">Forgot Password? (Send Email)</button>
                    <button type="submit" class="btn btn-primary btn-sm">Sign In via Firebase</button>
                </div>
            </form>
        `;
    } else if (mode === 'register') {
        title = 'Mono-Account Registration (Single Owner Only)';
        if (isReg) {
            bodyHtml = `
                <div class="auth-gate-notice">
                    <strong>Single-Owner Mono-Account Lock Active:</strong><br>
                    This portal permits only ONE registered owner account (${escHtml(sovereignAuthState.profile.name)} • ${escHtml(sovereignAuthState.profile.email)}). Additional registrations are permanently disabled for security.
                </div>
                <div style="text-align:right; margin-top:12px;">
                    <button type="button" class="btn btn-primary btn-sm" onclick="closeAuthActionModal()">Close</button>
                </div>
            `;
        } else {
            bodyHtml = `
                <form onsubmit="handleMonoRegisterSubmit(event)">
                    <div class="form-group"><label class="field-label">Full Name *</label><input type="text" id="am-reg-name" class="form-input" required></div>
                    <div class="form-group"><label class="field-label">Date of Birth *</label><input type="date" id="am-reg-dob" class="form-input" required></div>
                    <div class="form-group"><label class="field-label">Email ID *</label><input type="email" id="am-reg-email" class="form-input" required></div>
                    <div class="form-group"><label class="field-label">Password (min 8 chars) *</label><input type="password" id="am-reg-pass" class="form-input" minlength="8" required></div>
                    <div id="am-err" class="auth-gate-error" style="display:none;"></div>
                    <button type="submit" class="btn btn-primary btn-block" style="margin-top:10px;">Register Mono-Account &amp; Generate 12-Digit Key</button>
                </form>
            `;
        }
    } else if (mode === 'dismiss_device') {
        const targetSess = (sovereignAuthState && sovereignAuthState.sessions && sovereignAuthState.sessions[dismissTargetDeviceId]) || {};
        title = `Dismiss Device: ${targetSess.deviceName || 'Target Device'}`;
        bodyHtml = `
            <p class="muted-sub" style="margin-bottom:10px;">
                To permanently terminate this session (IP: <strong>${escHtml(targetSess.ip || '—')}</strong>), verify your 12-Digit Security Key AND your Email &amp; Password.
            </p>
            <form onsubmit="handleDismissDeviceSubmit(event)">
                <div class="form-group"><label class="field-label">12-Digit Alphanumeric Security Key *</label><input type="password" id="am-dis-key" class="form-input" placeholder="XXXX-XXXX-XXXX" required></div>
                <div class="form-group"><label class="field-label">Owner Email ID *</label><input type="email" id="am-dis-email" class="form-input" required></div>
                <div class="form-group"><label class="field-label">Owner Password *</label><input type="password" id="am-dis-pass" class="form-input" required></div>
                <div id="am-err" class="auth-gate-error" style="display:none;"></div>
                <button type="submit" class="btn btn-danger-outline btn-block" style="margin-top:10px;">Confirm &amp; Terminate Device Session</button>
            </form>
        `;
    } else if (mode === 'forgot_key') {
        title = 'Forgot / Regenerate 12-Digit Security Key';
        bodyHtml = `
            <p class="muted-sub" style="margin-bottom:10px;">
                Verify your Firebase Email, Password &amp; Date of Birth to generate a brand-new 12-digit alphanumeric Security Key.
            </p>
            <form onsubmit="handleForgotKeySubmit(event)">
                <div class="form-group"><label class="field-label">Registered Email ID *</label><input type="email" id="am-fk-email" class="form-input" required></div>
                <div class="form-group"><label class="field-label">Firebase Password *</label><input type="password" id="am-fk-pass" class="form-input" required></div>
                <div class="form-group"><label class="field-label">Date of Birth (Verification) *</label><input type="date" id="am-fk-dob" class="form-input" required></div>
                <div id="am-err" class="auth-gate-error" style="display:none;"></div>
                <div style="display:flex; gap:8px; justify-content:space-between; flex-wrap:wrap; margin-top:12px;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="sendFirebasePasswordResetNow()">Send Password Reset Email</button>
                    <button type="submit" class="btn btn-gold btn-sm">Generate New 12-Digit Key</button>
                </div>
            </form>
        `;
    } else if (mode === 'recovery_25d') {
        title = '25-Day Emergency Account Recovery Protocol';
        bodyHtml = `
            <p class="muted-sub" style="margin-bottom:10px;">
                Forgot both Email &amp; Password? Submit a 25-day recovery request using your current 12-Digit Security Key. After 25 days, a new Security Key activates ONLY on this device and terminates all old sessions. If cancelled from another device, a <strong>50-day global lock</strong> is triggered.
            </p>
            <form onsubmit="handle25DayRecoverySubmit(event)">
                <div class="form-group"><label class="field-label">Current 12-Digit Security Key *</label><input type="password" id="am-rec-key" class="form-input" placeholder="XXXX-XXXX-XXXX" required></div>
                <div class="form-group"><label class="field-label">Full Name (Verification) *</label><input type="text" id="am-rec-name" class="form-input" required></div>
                <div class="form-group"><label class="field-label">Date of Birth (Verification) *</label><input type="date" id="am-rec-dob" class="form-input" required></div>
                <div class="form-group"><label class="field-label">New Email ID *</label><input type="email" id="am-rec-email" class="form-input" required></div>
                <div class="form-group"><label class="field-label">New Password *</label><input type="password" id="am-rec-pass" class="form-input" minlength="8" required></div>
                <div id="am-err" class="auth-gate-error" style="display:none;"></div>
                <button type="submit" class="btn btn-primary btn-block" style="margin-top:10px;">Submit 25-Day Recovery Request</button>
            </form>
        `;
    } else if (mode === 'new_key_reveal') {
        title = 'New 12-Digit Security Key Generated';
        bodyHtml = `
            <p class="muted-sub" style="margin-bottom:10px;">Save this key securely right now! It is NOT stored in plain text anywhere in code or Firebase.</p>
            <div class="revealed-key-box">${escHtml(newlyGeneratedKeyReveal)}</div>
            <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:14px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="navigator.clipboard && navigator.clipboard.writeText('${escHtml(newlyGeneratedKeyReveal)}'); showToast('Security Key Copied ✓')">Copy Key</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="closeAuthActionModal()">Done</button>
            </div>
        `;
    }

    root.innerHTML = `
        <div class="auth-modal-backdrop" onclick="if(event.target===this) closeAuthActionModal()">
            <div class="auth-modal-card">
                <div class="auth-modal-head">
                    <h3>${escHtml(title)}</h3>
                    <button type="button" class="icon-close-btn" onclick="closeAuthActionModal()">✕</button>
                </div>
                <div class="auth-modal-body">${bodyHtml}</div>
            </div>
        </div>
    `;
}

function showAmErr(msg) {
    const el = document.getElementById('am-err');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
}

async function sendFirebasePasswordResetNow() {
    const email = (sovereignAuthState && sovereignAuthState.profile && sovereignAuthState.profile.email)
        || window.prompt('Enter your registered Email ID to receive the Firebase Password Reset link:', '');
    if (!email) return;
    if (!firebaseAuth) {
        showToast('Firebase Auth SDK not ready.');
        return;
    }
    try {
        await firebaseAuth.sendPasswordResetEmail(email.trim());
        showToast(`Password Reset Link sent to ${email.trim()} ✓`);
    } catch (err) {
        showToast('Could not send reset email: ' + (err.message || err));
    }
}

async function handleOwnerLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('am-login-email').value.trim();
    const pass = document.getElementById('am-login-pass').value;
    try {
        await firebaseAuth.signInWithEmailAndPassword(email, pass);
        showToast('Firebase Owner Login Verified ✓');
        closeAuthActionModal();
    } catch (err) {
        showAmErr(err.message || 'Invalid Email or Password.');
    }
}

async function handleMonoRegisterSubmit(e) {
    e.preventDefault();
    if (sovereignAuthState && sovereignAuthState.registered) {
        showAmErr('Mono-account is already registered.');
        return;
    }
    const name = document.getElementById('am-reg-name').value.trim();
    const dob = document.getElementById('am-reg-dob').value;
    const email = document.getElementById('am-reg-email').value.trim();
    const pass = document.getElementById('am-reg-pass').value;

    try {
        const cred = await firebaseAuth.createUserWithEmailAndPassword(email, pass);
        const newKey = generateRandom12CharKey();
        const salt = generateRandomSaltHex();
        const hash = await computeSaltedSha256(salt, newKey);
        const now = Date.now();

        await firebaseDB.ref(SOVEREIGN_AUTH_NODE).set({
            registered: true,
            monoAccountLocked: true,
            ownerUid: cred.user.uid,
            profile: { name, email, dob, dobDisplay: dob, registeredAt: now },
            security: { keySalt: salt, keyHash: hash, keyUpdatedAt: now, keyLockUntil: 0, lockReason: '' },
            recoveryRequest: null
        });

        newlyGeneratedKeyReveal = formatSecurityKey(newKey);
        openAuthActionModal('new_key_reveal');
        showToast('Mono-Account Registered ✓');
    } catch (err) {
        showAmErr(err.message || 'Registration failed.');
    }
}

async function handleDismissDeviceSubmit(e) {
    e.preventDefault();
    const key = document.getElementById('am-dis-key').value;
    const email = document.getElementById('am-dis-email').value.trim();
    const pass = document.getElementById('am-dis-pass').value;

    const keyCheck = await verifySecurityKeyAgainstCloud(key);
    if (!keyCheck.ok) { showAmErr(keyCheck.error); return; }

    try {
        const cred = await firebaseAuth.signInWithEmailAndPassword(email, pass);
        if (sovereignAuthState && sovereignAuthState.ownerUid && cred.user && cred.user.uid !== sovereignAuthState.ownerUid) {
            showAmErr('Access Denied: Signed-in account does not match registered owner UID.');
            return;
        }
        const now = typeof getServerNowMs === 'function' ? getServerNowMs() : Date.now();
        await firebaseDB.ref(`${SOVEREIGN_AUTH_NODE}/sessions/${dismissTargetDeviceId}`).update({
            status: 'TERMINATED',
            terminatedAt: now,
            terminatedBy: getOrCreateDeviceId()
        });
        if (dismissTargetDeviceId === getOrCreateDeviceId()) {
            clearLocalSession();
            isPortalUnlocked = false;
        }
        closeAuthActionModal();
        playTacticalSound('tick');
        showToast('Device Session Terminated Successfully ✓');
    } catch (err) {
        showAmErr('Email/Password verification failed: ' + (err.message || 'Invalid credentials'));
    }
}

async function handleForgotKeySubmit(e) {
    e.preventDefault();
    const sec = (sovereignAuthState && sovereignAuthState.security) || {};
    const nowServer = typeof getServerNowMs === 'function' ? getServerNowMs() : Date.now();
    if (sec.keyLockUntil && sec.keyLockUntil > nowServer) {
        showAmErr('50-Day Security Key Change Lock is active. Cannot regenerate key right now.');
        return;
    }

    const email = document.getElementById('am-fk-email').value.trim();
    const pass = document.getElementById('am-fk-pass').value;
    const dob = document.getElementById('am-fk-dob').value;

    const storedDob = sovereignAuthState && sovereignAuthState.profile && sovereignAuthState.profile.dob;
    if (storedDob && dob !== storedDob) {
        showAmErr('Date of Birth does not match registered owner profile.');
        return;
    }

    try {
        const cred = await firebaseAuth.signInWithEmailAndPassword(email, pass);
        if (sovereignAuthState && sovereignAuthState.ownerUid && cred.user && cred.user.uid !== sovereignAuthState.ownerUid) {
            showAmErr('Access Denied: Signed-in account does not match registered owner UID.');
            return;
        }
        const newKey = generateRandom12CharKey();
        const salt = generateRandomSaltHex();
        const hash = await computeSaltedSha256(salt, newKey);
        const now = typeof getServerNowMs === 'function' ? getServerNowMs() : Date.now();

        await firebaseDB.ref(`${SOVEREIGN_AUTH_NODE}/security`).update({
            keySalt: salt,
            keyHash: hash,
            keyUpdatedAt: now
        });

        // Update current device session so owner stays logged in
        const myId = getOrCreateDeviceId();
        const expiresAt = now + SESSION_DURATION_MS;
        await touchCurrentDeviceSession(expiresAt);
        setLocalSession({ deviceId: myId, linkedAt: now, expiresAt, keyUpdatedAt: now, status: 'ACTIVE' });

        newlyGeneratedKeyReveal = formatSecurityKey(newKey);
        openAuthActionModal('new_key_reveal');
        playTacticalSound('fanfare');
        showToast('New 12-Digit Security Key Generated ✓');
    } catch (err) {
        showAmErr('Firebase Email/Password verification failed: ' + (err.message || 'Invalid credentials'));
    }
}

async function handle25DayRecoverySubmit(e) {
    e.preventDefault();
    const sec = (sovereignAuthState && sovereignAuthState.security) || {};
    if (sec.keyLockUntil && sec.keyLockUntil > Date.now()) {
        showAmErr('50-Day Security Key Change Lock is active. Recovery requests are blocked.');
        return;
    }

    const key = document.getElementById('am-rec-key').value;
    const name = document.getElementById('am-rec-name').value.trim().toLowerCase();
    const dob = document.getElementById('am-rec-dob').value;
    const newEmail = document.getElementById('am-rec-email').value.trim();
    const newPass = document.getElementById('am-rec-pass').value;

    const keyCheck = await verifySecurityKeyAgainstCloud(key);
    if (!keyCheck.ok) { showAmErr(keyCheck.error); return; }

    const prof = (sovereignAuthState && sovereignAuthState.profile) || {};
    if (prof.name && name !== prof.name.toLowerCase()) {
        showAmErr('Owner Full Name does not match registered profile.');
        return;
    }
    if (prof.dob && dob !== prof.dob) {
        showAmErr('Date of Birth does not match registered profile.');
        return;
    }

    const dev = detectDeviceProfile();
    const geo = await fetchPublicIpAndLocation();
    const now = Date.now();
    const passHash = await computeSaltedSha256(dev.deviceId, newPass);

    await firebaseDB.ref(`${SOVEREIGN_AUTH_NODE}/recoveryRequest`).set({
        status: 'PENDING',
        requestedAt: now,
        activatesAt: now + RECOVERY_WAIT_MS,
        requestDeviceId: dev.deviceId,
        requestDeviceName: dev.deviceName,
        requestIp: geo.ip,
        requestLocation: geo.location,
        newEmail,
        newPassCommitment: passHash
    });

    closeAuthActionModal();
    playTacticalSound('tick');
    showToast('25-Day Recovery Request Submitted • Activates on This Device in 25 Days');
}
