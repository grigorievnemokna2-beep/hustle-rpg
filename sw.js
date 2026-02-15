// HUSTLE RPG v3 — Service Worker
const CACHE_NAME = 'hustle-rpg-v3';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './data.js',
    './engine.js',
    './ui.js',
    './app.js',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
];

// Install — cache all assets
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
    self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

// Fetch — cache-first, fallback to network
self.addEventListener('fetch', (e) => {
    // Don't cache API requests
    if (e.request.url.includes('api.anthropic.com')) {
        e.respondWith(fetch(e.request));
        return;
    }
    // Don't cache Google Fonts dynamically (they're loaded from CDN)
    if (e.request.url.includes('fonts.googleapis.com') || e.request.url.includes('fonts.gstatic.com')) {
        e.respondWith(
            caches.match(e.request).then(cached => cached || fetch(e.request).then(resp => {
                const clone = resp.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
                return resp;
            }))
        );
        return;
    }
    e.respondWith(
        caches.match(e.request).then(cached => {
            if (cached) return cached;
            return fetch(e.request).then(resp => {
                if (resp.ok && resp.type === 'basic') {
                    const clone = resp.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
                }
                return resp;
            });
        }).catch(() => caches.match('./index.html'))
    );
});
