const XC={DC:'92d050',V:'00b0f0',E:'f3dcb4',A:'f3dcb4',F:'efb9b4',FSJ:'e8857c',P:'dadde8',PFV:'c9c9c9',DF:'b2dfdb',DD:'cfe3f7',DP:'ffb366',D:'ecd4f4',FE:'ecd4f4',VOL:'ffe08a',sub:'F2C301',dup:'f6d3d0'};
const xf=h=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+h}}),xl={style:'thin',color:{argb:'FF9AA093'}},xbord={top:xl,left:xl,bottom:xl,right:xl};
function xs(c,o={}){if(o.bg)c.fill=xf(o.bg);c.border=xbord;c.font={name:'Calibri',size:o.size||10,bold:!!o.bold,color:{argb:'FF'+(o.color||'111111')}};c.alignment={horizontal:o.al||'center',vertical:'middle',wrapText:!!o.wrap,shrinkToFit:!!o.shrink}}
function xdescarga(wb,nombre){return wb.xlsx.writeBuffer().then(buf=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}).catch(()=>alert('No se ha podido crear el Excel.'))}
const XPAG={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.3,right:.3,top:.4,bottom:.4,header:.2,footer:.2}};
function resCat(k,g,rs,ds,sl){if(k==3)return [];const ns=sl.filter(q=>q.req==k).length,au=j=>g.filter(t=>AUS[rs[j][t.id]]).length,li=j=>g.filter(t=>rs[j][t.id]==LIST.id).length;
 return [['Ausencias',ds.map((f,j)=>cerr(f)?null:au(j))],['Disponible / jornada',ds.map((f,j)=>cerr(f)?null:g.length-au(j)-li(j))],['Sobrante o falta para '+ns+' servicios',ds.map((f,j)=>cerr(f)?null:g.length-au(j)-li(j)-ns)]]}
