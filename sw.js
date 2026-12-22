const V='t-d22e0e280c',SHELL=['./','index.html','app.css','app.js','map.js','gpx.js','crypto.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','vendor/leaflet.js','vendor/leaflet.css','fonts/b400.woff2','fonts/b500.woff2','fonts/b600.woff2','fonts/bc600.woff2','data.enc.json','live.enc.json','base.enc'];
addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 const hit=()=>caches.match(e.request,{ignoreSearch:true});
 if(/(data|live)\.enc\.json$/.test(u.pathname)){ // fresh when there is signal, saved copy after 4 seconds
  e.respondWith((async()=>{const net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)(await caches.open(V)).put(e.request,r.clone());return r});net.catch(()=>{});
   try{const r=await Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]);if(r.ok)return r}catch{}return(await hit())||net})());return}
 e.respondWith(hit().then(r=>r||fetch(e.request)))});
