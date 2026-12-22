const etq=(f,t,sid)=>{const o=origen(f,t,sid);return `<span class="org ${o}" title="${{fija:'Es su ruta fija',auto:'La web lo ha puesto sola',man:'Lo has puesto tú'}[o]}">${{fija:'Ruta fija',auto:'Automático',man:'A mano'}[o]}</span>`};
function tira(fs,sl){return `<div class="tira">${fs.map(f=>{const i=inf(f),k=i.c?'cer':i.falt.length||i.dup.length?'mal':'ok';
 return `<button class="chip ${k} ${f==HOY?'hoyc':''}" title="${i.c?'Domingo o festivo':(i.falt.length?i.falt.length+' sin cubrir':'')+(i.falt.length&&i.dup.length?' · ':'')+(i.dup.length?i.dup.length+' ruta(s) duplicada(s)':'')||'Todo cubierto'}" onclick="dia='${f}';ir('dia')">${DN[D(f).getUTCDay()]}<b>${+f.slice(8)}</b>${i.falt.length?'<em>'+i.falt.length+'</em>':i.dup.length?'<em>⚠</em>':''}</button>`}).join('')}</div>${sl?'':'<p class="ley2">Verde: todo cubierto · Rojo: faltan puestos (el número dice cuántos) o hay una ruta duplicada (⚠) · Morado: domingo o festivo</p>'}`}
// Pantalla «hoy»
V.hoy=function(){const i=inf(HOY),prox=[0,1,2,3,4,5,6].map(k=>add(HOY,k)),dq=d=>Math.round((D(d.venc)-D(HOY))/864e5),urg=d=>dq(d)<=0,pend=d=>dq(d)>0,nm=diasMin().length,nd=deudas().filter(pend).length;
 let h=`<section class="hero"><h2>${LECTOR?'Hola':'Hola, '+esc(NOMBRE)}</h2><p style="margin:0;opacity:.9">${fl(HOY)}</p></section>`;
 if(i.c)h+=`<div class="estado cer" role="status"><b>Hoy no hay servicio de diario</b><span>Domingo o festivo</span></div>`+cardVol(HOY,1);
 else{
  const mal=i.falt.length||i.dup.length,p=[];
  if(i.falt.length)p.push(i.falt.length==1?'Falta 1 puesto por cubrir':'Faltan '+i.falt.length+' puestos por cubrir');
  if(i.dup.length)p.push(i.dup.length==1?'Hay 1 ruta duplicada':'Hay '+i.dup.length+' rutas duplicadas');
  h+=`<div class="estado ${mal?'mal':'ok'}" role="status"><b>${mal?p.join(' · '):'Hoy todo cubierto ✓'}</b><span>${i.cub} de ${i.n} puestos cubiertos${i.aus.length?' · '+i.aus.length+(i.aus.length>1?' ausentes':' ausente'):''}</span></div>`;
  if(!LECTOR)h+=`<div class="bar"><button class="gran" onclick="faltaAlguien(HOY)">Ha faltado alguien</button></div>`;
  if(i.falt.length)h+=`<div class="card"><h3>Puestos sin cubrir hoy</h3>${i.falt.map(s=>`<div class="row" style="flex-wrap:wrap"><span>${esc(s.nom)}</span><span class="pill F">Sin cubrir</span><div style="flex-basis:100%">${sugerir(HOY,s)}</div></div>`).join('')}${LECTOR?'':`<p style="margin:10px 0 0"><button class="on" onclick="dia=HOY;ir('dia')">Cubrirlos en la vista Día</button></p>`}</div>`;
  if(i.dup.length)h+=`<div class="card dupc"><h3>Rutas duplicadas hoy (${i.dup.length})</h3>${i.dup.map(d=>`<div class="row"><span>${esc(d.s.nom)}</span><span class="pill dup">${d.ws.map(w=>esc(w.nom)).join(' + ')}</span></div>`).join('')}<p class="ayuda" style="margin:8px 0 0">Hay más de una persona en la misma ruta. Decide quién la hace.</p>${LECTOR?'':`<p style="margin:10px 0 0"><button class="on" onclick="dia=HOY;ir('dia')">Arreglarlas en la vista Día</button></p>`}</div>`;
  if(i.aus.length||i.lib.length)h+=`<details class="card"><summary>Ausentes y libran hoy (${i.aus.length} ausentes, ${i.lib.length} libran)</summary>${i.aus.map(t=>`<div class="row"><span>${esc(t.nom)}</span><span class="pill ${i.r[t.id]}">${AUS[i.r[t.id]]}</span></div>`).join('')}${i.lib.length?`<p class="mute" style="margin:10px 0 0"><b>Libran:</b> ${i.lib.map(t=>esc(t.nom)).join(', ')}</p>`:''}</details>`}
 h+=cardDeudas(urg);
 if(nm||nd)h+=`<details class="card"><summary>Avisos: ${[nm?'falta personal en '+nm+(nm>1?' días':' día')+' de los próximos 14':'',nd?nd+(nd>1?' descansos pendientes':' descanso pendiente'):''].filter(Boolean).join(' · ')}</summary>${cardMin()}${cardDeudas(pend)}</details>`;
 h+=`<div class="card"><h3>Próximos 7 días</h3>${tira(prox,1)}</div>`;
 return h};
