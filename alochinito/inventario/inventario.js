// Alo Chinito · Inventario (app del encargado). Insumos de cocina, platos del menú (con receta), historial, lista de compras
// y «Escanear ticket/factura» (OCR en el sistema → revisión → suma al inventario). Los montos se guardan tal cual el ticket (Bs).
(function(){
const LC=window.LC||{}, API=LC.API||"";
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>{n=Number(n)||0;return (Math.round(n*1000)/1000).toLocaleString("es-VE",{maximumFractionDigits:3});};
const din=n=>(Number(n)||0).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2});
const usd=n=>"$"+din(n);
const mon=(n,m)=>(m||"Bs")+" "+din(n);
// Suma por moneda {Bs:..., $:...} → "Bs 1.234,56 · $ 10,00"
const porMoneda=o=>Object.keys(o).filter(k=>o[k]).map(k=>mon(o[k],k)).join(" · ")||mon(0,"Bs");
let PIN=localStorage.getItem("pin_encargado")||"", NOMBRE=localStorage.getItem("encargado_nombre")||"";
let TUR=null, TURV="cierres";
let D={insumos:[],recetas:{},productos:[],movimientos:[],alias:{}}, TAB="prod", CAT="Todas", FILTRO="todos", MOVT="todos", Q="", Q2="", CATP="Todos", FILP="todos";
const api=q=>fetch(API+"?"+new URLSearchParams(Object.assign({app:LC.APP||"lochinito",rol:"encargado",pin:PIN,mesero:NOMBRE},q))).then(r=>r.json());
// POST (fotos y compras). Texto plano para que el navegador no pida permiso CORS previo.
const apiPost=(d,ms)=>{ const ac=window.AbortController?new AbortController():null, t=ac?setTimeout(()=>ac.abort(),ms||120000):0;
  return fetch(API+"?app="+encodeURIComponent(LC.APP||"lochinito"),{method:"POST",body:JSON.stringify(Object.assign({pin:PIN,mesero:NOMBRE},d)),signal:ac?ac.signal:undefined})
    .then(r=>r.json()).finally(()=>clearTimeout(t)); };
function toast(t){let d=$("toast");if(!d){d=document.createElement("div");d.id="toast";document.body.appendChild(d);}d.textContent=t;d.className="on";clearTimeout(d._t);d._t=setTimeout(()=>d.className="",3500);}

function cargar(){
  $("estado").textContent="Actualizando…";
  return api({accion:"inventario",todo:1,n:300}).then(r=>{
    if(!r.ok){ if(r.error=="PIN"){ PIN="";localStorage.removeItem("pin_encargado");login("PIN incorrecto"); } else $("estado").textContent="⚠️ "+r.error; return; }
    D=r; $("estado").textContent="👤 "+NOMBRE+" · 🟢 actualizado "+new Date().toLocaleTimeString("es-VE",{hour:"2-digit",minute:"2-digit"}); pintar();
    return cargarTurnos();
  }).catch(()=>{$("estado").textContent="🔴 Sin conexión";});
}
const estado=i=>i.cantidad<=0?"agotado":i.cantidad<i.minimo?"bajo":"ok";
const ETQ={ok:"✓ En stock",bajo:"⚠ Bajo mínimo",agotado:"✕ Agotado"};

