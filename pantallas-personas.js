// Vista por mes: se usa cuando entre los motivos marcados hay descansos (DC, DD o DF)
function dcLista(tipos){const ds=dias(),rs=ds.map(f=>f<S.start?{}:calc(f)),filas=[];
 orden().filter(t=>!af.w||t.id==af.w).forEach(t=>tipos.forEach(tipo=>{let g=null;
  ds.forEach((f,i)=>{if(rs[i][t.id]!=tipo||S.aus.some(a=>a.w==t.id&&a.t==tipo&&a.de<=f&&f<=a.a)){g=null;return}
   const o=S.man[f]&&S.man[f][t.id]==tipo?'man':'auto';
   if(g&&g.o==o){g.a=f;g.n++}else filas.push(g={t,tipo,o,de:f,a:f,n:1})})}));
 S.aus.forEach((a,i)=>{const t=S.w.find(t=>t.id==a.w);
  if(t&&tipos.includes(a.t)&&(!af.w||a.w==af.w)&&a.de<=ds[ds.length-1]&&a.a>=ds[0])filas.push({t,tipo:a.t,o:'aus',i,de:a.de,a:a.a,n:Math.round((D(a.a)-D(a.de))/864e5)+1})});
 if(!filas.length)return `<div class="card">No hay ${esc(tipos.map(k=>(AUS[k]||k).toLowerCase()).join(' ni '))} en ${mesT(mes)}.</div>`;
 filas.sort((x,y)=>x.de<y.de?-1:x.de>y.de?1:0);
 return `<div class="wrap libre"><table><tr><th>Trabajador</th><th>Motivo</th><th>Fechas</th><th>Días</th><th></th></tr>${filas.map(x=>`<tr><td class="n" title="Ver su calendario anual" onclick="ay=${+x.de.slice(0,4)};verAnual('${x.t.id}')">${conMatH(x.t)}</td><td><span class="pill ${x.tipo}">${esc(AUS[x.tipo]||x.tipo)}</span></td><td>${x.a>x.de?fc(x.de)+' al '+fc(x.a):fc(x.de)}<br><small class="mute">${x.o=='auto'?'Automático':'A mano'}</small></td><td>${x.n}</td><td>${x.o=='aus'&&!LECTOR?`<button onclick="editarAus(${x.i})">Editar</button> <button onclick="quitarAus(${x.i})">Quitar</button>`:''}</td></tr>`).join('')}</table></div>`}
// Desplegable para marcar varios motivos
function filtroMot(tipos){const n=af.t.length,txt=!n?'Todos los motivos':n<3?af.t.map(k=>AUS[k]||k).join(' + '):n+' motivos marcados';
 return `<details class="multi" ${af.o?'open':''} ontoggle="af.o=this.open"><summary>${esc(txt)} ▾</summary><div>${tipos.map(k=>`<label><input type="checkbox" ${af.t.includes(k)?'checked':''} onchange="marcaMot('${k}',this.checked)">${esc(AUS[k]||k)}</label>`).join('')}<button onclick="af.t=[];draw()">Quitar filtro (ver todos)</button></div></details>`}