// Pantalla «mes»
V.mes=function(){const sl=slots(mes+'-01'),ds=dias(),rs=ds.map(calc),adm=!LECTOR,
  resW=(k,g)=>resCat(k,g,rs,ds,sl).map(([l,v],q)=>`<tr class="rc"><td class="n" style="background:#e8ece3;text-align:right;font-size:.8em;color:var(--mute)">${l}</td>${v.map((x,j)=>`<td class="${x===null?'D':''} ${ds[j]==HOY?'hoyc':''}" style="${x===null?'':'background:'+(q==2?(x<0?'#f6d3d0':'#cfe3f7'):'#e8ece3')+';font-size:.85em;'+(q==2?'font-weight:700;':'')+(q==2&&x<0?'color:#b3261e':'')}">${x===null?'':x}</td>`).join('')}</tr>`).join('');
 return `<div class="bar">${selMes()}<button onclick="excel()">Excel</button><button onclick="print()">Imprimir / PDF</button></div>
 <p class="ayuda">${adm?'Pulsa una casilla para cambiar ese día (y marcar los siguientes). Arrastra una ruta a lo largo de la fila para copiarla. ':''}Pulsa el número de un día para verlo completo.</p>
 <h2 class="no">${mesT(mes)}</h2>${tira(ds)}${leyenda()}<div class="wrap"><table><tr><th>Trabajador</th>${ds.map(f=>`<th class="${cerr(f)?'fiesta':''} ${f==HOY?'hoy':''}" onclick="dia='${f}';ir('dia')">${DN[D(f).getUTCDay()]}<br>${+f.slice(8)}</th>`).join('')}</tr>
 ${[2,1,0,3].map(k=>{const g=orden().filter(t=>t.cat==k);return g.length?`<tr><td class="gr" colspan="${ds.length+1}"><span>${CATP[k]}</span></td></tr>`+g.map(t=>`<tr><td class="n" title="Ver su calendario anual" onclick="verAnual('${t.id}')">${conMatH(t)}</td>${ds.map((f,i)=>{const c=celda(t,f,rs[i],sl);return `<td class="c ${c.cls} ${f==HOY?'hoyc':''}" title="${esc(TT[c.cls.trim()]||'')}"${adm?` data-r="${t.id}" data-f="${f}"${String(rs[i][t.id]||'').includes(':')?` data-s="${rs[i][t.id]}" data-w="${t.id}" draggable="true"`:''}`:''} onclick="editar('${t.id}','${f}')">${esc(c.txt)}</td>`}).join('')}</tr>`).join('')+resW(k,g):''}).join('')}
 <tr><td class="n">Puestos sin cubrir</td>${ds.map((f,i)=>`<td class="falta ${f==HOY?'hoyc':''}">${cerr(f)?'':faltan(rs[i],sl).length||''}</td>`).join('')}</tr><tr><td class="n">Rutas duplicadas</td>${ds.map((f,i)=>`<td class="falta ${f==HOY?'hoyc':''}">${cerr(f)?'':dupes(rs[i],sl).length||''}</td>`).join('')}</tr></table></div>${adm?`<div class="card zona"><h3>Cambios de golpe en ${mesT(mes)}</h3><p class="ayuda" style="margin-top:0">Afectan a todos los días que quedan del mes (los ya pasados no se tocan). Antes de hacerlo te pido confirmación.</p><button class="peligro" onclick="rellenarMes()">Rellenar mes</button> <button class="peligro" onclick="rellenarTitulares()">Rellenar mes solo titulares</button> <button class="peligro" onclick="vaciarMes()">Vaciar mes</button></div>`:''}`};
