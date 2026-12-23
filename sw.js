// Bei jeder Änderung an der App die Versionsnummer hier und unten in index.html erhöhen.
const V='notvorrat-10',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
// cache:'reload' umgeht den Browser-Zwischenspeicher, sonst landet bis zu 10 Minuten lang die alte Fassung im Offline-Speicher.
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const alt=(await caches.keys()).filter(k=>k.startsWith('notvorrat-')&&k!==V);
 await Promise.all(alt.map(k=>caches.delete(k)));
 await self.clients.claim();
 // Fassungen bis 9 zeigten zuerst den Offline-Speicher. Offene Seiten einmal neu laden.
 if(alt.some(k=>+k.split('-')[1]<10))for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
// Seite: zuerst Netz, nach 4 Sekunden oder ohne Netz der Offline-Speicher.
async function page(e){
 const c=await caches.open(V),alt=await c.match('./');
 const netz=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(!r.ok||r.redirected)throw 0;await c.put('./',r.clone());return r});
 e.waitUntil(netz.catch(()=>{}));
 if(!alt)return netz;
 return Promise.race([netz.catch(()=>alt),new Promise(r=>setTimeout(()=>r(alt),4000))]).then(r=>r===alt?alt.clone():r);
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){if(u.pathname===new URL('./',location).pathname||u.pathname.endsWith('/index.html'))e.respondWith(page(e));return}
 e.respondWith(caches.open(V).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