function marcaMot(k,si){af.t=si?[...af.t,k]:af.t.filter(x=>x!=k);draw()}
// Se cierra al pulsar fuera
addEventListener('click',e=>{const m=document.querySelector('.multi[open]');if(m&&!m.contains(e.target))m.open=af.o=false},true);
// Pantalla «trab»
V.trab=function(){const sl=slots(),w=week(HOY);
 const L=['lunes','martes','miércoles','jueves','viernes'];
 const fases=t=>t.tipo=='rot'?Array.from({length:10},(_,p)=>p%2?L[(p-1)/2]:'sábado (próx. '+L[p/2%5]+')'):t.tipo=='sem'||t.tipo=='fijo'?['lunes','martes','miércoles','jueves','viernes','sábado']:['lunes y martes','nada (próx. mié-jue)','miércoles y jueves','nada (próx. vie-sáb)','viernes y sábado','nada (próx. lun-mar)'];
 return `<div class="bar"><button class="on" onclick="cambio(()=>S.w.push({id:uid(),nom:'Nuevo',cat:0,dias:0,mat:'',tipo:'sem',fase:0,fija:''}))">Añadir trabajador</button><button onclick="abrirFijas()">Cargar rutas fijas del Excel</button></div><div class="wrap"><table><tr><th>Nombre</th><th>Categoría</th><th>Matrícula</th><th>Antigüedad (días SAP)</th><th>En plantilla</th><th>Descanso</th><th>Día que libra</th><th>Ruta fija</th><th>Suplente listera</th><th></th></tr>
 ${[2,1,0,3].map(c=>{const g=S.w.filter(t=>t.cat==c).sort(porAnt);return g.length?`<tr><td class="gr" colspan="10"><span>${CATP[c]} (${g.length})</span></td></tr>`+g.map(t=>{const e=(k,x='this.value')=>`onchange="ed('${t.id}','${k}',${x})"`;return `<tr><td><input value="${esc(t.nom)}" ${e('nom')}></td><td><select ${e('cat','+this.value')}>${CAT.map((c,i)=>opt(i,c,t.cat)).join('')}</select></td><td>${t.cat==3?'—':`<input size="7" value="${esc(t.mat||'')}" ${e('mat')}>`}</td><td><input type="number" style="width:90px" value="${t.dias}" ${e('dias','+this.value')}></td><td><input type="checkbox" ${t.activo!==false?'checked':''} ${e('activo','this.checked')}></td>
 <td><select ${e('tipo')}>${opt('fijo','Siempre el mismo día',t.tipo)}${opt('sem','1 día cada semana (rotativo)',t.tipo)}${opt('alt','2 días, semanas alternas',t.tipo)}${opt('rot','Sábado alterno + 1 día rotativo',t.tipo)}</select></td><td><select ${e('fase',`mod(+this.value-${t.tipo=='fijo'?0:w},${t.tipo=='rot'?10:6})`)}>${fases(t).map((l,i)=>opt(i,l,mod(t.fase+(t.tipo=='fijo'?0:w),t.tipo=='rot'?10:6))).join('')}</select></td>
 <td>${t.cat==3?'—':`<select ${e('fija')}>${opt('','Sin ruta fija (correturnos)',t.fija)}${sl.map(s=>opt(s.id,s.nom,t.fija)).join('')}</select>`}</td><td>${t.cat==0&&t.fija!=LIST.id?`<input type="checkbox" aria-label="Suplente de listera" ${t.supl?'checked':''} ${e('supl','this.checked')}>`:'—'}</td><td><button onclick="verAnual('${t.id}')">Calendario</button> <button onclick="borrar('w','${t.id}')">Quitar</button></td></tr>`}).join(''):''}).join('')}</table></div>`};
// Pantalla «aus»
V.aus=function(){
 const cmp=(x,y)=>x.a.de<y.a.de?-1:x.a.de>y.a.de?1:0,nom=w=>{const t=S.w.find(t=>t.id==w);return t?conMatH(t):'(trabajador eliminado)'},
  porMes=af.t.some(k=>['DC','DD','DF','DP'].includes(k)),
  base=S.aus.map((a,i)=>({a,i})).filter(({a})=>(!af.w||a.w==af.w)&&(!af.t.length||af.t.includes(a.t))),
  pas=x=>x.a.a<HOY,nProx=base.filter(x=>!pas(x)).length,nPas=base.length-nProx,
  l=base.filter(x=>af.p=='prox'?!pas(x):af.p=='pas'?pas(x):true).sort((x,y)=>af.p=='pas'?-cmp(x,y):cmp(x,y)),
  tipos=[...new Set([...Object.keys(AUS),...S.aus.map(a=>a.t)])],
  dd=f=>Math.round((D(f)-D(HOY))/864e5),
  fila=x=>{const a=x.a,ahora=a.de<=HOY&&HOY<=a.a,n=Math.round((D(a.a)-D(a.de))/864e5)+1,
   est=ahora?'<b>En curso</b>':a.de>HOY?(dd(a.de)==1?'Mañana':'Dentro de '+dd(a.de)+' días'):'Terminada';
   return `<tr class="${ahora?'curso':''}"><td class="n" title="Ver su calendario anual" onclick="ay=${+a.de.slice(0,4)};verAnual('${a.w}')">${nom(a.w)}</td><td><span class="pill ${AUS[a.t]?a.t:''}" ${AUS[a.t]?'':'style="background:#eceee8"'}>${esc(AUS[a.t]||a.t)}</span></td><td>${a.a>a.de?fc(a.de)+' al '+fc(a.a):fc(a.de)}<br><small class="mute">${est}</small></td><td>${n}</td><td><button onclick="editarAus(${x.i})">Editar</button> <button onclick="quitarAus(${x.i})">Quitar</button></td></tr>`};
 let filas='',g='';
 l.forEach(x=>{const ahora=af.p=='prox'&&x.a.de<=HOY&&HOY<=x.a.a,k=ahora?'En curso ahora':mesT(x.a.de.slice(0,7));
  if(k!=g){g=k;filas+=`<tr><td class="gr" colspan="5"><span>${k}</span></td></tr>`}
  filas+=fila(x)});
 return cardDeudas()+`<div class="bar"><b>Desde el día</b><input type="date" id="ad" value="${HOY}" aria-label="Día de inicio"><button class="on" onclick="faltaAlguien(ad.value||HOY)">Apuntar ausencia</button><button onclick="abrirLote()">Añadir varias a la vez</button>${vacPend().length?'<button onclick="cargarVac27()">Cargar vacaciones 2027</button>':''}</div>
 <p class="ayuda">Pulsa el botón y te voy preguntando quién, por qué y cuántos días.</p>
 <div class="bar"><select aria-label="Trabajador" onchange="af.w=this.value;draw()">${opt('','Todos los trabajadores',af.w)}${[2,1,0,3].map(k=>{const q=S.w.filter(t=>t.cat==k).sort(porAnt);return q.length?`<optgroup label="${CATP[k]}">`+q.map(t=>opt(t.id,conMat(t),af.w)).join('')+'</optgroup>':''}).join('')}</select>
 ${filtroMot(tipos)}
 ${porMes?selMes():`<button class="${af.p=='prox'?'on':''}" onclick="af.p='prox';draw()">Ahora y próximas (${nProx})</button><button class="${af.p=='pas'?'on':''}" onclick="af.p='pas';draw()">Pasadas (${nPas})</button><button class="${af.p=='todas'?'on':''}" onclick="af.p='todas';draw()">Todas (${base.length})</button>`}</div>`+
 (porMes?dcLista(af.t):l.length?`<div class="wrap libre"><table><tr><th>Trabajador</th><th>Motivo</th><th>Fechas</th><th>Días</th><th></th></tr>${filas}</table></div>`:`<div class="card">${S.aus.length?'No hay ausencias con estos filtros.':'No hay ausencias apuntadas.'}</div>`)};
