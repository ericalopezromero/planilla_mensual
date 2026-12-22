const ADMIN='ericauib@gmail.com',LECTOR_MAIL='ericauib+lector@gmail.com',NOMBRE='Carlos';
function ejemplo(){
 const rutas=[['bg','BP1'],['bp','BL1'],['bp','BL2'],['pa','SVP1'],['bm','R1'],['bm','R2'],['ep','EP'],['ct','TR']].map(([t,c],i)=>({id:'r'+i,t,c}));
 const cats=[2,2,1,1,1,1,1,1,1,0,0,0,0,0,0,0];
 return {start:HOY,rutas,w:cats.map((c,i)=>({id:'w'+i,nom:`${CAT[c]} ${i+1}`,cat:c,dias:9000-i,tipo:i%3?'sem':'alt',fase:i%6,fija:''})),aus:[],man:{},hist:{},fest:[]};
}
const SB_URL='https://uscmzvoalnnsqhudupuq.supabase.co',SB_KEY='sb_publishable_s-oAz0pWz9qSdkyyCN9jTw_RRnSqKTp';
const estado=(t,k)=>{const e=document.getElementById('est');if(e){e.textContent=t;e.className='est '+(k||'')}};
let pend=0;
addEventListener('beforeunload',e=>{if(pend){e.preventDefault();e.returnValue=''}});
const local=()=>{try{return JSON.parse(localStorage.getItem('cuadrante2'))}catch(e){}};
async function entrar(){const r=await fetch(SB_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(cred)});if(!r.ok)throw 'Login '+r.status+': '+await r.text();token=(await r.json()).access_token}
async function api(q,o={}){const go=()=>fetch(SB_URL+'/rest/v1/datos?'+q,{...o,headers:{apikey:SB_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation'}});
 let r=await go();if(r.status==401){await entrar();r=await go()}if(!r.ok)throw 'Tabla datos '+r.status+': '+await r.text();return r.json()}
async function cargar(){const [f]=await api('id=eq.1');if(!f)throw 'La tabla datos no tiene la fila con id=1';ver=f.v;S=f.contenido||ejemplo();cacheC={};ultimo=JSON.stringify(S)}
function save(sinPila){cacheC={};if(LECTOR)return;try{if(!sinPila&&ultimo)registra();const ahora=JSON.stringify(S);if(!sinPila&&ultimo&&ahora!==ultimo){pila.push(ultimo);rpila=[];if(pila.length>20)pila.shift()}ultimo=ahora}catch(e){}if(!SB_URL){try{localStorage.setItem('cuadrante2',JSON.stringify(S))}catch(e){alert('No se ha podido guardar')}return}
 const body=JSON.stringify({contenido:S});
 pend++;estado('Guardando…','w');
 cola=cola.then(async()=>{
  for(;;){
   let x;
   try{x=await api('id=eq.1&v=eq.'+ver,{method:'PATCH',body:JSON.stringify({...JSON.parse(body),v:ver+1})})}
   catch(e){
    if(typeof e=='string'&&!/ 5\d\d: /.test(e)){alert('No se ha podido guardar este cambio. Recarga la página y, si sigue igual, avisa a quien se encarga de la web.');return 'err'}
    estado('Sin conexión, reintentando…','mal');await new Promise(r=>setTimeout(r,5000));continue}
   if(x.length){ver++;return 'ok'}
   try{await cargar();pila=[];rpila=[];ultimo=JSON.stringify(S);draw()}catch(e){}
   alert('Alguien (u otro ordenador) ha cambiado datos mientras tú trabajabas. Ya se ha cargado lo último. Vuelve a hacer tu cambio.');return 'conf'}
 }).then(r=>{pend--;if(pend)return;if(r=='ok')estado('Guardado ✓','ok');else if(r=='conf')estado('Datos actualizados','w');else estado('⚠ No guardado','mal')})}
function cambio(fn){congelar();fn();save();draw()}
// Crea las rutas de baldeadora una sola vez (después se pueden editar o quitar en Rutas)
function baldeadoras(){if(LECTOR||S.baldAuto)return;S.baldAuto=1;
 ['BALD-12A','BALD-12B'].forEach(c=>{if(!S.rutas.some(r=>r.c.toUpperCase()==c))S.rutas.push({id:'bald'+c.slice(-3),c,t:'ba'})});save()}
// Igual para las rutas de polivalente
function polivalentes(){if(LECTOR||S.poliAuto)return;S.poliAuto=1;
 ['POLI-12A','POLI-12B'].forEach(c=>{if(!S.rutas.some(r=>r.c.toUpperCase()==c))S.rutas.push({id:'poli'+c.slice(-3),c,t:'po'})});save()}
// Rutas que solo se hacen en verano
function veraniegas(){if(LECTOR||S.verAuto)return;S.verAuto=1;
 [4,6,7].forEach(n=>{const c=`BP${n}-12B`,r=S.rutas.find(r=>clave(r.c)=='12BBP'+n);if(r)r.ver=1;else S.rutas.push({id:'ver'+n,c,t:'bg',ver:1})});save()}
// BP5-12B: todo el año, con un plano distinto según el día
function rutaBP5(){if(LECTOR||S.bp5Auto)return;S.bp5Auto=1;
 if(!S.rutas.some(r=>clave(r.c)=='12BBP5'))S.rutas.push({id:'bp5b',c:'BP5-12B',t:'bg'});save()}
// Listera: ya no es una categoría. Sandra es la titular y Cristina la suplente (se marca una sola vez).
function listera(){let c=0;S.w.forEach(t=>{if(t.cat==3){t.cat=0;c=1}});
 const una=(flag,a,b,fn)=>{if(S[flag])return;const q=S.w.filter(t=>sinAc(t.nom).includes(a)&&sinAc(t.nom).includes(b));if(q.length==1){fn(q[0]);S[flag]=1;c=1}};
 una('listTit','sandra','nieto',t=>t.fija=LIST.id);
 una('listMat','sandra','nieto',t=>{if(!t.mat)t.mat='205062'});
 una('listSup','cristina','martinez',t=>t.supl=true);
 if(c)save(true)}
function festivos(){if(LECTOR)return;S.fest=S.fest||[];S.festAuto=S.festAuto||[];FEST.forEach(f=>{if(f>=HOY&&!S.festAuto.includes(f)){S.festAuto.push(f);if(!S.fest.includes(f))S.fest.push(f)}})}
function deshacer(){if(LECTOR||!pila.length)return;const a=JSON.stringify(S);try{S=JSON.parse(pila.pop())}catch(e){return}rpila.push(a);save(true);draw()}
function rehacer(){if(LECTOR||!rpila.length)return;const a=JSON.stringify(S);try{S=JSON.parse(rpila.pop())}catch(e){return}pila.push(a);save(true);draw()}
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||LECTOR||document.body.classList.contains('login'))return;const k=e.key.toLowerCase();if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||'')||document.querySelector('dialog[open],#vp'))return;if(k=='z'&&!e.shiftKey){e.preventDefault();deshacer()}else if(k=='y'||(k=='z'&&e.shiftKey)){e.preventDefault();rehacer()}});
function copia(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`copia-planilla-${HOY}.json`;a.click()}
async function restaurar(f){if(!f)return;try{const x=JSON.parse(await f.text());if(!x.w||!x.rutas)throw 0;if(!confirm('Se sustituirán TODOS los datos actuales por los de esta copia. ¿Continuar?'))return;S=x;listera();festivos();save();draw();alert('Copia recuperada')}catch(e){alert('Ese archivo no es una copia de la planilla')}}
function vaciar(){fq(`<h2>Borrar todo</h2><p>Se borrarán trabajadores, rutas, ausencias y todo el historial. <b>No se puede deshacer.</b></p><p>Para confirmar, escribe <b>BORRAR</b>:</p><p><input id="bw" autocomplete="off" aria-label="Escribe BORRAR"></p><p><button id="bok" class="peligro" disabled>Borrar todo</button> <button onclick="dlg.close()">Cancelar</button></p>`);
 bw.oninput=()=>{bok.disabled=bw.value.trim().toUpperCase()!='BORRAR'};
 bok.onclick=()=>{S={start:HOY,rutas:[],w:[],aus:[],man:{},hist:{},fest:[]};save();dlg.close();draw()}}
