/* Norröna Onboard – offline support for patchy ship Wi-Fi.
   Bump VERSION whenever index.html changes to roll out a fresh shell. */
const VERSION = "norrona-v2.1.0";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
const SHELL_CACHE = VERSION + "-shell", RUNTIME = VERSION + "-runtime";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const networkFirst = async (req, key) => {
  const cache = await caches.open(RUNTIME);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(key || req, res.clone());
    return res;
  } catch {
    const hit = await cache.match(key || req);
    if (hit) return hit;
    throw new Error("offline");
  }
};
const staleWhileRevalidate = async req => {
  const cache = await caches.open(RUNTIME);
  const hit = await cache.match(req);
  const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
};

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.endsWith("/admin.html") || url.searchParams.has("preview")) return; // never cache the CMS
  if (url.origin === location.origin) {
    if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) { e.respondWith(networkFirst(req).catch(() => caches.match("index.html"))); return; }
    if (url.pathname.endsWith("data.json")) { e.respondWith(networkFirst(req, new Request(url.origin + url.pathname))); return; }
    e.respondWith(staleWhileRevalidate(req));
    return;
  }
  // Live data: always try network, fall back to last known answer
  if (/azurewebsites\.net/.test(url.hostname)) { e.respondWith(networkFirst(req, new Request(url.origin + url.pathname))); return; }
  if (/open-meteo\.com/.test(url.hostname)) { e.respondWith(networkFirst(req)); return; }
  // Fonts, Leaflet, map tiles, images
  if (/fonts\.(googleapis|gstatic)\.com|unpkg\.com|basemaps\.cartocdn\.com|images\.unsplash\.com|smyrilline\.|githubusercontent\.com/.test(url.hostname)) e.respondWith(staleWhileRevalidate(req));
});
