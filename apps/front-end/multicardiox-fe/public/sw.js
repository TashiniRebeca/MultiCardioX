const CACHE_NAME = "multicardiox-cache-v3";
const urlsToCache = [
    "/",
    "/index.html",
    "/manifest.json",
    "/logo1.png",
    "/logo2.png",
    "/vite.svg"
];

// Install: Cache basic assets
self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(urlsToCache).catch(err => console.log("SW: Cache error", err));
        })
    );
});

// Activate: Delete old caches
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log("SW: Clearing old cache", cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    return self.clients.claim();
});

// Fetch: NETWORK FIRST for HTML, Cache for others
self.addEventListener("fetch", (event) => {
    // For navigation (HTML), always try the network first
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).catch(() => {
                return caches.match('/index.html') || caches.match('/');
            })
        );
        return;
    }

    // For other assets, use Cache with Network Fallback
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});