function registra(){try{const m=cambios(JSON.parse(ultimo),S);if(m.length){const t=new Date().toISOString();S.log=((S.log||[]).concat(m.map(x=>({t,m:x})))).slice(-300)}}catch(e){}}
function cambios(a,b){const o=[],nw=id=>(b.w.find(t=>t.id==id)||a.w.find(t=>t.id==id)||{}).nom||'?',rg=x=>x.a>x.de?fc(x.de)+' al '+fc(x.a):fc(x.de),
 dif=(A,B,key,txt,ad,dl)=>{const sa=new Set(A.map(key)),sb=new Set(B.map(key));B.forEach(x=>{if(!sa.has(key(x)))o.push(ad+txt(x))});A.forEach(x=>{if(!sb.has(key(x)))o.push(dl+txt(x))})},
 fv=q=>Object.entries(q.vol||{}).flatMap(([f,l])=>l.map(w=>({f,w})));
 dif(a.aus,b.aus,x=>[x.w,x.t,x.de,x.a].join('|'),x=>nw(x.w)+', '+(AUS[x.t]||x.t)+', '+rg(x),'Ausencia añadida: ','Ausencia quitada: ');
 dif(a.rutas,b.rutas,x=>x.id,x=>x.c,'Ruta añadida: ','Ruta quitada: ');
 dif(a.fest,b.fest,x=>x,x=>fc(x),'Festivo añadido: ','Festivo quitado: ');
 dif(fv(a),fv(b),x=>x.f+x.w,x=>nw(x.w)+', '+fc(x.f),'Voluntario apuntado: ','Voluntario quitado: ');
 dif(a.w,b.w,x=>x.id,x=>x.nom,'Trabajador añadido: ','Trabajador quitado: ');
 b.w.forEach(t=>{const p=a.w.find(x=>x.id==t.id);if(p)[['nom','nombre'],['cat','categoría'],['activo','en plantilla'],['tipo','tipo de descanso'],['fase','día que libra'],['fija','ruta fija'],['mat','matrícula'],['supl','suplente de listera']].forEach(([k,l])=>{if(String(p[k])!=String(t[k]))o.push(t.nom+': cambia '+l)})});
 const dm=[...new Set([...Object.keys(a.man||{}),...Object.keys(b.man||{})])].filter(f=>JSON.stringify((a.man||{})[f]||{})!=JSON.stringify((b.man||{})[f]||{})).sort();
 if(dm.length)o.push('Cambios a mano en rutas o descansos: '+dm.slice(0,4).map(fc).join(', ')+(dm.length>4?' y '+(dm.length-4)+' días más':''));
 if((a.repAuto!==false)!=(b.repAuto!==false))o.push('Reparto '+(b.repAuto!==false?'automático':'manual'));
 return o.length>15?['Cambios múltiples ('+o.length+')']:o}
const lista=()=>Array.isArray(S.notas)?S.notas:S.notas?[{f:'',t:S.notas}]:[];
function notas(){if(!S)return alert('Primero entra con tu contraseña');tn.value='';dn.showModal()}
function guardarNotas(){const t=tn.value.trim();if(t){S.notas=[...lista(),{f:new Date().toLocaleDateString('es-ES'),t}];save()}dn.close();draw()}
function quitarNota(i){if(confirm('¿Borrar esta sugerencia?')){const l=lista();l.splice(i,1);S.notas=l;save();draw()}}
