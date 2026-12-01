// Replaced by the packager. Only ciphertext and generic access UI are cached.
const VERSION="97a6c50ff64cc4496bdc";
const PUBLIC_FILES=["index.html","loader.js","crypto.js","gate.css","config.json","manifest.bin","icon.svg","manifest.webmanifest","sw.js","data/e101a3b3651769c0f74f35be3099953b.bin","data/a5fb99868a67eccee15ff18a1c2e7096.bin","data/dcfeb0547e89c3eafad9c437242a5813.bin","data/26989abd6cbc84fe47d767542952e39f.bin","data/1257a06cf73c9b07ea274d771e39e904.bin","data/85692ce4fb33712ebebc184d76bf6c71.bin","data/e60f3f4dcce0338d5e63c31c7de6c9b7.bin","data/b1fd822117a7bab12155e42be4ef151c.bin","data/71700ca5b5adf6bf6c0c2683d3324f53.bin","data/ad1f5db80a03694e48dc32a473134bcd.bin","data/f1cee501a9d2d16a72ba861840a362cc.bin","data/0c2d31a6034f2ea91a68fa64b1c46c89.bin","data/15d1c5eaa1048a505121a45c8e0f3332.bin","data/5c0dd9da9111feb35f1585ab55fba6c4.bin","data/554b908e2d1bd313eb283081ddf95e00.bin","data/ceb47d1d08da41fffdde845e59db781e.bin","data/8d11a6b1bfff06b7e092dcfde5845ac0.bin","data/8dc33426ec11923956eca99dd7c2f7e4.bin","data/9e41b1dcef409bc7b6dfb7463ca412ca.bin","data/6189eaa7e021461f19373d528279826b.bin","data/198a9fd039d273b20ee257ef1414abef.bin","data/d162cd48209712fa509a6991a3153768.bin","data/ffd3cc92c256d3694b74519c2cf5ddab.bin","data/4ecee49e7428786b871f02b0222521b2.bin","data/849b1bacab5b977fd587bd343fd54a93.bin","data/bd787c41c270c59a9e726737601331e7.bin","data/e296c2749832cef513f6755dc3eb053c.bin","data/b5eaa4fe7a91c83ef2939ec80ac61d18.bin","data/259bdc19bba4a3e411ff2ae9b87b8e2a.bin","data/16b342c6934eaee37a66edc3e87620c6.bin","data/900e13636ff2e03c8bab569799d80b60.bin","data/5974bb27acc90770ddef39d143d3bc02.bin","data/80f48c5d45b0ec51ef95366f9beae3e6.bin","data/90d4e1d703caa409ea6ba108a6cdd193.bin","data/c6babe494335422729ad457cc84d325f.bin","data/7f4d92b076e34a18930b3c68f911e1de.bin","data/46d94d27ae561c7a52331d3fe79c3eb5.bin","data/2a3b7c93f2c397d227944e53f35121c5.bin","data/a6309724dd664860c0e6ed76762ac07e.bin","data/74ce439deb52ebcf17e9d6631c082f5f.bin","data/d39cfba6b4143bf803d3622c71cb9bc5.bin","data/476d0b69398466d29f3c269ca730fd37.bin","data/221fd2ce29a3ad5fdcc812459221d78b.bin","data/5d149dfeeaa2abd30eccbe767bf61c24.bin","data/874d870eb4d3045b09981241898f36e0.bin"];
const CACHE='test-space-'+VERSION;
const BASE=new URL('./',self.location.href);
let session,restoring;
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',txt:'text/plain; charset=utf-8',wasm:'application/wasm',mp3:'audio/mpeg',wav:'audio/wav'};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 for(let i=0;i<PUBLIC_FILES.length;i+=3){
  await Promise.all(PUBLIC_FILES.slice(i,i+3).map(async path=>{
   const url=new URL(path,BASE),response=await fetch(url,{cache:'reload'});
   if(!response.ok)throw new Error('Falta un archivo del paquete');await cache.put(url,response);
  }));
  for(const client of await self.clients.matchAll({includeUncontrolled:true,type:'window'}))client.postMessage({type:'PROGRESS',done:Math.min(i+3,PUBLIC_FILES.length),total:PUBLIC_FILES.length});
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('test-space-')&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 event.waitUntil((async()=>{
  const client=event.source?.id?await self.clients.get(event.source.id):null;
  if(!client)return;
  const url=new URL(client.url);
  if(url.origin!==BASE.origin||![BASE.pathname,BASE.pathname+'index.html'].includes(url.pathname))return;
  if(event.data?.type==='LOCK'){session=undefined;return;}
  if(event.data?.type==='SESSION'&&event.data.version===VERSION&&event.data.manifest?.files){
   session={key:event.data.key,manifest:event.data.manifest};
   event.ports[0]?.postMessage({ok:true});
  }else event.ports[0]?.postMessage({ok:false});
 })());
});
async function getSession(){
 if(session)return session;
 if(!restoring)restoring=(async()=>{
  for(const client of await self.clients.matchAll({type:'window'}))if(new URL(client.url).pathname===BASE.pathname||new URL(client.url).pathname===BASE.pathname+'index.html')client.postMessage({type:'NEED_SESSION'});
  for(let i=0;i<100&&!session;i++)await new Promise(resolve=>setTimeout(resolve,50));
  return session;
 })().finally(()=>{restoring=undefined;});
 return restoring;
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 const path=url.pathname.slice(BASE.pathname.length);
 if(path.startsWith('_game/')){
  event.respondWith((async()=>{
   if(!['GET','HEAD'].includes(event.request.method))return new Response('Método no permitido',{status:405});
   const active=await getSession();if(!active)return new Response('Acceso bloqueado. Volvé a la pantalla de acceso.',{status:401,headers:{'Cache-Control':'no-store'}});
   let name;try{name=decodeURIComponent(path.slice(6));}catch{return new Response('',{status:400});}
   if(!Object.hasOwn(active.manifest.files,name))return new Response('',{status:404});
   const file=active.manifest.files[name],cache=await caches.open(CACHE),cipher=await cache.match(new URL(file,BASE));
   if(!cipher)return new Response('Volvé a abrir el enlace con conexión.',{status:503});
   try{
    const bytes=new Uint8Array(await cipher.arrayBuffer());
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode('test_space:file:'+name)},active.key,bytes.slice(12));
    return new Response(event.request.method==='HEAD'?null:data,{headers:{'Content-Type':mime[name.split('.').pop()]??'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
   }catch{return new Response('No se pudo abrir este archivo.',{status:500});}
  })());return;
 }
 if(event.request.method==='GET'&&(path===''||PUBLIC_FILES.includes(path)))event.respondWith((async()=>{
  const cached=await (await caches.open(CACHE)).match(new URL(path||'index.html',BASE));
  return cached??fetch(event.request);
 })());
});
