/* ==========================================================================
   js/core/template-loader.js — Modular HTML View Loader & HD Print Trigger
   Loads separate HTML files from views/*.html over HTTP/HTTPS (GitHub Pages
   & Live Preview), with embedded fallback support for offline file:// / APK.
   ========================================================================== */

const viewTemplateCache = {};

async function loadViewTemplate(viewFileName) {
    if (viewTemplateCache[viewFileName]) {
        return viewTemplateCache[viewFileName];
    }
    try {
        const resp = await fetch(`views/${viewFileName}`, { cache: 'no-cache' });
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
