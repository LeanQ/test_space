// Replaced by the packager. Only ciphertext and generic access UI are cached.
const VERSION="4a0a0cee2ba42762bc7c";
const PUBLIC_FILES=["acceso.html","access-loader-v2.js","access-crypto-v2.js","index.html","loader.js","crypto.js","gate.css","config.json","manifest.bin","icon.svg","manifest.webmanifest","sw.js","data/80fe7b4e11f45d55befc2d238affaae6.bin","data/834795c54757dcd1e644b9c0d5d51c81.bin","data/c57dd47c3a5245dfd02624459cc15a42.bin","data/ee2a667ed557490eb7197fc62da0ddd4.bin","data/dd5a6ee64c298d158cb1d5233fde67ca.bin","data/a9b3be90a0a990ef079b1fdf5c84c3e3.bin","data/2a3a36c52c461b41f7babaa0b8385dfc.bin","data/cf9ca6e991d50e5835b9169aba2751b5.bin","data/3c8e7225854a48ffc9d69288594940be.bin","data/160cc96079bcf059cd6e7d35524e007e.bin","data/f2365d11126c388d1fa551a69194cfc7.bin","data/eb12f8cbecb211ee5f6268531f9961dd.bin","data/7e7629a2adf6d678b2c040e0589c6f40.bin","data/eae6682a1ea8a51d188314845ede884a.bin","data/29d0b5788f52fe9e950e10991d059177.bin","data/36a8571b81d3cce559a5c8f62a8c09da.bin","data/25b61264e5da58eb80a30887e238478c.bin","data/5dc36af58bff7caffd8f7a2814530141.bin","data/f289882677d4de09263b21a758cd0ffe.bin","data/ed22f99d66fec2049ca0561874e98273.bin","data/5d355dd8598bc29b9d59a9a88582a42f.bin","data/8d946d1da10392b51ddfc2c5b70de33c.bin","data/75c675b775bff75f0d43f9011a52fd2d.bin","data/396505a758d7573e06c74aa173046ba5.bin","data/ffb6c642ae4fe864dad6a6c7ca8ea175.bin","data/740543af9e1d8b8b11211196cbbaf2de.bin","data/fd931f3df0b62a1d26532203a6671edb.bin","data/62f49b41e129b9da8467b9543b81937d.bin","data/3a184f895d1215e4fec98c4d65f341c6.bin","data/254d73fae879d95486565c88bf7c292e.bin","data/f60dee86740ef65f325c45381bad91f5.bin","data/1e66ba0d190ee3c21e0dde47b06985a1.bin","data/f299eaa657751a7200c9b8b141989ef3.bin","data/2705ed84bf2387ce981e036b71f0862e.bin","data/c571856393b1b61ca3103db9330847f2.bin","data/c2c7a06baedf12c098effc213ce5de70.bin","data/24ccecc629335bc48bffb0fedb90512b.bin","data/8e7b3b8d23b24203fb90fd0cd448a0a0.bin","data/fbd209d9be0db1d87b906655331314f8.bin","data/51dcf78ef71eb09dd1c5f824a4c01b40.bin","data/e964edb163e54824e5818497e25ad288.bin","data/9b256763f8d7b31a16d2c0df4e28d2eb.bin","data/a50127cce4f7c42833b7de888c1981fa.bin","data/12b37ef61997a348433a567366e33feb.bin","data/b771d8e03b3f3cafd17820efc3ca8a94.bin"];
const CACHE='test-space-'+VERSION+'-access-2';
const BASE=new URL('./',self.location.href);
let session,restoring;
const gateURL=value=>{try{const url=new URL(value);return url.origin===BASE.origin&&[BASE.pathname,BASE.pathname+'index.html',BASE.pathname+'acceso.html'].includes(url.pathname);}catch{return false;}};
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
  const reply=(ok,code)=>event.ports[0]?.postMessage({ok,code});
  try{
   const client=event.source?.url?event.source:event.source?.id?await self.clients.get(event.source.id):null;
   if(!client||!gateURL(client.url)){reply(false,'INVALID_CLIENT');return;}
   if(event.data?.type==='ACTIVATE'){await self.skipWaiting();return;}
   if(event.data?.type==='LOCK'){session=undefined;return;}
   if(event.data?.type!=='SESSION'){reply(false,'INVALID_MESSAGE');return;}
   if(event.data.version!==VERSION){reply(false,'VERSION_MISMATCH');return;}
   if(!event.data.manifest?.files){reply(false,'INVALID_MANIFEST');return;}
   let key;
   if(Array.isArray(event.data.keyBytes)&&event.data.keyBytes.length===32&&event.data.keyBytes.every(n=>Number.isInteger(n)&&n>=0&&n<=255)){
    const bytes=new Uint8Array(event.data.keyBytes);
    try{key=await crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['decrypt']);}finally{bytes.fill(0);event.data.keyBytes.fill(0);}
   }else if(event.data.key?.type==='secret'&&event.data.key.algorithm?.name==='AES-GCM')key=event.data.key; // Older Chrome tabs.
   else{reply(false,'INVALID_KEY');return;}
   session={key,manifest:event.data.manifest};reply(true);
  }catch{reply(false,'SESSION_ERROR');}
 })());
});
async function getSession(){
 if(session)return session;
 if(!restoring)restoring=(async()=>{
  for(const client of await self.clients.matchAll({type:'window'}))if(gateURL(client.url))client.postMessage({type:'NEED_SESSION'});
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
