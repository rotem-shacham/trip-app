// Builds GPX files on the phone from the unlocked route data.
const GPX=(()=>{
const x=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const at=(r,km)=>r.pts.reduce((a,p)=>Math.abs(p[3]-km)<Math.abs(a[3]-km)?p:a);
const wpt=(p,name,desc,type,sym)=>`<wpt lat="${p[0]}" lon="${p[1]}">${p[2]!=null?`<ele>${p[2]}</ele>`:''}<name>${x(name)}</name><desc>${x(desc)}</desc><sym>${sym}</sym><type>${type}</type></wpt>`;
function build(title,days){let w='',t='';
 for(const {name,r,cues} of days){
  cues.forEach((c,i)=>{w+=wpt(at(r,c.km),(c.ref?`${c.ref}: `:'')+c.t.split(',')[0].split('.')[0],`${c.km} km. ${c.t}`,'turn',i==cues.length-1?'Lodge':'Flag, Blue')});
  r.junc.forEach(j=>{if(cues.some(c=>Math.abs(c.km-j.km)<.08))return;w+=wpt([j.ll[0],j.ll[1],at(r,j.km)[2]],`Junction: stay on ${j.ref}`,`${j.km} km. Keep on trail ${j.ref}, heading ${j.go}. Another path leaves to the ${j.other.join(' and ')}.`,'junction','Trail Head')});
  t+=`<trk><name>${x(name)}</name><desc>${x(`${r.km} km, ${r.up} m up, ${r.down} m down. Trails ${r.refs.map(q=>q.ref).join(', ')}.`)}</desc><type>hiking</type><trkseg>${r.pts.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}"><ele>${p[2]}</ele></trkpt>`).join('')}</trkseg></trk>`}
 return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Trip app" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${x(title)}</name><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/</license></copyright></metadata>${w}${t}</gpx>`}
async function send(file,text){const f=new File([text],file,{type:'application/gpx+xml'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
return{build,send}})();
