/* ==========================================================================
   sw.js — Universal Mandate Portal Offline PWA Service Worker
   Strategy: Network-First (always fetches fresh GitHub Pages updates online,
   seamless offline fallback when internet is unavailable).
   ========================================================================== */

const CACHE_NAME = 'universal-mandate-pwa-v8.3.1';
const CORE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/state-emblem-india.svg',
    './assets/emblem-crest.png',
    './css/01-variables.css',
    './css/02-layout-responsive.css',
    './css/03-header-nav.css',
    './css/04-home.css',
    './css/05-daily-report.css',
    './css/06-analytics-monthly.css',
    './css/07-constitution-pillars.css',
    './css/08-tools-modals.css',
    './css/09-print-a4.css',
    './css/10-financial-discipline.css',
    './css/11-auth-security.css',
    './css/12-admin-register-bank.css',
    './css/13-supreme-constitution.css',
    './css/14-subject-code.css',
    './css/15-satyamev-plus.css'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(CORE_ASSETS).catch(() => {}))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    // Never intercept Firebase or localhost dev requests
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost' || url.hostname.includes('firebase')) {
        return;
    }

    event.respondWith(
        fetch(req)
            .then(networkResp => {
                if (networkResp && networkResp.status === 200 && url.origin === self.location.origin) {
                    const copy = networkResp.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
                }
                return networkResp;
            })
            .catch(() => caches.match(req).then(cached => {
                if (cached) return cached;
                if (req.mode === 'navigate') return caches.match('./index.html');
                return new Response('', { status: 503, statusText: 'Offline' });
            }))
    );
});
