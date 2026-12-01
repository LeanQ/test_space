import {deriveSessionKey, decryptBytes, fromBase64, manifestContext} from './access-crypto-v2.js';
const form=document.querySelector('#unlock'),password=document.querySelector('#password'),enter=document.querySelector('#enter'),status=document.querySelector('#status'),gate=document.querySelector('#gate');
let session, frame, ready;
function sendSession(){
 return new Promise((resolve,reject)=>{
  const controller=navigator.serviceWorker.controller;
  if(!controller){reject(new Error('Safari todavía no terminó de activar el acceso. Volvé a intentarlo. (A01)'));return;}
  const channel=new MessageChannel();
  const finish=error=>{clearTimeout(timer);channel.port1.close();error?reject(error):resolve();};
  const timer=setTimeout(()=>finish(new Error('Safari no respondió al preparar el acceso. Cerrá esta pestaña y abrí el enlace de nuevo. (A03)')),30000);
  channel.port1.onmessage=e=>finish(e.data?.ok?null:new Error(e.data?.code==='VERSION_MISMATCH'?'Hay una actualización pendiente. Cerrá las otras pestañas y volvé a abrir este enlace. (A02)':'No se pudo activar el acceso. Volvé a ingresar la clave. ('+(e.data?.code??'A04')+')'));
  channel.port1.onmessageerror=()=>finish(new Error('Safari no pudo recibir la confirmación de acceso. (A05)'));
  channel.port1.start();
  // No CryptoKey in the message: older iPad Safari silently drops those packets.
  try{controller.postMessage({type:'SESSION',...session},[channel.port2]);}catch{finish(new Error('Safari no pudo enviar la solicitud de acceso. (A06)'));}
 });
}
async function activateRegistration(registration){
 const installing=registration.installing;
 if(installing)await new Promise((resolve,reject)=>{
  const changed=()=>{if(installing.state==='installed'){installing.removeEventListener('statechange',changed);resolve();}else if(installing.state==='redundant'){installing.removeEventListener('statechange',changed);reject(new Error('La descarga no se completó. Revisá la conexión y volvé a intentar. (A07)'));}};
  installing.addEventListener('statechange',changed);changed();
 });
 if(registration.waiting)await new Promise((resolve,reject)=>{
  const changed=()=>{clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',changed);resolve();};
  const timer=setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',changed);reject(new Error('Safari no activó la actualización. Cerrá las otras pestañas y reintentá. (A08)'));},20000);
  navigator.serviceWorker.addEventListener('controllerchange',changed);
  registration.waiting.postMessage({type:'ACTIVATE'});
 });
 await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
}
async function prepare(){
 if(!isSecureContext||!crypto.subtle||!('serviceWorker' in navigator))throw new Error('Abrí el enlace HTTPS en Safari o Chrome actualizado. No se puede abrir como archivo.');
 navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type==='PROGRESS'&&!session)status.textContent=`Preparando archivos: ${e.data.done} de ${e.data.total}. La primera vez puede tardar un momento.`;
  if(e.data?.type==='NEED_SESSION'&&session&&e.source===navigator.serviceWorker.controller)sendSession().catch(()=>{status.textContent='Volvé a ingresar la clave.';});
 });
 const registration=await navigator.serviceWorker.register('./sw.js?access=2',{updateViaCache:'none'});
 await activateRegistration(registration);
}
form.addEventListener('submit',async e=>{
 e.preventDefault();enter.disabled=true;status.textContent='Preparando el juego…';
 const secret=password.value;password.value='';
 try{
  ready??=prepare().catch(error=>{ready=undefined;throw error;});await ready;
  const configResponse=await fetch('./config.json');if(!configResponse.ok)throw new Error('No se pudieron cargar los archivos. Volvé a intentarlo con conexión.');
  const config=await configResponse.json(),response=await fetch('./manifest.bin');
  if(!response.ok)throw new Error('No se pudieron cargar los archivos.');
  const {key,keyBytes}=await deriveSessionKey(secret,fromBase64(config.salt),config.iterations);
  let manifest;
  try{manifest=JSON.parse(new TextDecoder().decode(await decryptBytes(key,await response.arrayBuffer(),manifestContext)));}
  catch{throw new Error('La clave no es correcta o la descarga está dañada. Revisá la clave y volvé a intentar.');}
  session={keyBytes,manifest,version:config.version};await sendSession();
  frame=document.createElement('iframe');frame.id='game-frame';frame.title='Juego';frame.allow='autoplay; fullscreen';frame.src='./_game/index.html';document.body.append(frame);
  gate.hidden=true;status.textContent='';
 }catch(error){session?.keyBytes?.fill(0);session=undefined;status.textContent=error.message;password.focus();}
 finally{enter.disabled=false;}
});