function pintar(){
  const I=D.insumos||[];
  if(TAB=="rec"){ const P=platos(); $("kt-total").textContent="Platos"; $("k-total").textContent=P.length; $("kt-bajo").textContent="Disponibles";
    $("k-bajo").textContent=P.filter(p=>p.est=="ok").length; $("k-agot").textContent=P.filter(p=>p.est!="ok").length; $("kt-val").textContent="Sin receta"; $("k-val").textContent=P.filter(p=>!p.items.length).length; }
  else { $("kt-total").textContent="Insumos"; $("k-total").textContent=I.length; $("kt-bajo").textContent="Bajo mínimo"; $("k-bajo").textContent=I.filter(i=>estado(i)=="bajo").length;
    $("k-agot").textContent=I.filter(i=>estado(i)=="agotado").length; $("kt-val").textContent="Valor en stock";
    const val={}; I.forEach(i=>{ if(i.costo!==""&&i.costo!=null){ const m=i.moneda||"$"; val[m]=(val[m]||0)+Math.max(0,i.cantidad)*Number(i.costo); } });
    $("k-val").textContent=porMoneda(val); }
  const nf=I.filter(i=>i.falta>0).length; $("t-cmp").style.display=nf?"inline-block":"none"; $("t-cmp").textContent=nf;
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==TAB));
  ["prod","rec","mov","cmp","tur"].forEach(t=>$("v-"+t).style.display=t==TAB?"block":"none");
  $("nuevo").style.display=TAB=="prod"?"":"none";
  if(TAB=="prod") pintarProd(); if(TAB=="rec") pintarRec(); if(TAB=="mov") pintarMov(); if(TAB=="cmp") pintarCmp(); if(TAB=="tur") pintarTur();
}
function pintarProd(){
  const I=D.insumos||[], cats=["Todas",...new Set(I.map(i=>i.categoria||"General"))];
  $("chips").innerHTML=cats.map(c=>`<button class="chip ${CAT==c&&FILTRO=="todos"?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")+
    `<button class="chip ch-bajo ${FILTRO=="bajo"?"on":""}" data-f="bajo">⚠ Bajo</button><button class="chip ch-agot ${FILTRO=="agotado"?"on":""}" data-f="agotado">✕ Agotados</button>`;
  $("chips").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{CAT=b.dataset.c;FILTRO="todos";pintar();});
  $("chips").querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{FILTRO=FILTRO==b.dataset.f?"todos":b.dataset.f;CAT="Todas";pintar();});
  const q=Q.toLowerCase();
  const L=I.filter(i=>(CAT=="Todas"||(i.categoria||"General")==CAT)&&(FILTRO=="todos"||estado(i)==FILTRO)&&(!q||(i.insumo+" "+i.categoria+" "+(i.nota||"")).toLowerCase().includes(q)))
    .sort((a,b)=>({agotado:0,bajo:1,ok:2}[estado(a)]-{agotado:0,bajo:1,ok:2}[estado(b)])||a.insumo.localeCompare(b.insumo,"es"));
  const usos=usosMenu();
  $("l-prod").innerHTML=L.map(i=>{ const e=estado(i), pct=Math.max(3,Math.min(100,i.minimo>0?i.cantidad/(i.minimo*2)*100:100));
    const u=usos[i.insumo.toLowerCase()]||[];
    return `<article class="card prod-c ${e}"><div class="p-top"><div><h3>${esc(i.insumo)}</h3><div class="p-meta"><span class="badge info">${esc(i.categoria||"General")}</span><span class="badge ${e}">${ETQ[e]}</span></div></div>
      <div class="p-stock"><b>${fmt(i.cantidad)}</b><span>${esc(i.unidad)}</span></div></div>
      <div class="p-bar"><i style="width:${pct}%"></i></div>
      <div class="p-sub"><span>Mínimo: <b>${fmt(i.minimo)} ${esc(i.unidad)}</b></span><span>${i.costo!==""&&i.costo!=null?"Costo prom.: <b>"+mon(i.costo,i.moneda||"$")+"</b>/"+esc(i.unidad)+costoBase(i):"Sin costo"}</span></div>
      ${i.ultimaCompra?`<div class="p-sub" style="margin-top:4px"><span>🧾 Última compra: ${esc(i.ultimaCompra)}</span></div>`:""}
      ${u.length?`<div class="p-sub" style="margin-top:4px"><span>🍱 Se descuenta en: ${u.map(esc).join(", ")}</span></div>`:""}
      ${i.nota?`<div class="p-sub" style="margin-top:4px"><span>📝 ${esc(i.nota)}</span></div>`:""}
      <div class="p-bts"><button class="b3d verde" data-m="entrada" data-i="${esc(i.insumo)}">＋ Entrada</button><button class="b3d rojo" data-m="salida" data-i="${esc(i.insumo)}">－ Salida</button>
      <button class="b3d" data-m="ajuste" data-i="${esc(i.insumo)}">⚖ Ajuste</button><button class="b3d vino" data-e="${esc(i.insumo)}" title="Editar">✏️</button></div></article>`;}).join("")||`<div class="vacio vidrio">No hay productos con ese filtro.</div>`;
  $("l-prod").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>mover(b.dataset.i,b.dataset.m));
  $("l-prod").querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>editar(b.dataset.e));
}
function usosMenu(){ const u={}; Object.keys(D.recetas||{}).forEach(p=>(D.recetas[p]||[]).forEach(x=>{const k=x.insumo.toLowerCase();(u[k]=u[k]||[]).push(p);})); return u; }
function modoDe(items){ if(!items||!items.length) return "nada"; const x=items[0], i=(D.insumos||[]).find(z=>z.insumo.toLowerCase()==String(x.insumo).toLowerCase());
  return items.length==1&&Number(x.cantidad)==1&&!(i&&UB(i.unidad))&&!(x.uu&&UB(x.uu))?"propio":"receta"; }
// Platos del menú con su estado: pausado (marcado agotado a mano), agotado por insumos o disponible.
function platos(){
  const R=D.recetas||{}, inv={}; (D.insumos||[]).forEach(i=>inv[i.insumo.toLowerCase()]=i);
  const busca=n=>{const k=Object.keys(R).find(x=>x.toLowerCase()==String(n).toLowerCase());return k?R[k]:[];};
  return (D.productos||[]).map(p=>{ const items=busca(p.nombre);
    const faltan=items.filter(x=>{const i=inv[x.insumo.toLowerCase()];return !i||i.cantidad<x.cantidad;}).map(x=>x.insumo);
    const alcanza=items.length?Math.max(0,Math.min(...items.map(x=>{const i=inv[x.insumo.toLowerCase()];return i&&x.cantidad>0?Math.floor(i.cantidad/x.cantidad+1e-9):0;}))):null;
    const est=p.disponible===false?"pausado":faltan.length?"agotado":"ok";
    return Object.assign({},p,{items,faltan,alcanza,est}); });
}
function pintarRec(){
  const inv={}; (D.insumos||[]).forEach(i=>inv[i.insumo.toLowerCase()]=i);
  const P=platos(), cats=["Todos",...new Set(P.map(p=>p.cat||"Menú"))];
  $("chips-pl").innerHTML=cats.map(c=>`<button class="chip ${CATP==c&&FILP=="todos"?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")+
    `<button class="chip ch-agot ${FILP=="agot"?"on":""}" data-f="agot">✕ Agotados</button>`;
  $("chips-pl").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{CATP=b.dataset.c;FILP="todos";pintar();});
  $("chips-pl").querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{FILP=FILP=="agot"?"todos":"agot";CATP="Todos";pintar();});
  const q=Q2.toLowerCase();
  const L=P.filter(p=>(CATP=="Todos"||(p.cat||"Menú")==CATP)&&(FILP=="todos"||p.est!="ok")&&(!q||(p.nombre+" "+(p.cat||"")).toLowerCase().includes(q)));
  const ET={ok:`<span class="badge ok">✓ Disponible</span>`,agotado:`<span class="badge agotado">✕ Agotado · faltan insumos</span>`,pausado:`<span class="badge agotado">✕ Agotado (marcado)</span>`};
  $("l-rec").innerHTML=L.map(p=>{ const modo=modoDe(p.items);
    const desc= modo=="nada"?`Sin receta: no descuenta inventario.`:
      modo=="propio"?`<span class="badge ok">Stock propio</span> <b>${esc(p.items[0].insumo)}</b> · 1 por unidad`:
      `<span class="badge bajo">Receta</span> `+p.items.map(x=>{const i=inv[x.insumo.toLowerCase()], sc=!i||i.costo===""||i.costo==null;
        return `<b>${esc(cantEscrita(x,i))}</b> ${esc(x.insumo)}${sc?` <span class="sc">⚠ sin costo</span>`:""}`;}).join(" · ");
    const foto=p.foto?(/^https?:/.test(p.foto)?p.foto:"../"+p.foto):"";
    return `<article class="card plato-c ${p.est}"><div class="pl-top">${foto?`<img src="${esc(foto)}" alt="" loading="lazy">`:""}<div><h3>${esc(p.nombre)}</h3>
      <div class="p-meta"><span class="badge info">${esc(p.cat||"Menú")}</span>${ET[p.est]}</div></div>
      ${p.alcanza!=null&&p.est!="pausado"?`<div class="pl-al"><b>${p.alcanza}</b><span>alcanza</span></div>`:""}</div>
      <div class="rec-l">${desc}${p.faltan.length?`<br>⚠️ Falta: <b>${p.faltan.map(esc).join(", ")}</b>`:""}</div>${cajaCosto(p)}
      <div class="pl-bts">${p.disponible===false?`<button class="b3d verde" data-d="SI" data-p="${esc(p.nombre)}">✓ Marcar disponible</button>`:`<button class="b3d rojo" data-d="NO" data-p="${esc(p.nombre)}">✕ Marcar agotado</button>`}
      <button class="b3d vino" data-r="${esc(p.nombre)}">🍱 Receta</button></div></article>`;}).join("")||`<div class="vacio vidrio">No hay platos con ese filtro.</div>`;
  $("l-rec").querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ const p=P.find(x=>x.nombre==b.dataset.r); receta(b.dataset.r,p?p.items:[]); });
  $("l-rec").querySelectorAll("[data-pr]").forEach(b=>b.onclick=()=>precio(b.dataset.pr));
  $("l-rec").querySelectorAll("[data-tasa]").forEach(b=>b.onclick=()=>tasaModal());
  pintarTasaBar();
  $("l-rec").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ b.disabled=true; b.textContent="Guardando…";
    api({accion:"plato",producto:b.dataset.p,disponible:b.dataset.d}).then(r=>{ if(!r.ok){toast("⚠️ "+r.error);b.disabled=false;return;}
      const p=(D.productos||[]).find(x=>x.nombre==b.dataset.p); if(p) p.disponible=b.dataset.d=="SI"; toast(b.dataset.d=="SI"?"✅ Disponible en el menú":"✕ Agotado en el menú"); pintar(); })
      .catch(()=>{toast("🔴 Sin conexión");b.disabled=false;}); });
}
function pintarMov(){
  const tipos=["todos","compra","turno","venta","entrada","salida","ajuste"];
  $("chips-mov").innerHTML=tipos.map(t=>`<button class="chip ${MOVT==t?"on":""}" data-t="${t}">${t=="todos"?"Todos":t=="compra"?"🧾 Compras":t=="turno"?"📋 Turnos":t[0].toUpperCase()+t.slice(1)}</button>`).join("");
  $("chips-mov").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{MOVT=b.dataset.t;pintar();});
  const L=(D.movimientos||[]).filter(m=>MOVT=="todos"||m.Tipo==MOVT).slice(0,200);
  $("l-mov").innerHTML=L.map(m=>{ const neg=m.Tipo=="venta"||m.Tipo=="salida"||((m.Tipo=="ajuste"||m.Tipo=="turno")&&Number(String(m.Cantidad).replace(",","."))<0);
    const q=Math.abs(Number(String(m.Cantidad).replace(",","."))||0);
    return `<div class="card mov"><div class="m-h">${esc(String(m.Fecha).slice(5).split("-").reverse().join("/"))}<br><b>${esc(m.Hora)}</b></div>
      <div class="m-i"><b>${esc(m.Insumo)}</b> <span class="badge ${esc(m.Tipo)}">${m.Tipo=="compra"?"Entrada por compra":m.Tipo=="turno"?"Consumo de turno":esc(m.Tipo)}</span></div>
      <div class="m-q ${neg?"neg":"pos"}">${neg?"−":"+"}${fmt(q)}<br><small style="font-weight:600;color:var(--txt-3)">queda ${esc(m.Queda)}</small></div>
      ${m.Monto?`<div class="m-bs">${m.Tipo=="turno"?"💸 Gastado en el turno: ":"🧾 "}${esc((m.Moneda||"Bs")+" "+m.Monto)}${m["Nombre en ticket"]?` · «${esc(m["Nombre en ticket"])}»`:""}</div>`:""}
      <div class="m-n">${m["Quién"]?"👤 "+esc(m["Quién"])+" · ":""}${esc(m.Nota||"")}</div></div>`;}).join("")||`<div class="vacio vidrio">Sin movimientos.</div>`;
}
function textoCompras(f){
  const d=new Date().toLocaleDateString("es-VE",{weekday:"long",day:"numeric",month:"long"});
  return `🛒 *Lista de compras · ${LC.NOMBRE||"Alo Chinito"}*\n${d}\n\n`+f.map(i=>`• ${i.insumo}: ${fmt(i.falta)} ${i.unidad} (hay ${fmt(i.cantidad)}, mínimo ${fmt(i.minimo)})`).join("\n")+(NOMBRE?`\n\nPreparada por ${NOMBRE}.`:"");
}
function pintarCmp(){
  const f=(D.insumos||[]).filter(i=>i.falta>0).sort((a,b)=>a.cantidad/(a.minimo||1)-b.cantidad/(b.minimo||1));
  const cm={}; f.forEach(i=>{ if(i.costo!==""&&i.costo!=null){ const k=i.moneda||"$"; cm[k]=(cm[k]||0)+i.falta*Number(i.costo); } }); const costo=Object.keys(cm).length;
  $("l-cmp").innerHTML=`<button class="b3d verde escanear" id="escanear2"><i>📷</i><span>Escanear ticket / factura<small>Ya compré: sumar al inventario</small></span></button>`+(f.map(i=>`<div class="card cmp"><div><b>${esc(i.insumo)}</b><div class="p-meta"><span class="badge ${estado(i)}">${ETQ[estado(i)]}</span><span class="badge info">hay ${fmt(i.cantidad)} · mín ${fmt(i.minimo)}</span></div></div><div class="c-q">${fmt(i.falta)} ${esc(i.unidad)}</div></div>`).join("")||`<div class="vacio vidrio">✅ Todo está sobre el mínimo.</div>`);
  $("escanear2").onclick=()=>$("foto").click();
  $("cmp-bts").innerHTML=f.length?`${costo?`<div class="vidrio" style="padding:10px 14px;text-align:center">Costo estimado (último precio): <b style="color:#86efac">${porMoneda(cm)}</b></div>`:""}
    <a class="b3d verde" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(textoCompras(f))}">🟢 Enviar por WhatsApp</a><button class="b3d vino" id="c-copiar">📋 Copiar texto</button>`:"";
  const c=$("c-copiar"); if(c) c.onclick=()=>{ (navigator.clipboard?navigator.clipboard.writeText(textoCompras(f)):Promise.reject()).then(()=>toast("📋 Copiado")).catch(()=>prompt("Copia la lista:",textoCompras(f))); };
}

