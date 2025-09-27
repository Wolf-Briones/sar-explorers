// Nombre y versión del caché
const CACHE_NAME = "sar-explorers-cache-v1";

// Archivos esenciales (se precachean)
const CORE_ASSETS = [
  "/",
  /* "/index.html", */
  "/manifest.json",
  /* "/styles.css", */
  /* "/main.js", */ // 💡 RUTAS CORREGIDAS SEGÚN TU ESTRUCTURA:
  "/assets/icons/icon512_maskable.png",
  "/assets/icons/icon512_rounded.png",
  "/assets/icons/sar-explorers.png", // Nota: Si tienes un 'icon-192x192.png' en otra ubicación o con otro nombre, // deberás ajustarlo aquí.
];

// Evento: instalación (se guarda el precache)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("SW: Precaching app shell");
      return cache.addAll(CORE_ASSETS);
    })
  );
});

// Evento: activación (limpia cachés viejos)
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("SW: Deleting old cache", key);
            return caches.delete(key);
          }
        })
      )
    )
  );
});

// Estrategia de red: cache-first para assets, network-first para datos dinámicos
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // ⚡ Estrategia especial para mosaicos SAR (MapLibre/Cesium)
  if (
    url.pathname.includes("/tiles/") ||
    url.hostname.includes("tile.openstreetmap.org")
  ) {
    event.respondWith(
      caches.open("sar-tiles-cache").then(
        (cache) =>
          fetch(event.request)
            .then((response) => {
              cache.put(event.request, response.clone()); // guarda mosaicos
              return response;
            })
            .catch(() => cache.match(event.request)) // si no hay red → usa cache
      )
    );
    return;
  }

  // Para todo lo demás: cache-first para estáticos
  if (CORE_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches
        .match(event.request)
        .then((cached) => cached || fetch(event.request))
    );
    return;
  }

  // Network-first para datos dinámicos (API, análisis, comunidad)
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          return caches.open("sar-api-cache").then((cache) => {
            cache.put(event.request, response.clone());
            return response;
          });
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
});