// Pantalla «res»
V.res=function(){const R=resumen(),y=R.y,k=R.keys,c=R.c,span=k.length+1,
 cel=(v,q)=>`<td class="${v?(['E','A','F','FSJ','P'].includes(q)?q:'nz'):'z'}">${v||'·'}</td>`,
 nom=t=>`<td class="n" title="Ver su calendario anual" onclick="ay=${+y};verAnual('${t.id}')">${conMatH(t)}</td>`;
 let h=`<div class="bar">${anual?selAnio():selMes()}<button class="${anual?'':'on'}" onclick="anual=0;draw()">Mes</button><button class="${anual?'on':''}" onclick="anual=1;draw()">Año</button><button onclick="excelRes()">Excel</button><button onclick="print()">Imprimir / PDF</button></div>
 <h2 class="no">Resumen ${anual?y:mesT(mes)}</h2>`;
 if(R.desde>R.hasta)h+=`<div class="card">Este periodo todavía no ha empezado: el resumen cuenta hasta hoy.</div>`;
 else{
  const ausT=['E','A','F','FSJ','P'].reduce((a,q)=>a+R.tot[q],0);
  h+=`<p class="ayuda">Cuenta del ${fc(R.desde)} al ${fc(R.hasta)} (hasta hoy). Las vacaciones cuentan días naturales, igual que en el Calendario anual. Pulsa un nombre para ver su calendario.</p>
  <div class="stats"><div class="st"><b>${R.st.serv}</b><span>Días de servicio contados</span></div><div class="st ${R.st.falt?'mal':'ok'}"><b>${R.st.falt}</b><span>Puestos sin cubrir${R.st.dfalt?' (en '+R.st.dfalt+' días)':''}</span></div><div class="st"><b>${ausT}</b><span>Días de enfermedad, accidente, falta o permiso</span></div><div class="st"><b>${R.tot.sup}</b><span>Días cubriendo un puesto superior</span></div></div>
  <div class="wrap libre"><table><tr><th>Trabajador</th>${k.map(q=>`<th title="${esc(RCAB[q][1])}">${RCAB[q][0]}</th>`).join('')}</tr>
  ${R.grupos.map(g=>`<tr><td class="gr" colspan="${span}"><span>${g.nom} (${g.ws.length})</span></td></tr>`+g.ws.map(t=>`<tr>${nom(t)}${k.map(q=>cel(c[t.id][q],q)).join('')}</tr>`).join('')).join('')}
  <tr class="tot"><td class="n">Total</td>${k.map(q=>`<td>${R.tot[q]}</td>`).join('')}</tr></table></div>
  <p class="ayuda" style="margin-top:8px"><b>Trabajados</b>: días con ruta asignada. <b>Puesto superior ▲</b>: días que ha cubierto un puesto de categoría superior (ya incluidos en Trabajados). <b>Sin ruta</b>: días de servicio sin ruta ni ausencia.</p>`}
 if(anual){const yn=+y,SA=saldoAnio(orden(),yn),cs=['DC','V','PFV'];
  const celS=(o,q)=>o.tot?`<td><b>${o.u[q]}</b> de ${o.tot[q]}<br><small class="${o.tot[q]-o.u[q]<0?'falta':'mute'}">${o.tot[q]-o.u[q]<0?'se pasa en '+(o.u[q]-o.tot[q]):'quedan '+(o.tot[q]-o.u[q])}</small></td>`:`<td class="${o.u[q]?'nz':'z'}">${o.u[q]||'·'}</td>`;
  h+=`<h3 style="margin-top:24px">Saldo del año ${y}</h3><p class="ayuda">${yn>=BASE?'Cuenta el año entero, incluido lo ya planificado, y suma lo que se arrastra de años anteriores. Es el mismo cálculo del Calendario anual. Si aún faltan vacaciones por poner, los descansos pueden salir pasados: cada semana de vacaciones que pongas quita su descanso.':'Días usados en el año, incluido lo ya planificado. El saldo con cupos empieza en '+BASE+'.'}</p>
  <div class="wrap libre"><table><tr><th>Trabajador</th>${cs.map(q=>`<th>${NOMC[q]} (${q})</th>`).join('')}<th>Domingos trabajados (DD)</th><th>Festivos trabajados (DF)</th></tr>
  ${[2,1,0,3].map(g=>{const l=SA.filter(o=>o.t.cat==g);return l.length?`<tr><td class="gr" colspan="6"><span>${CATP[g]} (${l.length})</span></td></tr>`+l.map(o=>`<tr>${nom(o.t)}${cs.map(q=>celS(o,q)).join('')}${celDD(o.t,yn)}</tr>`).join(''):''}).join('')}</table></div>`}
 return h};
