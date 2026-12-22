const slots=f=>S.rutas.filter(r=>!f||!r.ver||esVer(f)).flatMap(r=>TIPO[r.t][1].map((req,i)=>({id:r.id+':'+i,req,code:r.c+(i?'·s':''),nom:r.c+' — '+TIPO[r.t][0]+(i?' (soplado)':'')}))).concat(LIST);
function libra(t,f){const d=D(f).getUTCDay();
 if(t.tipo=='sem')return d==mod(t.fase+week(f),6)+1;
 if(t.tipo=='fijo')return d==mod(t.fase,6)+1;
 if(t.tipo=='rot'){const p=mod(t.fase+week(f),10);if(p%2==0)return d==6;
  let x=add(f,(p+1)/2-d);while(S.fest.includes(x))x=add(x,1);return f==x}
 const p=mod(t.fase+week(f),6);return p%2==0&&(d==p+1||d==p+2)}
function congelar(){for(let f=S.start;f<HOY;f=add(f,1))if(!S.hist[f])S.hist[f]=calc(f);save(true)}
const auto=()=>S.repAuto!==false;
const origen=(f,t,sid)=>{const m=S.man[f]&&S.man[f][t.id];return m==sid?'man':t.fija==sid?'fija':'auto'};
const slotsOrd=f=>slots(f).map(q=>{const [id,i]=q.id.split(':');return {q,p:q.req==3?[10,0,0]:posRuta(S.rutas.find(r=>r.id==id).c,i=='1')}}).sort((a,b)=>cmpPos(a.p,b.p)).map(x=>x.q);
function inf(f){const r=calc(f),sl=slots(f),c=cerr(f),falt=c?[]:faltan(r,sl);
 return {r,sl,c,falt,dup:c?[]:dupes(r,sl),n:sl.filter(s=>s.req<3).length,cub:sl.filter(s=>s.req<3).length-falt.length,aus:c?[]:act().filter(t=>AUS[r[t.id]]&&!['DC','DD','DF','DP'].includes(r[t.id])),lib:c?[]:act().filter(t=>['DC','DD','DF','DP'].includes(r[t.id]))}}
function diaA(t,f,r){if(f<S.start)return '';
 let v=(r||calc(f))[t.id]||'';
 const vac=S.aus.some(a=>a.w==t.id&&a.t=='V'&&a.de<=f&&f<=a.a);
 if(vac&&['','V','D','FE','DF'].includes(v)){const df=v=='DF'||S.aus.some(a=>a.w==t.id&&a.t=='DF'&&a.de<=f&&f<=a.a);v=df?'DFV':!cerr(f)&&libra(t,f)?'DCV':'V'}
 if((v=='D'||v=='FE')&&esVol(t.id,f))return 'T';return v.includes(':')||v=='D'||v=='FE'?'':v}
const suma=(o,v)=>{if(v=='DCV')v='V';if(v in o)o[v]++};
function usados(t,y){const o={DC:0,V:0,PFV:0};for(let f=y+'-01-01';f.startsWith(y+'-');f=add(f,1))suma(o,diaA(t,f));return o}
function arrastre(t){const c={};for(const k in CUPO)c[k]=+t['p'+k]||0;
 for(let y=BASE;y<ay;y++){const u=usados(t,y);for(const k in CUPO)c[k]+=CUPO[k]-u[k]}return c}
function fijar(f,w,v){const m=S.man[f]=S.man[f]||{};v?m[w]=v:delete m[w];delete S.hist[f]}
function congelaAuto(f,r,exc){const k=(S.keep=S.keep||{})[f]=S.keep[f]||{};exc.forEach(x=>delete k[x]);
 S.w.forEach(t=>{const v=r[t.id];if(v&&v.includes(':')&&v!=LIST.id&&!exc.includes(t.id)&&origen(f,t,v)=='auto')k[t.id]=v});if(!Object.keys(k).length)delete S.keep[f]}