// Pantalla «dia»
V.dia=function(){const sl=slotsOrd(dia),r=calc(dia),adm=!LECTOR;
 return `<div class="bar"><button onclick="dia=add(dia,-1);draw()">‹ Anterior</button><input type="date" value="${dia}" onchange="dia=this.value||dia;draw()"><button onclick="dia=add(dia,1);draw()">Siguiente ›</button><button onclick="dia=HOY;draw()">Hoy</button>${adm?`<button onclick="faltaAlguien(dia)">Alguien no viene este día</button><button onclick="festivo()">${S.fest.includes(dia)?'Quitar festivo':'Marcar festivo'}</button>`:''}<button class="on" onclick="imprimirHoja()">Imprimir hoja del día</button></div>
 <p class="ayuda">${adm?'Elige quién cubre cada puesto. Si pones a alguien en una ruta que ya tiene otra persona, los dos se quedan en ella y se marca en rojo como RUTA DUPLICADA: decide tú quién la hace. Cada puesto lleva una etiqueta: «Ruta fija» (es su ruta), «Automático» (lo ha puesto la web con alguien que trabaja ese día) o «A mano» (lo has puesto tú). Si cambias a alguien automático, la web recoloca al anterior sola. Si un puesto queda sin cubrir, te propongo a quién poner. El amarillo indica que cubre un puesto de categoría superior.':'Quién cubre cada puesto este día.'}</p>
 <h2 class="no">${fl(dia)}</h2>`+
 (cerr(dia)?cardVol(dia):`<div class="wrap"><table>${sl.map(s=>{const ts=S.w.filter(t=>r[t.id]==s.id),t=ts[0];
 if(ts.length>1)return `<tr><td class="n">${esc(s.nom)}</td><td class="dup"><b>RUTA DUPLICADA</b>${ts.map(w=>`<div>${conMatH(w)}${sup(w,s)?' ▲':''} ${etq(dia,w,s.id)}${adm?` <button onclick="quitarDeRuta('${w.id}')">Quitar de aquí</button>`:''}</div>`).join('')}</td><td style="text-align:left">${celdaPlano(S.rutas.find(r=>r.id==s.id.split(':')[0]),s.id.endsWith(':0'))}</td></tr>`;
 return `<tr><td class="n">${esc(s.nom)}</td><td class="${t?(sup(t,s)?'sub':''):'falta'}">${adm?`<select onchange="asignar('${s.id}',this.value)">${opt('','Sin cubrir',t?.id)}${[2,1,0].map(k=>{const g=orden().filter(w=>w.cat==k);return g.length?`<optgroup label="${CATP[k]}">`+g.map(w=>{const v=r[w.id];return opt(w.id,conMat(w)+(AUS[v]?' ('+AUS[v]+')':''),t?.id)}).join('')+'</optgroup>':''}).join('')}</select>${t?etq(dia,t,s.id):sugerir(dia,s)}`:(t?conMatH(t):'Sin cubrir')+(t?etq(dia,t,s.id):'')}</td><td style="text-align:left">${celdaPlano(S.rutas.find(r=>r.id==s.id.split(':')[0]),s.id.endsWith(':0'))}</td></tr>`}).join('')}</table></div>`)};
