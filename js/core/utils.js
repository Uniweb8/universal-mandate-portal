/* ==========================================================================
   js/core/utils.js — Escaping, Date Formatting, Overlays & Toast Helpers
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

function getRealTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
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
function showToast(message) {
    const box = document.getElementById('toast-box');
    const msg = document.getElementById('toast-msg');
    if (!box || !msg) return;
    msg.textContent = message;
    box.classList.add('show');
    if (toastTimerRef) clearTimeout(toastTimerRef);
    toastTimerRef = setTimeout(() => box.classList.remove('show'), 2500);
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
