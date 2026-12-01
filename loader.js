import {deriveKey, decryptBytes, fromBase64, manifestContext} from './crypto.js';
const form=document.querySelector('#unlock'),password=document.querySelector('#password'),enter=document.querySelector('#enter'),status=document.querySelector('#status'),gate=document.querySelector('#gate'),lock=document.querySelector('#lock');
let session, frame, ready;
function sendSession(){
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>reject(new Error('No se pudo preparar el acceso. Recargá e intentá de nuevo.')),15000);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();e.data.ok?resolve():reject(new Error('No se pudo preparar el acceso.'));};
  navigator.serviceWorker.controller.postMessage({type:'SESSION',...session},[channel.port2]);
 });
}
async function prepare(){
 if(!isSecureContext||!crypto.subtle||!('serviceWorker' in navigator))throw new Error('Abrí el enlace HTTPS en Safari o Chrome actualizado. No se puede abrir como archivo.');
 navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type==='PROGRESS'&&!session)status.textContent=`Preparando archivos: ${e.data.done} de ${e.data.total}. La primera vez puede tardar un momento.`;
  if(e.data?.type==='NEED_SESSION'&&session&&e.source===navigator.serviceWorker.controller)sendSession().catch(()=>{status.textContent='Volvé a ingresar la clave.';});
 });
 await navigator.serviceWorker.register('./sw.js');
 await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
}
form.addEventListener('submit',async e=>{
 e.preventDefault();enter.disabled=true;status.textContent='Preparando el juego…';
 const secret=password.value;password.value='';
 try{
  ready??=prepare().catch(error=>{ready=undefined;throw error;});await ready;
  const configResponse=await fetch('./config.json');if(!configResponse.ok)throw new Error('No se pudieron cargar los archivos. Volvé a intentarlo con conexión.');
  const config=await configResponse.json(),response=await fetch('./manifest.bin');
  if(!response.ok)throw new Error('No se pudieron cargar los archivos.');
  const key=await deriveKey(secret,fromBase64(config.salt),config.iterations);
  let manifest;
  try{manifest=JSON.parse(new TextDecoder().decode(await decryptBytes(key,await response.arrayBuffer(),manifestContext)));}
  catch{throw new Error('La clave no es correcta o la descarga está dañada. Revisá la clave y volvé a intentar.');}
  session={key,manifest,version:config.version};await sendSession();
  frame=document.createElement('iframe');frame.id='game-frame';frame.title='Juego';frame.allow='autoplay; fullscreen';frame.src='./_game/index.html';document.body.append(frame);
  gate.hidden=true;lock.hidden=false;status.textContent='';
 }catch(error){session=undefined;status.textContent=error.message;password.focus();}
 finally{enter.disabled=false;}
});
lock.addEventListener('click',()=>{
 session=undefined;frame?.remove();frame=undefined;navigator.serviceWorker.controller?.postMessage({type:'LOCK'});
 gate.hidden=false;lock.hidden=true;status.textContent='Acceso bloqueado. Tu avance en el juego se conserva.';password.focus();
});
