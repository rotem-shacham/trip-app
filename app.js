'use strict';
const $=(s,e=document)=>e.querySelector(s),app=$('#app'),nav=$('#nav');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st={get:(k,d)=>{try{return JSON.parse(localStorage['trip.'+k])??d}catch{return d}},set:(k,v)=>{try{localStorage['trip.'+k]=JSON.stringify(v)}catch{}}};
let C,KEY,LIVE,imgP;
const plan=()=>({...C.ui.plan,...st.get('plan',{})});
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin'}).format(new Date());
const D=s=>new Date(s+'T12:00:00Z'),fmt=(s,o)=>D(s).toLocaleDateString('en-GB',{timeZone:'UTC',...o}),left=s=>Math.round((D(s)-D(today()))/864e5);
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)};
const link=(u,t,c='')=>u?`<a class="btn ${c}" href="${E(u)}" ${/^http/.test(u)?'target="_blank" rel="noopener noreferrer"':''}>${E(t)}</a>`:'';
const telf=t=>t.replace(/^\+39(06|041|3\d\d|0\d{3})(\d+)$/,'+39 $1 $2');
const day=i=>{const d=C.days[i];return d.variant?{...d,...d.v[plan()[d.variant]]}:d};
const routes=()=>{const r=C.routes,h=r[plan().hut];return{d1:h.d1,d2:h.d2,d3:r.d3,alt:r.alt}};
const cues=k=>k=='d3'||k=='alt'?C.cues[k]:C.cues[plan().hut][k];
let RN={};
const TAG={booked:'Booked',live:'Checked for this date',old:'Last known times, new ones not out yet',open:'Open'};
const leg=i=>{const l=i.id&&LIVE?.legs?.[i.id];return l?{...i,...l}:i};
const names=()=>C.ui.names;
function ridge(k,h=150){ // the real height profile of the walk, as the skyline
 const R=routes(),ks=['d1','d2','d3'],W=1000;let x=0,tot=ks.reduce((a,q)=>a+R[q].km,0),out='',back='';
 for(const q of ks){const p=R[q].pts.map(a=>[(x+a[3])/tot*W,h-12-(a[2]-1650)/950*(h-30)]);x+=R[q].km;const s=`M${p[0][0].toFixed(1)},${h} L${p.filter((_,i)=>i%3==0||i==p.length-1).map(a=>a.map(n=>n.toFixed(1)).join(',')).join(' L')} L${p.at(-1)[0].toFixed(1)},${h}Z`;out+=`<path d="${s}" fill="${q==k?'#fff':'#2a1b2e'}" fill-opacity="${q==k?.95:k?.45:.55}"/>`}
 for(let i=0;i<=40;i++)back+=`${i*25},${h-55-34*Math.abs(Math.sin(i*1.7)+.6*Math.sin(i*.63+1))} `;
 return `<svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,${h} ${back}1000,${h}" fill="#fff" fill-opacity=".16"/>${out}</svg>`}
function profile(k){const r=routes()[k],W=600,H=150,lo=1600,hi=2800,X=q=>q/r.pts.at(-1)[3]*W,Y=e=>H-20-(e-lo)/(hi-lo)*(H-30),c=TripMap.COL[k]||'#6d5b70';
 return `<svg class="prof" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Height profile"><polygon points="0,${H-20} ${r.pts.map(p=>X(p[3]).toFixed(1)+','+Y(p[2]).toFixed(1)).join(' ')} ${W},${H-20}" fill="${c}" fill-opacity=".22"/><polyline points="${r.pts.map(p=>X(p[3]).toFixed(1)+','+Y(p[2]).toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="soft" style="display:flex;justify-content:space-between;margin-top:-18px"><span>${r.pts[0][2].toLocaleString('en')} m</span><span>highest ${Math.max(...r.pts.map(p=>p[2])).toLocaleString('en')} m</span><span>${r.pts.at(-1)[2].toLocaleString('en')} m</span></div>`}
