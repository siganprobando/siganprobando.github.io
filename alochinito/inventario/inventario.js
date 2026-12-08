// Alo Chinito · Inventario (app del encargado). Productos/insumos, recetas del menú, movimientos y lista de compras.
(function(){
const LC=window.LC||{}, API=LC.API||"";
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>{n=Number(n)||0;return (Math.round(n*1000)/1000).toLocaleString("es-VE",{maximumFractionDigits:3});};
const usd=n=>"$"+(Number(n)||0).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2});
let PIN=localStorage.getItem("pin_encargado")||"", NOMBRE=localStorage.getItem("encargado_nombre")||"";
let D={insumos:[],recetas:{},productos:[],movimientos:[]}, TAB="prod", CAT="Todas", FILTRO="todos", MOVT="todos", Q="";
const api=q=>fetch(API+"?"+new URLSearchParams(Object.assign({app:LC.APP||"lochinito",rol:"encargado",pin:PIN,mesero:NOMBRE},q))).then(r=>r.json());
function toast(t){let d=$("toast");if(!d){d=document.createElement("div");d.id="toast";document.body.appendChild(d);}d.textContent=t;d.className="on";clearTimeout(d._t);d._t=setTimeout(()=>d.className="",3500);}

function cargar(){
  $("estado").textContent="Actualizando…";
  return api({accion:"inventario",todo:1,n:300}).then(r=>{
    if(!r.ok){ if(r.error=="PIN"){ PIN="";localStorage.removeItem("pin_encargado");login("PIN incorrecto"); } else $("estado").textContent="⚠️ "+r.error; return; }
    D=r; $("estado").textContent="👤 "+NOMBRE+" · 🟢 actualizado "+new Date().toLocaleTimeString("es-VE",{hour:"2-digit",minute:"2-digit"}); pintar();
  }).catch(()=>{$("estado").textContent="🔴 Sin conexión";});
}
const estado=i=>i.cantidad<=0?"agotado":i.cantidad<i.minimo?"bajo":"ok";
const ETQ={ok:"✓ En stock",bajo:"⚠ Bajo mínimo",agotado:"✕ Agotado"};

