const CACHE_NAME = 'ai-invoicer-cache-v2';
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192x192.svg',
  '/icons/icon-512x512.svg',
  '/index.tsx',
  '/App.tsx',
  '/types.ts',
  '/hooks/useLocalStorage.ts',
  '/hooks/useDebounce.ts',
  '/components/Header.tsx',
  '/components/Dashboard.tsx',
  '/components/InvoiceForm.tsx',
  '/components/InvoiceHistory.tsx',
  '/components/CustomerManager.tsx',
  '/components/InvoicePreview.tsx',
  '/services/geminiService.ts',
  '/services/pdfService.ts',
  // Note: External resources like fonts and scripts from CDNs will be cached on first use via the fetch handler.
];

// Install the service worker and cache the app shell.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache. Caching app shell.');
        return cache.addAll(APP_SHELL_URLS);
      })
      .catch(error => {
        console.error('Failed to cache app shell:', error);
      })
  );
});

// On activate, clean up old caches.
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Intercept fetch requests to enable offline functionality.
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        // Return cached response if found (cache-first strategy).
        if (cachedResponse) {
          return cachedResponse;
        }

        // Otherwise, fetch from network.
        return fetch(event.request).then(
          networkResponse => {
            // We only cache successful GET requests.
            if (
              event.request.method !== 'GET' ||
              !networkResponse || 
              (networkResponse.status !== 200 && networkResponse.status !== 0) // status 0 for opaque responses
            ) {
              return networkResponse;
            }
            
            // Clone the response because it's a stream and can only be consumed once.
            const responseToCache = networkResponse.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          }
        ).catch(error => {
            console.error('Fetch failed; user is likely offline.', error);
            // In a real-world app, you might want to return a custom offline fallback page here.
        });
      })
  );
});