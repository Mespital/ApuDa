const CACHE='future-compass-20261213-v250-integrated-candidate';
const ASSETS=["diary-backup.js","diary-ink.js","watch-link.css","schedule-update.js","today-focus.js","today-focus.css","watch-link.js","simple-mode.js","dashboard.js","study-chat-drive.js","audio-vault.js","textbook.js","vendor/pdfjs/pdf.min.js","vendor/pdfjs/pdf.worker.min.js","tablet.js","design-tidy.js","subject-color.js","motion.js","tablet.css","polish.js","ui-system.css","exam-plan.js","grades.js","course-helper.js","school-live.js","school-live.json","dark-mode.js","habits.js","future-signals.js","career-path.js","career-plus.js","career-explorer.js","textbooks.js","app-ui.js","app-ui.css","review-hub.js","study-commands.js","study-brief.js","study-brief.css","academy-occurrences.js","today-tidy.js","study-theme.css","next-3h.js","meal-week.js","review-recall.js","home-simple.js","safety.js","study-boost.js","shiro-ai.js","study-log.js","focus-mode.js","push.js","kid-plus.js","app-nav.js","parent-view.js","cozy-study-sm.webp","talk-note.js","lesson-context.js","lesson-context.css","shiro-study.js","planner.js","study-app.js","study-app.css","characters.js","route.js","family-sync.js","today.html","today-view.js","academy.js","usage.js","curriculum-kr.js","holidays-kr.js","study-week.js","school-config.js","school-today.js","school.json","hub.html","hub/study-hub.js","hub/study-hub.css","hub/study-hub-data.js","hub/sites.json","hub/routes.json","future.html","future-link.js","pin-gate.js","pin-gate.css","share-cover-v2.jpg","study-device.js","study-next.js","study-plus.js","studylab.html","promptlab70.html","study.html","study.js","study.css","focus-ui.js","focus-ui.css","shiro-help.js","shiro-help.css","know-me.html","know-me.css","know-me.js","know-me-data.js","know-me-entry.js","career-depth.js", "career-depth.css", "career-lab.js", "career-lab.css", "phone-friend.jpg", "cozy-study.jpg", "future-friend.jpg", "shiro-letter.jpg", "./", "index.html", "ui.css", "app.css", "explore.js", "shell.js", "news.js", "news.json", "manifest.webmanifest", "app-icon.svg", "app-icon-192.png", "app-icon-512.png", "icons/stethoscope.svg", "icons/newspaper.svg", "icons/heart.svg", "icons/arrow-up-right.svg", "icons/building-2.svg", "icons/palette.svg", "icons/leaf.svg", "icons/shield-check.svg", "icons/chart-no-axes-combined.svg", "icons/house.svg", "icons/lightbulb.svg", "icons/graduation-cap.svg", "icons/flask-conical.svg", "icons/sparkles.svg", "icons/circle-check.svg", "icons/bot.svg", "icons/download.svg", "icons/wheat.svg", "icons/menu.svg", "icons/book-open.svg", "icons/compass.svg", "icons/cpu.svg"];
// V169: bounded cache warming; keep the previous active worker if a required asset fails.
const CORE_ASSETS=["study.html","study.js","planner.js","tablet.js","tablet.css","today-focus.js","today-focus.css","diary-ink.js","diary-backup.js","pin-gate.js","family-sync.js","shiro-study.js","shiro-help.js","review-recall.js","focus-mode.js","study.css","study-app.css","study-theme.css","ui-system.css","pin-gate.css","shiro-help.css","app-nav.js","lesson-context.js","lesson-context.css","characters.js","usage.js","manifest.webmanifest","app-icon-192.png","study-brief.css","dark-mode.js","school-config.js","holidays-kr.js","school-today.js","curriculum-kr.js","study-plus.js","textbooks.js","study-device.js","study-next.js","academy-occurrences.js","today-view.js","academy.js","route.js","study-week.js","audio-vault.js","talk-note.js","parent-view.js","kid-plus.js","push.js","study-log.js","study-boost.js","safety.js","meal-week.js","next-3h.js","study-app.js","shiro-ai.js","home-simple.js","study-brief.js","today-tidy.js","review-hub.js","study-commands.js","future-signals.js","career-path.js","career-plus.js","career-explorer.js","app-ui.js","habits.js","school-live.js","course-helper.js","grades.js","exam-plan.js","dashboard.js","polish.js","textbook.js","design-tidy.js","subject-color.js","motion.js","study-chat-drive.js","simple-mode.js","watch-link.css","watch-link.js","schedule-update.js","vendor/pdfjs/pdf.min.js","vendor/pdfjs/pdf.worker.min.js"];
async function warmAssets(cache,assets,fetcher,required,concurrency=6){
  const failed=[];
  for(let i=0;i<assets.length;i+=concurrency){
    await Promise.all(assets.slice(i,i+concurrency).map(async asset=>{
      try{const r=await fetcher(asset,{cache:'reload'});if(!cacheableAsset(r,asset,asset==='./'))throw Error('response');await cache.put(asset,r)}
      catch(e){failed.push(asset)}
    }));
  }
  if(required.some(a=>failed.includes(a)||!assets.includes(a)))throw Error('required offline assets unavailable');
  return failed;
}
// V209: reject partial responses and HTML error pages masquerading as script/style/data.
function cacheableAsset(response,relative,navigate){
  if(!response||response.status!==200||response.redirected)return false;
  const type=String(response.headers?.get('content-type')||'').split(';')[0].trim().toLowerCase();
  if(navigate||relative.endsWith('.html'))return type==='text/html'||type==='application/xhtml+xml';
  if(relative.endsWith('.js'))return /^(?:text|application)\/(?:x-)?(?:java|ecma)script$/.test(type);
  if(relative.endsWith('.css'))return type==='text/css';
  if(relative.endsWith('.json')||relative.endsWith('.webmanifest'))return type==='application/json'||type==='application/manifest+json'||type.endsWith('+json');
  return true;
}
async function offlineMatch(cache,request,relative){
  try{
    const navigate=request.mode==='navigate';
    for(const [key,options] of [[request,{ignoreSearch:true}],[relative,undefined]]){
      try{const hit=await cache.match(key,options);if(cacheableAsset(hit,relative,navigate))return hit}catch(e){}
    }
    if(request.mode==='navigate'){
      const alias=relative==='study'?'study.html':relative==='today'?'today.html':relative===''?'index.html':null;
      if(alias){const fallback=await cache.match(alias);if(cacheableAsset(fallback,alias,true))return fallback;}
    }
  }catch(e){}
  return null;
}
async function serveAsset(cache,request,relative,fetcher){
  let response;
  try{response=await fetcher(request)}catch(e){return await offlineMatch(cache,request,relative)||new Response('Offline',{status:503})}
  // An HTTP error is not always a disconnect. Never mask 4xx with stale content.
  if(response.status>=500){const cached=await offlineMatch(cache,request,relative);if(cached)return cached}
  if(cacheableAsset(response,relative,request.mode==='navigate')){try{await cache.put(request,response.clone())}catch(e){/* Quota errors must not hide a successful network response. */}}
  else if(response.status===200&&!response.redirected){return await offlineMatch(cache,request,relative)||new Response('Asset unavailable',{status:503})}
  return response;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await warmAssets(cache,ASSETS,fetch,CORE_ASSETS)})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('future-compass-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin)return;const relative=url.pathname.slice(new URL(self.registration.scope).pathname.length);if(event.request.mode==='navigate'&&!['','index.html','study.html','studylab.html','promptlab70.html','today.html','study','today'].includes(relative))return;if(event.request.mode!=='navigate'&&!ASSETS.includes(relative))return;event.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE)}catch(e){return fetch(event.request)}return serveAsset(cache,event.request,relative,fetch)})())});
self.addEventListener('push',event=>{let d={};try{d=event.data?event.data.json():{}}catch{d={body:event.data?event.data.text():''}}event.waitUntil(self.registration.showNotification(d.title||'승준 공부관리 방',{body:d.body||'',icon:'app-icon-192.png',badge:'app-icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'study.html#today'}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();const url=new URL((event.notification.data&&event.notification.data.url)||'study.html#today',self.registration.scope).href;event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const c of list){if(c.url.startsWith(self.registration.scope)&&'focus' in c){if('navigate' in c)c.navigate(url);return c.focus()}}return clients.openWindow(url)}))});