// Pantalla «notas»
V.notas=function(){const l=lista();return '<h2>Sugerencias</h2><p class="ayuda">Lo que se quiera cambiar o mejorar de la web.</p><div class="bar"><button class="on" onclick="notas()">Escribir una sugerencia</button></div>'+(l.length?`<div class="wrap"><table>${l.map((x,i)=>`<tr><td>${x.f}</td><td style="text-align:left;white-space:pre-wrap;max-width:700px">${esc(x.t)}</td><td><button onclick="quitarNota(${i})">Hecha, borrar</button></td></tr>`).reverse().join('')}</table></div>`:'<p>Todavía no hay sugerencias.</p>')};
// Pantalla «copia»
V.copia=function(){return `<div class="card"><h3>Copia de seguridad</h3><p style="margin-top:0">Descarga una copia cada semana. «Recuperar» sustituye todos los datos.</p><button class="on" onclick="copia()">Descargar copia</button><p>Recuperar una copia: <input type="file" accept=".json" onchange="restaurar(this.files[0])"></p></div><div class="card zona"><h3>Zona peligrosa</h3><p class="ayuda" style="margin-top:0">Borra trabajadores, rutas, ausencias y todo el historial. No se puede deshacer.</p><button class="peligro" onclick="vaciar()">Borrar todo y empezar de cero</button></div>`};
function editar(w,f){const t=S.w.find(t=>t.id==w),sig=[];
 for(let x=add(f,1);x.slice(0,7)==f.slice(0,7);x=add(x,1))if(!cerr(x))sig.push(x);
 fq(`<h2>${esc(t.nom)}</h2><p style="margin:0 0 8px">${esc(fl(f))}</p><select id="sel">${opt('','Automático (lo decide la web)')}${opt('T','Trabaja (quitar el descanso de este día)')}${Object.entries(AUS).map(([k,l])=>opt(k,l)).join('')}${slots().map(s=>opt(s.id,s.nom)).join('')}</select>
 ${sig.length?`<h3>Poner también estos días</h3><p style="margin:0"><button onclick="document.querySelectorAll('#ed_d input').forEach(c=>c.checked=true)">Marcar todos</button></p><div id="ed_d" style="max-height:35vh;overflow:auto">${sig.map(x=>{const m=noPuede(x,w);return `<label style="font-weight:400;margin:6px 0"><input type="checkbox" value="${x}"> ${esc(fl(x))}${m?' <span class="mute">('+esc(m)+')</span>':''}</label>`}).join('')}</div>`:''}
 <p><button id="ok" class="on">Guardar</button> <button onclick="dlg.close()">Cancelar</button></p>`);
 ok.onclick=()=>{const v=sel.value,mas=[...document.querySelectorAll('#ed_d input:checked')].map(c=>c.value),ruta=v.includes(':');
  congelar();
  (ruta?[f]:[f,...mas]).forEach(d=>{cacheC={};const r=calc(d);
   if(ruta)S.w.forEach(o=>{if(o.id!=w&&r[o.id]==v)fijar(d,o.id,v)});
   fijar(d,w,v)});
  save();dlg.close();draw();if(ruta)copiarA(v,w,mas)};}
function sugerir(f,s,rep=''){if(LECTOR||cerr(f))return '';
 const r=calc(f),ord=(a,b)=>b.cat-a.cat||b.dias-a.dias,ok=act().filter(t=>s.id==LIST.id?t.cat==0:t.cat<=s.req),
  libres=ok.filter(t=>!r[t.id]).sort(ord),libran=ok.filter(t=>r[t.id]=='DC').sort(ord),
  b=(t,x)=>`<button onclick="asignarF('${f}','${s.id}','${t.id}');${rep}">${conMatH(t)}${sup(t,s)?' ▲':''}${x?' (libra)':''}</button>`,
  l=[...libres.map(t=>b(t,0)),...libran.map(t=>b(t,1))].slice(0,8);
 return `<div class="sug">${l.length?`<small>Puedes poner a:</small>${l.join('')}${libran.length?'<small>«libra» = ese día descansa. Si lo pones, pierde ese descanso.</small>':''}`:'<small>No queda nadie disponible para este puesto.</small>'}</div>`}
