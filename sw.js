const prefix='weekly-'+self.registration.scope+'-'
const cacheName=prefix+'2.6.4'
const files=['index.html','manifest.webmanifest','arm-180.png','arm-192.png','arm-512.png']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
  if(req.mode!=='navigate' && req.cache==='no-store')return
  const file=req.mode==='navigate'?'index.html':req.url.slice(self.registration.scope.length)
  if(!files.includes(file))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    try{
      const response=await fetch(req,{cache:'no-store'})
      if(response.ok)await cache.put(file,response.clone())
      return response
    }catch(error){return await cache.match(file)||Response.error()}
  })())
})
