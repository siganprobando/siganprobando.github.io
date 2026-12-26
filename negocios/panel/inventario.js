// Alo Chinito · Inventario NUEVO (prueba). Pestañas: Almacén · Recetas · Preparar · Ganancias · Turnos.
// Reutiliza login, api()/apiPost(), escaneo de tickets (OCR) y ventanas de la app de inventario actual.
(function(){
const OCULTAR_MOTO_NEGOCIO = true;   // 2026-12-25: oculta los motorizados propios del negocio (solo repartidores generales de Burda de hambre). Poner false para volver a mostrarlos.
const LC=window.LC||{}, API=LC.API||"";
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>{n=Number(n)||0;return (Math.round(n*1000)/1000).toLocaleString("es-VE",{maximumFractionDigits:3});};
const din=n=>(Number(n)||0).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2});
const usd=n=>"$"+din(n);
const mon=(n,m)=>(m||"Bs")+" "+din(n);
// Suma por moneda {Bs:..., $:...} → "Bs 1.234,56 · $ 10,00"
const porMoneda=o=>Object.keys(o).filter(k=>o[k]).map(k=>mon(o[k],k)).join(" · ")||mon(0,"Bs");
// GET con tiempo límite (25 s) y un reintento automático: si el servidor tarda, no se queda pegado en «Guardando…».
// Entra con correo y clave de dueño: la sesión viaja como ds. Si vence, el servidor responde SESION.
const sesMal=r=>{ if(r&&r.error=="SESION") r.error="PIN"; return r; };
const api1=(q,ms)=>{ const ac=window.AbortController?new AbortController():null, t=ac?setTimeout(()=>ac.abort(),ms):0;
  return fetch(API+"?"+new URLSearchParams(Object.assign({app:LC.APP||"lochinito",rol:"encargado",ds:PIN,mesero:NOMBRE},q)),{signal:ac?ac.signal:undefined}).then(r=>r.json()).then(sesMal).finally(()=>clearTimeout(t)); };
const api=q=>/^(compra|mover|preparar)$/.test(q.accion)?api1(q,60000):api1(q,25000).catch(()=>api1(q,40000)); // sin reintento en lo que suma stock
// POST (fotos y compras). Texto plano para que el navegador no pida permiso CORS previo.
const apiPost=(d,ms)=>{ const ac=window.AbortController?new AbortController():null, t=ac?setTimeout(()=>ac.abort(),ms||120000):0;
  return fetch(API+"?app="+encodeURIComponent(LC.APP||"lochinito"),{method:"POST",body:JSON.stringify(Object.assign({ds:PIN,mesero:NOMBRE},d)),signal:ac?ac.signal:undefined})
    .then(r=>r.json()).then(sesMal).finally(()=>clearTimeout(t)); };
