// Service Worker pour PWA - CSE Airbus Atlantic
const CACHE_NAME = 'cse-airbus-v2';
const DYNAMIC_CACHE = 'cse-dynamic-v2';
const IMAGE_CACHE = 'cse-images-v2';
const API_CACHE = 'cse-api-v2';
const OFFLINE_URL = '/';

// Fichiers statiques à mettre en cache lors de l'installation
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
];

// Durée de vie du cache (7 jours)
const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

// Installation du Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Cache statique ouvert');
      return cache.addAll(STATIC_CACHE_URLS);
    })
  );
  self.skipWaiting();
});

// Activation et nettoyage des anciens caches
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME, DYNAMIC_CACHE, IMAGE_CACHE, API_CACHE];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!cacheWhitelist.includes(cacheName)) {
            console.log('[SW] Suppression ancien cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Helper: Vérifier si le cache est expiré
const isCacheExpired = (response) => {
  if (!response) return true;
  const cachedDate = response.headers.get('sw-cached-date');
  if (!cachedDate) return false;
  const cacheTime = new Date(cachedDate).getTime();
  return Date.now() - cacheTime > CACHE_MAX_AGE;
};

// Stratégies de cache intelligentes
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorer les requêtes non-GET
  if (request.method !== 'GET') return;

  // Stratégie 1: API - Network First avec cache de secours
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const responseClone = response.clone();
          caches.open(API_CACHE).then((cache) => {
            const headers = new Headers(response.headers);
            headers.append('sw-cached-date', new Date().toISOString());
            const cachedResponse = new Response(responseClone.body, {
              status: response.status,
              statusText: response.statusText,
              headers: headers,
            });
            cache.put(request, cachedResponse);
          });
          return response;
        })
        .catch(() => {
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse && !isCacheExpired(cachedResponse)) {
              return cachedResponse;
            }
            return new Response(JSON.stringify({ error: 'Offline' }), {
              headers: { 'Content-Type': 'application/json' },
            });
          });
        })
    );
    return;
  }

  // Stratégie 2: Images - Cache First avec mise à jour en arrière-plan
  if (request.destination === 'image' || url.pathname.match(/\.(jpg|jpeg|png|gif|svg|webp)$/i)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          caches.open(IMAGE_CACHE).then((cache) => {
            cache.put(request, networkResponse.clone());
          });
          return networkResponse;
        });
        
        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Stratégie 3: Assets statiques - Stale While Revalidate
  if (url.pathname.match(/\.(js|css|woff2?|ttf|eot)$/i)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(request, networkResponse.clone());
          });
          return networkResponse;
        });
        
        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Stratégie 4: Pages HTML - Network First
  event.respondWith(
    fetch(request)
      .then((response) => {
        caches.open(DYNAMIC_CACHE).then((cache) => {
          cache.put(request, response.clone());
        });
        return response;
      })
      .catch(() => {
        return caches.match(request).then((cachedResponse) => {
          return cachedResponse || caches.match(OFFLINE_URL);
        });
      })
  );
});

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cloner la réponse car elle ne peut être utilisée qu'une fois
        const responseToCache = response.clone();

        // Mettre en cache la réponse
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return response;
      })
      .catch(() => {
        // Si le réseau échoue, essayer le cache
        return caches.match(event.request).then((response) => {
          if (response) {
            return response;
          }

          // Si pas dans le cache, retourner la page offline
          if (event.request.mode === 'navigate') {
            return caches.match(OFFLINE_URL);
          }
        });
      })
  );
});

// Écouter les messages du client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
