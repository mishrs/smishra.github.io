// Only cache the public viewer here. Course files are explicitly saved and opened by the page.
const shell='w27-viewer-5';
const assets=['./','upgrade.js?v=regulars1','present.js?v=sync1','/teaching/classroom.css?v=sync1','present.css?v=projector1','jszip.min.js','/style.css?v=deep8','/brand/Groove-C.svg','/brand/favicon-32.png',
  ...Array.from({length:8},(_,i)=>'/teaching/labs/4870-lab-'+(i+1)+'-task.html?v=regulars1'),
  ...['sans','serif'].flatMap(f=>[400,600].map(w=>'/fonts/ibm-plex-'+f+'-latin-'+w+'-normal.woff2'))]
  .map(p=>new URL(p,self.location).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(shell).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const url=u.pathname==='/teaching/present/index.html'||u.pathname==='/teaching/present/'?assets[0]:u.href;
  if(!assets.includes(url))return;
  e.respondWith(fetch(e.request,{signal:AbortSignal.timeout(3000)}).then(r=>{
    if(!r.ok)throw Error();
    return r;
  }).catch(async()=> (await caches.open(shell)).match(url)));
});
