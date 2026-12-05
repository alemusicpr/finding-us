const CACHE = "finding-us-v6";

const PORTRAITS = [
  "/characters/victoria.webp",
  "/characters/tulia.webp",
  "/characters/ale.webp",
  "/characters/peggy.webp",
  "/characters/julio.webp",
  "/characters/danna.webp",
  "/characters/lauren.webp",
  "/characters/sam.webp",
  "/characters/mickey.webp",
  "/characters/cookie.webp",
  "/characters/bella.webp",
  "/characters/violet.webp",
  "/characters/delilah.webp",
  "/characters/santiago.webp",
  "/characters/claudia.webp",
  "/characters/pedro.webp",
  "/characters/stephany.webp",
  "/characters/mateo.webp",
  "/characters/julio-mario.webp",
  "/characters/rudy.webp",
  "/characters/camila.webp",
  "/characters/piedad.webp",
  "/characters/german.webp",
  "/characters/thalia.webp",
  "/characters/david.webp",
  "/characters/madeleine.webp",
  "/characters/coco.webp",
  "/characters/max.webp",
  "/characters/isa.webp?v=2",
  "/characters/tono.webp",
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
