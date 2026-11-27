const CACHE = "flowen-v11";
const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./sprint.js",
  "./sprint-data.js",
  "./pronunciation.js",
  "./pronunciation-data.js",
  "./notebook.js",
  "./notebook-data.js",
  "./practice-import.js",
  "./practice-import-data.js",
  "./listening-library.js",
  "./us-voice.js",
  "./icon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/flowen-coach.png",
  "./manifest.webmanifest",
  "./robots.txt",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("flowen-") && key !== CACHE).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode !== "navigate" && !FILES.some((file) => new URL(file, self.registration.scope).href === event.request.url)) return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(event.request)) || (event.request.mode === "navigate" ? await cache.match("./index.html") : null) || Response.error();
    }),
  );
});
