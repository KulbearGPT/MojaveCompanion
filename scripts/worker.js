// Every project hosted on the same GitHub Pages domain has its own cache namespace.
const root = self.registration.scope;
const prefix = 'mojave-companion:' + root + ':';
const name = prefix + '__HASH__';
const assets = __ASSETS__.map(file => new URL(file,root).href);
self.addEventListener('install', e => e.waitUntil((async()=>{
  const cache = await caches.open(name);
  await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if(e.request.method!=='GET')return;
  const url = new URL(e.request.url);
  url.search='';url.hash='';
  const key = url.href===root?assets[0]:url.href;
  if(!assets.includes(key))return;
  e.respondWith((async()=>{
    const cache = await caches.open(name);
    if(e.request.mode==='navigate'){
      try{
        const response = await fetch(e.request,{cache:'no-cache'});
        if(response.ok)return response;
      }catch{}
    }
    return (await cache.match(key)) || fetch(e.request);
  })());
});