function verAnual(id){tw=id;todos=false;ir('anual')}
function saldoBase(t,tot){if(ay<BASE)return `<p class="tot">${Object.keys(CUPO).map(k=>nomK(k)+': <b>'+tot[k]+'</b>').join(' · ')}</p>`;
 const c=arrastre(t);
 return `<p class="tot">${CAT[t.cat]} · ${Object.keys(CUPO).map(k=>{const total=CUPO[k]+c[k],q=total-tot[k];return `${nomK(k)}: <b>${tot[k]} de ${total}</b>${c[k]?` (${CUPO[k]} ${c[k]>0?'+':'−'} ${Math.abs(c[k])} del año anterior)`:''}, ${q<0?'se pasa en <b class="falta">'+-q:'quedan <b>'+q}</b>`}).join(' · ')}</p>`+
 (ay==BASE&&!LECTOR?`<p class="pend">Días sin coger que arrastra de ${BASE-1}: ${Object.keys(CUPO).map(k=>`${NOMC[k]} <input type="number" value="${+t['p'+k]||0}" onchange="ed('${t.id}','p${k}',+this.value)">`).join(' ')}</p>`:'')}
function saldo(t,tot){const h=saldoBase(t,tot);if(ay<BASE)return h;
 const c=arrastre(t),qD=CUPO.DC+c.DC-tot.DC,qV=CUPO.V+c.V-tot.V;
 return h+(qD<0&&qV>0?`<p class="ayuda" style="text-align:center;margin-top:-4px">Faltan por poner ${qV} días de vacaciones. Cada semana de vacaciones que pongas quita su descanso (pasa a DCV), así que los descansos bajarán.</p>`:'')}
function hoja(t){const de=ay+'-01-01',w1=week(de),tot={DC:0,V:0,PFV:0},meses=[];let dp=0;
 for(let m=1;m<=12;m++){const pre=ay+'-'+String(m).padStart(2,'0'),sem={};
  for(let f=pre+'-01';f.startsWith(pre);f=add(f,1)){
   const col=(D(f).getUTCDay()+6)%7,n=week(f)-w1+1,v=diaA(t,f)||(f>=S.start&&calc(f)[t.id]==LIST.id?'LIST':'');
   suma(tot,v);if(v=='DP')dp++;
   (sem[n]=sem[n]||Array(7).fill(null))[col]={f,v,cls:S.fest.includes(f)?'fest':col==6?'dom':''}}
  const nom=D(pre+'-01').toLocaleDateString('es-ES',{month:'long',timeZone:'UTC'}).toUpperCase();
  let h=`<table><tr><th></th><th class="mt" colspan="7">${nom}</th></tr><tr><th></th>${['lun','mar','mié','jue','vie','sáb','dom'].map((d,i)=>`<th class="${i==6?'dom':''}">${d}</th>`).join('')}</tr>`;
  for(const [n,c] of Object.entries(sem).sort((a,b)=>a[0]-b[0]))
   h+=`<tr><td class="wk" rowspan="2">${n}</td>${c.map(x=>x?`<td class="${x.cls}">${+x.f.slice(8)}</td>`:'<td></td>').join('')}</tr><tr>${c.map(x=>x?`<td class="k ${x.v||x.cls}" onclick="editar('${t.id}','${x.f}')">${x.v}</td>`:'<td></td>').join('')}</tr>`;
  meses.push('<div>'+h+'</table></div>')}
 return `<section class="yr"><h3>${conMatH(t)} ${ay}</h3>${saldo(t,tot)}${dp?`<p class="tot">Deuda pendiente (DP) dada en ${ay}: <b>${dp}</b></p>`:''}<div class="meses">${meses.join('')}</div></section>`}
