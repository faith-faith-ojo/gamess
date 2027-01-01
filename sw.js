// Offline support for the Game Night hub.
// NETWORK FIRST: always get the newest files when online, use the cache only when offline.
// Change CACHE to a new name after big updates (gn-v2, gn-v3, ...).
const CACHE = "gn-v29";
const FILES = [
  "./", "index.html", "manifest.json",
  "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-64.png",
  "bagel-fat-one.woff2", "nunito-800.woff2", "nunito-900.woff2",
  "imposter.html", "words.js", "truth-or-dare.html", "never-have-i-ever.html", "nhie-statements.js", "most-likely-to.html", "mlt-questions.js", "hot-potato.html", "hp-categories.js", "paranoia.html", "paranoia-questions.js", "rules.js", "avatar.js", "character.html", "room.html", "gn.js", "settings.html", "stats.html", "admin.html", "login.html", "theme-tokyo.svg", "theme-science.svg", "theme-elements.svg", "theme-dark.svg", "net.js", "qrcode.js",
];

self.addEventListener("install", (e) => {
  // "reload" = skip the browser's own cache, so a new version really gets the new files
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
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
  // music is streamed in parts (range requests): leave it to the browser
  if (e.request.headers.has("range") || /\.(m4a|wav|mp3)$/i.test(new URL(e.request.url).pathname)) return;
  const url = new URL(e.request.url);
  // only handle files inside this repo's folder (not Truth or Dare, not other sites)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL("./", self.location).pathname)) return;
  e.respondWith(
    // "no-cache" = always ask GitHub if the file changed (GitHub otherwise lets phones keep
    // old files for ~10 minutes, so a normal refresh didn't show updates)
    fetch(url.href, { cache: "no-cache", credentials: "same-origin" })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match(url.pathname.endsWith("/") ? "index.html" : url.pathname.split("/").pop())))
  );
});
