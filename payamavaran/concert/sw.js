const cache='kc-demo-1'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','style.css','app.js','qr.js','icons.js','font.woff2','logo.svg','hero.webp','e0.webp','e1.webp','e2.webp','e3.webp','manifest.webmanifest','icon192.png','icon512.png']))))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))})