const hm=h=>`${Math.floor(h)}:${String(Math.round(h%1*6)*10%60).padStart(2,'0')}`;
const stats=r=>`<div class="stats"><div><b>${r.km}</b><span>km</span></div><div><b>${r.up}</b><span>m up</span></div><div><b>${r.down}</b><span>m down</span></div><div><b>${hm(r.h)}</b><span>hours walking</span></div></div>`;
const cueList=k=>`<ol class="cues">${cues(k).map(c=>`<li><span class="km">${(+c.km).toFixed(1)} km</span><span>${c.ref?`<span class="cai" aria-label="Trail ${c.ref}">${c.ref}</span><br>`:''}${E(c.t)}</span></li>`).join('')}</ol>`;
const gpxBtn=(k,t,c='')=>`<button class="btn ${c}" data-gpx="${k}">${t}</button>`;
const contact=p=>`<div class="acts">${p.tel?link('tel:'+p.tel,'Call '+telf(p.tel)):''}${link(p.map,'Map')}${link(p.web,'Website')}${p.mail?link('mailto:'+p.mail,'Email'):''}</div>`;
const placeCard=(p,extra='')=>`<div class="card"><h3>${E(p.n)}</h3><p class="soft">${E(p.where)}</p>${extra}${p.facts.length?`<ul class="f">${p.facts.map(f=>`<li>${E(f)}</li>`).join('')}</ul>`:''}${contact(p)}</div>`;
const sw=v=>{const o=C.ui.sw[v].o;return `<div class="sw" role="group" aria-label="${E(C.ui.sw[v].l)}">${o.map(([k,t])=>`<button data-plan="${v}:${k}" aria-pressed="${plan()[v]==k}">${t}</button>`).join('')}</div>`};
const alerts=n=>{const a=(LIVE?.alerts||[]).slice(0,n);return a.map(x=>`<div class="al ${x.lvl=='info'?'info':''}"><b>${E(x.t)}</b>${E(x.w)}</div>`).join('')};
const asof=()=>LIVE?`Timetables last checked ${new Date(LIVE.asof).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'})}, local time on the trip.`:'';
function item(i){i=leg(i);const p=i.place&&C.places[i.place],r=i.route&&routes()[i.route];
 return `<li><div class="tm">${E(i.tm||'')}${i.te?`<small>${E(i.te)}</small>`:''}</div><div class="it"><b>${E(i.t)}</b>${i.note?`<p>${E(i.note)}</p>`:''}${TAG[i.st]?`<span class="tag ${i.st}">${TAG[i.st]}</span>`:''}${i.alt?`<div class="alt">${i.alt.map(a=>`<span>${E(a)}</span>`).join('')}</div>`:''}${r?`<div style="margin-top:8px">${r.refs.map(g=>`<span class="cai">${g.ref}</span> `).join('')}</div>`:''}
 <div class="acts">${r?`<a class="btn pri" href="#map-${i.route}">Trail and map</a>`:''}${i.link?link(i.link,i.ll||'Open'):''}${p?(p.tel?link('tel:'+p.tel,'Call '+telf(p.tel)):'')+link(p.web,'Website')+link(p.map,'Map'):''}${i.city?`<a class="btn" href="#city-${i.city}">${i.m=='food'?'Where to eat':'What to see'}</a>`:''}</div></div></li>`}
