const CACHE = "finding-us-v18";

const PORTRAITS = [
  "/characters/victoria.webp?v=7",
  "/characters/tulia.webp?v=7",
  "/characters/ale.webp?v=7",
  "/characters/peggy.webp?v=7",
  "/characters/julio.webp?v=7",
  "/characters/danna.webp?v=7",
  "/characters/lauren.webp?v=7",
  "/characters/sam.webp?v=7",
  "/characters/mickey.webp?v=7",
  "/characters/cookie.webp?v=7",
  "/characters/bella.webp?v=7",
  "/characters/violet.webp?v=7",
  "/characters/delilah.webp?v=7",
  "/characters/santiago.webp?v=7",
  "/characters/claudia.webp?v=7",
  "/characters/pedro.webp?v=7",
  "/characters/stephany.webp?v=7",
  "/characters/mateo.webp?v=7",
  "/characters/julio-mario.webp?v=7",
  "/characters/rudy.webp?v=7",
  "/characters/camila.webp?v=7",
  "/characters/piedad.webp?v=7",
  "/characters/german.webp?v=7",
  "/characters/thalia.webp?v=7",
  "/characters/david.webp?v=7",
  "/characters/madeleine.webp?v=7",
  "/characters/coco.webp?v=7",
  "/characters/max.webp?v=7",
  "/characters/isa.webp?v=7",
  "/characters/tono.webp?v=7",
];

const SHELL = [
  "/",
  "/manifest.webmanifest",
  "/cover.webp?v=17",
  "/logo.webp",
  "/audio/jingle-bells.mp3",
  "/apple-touch-icon.png?v=13",
  "/favicon-32.png?v=13",
  "/icons/icon-192.png?v=13",
  "/icons/icon-512.png?v=13",
  "/icons/icon-512-maskable.png?v=13",
  "/icons/icon-1024.png?v=13",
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
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("finding-us-v") && key !== CACHE).map((key) => caches.delete(key))))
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
