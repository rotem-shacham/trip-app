const TripMap=(()=>{
const COL={d1:'#d6335c',d2:'#0b7f83',d3:'#6a3d9a'};
let m,img,watch,me,ring;
const near=(r,ll)=>{let b=null;const k=Math.cos(ll[0]*Math.PI/180);for(const p of r.pts){const d=Math.hypot((p[0]-ll[0])*111200,(p[1]-ll[1])*111320*k);if(!b||d<b.d)b={d,km:p[3],ele:p[2]}}return b};
function stop(){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;if(m){m.remove();m=null}}
async function show(el,routes,sel,opts){stop();
 m=L.map(el,{zoomSnap:.25,minZoom:11,maxZoom:17,zoomControl:false});m.attributionControl.setPrefix('').addAttribution('© OpenStreetMap contributors');
 const all=L.latLngBounds([].concat(...Object.values(routes).filter(Boolean).map(r=>r.pts.map(p=>[p[0],p[1]]))));
 m.fitBounds(sel?L.latLngBounds(routes[sel].pts.map(p=>[p[0],p[1]])):all,{paddingTopLeft:[44,40],paddingBottomRight:[44,40]});
 const mine=m;img=img||await opts.image();if(m!==mine)return;
 const off=L.imageOverlay(img,opts.bounds),osm=L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'map style © OpenTopoMap (CC-BY-SA)'});
 off.addTo(m);L.control.layers({'Saved map, works offline':off,'Topo map, needs signal':osm},null,{position:'topright'}).addTo(m);L.control.scale({imperial:false}).addTo(m);
 for(const k of ['alt','d1','d2','d3']){const r=routes[k];if(!r)continue;const ll=r.pts.map(p=>[p[0],p[1]]),dim=sel&&sel!=k;
  if(k!='alt')L.polyline(ll,{color:'#fff',weight:8,opacity:dim?.3:.9}).addTo(m);
  L.polyline(ll,{color:COL[k]||'#3b2a40',weight:k=='alt'?3:4.5,opacity:dim?.4:1,dashArray:k=='alt'?'5 7':null}).addTo(m);
  if(dim)continue;
  if(k!='alt'||sel)for(const g of r.refs){const c=(g.a+g.b)/2,p=r.pts.reduce((a,q)=>Math.abs(q[3]-c)<Math.abs(a[3]-c)?q:a);L.marker([p[0],p[1]],{interactive:false,icon:L.divIcon({className:'',iconSize:null,html:`<span class="cai">${g.ref}</span>`})}).addTo(m)}
  if(sel==k)for(const j of r.junc)L.circleMarker(j.ll,{radius:5,color:'#fff',weight:2,fillColor:'#2a1b2e',fillOpacity:1}).addTo(m).bindPopup(`Junction at ${j.km} km. Stay on <b>${j.ref}</b>, heading ${j.go}.`)}
 for(const p of opts.pins)L.circleMarker(p.ll,{radius:p.bed?9:6,color:'#fff',weight:2.5,fillColor:p.bed?'#d6335c':'#2a1b2e',fillOpacity:1}).addTo(m).bindTooltip(p.n,{permanent:!!p.show,direction:p.dir||'right',offset:p.dir=='left'?[-9,0]:p.dir=='top'?[0,-9]:p.dir=='bottom'?[0,9]:[9,0],className:'pin'+(p.bed?' bed':'')}).bindPopup(p.pop)}
function locate(routes,sel,say){if(!navigator.geolocation)return say('This phone does not share its location with the app.');
 if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null;me&&me.remove();ring&&ring.remove();me=null;return say('')}
 say('Finding you…');let first=true;
 watch=navigator.geolocation.watchPosition(g=>{if(!m)return;const ll=[g.coords.latitude,g.coords.longitude];
  if(!me){ring=L.circle(ll,{radius:g.coords.accuracy,weight:1,color:'#1769ff',fillOpacity:.12}).addTo(m);me=L.circleMarker(ll,{radius:8,color:'#fff',weight:3,fillColor:'#1769ff',fillOpacity:1}).addTo(m)}else{me.setLatLng(ll);ring.setLatLng(ll).setRadius(g.coords.accuracy)}
  const c=(sel?[sel]:['d1','d2','d3']).map(k=>({k,r:routes[k],...near(routes[k],ll)})).sort((a,b)=>a.d-b.d)[0];
  if(first&&c.d<3e4){m.setView(ll,15)}first=false;
  if(c.d>3000)return say(`You are ${(c.d/1000).toFixed(c.d<1e4?1:0)} km from the trail.`);
  const nx=c.r.stops.find(s=>s.km>c.km+.05),off=c.d>Math.max(60,g.coords.accuracy);
  say((off?`You are about ${Math.round(c.d/10)*10} m off the trail. `:'You are on the trail. ')+(nx?`${(nx.km-c.km).toFixed(1)} km to ${opt.name(nx.k)}, ${(c.r.km-c.km).toFixed(1)} km left today.`:'You have arrived.'))},
  e=>{say(e.code==1?'Location is off. Allow it for this app in your phone settings.':'No GPS fix yet. Move into the open.')},{enableHighAccuracy:true,maximumAge:5e3,timeout:3e4})}
const opt={name:k=>k};
return{show,stop,locate,opt,COL}})();