V.anual=()=>{const l=orden();if(!l.length)return '<div class="card">Añade primero un trabajador.</div>';
 const t=l.find(t=>t.id==tw)||l[0];tw=t.id;
 return `<div class="bar"><select aria-label="Trabajador" onchange="tw=this.value;todos=false;draw()">${l.map(w=>opt(w.id,w.nom,tw)).join('')}</select><select aria-label="Año" onchange="ay=+this.value;draw()">${[ay-1,ay,ay+1].map(a=>opt(a,a,ay)).join('')}</select><button onclick="todos=!todos;draw()">${todos?'Ver solo uno':'Ver todos'}</button><button class="on" onclick="print()">Imprimir / PDF</button></div>
 <p class="ayuda">${LECTOR?'':'Pulsa la casilla de debajo de un día para cambiarlo. '} Las vacaciones cuentan días naturales. Lo que no se disfruta pasa al año siguiente.</p>${leyAnual()}${(todos?l:[t]).map(hoja).join('')}`};
const leyAnual=()=>'<div class="ley"><span style="background:#92d050"><b>DC</b>Día de descanso</span><span style="background:#00b0f0"><b>V</b>Vacaciones</span><span style="background:linear-gradient(90deg,#92d050,#4f81bd)"><b>DCV</b>Descanso que cae en vacaciones (cuenta como vacaciones)</span><span style="background:#c9c9c9"><b>PFV</b>Permiso fraccionado de vacaciones</span><span class="DF"><b>DF</b>Descanso festivo</span><span style="background:linear-gradient(90deg,#b2dfdb,#4f81bd)"><b>DFV</b>Descanso festivo que cae en vacaciones (cuenta como DF)</span><span style="background:#cfe3f7"><b>DD</b>Descanso por domingo trabajado</span><span class="DP"><b>DP</b>Deuda pendiente de otro año (no gasta el cupo de este año)</span><span style="background:#ffe08a"><b>T</b>Trabaja domingo o festivo (voluntario)</span><span class="E"><b>E</b>Enfermo</span><span class="A"><b>A</b>Accidente</span><span class="F"><b>F</b>Falta</span><span class="FSJ"><b>FSJ</b>Falta sin justificar</span><span class="P"><b>P</b>Permiso</span><span style="background:#ecd4f4"><b>Morado</b>Domingo o festivo</span></div>';
let fa={};
function ed(id,k,v){cambio(()=>{const t=S.w.find(t=>t.id==id);if(k=='tipo'&&v=='fijo'&&t.tipo!='fijo')t.fase=mod(t.fase+week(HOY),6);t[k]=v;})}
function borrar(l,id){if(confirm('¿Seguro que quieres quitarlo?'))cambio(()=>S[l]=S[l].filter(x=>x.id!=id))}
const VAC27=[
 {mat:'4677',n:['amigo'],de:'2027-04-01',a:'2027-04-30'},
 {mat:'4045',n:['pedro','blanco'],de:'2027-05-03',a:'2027-05-31'},
 {mat:'4747',n:['jaime','manera'],de:'2027-06-01',a:'2027-06-30'},
 {mat:'4250',n:['zanoguera'],de:'2027-07-01',a:'2027-07-31'},
 {mat:'4795',n:['jesus','rodriguez'],de:'2027-08-02',a:'2027-08-31'},
 {mat:'3253',n:['faustino'],de:'2027-09-01',a:'2027-09-30'},
 {mat:'4623',n:['javier','garcia'],de:'2027-09-01',a:'2027-09-30'},
 {mat:'4250',n:['zanoguera'],de:'2027-02-03',a:'2027-02-07'},
 {mat:'4795',n:['jesus','rodriguez'],de:'2027-02-23',a:'2027-02-28'},
 {mat:'3253',n:['faustino'],de:'2027-03-02',a:'2027-03-07'},
 {mat:'4623',n:['javier','garcia'],de:'2027-03-16',a:'2027-03-21'},
 {mat:'4045',n:['pedro','blanco'],de:'2027-10-25',a:'2027-10-31'},
 {mat:'4677',n:['amigo'],de:'2027-11-08',a:'2027-11-14'},
 {mat:'4747',n:['jaime','manera'],de:'2027-11-22',a:'2027-11-28'}];
