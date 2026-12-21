// Alo Chinito · Cocina · «Entregar turno / Conteo» y «Recibir turno» (v6). Conteo semanal (domingo); se puede entregar otro día si cambia el cocinero.
// El cocinero escribe lo que QUEDÓ de cada insumo (kg o g, L o ml). No ve existencias del sistema (conteo a ciegas),
// ni costos, ni precios: solo nombres y unidades. Los cálculos y costos los ve el encargado en la app Inventario.
(function(){
const LC=window.LC||{}, API=LC.API||"";
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=n=>(Math.round(n*10000)/10000).toLocaleString("es-VE",{maximumFractionDigits:4});
const pin=()=>localStorage.getItem("pin_cocina")||"";
const api=q=>fetch(API+"?"+new URLSearchParams(Object.assign({app:LC.APP||"lochinito",rol:"cocina",pin:pin()},q))).then(r=>r.json());
const BORR="turno_borrador";
// unidades: masa (kg/g) y volumen (L/ml)
const UB=u=>{ const k=String(u||"").trim().toLowerCase().replace(/\.$/,"");
  if(/^(kg|kgs|kilo|kilos|kilogramos?)$/.test(k)) return {g:"masa",f:1000}; if(/^(g|gr|grs|gramos?)$/.test(k)) return {g:"masa",f:1};
  if(/^(l|lt|lts|litros?)$/.test(k)) return {g:"vol",f:1000}; if(/^(ml|cc|mililitros?)$/.test(k)) return {g:"vol",f:1}; return null; };
const OPC={masa:["kg","g"],vol:["L","ml"]};
function numVE(t){ let s=String(t==null?"":t).replace(/[^\d.,-]/g,""); if(!s) return NaN;
  if(s.indexOf(",")>=0) s=s.replace(/\./g,"").replace(",","."); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,""); return parseFloat(s); }
// "1,5 kg" / "300" + unidad elegida → cantidad en la unidad del insumo
function leer(texto,uIns,uSel){
  const t=String(texto||"").trim(); if(!t) return {vacio:true};
  const m=t.match(/^(-?[\d.,]+)\s*([a-zA-Záéíóú.]*)\s*$/); if(!m) return {error:"No se entiende"};
  const n=numVE(m[1]); if(isNaN(n)||n<0) return {error:"Cantidad inválida"};
  const u=m[2]?m[2].replace(/\.$/,""):(uSel||uIns);
  if(u.toLowerCase()==String(uIns).toLowerCase()) return {cantidad:n};
  const a=UB(u), b=UB(uIns); if(!a||!b||a.g!=b.g) return {error:"No se puede pasar a "+uIns};
  return {cantidad:n*a.f/b.f};
}

let INS=[], V={}, US={}, NOMBRE="";
(function(){ const st=document.createElement("style"); st.textContent=`
#turno-btn{background:linear-gradient(180deg,#ffe08a,#f4b400)!important;color:#3a0507!important;font-weight:800!important}
.tu-capa{position:fixed;inset:0;z-index:60;background:rgba(20,2,3,.86);overflow:auto;-webkit-overflow-scrolling:touch}
.tu-hoja{max-width:560px;margin:0 auto;min-height:100%;padding:16px 14px 110px;background:linear-gradient(170deg,rgba(110,14,18,.98),rgba(45,4,6,.99));color:#fff}
.tu-hoja h2{font-size:1.3rem;font-weight:800;color:#ffd23f;margin:2px 0 4px}
.tu-hoja p{color:rgba(255,255,255,.8);font-size:.92rem;line-height:1.4;margin:0 0 10px}
.tu-hoja label.tu-l{display:block;font-size:.78rem;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:rgba(255,255,255,.75);margin:10px 0 4px}
.tu-hoja input{width:100%;padding:12px;font:inherit;font-size:1.05rem;border-radius:12px}
.tu-ult{font-size:.85rem;background:rgba(0,0,0,.28);border-radius:12px;padding:8px 10px;margin:8px 0}
.tu-cat{margin-top:14px;font-weight:800;color:#ffd23f;font-size:1rem;display:flex;justify-content:space-between;align-items:center}
.tu-cat small{color:rgba(255,255,255,.7);font-weight:600}
details.tu-otros>summary{list-style:none;cursor:pointer;margin-top:14px;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.25);font-weight:700}
.tu-f{display:grid;grid-template-columns:1fr 112px;gap:6px 10px;align-items:center;padding:10px 12px;margin-top:8px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,210,63,.25)}
.tu-f.lleno{border-color:#4ade80;background:rgba(20,90,40,.35)}.tu-f.mal{border-color:#ff6b5b}
.tu-f b{font-size:1rem;line-height:1.2}.tu-f .tu-u{display:block;font-size:.75rem;color:rgba(255,255,255,.65);font-weight:600}
.tu-f input{text-align:right;padding:10px}
.tu-seg{grid-column:1/3;display:flex;gap:6px;align-items:center;justify-content:space-between}
.tu-seg span{font-size:.8rem;color:rgba(255,255,255,.75)}.tu-seg .tu-ok{color:#86efac;font-weight:700}.tu-seg .tu-err{color:#ffb4ab;font-weight:700}
.tu-seg div{display:flex;gap:4px}
.tu-seg button{border:1px solid rgba(255,210,63,.5);background:transparent;color:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-weight:700;font-size:.85rem}
.tu-seg button.on{background:#ffd23f;color:#3a0507;border-color:#ffd23f}
.tu-pie{position:fixed;left:0;right:0;bottom:0;z-index:61;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(45,4,6,0),rgba(45,4,6,.98) 30%)}
.tu-pie div{max-width:560px;margin:0 auto;display:grid;grid-template-columns:1fr 1.6fr;gap:10px}
.tu-pie button,.tu-big{padding:14px;border:0;border-radius:14px;font:inherit;font-weight:800;font-size:1rem;color:#fff;background:#1e7a3c;box-shadow:0 4px 0 #0f4a22}
.tu-pie button.gris,.tu-big.gris{background:#6b5a50;box-shadow:0 4px 0 #3e322b}
.tu-pie button:disabled{opacity:.6}
.tu-prog{text-align:center;font-size:.85rem;color:rgba(255,255,255,.8);margin-bottom:6px}
.tu-res{background:rgba(0,0,0,.3);border-radius:14px;padding:10px 12px;margin-top:10px;line-height:1.6;font-size:.95rem}
.tu-aviso{color:#ffd76a;font-weight:700;margin-top:10px}.tu-error{color:#ffb4ab;font-weight:700;min-height:1.2em;margin-top:8px}
.tu-big{display:block;width:100%;margin-top:10px}
#recibir-btn{background:linear-gradient(180deg,#bbf7d0,#4ade80)!important;color:#0b3d1c!important;font-weight:800!important}
.tu-r{padding:10px 12px;margin-top:8px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,210,63,.25)}
.tu-r.ok{border-color:#4ade80}.tu-r.dif{border-color:#ffb020}.tu-r.mal{border-color:#ff6b5b}
.tu-r .tu-rt{display:flex;justify-content:space-between;gap:8px;align-items:center}
.tu-r .tu-rt small{display:block;font-size:.78rem;color:rgba(255,255,255,.7);font-weight:600}
.tu-r .tu-rb{display:flex;gap:6px;margin-top:8px;align-items:center}
.tu-r .tu-rb button{border:1px solid rgba(255,210,63,.5);background:transparent;color:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-weight:700;font-size:.85rem;white-space:nowrap}
.tu-r .tu-rb button.on{background:#4ade80;color:#0b3d1c;border-color:#4ade80}
.tu-r .tu-rb input{flex:1;min-width:0;padding:8px 10px;text-align:right;font-size:1rem}
.tu-r .tu-rp{font-size:.8rem;margin-top:4px;color:rgba(255,255,255,.75)}
.tu-sep{border:0;border-top:2px dashed rgba(255,210,63,.4);margin:18px 0 6px}`; document.head.appendChild(st); })();

function cerrar(){ const c=$("tu-capa"); if(c) c.remove(); }
function guardarBorrador(){ try{ localStorage.setItem(BORR,JSON.stringify({V,US,t:Date.now()})); }catch(e){} }
function abrir(){
  if(!pin()){ alert("Primero entra con tu PIN de cocina."); return; }
  NOMBRE=localStorage.getItem("cocina_nombre")||"";
  try{ const b=JSON.parse(localStorage.getItem(BORR)||"null"); if(b&&Date.now()-b.t<12*3600e3){ V=b.V||{}; US=b.US||{}; } else { V={}; US={}; } }catch(e){ V={}; US={}; }
  const c=document.createElement("div"); c.className="tu-capa"; c.id="tu-capa";
  c.innerHTML=`<div class="tu-hoja"><h2>📋 Entregar turno · Conteo</h2><p>Cargando insumos…</p></div>`;
  document.body.appendChild(c);
  api({accion:"turno"}).then(r=>{
    if(!r.ok){ c.querySelector(".tu-hoja").innerHTML=`<h2>📋 Entregar turno</h2><p class="tu-error">${r.error=="PIN"?"PIN incorrecto. Sal y vuelve a entrar.":esc(r.error)}</p><button class="tu-big gris" id="tu-x">Cerrar</button>`; $("tu-x").onclick=cerrar; return; }
    INS=r.insumos||[]; pintar(r.ultimo);
  }).catch(()=>{ c.querySelector(".tu-hoja").innerHTML=`<h2>📋 Entregar turno</h2><p class="tu-error">Sin conexión. Intenta de nuevo.</p><button class="tu-big gris" id="tu-x">Cerrar</button>`; $("tu-x").onclick=cerrar; });
}
function fila(i,k){
  const g=(UB(i.unidad)||{}).g, opc=g?OPC[g]:null, sel=US[i.insumo]||i.unidad;
  return `<div class="tu-f" data-k="${k}"><div><b>${esc(i.insumo)}</b><span class="tu-u">en ${esc(i.unidad)}</span></div>
    <input data-v="${k}" inputmode="decimal" autocomplete="off" placeholder="Quedó" value="${esc(V[i.insumo]||"")}">
    <div class="tu-seg"><span data-p="${k}"></span>${opc?`<div>${opc.map(u=>`<button type="button" data-u="${k}" data-uu="${u}" class="${sel.toLowerCase()==u.toLowerCase()?"on":""}">${u}</button>`).join("")}</div>`:`<div><span>${esc(i.unidad)}</span></div>`}</div></div>`;
}
function pintar(ultimo){
  const h=$("tu-capa").querySelector(".tu-hoja");
  const coc=INS.filter(i=>(i.categoria||"")=="Cocina"), otros=INS.filter(i=>(i.categoria||"")!="Cocina");
  h.innerHTML=`<h2>📋 Entregar turno · Conteo</h2>
    <div class="tu-ult">📅 El conteo es <b>semanal</b>: se hace el <b>domingo</b> al cerrar. Si cambia el cocinero a mitad de semana, también puedes entregarlo ese día.</div>
    <p>Cuenta lo que <b>QUEDÓ</b> de cada insumo y escríbelo. Puedes escribir en <b>kg o g</b>, <b>L o ml</b> (ej: <b>1,5 kg</b>, <b>300 g</b>, <b>700 ml</b>).</p>
    <label class="tu-l">Tu nombre (quien entrega el turno)</label><input id="tu-nom" value="${esc(NOMBRE)}" placeholder="Nombre del cocinero" autocomplete="name">
    ${ultimo?`<div class="tu-ult">🕘 Último turno entregado: <b>${esc(String(ultimo.fecha).split("-").reverse().join("/"))} ${esc(ultimo.hora)}</b> por <b>${esc(ultimo.cocinero)}</b></div>`:`<div class="tu-ult">Es el primer conteo: cuenta todo lo de cocina.</div>`}
    <div class="tu-cat">🥕 Insumos de cocina <small>${coc.length}</small></div>${coc.map(i=>fila(i,INS.indexOf(i))).join("")||"<p>No hay insumos de cocina.</p>"}
    ${otros.length?`<details class="tu-otros"><summary>📦 Otros (empaques, bebidas…) · opcional · ${otros.length}</summary>${otros.map(i=>fila(i,INS.indexOf(i))).join("")}</details>`:""}
    <div class="tu-error" id="tu-err"></div>
    <div class="tu-pie"><p class="tu-prog" id="tu-prog"></p><div><button class="gris" id="tu-cancel">Cancelar</button><button id="tu-ok">✅ Entregar turno</button></div></div>`;
  h.querySelectorAll("[data-v]").forEach(x=>x.oninput=()=>{ V[INS[x.dataset.v].insumo]=x.value; guardarBorrador(); prev(x.dataset.v); });
  h.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{ const i=INS[b.dataset.u]; US[i.insumo]=b.dataset.uu; guardarBorrador();
    h.querySelectorAll(`[data-u="${b.dataset.u}"]`).forEach(y=>y.classList.toggle("on",y==b)); prev(b.dataset.u); });
  $("tu-nom").oninput=e=>{ NOMBRE=e.target.value.trim(); };
  $("tu-cancel").onclick=cerrar;
  $("tu-ok").onclick=revisar;
  INS.forEach((_,k)=>prev(k));
}
function prev(k){
  const i=INS[k], f=document.querySelector(`.tu-f[data-k="${k}"]`); if(!f) return;
  const r=leer(V[i.insumo],i.unidad,US[i.insumo]), p=f.querySelector(`[data-p="${k}"]`);
  f.classList.toggle("lleno",r.cantidad!=null); f.classList.toggle("mal",!!r.error);
  p.innerHTML=r.vacio?"Sin contar":r.error?`<span class="tu-err">⚠ ${esc(r.error)}</span>`:`<span class="tu-ok">✓ Quedó ${fmt(r.cantidad)} ${esc(i.unidad)}</span>`;
  const n=INS.filter(x=>leer(V[x.insumo],x.unidad,US[x.insumo]).cantidad!=null).length, nc=INS.filter(x=>x.categoria=="Cocina").length;
  const pr=$("tu-prog"); if(pr) pr.textContent=`Contados: ${n} · insumos de cocina: ${nc}`;
}
function revisar(){
  const err=$("tu-err"); err.textContent="";
  NOMBRE=($("tu-nom").value||"").trim();
  if(!NOMBRE){ err.textContent="Escribe tu nombre: el turno queda a tu nombre."; $("tu-nom").focus(); return; }
  const malos=INS.filter(i=>leer(V[i.insumo],i.unidad,US[i.insumo]).error);
  if(malos.length){ err.textContent="Revisa: "+malos.map(i=>i.insumo).join(", "); return; }
  const L=INS.map(i=>({i,r:leer(V[i.insumo],i.unidad,US[i.insumo])})).filter(x=>x.r.cantidad!=null);
  if(!L.length){ err.textContent="Escribe cuánto quedó de al menos un insumo."; return; }
  const sin=INS.filter(i=>i.categoria=="Cocina"&&leer(V[i.insumo],i.unidad,US[i.insumo]).vacio);
  const c=document.createElement("div"); c.className="tu-capa"; c.id="tu-conf"; c.style.zIndex=70;
  c.innerHTML=`<div class="tu-hoja"><h2>¿Entregar el turno?</h2><p>Revisa lo que contaste. Queda a nombre de <b>${esc(NOMBRE)}</b>.</p>
    <div class="tu-res">${L.map(x=>`• <b>${esc(x.i.insumo)}</b>: quedó ${fmt(x.r.cantidad)} ${esc(x.i.unidad)}${/[a-z]/i.test(V[x.i.insumo])||(US[x.i.insumo]||x.i.unidad)==x.i.unidad?"":` <small>(${esc(V[x.i.insumo])} ${esc(US[x.i.insumo])})</small>`}`).join("<br>")}</div>
    ${sin.length?`<div class="tu-aviso">⚠️ Sin contar (no se cambian): ${sin.map(i=>esc(i.insumo)).join(", ")}</div>`:""}
    <div class="tu-error" id="tu-err2"></div>
    <button class="tu-big" id="tu-si">✅ Sí, entregar turno</button><button class="tu-big gris" id="tu-no">Corregir</button></div>`;
  document.body.appendChild(c);
  $("tu-no").onclick=()=>c.remove();
  $("tu-si").onclick=()=>{
    const b=$("tu-si"); b.disabled=true; b.textContent="Guardando…";
    localStorage.setItem("cocina_nombre",NOMBRE);
    api({accion:"cerrarturno",cocinero:NOMBRE,conteo:JSON.stringify(L.map(x=>({insumo:x.i.insumo,texto:V[x.i.insumo],unidad:US[x.i.insumo]||x.i.unidad})))}).then(r=>{
      if(!r.ok){ $("tu-err2").textContent=r.error; b.disabled=false; b.textContent="✅ Sí, entregar turno"; return; }
      localStorage.removeItem(BORR); V={}; US={}; c.remove();
      $("tu-capa").querySelector(".tu-hoja").innerHTML=`<div style="text-align:center;padding-top:30px"><div style="font-size:64px">✅</div><h2>Turno entregado</h2>
        <p>${esc(r.fecha.split("-").reverse().join("/"))} · ${esc(r.hora)} · <b>${esc(r.cocinero)}</b><br>Código ${esc(r.turno)}</p>
        <div class="tu-res" style="text-align:left">${r.contados.map(x=>`• ${esc(x.insumo)}: ${fmt(x.quedo)} ${esc(x.unidad)}`).join("<br>")}</div>
        <p style="margin-top:12px">¡Gracias! El encargado verá el resumen del turno.</p></div><hr class="tu-sep"><div id="tu-recibe"></div>`;
      formRecibir($("tu-recibe"),{turno:r.turno,fecha:r.fecha,hora:r.hora,cocinero:r.cocinero,cantidades:(r.contados||[]).map(x=>({insumo:x.insumo,unidad:x.unidad,quedo:Number(x.quedo)}))},true);
    }).catch(()=>{ $("tu-err2").textContent="Sin conexión. Intenta de nuevo."; b.disabled=false; b.textContent="✅ Sí, entregar turno"; });
  };
}
/* ---------- Recibir turno: el cocinero que entra confirma lo que quedó ---------- */
const fF=f=>String(f||"").split("-").reverse().join("/");
function formRecibir(box,u,mismo){
  const L=(u.cantidades||[]).filter(x=>x&&x.insumo); const R={};
  box.innerHTML=`<h2>📥 Recibe: cocinero que entra</h2>
    <p>${mismo?"Pásale el teléfono al cocinero que entra. ":""}Revisa cada insumo: toca <b>✓ Conforme</b> si está igual, o escribe lo que <b>tú cuentas</b> si es distinto.</p>
    <div class="tu-ult">Turno entregado por <b>${esc(u.cocinero||"—")}</b> · ${esc(fF(u.fecha))} ${esc(u.hora||"")}${u.recibio?`<br>⚠️ Ya lo recibió <b>${esc(u.recibio)}</b> (${esc(fF(u.fechaRecibo))} ${esc(u.horaRecibo||"")}). Si confirmas otra vez, se reemplaza.`:""}</div>
    <label class="tu-l">Recibe: tu nombre</label><input id="tr-nom" placeholder="Nombre del cocinero que recibe" autocomplete="off">
    ${L.length?L.map((x,k)=>`<div class="tu-r ok" data-r="${k}"><div class="tu-rt"><div><b>${esc(x.insumo)}</b><small>Dejó: ${fmt(x.quedo)} ${esc(x.unidad)}</small></div></div>
      <div class="tu-rb"><button type="button" class="on" data-c="${k}">✓ Conforme</button><input data-i="${k}" inputmode="decimal" autocomplete="off" placeholder="Yo cuento…"></div><div class="tu-rp" data-p="${k}"></div></div>`).join(""):`<p>Ese turno no tiene insumos contados.</p>`}
    <div class="tu-error" id="tr-err"></div>
    <button class="tu-big" id="tr-ok">📥 Confirmar recepción</button><button class="tu-big gris" id="tr-luego">${mismo?"Recibir después":"Cerrar"}</button>`;
  const pv=k=>{ const x=L[k], f=box.querySelector(`[data-r="${k}"]`), p=box.querySelector(`[data-p="${k}"]`), t=R[k];
    if(t==null||String(t).trim()===""){ f.className="tu-r ok"; p.textContent=""; box.querySelector(`[data-c="${k}"]`).classList.add("on"); return; }
    box.querySelector(`[data-c="${k}"]`).classList.remove("on");
    const r=leer(t,x.unidad,x.unidad); if(r.error){ f.className="tu-r mal"; p.innerHTML=`<span class="tu-err">⚠ ${esc(r.error)}</span>`; return; }
    const d=Math.round((r.cantidad-x.quedo)*10000)/10000; f.className="tu-r "+(Math.abs(d)>0.00001?"dif":"ok");
    p.innerHTML=Math.abs(d)>0.00001?`Cuentas ${fmt(r.cantidad)} ${esc(x.unidad)} · diferencia <b>${d>0?"+":""}${fmt(d)} ${esc(x.unidad)}</b>`:`<span class="tu-ok">✓ Igual</span>`; };
  box.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const k=b.dataset.c; R[k]=""; box.querySelector(`[data-i="${k}"]`).value=""; pv(k); });
  box.querySelectorAll("[data-i]").forEach(i=>i.oninput=()=>{ R[i.dataset.i]=i.value; pv(i.dataset.i); });
  $("tr-luego").onclick=cerrar;
  $("tr-ok").onclick=()=>{ const err=$("tr-err"); err.textContent="";
    const quien=($("tr-nom").value||"").trim();
    if(!quien){ err.textContent="Escribe tu nombre: la recepción queda a tu nombre."; $("tr-nom").focus(); return; }
    if(mismo&&u.cocinero&&quien.toLowerCase()==String(u.cocinero).trim().toLowerCase()){ err.textContent="Lo recibe el cocinero que entra (otra persona)."; return; }
    const lista=[], malos=[];
    L.forEach((x,k)=>{ const t=R[k]; if(t==null||String(t).trim()===""){ lista.push({insumo:x.insumo}); return; } const r=leer(t,x.unidad,x.unidad); if(r.error) malos.push(x.insumo); else lista.push({insumo:x.insumo,cantidad:r.cantidad}); });
    if(malos.length){ err.textContent="Revisa: "+malos.join(", "); return; }
    const b=$("tr-ok"); b.disabled=true; b.textContent="Guardando…";
    api({accion:"recibirturno",turno:u.turno||"",recibe:quien,recibo:JSON.stringify(lista)}).then(r=>{
      if(!r.ok){ err.textContent=r.error=="PIN"?"PIN incorrecto. Sal y vuelve a entrar.":r.error; b.disabled=false; b.textContent="📥 Confirmar recepción"; return; }
      const D=(r.lineas||[]).filter(x=>Math.abs(x.dif)>0.00001);
      box.innerHTML=`<div style="text-align:center;padding-top:10px"><div style="font-size:56px">📥</div><h2>Turno recibido</h2>
        <p>${esc(fF(r.fecha))} · ${esc(r.hora)} · <b>${esc(r.recibio)}</b> recibió de <b>${esc(u.cocinero||"—")}</b></p>
        <div class="tu-res" style="text-align:left">${D.length?"Diferencias anotadas:<br>"+D.map(x=>`• ${esc(x.insumo)}: dejó ${fmt(x.quedo)}, cuenta ${fmt(x.recibido)} ${esc(x.unidad)} (<b>${x.dif>0?"+":""}${fmt(x.dif)}</b>)`).join("<br>"):"✓ Todo conforme"}</div>
        <button class="tu-big" id="tr-fin">Listo</button></div>`;
      $("tr-fin").onclick=cerrar;
    }).catch(()=>{ err.textContent="Sin conexión. Intenta de nuevo."; b.disabled=false; b.textContent="📥 Confirmar recepción"; });
  };
}
function abrirRecibir(){
  if(!pin()){ alert("Primero entra con tu PIN de cocina."); return; }
  const c=document.createElement("div"); c.className="tu-capa"; c.id="tu-capa";
  c.innerHTML=`<div class="tu-hoja"><h2>📥 Recibir turno</h2><p>Cargando el último turno…</p></div>`;
  document.body.appendChild(c);
  const h=c.querySelector(".tu-hoja");
  const falla=m=>{ h.innerHTML=`<h2>📥 Recibir turno</h2><p class="tu-error">${esc(m)}</p><button class="tu-big gris" id="tu-x">Cerrar</button>`; $("tu-x").onclick=cerrar; };
  const mostrar=u=>{ if(!u||!u.turno||!(u.cantidades||[]).length){ falla("Todavía no hay un turno entregado para recibir."); return; } h.innerHTML=`<div></div>`; formRecibir(h.firstChild,u,false); };
  api({accion:"turno"}).then(r=>{
    if(!r.ok){ falla(r.error=="PIN"?"PIN incorrecto. Sal y vuelve a entrar.":r.error); return; }
    if(r.ultimo&&r.ultimo.cantidades) return mostrar(r.ultimo);
    return api({accion:"ultimoturno"}).then(x=>x.ok?mostrar(x.ultimo):falla(x.error));
  }).catch(()=>falla("Sin conexión. Intenta de nuevo."));
}
const btn=$("turno-btn"); if(btn) btn.onclick=abrir;
const rbtn=$("recibir-btn"); if(rbtn) rbtn.onclick=abrirRecibir;
})();