/* ---------- costos y turnos (v5) ---------- */
const UB=u=>{ const k=String(u||"").trim().toLowerCase().replace(/\.$/,"");
  if(/^(kg|kgs|kilo|kilos)$/.test(k)) return {f:1000,b:"g"}; if(/^(g|gr|grs)$/.test(k)) return {f:1,b:"g"};
  if(/^(l|lt|lts|litros?)$/.test(k)) return {f:1000,b:"ml"}; if(/^(ml|cc)$/.test(k)) return {f:1,b:"ml"}; return null; };
const din4=n=>(Number(n)||0).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:4});
// "· Bs 8,00/g" cuando la unidad es kg o L
function costoBase(i){ const u=UB(i.unidad); if(!u||u.f==1) return ""; return " · "+esc((i.moneda||"$")+" "+din4(Number(i.costo)/u.f))+"/"+u.b; }
// 0,3 L → "0,3 L (300 ml)"
function cantU(q,u){ q=Number(q)||0; const b=UB(u); return fmt(q)+" "+u+(b&&b.f>1&&Math.abs(q)<1&&q!=0?" ("+fmt(q*b.f)+" "+b.b+")":""); }
const precioTxt=p=>{ const n=parseFloat(String(p||"").replace(",",".")); return isNaN(n)?"—":usd(n); };
// Costo de insumos de 1 unidad del plato = Σ receta × costo promedio del insumo
function costoPlato(items){
  const inv={}; (D.insumos||[]).forEach(i=>inv[i.insumo.toLowerCase()]=i);
  const r={tot:{},sin:[],l:[]};
  (items||[]).forEach(x=>{ const i=inv[x.insumo.toLowerCase()];
    if(!i||i.costo===""||i.costo==null){ r.sin.push(x.insumo); r.l.push({x,i,c:null}); return; }
    const m=i.moneda||"$", c=Number(x.cantidad)*Number(i.costo); r.tot[m]=(r.tot[m]||0)+c; r.l.push({x,i,c,m}); });
  return r;
}
const textoCosto=c=>(Object.keys(c.tot).length?porMoneda(c.tot):"sin costo")+(c.sin.length&&Object.keys(c.tot).length?" + "+c.sin.length+" sin costo":"");
const TOL=0.0005;
function cargarTurnos(){
  return api({accion:"turnos",dias:31}).then(r=>{ if(!r.ok) return; TUR=r;
    const hoy=new Date().toLocaleDateString("en-CA",{timeZone:"America/Caracas"});
    const n=(r.turnos||[]).filter(t=>t.fecha==hoy&&t.lineas.some(l=>l.receta&&l.diferencia>TOL)).length;
    $("t-tur").style.display=n?"inline-block":"none"; $("t-tur").textContent=n;
    if(TAB=="tur") pintarTur(); }).catch(()=>{});
}
function sumar(o,m,v){ if(v==null||isNaN(v)) return; m=m||"Bs"; o[m]=(o[m]||0)+v; }
function pintarTur(){
  $("chips-tur").innerHTML=[["cierres","📋 Cierres de turno"],["platos","🍱 Costo por plato"]].map(([k,t])=>`<button class="chip ${TURV==k?"on":""}" data-v="${k}">${t}</button>`).join("");
  $("chips-tur").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{TURV=b.dataset.v;pintarTur();});
  if(TURV=="platos") return pintarCostos();
  if(!TUR){ $("l-tur").innerHTML=`<div class="vacio vidrio">Cargando cierres…</div>`; return; }
  const T=TUR.turnos||[];
  const nota=`<div class="nota-v vidrio">El cocinero cuenta lo que <b>quedó</b> al entregar el turno. <b>Usado real</b> = inicio + compras − quedó. <b>Esperado</b> = lo que descontaron las recetas de lo vendido. Si se usó más de lo esperado sale en <b style="color:#ff8a80">rojo</b> como <b>faltante</b>, con su costo y el nombre del cocinero. El stock queda igual a lo contado.</div>`;
  if(!T.length){ $("l-tur").innerHTML=nota+`<div class="vacio vidrio">Todavía no hay cierres de turno. El cocinero lo hace en la app de Cocina con «📋 Entregar turno».</div>`; return; }
  const dias={}, ordenD=[]; T.forEach(t=>{ if(!dias[t.fecha]){dias[t.fecha]=[];ordenD.push(t.fecha);} dias[t.fecha].push(t); });
  const fF=f=>{ const d=new Date(f+"T12:00:00"); return d.toLocaleDateString("es-VE",{weekday:"long",day:"numeric",month:"long"}); };
  let html=nota;
  ordenD.forEach(f=>{
    const ts=dias[f], gas={}, fal={}, quien={};
    ts.forEach(t=>t.lineas.forEach(l=>{ sumar(gas,l.moneda,l.costoUsado); if(l.receta&&l.diferencia>TOL){ sumar(fal,l.moneda,l.costoDif); quien[t.cocinero]=1; } }));
    html+=`<div class="tu-dia vidrio"><h3><span>📅 ${esc(fF(f))}</span><small>${ts.length} cierre${ts.length>1?"s":""}</small></h3>
      <div class="tu-k"><div><small>Gastado en insumos</small><b>${esc(porMoneda(gas))}</b></div>
      <div class="${Object.keys(fal).length?"rojo":"verde"}"><small>Faltante (vs recetas)</small><b>${Object.keys(fal).length?esc(porMoneda(fal)):"✓ Nada"}</b></div></div>
      ${Object.keys(quien).length?`<div class="tu-f2" style="margin-top:6px">Faltantes en turnos de: <b style="color:#ff8a80">${Object.keys(quien).map(esc).join(", ")}</b></div>`:""}</div>`;
    ts.forEach(t=>{ html+=tarjetaTurno(t); });
  });
  $("l-tur").innerHTML=html;
}
function tarjetaTurno(t){
  const gas={}, fal={}, falL=[];
  t.lineas.forEach(l=>{ sumar(gas,l.moneda,l.costoUsado); if(l.receta&&l.diferencia>TOL){ sumar(fal,l.moneda,l.costoDif); falL.push(l); } });
  const fx=f=>String(f||"").split("-").reverse().join("/");
  const lin=t.lineas.slice().sort((a,b)=>(b.receta&&b.diferencia>TOL)-(a.receta&&a.diferencia>TOL)||a.insumo.localeCompare(b.insumo,"es")).map(l=>{
    const falta=l.receta&&l.diferencia>TOL, sobra=l.receta&&l.diferencia<-TOL, cm=l.moneda||"Bs";
    const dif=!l.receta?`<div class="tu-dif gris">Sin receta: no hay consumo esperado para comparar</div>`:
      falta?`<div class="tu-dif rojo">🔴 Faltante: ${esc(cantU(l.diferencia,l.unidad))}${l.costoDif!=null?" · "+esc(mon(l.costoDif,cm)):""}</div>`:
      sobra?`<div class="tu-dif ok">🟢 Sobró vs recetas: ${esc(cantU(-l.diferencia,l.unidad))}${l.costoDif!=null?" · "+esc(mon(-l.costoDif,cm)):""}</div>`:
      `<div class="tu-dif ok">✓ Cuadra con las recetas</div>`;
    return `<div class="tu-i ${falta?"falta":""}"><div class="ti-top"><b>${esc(l.insumo)}</b><span>${l.costoUsado!=null?esc(mon(l.costoUsado,cm)):"sin costo"}</span></div>
      <div class="tu-g"><div>Esperado<b>${l.receta?esc(cantU(l.esperado,l.unidad)):"—"}</b></div><div>Usado real<b>${esc(cantU(l.usado,l.unidad))}</b></div><div>Quedó<b>${esc(cantU(l.quedo,l.unidad))}</b></div></div>
      ${dif}<div class="tu-f2">Inicio ${esc(fmt(l.inicio))} + compras ${esc(fmt(l.compras))}${Math.abs(l.otros)>TOL?" "+(l.otros>0?"+":"−")+" otros "+esc(fmt(Math.abs(l.otros))):""} − quedó ${esc(fmt(l.quedo))} ${esc(l.unidad)}${l.costo!=null?" · costo prom. "+esc(mon(l.costo,cm))+"/"+esc(l.unidad):""} · escribió «${esc(l.texto)}»</div></div>`; }).join("");
  const wa=[`📋 *Cierre de turno · ${LC.NOMBRE||"Alo Chinito"}*`,`${fx(t.fecha)} ${t.hora} · Cocinero: ${t.cocinero} · ${t.turno}`,`Gastado en insumos: ${porMoneda(gas)}`,
    ...(falL.length?["⚠️ *Faltante: "+porMoneda(fal)+"*",...falL.map(l=>`• ${l.insumo}: esperado ${cantU(l.esperado,l.unidad)}, usado ${cantU(l.usado,l.unidad)} → faltan ${cantU(l.diferencia,l.unidad)}${l.costoDif!=null?" ("+mon(l.costoDif,l.moneda)+")":""}`)]:["✓ Sin faltantes vs recetas"]),
    "","Quedó:",...t.lineas.map(l=>`• ${l.insumo}: ${cantU(l.quedo,l.unidad)}`)].join("\n");
  return `<article class="card tu-c ${falL.length?"falta":""}"><div class="tu-cab"><div><h3>👨‍🍳 ${esc(t.cocinero)}</h3><small>Entregó ${esc(fx(t.fecha))} ${esc(t.hora)} · ${esc(t.turno)}</small><small>Desde ${esc(fx(String((t.lineas[0]||{}).desde||"").split(" ")[0]))} ${esc(String((t.lineas[0]||{}).desde||"").split(" ")[1]||"")}</small></div>
    <div class="tot"><b>${esc(porMoneda(gas))}</b><span>gastado en ${t.lineas.length} insumo${t.lineas.length>1?"s":""}</span></div></div>
    ${falL.length?`<div class="tu-alerta">⚠️ Faltante a nombre de ${esc(t.cocinero)}: ${esc(porMoneda(fal))} · ${falL.map(l=>esc(l.insumo)+" "+esc(cantU(l.diferencia,l.unidad))).join(", ")}</div>`:""}
    ${lin}<a class="b3d verde" style="display:block;text-align:center;margin-top:10px;padding:10px;font-size:.9rem" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(wa)}">🟢 Enviar resumen por WhatsApp</a></article>`;
}
function pintarCostos(){
  const tasa=tasaActiva().v;
  const P=platos().filter(p=>p.items.length), nombres=new Set((D.productos||[]).map(p=>p.nombre.toLowerCase()));
  const fuera=Object.keys(D.recetas||{}).filter(k=>!nombres.has(k.toLowerCase())).map(k=>({nombre:k,items:D.recetas[k],precio:"",fuera:true}));
  const sinRec=(D.productos||[]).filter(p=>!platos().find(x=>x.nombre==p.nombre&&x.items.length));
  const card=p=>{ const c=costoPlato(p.items), bs=c.tot.Bs, pr=parseFloat(String(p.precio||"").replace(",","."));
    const margen=tasa&&bs!=null&&!c.sin.length&&!isNaN(pr)?pr-bs/tasa:null;
    return `<article class="card cp-c"><h3>${esc(p.nombre)}${p.fuera?` <span class="badge info">no está en el menú</span>`:""}</h3>
      <div class="cp-n"><div class="bs"><small>Costo insumos</small><b>${esc(textoCosto(c))}</b></div><div class="usd"><small>Precio de venta</small><b>${esc(precioTxt(p.precio))}</b></div></div>
      ${margen!=null?`<div class="tu-f2" style="font-size:.85rem">Con tasa ${esc(din(tasa))} Bs/$: costo ${esc(usd(bs/tasa))} · margen <b style="color:${margen>=0?"#86efac":"#ff8a80"}">${esc(usd(margen))}</b> (${Math.round(margen/pr*100)}%)</div>`:""}
      <div class="cp-l">${c.l.map(z=>`<b>${esc(cantU(z.x.cantidad,z.i?z.i.unidad:""))}</b> ${esc(z.x.insumo)} = ${z.c==null?`<span style="color:#ffd76a">sin costo</span>`:esc(mon(z.c,z.m))}`).join("<br>")}</div></article>`; };
  $("l-tur").innerHTML=`<div class="nota-v vidrio">Costo real de los insumos de <b>1 unidad</b> de cada plato = receta × <b>costo promedio</b> de cada insumo (sale de las compras escaneadas). El costo está en la moneda del ticket (Bs) y el precio del menú en $: ${tasa?`se usa la tasa <b>${esc(din(tasa))} Bs/$</b> (${esc(tasaActiva().de)}) para el margen.`:`<b>no se calcula margen</b> porque no hay tasa. Escríbela en 🍱 Platos → 💱 Tasa.`}</div>`+
    `<div class="lista">${P.map(card).join("")}${fuera.map(card).join("")}</div>`+
    (sinRec.length?`<div class="nota-v vidrio" style="margin-top:10px">Sin receta (no se puede costear): ${sinRec.map(p=>esc(p.nombre)).join(", ")}. Agrégala en 🍱 Platos → Receta.</div>`:"");
}

/* ---------- ventanas ---------- */
function modal(html){ const m=document.createElement("div"); m.className="modal"; m.innerHTML=`<div class="hoja">${html}</div>`; document.body.appendChild(m);
  m.onclick=e=>{ if(e.target==m) m.remove(); }; m.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>m.remove()); return m; }
const MOTIVOS={entrada:["Compra","Devolución","Producción"],salida:["Merma / dañado","Consumo interno","Vencido"],ajuste:["Conteo físico","Corrección"]};
function mover(nombre,tipo){
  const i=D.insumos.find(x=>x.insumo==nombre); if(!i) return;
  const tit={entrada:"＋ Entrada",salida:"－ Salida",ajuste:"⚖ Ajuste por conteo"}[tipo];
  const m=modal(`<h3>${tit} · ${esc(i.insumo)}</h3><p>Hay <b>${fmt(i.cantidad)} ${esc(i.unidad)}</b>. ${tipo=="ajuste"?"Escribe lo que contaste realmente.":tipo=="entrada"?"¿Cuánto llegó?":"¿Cuánto salió?"}</p>
    <label>${tipo=="ajuste"?"Conteo real":"Cantidad"} (${esc(i.unidad)})</label><input id="m-c" type="number" inputmode="decimal" min="0" step="any">
    <label>Motivo</label><div class="motivos">${MOTIVOS[tipo].map(x=>`<button class="chip" data-mo="${esc(x)}">${esc(x)}</button>`).join("")}</div>
    <input id="m-n" placeholder="Motivo o nota (obligatorio)" style="margin-top:8px">
    <div class="prev" id="m-prev">Queda: ${fmt(i.cantidad)} ${esc(i.unidad)}</div><div class="aviso-m" id="m-err"></div>
    <div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d ${tipo=="salida"?"rojo":"verde"}" id="m-ok">Guardar</button></div>`);
  const c=m.querySelector("#m-c"), n=m.querySelector("#m-n"), prev=m.querySelector("#m-prev");
  m.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{ n.value=b.dataset.mo; m.querySelectorAll("[data-mo]").forEach(x=>x.classList.toggle("on",x==b)); });
  c.oninput=()=>{ const v=Number(c.value)||0, q=tipo=="entrada"?i.cantidad+v:tipo=="salida"?i.cantidad-v:v; prev.innerHTML=`Queda: <b>${fmt(q)} ${esc(i.unidad)}</b>${q<i.minimo?` <span class="badge ${q<=0?"agotado":"bajo"}">${q<=0?"agotado":"bajo mínimo"}</span>`:""}`; };
  setTimeout(()=>c.focus(),50);
  m.querySelector("#m-ok").onclick=()=>{
    const err=m.querySelector("#m-err"); if(c.value.trim()===""){err.textContent="Escribe la cantidad";return;} if(!n.value.trim()){err.textContent="Escribe el motivo";return;}
    const b=m.querySelector("#m-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"mover",insumo:i.insumo,tipo,cantidad:c.value,nota:n.value.trim()}).then(r=>{ if(!r.ok){err.textContent=r.error;b.disabled=false;b.textContent="Guardar";return;} m.remove(); toast("✅ Guardado"); cargar(); })
      .catch(()=>{err.textContent="Sin conexión";b.disabled=false;b.textContent="Guardar";});
  };
}
function editar(nombre){
  const i=nombre?D.insumos.find(x=>x.insumo==nombre):null, cats=[...new Set((D.insumos||[]).map(x=>x.categoria||"General").concat(["Cocina","Empaques","Productos de venta"]))];
  const m=modal(`<h3>${i?"✏️ Editar · "+esc(i.insumo):"➕ Nuevo insumo"}</h3><p>${i?"El nombre no se cambia para no romper las recetas.":"Algo que se compra: papa, queso, aceite… o un producto que se vende tal cual (refresco)."}</p>
    ${i?"":`<label>Nombre</label><input id="e-n" placeholder="Ej: Lumpias congeladas">`}
    <div class="fila2"><div><label>Categoría</label><input id="e-c" list="e-cats" value="${esc(i?i.categoria:"")}" placeholder="Cocina"><datalist id="e-cats">${cats.map(c=>`<option value="${esc(c)}">`).join("")}</datalist></div>
    <div><label>Unidad</label><input id="e-u" list="e-us" value="${esc(i?i.unidad:"")}" placeholder="und, kg, L"><datalist id="e-us"><option value="unidad"><option value="und"><option value="kg"><option value="g"><option value="L"><option value="porción"><option value="manojos"></datalist></div></div>
    <div class="fila2">${i?"":`<div><label>Stock inicial</label><input id="e-s" type="number" inputmode="decimal" min="0" step="any" value="0"></div>`}
    <div><label>Stock mínimo</label><input id="e-m" type="number" inputmode="decimal" min="0" step="any" value="${i?i.minimo:""}"></div>
    <div><label>Costo por unidad (opcional)</label><input id="e-$" type="number" inputmode="decimal" min="0" step="any" value="${i&&i.costo!==""?i.costo:""}"></div>
    <div><label>Moneda del costo</label><select id="e-mo">${["Bs","$"].map(x=>`<option ${((i&&i.moneda)||"Bs")==x?"selected":""}>${x}</option>`).join("")}</select></div></div>
    <label>Nota</label><input id="e-t" value="${esc(i?i.nota:"")}" placeholder="Opcional">
    <div class="aviso-m" id="e-err"></div><div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="e-ok">Guardar</button></div>`);
  const v=s=>(m.querySelector(s)||{value:""}).value.trim();
  m.querySelector("#e-ok").onclick=()=>{
    const nom=i?i.insumo:v("#e-n"), err=m.querySelector("#e-err");
    if(!nom||!v("#e-u")){err.textContent="Escribe el nombre y la unidad";return;}
    if(!i&&D.insumos.some(x=>x.insumo.toLowerCase()==nom.toLowerCase())){err.textContent="Ya existe un producto con ese nombre";return;}
    const b=m.querySelector("#e-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"insumo",insumo:nom,unidad:v("#e-u"),categoria:v("#e-c")||"General",minimo:v("#e-m")||"0",costo:v("#e-$"),moneda:v("#e-mo")||"Bs",nota:v("#e-t"),cantidad:i?"":(v("#e-s")||"0")}).then(r=>{
      if(!r.ok){err.textContent=r.error;b.disabled=false;b.textContent="Guardar";return;} m.remove(); toast("✅ Guardado"); cargar(); }).catch(()=>{err.textContent="Sin conexión";b.disabled=false;b.textContent="Guardar";});
  };
}
/* ---------- recetas con g/kg/ml/L, costo en vivo, precio y tasa (v6) ---------- */
// "120" · "0,5" · "1.000" (mil) · "2.5" → número
const nq=v=>numVE(v);
const numIn=n=>String(Math.round((Number(n)||0)*10000)/10000).replace(".",","); // para poner en un campo
// Unidades que se pueden escribir para un insumo: kg/g → g y kg · L/ml → ml y L · otro → su propia unidad
function unidadesDe(i){ const u=i&&UB(i.unidad); if(!u) return [i?(i.unidad||"unidad"):"unidad"]; return u.b=="g"?["g","kg"]:["ml","L"]; }
// Cantidad escrita (uq en uu) → unidad del insumo (lo que se descuenta)
function aInsumo(q,uu,i){ const a=UB(uu), b=i&&UB(i.unidad); if(a&&b&&a.b==b.b) return q*a.f/b.f; return q; }
function cantEscrita(x,i){ if(x.uu) return fmt(x.uq)+" "+x.uu; const u=i&&UB(i.unidad); if(u&&u.f>1&&Number(x.cantidad)<1) return fmt(x.cantidad*u.f)+" "+u.b; return fmt(x.cantidad)+" "+(i?i.unidad:""); }
function tasaNum(t){ t=String(t==null?"":t).trim(); if(!t) return 0; const n=t.indexOf(",")>=0?parseFloat(t.replace(/\./g,"").replace(",",".")):parseFloat(t); return n>0?n:0; }
// Tasa para el margen: «Tasa» de Config (la misma que usa el menú) o «Tasa costos» escrita aquí. Nunca se inventa.
function tasaActiva(){ const a=tasaNum(D.tasa); if(a) return {v:a,de:"tasa del negocio en Config, la misma del menú",fija:true}; const b=tasaNum(D.tasaCostos); return b?{v:b,de:"tasa para costos de Inventario"}:{v:0}; }
const pct=(m,pr)=>pr>0?Math.round(m/pr*100)+"%":"";
// Margen = precio $ − costo Bs ÷ tasa. Si hay insumos sin costo se muestra igual, avisando que no los cuenta.
function margenTxt(c,pr){ const t=tasaActiva().v, bs=c.tot.Bs; if(!t||bs==null||!(pr>0)||Object.keys(c.tot).some(k=>k!="Bs")) return null;
  const m=pr-bs/t; return {m,costoUsd:bs/t,html:`Costo ≈ <b>${esc(usd(bs/t))}</b> · Margen <b class="${m>=0?"mg-ok":"mg-no"}">${esc(usd(m))} (${pct(m,pr)})</b>`+
    (c.sin.length?` <span class="sc">sin contar ${c.sin.length} insumo${c.sin.length>1?"s":""} sin costo</span>`:"")}; }
