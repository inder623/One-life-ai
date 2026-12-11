self.addEventListener('install', (e) => {
    self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
    // यह ब्राउज़र को बताता है कि ऐप ऑफलाइन भी काम कर सकता है
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
