// ApuDa 암환자 노트 v3 — 화면은 네트워크 우선(새 버전 즉시 반영), 오프라인이면 캐시
const CACHE='apuda-note-v4.3.16-20261205';
const ASSETS=['./','./index.html','./note-app.js','./note-nearby-er.js','./note-nearby-er.css','./note-storage.js','./note-safety.js','../assets/apuda-ui.js','../assets/apuda-ui.css','./note-kb.js','./apuda-backup.js','../assets/apuda-regimens.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return res})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});