const V={
plan(arg){const t=today(),cur=C.days.findIndex(d=>d.d==t),i=arg!=null&&C.days[arg]?+arg:cur>=0?cur:st.get('day',0),d=day(i),n=d.night,p=n?.place&&C.places[n.place];st.set('day',i);
 const next=C.todos.filter(x=>!st.get('done',{})[x.id]&&(x.now||x.due&&left(x.due)<=14)).slice(0,3),before=left(C.from);
 return `<div class="hero ${d.hue}"><div class="w"><div class="d">${fmt(d.d,{weekday:'long',day:'numeric',month:'long'})}${before>0?` · in ${before-0+i} days`:''}</div><h1>${E(d.n)}</h1><p>${E(d.lead)}</p></div>${ridge(d.route)}</div>
 <div class="days">${C.days.map((x,j)=>`<button data-go="plan-${j}" aria-current="${j==i}" class="${x.d==t?'now':''}">${fmt(x.d,{weekday:'short'})}<b>${+x.d.slice(8)}</b></button>`).join('')}</div>
 <div class="w">${d.variant?sw(d.variant):''}${d.warn?`<p class="soft">${E(d.warn)}</p>`:''}
 <section><ol class="tl">${d.items.map(item).join('')}</ol></section>
 ${d.route?`<section><h2>On the trail</h2><div class="card">${stats(routes()[d.route])}${profile(d.route)}${cueList(d.route)}<div class="acts"><a class="btn pri" href="#map-${d.route}">Open the map</a>${gpxBtn(d.route,'GPX for this day')}</div></div></section>`:''}
 ${n?`<section><h2>Tonight</h2><div class="card night"><h3>${E(p?p.n:n.n)}</h3>${p?`<p class="soft">${E(p.where)}</p>`:''}${n.ref?`<p class="code">Booking ${E(n.ref)}</p>`:''}<p class="soft">${E(n.note)}</p>${p?.facts.length?`<ul class="f">${p.facts.map(f=>`<li>${E(f)}</li>`).join('')}</ul>`:''}${p?contact(p):n.link?`<div class="acts">${link(n.link,n.ll)}</div>`:''}</div></section>`:''}
 ${next.length||LIVE?.alerts?.length?`<section><h2>Needs attention</h2>${alerts(3)}${next.map(todo).join('')}<div class="acts"><a class="btn" href="#todo">All to-dos</a></div></section>`:''}</div>`},
map(k){k=RN[k]?k:'';const r=k&&routes()[k];
 return `<div class="w top"><h1>Trail map</h1><div class="chips"><button data-go="map" aria-pressed="${!k}">All days</button>${Object.entries(RN).map(([q,t])=>`<button data-go="map-${q}" aria-pressed="${q==k}">${t}</button>`).join('')}</div>
 ${k=='alt'?`<div class="al"><b>Check before you walk this</b>${E(C.ui.alt)}</div>`:!k||k=='d1'||k=='d2'?sw('hut'):''}
 <div id="map" class="${k?'':'low'}"></div><p class="say" id="say" role="status"></p><div class="acts"><button class="btn pri" id="loc">Where am I</button>${k?gpxBtn(k,'GPX for this route'):gpxBtn('all','GPX, all 3 days')}</div>
 ${k?`<section><div class="card">${stats(r)}${profile(k)}${cueList(k)}<p class="soft" style="margin-top:12px">Black dots on the map are junctions. Tap one to see which way to go.</p></div></section>`:`<section><h2>Send to a hiking app</h2><p>Tap a file, then choose your app in the share menu. Komoot, Organic Maps, Gaia GPS, Outdooractive and Garmin Connect all take GPX.</p><div class="acts">${['d1','d2','d3','alt'].map(q=>gpxBtn(q,RN[q])).join('')}</div><p class="soft" style="margin-top:12px">Each file has the track with heights, every turn with its trail number, and the side junctions. Trail lines come from OpenStreetMap and are not checked on the ground. Follow the signs where they differ.</p></section>`}</div>`},
travel(){const L=[];C.days.forEach((_,i)=>day(i).items.filter(x=>/plane|train|bus|lift|taxi/.test(x.m)).forEach(x=>L.push([day(i).d,x])));let last='';const P=C.places;
 return `<div class="w top"><h1>Travel</h1><p class="soft" style="margin-top:6px">${asof()}</p><div style="margin-top:12px">${alerts(9)}</div>${sw('jul1')}
 <ol class="tl">${L.map(([d,x])=>{const h=d!=last?`<h2 style="padding:20px 0 4px">${fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h2>`:'';last=d;return h+item(x)}).join('')}</ol>
 <section><h2>Live status on the day</h2><p>Automatic checks do not catch a delay of a few minutes. Look here before you leave.</p><div class="acts">${C.ui.live.map(l=>link(l[1],l[0])).join('')}</div></section>
 <section><h2>Contacts</h2>${C.ui.contacts.map(k=>placeCard(P[k])).join('')}<div class="card"><h3>${E(C.emerg.n)}</h3><div class="acts">${link('tel:'+C.emerg.tel,'Call '+C.emerg.tel,'pri')}</div></div></section></div>`},
city(k){k=C.cities[k]?k:st.get('city',Object.keys(C.cities)[0]);st.set('city',k);const c=C.cities[k];
 return `<div class="w top"><h1>${E(c.n)}</h1><div class="chips">${Object.entries(C.cities).map(([q,x])=>`<button data-go="city-${q}" aria-pressed="${q==k}">${E(x.n)}</button>`).join('')}</div><p class="soft">${E(c.when)}</p><p>${E(c.tip)}</p>
 ${c.first?`<section><h2>${E(c.first[0])}</h2>${placeCard(C.places[c.first[1]])}</section>`:''}
 ${c.see.length?`<section><h2>See</h2>${c.see.map(s=>`<div class="eat"><b>${E(s.n)}</b><p>${E(s.w)}</p>${s.b?`<span class="tag ${/No/.test(s.b)?'live':'old'}">${E(s.b)}</span>`:''}<div class="acts">${link(s.u,/google/.test(s.u)?'Map':'Official site')}</div></div>`).join('')}</section>`:''}
 <section><h2>Eat</h2>${c.extra?`<p>${E(c.extra)}</p>`:''}${c.eat.map(s=>`<div class="eat"><b>${E(s.n)}</b> ${s.v?'<span class="v">Good vegetarian choice</span>':''}<p>${E(s.w)}</p><p class="soft">${E(s.a)}</p><div class="acts">${s.tel?link('tel:'+s.tel,'Call '+telf(s.tel)):''}${/google/.test(s.u)?'':link(s.u,'Website')}${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.n+' '+s.a+' '+c.n),'Map')}</div></div>`).join('')}<p class="soft" style="margin-top:12px">${E(C.ui.foodnote)}</p></section>
 ${c.last?`<section><h2>${E(c.last[0])}</h2>${placeCard(C.places[c.last[1]])}</section>`:''}
 ${c.go?`<section><h2>Getting around</h2><p>${E(c.go[0])}</p><div class="acts">${link(c.go[2],c.go[1])}</div></section>`:''}</div>`},
