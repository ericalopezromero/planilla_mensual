let LECTOR=false;
const iso=d=>d.toISOString().slice(0,10),D=s=>new Date(s+'T00:00Z'),add=(s,n)=>{const d=D(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
const hoyReal=()=>{const n=new Date();return iso(new Date(n-n.getTimezoneOffset()*6e4))};
let HOY=hoyReal();
const week=s=>Math.floor((D(s)-D('2024-01-01'))/6048e5),mod=(a,b)=>((a%b)+b)%b,uid=()=>Math.random().toString(36).slice(2,8);
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const fl=f=>D(f).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).replace(/^./,c=>c.toUpperCase());
const mesT=m=>D(m+'-01').toLocaleDateString('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).replace(' de ',' ').toUpperCase();
let S,ver=0,cred,token,cola=Promise.resolve(),anual=0,fs=18,pila=[],rpila=[],ultimo='';
const lunesDe=f=>add(f,-((D(f).getUTCDay()+6)%7));
function compSemana(f){const l=lunesDe(f);if(cacheC[l])return cacheC[l];
 const res={},dias=[0,1,2,3,4,5].map(i=>add(l,i)),fs=dias.filter(d=>S.fest.includes(d));
 if(fs.length){
  const ok=d=>!S.fest.includes(d),cont={},ausen=(t,d)=>S.aus.some(a=>a.w==t.id&&a.de<=d&&d<=a.a);
  dias.forEach(d=>{if(ok(d))cont[d]=act().filter(t=>libra(t,d)).length});
  orden().forEach(t=>{if(t.tipo=='rot')return;
   const perdidos=fs.filter(L=>libra(t,L)&&!ausen(t,L));
   // Descansos de compensación que ya existen (congelados o puestos a mano) cuentan como la compensación: así no se suman dos.
   const previo=perdidos.includes(dias[0])?[add(dias[0],-2),...dias]:dias;
   const yaHay=new Set(previo.filter(d=>!libra(t,d)&&!S.fest.includes(d)&&D(d).getUTCDay()&&((S.hist[d]&&S.hist[d][t.id]=='DC')||(S.man[d]&&S.man[d][t.id]=='DC'))));
   let falta=perdidos.length-yaHay.size;
   perdidos.forEach(L=>{if(falta<=0)return;falta--;
    const cand=dias.filter(d=>ok(d)&&!S.hist[d]&&!libra(t,d)&&!(res[d]&&res[d].has(t.id))&&!ausen(t,d)&&!(S.man[d]&&S.man[d][t.id]));
    if(!cand.length)return;
    // Solo UN descanso de compensación por festivo: el día libre más cercano ANTES o el más cercano DESPUÉS (el que tenga menos gente descansando; si empatan, el posterior).
    const antes=cand.filter(d=>d<L).sort().pop(),desp=cand.filter(d=>d>L).sort()[0],pos=[antes,desp].filter(Boolean);
    const dist=d=>Math.abs(Math.round((D(d)-D(L))/864e5));
    const lista=pos.length?pos:cand;
    lista.sort((x,y)=>cont[x]-cont[y]||dist(x)-dist(y)||(x>y?-1:1));
    const d=lista[0];(res[d]=res[d]||new Set).add(t.id);cont[d]++})})}
 return cacheC[l]=res}
function calc(f){
 if(S.hist[f])return S.hist[f];
 const res={},sl=slots(f),used=new Set,man=S.man[f]||{},kf=(S.keep&&S.keep[f])||{},kp=t=>{const k=kf[t.id];return k&&sl.some(q=>q.id==k)?k:''};
 const cerrado=D(f).getUTCDay()==0?'D':S.fest.includes(f)?'FE':'';
 const cm=cerrado?null:compSemana(f)[f];
 act().forEach(t=>{const a=S.aus.find(a=>a.w==t.id&&a.de<=f&&f<=a.a);
  let v=man[t.id]=='T'?'':man[t.id]||(cerrado||(a?a.t:(libra(t,f)||(cm&&cm.has(t.id)))?'DC':'')||kp(t));
  if(v){res[t.id]=v;if(v.includes(':'))used.add(v)}});
 if(cerrado)return res;
 if(S.vacio&&S.vacio[f])return res;
 const pon=(t,s)=>{res[t.id]=s.id;used.add(s.id)};
 // Listera: primero la titular; si no viene, la suplente (antes de repartir las rutas).
 act().forEach(t=>{if(t.fija==LIST.id&&!res[t.id])pon(t,LIST)});
 if(!used.has(LIST.id)&&!(S.sinCub&&S.sinCub[f]&&S.sinCub[f].includes(LIST.id))){
  const t=act().find(t=>t.supl&&t.cat==0&&!man[t.id]&&(!res[t.id]||res[t.id]==kp(t)));
  if(t){used.delete(res[t.id]);pon(t,LIST)}}
 act().forEach(t=>{const s=sl.find(s=>s.id==t.fija);if(s&&!res[t.id])pon(t,s)});
 if(auto()&&!(S.soloTit&&S.soloTit[f]))slotsOrd(f).filter(s=>s.req<3).sort((a,b)=>b.req-a.req).forEach(s=>{if(used.has(s.id)||(S.sinCub&&S.sinCub[f]&&S.sinCub[f].includes(s.id)))return;
  const t=act().filter(t=>!res[t.id]&&t.cat<=s.req).sort((a,b)=>b.cat-a.cat||b.dias-a.dias)[0];
  if(t)pon(t,s)});
 return res;
}
let vista='hoy',mes=HOY.slice(0,7),dia=HOY,sm=lunesDe(HOY);
const celda=(t,f,r,sl)=>{const v=r[t.id]||'',s=sl.find(s=>s.id==v);
 if((v=='D'||v=='FE')&&esVol(t.id,f))return {txt:'T',cls:'VOL'};return s?{txt:s.code,cls:S.w.some(o=>o.id!=t.id&&r[o.id]==v)?'dup':sup(t,s)?'sub':''}:{txt:v.includes(':')?'?':v=='D'||v=='FE'?'':v,cls:v||(D(f).getUTCDay()?'':'D')}};
const dias=()=>{const o=[];for(let f=mes+'-01';f.startsWith(mes);f=add(f,1))o.push(f);return o};
const conMat=t=>(t.mat?t.mat+' — ':'')+t.nom;
const conMatH=t=>`<span class="mtr${t.mat?'':' vacia'}">${esc(t.mat||'')}</span><span class="nmb">${esc(t.nom)}</span>`;
// Orden para rellenar el servicio: R (12A, 12B), BP (12A, 12B), sopladores BP (12A, 12B), SVP (12A, 12B) y después el resto
function posRuta(c,sop){const k=clave(c),z=k.startsWith('12B')?1:0,b=z?k.slice(3):k,m=b.match(/^(BP|SVP|BL|R)?(\d+)/);
 if(!m||(!m[1]&&!z))return [9,z,0];
 const p=m[1]||'R',g=p=='R'?0:p=='BP'?(sop?2:1):p=='SVP'?3:p=='BL'?(sop?5:4):9;
 return [g,z,+m[2]]}
const cmpPos=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2];
const act=()=>S.w.filter(t=>t.activo!==false);
const porAnt=(a,b)=>b.cat-a.cat||b.dias-a.dias;
const orden=()=>act().sort(porAnt);
const faltan=(r,sl)=>sl.filter(s=>s.req<3&&!Object.values(r).includes(s.id));
const dupes=(r,sl)=>{const m={};act().forEach(t=>{const v=r[t.id];if(v&&v.includes(':'))(m[v]=m[v]||[]).push(t)});return Object.entries(m).filter(([k,l])=>l.length>1).map(([k,l])=>({s:sl.find(s=>s.id==k)||{id:k,nom:k,req:0},ws:l}))};
const cerr=f=>!D(f).getUTCDay()||S.fest.includes(f);
const opt=(v,l,sel)=>`<option value="${v}" ${v==sel?'selected':''}>${esc(l)}</option>`;
const GRUPOS=[['Día a día',['hoy','dia','sem','mes']],['Personas',['trab','aus','anual','res']],['Ajustes',['rutas','fest','log','notas','copia']]];
let af={w:'',t:[],p:'prox',o:false},cacheC={};
const fc=f=>D(f).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const claves=()=>Object.keys(NAV).filter(k=>!LECTOR||['hoy','mes','dia','sem','anual','res'].includes(k));
const bj=()=>['hoy','dia','mes','anual'].filter(k=>claves().includes(k));
const V={}; // cada pantalla se añade en su archivo
let tw='',ay=+add(HOY,60).slice(0,4),todos=false;
function moverMes(n){const d=D(mes+'-01');d.setUTCMonth(d.getUTCMonth()+n);mes=iso(d).slice(0,7);draw()}
function selMes(){const [y,m]=mes.split('-').map(Number),hy=+HOY.slice(0,4),p=n=>String(n).padStart(2,'0'),
 ys=[...new Set([hy-1,hy,hy+1,hy+2,y])].sort();
 return `<button onclick="moverMes(-1)" aria-label="Mes anterior">‹</button><select aria-label="Mes" onchange="mes='${y}-'+this.value;draw()">${Array.from({length:12},(_,i)=>opt(p(i+1),D('2026-'+p(i+1)+'-01').toLocaleDateString('es-ES',{month:'long',timeZone:'UTC'}).replace(/^./,c=>c.toUpperCase()),p(m))).join('')}</select><select aria-label="Año" onchange="mes=this.value+'-${p(m)}';draw()">${ys.map(a=>opt(a,a,y)).join('')}</select><button onclick="moverMes(1)" aria-label="Mes siguiente">›</button><button onclick="mes=HOY.slice(0,7);draw()">Este mes</button>`}
function ir(k){vista=k;draw();scrollTo(0,0)}
let vistaAnt='';
function draw(){const igual=vista===vistaAnt,px=scrollX,py=scrollY,cajas=igual?[...main.querySelectorAll('.wrap')].map(e=>[e.scrollTop,e.scrollLeft]):[];
 const ks=claves(),b=bj(),resto=ks.filter(k=>!b.includes(k));
 nav.innerHTML=GRUPOS.map(([t,l])=>{const q=l.filter(k=>ks.includes(k));return q.length?`<div class="ng"><span class="ngt">${t}</span><div class="ngb">`+q.map(k=>`<button class="${k==vista?'on':''}" onclick="ir('${k}')" title="${NAV[k][1]}">${NAV[k][0]} ${SH[k]||NAV[k][1]}</button>`).join('')+'</div></div>':''}).join('');
 tab.innerHTML=b.map(k=>`<button class="${k==vista?'on':''}" onclick="ir('${k}')"><span>${NAV[k][0]}</span>${k=='anual'?'Anual':NAV[k][1]}</button>`).join('')+(resto.length?`<button class="${b.includes(vista)?'':'on'}" onclick="mas()"><span>⋯</span>Más</button>`:'');
 const tt=vista=='mes'?mesT(mes):vista=='dia'?fl(dia):vista=='res'?'Resumen '+(anual?mes.slice(0,4):mesT(mes)):NAV[vista][1];
 ph.innerHTML=`<div class="phl">${LOGO}<div><b>Planilla mensual</b></div></div><div class="phr">${esc(tt)}<br><small>Impreso el ${new Date().toLocaleDateString('es-ES')}</small></div>`;
 document.body.classList.toggle('vanual',vista=='anual');document.body.classList.remove('hoja');
 main.innerHTML=V[vista]();und.style.display=rdo.style.display=LECTOR?'none':'';und.disabled=!pila.length;rdo.disabled=!rpila.length;if(vista=='rutas')marcarPlanos();
 if(igual){main.querySelectorAll('.wrap').forEach((e,i)=>{if(cajas[i]){e.scrollTop=cajas[i][0];e.scrollLeft=cajas[i][1]}});scrollTo(px,py)}
 vistaAnt=vista}
function mas(){const rest=claves().filter(k=>!bj().includes(k));
 dlg.innerHTML='<h2 style="margin-top:0">Más opciones</h2>'+GRUPOS.map(([t,l])=>{const q=l.filter(k=>rest.includes(k));return q.length?`<h3>${t}</h3><div class="mas">`+q.map(k=>`<button onclick="dlg.close();ir('${k}')">${NAV[k][0]} ${NAV[k][1]}</button>`).join('')+'</div>':''}).join('')+'<p><button onclick="dlg.close()">Cerrar</button></p>';dlg.showModal()}
function letra(d){fs=Math.max(14,Math.min(26,fs+d*2));try{localStorage.setItem('fs',fs)}catch(e){}document.documentElement.style.setProperty('--fs',fs+'px')}
function salir(){location.reload()}
const fq=h=>{dlg.innerHTML='<div class="fq">'+h+'</div>';if(!dlg.open)dlg.showModal()};
function faltaAlguien(f){fa={f};falta1()}
function falta1(){const r=calc(fa.f),sl=slots();
 fq(`<h2>¿Quién no viene?</h2><p style="margin:0 0 6px">${esc(fl(fa.f))}</p>${[2,1,0,3].map(k=>{const g=orden().filter(t=>t.cat==k);return g.length?`<h3>${CATP[k]}</h3><div class="pick">${g.map(t=>{const x=sl.find(x=>x.id==r[t.id]);return `<button onclick="fa.w='${t.id}';falta2()">${conMatH(t)}<small>${x?'Ruta '+esc(x.code):esc(AUS[r[t.id]]||'')}</small></button>`}).join('')}</div>`:''}).join('')}<p><button onclick="dlg.close()">Cancelar</button></p>`)}
function falta2(){const t=S.w.find(t=>t.id==fa.w);
 fq(`<h2>${esc(t.nom)}</h2><p style="margin:0 0 6px">${esc(fl(fa.f))}</p><h3>¿Por qué?</h3><div class="pick">${['E','A','F','FSJ','P','V','PFV','DC','DF','DD','DP'].map(k=>`<button onclick="fa.t='${k}';falta3()">${AUS[k]}</button>`).join('')}</div><p><button onclick="falta1()">‹ Atrás</button> <button onclick="dlg.close()">Cancelar</button></p>`)}
function falta3(){const t=S.w.find(t=>t.id==fa.w);
 fq(`<h2>${esc(t.nom)}: ${AUS[fa.t].toLowerCase()}</h2><p style="margin:0 0 6px">Desde: ${esc(fl(fa.f))}</p><h3>¿Cuántos días?</h3><div class="pick">${[[1,'Solo este día'],[2,'2 días'],[3,'3 días'],[7,'Una semana']].map(([n,l])=>`<button onclick="finAus(${n})">${l}</button>`).join('')}</div><h3>O elige hasta qué día</h3><p style="margin:0"><input type="date" id="fh" value="${fa.f}" min="${fa.f}"> <button onclick="finAus(0)">Guardar</button></p><p><button onclick="falta2()">‹ Atrás</button> <button onclick="dlg.close()">Cancelar</button></p>`)}
function finAus(n){const de=fa.f,a=n?add(de,n-1):(document.getElementById('fh')?.value||'');
 if(!a||a<de)return alert('Revisa la fecha: tiene que ser el mismo día o uno posterior.');
 congelar();limpiar(de,a);S.aus.push({w:fa.w,t:fa.t,de,a});save();draw();fa.de=de;fa.a=a;huecos(de)}
function huecos(f){const t=S.w.find(t=>t.id==fa.w),sl=slots(f),c=cerr(f),falt=c?[]:faltan(calc(f),sl);
 fq(`<h2>Anotado</h2><p style="margin:0 0 8px"><b>${esc(t?t.nom:'')}</b>: ${AUS[fa.t].toLowerCase()}, ${fa.a>fa.de?'del '+esc(fl(fa.de))+' al '+esc(fl(fa.a)):esc(fl(fa.de))}.</p>`+
  (c?'<p>Ese día es domingo o festivo: no hay servicio.</p>':falt.length?`<h3>Quedan puestos sin cubrir ese día (${falt.length})</h3>${falt.map(s=>`<div class="row" style="flex-wrap:wrap"><b>${esc(s.nom)}</b><div style="flex-basis:100%">${sugerir(f,s,"huecos('"+f+"')")}</div></div>`).join('')}`:'<p>✔ Todos los puestos de ese día siguen cubiertos.</p>')+
  (fa.a>fa.de?'<p class="ayuda">Los demás días de la ausencia los verás en la vista Día.</p>':'')+
  '<p><button class="on" onclick="dlg.close()">Cerrar</button> <button onclick="deshacer();dlg.close()">↶ Deshacer lo último</button></p>')}
const sinAc=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const gid=i=>document.getElementById(i);
