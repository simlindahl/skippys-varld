importScripts('./service-worker-assets.js');
const root=new URL(self.registration.scope).pathname;
const prefix='pixi:'+root+':';
const CACHE=prefix+self.assetsManifest.version;
const files=self.assetsManifest.assets.map(a=>a.url).filter(p=>p!=='sw.js'&&!p.endsWith('.pdb')).map(p=>root+p);
const paths=new Set(files);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  let next=0;
  async function fill(){
   while(next<files.length){
    const path=files[next++];
    const response=await fetch(path===root+'index.html'?root:path,{cache:'reload',credentials:'omit'});
    if(!response.ok||response.redirected||(!path.endsWith('.html')&&response.headers.get('content-type')?.includes('text/html')))throw Error(path);
    await cache.put(path,response);
   }
  }
  await Promise.all(Array.from({length:6},fill));
  await self.skipWaiting();
 }catch(e){await caches.delete(CACHE);throw e}
})()));
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>(k.startsWith(prefix)&&k!==CACHE)||k.startsWith('fniss-')||k.startsWith('original-fniss-')).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 const path=u.pathname===root?root+'index.html':u.pathname;
 if(!paths.has(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(path);
  if(!cached)return fetch(req);
  const range=req.headers.get('range');
  if(!range)return cached;
  const part=/^bytes=(\d+)-(\d*)$/.exec(range);
  if(!part)return fetch(req);
  const blob=await cached.blob(),start=Number(part[1]);
  const end=Math.min(blob.size-1,part[2]?Number(part[2]):blob.size-1);
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{
   'Content-Type':blob.type||'audio/mpeg','Accept-Ranges':'bytes',
   'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Content-Length':String(end-start+1)
  }});
 })());
});
