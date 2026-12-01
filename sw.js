/**
 * AMOK Alert - Service Worker
 * Gère la mise en cache et les requêtes en mode hors ligne
 */

// Nom et version du cache
const CACHE_NAME = 'amok-cache-v1';

const RESOURCES_TO_CACHE = [
    '/tpi/client/index.html',
    '/tpi/client/js/app.js',
    '/tpi/client/js/config.js',
    '/tpi/client/pwa.js',
    '/tpi/client/manifest.json',
    '/tpi/client/css/styles.css',
    '/tpi/client/images/web-app-manifest-512x512.png',
];

// Installation
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(RESOURCES_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

// Activation
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch
self.addEventListener('fetch', (event) => {
    if (event.request.url.includes('/api/')) return;

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                const clonedResponse = response.clone();
                if (event.request.method === 'GET' && response.status === 200) {
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, clonedResponse);
                    });
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