function asignarF(f,s,w){ponerEn(f,s,w);save();draw()}
function ponerEn(f,s,w){cacheC={};const r=calc(f);S.sinCub=S.sinCub||{};
 // Los demás que estaban puestos automáticamente se quedan donde están: así al cambiar uno no se recoloca todo.
 const ocu=S.w.filter(t=>r[t.id]==s).map(t=>t.id);
 if(w){const l=(S.sinCub[f]||[]).filter(x=>x!=s);if(l.length)S.sinCub[f]=l;else delete S.sinCub[f];
  const viejos=S.w.filter(t=>t.id!=w&&r[t.id]==s&&origen(f,t,s)=='auto').map(t=>t.id);
  congelaAuto(f,r,[w,...viejos]);
  S.w.forEach(t=>{if(t.id!=w&&r[t.id]==s&&origen(f,t,s)!='auto')fijar(f,t.id,s)});fijar(f,w,s)}
 else{const l=S.sinCub[f]||(S.sinCub[f]=[]);if(!l.includes(s))l.push(s);congelaAuto(f,r,ocu);S.w.forEach(t=>{if(r[t.id]==s)fijar(f,t.id,'')});delete S.hist[f]}
 cacheC={}}
function toggleAuto(){cambio(()=>{S.repAuto=!auto()})}
function quitarDeRuta(w){const s=calc(dia)[w];fijar(dia,w,'');save();const t=S.w.find(x=>x.id==w);
 if(calc(dia)[w]==s)alert((t?t.nom:'Esta persona')+' sigue en esa ruta porque es su ruta fija. Cámbiasela en Trabajadores, o asígnale otra ruta en la vista Día.');draw()}
function asignar(s,w){asignarF(dia,s,w)}
function limpiar(de,a){for(let f in S.hist)if(f>=de&&f<=a)delete S.hist[f]}
function quitarAus(i){const a=S.aus[i];if(!a)return;const t=S.w.find(w=>w.id==a.w);
 if(!confirm('¿Quitar la ausencia de '+(t?t.nom:'este trabajador')+' ('+(AUS[a.t]||a.t).toLowerCase()+', '+(a.a>a.de?fc(a.de)+' al '+fc(a.a):fc(a.de))+')?'))return;
 congelar();limpiar(a.de,a.a);S.aus.splice(i,1);save();draw()}
function quitaRutas(f){if(S.sinCub)delete S.sinCub[f];if(S.keep)delete S.keep[f];const m=S.man[f];if(m)for(const w in m)if(String(m[w]).includes(':'))delete m[w];delete S.hist[f]}
function rellenarMes(){if(!confirm('Se repartirán otra vez todos los turnos del mes de forma automática, desde hoy en adelante. Se perderán los cambios de ruta hechos a mano en esos días. Los días ya pasados no se tocan. ¿Continuar?'))return;
 congelar();dias().forEach(f=>{if(f>=HOY){quitaRutas(f);if(S.vacio)delete S.vacio[f];if(S.soloTit)delete S.soloTit[f]}});save();draw()}
function vaciarMes(){if(!confirm('Se quitarán todas las rutas del mes, desde hoy en adelante (quedan las ausencias y los descansos). Los días ya pasados no se tocan. ¿Continuar?'))return;
 congelar();S.vacio=S.vacio||{};dias().forEach(f=>{if(f>=HOY){quitaRutas(f);S.vacio[f]=1;if(S.soloTit)delete S.soloTit[f]}});save();draw()}
function rellenarTitulares(){if(!confirm('Cada titular se pondrá en su ruta fija los días que trabaje, desde hoy en adelante. Los correturnos y las rutas sin titular quedarán en blanco para ponerlos a mano. Se perderán los cambios de ruta hechos a mano en esos días. Los días ya pasados no se tocan. ¿Continuar?'))return;
 congelar();S.soloTit=S.soloTit||{};dias().forEach(f=>{if(f>=HOY){quitaRutas(f);if(S.vacio)delete S.vacio[f];S.soloTit[f]=1}});save();draw()}
function resumen(){
 const y=mes.slice(0,4),de=anual?y+'-01-01':mes+'-01',fin=anual?y+'-12-31':mes+'-31',
  desde=de>S.start?de:S.start,hasta=fin<HOY?fin:HOY,ws=orden(),sl=slots(),
  keys=['tr','sup','vol','DC','V','E','A','F','FSJ','P','PFV','DF','DD','DP','sin'],cnt=['DC','V','E','A','F','FSJ','P','PFV','DF','DD','DP'],c={},st={serv:0,falt:0,dfalt:0},tot={};
 keys.forEach(q=>tot[q]=0);ws.forEach(t=>{c[t.id]={};keys.forEach(q=>c[t.id][q]=0)});
 for(let f=desde;f<=hasta;f=add(f,1)){const r=calc(f);
  if(!cerr(f)){st.serv++;const n=faltan(r,slots(f)).length;st.falt+=n;if(n)st.dfalt++}
  ws.forEach(t=>{const x=c[t.id],val=r[t.id]||'';
   if(val.includes(':')){x.tr++;const q=sl.find(z=>z.id==val);if(q&&sup(t,q))x.sup++}
   else if(!val&&t.cat<3)x.sin++;
   let v=diaA(t,f,r);if(v=='DCV')v='V';if(v=='DFV')v='DF';if(v=='T')x.vol++;if(cnt.includes(v))x[v]++})}
 ws.forEach(t=>keys.forEach(q=>tot[q]+=c[t.id][q]));
 return {y,desde,hasta,keys,c,tot,st,grupos:[2,1,0,3].map(k=>({k,nom:CATP[k],ws:ws.filter(t=>t.cat==k)})).filter(g=>g.ws.length)}}
