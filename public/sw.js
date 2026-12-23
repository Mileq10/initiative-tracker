importScripts("./precache.js");
const scope = self.registration.scope;
const prefix = "initiative:" + scope + ":";
const current = prefix + self.build.version;
const urls = self.build.assets.map(file=>new URL(file,scope).href);
const index = new URL("index.html",scope).href;

self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(current);
    await cache.addAll(urls.map(url=>new Request(url,{cache:"reload"})));
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) {
      if(key.startsWith(prefix) && key!==current) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET") return;
  const url=new URL(event.request.url);
  if(event.request.mode==="navigate") {
    url.search="";
    url.hash="";
  }
  const key=url.href===scope?index:url.href;
  if(!urls.includes(key)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(current);
    return await cache.match(key) || fetch(event.request);
  })());
});
// A waiting build never interrupts an open encounter or another GM tab.
self.addEventListener("message",event=>{
  if(event.data==="status") {
    event.waitUntil((async()=>{
      const cache=await caches.open(current);
      const keys=new Set((await cache.keys()).map(request=>request.url));
      event.source.postMessage({ready:urls.every(url=>keys.has(url)) && keys.has(index)});
    })());
  }
  if(event.data==="activate") event.waitUntil((async()=>{
    const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(clients.some(client=>client.id!==event.source.id && client.url.startsWith(scope))) {
      event.source.postMessage({busy:true});
    } else await self.skipWaiting();
  })());
});
