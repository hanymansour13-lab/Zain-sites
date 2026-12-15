/*
 * Zain Sites web app: keeps the app itself on the phone so it opens with no
 * signal. The site data is not here: it lives in the phone's IndexedDB,
 * loaded from the data file by the person. Map tiles are never cached.
 * Bump VERSION when any app file changes.
 *
 * The page (index.html) is network first: with signal the newest version
 * opens at once; with no signal (or a slow one, after 4 s) the saved copy.
 * The other files are saved copies first, refreshed in the background.
 */
const VERSION = "zain-sites-web-1.8.1";
const FILES = ["./", "index.html", "leaflet.js", "leaflet.css", "leaflet.markercluster.js",
  "MarkerCluster.css", "MarkerCluster.Default.css", "manifest.webmanifest",
  "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  // cache: "reload" skips the browser's HTTP cache, so a new version never
  // saves a stale copy of the page.
  e.waitUntil(caches.open(VERSION)
    .then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: "reload" }))
      .then((r) => { if (!r.ok) throw new Error(f); return c.put(f, r); }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  const page = e.request.mode === "navigate" || /\/(index\.html)?$/.test(url.pathname);
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const key = page ? "index.html" : e.request;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(page ? new Request(url.href, { cache: "no-store" }) : e.request)
      .then((r) => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    if (page) {
      const slow = new Promise((ok) => setTimeout(() => ok(null), 4000));
      const fresh = await Promise.race([net, slow]);
      return (fresh && fresh.ok ? fresh : null) || hit || (await net) || new Response("Offline", { status: 503 });
    }
    return hit || (await net) || new Response("Offline", { status: 503 });
  }));
});