function usadosAll(y){const ws=act(),o={};ws.forEach(t=>o[t.id]={DC:0,V:0,PFV:0});
 for(let f=y+'-01-01';f.startsWith(y+'-');f=add(f,1)){if(f<S.start)continue;const r=calc(f);ws.forEach(t=>suma(o[t.id],diaA(t,f,r)))}
 return o}
function saldoAnio(ws,yn){const UA={};for(let yy=Math.min(BASE,yn);yy<=yn;yy++)UA[yy]=usadosAll(yy);
 return ws.map(t=>{const o={t,u:UA[yn][t.id]};
  if(yn>=BASE){o.tot={};for(const q in CUPO){let c=+t['p'+q]||0;for(let yy=BASE;yy<yn;yy++)c+=CUPO[q]-UA[yy][t.id][q];o.tot[q]=CUPO[q]+c}}
  return o})}
function saldoDD(t,yn){const fin=yn+'-12-31',lim=fin<HOY?fin:HOY,r={};
 ['DD','DF'].forEach(k=>{let w=0,wy=0,g=0,gy=0;
  Object.keys(S.vol||{}).forEach(f=>{if(f<=lim&&S.vol[f].includes(t.id)&&(S.fest.includes(f)?'DF':'DD')==k){w++;if(f.startsWith(yn+'-'))wy++}});
  S.aus.forEach(a=>{if(a.w==t.id&&a.t==k)for(let f=a.de;f<=a.a&&f<=fin;f=add(f,1)){g++;if(f.startsWith(yn+'-'))gy++}});
  r[k]={wy,gy,p:Math.max(0,w-g)}});
 return r}
function esVol(w,f){return !!(S.vol&&S.vol[f]&&S.vol[f].includes(w))}
function volNombres(f){return ((S.vol&&S.vol[f])||[]).map(id=>S.w.find(t=>t.id==id)).filter(Boolean).map(t=>conMatH(t)).join(', ')}
function deudas(){const o=[];act().forEach(t=>['DD','DF'].forEach(k=>{
 const v=Object.keys(S.vol||{}).filter(f=>f<=HOY&&S.vol[f].includes(t.id)&&(S.fest.includes(f)?'DF':'DD')==k).sort();
 let g=0;S.aus.forEach(a=>{if(a.w==t.id&&a.t==k)g+=Math.round((D(a.a)-D(a.de))/864e5)+1});
 const p=v.slice(g);if(p.length)o.push({t,k,n:p.length,desde:p[0],venc:add(p[0],21)})}));
 return o.sort((a,b)=>a.venc<b.venc?-1:a.venc>b.venc?1:0)}
// Avisos de mínimos y plazos
function faltaPers(f){if(cerr(f))return '';const r=calc(f),sl=slots(f),p=act().filter(t=>t.cat<3&&!AUS[r[t.id]]&&r[t.id]!=LIST.id),n=[0,1,2].map(c=>p.filter(t=>t.cat>=c).length),nc=[0,1,2].map(c=>sl.filter(s=>s.req<3&&s.req>=c).length),m=[];
 if(n[2]<nc[2])m.push('conductores de 1ª ('+n[2]+' de '+nc[2]+')');if(n[1]<nc[1])m.push('conductores ('+n[1]+' de '+nc[1]+')');if(n[0]<nc[0])m.push('personal en total ('+n[0]+' de '+nc[0]+')');return m.join(', ')}
function diasMin(){const l=[];for(let i=0;i<14;i++){const f=add(HOY,i),m=faltaPers(f);if(m)l.push([f,m])}return l}