function festivo(){const i=S.fest.indexOf(dia);i<0?S.fest.push(dia):S.fest.splice(i,1);delete S.hist[dia];save();draw()}
function leyenda(){return '<div class="ley">'+Object.entries(AUS).map(([k,l])=>`<span class="${k}"><b>${k}</b>${l}</span>`).join('')+'<span class="sub"><b>▲</b>Cubre un puesto superior</span><span class="D"><b>Morado</b>Domingo o festivo</span><span class="dup"><b>Rojo</b>Ruta duplicada</span><span><b>·s</b>Soplado</span></div>'}
function imprimirHoja(){const f=dia,i=inf(f),r=i.r,impar=D(f).getUTCDay()%2;let h='';
 if(i.c)h='<p><b>Domingo o festivo: sin rutas de diario.</b></p><p><b>Voluntarios:</b> '+(volNombres(f)||'nadie')+'</p>';
 else{
  h='<table class="hj"><tr><th>Ruta</th><th>Puesto</th><th>Quién</th><th>Calles de hoy</th></tr>'+[...S.rutas].sort((a,b)=>cmpPos(posRuta(a.c),posRuta(b.c))).map(ru=>{
   const ps=i.sl.filter(s=>s.id.startsWith(ru.id+':')),cl=calles(ru),hc=impar?cl.i:cl.p,
    txt=[cl.d&&'<b>A diario:</b> '+esc(cl.d),hc&&'<b>'+(impar?'L-X-V':'M-J-S')+':</b> '+esc(hc)].filter(Boolean).join('<br>');
   return ps.map((s,n)=>{const ts=S.w.filter(w=>r[w.id]==s.id),t=ts[0];
    return '<tr>'+(n?'':`<td rowspan="${ps.length}"><b>${esc(ru.c)}</b><br><small>${esc(TIPO[ru.t][0])}</small></td>`)+`<td>${CAT[s.req]}${n?' (soplado)':''}</td><td>${ts.length>1?`<b class="falta">RUTA DUPLICADA: ${ts.map(w=>conMatH(w)).join(' + ')}</b>`:t?`<b>${conMatH(t)}</b>${sup(t,s)?' ▲':''}`:'<b class="falta">SIN CUBRIR</b>'}</td>`+(n?'':`<td rowspan="${ps.length}">${txt||'—'}</td>`)+'</tr>'}).join('')}).join('')+'</table>';
  const nov=act().filter(t=>AUS[r[t.id]]&&!['DC','DD','DF','DP'].includes(r[t.id])),lib=act().filter(t=>['DC','DD','DF','DP'].includes(r[t.id]));
  if(i.dup.length)h+=`<p><b class="falta">Rutas duplicadas (${i.dup.length}):</b> ${i.dup.map(d=>esc(d.s.nom)).join(', ')}</p>`;
  if(i.falt.length)h+=`<p><b>Puestos sin cubrir (${i.falt.length}):</b> ${i.falt.map(s=>esc(s.nom)).join(', ')}</p>`;
  const lis=S.w.filter(t=>r[t.id]==LIST.id);if(lis.length)h+=`<p><b>Listera:</b> ${lis.map(t=>conMatH(t)).join(', ')}</p>`;
  h+=`<p><b>No vienen:</b> ${nov.length?nov.map(t=>conMatH(t)+' ('+AUS[r[t.id]].toLowerCase()+')').join(', '):'nadie'}</p><p><b>Libran:</b> ${lib.length?lib.map(t=>conMatH(t)).join(', '):'nadie'}</p><p><small>▲ cubre un puesto de categoría superior</small></p>`}
 gid('hojadia').innerHTML=h;document.body.classList.add('hoja');
 const fin=()=>{document.body.classList.remove('hoja');gid('hojadia').innerHTML='';removeEventListener('afterprint',fin)};
 addEventListener('afterprint',fin);setTimeout(print,50)}
