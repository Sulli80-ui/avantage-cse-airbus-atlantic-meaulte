// Service Worker minimal - désactivé temporairement pour le débogage
self.addEventListener('install', (event) => {
  console.log('SW: Installation (cache disabled)');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('SW: Activation (clearing all caches)');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          console.log('SW: Deleting cache:', cacheName);
          return caches.delete(cacheName);
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Ne pas intercepter les requêtes - laisser le navigateur gérer
  return;
});
