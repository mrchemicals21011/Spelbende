// Spelbende – service worker: installeerbaar als app, maar altijd eerst het netwerk.
// Zo ziet Sven een nieuwe versie van GitHub Pages meteen, en blijft er alleen een kopie
// over voor als je offline bent. Bij een nieuwe versie van dit bestand worden oude caches opgeruimd.
const VERSION = "2026-12-25-2";
const CACHE = "spelbende-" + VERSION;
const SHELL = [
  "./", "index.html", "style.css", "access.css", "content.js", "app.js", "i18n.js", "tv.js",
  "lib/supabase.js", "lib/qrcode.js", "beheer-sign.js", "beheer-sleutel.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/icon.svg"
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Een los bestand dat mislukt mag de installatie niet tegenhouden.
    await Promise.all(SHELL.map(u => fetch(u, { cache: "reload" }).then(r => r.ok && c.put(u, r)).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("spelbende-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // Alleen eigen bestanden; Supabase, lettertypen en andere sites gaan rechtstreeks het netwerk op.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const fresh = await fetch(req);
      if (fresh.ok && fresh.type === "basic") c.put(req, fresh.clone());
      return fresh;
    } catch (err) {
      const hit = (await c.match(req)) || (req.mode === "navigate" ? await c.match("index.html") : undefined);
      if (hit) return hit;
      throw err;
    }
  })());
});