function buscaW(v){const m=S.w.filter(t=>t.mat&&String(t.mat).trim()==v.mat);if(m.length==1)return m[0].id;
 const q=S.w.filter(t=>v.n.every(p=>sinAc(t.nom).includes(p)));return q.length==1?q[0].id:''}
const vacPend=()=>VAC27.filter(v=>{const w=buscaW(v);return !(w&&S.aus.some(a=>a.w==w&&a.t=='V'&&a.de==v.de&&a.a==v.a))});
let lote=[];
function cargarVac27(){abrirLote(vacPend().map(v=>({w:buscaW(v),t:'V',de:v.de,a:v.a})))}
function abrirLote(f){lote=f&&f.length?f:[{w:'',t:'V',de:'',a:''}];pintaLote()}
function pintaLote(){
 const sel=w=>'<option value="">Elige trabajador…</option>'+[2,1,0,3].map(k=>{const g=S.w.filter(t=>t.cat==k).sort(porAnt);return g.length?`<optgroup label="${CATP[k]}">`+g.map(t=>opt(t.id,t.nom,w)).join('')+'</optgroup>':''}).join('');
 dlg.innerHTML=`<div class="fq lote"><h2>Añadir varias ausencias</h2><p class="ayuda" style="margin-top:0">Una fila por ausencia. Revisa los datos y guarda todas de una vez.</p>
 <div class="lrow lh"><b>Trabajador</b><b>Motivo</b><b>Desde</b><b>Hasta</b><span></span></div>
 ${lote.map((x,i)=>`<div class="lrow"><select aria-label="Trabajador" onchange="lote[${i}].w=this.value">${sel(x.w)}</select><select aria-label="Motivo" onchange="lote[${i}].t=this.value">${['V','PFV','DC','DF','DD','DP','E','A','F','FSJ','P'].map(k=>opt(k,AUS[k],x.t)).join('')}</select><input type="date" aria-label="Desde" value="${x.de}" onchange="lote[${i}].de=this.value"><input type="date" aria-label="Hasta" value="${x.a}" onchange="lote[${i}].a=this.value"><button onclick="lote.splice(${i},1);pintaLote()" aria-label="Quitar fila">✕</button></div>`).join('')}
 <p><button onclick="lote.push({w:'',t:lote.length?lote[lote.length-1].t:'V',de:'',a:''});pintaLote()">+ Añadir otra fila</button></p>
 <p><button class="on" onclick="guardarLote()">Guardar todas (${lote.length})</button> <button onclick="dlg.close()">Cancelar</button></p></div>`;
 if(!dlg.open)dlg.showModal()}
function guardarLote(){const v=[];
 for(let i=0;i<lote.length;i++){const x=lote[i];if(!x.w&&!x.de&&!x.a)continue;
  if(!x.w)return alert('Fila '+(i+1)+': elige el trabajador.');
  if(!x.de||!x.a)return alert('Fila '+(i+1)+': faltan las fechas.');
  if(x.a<x.de)return alert('Fila '+(i+1)+': «hasta» tiene que ser el mismo día o uno posterior.');
  const igual=y=>y.w==x.w&&y.t==x.t&&y.de==x.de&&y.a==x.a;
  if(!S.aus.some(igual)&&!v.some(igual))v.push({w:x.w,t:x.t,de:x.de,a:x.a})}
 if(!v.length){dlg.close();return alert('No hay nada nuevo que guardar.')}
 congelar();v.forEach(x=>{limpiar(x.de,x.a);S.aus.push(x)});save();dlg.close();draw();alert('Se han añadido '+v.length+' ausencias.')}
const FIJAS=[
 ['3253','Faustino Fernandez','BP3-12B'],['3749','Luis López','BP2-12B'],['4045','Pedro Blanco','BP1-12B'],['4250','Francisco Zanoguera','BP1-12A'],
 ['4677','Juan Luis Amigo','BP5-12B'],['4747','Jaime Manera','BP3-12A'],['4795','Jesus Rodriguez','BP2-12A'],
 ['2836','José Montserrat','BL1 - S1'],['3391','J.G. Morlá','BL1 - 12A'],['3536','Francisco Garcia','BL1 - S11'],['3810','Eladio Ortega','BL2 - S1'],
 ['4097','Victor Pérez','BL1 - S2'],['4256','David Fernández','SVP1-12A'],['4616','José Sanchez','BL2 - S2'],['4576','Miguel A. Llabrés','SVP3-12A'],
 ['4686','Francisco José García','SVP2-12A'],
 ['4577','Fco Lopez','R-4/12A'],['4789','Joana Marti','BP2-12A-s'],['4784','Rosa Lopez','R-2/12A'],['4790','Montse Munne','BP3-12A-s'],
 ['4846','Manuel Parra','R-7/12B'],['5076','Gero Canaves','R-2/12B'],['4861','Victor García','BP2-12B-s'],['4892','J.M. Miro','R-8/12B'],
 ['5062','Sandra Nieto','LIST'],['5137','Rafa Garramuño','BP3-12B-s'],['5180','Carmen Bujosa','R-1/12B'],['5230','Lorena Ruiz','R-3/12A'],
 ['2584','Silverio Vivo','R-1/12A'],['5835','Ruth Guerrero','BP1-12A-s'],['5875','Elena Mª Mingorance','R-3/12B']];