window.LCP={api:q=>api(q),apiPost:(d,ms)=>apiPost(d,ms),kpis:x=>kpis(x)}; // para negocio.js (Mi negocio)
function toast(t){let d=$("toast");if(!d){d=document.createElement("div");d.id="toast";document.body.appendChild(d);}d.textContent=t;d.className="on";clearTimeout(d._t);d._t=setTimeout(()=>d.className="",3500);}
const estado=i=>i.cantidad<=0?"agotado":i.cantidad<i.minimo?"bajo":"ok";
const ETQ={ok:"✓ En stock",bajo:"⚠ Bajo mínimo",agotado:"✕ Agotado"};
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
function sumar(o,m,v){ if(v==null||isNaN(v)) return; m=m||"Bs"; o[m]=(o[m]||0)+v; }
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
      .catch(()=>{err.textContent="No respondió el servidor. Toca Guardar otra vez.";b.disabled=false;b.textContent="Guardar";});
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
      if(!r.ok){err.textContent=r.error;b.disabled=false;b.textContent="Guardar";return;} m.remove(); toast("✅ Guardado"); cargar(); }).catch(()=>{err.textContent="No respondió el servidor. Toca Guardar otra vez.";b.disabled=false;b.textContent="Guardar";});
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
  let filasRec=null; const tandas=((typeof PL!=="undefined"&&PL&&PL.platos)||[]).some(z=>z.producto==prod&&z.modo=="tandas");
  const opts=sel=>`<option value="">Elige el insumo…</option>`+(D.insumos||[]).slice().sort((a,b)=>a.insumo.localeCompare(b.insumo,"es")).map(i=>`<option ${i.insumo==sel?"selected":""} value="${esc(i.insumo)}">${esc(i.insumo)} (${esc(i.unidad)})${i.costo===""||i.costo==null?" · sin costo":""}</option>`).join("");
  const m=modal(`<h3>🍱 ${esc(prod)}</h3>${tandas?`<p>🍱 Este plato va <b>por tandas</b>: cuando la caja aprueba 1 unidad se descuenta <b>1 plato listo</b>. Esta receta (para <b>1 plato</b>) se descuenta del almacén cuando la cocina prepara en <b>👨‍🍳 Preparar</b>.</p>`:`<p>¿Qué descuenta del inventario cada vez que la caja aprueba <b>1 unidad</b>?</p>`}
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
  m.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{ if(b.dataset.mo!=modo){ if(modo=="receta") filasRec=filas; modo=b.dataset.mo; if(modo=="propio") filas=filas.slice(0,1).map(f=>({insumo:f.insumo,uq:"1",uu:(I(f.insumo)||{}).unidad||""})); else if(modo=="receta"&&filasRec) filas=filasRec; } dibujar(); });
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
      .catch(()=>{err.textContent="No respondió el servidor. Toca Guardar otra vez.";b.disabled=false;b.textContent="Guardar";});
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
    if(!r.ok){ if(r.error=="PIN"){ m.remove(); PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); return; } fallo("⚠️ "+r.error); return; }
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
      m.remove(); toast("✅ Compra sumada: "+r.lineas+" insumo(s)"); TAB="alm"; ALMV="compras"; cargar();
    }).catch(()=>{ err.textContent="🔴 Sin conexión. Intenta de nuevo."; b.disabled=false; b.textContent="➕ Sumar al inventario"; });
  };
  m.querySelector("#t-ok").onclick=()=>enviar(false);
}
// "1.234,56" → 1234.56 · "48,90" → 48.9 · "48.90" → 48.9
function numVE(t){ let s=String(t==null?"":t).replace(/[^\d.,-]/g,""); if(!s) return NaN;
  if(s.indexOf(",")>=0) s=s.replace(/\./g,"").replace(",","."); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,""); return parseFloat(s); }

let PIN=localStorage.getItem("dueno_s")||"", NOMBRE=localStorage.getItem("dueno_nombre")||"";
let TUR=null, PL=null, CMP=null, GAN=null, GDIAS=7;
let D={insumos:[],recetas:{},productos:[],movimientos:[],alias:{},platos:[],produccion:[]}, TAB="men", ALMV="stock", Q2="";
const hoyVE=()=>new Date().toLocaleDateString("en-CA",{timeZone:"America/Caracas"});
const fDia=f=>{ const d=new Date(String(f).slice(0,10)+"T12:00:00"); return isNaN(d)?String(f):d.toLocaleDateString("es-VE",{weekday:"long",day:"numeric",month:"long"}); };
const N=v=>{ if(typeof v=="number") return v; const n=numVE(v); return isNaN(n)?0:n; };
const bs=n=>"Bs "+din(n);

function cargar(){
  $("estado").textContent="Actualizando…";
  return api({accion:"inventario",todo:1,n:300}).then(r=>{
    if(!r.ok){ if(r.error=="PIN"){ PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); } else $("estado").textContent="⚠️ "+r.error; return; }
    D=r; $("estado").textContent="👤 "+NOMBRE+" · 🟢 actualizado "+new Date().toLocaleTimeString("es-VE",{hour:"2-digit",minute:"2-digit"}); pintar();
    return Promise.all([cargarPlatos(),cargarCompras(),cargarGanancias(),cargarTurnos(),cargarMotosPend()]);
  }).catch(()=>{$("estado").textContent="🔴 Sin conexión";});
}
const cargarPlatos=()=>api({accion:"platos"}).then(r=>{ if(r.ok){ PL=r; if(TAB=="pre"||TAB=="rec") pintar(); } }).catch(()=>{});
const cargarCompras=()=>api({accion:"compras"}).then(r=>{ if(r.ok){ CMP=r.compras||[]; if(TAB=="alm") pintar(); } }).catch(()=>{});
const cargarGanancias=()=>GDIAS=="q"?cargarQuincenas():api({accion:"ganancias",dias:GDIAS}).then(r=>{ if(r.ok){ GAN=r; if(TAB=="gan") pintar(); } }).catch(()=>{});
// Motorizados que Caja pidió registrar: el encargado (dueño) los aprueba aquí (David 2026-12-15).
let MPEND=[];
function cargarMotosPend(){ if(OCULTAR_MOTO_NEGOCIO){ MPEND=[]; const mp=$("moto-pend"); if(mp) mp.innerHTML=""; return Promise.resolve(); } return api({accion:"motopend"}).then(r=>{ if(!r.ok) return; MPEND=r.pendientes||[];
  $("moto-pend").innerHTML=MPEND.length?`<button class="mp-btn" id="mp-abrir">🛵 Aprobar nuevo motorizado (${MPEND.length})</button>`:"";
  const b=$("mp-abrir"); if(b) b.onclick=verMotosPend; }).catch(()=>{}); }
function verMotosPend(){
  const m=modal(`<h3>🛵 Aprobar motorizados</h3><p>Caja pidió registrar a estas personas. Al aprobar, le llega un correo para crear su clave y ya puede entrar a su pantalla de despacho.</p>
    ${MPEND.map(x=>`<div class="mp-c">${x.foto?`<img src="${esc(x.foto)}" alt="" style="width:96px;height:96px;object-fit:cover;border-radius:50%;float:right;margin-left:8px">`:""}<b>${esc(x.nombre)}</b><br>✉️ ${esc(x.email)}<br>📞 ${esc(x.tel||"—")} · 🪪 C.I. ${esc(x.cedula||"—")}<br>🏍️ Placa ${esc(x.placa||"—")}<br><small class="gris">Lo pidió ${esc(x.pidio||"Caja")} · ${esc(x.fecha||"")}</small>
    <div class="mp-b" style="clear:both"><button class="mp-si" data-ap="${esc(x.email)}" data-si="1">✓ Aprobar</button><button class="mp-no" data-ap="${esc(x.email)}" data-si="0">✕ Rechazar</button></div></div>`).join("")}
    <button data-x style="width:100%;margin-top:8px">Cerrar</button>`);
  m.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>{ const si=b.dataset.si=="1";
    if(!si&&!confirm("¿Rechazar esta solicitud?")) return;
    b.disabled=true; b.textContent=si?"Aprobando…":"Rechazando…";
    api({accion:"motoaprobar",email:b.dataset.ap,si:si?1:0}).then(r=>{ if(!r.ok){ alert(r.error); b.disabled=false; b.textContent=si?"✓ Aprobar":"✕ Rechazar"; return; }
      toast(si?"✓ "+r.nombre+" aprobado. Le llegó el correo para crear su clave.":"Solicitud de "+r.nombre+" rechazada");
      m.remove(); cargarMotosPend().then(()=>{ if(MPEND.length) verMotosPend(); }); }).catch(()=>{ alert("Sin conexión"); b.disabled=false; }); });
}
function cargarTurnos(){
  return api({accion:"turnos",dias:31}).then(r=>{ if(!r.ok) return; TUR=r;
    const n=(r.turnos||[]).filter(t=>t.fecha==hoyVE()&&t.lineas.some(l=>l.receta&&l.diferencia>TOL)).length;
    $("t-tur").style.display=n?"inline-block":"none"; $("t-tur").textContent=n;
    if(TAB=="tur") pintarTur(); }).catch(()=>{});
}
function kpis(a){ $("kpis").innerHTML=a.map(([t,v,c])=>`<div class="kpi vidrio ${c||""}"><small>${esc(t)}</small><b>${esc(v)}</b></div>`).join(""); }

const SUBALM=[["stock","Stock","package"],["compras","Compras","receipt"],["mov","Movimientos","mantelpiece_clock"]];
function pintarSubAlm(){ const c=$("sub-alm"); if(!c) return; c.classList.toggle("on",TAB=="alm");
  c.innerHTML=SUBALM.map(([k,t,f])=>`<button class="${ALMV==k?"on":""}" data-sv="${k}"><img src="../comun/i3d/${f}.png" alt="">${t}</button>`).join("");
  c.querySelectorAll("[data-sv]").forEach(b=>b.onclick=()=>{ ALMV=b.dataset.sv; menuLat(false); pintarAlm(); window.scrollTo(0,0); }); }
function menuLat(v){ $("tabs").classList.toggle("abierto",v); $("velo-m").classList.toggle("on",v); }
function pintar(){
  document.querySelectorAll("#tabs>button").forEach(b=>b.classList.toggle("on",b.dataset.t==TAB));
  { const b=document.querySelector('#tabs>button[data-t="'+TAB+'"]'); if(b&&$("menu-act")) $("menu-act").textContent=b.textContent.replace(/\d+$/,"").trim(); }
  pintarSubAlm();
  ["men","pag","neg"].forEach(t=>{ if($("v-"+t)) $("v-"+t).style.display=t==TAB?"block":"none"; });
  ({neg:()=>window.pintarNeg&&pintarNeg(),men:pintarMen,alm:pintarAlm,rec:pintarRec,pre:pintarPre,gan:pintarGan,tur:pintarTur,pag:pintarPag,cor:pintarCor})[TAB]();
}

/* ---------- costo por g / ml / unidad ---------- */
// Insumo en kg → Bs por g; en L → Bs por ml; otro → Bs por su unidad
function costoUnit(i){ if(!i||i.costo===""||i.costo==null) return null; const u=UB(i.unidad), c=Number(i.costo);
  return u?{v:c/u.f,u:u.b,uMayor:i.unidad,vMayor:c}:{v:c,u:i.unidad||"unidad"}; }
const cuTxt=cu=>cu?(cu.m||"Bs")+" "+din4(cu.v)+"/"+cu.u:"sin costo";

/* ---------- 1) Almacén ---------- */
function pintarAlm(){
  const I=D.insumos||[];
  const val=I.reduce((a,i)=>a+(i.costo!==""&&i.costo!=null&&(i.moneda||"Bs")=="Bs"?Math.max(0,i.cantidad)*Number(i.costo):0),0);
  kpis([["Insumos",I.length],["Bajo mínimo",I.filter(i=>estado(i)=="bajo").length,"k-bajo"],["Agotados",I.filter(i=>estado(i)=="agotado").length,"k-agot"],["Valor en stock",bs(val),"k-val"]]);
  $("chips-alm").innerHTML=[["stock","🥕 Stock"],["compras","🧾 Compras"],["mov","🕘 Movimientos"]].map(([k,t])=>`<button class="chip ${ALMV==k?"on":""}" data-v="${k}">${t}</button>`).join("");
  $("chips-alm").innerHTML=`<button class="chip" data-compra><img src="../comun/i3d/writing_hand.png" alt="" style="width:20px;height:20px;vertical-align:-4px"> Agregar compra</button>`;
  pintarSubAlm();
  $("chips-alm").querySelectorAll("[data-compra]").forEach(b=>b.onclick=()=>compraManual(""));
  if(ALMV=="compras") return pintarCompras();
  if(ALMV=="mov") return pintarMov();
  const L=I.slice().sort((a,b)=>({agotado:0,bajo:1,ok:2}[estado(a)]-{agotado:0,bajo:1,ok:2}[estado(b)])||a.insumo.localeCompare(b.insumo,"es"));
  $("alm-cuerpo").innerHTML=`<div class="lista prod">`+L.map(i=>{ const e=estado(i), pc=Math.max(3,Math.min(100,i.minimo>0?i.cantidad/(i.minimo*2)*100:100)), cu=costoUnit(i), u=UB(i.unidad);
    return `<article class="card prod-c ${e}"><div class="p-top"><div><h3>${esc(i.insumo)}</h3><div class="p-meta"><span class="badge ${e}">${ETQ[e]}</span><span class="badge info">${esc(i.categoria||"General")}</span></div></div>
      <div class="p-stock"><b>${fmt(i.cantidad)}</b><span>${esc(i.unidad)}${u&&u.f>1?" · "+fmt(i.cantidad*u.f)+" "+u.b:""}</span></div></div>
      <div class="p-bar"><i style="width:${pc}%"></i></div>
      <div class="cu">${cu?`<span>Costo: <b>${esc(mon(i.costo,i.moneda||"Bs"))}</b>/${esc(i.unidad)}</span>${u?`<span>= <b>${esc((i.moneda||"Bs")+" "+din4(cu.v))}</b>/${esc(u.b)}</span>`:""}`:`<span>Sin costo · registra una compra</span>`}<span>Mínimo: <b>${fmt(i.minimo)}</b> ${esc(i.unidad)}</span></div>
      ${i.ultimaCompra?`<div class="p-sub" style="margin-top:6px"><span>🧾 ${esc(i.ultimaCompra)}</span></div>`:""}
      <div class="p-bts"><button class="b3d verde" data-c="${esc(i.insumo)}">🛒 Compra</button><button class="b3d rojo" data-m="salida" data-i="${esc(i.insumo)}">－ Salida</button>
      <button class="b3d" data-m="ajuste" data-i="${esc(i.insumo)}">⚖ Conteo</button><button class="b3d vino" data-e="${esc(i.insumo)}" title="Editar">✏️</button></div></article>`; }).join("")+`</div>`;
  const c=$("alm-cuerpo");
  c.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>compraManual(b.dataset.c));
  c.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>mover(b.dataset.i,b.dataset.m));
  c.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>editar(b.dataset.e));
}
// "2 kg Arroz PRUEBA = Bs 1.800,00" → costo por g
function lineaCompra(t){ const m=String(t).match(/^\s*([\d.,]+)\s+(\S+)\s+(.+?)\s*=\s*(\S+)\s*([\d.,]+)\s*$/); if(!m) return esc(t);
  const q=numVE(m[1]), u=m[2], monto=numVE(m[5]), b=UB(u); let x="";
  if(q>0&&monto>=0){ x=b?` <span class="gris">· ${esc(m[4]+" "+din4(monto/(q*b.f)))}/${esc(b.b)}</span>`:` <span class="gris">· ${esc(m[4]+" "+din4(monto/q))}/${esc(u)}</span>`; }
  return `<b>${esc(m[1]+" "+u)}</b> ${esc(m[3])} = <b style="color:#ffd76a">${esc(m[4]+" "+m[5])}</b>${x}`; }
function pintarCompras(){
  const c=$("alm-cuerpo");
  if(!CMP){ c.innerHTML=`<div class="vacio vidrio">Cargando compras…</div>`; return; }
  c.innerHTML=`<div class="lista">`+(CMP.map(p=>`<div class="card" style="padding:11px 14px"><div class="p-top"><div><h3 style="font-size:1rem">🧾 ${esc(p.Comercio||"Compra")}</h3><small class="gris">${esc(String(p["Fecha ticket"]||p.Fecha).split("-").reverse().join("/"))} · ${esc(p.Hora||"")}${p["Quién"]?" · 👤 "+esc(p["Quién"]):""}${p.Documento?" · N.º "+esc(p.Documento):""}</small></div>
    <div class="c-q" style="font-weight:800;color:#ffd76a;white-space:nowrap">${esc((p.Moneda||"Bs")+" "+din(numVE(p["Total ticket"]||p["Suma líneas"])))}</div></div>
    <div class="hoy-l" style="margin-top:6px">${String(p["Líneas"]||"").split(/\s*[·;\n]\s*(?=[\d])/).filter(Boolean).map(lineaCompra).join("<br>")}</div></div>`).join("")||`<div class="vacio vidrio">Todavía no hay compras registradas.</div>`)+`</div>`;
}
function pintarMov(){
  const L=(D.movimientos||[]).slice(0,150);
  $("alm-cuerpo").innerHTML=`<div class="lista">`+(L.map(m=>{ const q=Number(String(m.Cantidad).replace(",","."))||0, neg=["venta","salida","preparar"].includes(m.Tipo)||((m.Tipo=="ajuste"||m.Tipo=="turno")&&q<0);
    return `<div class="card mov"><div class="m-h">${esc(String(m.Fecha).slice(5).split("-").reverse().join("/"))}<br><b>${esc(m.Hora)}</b></div>
      <div class="m-i"><b>${esc(m.Insumo)}</b> <span class="badge ${esc(m.Tipo)}">${esc({compra:"Compra",turno:"Turno",preparar:"Preparado"}[m.Tipo]||m.Tipo)}</span></div>
      <div class="m-q ${neg?"neg":"pos"}">${neg?"−":"+"}${fmt(Math.abs(q))}<br><small style="font-weight:600;color:var(--txt-3)">queda ${esc(m.Queda)}</small></div>
      ${m.Monto?`<div class="m-bs">${esc((m.Moneda||"Bs")+" "+m.Monto)}</div>`:""}<div class="m-n">${m["Quién"]?"👤 "+esc(m["Quién"])+" · ":""}${esc(m.Nota||"")}</div></div>`; }).join("")||`<div class="vacio vidrio">Sin movimientos.</div>`)+`</div>`;
}
// Compra a mano: insumo, cantidad + unidad, costo total en Bs → costo por g/ml/unidad en vivo → accion compra (POST)
function compraManual(nombre){
  const I=(D.insumos||[]).slice().sort((a,b)=>a.insumo.localeCompare(b.insumo,"es"));
  let ins=nombre||"", nuevoU="kg", uu="";
  const m=modal(`<h3>✍️ Compra a mano</h3><p>Escribe lo que compraste y cuánto pagaste <b>en total</b> (Bs). Se suma al stock y actualiza el costo.</p>
    <label>Insumo</label><select id="cm-i"><option value="">— Elige el insumo —</option><option value="__nuevo">➕ Insumo nuevo</option>${I.map(i=>`<option value="${esc(i.insumo)}" ${i.insumo==ins?"selected":""}>${esc(i.insumo)} (${esc(i.unidad)})</option>`).join("")}</select>
    <div id="cm-nuevo" style="display:none"><label>Nombre del insumo nuevo</label><input id="cm-nn" placeholder="Ej: Cebolla"></div>
    <label>Cantidad</label><div class="rf-2" style="margin-top:0"><input id="cm-q" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej: 2"><div class="seg" id="cm-u"></div></div>
    <label>Costo total (Bs)</label><div class="mon"><b class="sim">Bs</b><input id="cm-bs" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej: 1.800,00"></div>
    <div class="fila2"><div><label>Comercio</label><input id="cm-com" placeholder="Opcional"></div><div><label>Fecha</label><input id="cm-f" type="date" value="${hoyVE()}"></div></div>
    <div class="prev" id="cm-prev">Escribe cantidad y costo</div><div class="aviso-m" id="cm-err"></div>
    <div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="cm-ok">➕ Sumar compra</button></div>`);
  const sel=m.querySelector("#cm-i"), Iq=()=>I.find(i=>i.insumo==ins);
  const unidades=()=>ins=="__nuevo"?["kg","g","L","ml","unidad"]:unidadesDe(Iq());
  function dibU(){ const us=unidades(); if(us.indexOf(uu)<0) uu=ins=="__nuevo"?nuevoU:(Iq()?Iq().unidad:us[0]); if(us.indexOf(uu)<0) uu=us[0];
    if(!ins){ m.querySelector("#cm-u").innerHTML=""; return; }
    // para kg/L ofrecer también la unidad grande
    const lista=ins=="__nuevo"?us:(UB((Iq()||{}).unidad)?(UB(Iq().unidad).b=="g"?["kg","g"]:["L","ml"]):us);
    m.querySelector("#cm-u").innerHTML=lista.map(u=>`<button data-u="${esc(u)}" class="${u==uu?"on":""}">${esc(u)}</button>`).join("");
    m.querySelectorAll("#cm-u [data-u]").forEach(b=>b.onclick=()=>{ uu=b.dataset.u; if(ins=="__nuevo") nuevoU=uu; dibU(); vivo(); }); }
  function vivo(){ const q=nq(m.querySelector("#cm-q").value), t=nq(m.querySelector("#cm-bs").value), p=m.querySelector("#cm-prev");
    if(!(q>0)||!(t>=0)||isNaN(t)){ p.innerHTML="Escribe cantidad y costo"; return; }
    const b=UB(uu); let h;
    if(b){ const base=q*b.f; h=`Costo por ${b.b}: <b>Bs ${esc(din4(t/base))}</b> · por ${b.b=="g"?"kg":"L"}: <b>Bs ${esc(din(t/base*1000))}</b>`; }
    else h=`Costo por ${esc(uu||"unidad")}: <b>Bs ${esc(din4(t/q))}</b>`;
    const i=Iq(); if(i&&i.costo!==""&&i.costo!=null){ const cu=costoUnit(i); h+=`<br><span class="gris">Antes: Bs ${esc(din4(cu.v))}/${esc(cu.u)} · el sistema calcula el costo promedio</span>`; }
    p.innerHTML=h; }
  sel.onchange=()=>{ ins=sel.value; uu=""; m.querySelector("#cm-nuevo").style.display=ins=="__nuevo"?"":"none"; dibU(); vivo(); };
  m.querySelector("#cm-q").oninput=vivo; m.querySelector("#cm-bs").oninput=vivo;
  dibU(); setTimeout(()=>(ins?m.querySelector("#cm-q"):sel).focus(),50);
  m.querySelector("#cm-ok").onclick=()=>{
    const err=m.querySelector("#cm-err"), q=nq(m.querySelector("#cm-q").value), t=nq(m.querySelector("#cm-bs").value); err.textContent="";
    if(!ins){ err.textContent="Elige el insumo"; return; }
    const nn=m.querySelector("#cm-nn").value.trim();
    if(ins=="__nuevo"&&!nn){ err.textContent="Escribe el nombre del insumo nuevo"; return; }
    if(!(q>0)){ err.textContent="Escribe la cantidad"; return; }
    if(isNaN(t)||t<0){ err.textContent="Escribe el costo total en Bs"; return; }
    const ex=ins=="__nuevo"&&I.find(i=>i.insumo.toLowerCase()==nn.toLowerCase());
    const i=ex||Iq(), nombreI=ex?ex.insumo:ins=="__nuevo"?nn:ins;
    const cant=i?aInsumo(q,uu,i):q;
    const linea={insumo:nombreI,nuevo:!i?{unidad:uu||"unidad",categoria:"Cocina",minimo:0}:null,cantidad:String(Math.round(cant*1e6)/1e6),montoTxt:din(t),nombre:""};
    const compra={comercio:m.querySelector("#cm-com").value.trim(),documento:"",fecha:m.querySelector("#cm-f").value||hoyVE(),moneda:"Bs",totalTxt:din(t),lineas:[linea]};
    const b=m.querySelector("#cm-ok"); b.disabled=true; b.textContent="Sumando…";
    const enviar=forzar=>apiPost({accion:"compra",compra,forzar:forzar?1:0},60000).then(r=>{
      if(!r.ok){ if(r.error=="DUPLICADO"&&confirm("Parece repetida ("+r.compra+"). ¿Sumarla otra vez?")) return enviar(true); err.textContent=r.error||"No se guardó"; b.disabled=false; b.textContent="➕ Sumar compra"; return; }
      m.remove(); toast("✅ Compra sumada"); ALMV="compras"; cargar(); })
      .catch(()=>{ err.textContent="🔴 Sin conexión. Intenta de nuevo."; b.disabled=false; b.textContent="➕ Sumar compra"; });
    enviar(false);
  };
}

/* ---------- 2) Recetas ---------- */
// Desglose: 150 g × Bs 0,90/g = Bs 135,00
function desglose(items){
  const inv={}; (D.insumos||[]).forEach(i=>inv[i.insumo.toLowerCase()]=i);
  return (items||[]).map(x=>{ const i=inv[String(x.insumo).toLowerCase()], cu=costoUnit(i), mo=(i&&i.moneda)||"Bs";
    let q=Number(x.cantidad)||0, u=i?i.unidad:"", qb=q, ub=u; const b=i&&UB(i.unidad);
    if(x.uu){ ub=x.uu; qb=Number(x.uq); } else if(b){ qb=q*b.f; ub=b.b; }
    const ubB=UB(ub), cuEsc=cu&&ubB&&b&&ubB.b==b.b?Number(i.costo)/b.f*ubB.f:cu?cu.v:null;
    const c=cu?q*Number(i.costo):null;
    return {insumo:x.insumo,txt:fmt(qb)+" "+ub,cu:cuEsc==null?null:mo+" "+din4(cuEsc)+"/"+ub,c,m:mo}; });
}
function ganancia(costoBs,pr){ const t=tasaActiva().v; if(!t||!(pr>0)||costoBs==null) return null; const cu=costoBs/t, g=pr-cu; return {t,cu,g,gbs:g*t,p:Math.round(g/pr*100)}; }
function pintarRec(){
  const P=platos(), q=Q2.toLowerCase(), conR=P.filter(p=>p.items.length);
  const L=P.filter(p=>!q||p.nombre.toLowerCase().includes(q)).sort((a,b)=>(b.items.length>0)-(a.items.length>0)||a.nombre.localeCompare(b.nombre,"es"));
  let sumG=0,nG=0; conR.forEach(p=>{ const c=costoPlato(p.items), g=c.sin.length?null:ganancia(c.tot.Bs,nq(p.precio)); if(g){sumG+=g.p;nG++;} });
  kpis([["Platos",P.length],["Con receta",conR.length],["Sin receta",P.length-conR.length,"k-bajo"],["Ganancia prom.",nG?Math.round(sumG/nG)+"%":"—","k-val"]]);
  pintarTasaBar();
  $("l-rec").innerHTML=L.map(p=>{ const c=costoPlato(p.items), cb=c.tot.Bs, pr=nq(p.precio), g=!c.sin.length&&cb!=null?ganancia(cb,pr):null, t=tasaActiva().v;
    const dl=desglose(p.items);
    return `<article class="card rec-c"><div class="rec-top"><div><h3>${esc(p.nombre)}</h3><div class="p-meta"><span class="badge info">${esc(p.cat||"Menú")}</span>${p.disponible===false?`<span class="badge agotado">No visible en el menú</span>`:""}</div></div>
      <button class="b3d vino" data-r="${esc(p.nombre)}">✏️ Receta</button></div>
      ${p.items.length?`<div class="rl">${dl.map(z=>`<div>${esc(z.txt)} <b>${esc(z.insumo)}</b><small>${z.cu?"× "+esc(z.cu):`<span class="sc">⚠ sin costo: registra una compra</span>`}</small></div><div class="r-c">${z.c==null?"—":esc(mon(z.c,z.m))}</div>`).join("")}</div>`:`<div class="rec-l">Sin receta: toca <b>✏️ Receta</b> para poner los insumos en g, ml o unidades.</div>`}
      <div class="big3"><div class="c-bs"><small>Costo plato</small><b>${p.items.length?esc(Object.keys(c.tot).length?porMoneda(c.tot):"sin costo"):"—"}</b><em>${cb!=null&&t?"≈ "+esc(usd(cb/t)):c.sin.length?"⚠ "+c.sin.length+" sin costo":"&nbsp;"}</em></div>
        <button class="c-us" data-pr="${esc(p.nombre)}"><small>Precio venta ✏️</small><b>${esc(precioTxt(p.precio))}</b><em>${pr>0&&t?"≈ "+esc(bs(pr*t)):"en el menú"}</em></button>
        <div><small>Ganancia</small>${g?`<b class="${g.g>=0?"mg-ok":"mg-no"}">${esc(usd(g.g))}</b><em>${esc(bs(g.gbs))} · <b class="${g.g>=0?"mg-ok":"mg-no"}" style="display:inline;font-size:.8rem">${g.p}%</b></em>`:`<b class="gris">—</b><em>${!t?"falta tasa":!p.items.length?"sin receta":c.sin.length?"falta costo":"sin precio"}</em>`}</div></div></article>`; }).join("")||`<div class="vacio vidrio">No hay platos.</div>`;
  $("l-rec").querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ const p=P.find(x=>x.nombre==b.dataset.r); receta(b.dataset.r,p?p.items:[]); });
  $("l-rec").querySelectorAll("[data-pr]").forEach(b=>b.onclick=()=>precio(b.dataset.pr));
}

/* ---------- 3) Preparar ---------- */
function pintarPre(){
  if(!PL){ $("l-pre").innerHTML=`<div class="vacio vidrio">Cargando platos…</div>`; kpis([]); return; }
  const P=(PL.platos||[]).filter(p=>(p.receta||[]).length).sort((a,b)=>(b.modo=="tandas")-(a.modo=="tandas")||(b.stock||0)-(a.stock||0)||a.producto.localeCompare(b.producto,"es"));
  const hoy=PL.hoy||[];
  kpis([["Platos listos",P.reduce((a,p)=>a+(Number(p.stock)||0),0),"k-val"],["Por tandas",P.filter(p=>p.modo=="tandas").length],["Preparados hoy",hoy.filter(h=>h.tipo=="preparar").reduce((a,h)=>a+(Number(h.cantidad)||0),0)],["Sin insumos",P.filter(p=>!p.alcanza).length,"k-agot"]]);
  $("pre-hoy").innerHTML=hoy.length?`<div class="vidrio nota-v"><b>Hoy:</b><div class="hoy-l">${hoy.map(h=>`${esc(h.hora)} · <b>${esc(h.tipo=="preparar"?"Preparé":h.tipo)} ${esc(h.cantidad)} × ${esc(h.producto)}</b> · quedan ${esc(h.stock)} · 👤 ${esc(String(h.quien||"").replace(/ \(encargado\)$/,""))}`).join("<br>")}</div></div>`:"";
  $("l-pre").innerHTML=P.map(p=>{ const c=costoPlato(p.receta);
    return `<article class="card pp-c"><div class="pp-top"><div><h3>${esc(p.producto)}</h3><div class="p-meta">${p.modo=="tandas"?`<span class="badge ok">Por tandas</span>`:`<span class="badge info">Se descuenta al vender</span>`}<span class="badge bajo">Costo ${esc(Object.keys(c.tot).length?porMoneda(c.tot):"sin costo")}</span></div></div></div>
      <div class="pp-n"><div class="st ${(p.stock||0)<=0?"cero":""}"><small>Platos listos</small><b>${fmt(p.stock||0)}</b></div><div class="al ${!p.alcanza?"cero":""}"><small>Insumos alcanzan</small><b>${fmt(p.alcanza||0)}</b></div></div>
      <div class="rec-l" style="font-size:.82rem;margin-top:8px">${p.receta.map(x=>`${esc(x.uu?fmt(x.uq)+" "+x.uu:fmt(x.cantidad)+" "+(x.unidad||""))} ${esc(x.insumo)} <span class="gris">(hay ${esc(fmt(x.hay))} ${esc(x.unidad||"")})</span>`).join(" · ")}</div>
      <button class="b3d verde pp-go" data-p="${esc(p.producto)}">👨‍🍳 Preparé…</button></article>`; }).join("")||`<div class="vacio vidrio">Ningún plato tiene receta. Agrégala en 🍱 Recetas.</div>`;
  $("l-pre").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>preparar(b.dataset.p));
}
function preparar(nombre){
  const p=(PL.platos||[]).find(x=>x.producto==nombre); if(!p) return;
  const c1=costoPlato(p.receta), cb=c1.tot.Bs;
  const m=modal(`<h3>👨‍🍳 Preparé · ${esc(p.producto)}</h3><p>¿Cuántos platos preparaste? Los insumos alcanzan para <b>${fmt(p.alcanza||0)}</b>. Hay <b>${fmt(p.stock||0)}</b> listos.</p>
    <div class="stepper"><button id="pp-m">−</button><input id="pp-n" type="number" inputmode="numeric" min="1" max="500" value="1"><button id="pp-p">＋</button></div>
    <div class="rapidos">${[1,5,10,20,50].map(n=>`<button class="chip" data-n="${n}">${n}</button>`).join("")}</div>
    <div class="prev" id="pp-prev"></div>${p.modo!="tandas"?`<p style="margin-top:8px;font-size:.82rem">ℹ️ Este plato hoy se descuenta al vender. Al preparar una tanda pasa a <b>por tandas</b>.</p>`:""}<div class="aviso-m" id="pp-err"></div>
    <div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="pp-ok">✅ Guardar</button></div>`);
  const inp=m.querySelector("#pp-n");
  const val=()=>Math.max(0,Math.floor(Number(inp.value)||0));
  const vivo=()=>{ const n=val();
    m.querySelector("#pp-prev").innerHTML=n>0?`Se descuenta: ${p.receta.map(x=>`<b>${esc(x.uu?fmt(x.uq*n)+" "+x.uu:fmt(x.cantidad*n)+" "+(x.unidad||""))}</b> ${esc(x.insumo)}`).join(" · ")}<br>Costo: <b>${cb!=null?esc(bs(cb*n)):"sin costo"}</b> · Quedarán <b>${fmt((p.stock||0)+n)}</b> platos listos${n>(p.alcanza||0)?`<br><span class="mg-no">⚠ Los insumos alcanzan solo para ${fmt(p.alcanza||0)}</span>`:""}`:"Escribe cuántos";
    m.querySelector("#pp-err").textContent=""; };
  m.querySelector("#pp-m").onclick=()=>{ inp.value=Math.max(1,val()-1); vivo(); };
  m.querySelector("#pp-p").onclick=()=>{ inp.value=Math.min(500,val()+1); vivo(); };
  m.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ inp.value=b.dataset.n; vivo(); });
  inp.oninput=vivo; vivo();
  const btn=m.querySelector("#pp-ok");
  const enviar=forzar=>{ const n=val(), err=m.querySelector("#pp-err");
    if(!(n>=1&&n<=500)){ err.textContent="Escribe de 1 a 500 platos"; return; }
    btn.disabled=true; btn.textContent="Guardando…";
    const q={accion:"preparar",producto:p.producto,cantidad:n}; if(forzar) q.forzar=1;
    api(q).then(r=>{ btn.disabled=false; btn.textContent="✅ Guardar";
      if(!r.ok){ if(r.error=="NO_ALCANZA"){ err.innerHTML=esc(r.mensaje||"No alcanzan los insumos")+`<br><button class="b3d rojo" id="pp-f" style="width:100%;margin-top:8px">Guardar igual (el stock queda en negativo)</button>`;
          m.querySelector("#pp-f").onclick=()=>enviar(true); return; }
        err.textContent=r.error||"No se guardó"; return; }
      m.remove(); toast(`✅ ${r.cantidad} × ${r.producto} · quedan ${r.stock} listos${r.costoTotal!=null?" · costo Bs "+din(r.costoTotal):""}`); cargar(); })
      .catch(()=>{ btn.disabled=false; btn.textContent="✅ Guardar"; m.querySelector("#pp-err").textContent="🔴 Sin conexión"; }); };
  btn.onclick=()=>enviar(false);
}

/* ---------- 4) Ganancias ---------- */
const campo=(o,...k)=>{ for(const x of k){ if(o[x]!==undefined&&o[x]!=="") return o[x]; } return undefined; };
function filaVenta(v,tasa){
  const t=N(campo(v,"tasa"))||tasa||0, cant=N(campo(v,"cantidad","Cantidad","cant"))||1;
  const precio=N(campo(v,"precio","Precio")), ing=campo(v,"ingreso","Ingreso")!==undefined?N(campo(v,"ingreso","Ingreso")):precio*cant;
  const cbs=campo(v,"costoBs","costo")!==undefined?N(campo(v,"costoBs","costo")):null;
  const cus=campo(v,"costoUsd")!==undefined?N(campo(v,"costoUsd")):(cbs!=null&&t?cbs/t:null);
  const g=campo(v,"ganancia")!==undefined?N(campo(v,"ganancia")):(cus!=null?ing-cus:null);
  const gbs=campo(v,"gananciaBs")!==undefined?N(campo(v,"gananciaBs")):(g!=null&&t?g*t:null);
  return {fecha:String(campo(v,"fecha","Fecha","dia")||"").slice(0,10)||"—",producto:campo(v,"producto","Producto","plato")||"—",cant,ing,cbs,cus,g,gbs,t};
}
function pintarGan(){
  $("chips-gan").innerHTML=[[1,"Hoy"],[7,"7 días"],[30,"30 días"],[90,"90 días"],["q","📆 Semanas"]].map(([d,t])=>`<button class="chip ${GDIAS==d?"on":""}" data-d="${d}">${t}</button>`).join("");
  $("chips-gan").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ if(b.dataset.d=="q"){ GDIAS="q"; pintarGan(); cargarQuincenas(); return; } GDIAS=Number(b.dataset.d); GAN=null; pintarGan(); cargarGanancias(); });
  if(GDIAS=="q"){ pintarQuin(); return; }
  if(!GAN){ kpis([]); $("l-gan").innerHTML=`<div class="vacio vidrio">Cargando ganancias…</div>`; return; }
  const tasa=N(GAN.tasa)||tasaActiva().v, V=(GAN.ventas||[]).map(v=>filaVenta(v,tasa));
  const S=a=>a.reduce((s,x)=>s+(x||0),0);
  const tot={n:S(V.map(v=>v.cant)),ing:S(V.map(v=>v.ing)),cbs:S(V.map(v=>v.cbs)),cus:S(V.map(v=>v.cus)),g:S(V.map(v=>v.g)),gbs:S(V.map(v=>v.gbs))};
  kpis([["Platos vendidos",fmt(tot.n)],["Ingreso",usd(tot.ing),"k-val"],["Costo",bs(tot.cbs)],["Ganancia",usd(tot.g),tot.g>=0?"k-val":"k-agot"]]);
  const head=`<div class="nota-v vidrio">Desde <b>${esc(fDia(GAN.desde))}</b> hasta hoy · tasa <b>Bs ${esc(din(tasa))}</b> por $. Ganancia = precio de venta − costo de los insumos de la receta.${tot.ing>0?` Ganancia total: <b class="${tot.g>=0?"mg-ok":"mg-no"}">${esc(usd(tot.g))} · ${esc(bs(tot.gbs))} (${Math.round(tot.g/tot.ing*100)}%)</b>`:""}</div>`;
  if(!V.length){ $("l-gan").innerHTML=head+`<div class="vacio vidrio">Todavía no hay ventas en este período.<br><small>Aparecen cuando la caja aprueba pedidos de platos con receta.</small></div>`; return; }
  const tabla=L=>{ const g={}; L.forEach(v=>{ const k=v.producto; const o=g[k]=g[k]||{producto:k,cant:0,ing:0,cbs:0,g:0,gbs:0}; o.cant+=v.cant; o.ing+=v.ing; o.cbs+=v.cbs||0; o.g+=v.g||0; o.gbs+=v.gbs||0; });
    return `<table class="g-tab"><tr><th>Plato</th><th>Cant.</th><th>Ingreso</th><th>Costo</th><th>Ganancia</th></tr>`+Object.values(g).sort((a,b)=>b.g-a.g).map(o=>
      `<tr><td>${esc(o.producto)}<br><small class="gris">${esc(usd(o.cant?o.g/o.cant:0))} c/u</small></td><td>${fmt(o.cant)}</td><td>${esc(usd(o.ing))}</td><td>${esc(bs(o.cbs))}</td><td class="${o.g>=0?"pos":"neg"}">${esc(usd(o.g))}<br><small class="gris">${esc(bs(o.gbs))}</small></td></tr>`).join("")+`</table>`; };
  const dias={}, orden=[]; V.forEach(v=>{ if(!dias[v.fecha]){dias[v.fecha]=[];orden.push(v.fecha);} dias[v.fecha].push(v); });
  orden.sort().reverse();
  $("l-gan").innerHTML=head+`<div class="g-dia vidrio"><h3><span>🍱 Por plato (todo el período)</span></h3>${tabla(V)}</div>`+
    orden.map(f=>{ const L=dias[f], gi=S(L.map(v=>v.g)); return `<div class="g-dia vidrio"><h3><span>📅 ${esc(fDia(f))}</span><small>${fmt(S(L.map(v=>v.cant)))} platos · <b class="${gi>=0?"mg-ok":"mg-no"}">${esc(usd(gi))}</b></small></h3>${tabla(L)}</div>`; }).join("");
}

/* ---------- Semanas: cierre automático cada domingo a medianoche ---------- */
let QUI=null;
const cargarQuincenas=()=>api({accion:"cierres"}).then(r=>{ if(r.ok){ QUI=r; if(TAB=="gan"&&GDIAS=="q") pintarGan(); } else if(r.error=="PIN"){ PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); } }).catch(()=>{});
function pintarQuin(){
  if(!QUI){ kpis([]); $("l-gan").innerHTML=`<div class="vacio vidrio">Cargando semanas…</div>`; return; }
  const a=QUI.actual||{}, C=QUI.cierres||[];
  kpis([["Semana en curso",usd(a.totalUsd),"k-val"],["Pedidos entregados",fmt(a.pedidos)],["Ganancia (recetas)",usd(a.ganancia||0),(a.ganancia||0)>=0?"k-val":"k-agot"],["Semanas cerradas",fmt(C.length)]]);
  const nota=`<div class="nota-v vidrio">Cada <b>domingo a las 12 de la noche</b> el sistema cierra la semana solo (lunes a domingo): envía los reportes en PDF a los correos de <b>📧 Correos</b>, guarda todo y deja las listas limpias para que vaya rápido. Los pedidos abiertos no se tocan.</div>`;
  const cur=`<div class="g-dia vidrio"><h3><span>🟢 En curso: ${esc(fDia(a.desde))} a hoy</span><small>${fmt(a.pedidos)} pedidos · <b class="mg-ok">${esc(usd(a.totalUsd))}</b></small></h3><div class="tu-f2">Se cierra el ${esc(fDia(a.cierra))} a medianoche · ganancia de platos con receta <b>${esc(usd(a.ganancia||0))}</b></div></div>`;
  const ant=C.length?C.map(c=>`<div class="g-dia vidrio"><h3><span>📆 Semana ${esc(fDia(c.desde))} – ${esc(fDia(c.hasta))}</span><small>${fmt(c.pedidos)} pedidos · <b class="mg-ok">${esc(usd(c.totalUsd))}</b></small></h3><div class="tu-f2">Ganancia ${esc(usd(c.ganancia||0))} · ${c.enviado?"📧 reportes enviados":"reportes guardados"}</div></div>`).join(""):`<div class="vacio vidrio">Todavía no hay semanas cerradas.<br><small>La primera se cierra sola el domingo a medianoche.</small></div>`;
  $("l-gan").innerHTML=nota+cur+ant;
}

/* ---------- Correos de reportes: PDF semanal por área ---------- */
const AREAS=[["cocina","👨‍🍳 Cocina","Entregas y recepciones de turno: lo que quedó, quién entregó y quién recibió, diferencias."],["inventario","📦 Inventario","Existencias al cierre, compras, movimientos y preparaciones."],["ventas","💰 Ventas y ganancias","Ventas, costo y ganancia por día y por producto; pedidos y tickets."]];
let COR=null, CORL=false;
const okMail=c=>/^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i.test(c);
function pintarCor(){ kpis([]);
  if(!COR){ $("l-cor").innerHTML=`<div class="vacio vidrio">Cargando correos…</div>`; if(!CORL){ CORL=true; api({accion:"correos"}).then(r=>{ CORL=false; if(r.ok){ COR=r.correos||{}; if(TAB=="cor") pintarCor(); } else if(r.error=="PIN"){ PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); } else $("l-cor").innerHTML=`<div class="vacio vidrio">⚠️ ${esc(r.error)}</div>`; }).catch(()=>{ CORL=false; $("l-cor").innerHTML=`<div class="vacio vidrio">Sin conexión</div>`; }); } return; }
  $("l-cor").innerHTML=`<div class="nota-v vidrio">Cada <b>domingo a las 12 de la noche</b> se envía un PDF por área con lo de la semana (lunes a domingo). Cada área puede ir a <b>varios correos</b>. Si un área no tiene correos, el PDF igual queda guardado.</div>`+
    AREAS.map(([k,t,d])=>`<div class="vidrio" style="padding:14px;border-radius:16px;margin-top:10px"><label style="font-weight:800">${t}</label><div class="gris" style="font-size:.82rem;margin:2px 0 8px">${d}</div>
      <div id="cr-l-${k}">${(COR[k]||[]).map((c,i)=>`<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1;word-break:break-all">✉️ ${esc(c)}</span><button class="b3d rojo" data-q="${k}" data-i="${i}" style="padding:6px 12px">✕</button></div>`).join("")||`<div class="gris" style="font-size:.85rem">Sin correos todavía.</div>`}</div>
      <div style="display:flex;gap:8px;margin-top:8px"><input id="cr-${k}" type="email" inputmode="email" autocomplete="off" placeholder="correo@ejemplo.com" style="flex:1;min-width:0"><button class="b3d vino" data-a="${k}">＋ Agregar</button></div></div>`).join("")+
    `<div id="cr-msg" style="margin-top:10px;min-height:1.2em"></div>
    <button class="b3d verde" id="cr-ok" style="width:100%;margin-top:6px">💾 Guardar correos</button>
    <button class="b3d vino" id="cr-prueba" style="width:100%;margin-top:10px">📨 Enviar prueba ahora</button>
    <div class="gris" style="font-size:.8rem;margin-top:6px">La prueba manda los 3 PDF con lo que va de esta semana a los correos guardados. No cierra ni borra nada.</div>`;
  const msg=t=>$("cr-msg").innerHTML=t;
  document.querySelectorAll("#l-cor [data-q]").forEach(b=>b.onclick=()=>{ COR[b.dataset.q].splice(Number(b.dataset.i),1); pintarCor(); msg("Toca <b>Guardar correos</b> para confirmar."); });
  document.querySelectorAll("#l-cor [data-a]").forEach(b=>{ const k=b.dataset.a, inp=$("cr-"+k);
    const add=()=>{ const cs=inp.value.split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean); if(!cs.length) return;
      const mal=cs.filter(c=>!okMail(c)); if(mal.length){ msg("⚠️ Correo no válido: "+esc(mal.join(", "))); return; }
      COR[k]=COR[k]||[]; cs.forEach(c=>{ if(!COR[k].includes(c)) COR[k].push(c); }); pintarCor(); msg("Toca <b>Guardar correos</b> para confirmar."); };
    b.onclick=add; inp.onkeydown=e=>{ if(e.key=="Enter") add(); }; });
  $("cr-ok").onclick=()=>{ const pend=AREAS.map(([k])=>$("cr-"+k).value.trim()).some(Boolean); if(pend){ msg("⚠️ Tienes un correo escrito sin agregar: toca <b>＋ Agregar</b>."); return; }
    const b=$("cr-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"correos",guardar:"1",cocina:(COR.cocina||[]).join(","),inventario:(COR.inventario||[]).join(","),ventas:(COR.ventas||[]).join(",")}).then(r=>{
      b.disabled=false; b.textContent="💾 Guardar correos";
      if(!r.ok){ if(r.error=="PIN"){ PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); return; } msg("⚠️ "+esc(r.error)); return; }
      COR=r.correos; pintarCor(); msg("✅ Correos guardados."); toast("✅ Correos guardados"); })
    .catch(()=>{ b.disabled=false; b.textContent="💾 Guardar correos"; msg("Sin conexión"); }); };
  $("cr-prueba").onclick=()=>{ const n=AREAS.reduce((a,[k])=>a+(COR[k]||[]).length,0); if(!n){ msg("⚠️ Primero agrega y guarda al menos un correo."); return; }
    const b=$("cr-prueba"); b.disabled=true; b.textContent="Armando PDF y enviando… (hasta 1 min)";
    api1({accion:"reporteprueba"},120000).then(r=>{ b.disabled=false; b.textContent="📨 Enviar prueba ahora";
      if(!r.ok){ if(r.error=="PIN"){ PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); return; } msg("⚠️ "+esc(r.error)); return; }
      msg((r.reportes||[]).map(x=>x.enviado?`✅ ${esc(x.nombre)}: enviado a ${esc(x.a.join(", "))}`:x.error?`⚠️ ${esc(x.nombre)}: ${esc(x.error)}`:`• ${esc(x.nombre)}: sin correos (PDF guardado)`).join("<br>")); toast("📨 Prueba enviada"); })
    .catch(()=>{ b.disabled=false; b.textContent="📨 Enviar prueba ahora"; msg("Sin respuesta a tiempo: revisa el correo en unos minutos antes de reintentar."); }); };
}

/* ---------- 5) Turnos ---------- */
/* ---------- Pagos: solo con PIN de DUEÑO (aparte del PIN de encargado). El PIN de dueño vive solo en memoria de esta pestaña. ---------- */
let PAGL=false, PIND="dueno", PGEST=null; // con correo y clave de dueño ya no se pide PIN aparte
const pgGate=h=>{ $("pg-zona").style.display="none"; $("pg-gate").style.display=""; $("pg-gate").innerHTML=h; };
const pgEncargadoMal=r=>{ if(r&&r.error=="PIN"){ PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); return true; } return false; };
function pgErr(r){ if(r.error=="SIN_PIN_DUENO"){ PIND=""; PGEST=null; pintarPag(); return; }
  if(r.error=="BLOQUEADO"){ PIND=""; pgPedir(`⛔ Bloqueado por intentos fallidos. Intenta en ${r.minutos} min.`); return; }
  if(r.error=="PIN_DUENO"){ PIND=""; pgPedir(`⚠️ PIN de dueño incorrecto. Te quedan ${r.quedan} intento${r.quedan==1?"":"s"}.`); return; }
  pgPedir("⚠️ "+esc(r.error||"No pude leer")); }
function pgEnlace(btn,msg){ btn.disabled=true; const t=btn.textContent; btn.textContent="Enviando…";
  api1({accion:"duenoenlace"},40000).then(r=>{ btn.disabled=false; btn.textContent=t; if(pgEncargadoMal(r)) return;
    $(msg).innerHTML=r.ok?"📨 Listo. Enviamos un enlace al <b>correo del dueño</b>. Ábrelo desde el teléfono del dueño; vence en 30 minutos y sirve una sola vez.":"⚠️ "+esc(r.error); })
  .catch(()=>{ btn.disabled=false; btn.textContent=t; $(msg).textContent="Sin conexión"; }); }
function pgPedir(aviso){
  pgGate(`<div style="font-size:2rem">🔐</div><h3 style="margin:4px 0 6px">PIN de dueño</h3><div class="gris" style="font-size:.88rem;margin-bottom:10px">Los datos de cobro solo los ve y cambia el dueño.</div>
    <input id="pg-pind" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••••" style="width:100%;text-align:center;font-size:1.4rem;letter-spacing:6px">
    <div id="pg-gmsg" style="min-height:1.2em;margin:8px 0">${aviso||""}</div>
    <button class="b3d verde" id="pg-entrar" style="width:100%">🔓 Abrir Pagos</button>
    <button class="b3d vino" id="pg-olv" style="width:100%;margin-top:10px">¿Olvidaste el PIN?</button>`);
  const go=()=>{ const v=$("pg-pind").value.trim(); if(!/^\d{6,8}$/.test(v)){ $("pg-gmsg").textContent="El PIN de dueño tiene de 6 a 8 números."; return; } PIND=v; pgCargar(); };
  $("pg-entrar").onclick=go; $("pg-pind").onkeydown=e=>{ if(e.key=="Enter") go(); };
  $("pg-olv").onclick=()=>pgEnlace($("pg-olv"),"pg-gmsg"); }
function pgCrear(){
  pgGate(`<div style="font-size:2rem">🔐</div><h3 style="margin:4px 0 6px">Crear PIN de dueño</h3>
    <div class="gris" style="font-size:.9rem;margin-bottom:12px">Para proteger los datos de cobro, el dueño crea su propio PIN. Enviaremos un enlace al <b>correo del dueño</b>: solo quien tenga ese correo puede crearlo.</div>
    <button class="b3d verde" id="pg-crear" style="width:100%">📨 Crear PIN de dueño</button><div id="pg-gmsg" style="min-height:1.2em;margin-top:10px"></div>
    <button class="b3d vino" id="pg-ya" style="width:100%;margin-top:10px">Ya lo creé</button>`);
  $("pg-crear").onclick=()=>pgEnlace($("pg-crear"),"pg-gmsg");
  $("pg-ya").onclick=()=>{ PGEST=null; pintarPag(); }; }
function pgCargar(){ if(PAGL) return; PAGL=true; pgGate(`<div class="gris">Abriendo…</div>`);
  api({accion:"pagosver",pindueno:PIND}).then(r=>{ PAGL=false; if(pgEncargadoMal(r)) return; if(!r.ok){ pgErr(r); return; } const c=r.pagos||{};
    $("pg-gate").style.display="none"; $("pg-zona").style.display="";
    $("pg-wa").value=c.whatsapp?pgWaVer(c.whatsapp):""; $("pg-pm").value=c.pagomovil||""; $("pg-ze").value=c.zelle||""; $("pg-bi").value=c.binance||""; $("pg-msg").textContent=""; $("pg-ok").disabled=false; })
   .catch(()=>{ PAGL=false; pgPedir("Sin conexión"); }); }
function pintarPag(){ kpis([]); if(PIND){ if($("pg-zona").style.display=="none") pgCargar(); return; }
  if(PGEST){ if($("pg-pind")||$("pg-crear")) return; PGEST.creado?pgPedir():pgCrear(); return; }
  pgGate(`<div class="gris">Cargando…</div>`);
  api({accion:"duenoestado"}).then(r=>{ if(pgEncargadoMal(r)) return; if(!r.ok){ pgGate("⚠️ "+esc(r.error)); return; } PGEST=r;
    if(TAB=="pag") (r.creado?pgPedir(r.bloqueado?`⛔ Bloqueado por intentos fallidos. Intenta en ${r.bloqueado} min.`:""):pgCrear()); })
  .catch(()=>pgGate("Sin conexión")); }
function pgWaVer(n){ n=String(n||"").replace(/\D/g,""); return n.startsWith("58")&&n.length==12?"0"+n.slice(2,5)+"-"+n.slice(5):n; }
function pgWaNum(t){ let n=String(t||"").replace(/\D/g,""); if(!n) return ""; if(n.startsWith("0")) n="58"+n.slice(1); else if(n.length==10&&n.startsWith("4")) n="58"+n; return n; }
$("pg-salir").onclick=()=>{ PIND=""; $("pg-wa").value=""; $("pg-pm").value=$("pg-ze").value=$("pg-bi").value=""; PGEST={creado:true}; pgPedir(); };
$("pg-ok").onclick=()=>{ const wa=pgWaNum($("pg-wa").value); if($("pg-wa").value.trim()&&(wa.length<11||wa.length>15)){ $("pg-msg").textContent="⚠️ Revisa el número de WhatsApp (ej: 0412-2722188)"; return; }
  const b=$("pg-ok"); b.disabled=true; b.textContent="Guardando…";
  api1({accion:"pagos",pindueno:PIND,whatsapp:wa,pagomovil:$("pg-pm").value.trim(),zelle:$("pg-ze").value.trim(),binance:$("pg-bi").value.trim()},40000).then(r=>{
    b.disabled=false; b.textContent="💾 Guardar datos de pago";
    if(pgEncargadoMal(r)) return; if(!r.ok){ if(/PIN_DUENO|BLOQUEADO|SIN_PIN_DUENO/.test(r.error)){ pgErr(r); return; } $("pg-msg").textContent="⚠️ "+r.error; return; }
    $("pg-msg").textContent=(r.cambios&&r.cambios.length)?"✅ Guardado. Se avisó al correo del dueño.":"✅ Sin cambios."; toast("✅ Datos de pago guardados"); })
  .catch(()=>{ b.disabled=false; b.textContent="💾 Guardar datos de pago"; $("pg-msg").textContent="Sin conexión"; }); };
function pintarTur(){
  kpis([]);
  if(!TUR){ $("l-tur").innerHTML=`<div class="vacio vidrio">Cargando cierres…</div>`; return; }
  const T=TUR.turnos||[];
  const nota=`<div class="nota-v vidrio">El cocinero cuenta lo que <b>quedó</b> al entregar el turno. <b>Usado real</b> = inicio + compras − quedó. <b>Esperado</b> = lo que descontaron las recetas. Si se usó más de lo esperado sale en <b style="color:#ff8a80">rojo</b> como <b>faltante</b>.</div>`;
  if(!T.length){ $("l-tur").innerHTML=nota+`<div class="vacio vidrio">Todavía no hay cierres de turno (últimos 31 días). El cocinero lo hace en la app de Cocina con «📋 Entregar turno».</div>`; return; }
  const dias={}, ordenD=[]; T.forEach(t=>{ if(!dias[t.fecha]){dias[t.fecha]=[];ordenD.push(t.fecha);} dias[t.fecha].push(t); });
  let html=nota;
  ordenD.forEach(f=>{ const ts=dias[f], gas={}, fal={}, quien={};
    ts.forEach(t=>t.lineas.forEach(l=>{ sumar(gas,l.moneda,l.costoUsado); if(l.receta&&l.diferencia>TOL){ sumar(fal,l.moneda,l.costoDif); quien[t.cocinero]=1; } }));
    html+=`<div class="tu-dia vidrio"><h3><span>📅 ${esc(fDia(f))}</span><small>${ts.length} cierre${ts.length>1?"s":""}</small></h3>
      <div class="tu-k"><div><small>Gastado en insumos</small><b>${esc(porMoneda(gas))}</b></div>
      <div class="${Object.keys(fal).length?"rojo":"verde"}"><small>Faltante (vs recetas)</small><b>${Object.keys(fal).length?esc(porMoneda(fal)):"✓ Nada"}</b></div></div>
      ${Object.keys(quien).length?`<div class="tu-f2" style="margin-top:6px">Faltantes en turnos de: <b style="color:#ff8a80">${Object.keys(quien).map(esc).join(", ")}</b></div>`:""}</div>`;
    ts.forEach(t=>{ html+=tarjetaTurno(t); }); });
  $("l-tur").innerHTML=html;
}

/* ---------- arranque ---------- */
function login(msg){ $("login").style.display="flex"; $("login-msg").textContent=msg||""; $("correo").value=localStorage.getItem("dueno_email")||""; }
const lmsg=t=>{ $("login-msg").textContent=t; };
$("entrar").onclick=()=>{ const e=$("correo").value.trim(), c=$("clave").value; if(!e||!c){ lmsg("Escribe tu correo y tu clave"); return; }
  $("entrar").disabled=true; lmsg("Entrando…");
  api1({accion:"duenoentrar",email:e,clave:c},25000).then(r=>{ $("entrar").disabled=false;
    if(!r.ok){ lmsg(r.error=="PIN"?"Correo o clave incorrectos":r.error); return; }
    PIN=r.s; NOMBRE=r.nombre||"Dueño"; localStorage.setItem("dueno_s",PIN); localStorage.setItem("dueno_nombre",NOMBRE); localStorage.setItem("dueno_email",r.email||e);
    $("clave").value=""; lmsg(""); $("login").style.display="none"; cargar(); }).catch(()=>{ $("entrar").disabled=false; lmsg("Sin conexión"); }); };
$("clave").onkeydown=e=>{ if(e.key=="Enter") $("entrar").click(); };
$("olvide").onclick=()=>{ const e=$("correo").value.trim(); if(!e){ lmsg("Escribe tu correo y toca otra vez"); return; }
  lmsg("Enviando…"); api1({accion:"duenoolvide",email:e},25000).then(r=>lmsg(r.ok?r.msg:r.error)).catch(()=>lmsg("Sin conexión")); };
$("salir").onclick=()=>{ menuLat(false); api1({accion:"duenosalir"},15000).catch(()=>{}); PIN=""; localStorage.removeItem("dueno_s"); login(); };
$("recargar").onclick=()=>{ menuLat(false); location.replace(location.pathname+"?t="+Date.now()); };
// Equipo: el dueño da de alta a quién entra a Caja y a Cocina con su correo (David 2026-12-16)
$("equipo").onclick=()=>{ menuLat(false); verEquipo(); };
const EQ={caja:{t:"🧾 Caja",c:"#2e7d4f",f:"#eaf5ee",i:["💵","🪙","🧾","💲","💰","🔢"]},cocina:{t:"👨‍🍳 Cocina",c:"#9c2b2b",f:"#f8ecec",i:["🥄","🍅","🥕","🍳","🥦","🍋"]},moto:{t:"🛵 Motorizados",c:"#1f5f99",f:"#e9f1f9",i:["🛵","🚦","📍","🛣️","🗺️","🧭"]}};
const fondoEq=C=>{ const p=[[18,26],[70,20],[122,34],[40,78],[96,86],[150,72],[20,132],[72,140],[128,128]];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="170" height="160"><g opacity=".28" font-size="26">${p.map((xy,k)=>`<text x="${xy[0]}" y="${xy[1]}" transform="rotate(${(k%3-1)*18} ${xy[0]} ${xy[1]})">${C.i[k%C.i.length]}</text>`).join("")}</g></svg>`;
  return `${C.f} url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`; };
