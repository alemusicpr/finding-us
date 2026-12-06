const CACHE = "finding-us-v10";

const PORTRAITS = [
  "/characters/victoria.webp?v=5",
  "/characters/tulia.webp?v=5",
  "/characters/ale.webp?v=5",
  "/characters/peggy.webp?v=5",
  "/characters/julio.webp?v=5",
  "/characters/danna.webp?v=5",
  "/characters/lauren.webp?v=5",
  "/characters/sam.webp?v=5",
  "/characters/mickey.webp?v=5",
  "/characters/cookie.webp?v=5",
  "/characters/bella.webp?v=5",
  "/characters/violet.webp?v=5",
  "/characters/delilah.webp?v=5",
  "/characters/santiago.webp?v=5",
  "/characters/claudia.webp?v=5",
  "/characters/pedro.webp?v=5",
  "/characters/stephany.webp?v=5",
  "/characters/mateo.webp?v=5",
  "/characters/julio-mario.webp?v=5",
  "/characters/rudy.webp?v=5",
  "/characters/camila.webp?v=5",
  "/characters/piedad.webp?v=5",
  "/characters/german.webp?v=5",
  "/characters/thalia.webp?v=5",
  "/characters/david.webp?v=5",
  "/characters/madeleine.webp?v=5",
  "/characters/coco.webp?v=5",
  "/characters/max.webp?v=5",
  "/characters/isa.webp?v=5",
  "/characters/tono.webp?v=5",
];

const SHELL = [
  "/",
  "/manifest.webmanifest",
  "/cover.webp",
  "/logo.webp",
  "/apple-touch-icon.png",
  "/favicon-32.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-512-maskable.png",
  "/icons/icon-1024.png",
  ...PORTRAITS,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  const urls = event.data && event.data.urls;
  if (!event.data || event.data.type !== "cache" || !Array.isArray(urls)) return;
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(urls.map((url) => cache.add(url).catch(() => undefined)))),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("/", copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