const nn=x=>sinAc(x).replace(/\(.*?\)/g,'').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
function buscaF(f){const n=nn(f[1]);
 let q=S.w.filter(t=>nn(t.nom)==n);if(q.length==1)return q[0];
 q=S.w.filter(t=>{const d=String(t.mat||'').replace(/\D/g,'');return d.length>=4&&d.slice(-4)==f[0]});if(q.length==1)return q[0];
 const tk=n.split(' ').filter(p=>p.length>1);
 q=S.w.filter(t=>{const x=nn(t.nom);return tk.every(p=>x.includes(p))});return q.length==1?q[0]:null}
const normR=c=>{let k=String(c).toUpperCase().replace(/[\s\/_.-]/g,'').replace(/12A/g,'').replace(/^RUTA/,'R');return /^\d$/.test(k)?'R'+k:k};
function resuelveRuta(code){if(/^LIST/i.test(code.trim()))return slots().some(q=>q.id==LIST.id)?LIST.id:'';const sop=/-s$/i.test(code.trim()),k=normR(code.trim().replace(/-s$/i,'')),r=S.rutas.find(x=>normR(x.c)==k);
 if(!r)return '';const id=r.id+':'+(sop?1:0);return slots().some(q=>q.id==id)?id:''}
let fj=[];
const estFija=x=>{if(!x.w)return 'Elige trabajador';if(!x.s)return 'Sin puesto en la web';const t=S.w.find(t=>t.id==x.w);return t&&t.fija==x.s?'Ya puesta':'Se pondrá'};
function abrirFijas(){fj=FIJAS.map(f=>{const t=buscaF(f);return {f,w:t?t.id:'',s:resuelveRuta(f[2])}});pintaFijas()}
function refrescaFija(i){const e=gid('fe'+i);if(e)e.textContent=estFija(fj[i]);const b=gid('fap');if(b)b.textContent='Aplicar ('+fj.filter(x=>estFija(x)=='Se pondrá').length+')'}
function pintaFijas(){const sl=slots(),
 oW=w=>'<option value="">No encontrado: elige…</option>'+[2,1,0,3].map(k=>{const g=S.w.filter(t=>t.cat==k).sort(porAnt);return g.length?`<optgroup label="${CATP[k]}">`+g.map(t=>opt(t.id,t.nom,w)).join('')+'</optgroup>':''}).join(''),
 oS=v=>'<option value="">— ninguno —</option>'+sl.map(q=>opt(q.id,q.nom,v)).join('');
 dlg.innerHTML=`<div class="fq lote"><h2>Rutas fijas</h2><p class="ayuda" style="margin-top:0">Revisa cada fila. Cuando el trabajador esté de servicio saldrá siempre en ese puesto; en descansos, ausencias, domingos y festivos no. Los que no tienen puesto en la web se quedan sin ruta fija: crea esa ruta en la pestaña Rutas y vuelve a abrir esto.</p>
 ${fj.map((x,i)=>`<div class="lrow frow"><div><b>${esc(x.f[1])}</b><br><small class="mute">Excel: ${esc(x.f[2])}</small></div><select aria-label="Trabajador" onchange="fj[${i}].w=this.value;refrescaFija(${i})">${oW(x.w)}</select><select aria-label="Puesto en la web" onchange="fj[${i}].s=this.value;refrescaFija(${i})">${oS(x.s)}</select><span class="mute" id="fe${i}">${estFija(x)}</span></div>`).join('')}
 <p style="margin-top:14px"><button class="on" id="fap" onclick="aplicarFijas()">Aplicar (${fj.filter(x=>estFija(x)=='Se pondrá').length})</button> ${faltanFijas().length?`<button onclick="crearRutasFijas()">Crear las rutas que faltan (${faltanFijas().length})</button> `:''}<button onclick="dlg.close()">Cancelar</button></p></div>`;
 if(!dlg.open)dlg.showModal()}