function cargarS12(){const f=faltanRutas();if(f.length&&confirm('Se añadirán: '+f.join(', ')+'. Cada una es un puesto más a cubrir cada día. ¿Continuar?'))cambio(()=>f.forEach(c=>S.rutas.push({id:uid(),c,t:c[1]=='P'?'bg':c[1]=='L'?'bp':'bm'})))}
function volAdd(f,w){if(!w)return;cambio(()=>{S.vol=S.vol||{};const l=S.vol[f]=S.vol[f]||[];if(!l.includes(w))l.push(w)})}
function volQuitar(f,w){cambio(()=>{const l=((S.vol&&S.vol[f])||[]).filter(x=>x!=w);if(l.length)S.vol[f]=l;else if(S.vol)delete S.vol[f]})}
function darDescanso(w,k,f){cambio(()=>{limpiar(f,f);S.aus.push({w,t:k,de:f,a:f})})}
function cardVol(f,hoy){const l=(S.vol&&S.vol[f])||[],fe=S.fest.includes(f),k=fe?'DF':'DD',adm=!LECTOR,nom=id=>{const t=S.w.find(t=>t.id==id);return t?conMatH(t):'(eliminado)'};
 let h=`<div class="card"><h3>${fe?'Festivo':'Domingo'}: trabajo voluntario</h3><p class="ayuda" style="margin:0 0 8px">No hay rutas de diario: las hacen desde otro centro. Quien trabaja se apunta aquí y se le debe un ${k} (${AUS[k].toLowerCase()}).</p>`;
 h+=l.length?l.map(id=>`<div class="row"><b>${nom(id)}</b>${adm&&!hoy?`<button onclick="volQuitar('${f}','${id}')">Quitar</button>`:''}</div>`).join(''):'<p class="mute" style="margin:0 0 8px">Nadie apuntado.</p>';
 if(adm)h+=hoy?`<p style="margin:10px 0 0"><button class="on" onclick="dia=HOY;ir('dia')">Apuntar voluntarios</button></p>`:`<p style="margin:10px 0 0"><select aria-label="Apuntar voluntario" onchange="volAdd('${f}',this.value)"><option value="">Apuntar a…</option>${[2,1,0,3].map(c=>{const g=orden().filter(w=>w.cat==c&&!l.includes(w.id));return g.length?`<optgroup label="${CATP[c]}">`+g.map(w=>opt(w.id,conMat(w),'')).join('')+'</optgroup>':''}).join('')}</select></p>`;
 return h+'</div>'}
function sugDescanso(d){const t=d.t,ocu=x=>S.aus.some(a=>a.w==t.id&&a.de<=x&&x<=a.a);let l=[],n=0;
 for(let f=HOY;f<=add(HOY,60)&&n<2;f=add(f,1))if(!cerr(f)&&libra(t,f)&&!ocu(f)){n++;l.push(add(f,1),add(f,-1))}
 const ok=x=>x>=HOY&&!cerr(x)&&!libra(t,x)&&!ocu(x)&&!esVol(t.id,x)&&(d.venc<HOY||x<=d.venc);
 l=[...new Set(l)].filter(ok).sort();
 return l.length?`<div class="sug"><small>Darlo junto a su descanso:</small>${l.map(x=>`<button onclick="darDescanso('${t.id}','${d.k}','${x}')">${DN[D(x).getUTCDay()]} ${fc(x)}</button>`).join('')}</div>`:'<div class="sug"><small>No hay un día cercano a su descanso dentro del plazo. Apúntalo a mano en Ausencias.</small></div>'}
function cardDeudas(flt){const l=deudas().filter(flt||(()=>true));if(!l.length)return '';
 return `<div class="card"><h3>Descansos que se deben (DD / DF)</h3>${l.map(d=>{const q=Math.round((D(d.venc)-D(HOY))/864e5),tarde=q<0;
  return `<div class="row" style="flex-wrap:wrap"><span><b>${esc(d.t.nom)}</b>: ${d.n} ${d.k}</span><span class="pill ${q<=5?'dup':'sub'}">${tarde?'Plazo pasado hace '+(-q)+' días':q==0?'Vence hoy':'Vence en '+q+' días'} (${fc(d.venc)})</span>${LECTOR?'':'<div style="flex-basis:100%">'+sugDescanso(d)+'</div>'}</div>`}).join('')}<p class="ayuda" style="margin:8px 0 0">Plazo: 3 semanas desde el primer domingo o festivo trabajado sin compensar.</p></div>`}
// Festivos editables
V.fest=()=>{const l=[...S.fest].sort();
 return `<h2>Festivos</h2><p class="ayuda">Días sin servicio de diario. Al añadir o quitar uno se recalculan los descansos de esa semana. Los días ya pasados no cambian.</p><div class="bar"><input type="date" id="nf" aria-label="Fecha del festivo"><button class="on" onclick="festAdd(nf.value)">Añadir festivo</button></div>`+(l.length?`<div class="wrap libre"><table>${l.map(f=>`<tr><td style="text-align:left">${esc(fl(f))}</td><td>${f<HOY?'<span class="mute">Pasado</span>':''}</td><td><button onclick="festQuitar('${f}')">Quitar</button></td></tr>`).join('')}</table></div>`:'<div class="card">No hay festivos.</div>')};
