// Pantalla «rutas»
V.rutas=function(){const res=calc(HOY),sl=slots(),cer=cerr(HOY),impar=D(HOY).getUTCDay()%2;
 const ficha=r=>{const ps=sl.filter(s=>s.id.startsWith(r.id+':')),c=calles(r),k=clave(r.c),tp=!!MAPS[k],
   grp=[['d','A diario',1],['i','L-X-V',impar],['p','M-J-S',!impar]].filter(([q])=>c[q]);
  return `<div class="card ruta${r.ver&&!esVer(HOY)?' fuera':''}${tp||['ba','po'].includes(r.t)?'':' sinplano'}" ${['ba','po'].includes(r.t)?'':`data-pl="${esc(k)}"`}><div class="rh"><h3>${esc(r.c)}</h3><span class="mute">${esc(TIPO[r.t][0])}${r.ver?' · Solo verano':''}</span></div>
  ${r.ver&&!esVer(HOY)?'<div class="ftemp">FUERA DE TEMPORADA<small>Vuelve en junio</small></div>':''}
  ${ps.map((s,n)=>{const ts=S.w.filter(w=>res[w.id]==s.id),t=ts[0];return `<div class="row"><span>${CAT[s.req]}${n?' (soplado)':''}</span>${r.ver&&!esVer(HOY)?'<span class="mute">—</span>':cer?'<span class="mute">Hoy sin servicio</span>':ts.length>1?`<span class="pill dup">RUTA DUPLICADA</span> <b>${ts.map(w=>conMatH(w)).join(' + ')}</b>`:t?`<b>${conMatH(t)}${sup(t,s)?' ▲':''}</b>${etq(HOY,t,s.id)}`:'<span class="pill F">Sin cubrir</span>'}</div>`}).join('')}
  ${grp.length?`<details class="cl"><summary>Calles</summary>${grp.map(([q,l,h])=>`<div class="${h?'hoyg':''}"><b>${l}</b>${h&&!cer?'<span class="hoy2">hoy</span>':''}<br>${esc(c[q])}</div>`).join('')}</details>`:''}
  <div class="bar" style="margin:12px 0 0"><button class="verp on" onclick="verPlano('${r.id}',HOY)" ${tp?'':'hidden'}>Ver plano</button><span class="sinp falta" hidden>Falta el plano</span><button onclick="editarRuta('${r.id}')">Editar</button></div></div>`};
 const gs=Object.keys(TIPO).map(k=>({k,l:S.rutas.filter(r=>r.t==k).sort(porSector)})).filter(g=>g.l.length);
 return `<div class="card"><h3>Reparto de los que no son titulares</h3><p style="margin:0 0 8px">${auto()?'<b>Automático:</b> los de ruta fija van a su ruta. Las rutas que quedan libres las cubre la web con quien trabaja ese día (no libra, ni está de vacaciones o ausente), por antigüedad. En la vista Día puedes cambiarlo y se marca «A mano».':'<b>Manual:</b> los que no tienen ruta fija salen con la casilla en blanco los días que trabajan. Las rutas libres salen como «Sin cubrir» y tú eliges quién las hace en la vista Día.'}</p>${LECTOR?'':`<button onclick="toggleAuto()">${auto()?'Pasar a reparto manual':'Pasar a reparto automático'}</button>`}</div><div class="bar"><button class="on" onclick="editarRuta('')">Añadir ruta</button>${faltanRutas().length?'<button onclick="cargarS12()">Añadir las rutas del S-12A que faltan</button>':''}</div>
 <p class="ayuda">Cada ruta es un puesto que hay que cubrir cada día. Aquí ves quién la hace hoy y las calles que le tocan.</p>`+
 (gs.length?gs.map(g=>`<h3>${esc(TIPO[g.k][0])}</h3><div class="rutas">${g.l.map(ficha).join('')}</div>`).join(''):'<div class="card">Todavía no hay rutas. Pulsa «Añadir ruta».</div>')};
