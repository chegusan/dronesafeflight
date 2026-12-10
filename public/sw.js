const CACHE_NAME = "dsf-shell-v3";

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
      // Hashed /assets/ never change: cache-first. The page itself must be
      // network-first, or every deploy stays invisible behind the old shell.
      if (url.pathname.startsWith("/assets/")) {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      }
      try {
        const response = await fetch(request);
        if (response.ok && shellAsset)
          await cache.put(request, response.clone());
        if (response.ok && navigation)
          await cache.put("/index.html", response.clone());
        return response;
      } catch (error) {
        const cached =
          (await cache.match(request)) ||
          (await cache.match(url.pathname)) ||
          (navigation ? await cache.match("/index.html") : undefined);
        if (cached) return cached;
        throw error;
      }
    })(),
  );
});
