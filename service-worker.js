const CACHE='appstudio-dashboard-shell-v38-2'
const SHELL=['./','./index.html','./styles.css','./config.js','./app.js','./manifest.webmanifest','./offline.html','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png']
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));self.skipWaiting()})
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))));self.clients.claim()})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  if(url.origin!==self.location.origin)return
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(()=>caches.match('./offline.html')))
    return
  }
  const shellPaths=new Set(SHELL.map(path=>new URL(path,self.location.href).pathname))
  if(!shellPaths.has(url.pathname))return
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));return response})))
})