function festAdd(f){if(!f)return alert('Elige una fecha.');if(S.fest.includes(f))return alert('Ese día ya es festivo.');cambio(()=>{S.fest.push(f);if(f>=HOY)delete S.hist[f]})}
function festQuitar(f){if(!confirm('¿Quitar el festivo del '+fc(f)+'?'))return;cambio(()=>{S.fest=S.fest.filter(x=>x!=f);if(f>=HOY)delete S.hist[f]})}
// Vista semanal
V.sem=()=>{const ds=[0,1,2,3,4,5,6].map(i=>add(sm,i)),sl=slotsOrd(ds.find(esVer)||ds[0]),rs=ds.map(calc);
 return `<div class="bar"><button onclick="sm=add(sm,-7);draw()">‹ Semana anterior</button><button onclick="sm=lunesDe(HOY);draw()">Esta semana</button><button onclick="sm=add(sm,7);draw()">Semana siguiente ›</button><button onclick="print()">Imprimir / PDF</button></div>
 <h2 class="no">Semana del ${fc(ds[0])} al ${fc(ds[6])}</h2><p class="ayuda">Quién hace cada ruta cada día.${LECTOR?'':' Arrastra un nombre hacia otro día de la misma ruta para copiarlo (rellena también los días de en medio), o pulsa una casilla para elegir los días.'} Pulsa el número de un día para verlo completo.</p>
 <div class="wrap libre"><table><tr><th>Ruta</th>${ds.map(f=>`<th class="${cerr(f)?'fiesta':''} ${f==HOY?'hoy':''}" onclick="dia='${f}';ir('dia')">${DN[D(f).getUTCDay()]}<br>${+f.slice(8)}</th>`).join('')}</tr>
 ${sl.map(s=>`<tr><td class="n">${esc(s.nom)}</td>${ds.map((f,i)=>{if(cerr(f))return '<td class="FE"></td>';if(!slots(f).some(q=>q.id==s.id))return '<td class="z">—</td>';const ts=S.w.filter(t=>rs[i][t.id]==s.id);return `<td class="${ts.length>1?'dup':ts.length?'':'falta'}" style="font-size:.85em${LECTOR?'':';cursor:pointer'}"${LECTOR?'':` data-s="${s.id}" data-f="${f}" data-w="${ts.length==1?ts[0].id:''}" draggable="${ts.length==1}" onclick="repetir('${s.id}','${f}')"`}>${ts.length?ts.map(t=>conMatH(t)).join(' + '):'—'}</td>`}).join('')}</tr>`).join('')}
 <tr class="tot"><td class="n">No vienen o libran</td>${ds.map((f,i)=>cerr(f)?`<td class="FE" style="font-size:.8em;text-align:left">${volNombres(f)?'Voluntarios:<br>'+volNombres(f):''}</td>`:`<td style="font-size:.8em;text-align:left">${act().filter(t=>AUS[rs[i][t.id]]).map(t=>conMatH(t)+' ('+rs[i][t.id]+')').join('<br>')||'—'}</td>`).join('')}</tr></table></div>`};
// Repetir un operario en varios días (vista Semana)
const diaC=f=>DN[D(f).getUTCDay()]+' '+(+f.slice(8));
function noPuede(f,w){const v=calc(f)[w];return AUS[v]?AUS[v].toLowerCase():''}
function copiarA(s,w,fechas){if(LECTOR||!w||!fechas.length)return;
 const t=S.w.find(t=>t.id==w),sl=slots(),no=[],av=[];let n=0;congelar();
 fechas.forEach(f=>{if(cerr(f))return;cacheC={};
  const m=noPuede(f,w);if(m){no.push(diaC(f)+': '+m);return}
  const antes=calc(f)[w];if(antes==s&&S.man[f]&&S.man[f][w]==s)return;
  ponerEn(f,s,w);n++;
  if(antes&&antes!=s&&antes.includes(':'))av.push(diaC(f)+': estaba en '+(sl.find(q=>q.id==antes)?.code||'otra ruta')+' y lo he cambiado');
  const otros=S.w.filter(o=>o.id!=w&&calc(f)[o.id]==s);
  if(otros.length)av.push(diaC(f)+': RUTA DUPLICADA con '+otros.map(o=>o.nom).join(' y '))});
 if(n)save();draw();
 if(no.length||av.length)alert(conMat(t)+(no.length?'\n\nNo lo he puesto estos días:\n'+no.join('\n'):'')+(av.length?'\n\nRevisa:\n'+av.join('\n'):''))}
