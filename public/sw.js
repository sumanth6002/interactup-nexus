importScripts("/offline-manifest.js");
const { version, urls } = self.INTERACTUP_OFFLINE;
const cacheName = "interactup-shell-" + version;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then(async (cache) => {
    // Leave connections available for the page while installing the offline shell.
    for (let index = 0; index < urls.length; index += 2) {
      await cache.addAll(urls.slice(index, index + 2));
    }
    await self.skipWaiting();
  }));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then(async (keys) => {
    await Promise.all(keys.filter((key) => key.startsWith("interactup-shell-") && key !== cacheName).map((key) => caches.delete(key)));
    await self.clients.claim();
  }));
});

async function respond(request, preferCache) {
  const cache = await caches.open(cacheName).catch(() => null);
  const navigation = request.mode === "navigate";
  const lookup = () => cache?.match(request, { ignoreSearch: navigation }).catch(() => undefined);
  if (preferCache) {
    const cached = await lookup();
    if (cached) return cached;
  }

  try {
    const response = await fetch(request);
    if (cache && response.ok && (!navigation || !new URL(request.url).search)) {
      // A full or unavailable cache must not discard a successful network response.
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = preferCache ? undefined : await lookup();
    if (cached) return cached;
    const offline = navigation ? await cache?.match("/offline/").catch(() => undefined) : undefined;
    return offline ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      url.pathname === "/sw.js" || url.pathname === "/offline-manifest.js") return;
  if (request.destination === "video" || request.headers.has("range")) return;

  const preferCache = url.pathname.startsWith("/_next/static/");
  if (preferCache || request.mode === "navigate" || url.pathname.startsWith("/media/") || url.pathname.endsWith(".txt")) {
    event.respondWith(respond(request, preferCache));
  }
});