function cajaCosto(p){
  const c=costoPlato(p.items), pr=nq(p.precio), mg=p.items.length?margenTxt(c,pr):null, t=tasaActiva().v;
  const costo=!p.items.length?`<b class="gris">—</b><em>sin receta</em>`:`<b>${esc(Object.keys(c.tot).length?porMoneda(c.tot):"sin costo")}</b>${c.sin.length?`<em class="sc">⚠ ${c.sin.length} insumo${c.sin.length>1?"s":""} sin costo</em>`:"<em>por 1 unidad</em>"}`;
  return `<div class="cp-n pl-cp"><div class="bs"><small>Costo insumos</small>${costo}</div>
    <button class="usd" data-pr="${esc(p.nombre)}"><small>Precio venta ✏️</small><b>${esc(precioTxt(p.precio))}</b><em>en el menú</em></button></div>
    ${p.items.length?(mg?`<div class="pl-mg">${mg.html}</div>`:!t?`<div class="pl-mg">Sin tasa no hay margen · <button class="lnk" data-tasa>💱 escribir tasa</button></div>`:""):""}`;
}
function pintarTasaBar(){ const t=tasaActiva(), b=$("tasa-bar"); if(!b) return;
  b.innerHTML=t.v?`💱 Tasa para margen: <b>Bs ${esc(din(t.v))}</b> por $ <small>· ${esc(t.de)}</small>${t.fija?"":` <button class="lnk" data-tasa>✏️ cambiar</button>`}`:
    `💱 Sin tasa: el costo está en Bs y el precio en $. <button class="lnk" data-tasa>Escribir tasa para ver el margen</button>`;
  b.querySelectorAll("[data-tasa]").forEach(x=>x.onclick=()=>tasaModal()); }
