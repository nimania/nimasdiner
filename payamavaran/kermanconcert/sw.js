// Offline cache confined to this app's subdirectory and cache namespace.
const cache = 'nimania-kermanconcert-v1';
const files = ['./','style.css','app.js','qr.js','icons.js','font.woff2','logo.svg','hero.webp','e0.webp','e1.webp','e2.webp','e3.webp','manifest.webmanifest','icon192.png','icon512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(cache).then(c => c.addAll(files))));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request).catch(async () => {
    const c = await caches.open(cache);
    return (await c.match(request)) || (request.mode === 'navigate' ? await c.match('./') : Response.error()) || Response.error();
  }));
});