function pintar(){
  const I=D.insumos||[];
  $("k-total").textContent=I.length; $("k-bajo").textContent=I.filter(i=>estado(i)=="bajo").length; $("k-agot").textContent=I.filter(i=>estado(i)=="agotado").length;
  const val=I.reduce((s,i)=>s+(i.costo!==""&&i.costo!=null?Math.max(0,i.cantidad)*Number(i.costo):0),0); $("k-val").textContent=usd(val);
  const nf=I.filter(i=>i.falta>0).length; $("t-cmp").style.display=nf?"inline-block":"none"; $("t-cmp").textContent=nf;
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==TAB));
  ["prod","rec","mov","cmp"].forEach(t=>$("v-"+t).style.display=t==TAB?"block":"none");
  $("nuevo").style.display=TAB=="prod"?"":"none";
  if(TAB=="prod") pintarProd(); if(TAB=="rec") pintarRec(); if(TAB=="mov") pintarMov(); if(TAB=="cmp") pintarCmp();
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
      <div class="p-sub"><span>Mínimo: <b>${fmt(i.minimo)} ${esc(i.unidad)}</b></span><span>${i.costo!==""&&i.costo!=null?"Costo: <b>"+usd(i.costo)+"</b>/"+esc(i.unidad):"Sin costo"}</span></div>
      ${u.length?`<div class="p-sub" style="margin-top:4px"><span>🍱 Se descuenta en: ${u.map(esc).join(", ")}</span></div>`:""}
      ${i.nota?`<div class="p-sub" style="margin-top:4px"><span>📝 ${esc(i.nota)}</span></div>`:""}
      <div class="p-bts"><button class="b3d verde" data-m="entrada" data-i="${esc(i.insumo)}">＋ Entrada</button><button class="b3d rojo" data-m="salida" data-i="${esc(i.insumo)}">－ Salida</button>
      <button class="b3d" data-m="ajuste" data-i="${esc(i.insumo)}">⚖ Ajuste</button><button class="b3d vino" data-e="${esc(i.insumo)}" title="Editar">✏️</button></div></article>`;}).join("")||`<div class="vacio vidrio">No hay productos con ese filtro.</div>`;
  $("l-prod").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>mover(b.dataset.i,b.dataset.m));
  $("l-prod").querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>editar(b.dataset.e));
}
function usosMenu(){ const u={}; Object.keys(D.recetas||{}).forEach(p=>(D.recetas[p]||[]).forEach(x=>{const k=x.insumo.toLowerCase();(u[k]=u[k]||[]).push(p);})); return u; }
function modoDe(items){ if(!items||!items.length) return "nada"; return items.length==1&&Number(items[0].cantidad)==1?"propio":"receta"; }
function pintarRec(){
  const P=D.productos||[], R=D.recetas||{};
  const busca=n=>{const k=Object.keys(R).find(x=>x.toLowerCase()==n.toLowerCase());return k?R[k]:[];};
  const inv={}; (D.insumos||[]).forEach(i=>inv[i.insumo.toLowerCase()]=i);
  $("l-rec").innerHTML=P.map(p=>{ const it=busca(p.nombre), modo=modoDe(it);
    const agot=it.some(x=>{const i=inv[x.insumo.toLowerCase()];return !i||i.cantidad<x.cantidad;});
    const desc= modo=="nada"?`<span class="badge info">Sin descuento automático</span>`:
      modo=="propio"?`<span class="badge ok">Stock propio</span> <b>${esc(it[0].insumo)}</b> · 1 por unidad`:
      `<span class="badge bajo">Receta</span><br>`+it.map(x=>{const i=inv[x.insumo.toLowerCase()];return `• <b>${fmt(x.cantidad)} ${esc(i?i.unidad:"")}</b> ${esc(x.insumo)}`;}).join("<br>");
    return `<article class="card rec-c"><div class="rec-top"><div><h3>${esc(p.nombre)}</h3><div class="p-meta"><span class="badge info">${esc(p.cat||"Menú")}</span>${agot?`<span class="badge agotado">✕ Agotado en el menú</span>`:""}</div></div>
      <button class="b3d vino" data-r="${esc(p.nombre)}">✏️ Editar</button></div><div class="rec-l">${desc}</div></article>`;}).join("")||`<div class="vacio vidrio">No hay productos en el menú.</div>`;
  $("l-rec").querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>receta(b.dataset.r,busca(b.dataset.r)));
}
function pintarMov(){
  const tipos=["todos","venta","entrada","salida","ajuste"];
  $("chips-mov").innerHTML=tipos.map(t=>`<button class="chip ${MOVT==t?"on":""}" data-t="${t}">${t=="todos"?"Todos":t[0].toUpperCase()+t.slice(1)}</button>`).join("");
  $("chips-mov").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{MOVT=b.dataset.t;pintar();});
  const L=(D.movimientos||[]).filter(m=>MOVT=="todos"||m.Tipo==MOVT).slice(0,200);
  $("l-mov").innerHTML=L.map(m=>{ const neg=m.Tipo=="venta"||m.Tipo=="salida"||(m.Tipo=="ajuste"&&Number(String(m.Cantidad).replace(",","."))<0);
    const q=Math.abs(Number(String(m.Cantidad).replace(",","."))||0);
    return `<div class="card mov"><div class="m-h">${esc(String(m.Fecha).slice(5).split("-").reverse().join("/"))}<br><b>${esc(m.Hora)}</b></div>
      <div class="m-i"><b>${esc(m.Insumo)}</b> <span class="badge ${esc(m.Tipo)}">${esc(m.Tipo)}</span></div>
      <div class="m-q ${neg?"neg":"pos"}">${neg?"−":"+"}${fmt(q)}<br><small style="font-weight:600;color:var(--txt-3)">queda ${esc(m.Queda)}</small></div>
      <div class="m-n">${m["Quién"]?"👤 "+esc(m["Quién"])+" · ":""}${esc(m.Nota||"")}</div></div>`;}).join("")||`<div class="vacio vidrio">Sin movimientos.</div>`;
}
function textoCompras(f){
  const d=new Date().toLocaleDateString("es-VE",{weekday:"long",day:"numeric",month:"long"});
  return `🛒 *Lista de compras · ${LC.NOMBRE||"Alo Chinito"}*\n${d}\n\n`+f.map(i=>`• ${i.insumo}: ${fmt(i.falta)} ${i.unidad} (hay ${fmt(i.cantidad)}, mínimo ${fmt(i.minimo)})`).join("\n")+(NOMBRE?`\n\nPreparada por ${NOMBRE}.`:"");
}
function pintarCmp(){
  const f=(D.insumos||[]).filter(i=>i.falta>0).sort((a,b)=>a.cantidad/(a.minimo||1)-b.cantidad/(b.minimo||1));
  const costo=f.reduce((s,i)=>s+(i.costo!==""&&i.costo!=null?i.falta*Number(i.costo):0),0);
  $("l-cmp").innerHTML=f.map(i=>`<div class="card cmp"><div><b>${esc(i.insumo)}</b><div class="p-meta"><span class="badge ${estado(i)}">${ETQ[estado(i)]}</span><span class="badge info">hay ${fmt(i.cantidad)} · mín ${fmt(i.minimo)}</span></div></div><div class="c-q">${fmt(i.falta)} ${esc(i.unidad)}</div></div>`).join("")||`<div class="vacio vidrio">✅ Todo está sobre el mínimo.</div>`;
  $("cmp-bts").innerHTML=f.length?`${costo?`<div class="vidrio" style="padding:10px 14px;text-align:center">Costo estimado: <b style="color:#86efac">${usd(costo)}</b></div>`:""}
    <a class="b3d verde" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(textoCompras(f))}">🟢 Enviar por WhatsApp</a><button class="b3d vino" id="c-copiar">📋 Copiar texto</button>`:"";
  const c=$("c-copiar"); if(c) c.onclick=()=>{ (navigator.clipboard?navigator.clipboard.writeText(textoCompras(f)):Promise.reject()).then(()=>toast("📋 Copiado")).catch(()=>prompt("Copia la lista:",textoCompras(f))); };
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
  const m=modal(`<h3>${i?"✏️ Editar · "+esc(i.insumo):"➕ Nuevo producto / insumo"}</h3><p>${i?"El nombre no se cambia para no romper las recetas.":"Puede ser un insumo de cocina (arroz, pollo) o un producto que se vende tal cual (refresco)."}</p>
    ${i?"":`<label>Nombre</label><input id="e-n" placeholder="Ej: Lumpias congeladas">`}
    <div class="fila2"><div><label>Categoría</label><input id="e-c" list="e-cats" value="${esc(i?i.categoria:"")}" placeholder="Cocina"><datalist id="e-cats">${cats.map(c=>`<option value="${esc(c)}">`).join("")}</datalist></div>
    <div><label>Unidad</label><input id="e-u" list="e-us" value="${esc(i?i.unidad:"")}" placeholder="und, kg, L"><datalist id="e-us"><option value="und"><option value="kg"><option value="g"><option value="L"><option value="porción"><option value="manojos"></datalist></div></div>
    <div class="fila2">${i?"":`<div><label>Stock inicial</label><input id="e-s" type="number" inputmode="decimal" min="0" step="any" value="0"></div>`}
    <div><label>Stock mínimo</label><input id="e-m" type="number" inputmode="decimal" min="0" step="any" value="${i?i.minimo:""}"></div>
    <div><label>Costo por unidad ($, opcional)</label><input id="e-$" type="number" inputmode="decimal" min="0" step="any" value="${i&&i.costo!==""?i.costo:""}"></div></div>
    <label>Nota</label><input id="e-t" value="${esc(i?i.nota:"")}" placeholder="Opcional">
    <div class="aviso-m" id="e-err"></div><div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="e-ok">Guardar</button></div>`);
  const v=s=>(m.querySelector(s)||{value:""}).value.trim();
  m.querySelector("#e-ok").onclick=()=>{
    const nom=i?i.insumo:v("#e-n"), err=m.querySelector("#e-err");
    if(!nom||!v("#e-u")){err.textContent="Escribe el nombre y la unidad";return;}
    if(!i&&D.insumos.some(x=>x.insumo.toLowerCase()==nom.toLowerCase())){err.textContent="Ya existe un producto con ese nombre";return;}
    const b=m.querySelector("#e-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"insumo",insumo:nom,unidad:v("#e-u"),categoria:v("#e-c")||"General",minimo:v("#e-m")||"0",costo:v("#e-$"),nota:v("#e-t"),cantidad:i?"":(v("#e-s")||"0")}).then(r=>{
      if(!r.ok){err.textContent=r.error;b.disabled=false;b.textContent="Guardar";return;} m.remove(); toast("✅ Guardado"); cargar(); }).catch(()=>{err.textContent="Sin conexión";b.disabled=false;b.textContent="Guardar";});
  };
}
function receta(prod,items){
  let modo=modoDe(items), filas=(items||[]).map(x=>({insumo:x.insumo,cantidad:x.cantidad}));
  const opts=sel=>`<option value="">Elige…</option>`+(D.insumos||[]).map(i=>`<option ${i.insumo==sel?"selected":""} value="${esc(i.insumo)}">${esc(i.insumo)} (${esc(i.unidad)})</option>`).join("");
  const m=modal(`<h3>🍱 ${esc(prod)}</h3><p>¿Qué descuenta del inventario cada vez que la caja aprueba 1 unidad?</p>
    <div class="modo"><button class="b3d vino" data-mo="nada">Nada</button><button class="b3d vino" data-mo="propio">Stock propio</button><button class="b3d vino" data-mo="receta">Receta</button></div>
    <div id="r-cuerpo"></div><div class="aviso-m" id="r-err"></div>
    <div class="acc"><button class="b3d vino" data-x>Cancelar</button><button class="b3d verde" id="r-ok">Guardar</button></div>`);
  function dibujar(){
    m.querySelectorAll("[data-mo]").forEach(b=>{ b.className="b3d "+(b.dataset.mo==modo?"":"vino"); });
    const c=m.querySelector("#r-cuerpo");
    if(modo=="nada"){ c.innerHTML=`<p>Este producto no descuenta nada.</p>`; return; }
    if(modo=="propio"){ c.innerHTML=`<label>Producto en inventario</label><select id="r-p">${opts(filas[0]&&filas[0].insumo)}</select><p style="margin-top:6px">Se descuenta 1 por cada unidad vendida.</p>`;
      m.querySelector("#r-p").onchange=e=>{ filas=[{insumo:e.target.value,cantidad:1}]; }; return; }
    if(!filas.length) filas=[{insumo:"",cantidad:""}];
    c.innerHTML=`<label>Insumos por 1 unidad</label>`+filas.map((f,k)=>`<div class="r-fila"><select data-k="${k}">${opts(f.insumo)}</select><input data-q="${k}" type="number" inputmode="decimal" min="0" step="any" placeholder="Cant." value="${f.cantidad}"><button data-del="${k}">🗑</button></div>`).join("")+
      `<button class="b3d vino" id="r-mas" style="width:100%;margin-top:4px">＋ Agregar insumo</button>`;
    c.querySelectorAll("[data-k]").forEach(s=>s.onchange=()=>filas[s.dataset.k].insumo=s.value);
    c.querySelectorAll("[data-q]").forEach(s=>s.oninput=()=>filas[s.dataset.q].cantidad=s.value);
    c.querySelectorAll("[data-del]").forEach(s=>s.onclick=()=>{ filas.splice(s.dataset.del,1); dibujar(); });
    m.querySelector("#r-mas").onclick=()=>{ filas.push({insumo:"",cantidad:""}); dibujar(); };
  }
  m.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{ if(b.dataset.mo!=modo){ modo=b.dataset.mo; if(modo=="propio") filas=filas.slice(0,1).map(f=>({insumo:f.insumo,cantidad:1})); } dibujar(); });
  dibujar();
  m.querySelector("#r-ok").onclick=()=>{
    const err=m.querySelector("#r-err");
    const it=modo=="nada"?[]:filas.filter(f=>f.insumo).map(f=>({insumo:f.insumo,cantidad:modo=="propio"?1:Number(String(f.cantidad).replace(",","."))||0}));
    if(modo!="nada"&&!it.length){err.textContent="Elige al menos un insumo";return;}
    if(it.some(x=>!(x.cantidad>0))){err.textContent="Cada insumo necesita una cantidad mayor que 0";return;}
    const b=m.querySelector("#r-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"receta",producto:prod,items:JSON.stringify(it)}).then(r=>{ if(!r.ok){err.textContent=r.error;b.disabled=false;b.textContent="Guardar";return;} m.remove(); toast("✅ Receta guardada"); cargar(); })
      .catch(()=>{err.textContent="Sin conexión";b.disabled=false;b.textContent="Guardar";});
  };
}

