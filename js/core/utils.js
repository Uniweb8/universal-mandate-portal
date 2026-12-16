/* ==========================================================================
   js/core/utils.js — Escaping, Date Helpers, Overlays & Undo-Capable Toast
   ========================================================================== */

function escHtml(val) {
    if (val === null || val === undefined) return '';
    return String(val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

window.__serverTimeOffsetMs = 0;

function getServerNowMs() {
    return Date.now() + (typeof window.__serverTimeOffsetMs === 'number' ? window.__serverTimeOffsetMs : 0);
}

function getServerNowDate() {
    return new Date(getServerNowMs());
}

function getRealTodayStr() {
    const now = getServerNowDate();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getDateOffsetStr(baseDateStr, deltaDays) {
    const [y, m, d] = baseDateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function formatDisplayDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function formatSecToHMS(totalSec) {
    const secNum = Math.max(0, parseInt(totalSec) || 0);
    const h = Math.floor(secNum / 3600);
    const m = Math.floor((secNum % 3600) / 60);
    const s = secNum % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    return `${m}m ${s}s`;
}

let toastTimerRef = null;
let pendingToastUndoCallback = null;

function triggerToastUndoAction() {
    if (typeof pendingToastUndoCallback === 'function') {
        const fn = pendingToastUndoCallback;
        pendingToastUndoCallback = null;
        const box = document.getElementById('toast-box');
        if (box) box.classList.remove('show');
        fn();
    }
}

function showToast(message, options = null) {
    const box = document.getElementById('toast-box');
    const msg = document.getElementById('toast-msg');
    if (!box || !msg) return;

    msg.textContent = message;

    // Remove any previous Undo button
    const existingBtn = document.getElementById('toast-undo-btn');
    if (existingBtn) existingBtn.remove();
    pendingToastUndoCallback = null;

    let duration = 2600;
    if (options && typeof options.onUndo === 'function') {
        pendingToastUndoCallback = options.onUndo;
        duration = options.duration || 5500;
        const undoBtn = document.createElement('button');
        undoBtn.id = 'toast-undo-btn';
        undoBtn.type = 'button';
        undoBtn.className = 'toast-undo-btn';
        undoBtn.textContent = options.undoLabel || 'Undo';
        undoBtn.onclick = triggerToastUndoAction;
        box.appendChild(undoBtn);
    }

    box.classList.add('show');
    if (toastTimerRef) clearTimeout(toastTimerRef);
    toastTimerRef = setTimeout(() => {
        box.classList.remove('show');
        pendingToastUndoCallback = null;
    }, duration);
}

function openOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
}

function closeOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
    if (typeof updateHeaderBadge === 'function') updateHeaderBadge();
    if (typeof currentTab !== 'undefined') {
        if (currentTab === 'daily' && typeof refreshReportDOMSurgically === 'function') {
            refreshReportDOMSurgically(currentSelectedDate, false);
        } else if (typeof renderTab === 'function') {
            renderTab(currentTab, true);
        }
    }
}
