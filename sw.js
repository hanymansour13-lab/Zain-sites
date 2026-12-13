/*
 * Zain Sites web app: keeps the app itself on the phone so it opens with no
 * signal. The site data is not here: it lives in the phone's IndexedDB,
 * loaded from the data file by the person. Map tiles are never cached.
 * Bump VERSION when any app file changes.
 */
const VERSION = "zain-sites-web-1.1";
const FILES = ["./", "index.html", "leaflet.js", "leaflet.css", "leaflet.markercluster.js",
  "MarkerCluster.css", "MarkerCluster.Default.css", "manifest.webmanifest",
  "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  // App files: the saved copy first (works offline), refreshed in the background.
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response("Offline", { status: 503 });
  }));
});
