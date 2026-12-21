// Only the Songbook page and its local dependencies. Repertoire snapshots live in localStorage.
const cacheName='songbook-shell-v21';
const root=new URL('./',self.location.href).href;
const assets=['./arrangement.js?v=1','./songbook-data.js?v=editor2','./realbook.html','./band-type.css','/style.css?v=4','/theme.js',
  ...['sans-latin-400-normal','sans-latin-400-italic','sans-latin-600-normal',
      'serif-latin-400-normal','serif-latin-400-italic','serif-latin-600-normal','serif-latin-600-italic']
    .map(font=>'/fonts/ibm-plex-'+font+'.woff2')
].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  const page=await fetch(root+'?shell='+cacheName,{cache:'reload'});
  if(!page.ok)throw Error('Cannot save Songbook');
  await cache.put(root,page);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith('songbook-shell-')&&key!==cacheName)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const reader=req.mode==='navigate'&&url.origin+url.pathname===root+'realbook.html';
  const page=req.mode==='navigate'&&[root,root+'index.html'].includes(url.origin+url.pathname);
  if(!page&&!reader&&!assets.includes(req.url))return;
  const key=page?root:reader?root+'realbook.html':req.url;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName).catch(()=>null);
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),4000);
    try{
      const res=await fetch(req,{signal:controller.signal,cache:'no-cache'});
      if(!res.ok)return await cache?.match(key)||res;
      if(cache&&!res.redirected)await cache.put(key,res.clone()).catch(()=>{});
      return res;
    }catch(err){
      const saved=await cache?.match(key);
      if(saved)return saved;
      throw err;
    }finally{clearTimeout(timer)}
  })());
});
