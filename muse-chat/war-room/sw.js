// Jeff's AI War Room service worker.
// Network-first for the page shell only. Room API and video calls are cross-origin POSTs and are
// never intercepted or cached, so no messages or codes enter this cache.
const CACHE = "jeff-ai-war-room-v10";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "../icon-180.png", "../icon-192.png", "../icon-512.png", "../avatars/nova.svg", "../avatars/j-claude.svg", "../avatars/j-gemini.svg", "../avatars/jeff.svg", "../avatars/j-grok.svg", "../avatars/j-manus.svg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const {request} = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request).then(response => {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(request, copy));
    return response;
  }).catch(() => caches.match(request, {ignoreSearch:true})));
});