const faltanFijas=()=>{const m={};fj.forEach(x=>{if(x.s)return;const c=String(x.f[2]).trim().replace(/-s$/i,'').replace(/\s*-\s*12A$/i,'');if(/\s-\s/.test(c)||!/^(BP\d|BL\d|SVP\d|R-?\d)/i.test(c))return;m[normR(c)]=c});return Object.values(m)};
function crearRutasFijas(){const f=faltanFijas();if(!f.length)return;if(!confirm('Se crearán estas rutas: '+f.join(', ')+'. Cada una es un puesto más a cubrir cada día. ¿Continuar?'))return;
 cambio(()=>f.forEach(c=>S.rutas.push({id:uid(),c,t:/^BP/i.test(c)?'bg':/^BL/i.test(c)?'bp':/^SVP/i.test(c)?'pa':'bm'})));
 fj.forEach(x=>{if(!x.s)x.s=resuelveRuta(x.f[2])});pintaFijas()}
function aplicarFijas(){const sl=slots(),l=fj.filter(x=>estFija(x)=='Se pondrá');
 if(!l.length){dlg.close();return alert('No hay nada nuevo que aplicar.')}
 const m={};S.w.forEach(t=>{if(t.fija)(m[t.fija]=m[t.fija]||[]).push(t.id)});
 l.forEach(x=>{const t=S.w.find(t=>t.id==x.w);if(t.fija&&m[t.fija])m[t.fija]=m[t.fija].filter(i=>i!=t.id);(m[x.s]=m[x.s]||[]).push(t.id)});
 const dup=Object.entries(m).filter(([k,v])=>v.length>1);
 if(dup.length&&!confirm('Hay puestos con más de un trabajador fijo ('+dup.map(([k,v])=>(sl.find(q=>q.id==k)?.nom||k)+': '+v.map(i=>S.w.find(t=>t.id==i)?.nom).join(' y ')).join('; ')+'). Cuando los dos estén de servicio, ese puesto saldrá en rojo como RUTA DUPLICADA y tendrás que decidir tú quién lo hace. ¿Continuar?'))return;
 cambio(()=>l.forEach(x=>{S.w.find(t=>t.id==x.w).fija=x.s}));dlg.close();alert('Rutas fijas puestas: '+l.length+'.')}
function editarAus(i){const a=S.aus[i];if(!a)return;
 const ts=[...new Set([...Object.keys(AUS),a.t])];
 fq(`<h2>${esc(S.w.find(t=>t.id==a.w)?.nom||'')}</h2>
 <label>Motivo<select id="ea_t">${ts.map(k=>opt(k,AUS[k]||k,a.t)).join('')}</select></label>
 <label>Desde<input type="date" id="ea_d" class="campo" value="${a.de}"></label>
 <label>Hasta<input type="date" id="ea_h" class="campo" value="${a.a}"></label>
 <p style="margin-top:16px"><button class="on" onclick="guardarAus(${i})">Guardar</button> <button onclick="dlg.close()">Cancelar</button></p>`)}
function guardarAus(i){const a=S.aus[i],t=gid('ea_t').value,de=gid('ea_d').value,h=gid('ea_h').value;
 if(!de||!h||h<de)return alert('Revisa las fechas: «hasta» tiene que ser el mismo día o uno posterior.');
 congelar();limpiar(a.de,a.a);limpiar(de,h);S.aus[i]={...a,t,de,a:h};save();dlg.close();draw()}
function selAnio(){const y=+mes.slice(0,4),hy=+HOY.slice(0,4),ys=[...new Set([hy-1,hy,hy+1,y])].sort();
 return `<button onclick="mes=(${y-1})+mes.slice(4);draw()" aria-label="Año anterior">‹</button><select aria-label="Año" onchange="mes=this.value+mes.slice(4);draw()">${ys.map(a=>opt(a,a,y)).join('')}</select><button onclick="mes=(${y+1})+mes.slice(4);draw()" aria-label="Año siguiente">›</button><button onclick="mes=HOY.slice(0,7);draw()">Este año</button>`}
function celDD(t,yn){const x=saldoDD(t,yn);return ['DD','DF'].map(k=>{const o=x[k];return o.wy||o.gy||o.p?`<td><b>${o.wy}</b> trabajados, <b>${o.gy}</b> dados<br><small class="${o.p?'falta':'mute'}">${o.p?'pendientes '+o.p:'al día'}</small></td>`:'<td class="z">·</td>'}).join('')}
V.log=()=>{const l=(S.log||[]).slice().reverse();
 return `<h2>Registro de cambios</h2><p class="ayuda">Los últimos cambios hechos en la web, con fecha y hora. No guarda quién los hizo, porque todos entran con la misma contraseña.</p>`+(l.length?`<div class="wrap libre"><table>${l.map(x=>`<tr><td style="white-space:nowrap">${new Date(x.t).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})}</td><td style="text-align:left">${esc(x.m)}</td></tr>`).join('')}</table></div>`:'<div class="card">Todavía no hay cambios registrados.</div>')};
