// Najprej splet (da pridejo popravki), brez povezave pa shranjena kopija.
const CACHE='premiki-app-46', FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','ozadje2.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('premiki-app-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const net=fetch(r.url,{cache:'no-cache'}).then(async x=>{if(x.ok){const c=await caches.open(CACHE);await c.put(r.url,x.clone())}return x});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),old=await c.match(r,{ignoreSearch:true});
    if(!old)return net;
    const slow=new Promise(k=>setTimeout(()=>k(old),3000));
    return Promise.race([net.then(x=>x.ok?x:old).catch(()=>old),slow]);
  })());
});
