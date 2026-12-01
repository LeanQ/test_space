export const iterations = 600000;
export const manifestContext = 'test_space:manifest:v1';
const encoder = new TextEncoder();
export const fromBase64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
export async function deriveKey(password, salt, count = iterations) {
 const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:count,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function encryptBytes(key, bytes, context) {
 const iv = crypto.getRandomValues(new Uint8Array(12));
 const ciphertext = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(context)},key,bytes));
 const packed = new Uint8Array(iv.length+ciphertext.length);packed.set(iv);packed.set(ciphertext,iv.length);return packed;
}
export async function decryptBytes(key, packed, context) {
 const bytes = new Uint8Array(packed);
 if(bytes.length < 28)throw new Error('Archivo cifrado inválido');
 return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:encoder.encode(context)},key,bytes.slice(12));
}

// Safari versions that cannot clone CryptoKey across worker boundaries accept bytes.
// Only the in-memory session retains these bytes; neither key nor password is persisted.
export async function deriveSessionKey(password,salt,count=iterations){
 const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const bytes=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:count,hash:'SHA-256'},material,256));
 const key=await crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['decrypt']);
 const keyBytes=Array.from(bytes);bytes.fill(0);return {key,keyBytes};
}