function tasaModal(){
  const t=tasaActiva();
  if(t.fija){ toast("La tasa del negocio está en la hoja (Config → Tasa) y también la usa el menú."); return; }
  const m=modal(`<h3>💱 Tasa para ver márgenes</h3><p>Bolívares por 1 $. Solo se usa aquí en Inventario para comparar el costo (Bs) con el precio del menú ($). <b>No cambia el menú de clientes.</b></p>
    <label>Bs por 1 $</label><div class="mon"><b class="sim">Bs</b><input id="tx-v" type="text" inputmode="decimal" autocomplete="off" value="${D.tasaCostos?esc(numIn(D.tasaCostos)):""}" placeholder="Ej: 245,50"></div>
    <button class="b3d vino" id="tx-bcv" style="width:100%;margin-top:8px;display:none"></button>
    <div class="aviso-m" id="tx-err"></div>
    <div class="acc">${D.tasaCostos?`<button class="b3d rojo" id="tx-del">Quitar tasa</button>`:`<button class="b3d vino" data-x>Cancelar</button>`}<button class="b3d verde" id="tx-ok">Guardar</button></div>`);
  const inp=m.querySelector("#tx-v"), bcv=m.querySelector("#tx-bcv");
  fetch("https://ve.dolarapi.com/v1/dolares/oficial").then(r=>r.json()).then(d=>{ if(d&&d.promedio>0){ bcv.style.display=""; bcv.textContent="Usar tasa BCV de hoy: Bs "+din(d.promedio); bcv.onclick=()=>{ inp.value=numIn(d.promedio); }; } }).catch(()=>{});
  const guardar=v=>{ const b=m.querySelector("#tx-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"tasa",tasa:v}).then(r=>{ if(!r.ok){ m.querySelector("#tx-err").textContent=r.error; b.disabled=false; b.textContent="Guardar"; return; }
      D.tasaCostos=r.tasaCostos; m.remove(); toast(v?"✅ Tasa guardada":"Tasa quitada"); pintar(); }).catch(()=>{ m.querySelector("#tx-err").textContent="Sin conexión"; b.disabled=false; b.textContent="Guardar"; }); };
  m.querySelector("#tx-ok").onclick=()=>{ const n=nq(inp.value); if(!(n>0)){ m.querySelector("#tx-err").textContent="Escribe cuántos Bs vale 1 $"; return; } guardar(String(n)); };
  const d=m.querySelector("#tx-del"); if(d) d.onclick=()=>guardar("");
  setTimeout(()=>inp.focus(),50);
}
function precio(nombre){
  const p=platos().find(x=>x.nombre==nombre); if(!p) return;
  const c=costoPlato(p.items);
  const m=modal(`<h3>💲 Precio de venta · ${esc(p.nombre)}</h3><p>Es el precio que ve el cliente en el menú (en $). Se actualiza solo en el menú al guardar.</p>
    <div class="cp-n"><div class="bs"><small>Costo insumos</small><b>${esc(p.items.length?(Object.keys(c.tot).length?porMoneda(c.tot):"sin costo"):"sin receta")}</b></div><div class="usd"><small>Precio actual</small><b>${esc(precioTxt(p.precio))}</b></div></div>
    <label>Nuevo precio ($)</label><div class="mon"><b class="sim">$</b><input id="pr-v" type="text" inputmode="decimal" autocomplete="off" value="${esc(String(p.precio||"").replace(".",","))}"></div>
    <div class="prev" id="pr-mg"></div><div class="aviso-m" id="pr-err"></div>
    <div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="pr-ok">Guardar precio</button></div>`);
  const inp=m.querySelector("#pr-v"), mgD=m.querySelector("#pr-mg");
  const vivo=()=>{ const v=nq(inp.value), mg=p.items.length?margenTxt(c,v):null;
    mgD.innerHTML=mg?mg.html:(!p.items.length?"Sin receta: no se puede calcular el costo.":!tasaActiva().v?`Costo <b>${esc(textoCosto(c))}</b> · precio <b>${v>0?esc(usd(v)):"—"}</b> (sin tasa no hay margen)`:"El costo no está en Bs: no se calcula margen."); };
  inp.oninput=vivo; vivo(); setTimeout(()=>{inp.focus();inp.select();},50);
  m.querySelector("#pr-ok").onclick=()=>{ const v=nq(inp.value), err=m.querySelector("#pr-err");
    if(!(v>0)){ err.textContent="Escribe un precio mayor que 0"; return; }
    const b=m.querySelector("#pr-ok"); b.disabled=true; b.textContent="Guardando…";
    guardarPrecio(p.nombre,v).then(ok=>{ if(ok){ m.remove(); pintar(); } else { b.disabled=false; b.textContent="Guardar precio"; err.textContent="No se guardó. Revisa la conexión."; } }); };
}
function guardarPrecio(nombre,v){
  return api({accion:"precio",producto:nombre,precio:v.toFixed(2)}).then(r=>{ if(!r.ok){ toast("⚠️ "+r.error); return false; }
    const p=(D.productos||[]).find(x=>x.nombre==nombre); if(p) p.precio=r.precio; toast("✅ Precio en el menú: $"+r.precio.replace(".",",")); return true; }).catch(()=>false);
}
function receta(prod,items){
  const inv={}; (D.insumos||[]).forEach(i=>inv[i.insumo.toLowerCase()]=i);
  const I=x=>inv[String(x||"").toLowerCase()];
  const pl=(D.productos||[]).find(x=>x.nombre==prod)||{}, precio0=String(pl.precio||"");
  let modo=modoDe(items);
  // Filas en lo que escribe el encargado (uq + uu). Recetas viejas (sin unidad escrita) se muestran en g/ml si el insumo es kg/L.
  let filas=(items||[]).map(x=>{ const i=I(x.insumo); if(x.uu) return {insumo:x.insumo,uq:numIn(x.uq),uu:x.uu};
    const u=i&&UB(i.unidad); if(u) return {insumo:x.insumo,uq:numIn(x.cantidad*u.f),uu:u.b};
    return {insumo:x.insumo,uq:numIn(x.cantidad),uu:i?i.unidad:""}; });
  const opts=sel=>`<option value="">Elige el insumo…</option>`+(D.insumos||[]).slice().sort((a,b)=>a.insumo.localeCompare(b.insumo,"es")).map(i=>`<option ${i.insumo==sel?"selected":""} value="${esc(i.insumo)}">${esc(i.insumo)} (${esc(i.unidad)})${i.costo===""||i.costo==null?" · sin costo":""}</option>`).join("");
  const m=modal(`<h3>🍱 ${esc(prod)}</h3><p>¿Qué descuenta del inventario cada vez que la caja aprueba <b>1 unidad</b>?</p>
    <div class="modo"><button class="b3d vino" data-mo="nada">Nada</button><button class="b3d vino" data-mo="propio">Stock propio</button><button class="b3d vino" data-mo="receta">Receta</button></div>
    <div id="r-cuerpo"></div>
    <div class="r-pr"><label for="r-precio">Precio de venta en el menú ($)</label><div class="mon"><b class="sim">$</b><input id="r-precio" type="text" inputmode="decimal" autocomplete="off" value="${esc(precio0.replace(".",","))}"></div></div>
    <div class="fija"><div class="r-tot" id="r-tot"></div>
      <div class="aviso-m" id="r-err"></div>
      <div class="acc" style="margin-top:6px"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="r-ok">Guardar</button></div></div>`);
  m.onclick=null; m.querySelector(".hoja").classList.add("ancha","rec-h");
  const linea=f=>{ const i=I(f.insumo), q=nq(f.uq);
    if(!f.insumo) return `<span class="gris">Elige un insumo</span>`;
    if(!(q>0)) return `<span class="gris">Escribe la cantidad</span>`;
    const qi=aInsumo(q,f.uu,i), conv=(f.uu&&i&&f.uu!=i.unidad)?`= ${esc(fmt(Math.round(qi*1e6)/1e6))} ${esc(i.unidad)} · `:"";
    if(!i||i.costo===""||i.costo==null) return conv+`<span class="sc">⚠ sin costo (no tiene compras)</span>`;
    return conv+`<b>${esc(mon(qi*Number(i.costo),i.moneda||"Bs"))}</b> <span class="gris">(${esc(mon(i.costo,i.moneda||"Bs"))}/${esc(i.unidad)})</span>`; };
  const itemsAhora=()=>modo=="nada"?[]:modo=="propio"?filas.slice(0,1).filter(f=>f.insumo).map(f=>({insumo:f.insumo,cantidad:1})):
    filas.filter(f=>f.insumo&&nq(f.uq)>0).map(f=>({insumo:f.insumo,cantidad:aInsumo(nq(f.uq),f.uu,I(f.insumo)),uq:nq(f.uq),uu:f.uu}));
  function total(){
    const it=itemsAhora(), c=costoPlato(it), pr=nq(m.querySelector("#r-precio").value), mg=it.length?margenTxt(c,pr):null, t=tasaActiva().v;
    m.querySelector("#r-tot").innerHTML=!it.length?`<div class="rt-n"><span>Costo del plato</span><b class="gris">—</b></div>`:
      `<div class="rt-n"><span>Costo del plato</span><b>${esc(Object.keys(c.tot).length?porMoneda(c.tot):"sin costo")}</b></div>`+
      (c.sin.length?`<div class="sc" style="font-size:.8rem">⚠ Sin costo: ${c.sin.map(esc).join(", ")}</div>`:"")+
      (mg?`<div class="rt-m">${mg.html}</div>`:!t?`<div class="rt-m gris">Precio ${pr>0?esc(usd(pr)):"—"} en $ · sin tasa no se calcula margen</div>`:"");
  }
  function dibujar(){
    m.querySelectorAll("[data-mo]").forEach(b=>{ b.className="b3d "+(b.dataset.mo==modo?"":"vino"); });
    const c=m.querySelector("#r-cuerpo");
    if(modo=="nada"){ c.innerHTML=`<p>Este producto no descuenta nada.</p>`; total(); return; }
    if(modo=="propio"){ c.innerHTML=`<label>Producto en inventario</label><select id="r-p">${opts(filas[0]&&filas[0].insumo)}</select><p style="margin-top:6px">Se descuenta 1 por cada unidad vendida (refrescos, galletas…).</p>`;
      m.querySelector("#r-p").onchange=e=>{ const i=I(e.target.value); filas=[{insumo:e.target.value,uq:"1",uu:i?i.unidad:""}]; total(); }; total(); return; }
    if(!filas.length) filas=[{insumo:"",uq:"",uu:"g"}];
    c.innerHTML=`<label>Insumos para 1 unidad</label>`+filas.map((f,k)=>{ const i=I(f.insumo), us=unidadesDe(i);
      if(us.indexOf(f.uu)<0) f.uu=us[0];
      return `<div class="rf"><div class="rf-1"><span class="rf-n">${k+1}</span><select data-k="${k}">${opts(f.insumo)}</select><button class="rf-del" data-del="${k}" aria-label="Quitar">🗑</button></div>
      <div class="rf-2"><input data-q="${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="Cantidad" value="${esc(f.uq)}">
      <div class="seg">${us.map(u=>`<button data-u="${k}" data-uu="${esc(u)}" class="${u==f.uu?"on":""}">${esc(u)}</button>`).join("")}</div></div>
      <div class="rf-3" id="rl-${k}">${linea(f)}</div></div>`; }).join("")+
      `<button class="b3d vino r-mas" id="r-mas">＋ Agregar insumo</button>`;
    c.querySelectorAll("[data-k]").forEach(s=>s.onchange=()=>{ const f=filas[s.dataset.k]; f.insumo=s.value; f.uu=unidadesDe(I(f.insumo))[0]; dibujar(); });
    c.querySelectorAll("[data-q]").forEach(s=>s.oninput=()=>{ const k=s.dataset.q; filas[k].uq=s.value; m.querySelector("#rl-"+k).innerHTML=linea(filas[k]); total(); });
    c.querySelectorAll("[data-u]").forEach(s=>s.onclick=()=>{ filas[s.dataset.u].uu=s.dataset.uu; dibujar(); });
    c.querySelectorAll("[data-del]").forEach(s=>s.onclick=()=>{ filas.splice(s.dataset.del,1); dibujar(); });
    m.querySelector("#r-mas").onclick=()=>{ filas.push({insumo:"",uq:"",uu:"g"}); dibujar(); const s=c.querySelectorAll("select"); s[s.length-1].focus(); };
    total();
  }
  m.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{ if(b.dataset.mo!=modo){ modo=b.dataset.mo; if(modo=="propio") filas=filas.slice(0,1).map(f=>({insumo:f.insumo,uq:"1",uu:(I(f.insumo)||{}).unidad||""})); } dibujar(); });
  m.querySelector("#r-precio").oninput=total;
  dibujar();
  m.querySelector("#r-ok").onclick=()=>{
    const err=m.querySelector("#r-err"); err.textContent="";
    if(modo=="receta"){ const mal=filas.find(f=>f.insumo&&!(nq(f.uq)>0)); if(mal){ err.textContent="Falta la cantidad de «"+mal.insumo+"»"; return; }
      const sinI=filas.find(f=>!f.insumo&&String(f.uq).trim()); if(sinI){ err.textContent="Elige el insumo de la fila con "+sinI.uq+" "+sinI.uu; return; } }
    const it=itemsAhora();
    if(modo!="nada"&&!it.length){err.textContent="Elige al menos un insumo";return;}
    const pr=m.querySelector("#r-precio").value.trim(), prN=nq(pr), cambiaPr=pr!==""&&prN>0&&Math.abs(prN-nq(precio0))>0.0001;
    if(pr!==""&&!(prN>0)){ err.textContent="Revisa el precio de venta"; return; }
    const b=m.querySelector("#r-ok"); b.disabled=true; b.textContent="Guardando…";
    const send=it.map(x=>x.uu&&modo=="receta"?{insumo:x.insumo,uq:x.uq,uu:x.uu}:{insumo:x.insumo,cantidad:x.cantidad});
    api({accion:"receta",producto:prod,items:JSON.stringify(send)}).then(r=>{ if(!r.ok){err.textContent=r.error;b.disabled=false;b.textContent="Guardar";return;}
      return (cambiaPr?guardarPrecio(prod,prN):Promise.resolve(true)).then(()=>{ m.remove(); toast("✅ Receta guardada"+(cambiaPr?" y precio actualizado":"")); cargar(); }); })
      .catch(()=>{err.textContent="Sin conexión";b.disabled=false;b.textContent="Guardar";});
  };
}