function verEquipo(){
  const m=modal(`<h3>👥 Equipo</h3><p>Toca un grupo para ver quiénes están y agregar.</p>
    ${Object.keys(EQ).filter(k=>!(OCULTAR_MOTO_NEGOCIO&&k=="moto")).map(k=>`<button data-g="${k}" style="display:block;width:100%;margin-top:10px;padding:18px;font-size:1.15em;font-weight:700;color:#fff;background:${EQ[k].c};border:0;border-radius:14px">${EQ[k].t} <span data-n="${k}" style="opacity:.85;font-weight:400"></span></button>`).join("")}
    <button data-x style="width:100%;margin-top:14px">Cerrar</button>`);
  m.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>verRolEquipo(b.dataset.g));
  Promise.all([api({accion:"equipolista"}),OCULTAR_MOTO_NEGOCIO?Promise.resolve(null):api({accion:"motos"})]).then(([r,mo])=>{ const n={caja:r.ok?(r.equipo.caja||[]).length:"",cocina:r.ok?(r.equipo.cocina||[]).length:"",moto:mo&&mo.ok?mo.motos.length:""};
    Object.keys(n).forEach(k=>{ const e=m.querySelector(`[data-n="${k}"]`); if(e&&n[k]!=="") e.textContent="· "+n[k]; }); }).catch(()=>{});
}
function cssEq(){ if($("eq-css")) return; const st=document.createElement("style"); st.id="eq-css"; st.textContent=`
.eqv{position:fixed;inset:0;z-index:9999;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 0 24px;font-family:inherit}
.eqv .eq-x{position:sticky;top:10px;float:right;margin:10px 12px 0 0;width:42px;height:42px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:22px;line-height:42px;z-index:2}
.eqv .eq-card{clear:both;max-width:420px;margin:58px auto 0;width:calc(100% - 36px);background:#141826;color:#fff;border-radius:6px;padding:26px 22px 24px;box-shadow:0 18px 50px rgba(0,0,0,.55);text-align:center}
.eqv .eq-card img{width:64px;height:64px;border-radius:50%;object-fit:cover}
.eqv .eq-marca{font-size:13px;font-weight:700;letter-spacing:.5px;margin:6px 0 18px;opacity:.9}
.eqv .eq-pre{font-size:13px;letter-spacing:2px;text-transform:uppercase;opacity:.85}
.eqv .eq-t1{font-size:30px;font-weight:300;letter-spacing:1px;line-height:1.05;margin-top:4px;text-transform:uppercase}
.eqv .eq-t2{font-size:30px;font-weight:300;letter-spacing:1px;line-height:1.05;text-transform:uppercase}
.eqv .eq-sub{font-size:13px;opacity:.75;margin:10px 4px 20px;line-height:1.4}
.eqv .eq-sec{font-size:13px;font-weight:700;margin:0 0 12px}
.eqv label.eq-l{display:block;text-align:left;font-size:12px;opacity:.7;margin:10px 0 4px}
.eqv .eq-card input{width:100%;box-sizing:border-box;background:#fff;color:#111;border:0;border-radius:3px;padding:12px;font-size:16px}
.eqv .eq-btn{width:100%;margin-top:18px;padding:14px;border:0;border-radius:3px;color:#fff;font-size:15px;font-weight:700;letter-spacing:1px;text-transform:uppercase}
.eqv .eq-foto{display:block;margin-top:10px;padding:11px;border:1px dashed rgba(255,255,255,.45);border-radius:3px;font-size:14px;cursor:pointer}
.eqv .eq-lista{max-width:420px;width:calc(100% - 36px);margin:18px auto 0;background:#f4f4f6;color:#222;border-radius:6px;padding:18px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.eqv .eq-lista h4{margin:0 0 12px;text-align:center;font-weight:400;letter-spacing:2px;text-transform:uppercase;font-size:14px}
.eqv .eq-p{display:flex;align-items:center;gap:12px;background:#fff;border-radius:6px;padding:12px;margin-top:10px}
.eqv .eq-av{flex:none;width:46px;height:46px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:18px}
.eqv .eq-p .d{flex:1;min-width:0;font-size:14px;line-height:1.35}.eqv .eq-p .d small{display:block;color:#666;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#toast{z-index:10000!important}
.eqv .eq-p button{flex:none;border:1px solid #ccc;background:#fff;color:#a22;border-radius:4px;padding:8px 10px;font-size:13px}`; document.head.appendChild(st); }
function verRolEquipo(rol){
  cssEq(); const C=EQ[rol], esM=rol=="moto", nom=C.t.replace(/^\S+ /,""); let FOTO="";
  const m=document.createElement("div"); m.className="eqv";
  m.style.background=`${fondoEq(C).replace(C.f+" ","")}, linear-gradient(160deg,${C.c},#10131d 80%)`; m.style.backgroundAttachment="fixed";
  m.innerHTML=`<button class="eq-x" aria-label="Cerrar">✕</button>
   <div class="eq-card"><img src="../logo.png" alt=""><div class="eq-marca">Aló Chinito</div>
    <div class="eq-pre">Equipo de</div><div class="eq-t1">${esc(nom)}</div><div class="eq-t2" style="color:${C.c};filter:brightness(1.6)">Nuevo miembro</div>
    <div class="eq-sub">Registra a la persona y ponle una clave. Dale su correo y su clave en persona.</div>
    <div class="eq-sec">Datos de la persona</div>
    <label class="eq-l">Nombre y apellido</label><input id="eq-n" autocomplete="off">
    <label class="eq-l">Correo</label><input id="eq-e" type="email" autocomplete="off">
    <label class="eq-l">Clave para entrar (mínimo 6)</label><input id="eq-k" autocomplete="new-password">
    ${esM?`<label class="eq-l">Teléfono (opcional)</label><input id="eq-t" inputmode="tel"><label class="eq-l">Cédula (opcional)</label><input id="eq-c" inputmode="numeric"><label class="eq-l">Placa de la moto (opcional)</label><input id="eq-p">
      <label for="eq-f" class="eq-foto">📷 Foto del motorizado (opcional)</label><input id="eq-f" type="file" accept="image/*" capture="environment" style="display:none"><div id="eq-fv"></div>`:""}
    <button id="eq-ok" class="eq-btn" style="background:${C.c}">Registrar</button></div>
   <div class="eq-lista"><h4>${C.t} · <span id="eq-cn">…</span></h4><div id="eq-l">Cargando…</div></div>`;
  document.body.appendChild(m);
  const q=x=>m.querySelector(x); q(".eq-x").onclick=()=>m.remove();
  if(esM) q("#eq-f").onchange=e=>{ const fl=e.target.files[0]; if(!fl) return; const im=new Image(); im.onload=()=>{ const k=Math.min(1,480/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=im.width*k; c.height=im.height*k; c.getContext("2d").drawImage(im,0,0,c.width,c.height); FOTO=c.toDataURL("image/jpeg",.8); q("#eq-fv").innerHTML=`<img src="${FOTO}" alt="" style="width:90px;height:90px;object-fit:cover;border-radius:50%;margin-top:10px">`; }; im.src=URL.createObjectURL(fl); };
  const pinta=()=>(esM?api({accion:"motos"}).then(r=>r.ok?{ok:true,l:r.motos}:r):api({accion:"equipolista"}).then(r=>r.ok?{ok:true,l:r.equipo[rol]||[]}:r)).then(r=>{
    if(!r.ok){ q("#eq-l").textContent=r.error; return; }
    q("#eq-cn").textContent=r.l.length;
    q("#eq-l").innerHTML=r.l.map(x=>`<div class="eq-p">${x.foto?`<img class="eq-av" src="${esc(x.foto)}" alt="">`:`<span class="eq-av" style="background:${C.c}">${esc((x.nombre||"?")[0].toUpperCase())}</span>`}<div class="d"><b>${esc(x.nombre)}</b><small>${esc(x.email)}${x.placa?" · "+esc(x.placa):""}</small><small>${x.activo?"✅ Con clave":"⏳ Falta crear su clave"}</small></div><button data-q="${esc(x.email)}">Quitar</button></div>`).join("")||'<p class="gris" style="text-align:center">Nadie todavía</p>';
    m.querySelectorAll(".eq-p").forEach(p=>{ const qb=p.querySelector("[data-q]"); if(!qb) return; const kb=document.createElement("button"); kb.textContent="🔑 Clave"; kb.style.color="#333"; kb.onclick=()=>{ const nv=prompt("Nueva clave para "+qb.dataset.q+" (mínimo 6)"); if(!nv) return; api({accion:"mtclave",tipo:rol,quien:qb.dataset.q,nueva:nv}).then(y=>{ y.ok?toast("✓ Clave cambiada"):alert(y.error); pinta(); }).catch(()=>alert("Sin conexión")); }; qb.parentNode.insertBefore(kb,qb); });
    m.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{ if(!confirm("¿Quitar a esta persona? Ya no podrá entrar.")) return; b.disabled=true;
      api(esM?{accion:"motoquitar",email:b.dataset.q}:{accion:"equipoquitar",erol:rol,email:b.dataset.q}).then(x=>{ if(!x.ok) alert(x.error); pinta(); }).catch(()=>{ alert("Sin conexión"); b.disabled=false; }); });
  }).catch(()=>{ q("#eq-l").textContent="Sin conexión"; });
  q("#eq-ok").onclick=()=>{ const b=q("#eq-ok"), n=q("#eq-n").value.trim(), e=q("#eq-e").value.trim();
    if(n.length<2) return alert("Escribe el nombre"); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return alert("Escribe un correo válido");
    const k=q("#eq-k").value; if(k.length<6) return alert("La clave debe tener al menos 6 caracteres");
    b.disabled=true; b.textContent="Registrando…";
    const p=esM?apiPost({accion:"motoagregar",rol:"encargado",nombre:n,email:e,tel:q("#eq-t").value.trim(),cedula:q("#eq-c").value.trim(),placa:q("#eq-p").value.trim(),foto:FOTO}):api({accion:"equipoagregar",erol:rol,nombre:n,email:e});
    p.then(x=>x.ok?api({accion:"mtclave",tipo:rol,quien:e,nueva:k}).then(y=>y.ok?x:{ok:false,error:"Quedó registrado, pero no se pudo poner la clave: "+y.error}):x).then(x=>{ b.disabled=false; b.textContent="Registrar"; if(!x.ok){ pinta(); return alert(x.error); }
      toast("✓ "+n+" registrado. Entra con "+e+" y la clave que le pusiste."); m.querySelectorAll("input").forEach(i=>i.value=""); FOTO=""; if(esM) q("#eq-fv").innerHTML=""; pinta(); }).catch(()=>{ b.disabled=false; b.textContent="Registrar"; alert("Sin conexión"); }); };
  pinta();
}
if($("nuevo")) $("nuevo").onclick=()=>editar(null);

