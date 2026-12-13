// Replaced at build time with a digest and the complete distribution manifest.
const prefix = 'matholia:' + self.registration.scope + ':';
const version = prefix + '2249add356e20e5399c8';
const files = ["./","./0.mp3","./1.mp3","./2.mp3","./3.mp3","./assets/chars_32.png","./assets/chars_mask.png","./assets/crops_32.png","./assets/index-ChXKpMJx.js","./assets/index-r62lsn2e.css","./assets/interior_hd.jpg","./assets/manifest.json","./assets/pets_hd.png","./assets/portraits_hd.png","./assets/tiles_32.png","./assets/web-B96mwlvD.js","./assets/web-CXim9Oum.js","./assets/web-D8ID11Qm.js","./assets/web-_dzvEw30.js","./assets/wildlife_hd.png","./assets/world_32.png","./content/vault.json","./hof.png","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./index.html","./manifest.webmanifest","./mill.png","./sonne/fest.webp","./sonne/flug.webp","./sonne/fundus.webp","./sonne/himmel.webp","./sonne/hof.webp","./sonne/jahr.webp","./sonne/kinder.webp"];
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