function excel(){if(!window.ExcelJS)return alert('Para descargar el Excel hace falta conexión a internet. Recarga la página.');
 let ult='SECTOR 12-A';try{ult=localStorage.getItem('tituloExcel')||ult}catch(e){}
 const tit=prompt('Título de la hoja (por ejemplo: SECTOR 12-A):',ult);if(tit===null)return;
 try{localStorage.setItem('tituloExcel',tit)}catch(e){}
 const sl=slots(mes+'-01'),ds=dias(),rs=ds.map(calc),n=ds.length,last=3+n,wb=new ExcelJS.Workbook(),
  ws=wb.addWorksheet(mes,{views:[{state:'frozen',xSplit:3,ySplit:3}],pageSetup:XPAG});
 ws.getColumn(1).width=4.5;ws.getColumn(2).width=9;ws.getColumn(3).width=28;for(let c=4;c<=last;c++)ws.getColumn(c).width=9.5;
 // Fila 1: título, mes y año
 const nm=D(mes+'-01').toLocaleDateString('es-ES',{month:'long',timeZone:'UTC'}).toUpperCase();
 for(let c=1;c<=last;c++)xs(ws.getCell(1,c),{bg:'a6a6a6',bold:1,size:14});
 ws.mergeCells(1,1,1,3);ws.mergeCells(1,4,1,last-3);ws.mergeCells(1,last-2,1,last);
 ws.getCell(1,1).value=tit.toUpperCase();ws.getCell(1,1).alignment={horizontal:'left',vertical:'middle',indent:1};
 ws.getCell(1,4).value=nm;ws.getCell(1,last-2).value=+mes.slice(0,4);ws.getCell(1,last-2).alignment={horizontal:'right',vertical:'middle',indent:1};
 ws.getRow(1).height=26;
 // Filas 2 y 3: letra y número del día
 for(let c=1;c<=3;c++){xs(ws.getCell(2,c),{bg:'e8ece3'});xs(ws.getCell(3,c),{bg:'e8ece3',bold:1})}
 ws.getCell(3,1).value='Nº';ws.getCell(3,2).value='Matrícula';ws.getCell(3,3).value='Operarios';ws.getCell(3,3).alignment={horizontal:'left',vertical:'middle',indent:1};
 ds.forEach((f,j)=>{const bg=cerr(f)?'ecd4f4':'e8ece3',co=cerr(f)?'b3001b':'111111',a=ws.getCell(2,4+j),b=ws.getCell(3,4+j);
  a.value=DN[D(f).getUTCDay()];b.value=+f.slice(8);xs(a,{bg,color:co,bold:1});xs(b,{bg,color:co,bold:1})});
 // Trabajadores por categoría
 let r=4;
 [2,1,0,3].forEach(k=>{const g=orden().filter(t=>t.cat==k);if(!g.length)return;
  for(let c=1;c<=last;c++)xs(ws.getCell(r,c),{bg:'1b1b1b',color:'ffffff',bold:1});
  ws.mergeCells(r,1,r,last);const b=ws.getCell(r,1);b.value=CATP[k].toUpperCase();b.alignment={horizontal:'left',vertical:'middle',indent:1};r++;
  g.forEach((t,i)=>{
   xs(ws.getCell(r,1),{});ws.getCell(r,1).value=i+1;
   xs(ws.getCell(r,2),{});ws.getCell(r,2).value=t.mat||'';
   xs(ws.getCell(r,3),{al:'left',bold:1});ws.getCell(r,3).value=t.nom;ws.getCell(r,3).alignment={horizontal:'left',vertical:'middle',indent:1};
   ds.forEach((f,j)=>{const c=celda(t,f,rs[j],sl),cl=c.cls.trim(),x=ws.getCell(r,4+j);
    x.value=c.txt;xs(x,{bg:XC[cl],bold:1,size:9,shrink:1,color:cl=='dup'?'b3001b':'111111'})});
   r++});
  // Resumen de la categoría: ausencias, disponibles y sobrante o falta
  resCat(k,g,rs,ds,sl).forEach(([lb,vals],q)=>{for(let c=1;c<=last;c++)xs(ws.getCell(r,c),{bg:'e8ece3'});
   ws.mergeCells(r,1,r,3);const L=ws.getCell(r,1);L.value=lb;L.alignment={horizontal:'right',vertical:'middle',indent:1};L.font={name:'Calibri',size:9,bold:true,color:{argb:'FF5B6258'}};
   ds.forEach((f,j)=>{const x=ws.getCell(r,4+j),v=vals[j];if(v===null){xs(x,{bg:XC.D});return}
    x.value=v;xs(x,{bg:q==2?(v<0?XC.dup:'cfe3f7'):'e8ece3',bold:q==2,size:9,color:q==2&&v<0?'b3261e':'111111'})});r++})});
 // Leyenda
 r++;ws.getCell(r,1).value='LEYENDA';ws.getCell(r,1).font={name:'Calibri',size:10,bold:true};r++;
 const ley=[...Object.entries(AUS).map(([k,l])=>[k,l,XC[k]]),['T','Trabaja domingo o festivo (voluntario)',XC.VOL],['▲','Cubre un puesto de categoría superior',XC.sub],['','Domingo o festivo',XC.D],['','Ruta duplicada: hay otra persona en la misma ruta',XC.dup],['·s','Soplado (segundo puesto de la ruta)',null]];
 ley.forEach(([k,l,bg])=>{const a=ws.getCell(r,2);a.value=k;xs(a,{bg,bold:1});ws.mergeCells(r,3,r,9);const d=ws.getCell(r,3);d.value=l;d.alignment={horizontal:'left',vertical:'middle',indent:1};d.font={name:'Calibri',size:10};r++});
 ws.pageSetup.printTitlesRow='1:3';
 return xdescarga(wb,`planilla-${mes}.xlsx`)}