/* ---------- escanear ticket / factura ---------- */
// Foto → se achica en el teléfono (máx. 1600 px, JPEG) → el sistema la lee (OCR de Google Drive) → pantalla de revisión.
function comprimir(file,max,cal){ return new Promise((ok,mal)=>{ const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{ const w=img.naturalWidth, h=img.naturalHeight, k=Math.min(1,(max||1600)/Math.max(w,h)); const c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(w*k)); c.height=Math.max(1,Math.round(h*k)); const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height);
    x.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url); let d=""; try{ d=c.toDataURL("image/jpeg",cal||0.8); }catch(e){} c.width=c.height=0; d?ok(d):mal(new Error("No se pudo preparar la foto")); };
  img.onerror=()=>{ URL.revokeObjectURL(url); mal(new Error("No se pudo abrir la foto")); }; img.src=url; }); }
const sinAc=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const RUIDO=/\b(kg|kgs|k|kilo|kilos|gr|grs|g|lt|lts|l|ml|cc|und|un|unid|unidad|pza|paq|x|e|g16|bs)\b|\b\d+([.,]\d+)?\s*(kg|gr|g|lt|l|ml)?\b/g;
function nombreLimpio(n){ const t=sinAc(n).replace(RUIDO," ").replace(/\s+/g," ").trim(); return t?t[0].toUpperCase()+t.slice(1):String(n||"").trim(); }
// ¿A qué insumo corresponde? 1) compras anteriores, 2) nombre del insumo dentro del nombre del ticket, 3) primera palabra.
function adivinar(nombre){
  const I=D.insumos||[], k=sinAc(nombre), al=(D.alias||{})[k];
  if(al&&I.some(i=>i.insumo==al)) return al;
  const pal=sinAc(nombre).replace(RUIDO," ").split(" ").filter(Boolean), sing=w=>w.replace(/(es|s)$/,"");
  let mejor=null, pts=0;
  I.forEach(i=>{ const ws=sinAc(i.insumo).split(" ").filter(Boolean); if(!ws.length) return;
    const n=ws.filter(w=>pal.some(p=>p==w||sing(p)==sing(w))).length;
    const v=n==ws.length?10+n:(n&&sing(ws[0])==sing(pal[0]||"")?5+n:0); if(v>pts){pts=v;mejor=i.insumo;} });
  return mejor||"";
}
function convertir(cant,de,a){ de=String(de||"").toLowerCase(); a=String(a||"").toLowerCase();
  if(de=="kg"&&a=="g") return cant*1000; if(de=="g"&&a=="kg") return cant/1000; if(de=="l"&&a=="ml") return cant*1000; if(de=="ml"&&a=="l") return cant/1000; return cant; }
