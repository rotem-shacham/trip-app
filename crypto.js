// Unlocks the trip data with the passphrase, and keeps the key on this phone.
const Vault=(()=>{
const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),dec=new TextDecoder();
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('trip',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const kv=async(mode,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('k',mode),q=f(t.objectStore('k'));t.oncomplete=()=>{ok(q.result);d.close()};t.onerror=()=>no(t.error)})};
const getJSON=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r.json()};
const open=async(k,iv,ct)=>crypto.subtle.decrypt({name:'AES-GCM',iv},k,ct);
return{
 saved:()=>kv('readonly',s=>s.get('key')).catch(()=>null),
 forget:()=>kv('readwrite',s=>s.delete('key')),
 async derive(pass){const e=await getJSON('data.enc.json');const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass.trim().toLowerCase().replace(/\s+/g,'-')),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b(e.salt),iterations:e.n},m,{name:'AES-GCM',length:256},false,['decrypt'])},
 keep:k=>kv('readwrite',s=>s.put(k,'key')).catch(()=>{}),
 async data(k){const e=await getJSON('data.enc.json');return JSON.parse(dec.decode(await open(k,b(e.iv),b(e.ct))))},
 async image(k){const r=await fetch('base.enc');const a=new Uint8Array(await r.arrayBuffer());return URL.createObjectURL(new Blob([await open(k,a.slice(0,12),a.slice(12))],{type:'image/jpeg'}))},
 // Timetable checks are sealed with a public key; the private key is inside the trip data.
 async live(jwk){const e=await getJSON('live.enc.json');const p=await crypto.subtle.importKey('jwk',jwk,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},p,b(e.key));const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);return JSON.parse(dec.decode(await open(k,b(e.iv),b(e.ct))))}
}})();