function xtabla(wb,nombre,titulo,cab,filas,ancho,colorFn){
 const nc=cab.length,ws=wb.addWorksheet(nombre,{views:[{state:'frozen',xSplit:1,ySplit:2}],pageSetup:XPAG});
 ws.getColumn(1).width=ancho;for(let c=2;c<=nc;c++)ws.getColumn(c).width=15;
 for(let c=1;c<=nc;c++)xs(ws.getCell(1,c),{bg:'a6a6a6',bold:1,size:14});
 ws.mergeCells(1,1,1,nc);ws.getCell(1,1).value=titulo;ws.getCell(1,1).alignment={horizontal:'left',vertical:'middle',indent:1};ws.getRow(1).height=26;
 cab.forEach((h,i)=>{const c=ws.getCell(2,i+1);c.value=h;xs(c,{bg:'e8ece3',bold:1,wrap:1})});ws.getRow(2).height=34;
 let r=3;
 filas.forEach(f=>{
  if(f.b){for(let c=1;c<=nc;c++)xs(ws.getCell(r,c),{bg:'1b1b1b',color:'ffffff',bold:1});ws.mergeCells(r,1,r,nc);const c=ws.getCell(r,1);c.value=f.b;c.alignment={horizontal:'left',vertical:'middle',indent:1}}
  else f.v.forEach((v,i)=>{const c=ws.getCell(r,i+1);c.value=v;xs(c,{bg:f.tot?'e8ece3':(i&&typeof v=='number'&&v>0?colorFn(i,v):null)||undefined,bold:!!f.tot||i==0,al:i?'center':'left'});
   if(i==0)c.alignment={horizontal:'left',vertical:'middle',indent:1};if(typeof v=='number')c.numFmt='0;-0;"·"'});
  r++});
 ws.pageSetup.printTitlesRow='1:2';return ws}
function excelRes(){if(!window.ExcelJS)return alert('Hace falta internet');
 const R=resumen(),wb=new ExcelJS.Workbook(),per=anual?R.y:mesT(mes),CK={DC:'DC',V:'V',E:'E',A:'A',F:'F',FSJ:'FSJ',P:'P',PFV:'PFV',DF:'DF',DD:'DD',DP:'DP',vol:'VOL',sup:'sub'},
  filas=[];
 R.grupos.forEach(g=>{filas.push({b:g.nom.toUpperCase()});g.ws.forEach(t=>filas.push({v:[conMat(t),...R.keys.map(q=>R.c[t.id][q])]}))});
 filas.push({tot:1,v:['TOTAL',...R.keys.map(q=>R.tot[q])]});
 xtabla(wb,'Resumen','RESUMEN '+per,['Trabajador',...R.keys.map(q=>RCAB[q][0])],filas,30,(i,v)=>XC[CK[R.keys[i-1]]]);
 if(anual){const yn=+R.y,SA=saldoAnio(orden(),yn),f2=[];
  [2,1,0,3].forEach(g=>{const l=SA.filter(o=>o.t.cat==g);if(!l.length)return;f2.push({b:CATP[g].toUpperCase()});
   l.forEach(o=>{const x=saldoDD(o.t,yn);f2.push({v:[conMat(o.t),o.u.DC,o.tot?o.tot.DC:'',o.u.V,o.tot?o.tot.V:'',o.u.PFV,o.tot?o.tot.PFV:'',x.DD.wy,x.DD.gy,x.DD.p,x.DF.wy,x.DF.gy,x.DF.p]})})});
  xtabla(wb,'Saldo','SALDO DEL AÑO '+R.y,['Trabajador','Descansos usados','Descansos total','Vacaciones usadas','Vacaciones total','Permisos frac. usados','Permisos frac. total','DD trabajados','DD dados','DD pendientes','DF trabajados','DF dados','DF pendientes'],f2,30,()=>null)}
 return xdescarga(wb,`resumen-${anual?R.y:mes}.xlsx`)}