function escanear(file){
  const m=modal(`<div class="cargando"><div class="rueda"></div><h3>📷 Leyendo el ticket…</h3><p id="esc-p">Preparando la foto</p></div><div class="aviso-m" id="esc-err"></div><div class="acc" id="esc-acc" style="display:none"><button class="b3d vino" data-x>Cerrar</button><button class="b3d verde" id="esc-otra">📷 Tomar otra</button></div>`);
  m.onclick=null;
  const fallo=t=>{ m.querySelector(".cargando").style.display="none"; m.querySelector("#esc-err").textContent=t; m.querySelector("#esc-acc").style.display="grid";
    m.querySelector("#esc-otra").onclick=()=>{ m.remove(); $("foto").click(); }; };
  comprimir(file,1600,0.8).then(img=>{
    m.querySelector("#esc-p").textContent="Leyendo los productos (unos segundos)…";
    return apiPost({accion:"ocr",img:img,mime:"image/jpeg"},120000);
  }).then(r=>{
    if(!r.ok){ if(r.error=="PIN"){ m.remove(); PIN="";localStorage.removeItem("pin_encargado");login("PIN incorrecto"); return; } fallo("⚠️ "+r.error); return; }
    m.remove(); revisar(r.ticket||{lineas:[]},r.texto||"");
  }).catch(e=>fallo(e&&e.name=="AbortError"?"Tardó demasiado. Revisa la señal e intenta de nuevo.":"🔴 "+(e&&e.message&&!/fetch/i.test(e.message)?e.message:"Sin conexión. Intenta de nuevo.")));
}
function revisar(t,texto){
  const I=D.insumos||[];
  let MON=t.moneda||"Bs";
  let L=(t.lineas||[]).map(l=>{ const ins=adivinar(l.nombre), i=I.find(x=>x.insumo==ins);
    return {nombre:l.nombre, insumo:ins||"__nuevo", nuevoN:nombreLimpio(l.nombre), nuevoU:l.unidad=="unidad"?"unidad":l.unidad, cat:"Cocina",
      cantidad:i?Math.round(convertir(l.cantidad,l.unidad,i.unidad)*1000)/1000:l.cantidad, montoTxt:l.montoTxt||"", on:true}; });
  const hoy=new Date().toLocaleDateString("en-CA",{timeZone:"America/Caracas"});
  const m=modal(`<h3>🧾 Revisa la compra</h3><p>Corrige lo que el sistema leyó mal. Los montos se guardan <b>tal cual el ticket</b>.</p>
    <div class="cab-t"><div><label>Comercio</label><input id="t-com" value="${esc(t.comercio||"")}" placeholder="Supermercado"></div>
    <div><label>N.º factura</label><input id="t-doc" value="${esc(t.documento||"")}" placeholder="Opcional"></div>
    <div><label>Fecha del ticket</label><input id="t-fec" type="date" value="${esc(t.fecha||hoy)}"></div>
    <div><label>Moneda</label><select id="t-mon">${["Bs","$","€"].map(x=>`<option ${x==MON?"selected":""}>${x}</option>`).join("")}</select></div></div>
    <label>Total del ticket</label><div class="mon"><b class="sim">${esc(MON)}</b><input id="t-tot" inputmode="decimal" value="${esc(t.totalTxt||"")}" placeholder="Ej: 2.598,54"></div>
    <div id="t-lin"></div>
    <button class="b3d vino" id="t-mas" style="width:100%;margin-top:10px">＋ Agregar línea</button>
    <div class="res-t" id="t-res"></div>
    ${texto?`<details class="ocr"><summary>Ver el texto que se leyó</summary><pre>${esc(texto)}</pre></details>`:""}
    <div class="aviso-m" id="t-err"></div>
    <div class="fija"><div class="acc" style="margin-top:0"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="t-ok">➕ Sumar al inventario</button></div></div>`);
  m.onclick=null; m.querySelector(".hoja").classList.add("ancha");
  const opts=sel=>`<option value="">— Elige el insumo —</option><option value="__nuevo" ${sel=="__nuevo"?"selected":""}>➕ Crear insumo nuevo</option>`+
    I.map(i=>`<option ${i.insumo==sel?"selected":""} value="${esc(i.insumo)}">${esc(i.insumo)} (${esc(i.unidad)})</option>`).join("");
  const uDe=l=>{ if(l.insumo=="__nuevo") return l.nuevoU||"unidad"; const i=I.find(x=>x.insumo==l.insumo); return i?i.unidad:""; };
  function resumen(){
    const s=L.filter(l=>l.on).reduce((a,l)=>{ const v=numVE(l.montoTxt); return a+(isNaN(v)?0:v); },0), tot=numVE(m.querySelector("#t-tot").value);
    const n=L.filter(l=>l.on).length;
    m.querySelector("#t-res").innerHTML=`<b>${n}</b> línea(s) para sumar · Suma de líneas: <b>${esc(mon(s,MON))}</b>`+
      (!isNaN(tot)?`<br>Total del ticket: <b>${esc(MON+" "+m.querySelector("#t-tot").value.trim())}</b>${Math.abs(tot-s)>0.009?` <span style="color:var(--txt-3)">(la diferencia suele ser IVA o productos que quitaste)</span>`:" ✓"}`:"");
  }
  function dibujar(){
    const c=m.querySelector("#t-lin");
    c.innerHTML=L.map((l,k)=>`<div class="lt ${l.on?"":"fuera"}"><div class="lt-top"><span>${l.nombre?"En el ticket: <b>"+esc(l.nombre)+"</b>":"Línea agregada a mano"}</span>
      <button data-on="${k}">${l.on?"🗑 Quitar":"↩ Incluir"}</button></div>
      ${l.on?`<label>Insumo</label><select data-i="${k}">${opts(l.insumo)}</select>
      ${l.insumo=="__nuevo"?`<div class="fila3"><div><label>Nombre nuevo</label><input data-nn="${k}" value="${esc(l.nuevoN)}"></div>
        <div><label>Unidad</label><select data-nu="${k}">${["kg","g","L","unidad","und","paquete"].map(u=>`<option ${u==l.nuevoU?"selected":""}>${u}</option>`).join("")}</select></div></div>`:""}
      <div class="fila3"><div><label>Cantidad</label><input data-q="${k}" type="number" inputmode="decimal" min="0" step="any" value="${l.cantidad}"><div class="u-et">${esc(uDe(l))}</div></div>
      <div><label>Monto</label><div class="mon"><b class="sim">${esc(MON)}</b><input data-mt="${k}" inputmode="decimal" value="${esc(l.montoTxt)}" placeholder="0,00"></div></div></div>`:""}</div>`).join("")||`<p style="margin-top:10px">No se encontraron productos. Agrégalos a mano o toma otra foto.</p>`;
    c.querySelectorAll("[data-on]").forEach(b=>b.onclick=()=>{ const l=L[b.dataset.on]; l.on=!l.on; dibujar(); });
    c.querySelectorAll("[data-i]").forEach(s=>s.onchange=()=>{ const l=L[s.dataset.i], antes=uDe(l); l.insumo=s.value; const u=uDe(l);
      if(antes&&u&&antes!=u) l.cantidad=Math.round(convertir(Number(l.cantidad)||0,antes,u)*1000)/1000; dibujar(); });
    c.querySelectorAll("[data-nn]").forEach(s=>s.oninput=()=>L[s.dataset.nn].nuevoN=s.value);
    c.querySelectorAll("[data-nu]").forEach(s=>s.onchange=()=>{ L[s.dataset.nu].nuevoU=s.value; dibujar(); });
    c.querySelectorAll("[data-q]").forEach(s=>s.oninput=()=>L[s.dataset.q].cantidad=s.value);
    c.querySelectorAll("[data-mt]").forEach(s=>s.oninput=()=>{ L[s.dataset.mt].montoTxt=s.value; resumen(); });
    resumen();
  }
  m.querySelector("#t-mon").onchange=e=>{ MON=e.target.value; m.querySelectorAll(".sim").forEach(b=>b.textContent=MON); resumen(); };
  m.querySelector("#t-tot").oninput=resumen;
  m.querySelector("#t-mas").onclick=()=>{ L.push({nombre:"",insumo:"",nuevoN:"",nuevoU:"kg",cat:"Cocina",cantidad:"",montoTxt:"",on:true}); dibujar(); };
  dibujar();
  const enviar=forzar=>{
    const err=m.querySelector("#t-err"); err.textContent="";
    const sel=L.filter(l=>l.on);
    if(!sel.length){ err.textContent="No hay líneas para sumar"; return; }
    for(const l of sel){
      if(!l.insumo){ err.textContent="Elige el insumo de «"+(l.nombre||"la línea nueva")+"»"; return; }
      if(l.insumo=="__nuevo"&&!String(l.nuevoN).trim()){ err.textContent="Escribe el nombre del insumo nuevo"; return; }
      if(!(Number(String(l.cantidad).replace(",","."))>0)){ err.textContent="Falta la cantidad de «"+(l.nombre||l.nuevoN||l.insumo)+"»"; return; }
      if(String(l.montoTxt).trim()&&isNaN(numVE(l.montoTxt))){ err.textContent="Revisa el monto de «"+(l.nombre||l.insumo)+"»"; return; }
    }
    const lineas=sel.map(l=>{ const nuevo=l.insumo=="__nuevo", nom=nuevo?String(l.nuevoN).trim():l.insumo;
      const ex=nuevo&&I.find(i=>i.insumo.toLowerCase()==nom.toLowerCase());
      return {insumo:ex?ex.insumo:nom, nuevo:nuevo&&!ex?{unidad:l.nuevoU||"unidad",categoria:l.cat||"Cocina",minimo:0}:null,
        cantidad:String(l.cantidad).replace(",","."), montoTxt:String(l.montoTxt).trim(), nombre:l.nombre}; });
    const compra={comercio:m.querySelector("#t-com").value.trim(),documento:m.querySelector("#t-doc").value.trim(),fecha:m.querySelector("#t-fec").value,
      moneda:MON,totalTxt:m.querySelector("#t-tot").value.trim(),lineas};
    const b=m.querySelector("#t-ok"); b.disabled=true; b.textContent="Sumando…";
    apiPost({accion:"compra",compra,forzar:forzar?1:0},60000).then(r=>{
      b.disabled=false; b.textContent="➕ Sumar al inventario";
      if(!r.ok){ if(r.error=="DUPLICADO"){ if(confirm("Este ticket ya se sumó ("+r.compra+"). ¿Sumarlo otra vez?")) enviar(true); return; } err.textContent=r.error; return; }
      m.remove(); toast("✅ Compra sumada: "+r.lineas+" insumo(s)"); TAB="mov"; MOVT="compra"; cargar();
    }).catch(()=>{ err.textContent="🔴 Sin conexión. Intenta de nuevo."; b.disabled=false; b.textContent="➕ Sumar al inventario"; });
  };
  m.querySelector("#t-ok").onclick=()=>enviar(false);
}
// "1.234,56" → 1234.56 · "48,90" → 48.9 · "48.90" → 48.9
function numVE(t){ let s=String(t==null?"":t).replace(/[^\d.,-]/g,""); if(!s) return NaN;
  if(s.indexOf(",")>=0) s=s.replace(/\./g,"").replace(",","."); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,""); return parseFloat(s); }

