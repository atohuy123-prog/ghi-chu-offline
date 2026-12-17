
const CACHE = "ghi-chu-offline-v1";
const HOME = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.add(
        new Request(HOME, {cache: "reload"})
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  if (event.request.mode !== "navigate") return;
  if (!event.request.url.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);

    try {
      const response = await fetch(HOME, {
        cache: "no-store"
      });
      if (!response.ok) throw new Error();
      await cache.put(HOME, response.clone());
      return response;
    } catch {
      return await cache.match(HOME)
        || new Response("Chua co du lieu offline");
    }
  })());
});