todo(){const done=st.get('done',{}),own=st.get('own',[]),all=[...C.todos,...own],open=all.filter(x=>!done[x.id]),by=(a,b)=>a.due<b.due?-1:1;
 const g=[['Now',open.filter(x=>x.now||x.due&&left(x.due)<=0)],['By date',open.filter(x=>x.due&&left(x.due)>0&&!x.now).sort(by)],['Any time before you go',open.filter(x=>!x.due&&!x.now)],['Done',all.filter(x=>done[x.id])]];
 const pk=st.get('pack',{});
 return `<div class="w top"><h1>To do</h1><p class="soft" style="margin-top:6px">${open.length} open. Ticks stay on this phone.</p>${g.filter(x=>x[1].length).map(([t,l])=>`<section><h2>${t}</h2>${l.map(todo).join('')}</section>`).join('')}
 <form class="add" id="add"><input id="new-t" placeholder="Add your own" aria-label="New to-do" required><input id="new-d" type="date" aria-label="Date, optional"><button class="btn pri">Add</button></form>
 <section style="margin-top:20px"><h2>Pack</h2>${C.pack.map((p,i)=>`<div class="td ${pk[i]?'done':''}"><input type="checkbox" id="p${i}" data-pack="${i}" ${pk[i]?'checked':''}><label for="p${i}">${E(p)}</label></div>`).join('')}</section>
 <section><h2>On your phone</h2><p>iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the menu, then Add to Home screen. Open the new icon once with signal and enter the passphrase again. After that it works offline.</p></section>
 <section><button class="btn" id="lock">Lock this app</button></section></div>`}};