/* ---------- arranque ---------- */
function login(msg){ $("login").style.display="flex"; $("login-msg").textContent=msg||""; $("nombre").value=NOMBRE; }
$("entrar").onclick=()=>{ const p=$("pin").value.trim(), n=$("nombre").value.trim(); if(!n){$("login-msg").textContent="Escribe tu nombre";return;} if(!p) return;
  PIN=p; NOMBRE=n; localStorage.setItem("pin_encargado",p); localStorage.setItem("encargado_nombre",n); $("login").style.display="none"; cargar(); };
$("pin").onkeydown=e=>{ if(e.key=="Enter") $("entrar").click(); };
$("salir").onclick=()=>{ PIN=""; localStorage.removeItem("pin_encargado"); login(); };
$("recargar").onclick=()=>cargar();
$("nuevo").onclick=()=>editar(null);
$("q").oninput=e=>{ Q=e.target.value; pintarProd(); };
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{ TAB=b.dataset.t; pintar(); });
document.querySelectorAll(".kpi").forEach(b=>b.onclick=()=>{ TAB="prod"; FILTRO=b.dataset.ir; CAT="Todas"; pintar(); });
if(!/^https:\/\/script\.google\.com\//.test(API)) $("estado").textContent="⚠️ Falta la URL del sistema en config.js.";
else if(!PIN||!NOMBRE) login(); else cargar();
setInterval(()=>{ if(PIN&&!document.querySelector(".modal")&&document.visibilityState=="visible") cargar(); },60000);
})();
