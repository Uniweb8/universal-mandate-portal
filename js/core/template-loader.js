/* ==========================================================================
   js/core/template-loader.js — Cache-Busted HTML View Loader & HD Print
   ========================================================================== */

const APP_ASSET_VERSION = '3.0';
const viewTemplateCache = {};

async function loadViewTemplate(viewFileName) {
    if (viewTemplateCache[viewFileName]) {
        return viewTemplateCache[viewFileName];
    }
    try {
        const resp = await fetch(`views/${viewFileName}?v=${APP_ASSET_VERSION}`, { cache: 'no-store' });
        if (resp.ok) {
            const html = await resp.text();
            viewTemplateCache[viewFileName] = html;
            return html;
        }
    } catch (err) {
        // Fallback when opened directly via file:// protocol without a web server
    }
    if (window.FALLBACK_VIEW_TEMPLATES && window.FALLBACK_VIEW_TEMPLATES[viewFileName]) {
        return window.FALLBACK_VIEW_TEMPLATES[viewFileName];
    }
    return `<div class="surface-card">Unable to load view template: ${escHtml(viewFileName)}</div>`;
}

async function mountViewTemplate(container, viewFileName) {
    const html = await loadViewTemplate(viewFileName);
    container.innerHTML = html;
}

function triggerHDPrint() {
    const anyOverlayOpen = Array.from(document.querySelectorAll('.overlay-screen'))
        .some(el => el.classList.contains('active'));
    if (anyOverlayOpen) {
        document.body.classList.add('printing-modal');
    } else {
        document.body.classList.remove('printing-modal');
    }
    window.print();
    setTimeout(() => {
        document.body.classList.remove('printing-modal');
    }, 500);
}