const plano=r=>r&&/^https:\/\//.test(r.url||'')?`<button onclick="window.open(S.rutas.find(x=>x.id=='${r.id}').url)">Mi mapa</button>`:'';
const clave=c=>{const u=String(c).toUpperCase().replace(/[\s_.\/-]/g,'');if(u.includes('12B'))return '12B'+u.replace('12B','').replace(/^RUTA/,'').replace(/^R(?=\d)/,'');const k=c.toUpperCase().replace(/S?-?12A|RUTA|[\s\/-]/g,'');return /^\d$/.test(k)?'R'+k:k};
const calles=r=>r.calles||CALLES[clave(r.c)]||{};
const faltanRutas=()=>Object.keys(CALLES).filter(k=>!S.rutas.some(r=>clave(r.c)==k));
// Orden en la pestaña Rutas: primero por el sector del final (-1, -2, -11, -12A, -12B) y dentro de cada sector por número
function partes(c){const u=String(c).toUpperCase().trim();
 let base=u,sec=12.1,m;
 if(/12[AB]/.test(u)){sec=/12B/.test(u)?12.2:12.1;base=u.replace(/12[AB]/,'')}
 else if(m=u.match(/^(.*\d.*?)[\s_\/-]+S?(\d+)$/)){base=m[1];sec=+m[2]}
 return [sec,base.replace(/([A-Z])[\s_\/-]+(?=\d)/g,'$1').replace(/^[\s_\/-]+|[\s_\/-]+$/g,'')]}
const porSector=(a,b)=>{const x=partes(a.c),y=partes(b.c);return x[0]-y[0]||x[1].localeCompare(y[1],'es',{numeric:true})};
function editarRuta(id){const r=id?S.rutas.find(x=>x.id==id):{id:'',t:'bm',c:'',url:''},c=calles(r);
 fq(`<h2>${id?'Ruta '+esc(r.c):'Nueva ruta'}</h2>
 <label>Nombre corto<input class="campo" id="rc" value="${esc(r.c)}" placeholder="Ej. BP2"></label>
 <label>Tipo de servicio<select id="rt">${Object.entries(TIPO).map(([k,v])=>opt(k,v[0]+' ('+v[1].map(q=>CAT[q]).join(' + ')+')',r.t)).join('')}</select></label>
 ${id?'<p class="ayuda" style="margin:4px 0 0">Si cambias el tipo, cambian los puestos que hay que cubrir cada día.</p>':''}
 <label>A diario<textarea class="campo" id="r_d" rows="3">${esc(c.d||'')}</textarea></label>
 <label>Lunes, miércoles y viernes<textarea class="campo" id="r_i" rows="3">${esc(c.i||'')}</textarea></label>
 <label>Martes, jueves y sábado<textarea class="campo" id="r_p" rows="3">${esc(c.p||'')}</textarea></label>
 <label>Enlace de My Maps (opcional)<input class="campo" id="ru" value="${esc(r.url||'')}" placeholder="https://"></label>
 <p style="margin-top:16px"><button class="on" onclick="guardarRuta('${id}')">Guardar</button> <button onclick="dlg.close()">Cancelar</button></p>
 ${id?`<hr style="border:0;border-top:1px solid var(--line)"><p><button class="peligro" onclick="quitarRuta('${id}')">Quitar esta ruta</button></p>`:''}`)}