if($("q2")) $("q2").oninput=e=>{ Q2=e.target.value; pintarRec(); };

$("foto").onchange=e=>{ const f=e.target.files&&e.target.files[0]; e.target.value=""; if(f) escanear(f); };
document.querySelectorAll("#tabs>button").forEach(b=>b.onclick=()=>{ TAB=b.dataset.t; if(TAB=="alm"){ ALMV="stock"; } else menuLat(false); pintar(); window.scrollTo(0,0); });
$("menu-btn").onclick=()=>menuLat(!$("tabs").classList.contains("abierto")); $("velo-m").onclick=()=>menuLat(false);
if(!/^https:\/\/(script\.google\.com|[a-z0-9]+\.supabase\.co)\//.test(API)) $("estado").textContent="⚠️ Falta la URL del sistema en config.js.";
else if(!PIN) login(); else cargar();
setInterval(()=>{ if(PIN&&!document.querySelector(".modal")&&document.visibilityState=="visible") cargar(); },(window.LC&&LC.RPC)?300000:90000);
window.__AC={D:()=>D,pintar,platos,costoPlato,desglose,ganancia,filaVenta,costoUnit,lineaCompra,set:(k,v)=>{ if(k=="TAB") TAB=v; if(k=="ALMV") ALMV=v; if(k=="GAN") GAN=v; }};
/* ---------- Menú: el dueño agrega, edita, oculta y borra productos ---------- */
let MNC="Todos";
const fotoSrc=f=>!f?"":/^(https?:|data:image)/i.test(f)?f:/\.(jpe?g|png|webp)(\?|$)/i.test(f)?"../"+f:"";
const fotoHtml=f=>{ const u=fotoSrc(f); return u?`<img src="${esc(u)}" alt="" loading="lazy">`:esc(f||"🍚"); };
function pintarMen(){
  const P=(D.productos||[]).filter(p=>p.cat!="PRUEBA");
  const cats=[...new Set(P.map(p=>p.cat||"Menú"))];
  kpis([["Productos",P.length],["Visibles",P.filter(p=>p.disponible!==false).length,"k-val"],["Ocultos",P.filter(p=>p.disponible===false).length,"k-bajo"],["Categorías",cats.length]]);
  if(MNC!="Todos"&&!cats.includes(MNC)) MNC="Todos";
  $("mn-chips").innerHTML=["Todos",...cats].map(c=>`<button class="chip ${MNC==c?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  $("mn-chips").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{MNC=b.dataset.c;pintarMen();});
  const L=P.filter(p=>MNC=="Todos"||(p.cat||"Menú")==MNC);
  $("mn-lista").innerHTML=L.length?L.map(p=>`<button class="mn-it vidrio ${p.disponible===false?"off":""}" data-p="${esc(p.nombre)}" style="width:100%;text-align:left">
     <div class="ft">${fotoHtml(p.foto)}</div><div class="tx"><b style="color:#fff;font-size:1.15rem;font-weight:800">${esc(p.nombre)}</b><small>${esc(p.desc||"")}</small><small>${esc(p.cat||"Menú")}${p.disponible===false?" · 🙈 Oculto":""}</small></div>
     <div class="pr">$${esc(String(p.precio||"0").replace(".",","))} ✏️</div></button>`).join(""):`<div class="vacio vidrio">Todavía no hay productos. Toca «Agregar producto».</div>`;
  $("mn-lista").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>editarProd((D.productos||[]).find(x=>x.nombre==b.dataset.p)));
}
const TOPE_PROD=100; // límite por negocio (usuario 24-dic): base liviana
function hayCupo(){ if((D.productos||[]).length>=TOPE_PROD){ toast("⚠️ Llegaste al máximo de "+TOPE_PROD+" productos. Borra uno para agregar otro."); return false; } return true; }
$("mn-nuevo").onclick=()=>{ if(hayCupo()) editarProd(null); }; if($("mn-extra")) $("mn-extra").onclick=()=>{ if(hayCupo()) editarProd(null,"Adicionales"); };
function achicar(file){ return new Promise((ok,no)=>{ const fr=new FileReader(); fr.onerror=no; fr.onload=()=>{ const im=new Image(); im.onerror=no; im.onload=()=>{
  // Se comprime al cargarla (usuario 24-dic): máx. 640 px y baja la calidad hasta quedar en ~60 KB o menos.
  const M=640, k=Math.min(1,M/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
  const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height);
  let cal=0.75, d=c.toDataURL("image/jpeg",cal); while(d.length*0.75>60000 && cal>0.45){ cal-=0.1; d=c.toDataURL("image/jpeg",cal); }
  ok(d); }; im.src=fr.result; }; fr.readAsDataURL(file); }); }
function editarProd(p,catIni){
  const n=!p; p=p||{nombre:"",desc:"",precio:"",cat:catIni||(MNC!="Todos"?MNC:""),foto:"",disponible:true};
  const cats=[...new Set((D.productos||[]).map(x=>x.cat).filter(c=>c&&c!="PRUEBA"))];
  let foto=p.foto||"";
  const m=modal(`<h3>${n?(catIni?"➕ Nuevo adicional":"➕ Nuevo producto"):"✏️ "+esc(p.nombre)}</h3><div class="mn-f">
    <div class="mn-foto" id="mf-ver">${foto?fotoHtml(foto):"📷"}</div><small class="gris">Toca para tomar o elegir una foto</small>
    <input type="file" id="mf-file" accept="image/*" style="display:none">
    <label>Nombre</label><input id="mf-n" value="${esc(p.nombre)}" placeholder="Ej: Combo 5 · Pareja" autocomplete="off">
    <label>Descripción</label><textarea id="mf-d" rows="2" placeholder="Qué trae">${esc(p.desc||"")}</textarea>
    <label>Precio ($)</label><div class="mon"><b class="sim">$</b><input id="mf-p" inputmode="decimal" value="${esc(String(p.precio||"").replace(".",","))}" placeholder="0,00"></div>
    <label>Categoría</label><input id="mf-c" list="mf-cl" value="${esc(p.cat||"")}" placeholder="Combos, Adicionales, Refrescos…" autocomplete="off"><datalist id="mf-cl">${cats.map(c=>`<option value="${esc(c)}">`).join("")}</datalist>
    <label class="mn-sw"><input type="checkbox" id="mf-v" ${p.disponible!==false?"checked":""}> Visible en el menú</label>
    ${!n?`<small class="gris">Si cambias el nombre, revisa su receta en Recetas.</small>`:""}
    <div class="mn-bt">${!n?`<button class="b3d rojo" id="mf-del">🗑️ Borrar</button>`:""}<button class="b3d" data-x>Cancelar</button><button class="b3d verde" id="mf-ok">💾 Guardar</button></div>
    <div id="mf-msg" style="margin-top:8px"></div></div>`);
  const q=s=>m.querySelector(s);
  q("#mf-ver").onclick=()=>q("#mf-file").click();
  q("#mf-file").onchange=e=>{ const f=e.target.files[0]; if(!f) return; q("#mf-msg").textContent="Preparando foto…";
    achicar(f).then(u=>{ foto=u; q("#mf-ver").innerHTML=`<img src="${u}" alt="">`; q("#mf-msg").textContent=""; }).catch(()=>q("#mf-msg").textContent="⚠️ No pude leer esa foto"); };
  const fin=r=>{ if(!r.ok){ if(r.error=="PIN"){ m.remove(); PIN="";localStorage.removeItem("dueno_s");login("Tu sesión venció. Entra otra vez."); return false; } q("#mf-msg").textContent="⚠️ "+r.error; return false; } return true; };
  q("#mf-ok").onclick=()=>{ const nombre=q("#mf-n").value.trim(), pv=q("#mf-p").value.trim(), precio=pv.includes(",")?pv.replace(/\./g,"").replace(",","."):pv;
    if(!nombre) return q("#mf-msg").textContent="⚠️ Escribe el nombre";
    if(!(parseFloat(precio)>=0)) return q("#mf-msg").textContent="⚠️ Escribe el precio";
    const b=q("#mf-ok"); b.disabled=true; b.textContent="Guardando…"; q("#mf-msg").textContent=/^data:/.test(foto)?"Subiendo foto (unos segundos)…":"";
    apiPost({accion:"producto",op:"guardar",original:n?"":p.nombre,nombre,desc:q("#mf-d").value.trim(),precio,cat:q("#mf-c").value.trim(),foto,disponible:q("#mf-v").checked?"SI":"NO"},90000)
     .then(r=>{ b.disabled=false; b.textContent="💾 Guardar"; if(!fin(r)) return; m.remove(); toast(n?"✅ Producto agregado al menú":"✅ Producto actualizado"); TAB="men"; cargar(); })
     .catch(()=>{ b.disabled=false; b.textContent="💾 Guardar"; q("#mf-msg").textContent="Sin conexión, intenta de nuevo"; }); };
  if(!n) q("#mf-del").onclick=()=>{ if(!confirm("¿Borrar «"+p.nombre+"» del menú?")) return;
    apiPost({accion:"producto",op:"borrar",original:p.nombre}).then(r=>{ if(!fin(r)) return; m.remove(); toast("🗑️ Producto borrado"); cargar(); }).catch(()=>q("#mf-msg").textContent="Sin conexión"); };
}
})();
