// Offline support for the Game Night hub.
// NETWORK FIRST: always get the newest files when online, use the cache only when offline.
// Change CACHE to a new name after big updates (gn-v2, gn-v3, ...).
const CACHE = "gn-v2";
const FILES = [
  "./", "index.html", "manifest.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png",
  "fonts/bagel-fat-one.woff2", "fonts/nunito-800.woff2", "fonts/nunito-900.woff2",
  "imposter/", "imposter/index.html", "imposter/words.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // only handle files inside this repo's folder (not Truth or Dare, not other sites)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL("./", self.location).pathname)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