function todo(x){const d=st.get('done',{})[x.id],n=x.due&&left(x.due),p=x.place&&C.places[x.place];
 return `<div class="td ${d?'done':''}"><input type="checkbox" id="t-${E(x.id)}" data-todo="${E(x.id)}" ${d?'checked':''}><div><label for="t-${E(x.id)}">${x.due?`<span class="due ${!x.hard&&n>14?'far':''}">${fmt(x.due,{day:'numeric',month:'short'})}${x.hard?', deadline':''}${n<0&&!d?', overdue':n==0?', today':n>0&&n<=14?`, in ${n} day${n>1?'s':''}`:''}</span><br>`:''}<b>${E(x.t)}</b></label>${x.w?`<p class="soft">${E(x.w)}</p>`:''}${!d&&(p||x.link||x.own)?`<div class="acts">${p?.tel?link('tel:'+p.tel,'Call '+telf(p.tel)):''}${p?.mail?link('mailto:'+p.mail,'Email'):''}${p&&!p.mail?link(p.web,'Website'):''}${x.link?link(x.link,'Open site'):''}${x.own?`<button class="btn" data-del="${E(x.id)}">Delete</button>`:''}</div>`:''}</div></div>`}
const TABS=[['plan','Days','M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],['map','Trail','M3 19l6-11 4 6 3-4 5 9z'],['travel','Travel','M6 4h12v12H6zM6 11h12M8 20l2-4M16 20l-2-4'],['city','Cities','M4 20V9l5-4 5 4v11M14 20V12h6v8M3 20h18M8 12h2M8 16h2'],['todo','To do','M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h8M13 13h8M13 20h8']];
function render(keep){const [v,a]=(location.hash.slice(1)||'plan').split('-'),f=V[v]?v:'plan',y=scrollY;TripMap.stop();app.innerHTML=V[f](a);
 nav.innerHTML=TABS.map(([k,t,p])=>`<a href="#${k}" ${k==f?'aria-current="page"':''}><svg viewBox="0 0 24 24"><path d="${p}"/></svg>${t}</a>`).join('');
 scrollTo(0,keep?y:0);$('.days [aria-current=true]')?.scrollIntoView({inline:'center',block:'nearest'});if(!keep)scrollTo(0,0);
 if(f=='map')drawMap(RN[a]?a:'')}
function drawMap(k){const R=routes(),h=plan().hut,pt=C.routes.pts,N=names(),beds=C.ui.beds[h],side=C.ui.side;TripMap.opt.name=q=>N[q]||q;
 const main=k?new Set(R[k].stops.map(s=>s.k)):new Set([...C.ui.ends,...Object.keys(beds)]);
 const pins=Object.values(pt).map(p=>({ll:p.ll,n:N[p.k].replace('Rifugio ',''),bed:!!beds[p.k],show:main.has(p.k)&&!C.ui.quiet.includes(p.k),dir:side[p.k],pop:`<b>${E(N[p.k])}</b>${p.h?`<br>${p.h.toLocaleString('en')} m`:''}${beds[p.k]?`<br>Night of ${beds[p.k]}`:''}<br><a href="https://www.google.com/maps/search/?api=1&query=${p.ll}" target="_blank" rel="noopener noreferrer">Google Maps</a>`}));
 TripMap.show($('#map'),R,k,{bounds:C.ui.bounds,pins,image:()=>imgP=imgP||Vault.image(KEY)}).catch(e=>{imgP=null;$('#say').textContent='The saved map did not load. Open the app once with signal.';console.error(e)});
 $('#loc').onclick=()=>{TripMap.locate(R,k,t=>{const s=$('#say');if(s)s.textContent=t})}}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
 if(s.go!=null){location.hash=s.go}
 else if(s.plan){const[v,k]=s.plan.split(':');st.set('plan',{...plan(),[v]:k});render(true)}
 else if(s.gpx){const R=routes(),ks=s.gpx=='all'?['d1','d2','d3']:[s.gpx],h=plan().hut;GPX.send((s.gpx=='all'?C.ui.gpx[0]:(C.ui.gpx[1]+RN[s.gpx]).replace(/ /g,'-').toLowerCase())+(/^(d3|alt)$/.test(s.gpx)?'':'-'+h)+'.gpx',GPX.build(s.gpx=='all'?C.ui.gpx[2]:RN[s.gpx],ks.map(k=>({name:`${RN[k]}: ${names()[R[k].stops[0].k]} to ${names()[R[k].stops.at(-1).k]}`,r:R[k],cues:cues(k)})))).catch(()=>toast('The file could not be shared.'))}
 else if(s.del){st.set('own',st.get('own',[]).filter(x=>x.id!=s.del));render(true)}
 else if(b.id=='lock'){Vault.forget().finally(()=>location.reload())}});
