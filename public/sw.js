const CACHE = "finding-us-v7";

const PORTRAITS = [
  "/characters/victoria.webp?v=3",
  "/characters/tulia.webp?v=3",
  "/characters/ale.webp?v=3",
  "/characters/peggy.webp?v=3",
  "/characters/julio.webp?v=3",
  "/characters/danna.webp?v=3",
  "/characters/lauren.webp?v=3",
  "/characters/sam.webp?v=3",
  "/characters/mickey.webp?v=3",
  "/characters/cookie.webp?v=3",
  "/characters/bella.webp?v=3",
  "/characters/violet.webp?v=3",
  "/characters/delilah.webp?v=3",
  "/characters/santiago.webp?v=3",
  "/characters/claudia.webp?v=3",
  "/characters/pedro.webp?v=3",
  "/characters/stephany.webp?v=3",
  "/characters/mateo.webp?v=3",
  "/characters/julio-mario.webp?v=3",
  "/characters/rudy.webp?v=3",
  "/characters/camila.webp?v=3",
  "/characters/piedad.webp?v=3",
  "/characters/german.webp?v=3",
  "/characters/thalia.webp?v=3",
  "/characters/david.webp?v=3",
  "/characters/madeleine.webp?v=3",
  "/characters/coco.webp?v=3",
  "/characters/max.webp?v=3",
  "/characters/isa.webp?v=3",
  "/characters/tono.webp?v=3",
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
