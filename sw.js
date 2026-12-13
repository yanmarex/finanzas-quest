/* Finanzas Quest: copia local para abrir la app sin conexión. */
const CACHE='fq-c8e0917ff538';
const FILES=['./','index.html','manifest.webmanifest','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fq-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    /* con red se usa la versión nueva; sin red (o muy lenta) la guardada */
    const net=fetch(r).then(res=>{if(res.ok&&!res.redirected)caches.open(CACHE).then(c=>c.put('index.html',res.clone()));return res});
    const slow=new Promise((_,no)=>setTimeout(no,4000));
    e.respondWith(Promise.race([net,slow]).catch(()=>caches.match('index.html').then(h=>h||net)));
    return;
  }
  e.respondWith(caches.match(r).then(h=>h||fetch(r)));
});
