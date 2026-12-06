const CACHE = "finding-us-v11";

const PORTRAITS = [
  "/characters/victoria.webp?v=6",
  "/characters/tulia.webp?v=6",
  "/characters/ale.webp?v=6",
  "/characters/peggy.webp?v=6",
  "/characters/julio.webp?v=6",
  "/characters/danna.webp?v=6",
  "/characters/lauren.webp?v=6",
  "/characters/sam.webp?v=6",
  "/characters/mickey.webp?v=6",
  "/characters/cookie.webp?v=6",
  "/characters/bella.webp?v=6",
  "/characters/violet.webp?v=6",
  "/characters/delilah.webp?v=6",
  "/characters/santiago.webp?v=6",
  "/characters/claudia.webp?v=6",
  "/characters/pedro.webp?v=6",
  "/characters/stephany.webp?v=6",
  "/characters/mateo.webp?v=6",
  "/characters/julio-mario.webp?v=6",
  "/characters/rudy.webp?v=6",
  "/characters/camila.webp?v=6",
  "/characters/piedad.webp?v=6",
  "/characters/german.webp?v=6",
  "/characters/thalia.webp?v=6",
  "/characters/david.webp?v=6",
  "/characters/madeleine.webp?v=6",
  "/characters/coco.webp?v=6",
  "/characters/max.webp?v=6",
  "/characters/isa.webp?v=6",
  "/characters/tono.webp?v=6",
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
