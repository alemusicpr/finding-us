const CACHE = "victorias-friends-v7";

const SHELL = [
  "/victorias-friends",
  "/victorias-friends/manifest.webmanifest",
  "/victorias-friends/cover.webp?v=3",
  "/audio/jingle-bells.mp3",
  "/apple-touch-icon.png?v=13",
  "/favicon-32.png?v=13",
  "/icons/icon-192.png?v=13",
  "/icons/icon-512.png?v=13",
  "/icons/icon-512-maskable.png?v=13",
  "/icons/icon-1024.png?v=13",
  "/characters/victoria.webp?v=7",
  "/characters/jahselin.webp?v=2",
  "/characters/michael.webp?v=1",
  "/characters/cynthia.webp?v=1",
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
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith("victorias-friends-") && key !== CACHE).map((key) => caches.delete(key))),
      )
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
          caches.open(CACHE).then((cache) => cache.put("/victorias-friends", copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/victorias-friends"))),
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