app.addEventListener('change',e=>{const s=e.target.dataset;if(s.todo){const d=st.get('done',{});e.target.checked?d[s.todo]=today():delete d[s.todo];st.set('done',d);if(e.target.checked)toast('Done');render(true)}
 else if(s.pack){const d=st.get('pack',{});d[s.pack]=e.target.checked;st.set('pack',d);e.target.closest('.td').classList.toggle('done',e.target.checked)}});
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.id=='add'){const t=$('#new-t').value.trim();if(t){st.set('own',[...st.get('own',[]),{id:'own'+Date.now(),own:1,t,due:$('#new-d').value||null}]);render(true)}}});
async function open(k){C=await Vault.data(k);KEY=k;RN=C.ui.rn;LIVE=C.status;nav.hidden=false;render();fresh()}
async function fresh(){try{const l=await Vault.live(C.liveKey);if(!LIVE||l.asof>LIVE.asof){LIVE=l;if(!/^#(map|todo)/.test(location.hash))render(true)}}catch(e){console.warn('live',e)}}
function lock(msg=''){nav.hidden=true;app.innerHTML=`<div class="lock"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 9 30 15 34 27 12 32 20 37 14 46 33 55 25 63 30 74 8 81 24 88 20 100 36V60H0Z" fill="#fff" fill-opacity=".22"/><path d="M0 52 14 42 24 47 38 34 52 48 66 40 82 50 100 43V60H0Z" fill="#2a1b2e"/></svg><div class="low"><form id="f"><h1>Your trip</h1><p>Enter the passphrase once on each phone.</p><input id="pw" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" aria-label="Passphrase" placeholder="Passphrase"><button>Unlock</button><p id="err" role="alert" style="margin-top:10px;min-height:24px">${E(msg)}</p></form></div></div>`;
 $('#f').onsubmit=async e=>{e.preventDefault();const er=$('#err');er.textContent='Unlocking…';try{const k=await Vault.derive($('#pw').value);await Vault.data(k);await Vault.keep(k);await open(k)}catch(x){er.textContent=x.name=='OperationError'?'That passphrase does not match.':'Could not load the trip. Check your connection.'}}}
addEventListener('hashchange',()=>C&&render());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C)fresh()});
(async()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.();const k=await Vault.saved();if(!k)return lock();try{await open(k)}catch(e){console.error(e);lock(e.name=='OperationError'?'The passphrase has changed. Enter the new one.':'Could not load the trip. Check your connection.')}})();
