// Bei jeder Änderung an der App die Versionsnummer erhöhen.
const V='notvorrat-2',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('notvorrat-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const nav=e.request.mode==='navigate';
 e.respondWith(caches.open(V).then(c=>c.match(nav?'./':e.request)).then(r=>r||fetch(e.request)));
});
