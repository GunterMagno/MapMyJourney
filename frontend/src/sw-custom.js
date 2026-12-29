/**
 * MapMyJourney - Service Worker personalizado
 * Estrategias de caché:
 * - Assets estáticos (CSS, JS, imágenes): Cache First
 * - API (/api/*): Network First con fallback a caché
 * - Documentos (archivos adjuntos): Cache First
 * - Páginas HTML: Network First
 */

const CACHE_NAME = 'mapmyjourney-v1';
const ASSETS_CACHE = 'mapmyjourney-assets-v1';
const API_CACHE = 'mapmyjourney-api-v1';
const DOCS_CACHE = 'mapmyjourney-docs-v1';

// Rutas de assets que se cachean inmediatamente (install)
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/logo.webp',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-512x512.png',
  '/assets/icons/sidebar/dashboard.svg',
  '/assets/icons/sidebar/expenses.svg',
  '/assets/icons/sidebar/itinerary.svg',
  '/assets/icons/sidebar/documents.svg',
  '/assets/icons/sidebar/share.svg',
  '/assets/icons/sidebar/votes.svg',
  '/assets/icons/sidebar/chat.svg'
];

// Patrones de API que se cachean
const API_CACHE_PATTERNS = [
  /\/api\/trips\//,
  /\/api\/users\//,
  /\/api\/health/
];

// Patrones de documentos (archivos adjuntos)
const DOC_CACHE_PATTERNS = [
  /\/api\/documents\/.*\/file/,
  /\/uploads\//,
  /\/files\//
];

// ============================================================================
// INSTALL - Cachear assets estáticos
// ============================================================================
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(ASSETS_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ============================================================================
// ACTIVATE - Limpiar caches antiguas
// ============================================================================
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME && key !== ASSETS_CACHE && key !== API_CACHE && key !== DOCS_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// ============================================================================
// FETCH - Estrategias por tipo de recurso
// ============================================================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo manejar peticiones del mismo origen o http/https
  if (!request.url.startsWith('http')) return;

  // 1. Assets estáticos: Cache First
  if (STATIC_ASSETS.includes(url.pathname) || url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request, ASSETS_CACHE));
    return;
  }

  // 2. Documentos/archivos adjuntos: Cache First (para ver offline)
  if (DOC_CACHE_PATTERNS.some(p => p.test(url.pathname))) {
    event.respondWith(cacheFirst(request, DOCS_CACHE));
    return;
  }

  // 3. API: Network First con fallback a caché (offline-first para datos)
  if (url.pathname.startsWith('/api/') || API_CACHE_PATTERNS.some(p => p.test(url.pathname))) {
    event.respondWith(networkFirst(request, API_CACHE));
    return;
  }

  // 4. Navegación (HTML): Network First
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // 5. Resto: Cache First con fallback a red
  event.respondWith(cacheFirst(request, CACHE_NAME));
});

// ============================================================================
// ESTRATEGIAS
// ============================================================================

/**
 * Cache First: devolver desde caché si existe, sino de la red y guardar en caché.
 */
function cacheFirst(request, cacheName) {
  return caches.open(cacheName)
    .then((cache) => {
      return cache.match(request)
        .then((cached) => {
          if (cached) return cached;
          return fetch(request)
            .then((response) => {
              if (response.ok) {
                cache.put(request, response.clone());
              }
              return response;
            });
        });
    })
    .catch(() => caches.match('/index.html'));
}

/**
 * Network First: intentar la red, si falla devolver de caché.
 * Para API responses, guarda en caché para uso offline posterior.
 */
function networkFirst(request, cacheName) {
  return caches.open(cacheName)
    .then((cache) => {
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => {
          return cache.match(request)
            .then((cached) => {
              if (cached) return cached;
              // Respuesta de error offline para API
              return new Response(
                JSON.stringify({ error: 'Sin conexión', offline: true }),
                { status: 503, headers: { 'Content-Type': 'application/json' } }
              );
            });
        });
    });
}

// ============================================================================
// BACKGROUND SYNC (esqueleto - se activa cuando el navegador lo soporte)
// ============================================================================
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-trips') {
    event.waitUntil(syncPendingData());
  }
});

async function syncPendingData() {
  // Sincronizar datos pendientes cuando vuelva la conexión
  console.log('[SW] Sincronizando datos pendientes...');
}
