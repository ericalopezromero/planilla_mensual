function modoLector(){
 window.editar=()=>{};
 ['asignar','asignarF','ed','borrar','editarRuta','guardarRuta','quitarRuta','cargarS12','quitarAus','editarAus','guardarAus','abrirLote','guardarLote','cargarVac27','abrirFijas','aplicarFijas','festivo','restaurar','vaciar','guardarNotas','quitarNota','cambio','copia','rellenarMes','rellenarTitulares','vaciarMes','faltaAlguien','finAus','deshacer','rehacer','quitarDeRuta','toggleAuto','volAdd','volQuitar','darDescanso','festAdd','festQuitar'].forEach(n=>window[n]=()=>{alert('Solo lectura: no puedes hacer cambios.');draw()});
 document.body.classList.add('lector')}
function entrarOk(){hdl.innerHTML=LOGO+'<span class="sep"></span><div><b>Planilla mensual</b></div>';document.querySelector('link[rel=icon]').href=ICONO;document.body.classList.remove('login');vista='hoy';draw()}
function inicio(){
 
 try{fs=+localStorage.getItem('fs')||18}catch(e){}document.documentElement.style.setProperty('--fs',fs+'px');
 if(!SB_URL){S=local()||ejemplo();festivos();congelar();baldeadoras();polivalentes();veraniegas();rutaBP5();listera();return entrarOk()}
 pw.onkeydown=e=>{if(e.key=='Enter')go.click()};pw.focus();
 go.onclick=async()=>{const p=pw.value;if(!p){err.textContent='Escribe la contraseña';return}
  err.textContent='';go.disabled=true;go.textContent='Entrando…';
  try{
   for(const [mail,lec] of [[ADMIN,false],[LECTOR_MAIL,true]]){
    cred={email:mail,password:p};
    try{await entrar()}catch(e){continue}
    LECTOR=lec;
    try{await cargar();if(LECTOR)modoLector();festivos();congelar();baldeadoras();polivalentes();veraniegas();rutaBP5();listera();entrarOk()}
    catch(e){err.textContent='Has entrado, pero no se pueden leer los datos. '+(typeof e=='string'?e:'')}
    return}
   err.textContent='Contraseña incorrecta (o no hay conexión).'
  }finally{go.disabled=false;go.textContent='Entrar'}}}
inicio();
let pendDraw=false;
function cambioDeDia(){const nuevo=hoyReal();
 if(nuevo!==HOY){const v=HOY;HOY=nuevo;
  if(dia===v)dia=nuevo;
  if(mes===v.slice(0,7))mes=nuevo.slice(0,7);
  if(ay===+add(v,60).slice(0,4))ay=+add(nuevo,60).slice(0,4);
  if(S){try{congelar()}catch(e){}}
  pendDraw=true}
 if(pendDraw&&S&&!document.body.classList.contains('login')&&!document.querySelector('dialog[open],#vp')){pendDraw=false;draw()}}
setInterval(cambioDeDia,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cambioDeDia()});
addEventListener('focus',cambioDeDia);
