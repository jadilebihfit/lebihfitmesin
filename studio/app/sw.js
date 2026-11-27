// service worker minimal: biar bisa di-install jadi aplikasi. Selalu ambil dari server (data selalu terbaru).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
