// sw.js - Service Worker para AjedrezLab (PWA)
const CACHE_NAME = 'ajedrezlab-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './chess.min.js',
  './stockfish.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

const OFFLINE_HTML_FALLBACK = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AjedrezLab — Sin conexión</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f1f5f9;
      padding: 1.5rem;
      text-align: center;
    }
    .card {
      max-width: 420px;
      background: #182132;
      border: 1px solid #273449;
      border-radius: 16px;
      padding: 1.5rem;
    }
    button {
      margin-top: 1rem;
      padding: 0.65rem 1.2rem;
      border: 0;
      border-radius: 10px;
      background: #0284c7;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Sin conexión</h1>
    <p>No hay caché disponible para esta vista en este momento.</p>
    <button onclick="location.reload()">Reintentar</button>
  </div>
</body>
</html>`;

// Instalación: cachea los archivos esenciales de la app
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// Activación: limpia cachés de versiones anteriores
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

function offlineFallbackResponse(request) {
  if (request.mode === 'navigate' || request.destination === 'document') {
    return new Response(OFFLINE_HTML_FALLBACK, {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }

  return new Response('Recurso no disponible sin conexión.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

// Fetch: red primero para HTML, caché primero para estáticos del mismo origen,
// y respaldo garantizado si falla la red sin caché previa
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;

  // Navegación / HTML: Network-first con respaldo en caché y HTML offline
  if (request.mode === 'navigate' || (isSameOrigin && request.destination === 'document')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
            );
          }
          return response;
        })
        .catch(async () => {
          const cached =
            (await caches.match(request)) ||
            (await caches.match('./index.html')) ||
            (await caches.match('./'));
          return cached || offlineFallbackResponse(request);
        })
    );
    return;
  }

  // Recursos estáticos del mismo origen: Cache-first con actualización segura
  if (isSameOrigin) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              event.waitUntil(
                caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
              );
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }

        const networkResponse = await networkPromise;
        return networkResponse || offlineFallbackResponse(request);
      })
    );
  }
});