function guardarRuta(id){const c=gid('rc').value.trim(),t=gid('rt').value,u=gid('ru').value.trim(),
  k={d:gid('r_d').value.trim(),i:gid('r_i').value.trim(),p:gid('r_p').value.trim()},r=S.rutas.find(x=>x.id==id);
 if(!c)return alert('Escribe un nombre para la ruta.');
 if(S.rutas.some(x=>x.id!=id&&x.c.toLowerCase()==c.toLowerCase()))return alert('Ya hay una ruta con ese nombre.');
 if(u&&!/^https:\/\//.test(u))return alert('El enlace tiene que empezar por https://');
 if(r&&r.t!=t&&!confirm('Cambiar el tipo cambia los puestos que hay que cubrir cada día. ¿Seguro?'))return;
 cambio(()=>{if(r){r.c=c;r.t=t;r.calles=k;r.url=u}else S.rutas.push({id:uid(),t,c,calles:k,url:u})});dlg.close()}
function quitarRuta(id){const r=S.rutas.find(x=>x.id==id);if(!r)return;
 if(!confirm('¿Quitar la ruta '+r.c+'? Dejará de haber que cubrirla desde hoy. Los días pasados no cambian.'))return;
 cambio(()=>{S.rutas=S.rutas.filter(x=>x.id!=id);Object.values(S.man).forEach(m=>{for(const w in m)if(String(m[w]).startsWith(id+':'))delete m[w]});S.w.forEach(w=>{if(w.fija&&String(w.fija).startsWith(id+':'))w.fija=''})});dlg.close()}
function marcarPlanos(){planos().then(()=>document.querySelectorAll('[data-pl]').forEach(e=>{const ok=typeof PLANOS!='undefined'&&!!(PLANOS[e.dataset.pl]||PLANOS[e.dataset.pl+'_1']);e.querySelector('.verp').hidden=!ok;e.querySelector('.sinp').hidden=ok;e.classList.toggle('sinplano',!ok)})).catch(()=>{})}
function delDia(r,f){const c=calles(r),d=D(f).getUTCDay(),g=d%2?'L-X-V':'M-J-S',h=d%2?c.i:c.p;
 if(!c.d&&!h)return '';
 return `<div style="white-space:normal;font-weight:400;font-size:.85em;max-width:420px;margin-top:6px">${c.d?`<div><b>A diario:</b> ${esc(c.d)}</div>`:''}${h?`<div><b>Hoy (${g}):</b> ${esc(h)}</div>`:''}</div>`}
function celdaPlano(r,primera){if(!r||!primera)return '';
 return `${MAPS[clave(r.c)]?`<button class="on" onclick="verPlano('${r.id}')">Ver plano</button> `:''}${plano(r)}${delDia(r,dia)}`}
const MAPS={R1:'Carrer del Cid, Son Ferriol',R2:'Plaça Prevere Bartomeu Font, Son Ferriol',R3:'Carrer Faust Bonafé, Son Ferriol',R4:'Carrer Milana, Son Ferriol',R5:'Carrer Castillejos, Coll d en Rabassa',R6:'Carrer Gavella',BP1:'Portixol',BP2:'Es Molinar',BP3:'Coll d en Rabassa',BL1:'Cala Gamba','12B1':'Carrer Bartomeu Riutort, Can Pastilla','12B2':'Can Pastilla, Palma','12B3':'Can Pastilla, Palma','12B4':'Les Meravelles, Palma','12B5':'Calafell, Palma',SVP1:'Es Molinar, Palma',SVP2:'Cala Gamba, Palma',SVP3:'Coll d en Rabassa, Palma','12B6':'Platja de Palma','12B7':'Sant Jordi, Palma','12B8':'Platja de Palma','12B9':'Platja de Palma','12BBP1':'Can Pastilla, Palma','12BBP2':'Platja de Palma','12BBP3':'Platja de Palma','12BBP4':'Platja de Palma','12BBP5':'Platja de Palma','12BBP6':'Platja de Palma','12BBP7':'Platja de Palma','12BSVP1':'Platja de Palma','12BSVP2':'Platja de Palma','12BSVP3':'Platja de Palma'};
const VARP={'12B6':{p:d=>DG3[d]||1,n:N3},'12B8':{p:d=>d&&d%2==0?2:1,n:{1:'Lunes, miércoles y viernes',2:'Martes, jueves y sábado'}},'12BBP1':{p:(d,f)=>esVer(f)?2:1,n:{1:'Invierno',2:'Verano'},temp:1}};
VARP['12BBP2']=VARP['12BBP3']=VARP['12BBP1'];
VARP['12BSVP1']={p:(d,f)=>esVer(f)?2:1,n:{1:'Invierno',2:'Verano'},temp:1,solo:1};
VARP['12BSVP2']=VARP['12BSVP1'];
VARP['12BBP5']={p:d=>d==4?6:d||1,n:{1:'Lunes',2:'Martes',3:'Miércoles',5:'Viernes',6:'Jueves y sábado'},dia:1};
let pp;
const carga=(f,opc)=>new Promise((ok,ko)=>{const e=document.createElement('script');e.src=f;e.onload=ok;e.onerror=()=>{e.remove();opc?ok():ko()};document.head.appendChild(e)});
const planos=()=>pp=pp||carga('planos.js').then(()=>carga('planos2.js',1)).catch(e=>{pp=null;throw e});
async function verPlano(id,fe,pv){const r=S.rutas.find(r=>r.id==id),k0=clave(r.c),c=calles(r),f=fe||dia,impar=D(f).getUTCDay()%2,dw=D(f).getUTCDay(),V=VARP[k0],vp=V?(pv||V.p(dw,f)):0,k=vp?k0+'_'+vp:k0;
 try{await planos()}catch(e){return alert('No se encuentra el archivo planos.js. Súbelo junto a la web.')}
 const img=new Image();img.src=PLANOS[k];try{await img.decode()}catch(e){return alert('No se ha podido abrir el plano.')}
 document.getElementById('vp')?.remove();
 const res=calc(f),quien=S.w.filter(t=>String(res[t.id]||'').startsWith(r.id+':')).map(t=>t.nom).join(', ')||'Sin cubrir';
 const GR=[{n:1,nom:'A diario',col:'#f2e600',txt:c.d,hoy:1},{n:2,nom:'L-X-V',col:'#00dede',txt:c.i,hoy:impar},{n:3,nom:'M-J-S',col:'#12c912',txt:c.p,hoy:!impar},{n:4,nom:'Papeleras',col:'#b070c0',txt:'Son los cuadraditos morados del plano.',hoy:1}];
 const GRN={'12BBP6':'Dos veces al mes','12BBP7':'Una vez al mes'};if(GRN[k0]){GR.splice(2,1);GR[1]={n:2,nom:GRN[k0],col:'#00dede',txt:'',hoy:0}}
 let ov=0;if((V&&(V.dia||V.solo))||['12BSVP3','12BBP4'].includes(k0))GR.splice(1,2);if(V&&!V.temp&&!V.dia){ov=1;const VN=V.n;GR[1]={n:2,nom:VN[1],col:'#00dede',txt:'',hoy:vp==1};GR[2]={n:3,nom:VN[2],col:'#12c912',txt:'',hoy:vp==2};if(VN[3])GR.splice(3,0,{n:5,nom:VN[3],col:'#ff9a3c',txt:'',hoy:vp==3})}
 else if(V&&V.temp&&!V.solo&&vp==1){ov=1;const g=DG3[dw]||0;GR[1]={n:2,nom:N3[1],col:'#00dede',txt:'',hoy:g==1};GR[2]={n:3,nom:N3[2],col:'#12c912',txt:'',hoy:g==2};GR.splice(3,0,{n:5,nom:N3[3],col:'#ff9a3c',txt:'',hoy:g==3})}
 const hoyVis=()=>{if(GRN[k0])return {1:1,2:1,3:1,4:1,5:1};const o={1:1,2:impar?1:0,3:impar?0:1,4:1,5:1};if(ov)GR.forEach(g=>{o[g.n]=g.n==1||g.n==4||g.hoy?1:0});return o};let vis=hoyVis();
 const v=document.createElement('div');v.id='vp';
 v.innerHTML=`<div class="top"><div><h2>${esc(r.c)}</h2><div class="sub2">${esc(fl(f))} · ${esc(quien)}</div></div><span class="sp"></span><button data-a="maps">Google Maps</button><button data-a="print">Imprimir</button><button class="on" data-a="x">Cerrar</button></div>
 <div class="filtros"><b>Ver:</b>${GR.map(g=>`<button class="fl" data-g="${g.n}" aria-pressed="true"><i style="background:${g.col}"></i>${g.nom}</button>`).join('')}<span class="sp"></span>${vp?Object.keys(V.n).map(Number).map(n=>`<button data-a="pv${n}" ${n==vp?'class="on"':''}>Plano: ${V.n[n]}</button>`).join(''):''}<button data-a="hoy">Solo lo de hoy</button><button data-a="todo">Todo</button><button data-a="menos" aria-label="Alejar">−</button><button data-a="mas" aria-label="Acercar">+</button><button data-a="fit">Ver entero</button></div>
 <div class="cuerpo"><div class="sc"><canvas></canvas></div><div class="lado"><h3>Hoy toca: ${GR.filter(g=>g.hoy&&g.n!=4).map(g=>g.nom).join(' + ')}</h3>${GR.map(g=>`<div class="gr2" data-g="${g.n}" style="border-color:${g.col}"><b>${g.nom}</b>${g.hoy&&g.n!=4?'<span class="hoy2">hoy</span>':''}<div>${esc(g.txt||'—')}</div></div>`).join('')}<p class="ayuda">Pulsa un color para mostrarlo u ocultarlo. Arrastra para mover el plano; rueda o pellizco para acercar.</p></div></div>`;
 document.body.appendChild(v);
 const sc=v.querySelector('.sc'),cv=v.querySelector('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),W=img.naturalWidth,H=img.naturalHeight;
 cv.width=W;cv.height=H;g.drawImage(img,0,0);
 const out=g.getImageData(0,0,W,H),o=out.data,od=new Uint8ClampedArray(o),lab=new Uint8Array(W*H);
 for(let p=0,i=0;p<lab.length;p++,i+=4){const R=od[i],G=od[i+1],B=od[i+2],M=Math.max(R,G,B),d=M-Math.min(R,G,B);if(d<35)continue;
  const x=p%W,y=(p/W)|0;if(x>W*.5&&y>H*.86)continue;
  const h=60*(M==R?((G-B)/d+6)%6:M==G?(B-R)/d+2:(R-G)/d+4);
  lab[p]=h>=10&&h<40?5:h>=40&&h<75?1:h>=75&&h<165?3:h>=165&&h<262?2:h>=262&&h<305?4:0}
 const pinta=()=>{for(let p=0,i=0;p<lab.length;p++,i+=4){const l=lab[p];if(!l)continue;const q=vis[l]===0?0:1;o[i]=255-(255-od[i])*q;o[i+1]=255-(255-od[i+1])*q;o[i+2]=255-(255-od[i+2])*q}g.putImageData(out,0,0);
  v.querySelectorAll('.fl').forEach(b=>{const on=vis[b.dataset.g];b.classList.toggle('on',!!on);b.classList.toggle('off',!on);b.setAttribute('aria-pressed',!!on)});
  v.querySelectorAll('.gr2').forEach(b=>b.classList.toggle('off',!vis[b.dataset.g]))};
 let z=1,z0=1,tx=0,ty=0;const apply=()=>cv.style.transform=`translate(${tx}px,${ty}px) scale(${z})`;
 const fit=()=>{const w=sc.clientWidth,h=sc.clientHeight;z0=Math.min(w/W,h/H);z=z0;tx=(w-W*z)/2;ty=(h-H*z)/2;apply()};
 const zoomAt=(cx,cy,fac)=>{const nz=Math.max(z0*.8,Math.min(z0*12,z*fac)),q=nz/z;tx=cx-(cx-tx)*q;ty=cy-(cy-ty)*q;z=nz;apply()};
 const centro=fac=>zoomAt(sc.clientWidth/2,sc.clientHeight/2,fac);
 sc.addEventListener('wheel',e=>{e.preventDefault();const b=sc.getBoundingClientRect();zoomAt(e.clientX-b.left,e.clientY-b.top,e.deltaY<0?1.25:.8)},{passive:false});
 const ptr=new Map();let d0=0;
 sc.addEventListener('pointerdown',e=>{try{sc.setPointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,[e.clientX,e.clientY]);sc.classList.add('mov');d0=0});
 sc.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size==1){tx+=e.clientX-p[0];ty+=e.clientY-p[1];apply()}
  else if(ptr.size==2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),bb=sc.getBoundingClientRect();if(d0)zoomAt((a[0]+b[0])/2-bb.left,(a[1]+b[1])/2-bb.top,d/d0);d0=d}});
 const up=e=>{ptr.delete(e.pointerId);d0=0;if(!ptr.size)sc.classList.remove('mov')};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
 sc.addEventListener('dblclick',e=>{const b=sc.getBoundingClientRect();zoomAt(e.clientX-b.left,e.clientY-b.top,2)});
 const cerrar=()=>{removeEventListener('resize',fit);removeEventListener('keydown',tecla);v.remove()},tecla=e=>{if(e.key=='Escape')cerrar()};
 addEventListener('resize',fit);addEventListener('keydown',tecla);
 v.onclick=e=>{const b=e.target.closest('[data-a],[data-g]');if(!b)return;
  if(b.dataset.g){vis[b.dataset.g]=vis[b.dataset.g]?0:1;pinta();return}
  const a=b.dataset.a;
  if(a=='x')cerrar();
  else if(a=='maps')window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(MAPS[k0]+', Palma'));
  else if(a=='print'){const ppe=gid('planoprint');
   ppe.innerHTML=`<div class="pph">${LOGO}<div><h2>${esc(r.c)}</h2><div>${esc(fl(f))} · ${esc(quien)}</div></div></div><div class="ppc"><div class="ppi"><img alt="Plano ${esc(r.c)}" src="${cv.toDataURL('image/png')}"></div><div class="pps">${GR.filter(g=>vis[g.n]).map(g=>`<div class="ppg" style="border-color:${g.col}"><b>${g.nom}</b>${g.hoy&&g.n!=4?' (hoy)':''}<div>${esc(g.txt||'—')}</div></div>`).join('')}</div></div>`;
   document.body.classList.add('planop');
   const fin=()=>{document.body.classList.remove('planop');ppe.innerHTML='';removeEventListener('afterprint',fin)};
   addEventListener('afterprint',fin);
   const im=ppe.querySelector('img');(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>print())}
  else if(/^pv\d$/.test(a)){if(+a[2]!=vp){cerrar();verPlano(id,fe,+a[2])}}
  else if(a=='hoy'){vis=hoyVis();pinta()}
  else if(a=='todo'){vis={1:1,2:1,3:1,4:1,5:1};pinta()}
  else if(a=='fit')fit();
  else centro(a=='mas'?1.4:1/1.4)};
 fit();pinta()}