/* ---------- arranque ---------- */
function login(msg){ $("login").style.display="flex"; $("login-msg").textContent=msg||""; $("nombre").value=NOMBRE; }
$("entrar").onclick=()=>{ const p=$("pin").value.trim(), n=$("nombre").value.trim(); if(!n){$("login-msg").textContent="Escribe tu nombre";return;} if(!p) return;
  PIN=p; NOMBRE=n; localStorage.setItem("pin_encargado",p); localStorage.setItem("encargado_nombre",n); $("login").style.display="none"; cargar(); };
$("pin").onkeydown=e=>{ if(e.key=="Enter") $("entrar").click(); };
$("salir").onclick=()=>{ PIN=""; localStorage.removeItem("pin_encargado"); login(); };
$("recargar").onclick=()=>cargar();
$("nuevo").onclick=()=>editar(null);
$("q").oninput=e=>{ Q=e.target.value; pintarProd(); };
$("q2").oninput=e=>{ Q2=e.target.value; pintarRec(); };
$("escanear").onclick=()=>$("foto").click();
$("foto").onchange=e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=""; if(f) escanear(f); };
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{ TAB=b.dataset.t; pintar(); });
document.querySelectorAll(".kpi").forEach(b=>b.onclick=()=>{ if(TAB=="rec"){ FILP=b.dataset.ir=="agotado"?"agot":"todos"; CATP="Todos"; pintar(); return; } TAB="prod"; FILTRO=b.dataset.ir; CAT="Todas"; pintar(); });
if(!/^https:\/\/script\.google\.com\//.test(API)) $("estado").textContent="⚠️ Falta la URL del sistema en config.js.";
else if(!PIN||!NOMBRE) login(); else cargar();
setInterval(()=>{ if(PIN&&!document.querySelector(".modal")&&document.visibilityState=="visible") cargar(); },60000);
})();