function repetir(s,f){if(LECTOR||cerr(f))return;const r=calc(f),q=slots().find(q=>q.id==s),w=S.w.find(t=>r[t.id]==s)?.id||'';
 const sig=[];for(let x=add(f,1),i=0;sig.length<6&&i<20;x=add(x,1),i++)if(!cerr(x))sig.push(x);
 fq(`<h2>${esc(q.nom)}</h2><p style="margin:0">${esc(fl(f))}</p>
 <label>Operario<select id="rp_w" class="campo" onchange="repDias()"><option value="">Elige operario…</option>${[2,1,0,3].map(k=>{const g=orden().filter(t=>t.cat==k);return g.length?`<optgroup label="${CATP[k]}">`+g.map(t=>opt(t.id,conMat(t),w)).join('')+'</optgroup>':''}).join('')}</select></label>
 <h3>Poner también estos días</h3><div id="rp_d" data-f="${f}" data-dias="${sig.join(',')}"></div>
 <p><button onclick="document.querySelectorAll('#rp_d input:not(:disabled)').forEach(c=>c.checked=true)">Marcar todos</button></p>
 <p><button class="on" onclick="guardarRep('${s}','${f}')">Guardar</button> <button onclick="dlg.close()">Cancelar</button></p>`);repDias()}
function repDias(){const c=gid('rp_d'),w=gid('rp_w').value;
 c.innerHTML=c.dataset.dias.split(',').map(f=>{const m=w?noPuede(f,w):'';return `<label style="font-weight:400;margin:6px 0"><input type="checkbox" value="${f}" ${m?'disabled':''}> ${esc(fl(f))}${m?' <span class="falta">('+esc(m)+')</span>':''}</label>`}).join('')}
function guardarRep(s,f){const w=gid('rp_w').value;if(!w)return alert('Elige el operario.');
 const l=[f,...[...document.querySelectorAll('#rp_d input:checked')].map(c=>c.value)];dlg.close();copiarA(s,w,l)}
let arr=null;
const celdaS=e=>e.target.closest&&e.target.closest('td[data-f]');
// Semana: se copia dentro de la misma ruta. Mes: dentro de la fila del mismo trabajador.
const destino=c=>c&&(arr.r?c.dataset.r==arr.r:!c.dataset.r&&c.dataset.s==arr.s);
main.addEventListener('dragstart',e=>{const c=celdaS(e);if(!c||!c.dataset.w)return;arr={...c.dataset};e.dataTransfer.setData('text/plain',c.textContent);e.dataTransfer.effectAllowed='copy'});
main.addEventListener('dragover',e=>{const c=celdaS(e);if(arr&&destino(c)&&c.dataset.f!=arr.f){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
main.addEventListener('drop',e=>{const c=celdaS(e);if(!arr||!destino(c))return;e.preventDefault();
 const a=arr,h=c.dataset.f,l=[];arr=null;
 if(h>a.f)for(let f=add(a.f,1);f<=h;f=add(f,1))l.push(f);else for(let f=h;f<a.f;f=add(f,1))l.push(f);
 copiarA(a.s,a.w,l)});
main.addEventListener('dragend',()=>arr=null);
function cardMin(){const l=diasMin();return l.length?`<div class="card dupc"><h3>Falta personal en los próximos 14 días</h3>${l.map(([f,m])=>`<div class="row"><span><b>${esc(fc(f))}</b>: no hay suficientes ${m}</span>${LECTOR?'':`<button onclick="dia='${f}';ir('dia')">Ver</button>`}</div>`).join('')}<p class="ayuda" style="margin:8px 0 0">Se cuenta a quien no está de descanso, vacaciones o ausente frente a los puestos de las rutas.</p></div>`:''}
