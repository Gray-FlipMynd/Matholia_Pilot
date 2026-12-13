// Replaced at build time with a digest and the complete distribution manifest.
const prefix = 'matholia:' + self.registration.scope + ':';
const version = prefix + 'c662f5a9a9bad9b76fda';
const files = ["./","./0.mp3","./1.mp3","./2.mp3","./3.mp3","./assets/chars_32.png","./assets/chars_mask.png","./assets/crops_32.png","./assets/index-DFDMDE1G.js","./assets/index-D_1EflxP.css","./assets/interior_hd.jpg","./assets/manifest.json","./assets/pets_hd.png","./assets/portraits_hd.png","./assets/tiles_32.png","./assets/web-B-t2r8jG.js","./assets/web-B1zUhA9B.js","./assets/web-B2iVa3Bk.js","./assets/web-CCAPxrYe.js","./assets/wildlife_hd.png","./assets/world_32.png","./content/vault.json","./hof.png","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./index.html","./manifest.webmanifest","./mill.png","./sonne/fest.webp","./sonne/flug.webp","./sonne/fundus.webp","./sonne/himmel.webp","./sonne/hof.webp","./sonne/jahr.webp","./sonne/kinder.webp"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files.map(path =>
    new Request(path, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(prefix) && k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const hit = await cache.match(request,{ignoreSearch:true});
    if (hit) return hit;
    try {return await fetch(request);}
    catch {
      if (request.mode === 'navigate') return await cache.match('./index.html') || Response.error();
      return Response.error();
    }
  })());
});
