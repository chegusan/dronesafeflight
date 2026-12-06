const CACHE_NAME = "dsf-shell-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch("/shell-assets.json", { cache: "no-store" });
      const assets = await response.json();
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(Array.isArray(assets) ? assets : ["/", "/index.html"]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (name) => name.startsWith("dsf-shell-") && name !== CACHE_NAME,
          )
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const navigation = request.mode === "navigate";
  const shellAsset =
    url.pathname === "/" ||
    url.pathname === "/index.html" ||
    url.pathname.startsWith("/assets/");
  if (!navigation && !shellAsset) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached =
        (await cache.match(request)) || (await cache.match(url.pathname));
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && shellAsset)
          await cache.put(request, response.clone());
        return response;
      } catch (error) {
        if (navigation) {
          const index = await cache.match("/index.html");
          if (index) return index;
        }
        throw error;
      }
    })(),
  );
});
