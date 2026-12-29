// Alo Chinito · panel común de las apps del personal (caja, cocina, motorizado, mesero). v3 · basado en panel.js v19.
// Pantallas de caja, cocina, mesero y repartidor. Cada HTML define window.ROL antes de cargar este archivo.
(function(){
const LC = window.LC || {};
const ROL = window.ROL;
const NOMBRES = {caja:"Caja", cocina:"Cocina", mesero:"Mesero", repartidor:"Motorizado"};
const CON_NOMBRE = true;                     // todos entran con su nombre: cada paso queda firmado con hora y responsable
const CLAVE_NOMBRE = ROL+"_nombre";
const $ = id => document.getElementById(id);
const esc = s => String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Bolívares a la tasa BCV del día (comun/bs.js). Sin tasa: "" y queda solo el $.
const BSP = u => window.LCBS ? LCBS.pill(u) : "", BST = u => window.LCBS ? LCBS.txt(u) : "";
// Pedidos ya hechos: Bs con la tasa del día del pedido (la de su Nota "Tasa: …", o la BCV de su fecha). comun/bs.js v2.
const BSPo = (u,o) => window.LCBS ? LCBS.pillDe(u,o) : "", BSTo = (u,o) => window.LCBS ? LCBS.txtDe(u,o) : "";
const BSPb = b => window.LCBS ? LCBS.pillBs(b) : "", BSTb = b => window.LCBS ? LCBS.txtBs(b) : "";
const EQ = ROL=="caja"||ROL=="cocina";      // caja y cocina entran con correo y clave (David 2026-12-16)
let SES = EQ ? (localStorage.getItem("es_"+ROL)||"") : "";
let API = "", PIN = EQ ? (SES?"s":"") : (localStorage.getItem("pin_"+ROL) || ""), MESERO = localStorage.getItem(CLAVE_NOMBRE) || "";
let vistos = null, audio = null, ocupado = false;

function parseCSV(t){const R=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}else if(x=='"')q=true;else if(x==','){r.push(c);c=""}else if(x=='\n'){r.push(c);R.push(r);r=[];c=""}else if(x!='\r')c+=x}if(c||r.length){r.push(c);R.push(r)}return R}

function sonar(){ if(window.LCTONO&&LCTONO.play()){ if(navigator.vibrate) navigator.vibrate([300,150,300]); return; }
  try{ if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
    [0,0.25,0.5].forEach(t=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=ROL=="cocina"?660:880;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(0.3,audio.currentTime+t);g.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+t+0.2);o.start(audio.currentTime+t);o.stop(audio.currentTime+t+0.22)});
  }catch(e){}
  if(navigator.vibrate) navigator.vibrate([300,150,300]);
}
const conSes = o => (EQ&&SES) ? Object.assign(o,{es:SES,erol:ROL}) : o;
const apiPost = d => fetch(API+"?app="+encodeURIComponent(LC.APP||"lochinito"),{method:"POST",body:JSON.stringify(conSes(Object.assign({app:LC.APP||"lochinito"},d)))}).then(r=>r.json());
const api = q => (window.LCAPI&&LCAPI.activo()) ? LCAPI(conSes(Object.assign({app:LC.APP||"lochinito"},q))) : fetch(API+"?"+new URLSearchParams(conSes(Object.assign({app:LC.APP||"lochinito"},q)))).then(r=>r.json());
// Avisos al instante (Supabase Realtime): la lista se pide solo cuando cambia; respaldo cada 60 s (10 s si no hay aviso).
const RT = !!(window.LCAPI && LCAPI.activo());
let ULT_CARGA = 0, TOQUE = 0, AVISO = false, MIHASH = "";
["pointerdown","keydown"].forEach(ev=>document.addEventListener(ev,()=>{ TOQUE=Date.now(); },true));
function puedeCargar(){
  if(!RT) return true;
  const ahora=Date.now(), vivo=LCRT.vivo("lc-equipo");
  if(AVISO || ahora-TOQUE<4000) return true;
  if(document.hidden && !window.AloApp) return ahora-ULT_CARGA>300000;
  return ahora-ULT_CARGA>(vivo?55000:9000);
}
function misClaves(){ return ROL=="repartidor" ? [MIHASH?"moto:"+MIHASH:"moto:*"] : ROL=="caja" ? ["lista:caja","motohoy","motos"] : ["lista:"+ROL]; }

function mins(h){ if(!h) return ""; const [a,b]=h.split(":").map(Number); const d=new Date(); let m=d.getHours()*60+d.getMinutes()-(a*60+b); if(m<0)m+=1440; return m<1?"ahora":"hace "+m+" min"; }

// Línea de tiempo del pedido: hora de cada paso, quién lo hizo y cuántos minutos tardó (en rojo si pasa de LIMITE).
let LIMITE=10;
function aMin(h){ const m=String(h||"").match(/^(\d{1,2}):(\d{2})/); return m?(+m[1])*60+(+m[2]):null; }
function linea(o){
  if(o.Tipo!="pedido") return "";
  const pasos=[["📥 Pedido",o.Hora,""],["🧾 Caja",o["Hora en cocina"],o.Cajero],["👨‍🍳 Listo",o["Hora listo"],o.Cocinero],[o.Mesa=="Kiosco"?"🏪 Recogido":o.Mesa?"🍽️ Entregado":"🛵 Entregado",o["Hora entregado"],o["Hora entregado"]?o.Mesero:""]];
  let ant=aMin(o.Hora), html=[];
  for(let i=0;i<pasos.length;i++){
    const [et,h,quien]=pasos[i];
    if(!h){ if(ant!=null){ let m=aMin(new Date().toTimeString().slice(0,5))-ant; if(m<0)m+=1440; html.push(`<span class="tl-esp ${m>LIMITE?"tl-tarde":""}">⏳ ${et.split(" ")[1]}: esperando ${m} min</span>`);} break; }
    let m=null; const x=aMin(h); if(i>0&&ant!=null&&x!=null){ m=x-ant; if(m<0)m+=1440; }
    html.push(`<span class="${m!=null&&m>LIMITE?"tl-tarde":""}">${et} ${esc(h)}${m!=null?" ("+m+" min)":""}${quien?" · "+esc(quien):""}</span>`);
    ant=x;
  }
  return `<div class="tl">${html.join(" → ")}</div>`;
}

// El menú guarda el delivery como "Dirección: … · nota". Se separa para que la dirección solo la vean caja y repartidor.
function partir(n){ n=String(n||""); let dir="", pago="", env="", tasa="", clave="", ubi="", resto=[];
  n.split(/\s·\s/).forEach(x=>{ const t=x.trim(); let m;
    if((m=t.match(/^Tasa:\s*([\d.,]+)$/i))) tasa=m[1]; else if((m=t.match(/^Clave:\s*([A-Za-z0-9]{3}-?[A-Za-z0-9]{0,4})$/i))) clave=m[1].toUpperCase(); else if(/^🏪 (Recoger|Retiro) en el local$/.test(t)) {} else if((m=t.match(/^Ubicación:\s*([\s\S]*)$/i))) ubi=m[1]; else if((m=t.match(/^Delivery:\s*([\s\S]*)$/i))) env=m[1]; else if((m=t.match(/^Dirección:\s*([\s\S]*)$/i))) dir=m[1]; else if((m=t.match(/^Pago:\s*([\s\S]*)$/i))) pago=m[1]; else if(/^(Ref\b|paga con\b)/i.test(t)) pago+=(pago?" · ":"")+t; else if(t) resto.push(t); });
  // La forma y referencia de pago solo la ve caja. Cocina, motorizado y mesero no la ven.
  return {dir, env, pago, tasa, clave, nota:[ROL=="caja"&&env?"🛵 Delivery "+env+" (incluido en el total)":"", ROL=="caja"&&pago?"💳 "+pago:"", ROL=="caja"&&ubi?"📍 Ubicación del cliente: "+ubi:"", resto.join(" · ")].filter(Boolean).join(" · ")}; }

// Repartidor: su GPS para calcular la distancia hasta cada entrega antes de aceptarla.
let YO=null, gpsMsg="";
function iniciarGPS(){
  if(ROL!="repartidor"||!navigator.geolocation) return;
  navigator.geolocation.watchPosition(p=>{ YO={lat:p.coords.latitude,lng:p.coords.longitude}; gpsMsg=""; },
    e=>{ gpsMsg = e.code==1 ? "Activa la ubicación del navegador para ver distancias" : "Buscando tu GPS…"; },
    {enableHighAccuracy:true,maximumAge:15000,timeout:30000});
}
function coords(dir){ const g=String(dir||"").match(/^(-?\d+\.\d+),\s*(-?\d+\.\d+)/); return g?{lat:+g[1],lng:+g[2]}:null; }
function km(a,b){ const R=6371,r=x=>x*Math.PI/180,dLa=r(b.lat-a.lat),dLo=r(b.lng-a.lng);
  const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
function distancia(dir,env,o){
  const c=coords(dir);
  if(!c) return `<div class="dist">📏 Distancia no disponible (dirección escrita a mano)</div>`;
  // Punto de partida: el local (config.js LC.LOCAL "lat,lng"); si aún no está cargado, el GPS del motorizado
  // Punto de partida: el comercio (LC.LOCAL). Ya no se usa el GPS del motorizado (David 2026-12-15)
  const L=coords(window.LC&&LC.LOCAL), ORI=L||YO;
  if(!ORI) return `<div class="dist">📏 ${gpsMsg||"Buscando tu GPS…"}</div>`;
  const d=km(ORI,c), kmN=String(env||"").match(/\(([\d.]+)\s*km/), calle=(L&&kmN)?+kmN[1]:d*1.3, min=Math.max(3,Math.round(calle/25*60));
  const tarifa=(window.LC&&LC.KM_MOTO)||0.25, tope=(window.LC&&LC.TOPE_MOTO)||3; let pago=Math.min(tope,Math.max(tarifa,Math.round(calle*tarifa*100)/100)); const ev=String(env||"").match(/\$\s*([\d.]+)/); if(ev) pago=+ev[1];
  return `<div class="dist">📏 <b>${calle.toFixed(1)} km</b> ${L?"del local al cliente":"de ti al cliente"} por calle (aprox.) · ~${min} min en moto</div><div class="nota" style="font-size:1.15rem">💵 Tu servicio: <b>$${pago.toFixed(2)}</b>${BSPo(pago,o)} <small>(${calle.toFixed(1)} km × $${tarifa.toFixed(2)}${pago>=tope?" · tope $"+tope.toFixed(2):""})</small></div>`;
}

function tarjeta(o){
  let botones="", clase="", titulo="";
  const items = esc(o.Pedido).replace(/\n/g,"<br>");
  const {dir, nota, clave} = partir(o.Nota);
  // 🏪 Recoger en el local hecho por el cliente desde el menú (lleva "Clave: 123" en la Nota): sin motorizado ni delivery
  const ret = o.Mesa=="Kiosco" && clave;
  const lugar = ret ? (ROL=="cocina"?"🏪 RECOGER en el local":"🏪 RECOGER · "+esc(o.Cliente||"")+` · <span class="ret-clave" style="background:#ffd23f;color:#1a1200;border-radius:8px;padding:1px 8px;font-weight:900;white-space:nowrap">🔑 Clave ${esc(verClave(clave))}</span>`) : o.Mesa=="Kiosco" ? (o.Cliente&&ROL!="cocina"?"🏪 Recoge en el local · "+esc(o.Cliente):"🏪 Para retirar en el local") : o.Mesa ? "Mesa "+esc(o.Mesa) : (ROL=="cocina" ? "🛵 Para delivery" : "Delivery · "+esc(o.Cliente));
  if(o.Tipo=="mesonero"){ titulo="🙋 "+lugar+" llama al mesero"; clase="alerta"; botones=`<button data-id="${o.ID}" data-n="atendido">✓ Ya voy</button>`; }
  else if(o.Tipo=="cuenta"){ titulo="🙋 "+lugar+" solicita al mesero"; clase="alerta";
    botones= ROL=="mesero" ? `<div style="width:100%"><div><b>Consumo acumulado de la mesa:</b></div>${o.Pedido?`<div class="items">${items}</div><div class="tot">Total: $${esc(o.Total)}${BSP(o.Total)}</div>`:"<div>Sin pedidos registrados</div>"}
      <textarea id="msg-${o.ID}" rows="2" style="width:100%;margin:6px 0;padding:6px;border-radius:8px;border:1px solid #ccc" placeholder="Mensaje para la mesa">Ya voy a tu mesa.</textarea>
      <button data-id="${o.ID}" data-n="atendido">📨 Responder a la mesa</button>
      <button data-id="${o.ID}" data-n="cobrada" style="background:#5a3a22">💵 Cuenta cobrada · cerrar mesa</button></div>` : ""; }
  else {
    titulo="🍽️ "+lugar;
    if(ROL=="caja" && o.Estado=="nuevo") botones=`<button data-id="${o.ID}" data-n="en cocina">✓ Confirmar y enviar a cocina</button><button class="no" data-id="${o.ID}" data-n="rechazado">✕ Rechazar</button>`;
    if(ROL=="cocina" && o.Estado=="en cocina") botones=`<button data-id="${o.ID}" data-n="listo">${ret?"✓ Listo para recoger":"✓ Listo para enviar"}</button>`;
    if(ROL=="caja" && o.Estado=="listo" && !o.Mesa){ clase="alerta"; titulo="✅ Listo para despachar · "+esc(o.Cliente||""); botones=`<label class="asig"><input type="checkbox" data-asig="${o.ID}" ${MARCADOS.has(String(o.ID))?"checked":""}> 🛵 Marcar para entregar a un motorizado</label>`; }
    if(ROL=="repartidor" && o.Estado=="en camino"){ clase="alerta"; titulo="🛵 "+lugar+" · tu entrega"; botones=esEfectivo(o)?`<button data-id="${o.ID}" data-n="entregado" data-efe="${esc(o.Total)}" data-efebs="${esc(BSTo(o.Total,o))}">✓ Entregado y cobré $${esc(o.Total)}${BSPo(o.Total,o)} en efectivo</button>`:`<button data-id="${o.ID}" data-n="entregado">✓ Entregado al cliente</button>`; }
    if(ROL=="caja" && o.Estado=="en camino" && o.Mesero) titulo+=" · 🛵 "+esc(o.Mesero);
    if(ROL=="caja" && o.Estado=="listo" && ret){ clase="alerta"; titulo="✅ N.º "+esc(o.Num)+" listo · 🏪 RECOGER · "+esc(o.Cliente||"")+` · <span class="ret-clave" style="background:#ffd23f;color:#1a1200;border-radius:8px;padding:1px 8px;font-weight:900;white-space:nowrap">🔑 Clave ${esc(verClave(clave))}</span>`; botones=`<button data-id="${o.ID}" data-n="entregado" data-clave="${esc(clave)}">✓ Recogido por el cliente (cobrado)</button>`; }
    else if(ROL=="caja" && o.Estado=="listo" && o.Mesa=="Kiosco"){ clase="alerta"; titulo="✅ N.º "+esc(o.Num)+" listo · entregar en mostrador"; botones=`<button data-id="${o.ID}" data-n="entregado">✓ Entregado en mostrador</button>`; }
    if(ROL=="caja" && o.Tipo=="pedido" && ["en cocina","listo","en camino"].indexOf(o.Estado)>=0) botones+=`<button class="no" data-id="${o.ID}" data-n="rechazado" data-cancela="1">✕ Cancelar pedido</button>`;
    if(ROL=="caja" && o.Tipo=="pedido" && ["entregado","rechazado"].indexOf(o.Estado)<0){ (window.LCPED=window.LCPED||{})[o.ID]=o; botones+=`<button data-ed="${o.ID}" style="background:#5a3a22">✏️ Editar datos</button>`; }
    if(ROL=="mesero" && o.Estado=="listo"){ clase="alerta"; titulo="✅ "+lugar+" · listo para llevar"; botones=`<button data-id="${o.ID}" data-n="entregado">✓ Entregado</button>`; }
  }
  const tasaTxt = window.LCBS && o.Tipo=="pedido" ? LCBS.infoDe(o) : "";
  const precio = ROL=="caja" && o.Tipo=="pedido" ? `<div class="tot">Total: $${esc(o.Total)}${BSPo(o.Total,o)}${tasaTxt?`<div class="bs-tasa">💱 ${esc(tasaTxt)}</div>`:""}</div>` : "";
  const verDatos = (ROL=="caja"||(ROL=="repartidor"&&o.Estado=="en camino")) && !o.Mesa;
  let extra = ROL=="repartidor" && !o.Mesa ? distancia(dir,partir(o.Nota).env,o) : "";
  if(ROL=="repartidor" && !o.Mesa && esEfectivo(o)){ const pc=(partir(o.Nota).pago.match(/paga con\s*([^·]+)/i)||[])[1]||""; const pn=Number(String(pc).replace(/[^\d.,]/g,"").replace(",",".")); const vu=pn>Number(o.Total)?" · vuelto $"+(pn-Number(o.Total)).toFixed(2).replace(/\.00$/,""):"";
    extra += `<div class="efe">💵 COBRAR EN EFECTIVO: <b>$${esc(o.Total)}</b>${BSPo(o.Total,o)}${pc?"<br><small>Paga con "+esc(pc.trim())+vu+"</small>":""}<br><small>Este dinero lo entregas en caja.</small></div>`; }
  // 2026-12-29: punto marcado a mano en el mapa → confirmar por WhatsApp ANTES de salir
  if((ROL=="repartidor"||ROL=="caja") && !o.Mesa && /MARCADO A MANO/.test(String(dir||o.Nota||""))){ const wn=o.Telefono&&waNum(o.Telefono);
    extra += `<div class="efe" style="background:#fff3cd;border:2px solid #e0a800;color:#5a3a00">⚠️ <b>PUNTO MARCADO A MANO</b><br><small>${ROL=="repartidor"?"Escríbele al cliente antes de salir para confirmar la dirección.":"El motorizado debe confirmar la dirección antes de salir."}</small>${ROL=="repartidor"&&wn?`<br><a target="_blank" rel="noopener" style="display:inline-block;background:#25d366;color:#fff;border-radius:10px;padding:6px 12px;font-weight:800;text-decoration:none;margin-top:6px" href="https://wa.me/${wn}?text=${encodeURIComponent("Hola"+(o.Cliente?" "+String(o.Cliente).split(" ")[0]:"")+", soy el motorizado de Aló Chinito. Antes de salir con tu pedido N.º "+(o.Num||"")+", ¿me confirmas tu dirección exacta?")}">💬 WhatsApp: confirmar dirección</a>`:""}</div>`; }
  if(ROL=="caja" && ret && o.Telefono) extra += `<div class="sub">📞 <a href="tel:${esc(o.Telefono)}">${esc(o.Telefono)}</a> · ${/\(pagado\)/.test(partir(o.Nota).pago)?"✅ Pagó en la app (verifica la referencia)":"💵 Cobrar en caja"} · sin delivery</div>`;
  if(verDatos && o.Telefono) extra += `<div class="sub">📞 <a href="tel:${esc(o.Telefono)}">${esc(o.Telefono)}</a>${ROL=="repartidor"&&waNum(o.Telefono)?` · <a class="wa-cli" target="_blank" rel="noopener" style="display:inline-block;background:#25d366;color:#fff;border-radius:10px;padding:6px 12px;font-weight:800;text-decoration:none;margin-top:4px" href="https://wa.me/${waNum(o.Telefono)}?text=${encodeURIComponent("Hola"+(o.Cliente?" "+String(o.Cliente).split(" ")[0]:"")+", soy el motorizado de Aló Chinito. Ya llegué con tu pedido N.º "+(o.Num||"")+".")}">💬 WhatsApp: ya llegué</a>`:""}</div>`;
  if(verDatos && dir){
    const g = dir.match(/^(-?\d+\.\d+),\s*(-?\d+\.\d+)\s*(?:\((?:Ref:\s*)?([\s\S]*)\))?$/);
    const destino = g ? g[1]+","+g[2] : dir;
    const dg = g ? dirGps(g[1],g[2]) : null;
    const texto = g ? (dg&&dg.t ? "<b>"+esc(dg.t)+"</b>" : "Buscando la dirección…")+(g[3]?"<br>Ref: "+esc(g[3]):"") : esc(dir);
    extra += `<div class="dir">📍 ${texto}${ROL=="caja"&&g?`<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}">🗺️ Ver en el mapa</a>`:""}${ROL=="repartidor"?`<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}">🧭 Cómo llegar</a>`:""}</div>`;
  }
  return `<div class="card ${clase}"><div class="top"><b>${titulo}${o.Num&&o.Tipo=="pedido"?` <span class="num-ped">N.º ${esc(o.Num)}</span>`:""}</b><span>${esc(o.Hora)} · ${mins(o.Hora)}</span></div>
    ${o.Tipo=="pedido"?`<div class="items">${items}</div>`:""}${(ROL=="cocina"||ROL=="caja")&&o.Cliente&&o.Tipo=="pedido"?`<div class="nota">👤 <b>${esc(o.Cliente)}</b></div>`:""}${nota?`<div class="nota">📝 ${esc(nota)}</div>`:""}${extra}${precio}${linea(o)}
    <div class="est">Estado: ${ret&&o.Estado=="entregado"?"recogido ✅":o.Estado=="rechazado"?"❌ "+esc(/^Rechazado\b/.test(o.Respuesta||"")||!o.Respuesta?"rechazado":"cancelado")+(o.Respuesta?" · "+esc(o.Respuesta):""):esc(o.Estado)}</div><div class="bts">${botones}</div></div>`;
}

// Mesero: solo ve las mesas que el dueño le asignó en la hoja (Config · «Mesas de meseros», ej. "Juan: 1,3,5; Ana: 2,4").
let ASIGNA=null;                              // null = aún no se leyó la asignación
function leerAsigna(t){ ASIGNA={}; String(t||"").split(/[;\n|]/).forEach(x=>{ const m=x.match(/^\s*([^:]+?)\s*:\s*(.+)$/); if(m) ASIGNA[m[1].trim().toLowerCase()]=m[2].split(/[,\s]+/).filter(Boolean).map(String); }); }
function misMesas(){ return ASIGNA ? (ASIGNA[(MESERO||"").trim().toLowerCase()]||[]) : []; }
function esMia(m){ return ROL!="mesero" || misMesas().includes(String(m)); }
function pintarMisMesas(){ if(ROL!="mesero") return; let b=$("mis-mesas");
  if(!b){ b=document.createElement("span"); b.id="mis-mesas"; b.style.cssText="font-weight:700;margin:0 8px"; $("salir").before(b); }
  const l=misMesas(); b.textContent= l.length ? "🪑 Tus mesas: "+l.join(", ") : ""; }
// Delivery con pago en línea: no llega a caja hasta que el cliente envía la referencia.
function esperaRef(o){ const n=String(o.Nota||""); return o.Tipo=="pedido"&&!o.Mesa&&o.Estado=="nuevo"&&/^Pago: (Pago Móvil|Zelle|Binance)/.test(n)&&!/(^| · )Ref /.test(n); }
let ESPERAN=0, VER_ESPERAN=false;
function filtrar(ps){
  if(ROL=="caja"){ ESPERAN=ps.filter(esperaRef).length; return ps.filter(o=>o.Tipo=="pedido"&&(VER_ESPERAN||!esperaRef(o))); }
  if(ROL=="cocina") return ps.filter(o=>o.Tipo=="pedido"&&o.Estado=="en cocina");
  if(ROL=="repartidor") return ps.filter(o=>o.Tipo=="pedido"&&!o.Mesa&&o.Estado=="en camino");
  return ps.filter(o=>o.Mesa&&o.Mesa!="Kiosco"&&esMia(o.Mesa)&&((o.Tipo=="pedido"&&o.Estado=="listo")||o.Tipo=="mesonero"||o.Tipo=="cuenta"));
}
function importante(o){
  if(ROL=="caja") return o.Tipo=="pedido"&&(o.Estado=="nuevo"||(o.Estado=="listo"&&(o.Mesa=="Kiosco"||!o.Mesa)));
  if(ROL=="cocina") return o.Estado=="en cocina";
  if(ROL=="repartidor") return o.Estado=="en camino";
  return o.Estado=="listo"||o.Tipo=="mesonero"||o.Tipo=="cuenta";
}

let ABIERTA="", ULTIMOS=[], MESAS=[];
function porMesa(ps){                       // caja: un cuadro por mesa; al tocarlo se abre y muestra sus pedidos
  ULTIMOS=ps; const g={}, orden=[];
  ps.forEach(o=>{ const k=o.Mesa=="Kiosco"?"🏪 Kiosco":o.Mesa?"Mesa "+o.Mesa:"🛵 Delivery"; if(!g[k]){g[k]=[];orden.push(k);} g[k].push(o); });
  const cons={}; if(ROL=="caja"||ROL=="mesero") MESAS.forEach(m=>{ const k="Mesa "+m.mesa; cons[k]=m; if(!g[k]){g[k]=[];orden.push(k);} });
  orden.sort((a,b)=>(a.startsWith("🏪")?-1:a.startsWith("🛵")?1:0)-(b.startsWith("🏪")?-1:b.startsWith("🛵")?1:0)||a.localeCompare(b,"es",{numeric:true}));
  if(ABIERTA && !g[ABIERTA]) ABIERTA="";
  const fmt=n=>"$"+n.toFixed(2).replace(/\.00$/,"");
  const cuadros=orden.map(k=>{
    const l=g[k], tot=l.reduce((s,o)=>s+(o.Tipo=="pedido"?parseFloat(String(o.Total).replace(",","."))||0:0),0);
    const nuevos=l.filter(importante).length, abierta=k==ABIERTA;
    return `<div class="mesa-celda"><button class="mesa-cuadro ${nuevos?"mesa-alerta":""} ${abierta?"mesa-abierta":""}" data-mesa="${esc(k)}">
      <span class="mc-nom">${esc(k)}</span>
      <span class="mc-est">${nuevos?`🔴 ${nuevos} ${ROL=="cocina"?"por preparar":"nuevo"+(nuevos>1?"s":"")}`:"✓ Al día"}</span>
      ${cons[k]?`<span class="mc-det">🧾 Consumo abierto: ${fmt(Number(cons[k].total))}</span>`:""}
      ${l.length?`<span class="mc-det">${l.length} ${ROL=="mesero"?(l.length>1?"avisos":"aviso"):(l.length>1?"pedidos":"pedido")}${ROL=="caja"?" · "+fmt(tot):""}</span>`:""}</button>${cons[k]?(cons[k].pendientes>0?`<button class="mesa-cerrar mesa-bloq" disabled>🔒 ${cons[k].pendientes} ${cons[k].pendientes>1?"pedidos pendientes":"pedido pendiente"} · no se puede cerrar</button>`:(ROL=="caja"?`<button class="mesa-cerrar" data-pos="${esc(cons[k].mesa)}">🧾 Ticket y cobrar · ${fmt(Number(cons[k].total))}</button>`:`<button class="mesa-cerrar" data-cerrar="${esc(cons[k].mesa)}" data-total="${fmt(Number(cons[k].total))}">💵 Cobrar y cerrar · ${fmt(Number(cons[k].total))}</button>`)):""}</div>`;
  }).join("");
  const det = ABIERTA ? `<section class="mesa-detalle"><div class="md-top"><b>${esc(ABIERTA)}</b><button class="md-cerrar" data-mesa="${esc(ABIERTA)}">✕ Cerrar</button></div>
      ${cons[ABIERTA]?`<div class="card"><b>🧾 Consumo de la ${esc(ABIERTA)} (${cons[ABIERTA].n} ${cons[ABIERTA].n>1?"pedidos":"pedido"})</b>
        <div class="items">${esc(cons[ABIERTA].pedido).replace(/\n/g,"<br>")}</div><div class="tot">Total a cobrar: ${fmt(Number(cons[ABIERTA].total))}</div>
        <div class="sub">Para cobrar, usa el botón ${ROL=="caja"?"«🧾 Ticket y cobrar»":"«💵 Cobrar y cerrar mesa»"} debajo del cuadro de la mesa.</div></div>`:""}
      <div style="display:grid;gap:10px">${g[ABIERTA].map(tarjeta).join("")}</div></section>` : `<p class="vacio" style="grid-column:1/-1;margin:4px 0">Toca un cuadro para ver sus pedidos.</p>`;
  return `<div class="mesas-grid">${cuadros}</div>${det}`;
}
// Caja (2026-12-22, pedido de Tomás): una sola lista con Delivery y Recoger juntos, en orden de llegada (N.º);
// primero lo que necesita a la caja, luego el resto del más nuevo al más viejo.
function listaCaja(ps){ ULTIMOS=ps;
  const n=o=>+o.Num||0, L=[...ps].sort((a,b)=>(importante(b)?1:0)-(importante(a)?1:0)||(importante(a)?n(a)-n(b):n(b)-n(a)));
  return L.length?`<div style="display:grid;gap:10px">${L.map(tarjeta).join("")}</div>`:`<p class="vacio">Sin pedidos por ahora. Esta pantalla se actualiza sola.</p>`; }
function activarMesas(){
  document.querySelectorAll("[data-mesa]").forEach(b=>b.onclick=()=>{
    ABIERTA = ABIERTA==b.dataset.mesa ? "" : b.dataset.mesa;
    $("lista").innerHTML=porMesa(ULTIMOS); activarMesas();
    $("lista").querySelectorAll("button[data-id]").forEach(x=>x.onclick=()=>cambiar(x)); $("lista").querySelectorAll("button[data-ed]").forEach(b=>b.onclick=()=>editarPedido(b.dataset.ed));
    activarCierre();
    if(ABIERTA){ const d=document.querySelector(".mesa-detalle"); d&&d.scrollIntoView({behavior:"smooth",block:"start"}); }
  });
}
function activarCierre(){
  document.querySelectorAll("button[data-cerrar]").forEach(b=>b.onclick=()=>confirmarCierre(b));
  document.querySelectorAll("button[data-pos]").forEach(b=>b.onclick=()=>abrirPOS(b.dataset.pos));
}
// Ventana de alerta antes de cerrar: la cajera revisa el consumo y confirma que el cliente pagó todo.
function confirmarCierre(b){
  const m=MESAS.find(x=>x.mesa==b.dataset.cerrar); if(!m) return;
  if(m.pendientes>0){ alert("No se puede cerrar la Mesa "+m.mesa+": todavía tiene pedidos pendientes. Primero deben entregarse."); return; }
  const v=document.createElement("div"); v.className="alerta-cierre";
  v.innerHTML=`<div class="ac-caja"><div style="font-size:46px">⚠️</div><h3>¿De verdad quieres cerrar la Mesa ${esc(m.mesa)}?</h3>
    <p>Antes de cerrar, <b>verifica bien que el cliente pagó todo correctamente</b>. Al cerrarla, su consumo se archiva y la mesa queda libre para un nuevo cliente. <b>No se puede deshacer.</b></p>
    <div class="items" style="text-align:left;max-height:160px;overflow:auto">${esc(m.pedido).replace(/\n/g,"<br>")}</div>
    <div class="ac-tot">Total a cobrar: ${b.dataset.total}</div>
    <label class="ac-chk"><input type="checkbox" id="ac-ok"> Confirmo que recibí el pago completo</label>
    <button id="ac-si" disabled>💵 Sí, cerrar la mesa</button><button id="ac-no">Cancelar, revisar de nuevo</button></div>`;
  document.body.appendChild(v); sonar();
  v.querySelector("#ac-ok").onchange=e=>{ v.querySelector("#ac-si").disabled=!e.target.checked; };
  v.querySelector("#ac-no").onclick=()=>v.remove();
  v.querySelector("#ac-si").onclick=()=>{
    const si=v.querySelector("#ac-si"); si.disabled=true; si.textContent="Cerrando…";
    api({accion:"cerrarmesa",rol:ROL,pin:PIN,mesa:m.mesa,mesero:MESERO}).then(r=>{ v.remove(); if(!r.ok) alert(r.error); else ABIERTA=""; cargar(); }).catch(()=>{ v.remove(); alert("Sin conexión"); cargar(); });
  };
}
// ===== PUNTO DE VENTA (caja): ticket por mesa con líneas, subtotal, descuentos, IVA, cobro y envío por correo o WhatsApp =====
let PRODUCTOS={}, IVA=16, IVA_INCLUIDO=true;
const PAGOS=["Pago móvil","Binance","Efectivo"];
const m2=n=>"$"+(Math.round(n*100)/100).toFixed(2);
const nNum=s=>parseFloat(String(s).replace(",","."))||0;
function cargarProductos(lista){
  PRODUCTOS={}; (lista||[]).forEach(p=>{ if(p.nombre&&p.nombre.trim()) PRODUCTOS[p.nombre.trim()]=nNum(String(p.precio||"").replace(/[^\d.,]/g,"")); });
}
// Convierte los pedidos de la mesa ("2 x Quesillo") en líneas de ticket con precio unitario.
function lineasDe(items){
  const acc={}, orden=[];
  const precio=n=>{ const k=Object.keys(PRODUCTOS).find(x=>x.toLowerCase()==n.toLowerCase()); return k!=null?PRODUCTOS[k]:null; };
  items.forEach(it=>{
    const ls=String(it.p||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{ const m=l.match(/^(\d+(?:[.,]\d+)?)\s*x\s*(.+)$/i); return m?{q:nNum(m[1]),n:m[2].trim()}:{q:1,n:l}; });
    ls.forEach(l=>l.pu=precio(l.n));
    const conocido=ls.filter(l=>l.pu!=null).reduce((s,l)=>s+l.q*l.pu,0), sin=ls.filter(l=>l.pu==null), qs=sin.reduce((s,l)=>s+l.q,0);
    sin.forEach(l=>l.pu=qs?Math.max(0,(nNum(it.t)-conocido)/qs):0);
    ls.forEach(l=>{ const k=l.n+"|"+l.pu.toFixed(2); if(!acc[k]){acc[k]={n:l.n,q:0,pu:Math.round(l.pu*100)/100,d:0};orden.push(k);} acc[k].q+=l.q; });
  });
  return orden.map(k=>acc[k]);
}
function calcular(t){
  const ls=t.lineas.map(l=>Object.assign({},l,{imp:Math.round(l.q*l.pu*(1-l.d/100)*100)/100}));
  const sub=ls.reduce((s,l)=>s+l.imp,0), desc=Math.round(sub*(t.descG||0))/100, neto=sub-desc;
  const base=IVA_INCLUIDO?neto/(1+IVA/100):neto, iva=IVA_INCLUIDO?neto-base:neto*IVA/100;
  return {ls,sub,desc,base,iva,total:Math.round((base+iva)*100)/100};
}
function waNumero(t){ let d=String(t||"").replace(/\D/g,""); if(d.startsWith("0")) d="58"+d.slice(1); else if(d.length==10&&d.startsWith("4")) d="58"+d; return d; }
function textoTicket(num,mesa,c,pago,pdf){
  return "🧾 Ticket "+num+" · Mesa "+mesa+"\n"+c.ls.map(l=>l.q+" x "+l.n+" "+m2(l.imp)).join("\n")+
    "\nSubtotal "+m2(c.sub)+(c.desc?"\nDescuento -"+m2(c.desc):"")+"\nIVA "+IVA+"% "+m2(c.iva)+"\n*TOTAL "+m2(c.total)+"*\nPago: "+pago+(pdf?"\n📄 "+pdf:"")+"\n¡Gracias por tu visita!";
}
function abrirPOS(mesa){
  const m=MESAS.find(x=>x.mesa==mesa); if(!m) return;
  if(m.pendientes>0){ alert("No se puede cerrar la Mesa "+mesa+": todavía tiene pedidos pendientes. Primero deben entregarse."); return; }
  const firma=JSON.stringify(m.items||[]), clave="pos_"+mesa;
  let t=null; try{ t=JSON.parse(localStorage.getItem(clave)||"null"); }catch(e){}
  if(!t||t.firma!=firma){ if(t) alert("Llegaron pedidos nuevos a la Mesa "+mesa+": el ticket se armó de nuevo."); t={firma,lineas:lineasDe(m.items||[]),descG:0,pago:"",correo:"",tel:"",cambios:[],motivo:""}; }
  const guardar=()=>{ try{localStorage.setItem(clave,JSON.stringify(t))}catch(e){} };
  const v=document.createElement("div"); v.className="alerta-cierre pos"; document.body.appendChild(v);
  const anota=x=>{ t.cambios.push(x); guardar(); };
  function pintar(){
    const c=calcular(t);
    v.innerHTML=`<div class="pos-caja"><div class="pos-top"><b>🧾 Ticket · Mesa ${esc(mesa)}</b><button data-x>✕</button></div>
    <table class="pos-t"><tr><th>Producto</th><th>Cant</th><th>P. unit</th><th>Importe</th><th></th></tr>
    ${c.ls.map((l,i)=>`<tr><td>${esc(l.n)}${l.d?`<br><small class="pos-d" data-d="${i}">Desc. ${l.d}%</small>`:""}</td>
      <td class="pos-q"><button data-m="${i}">−</button><b>${l.q}</b><button data-p="${i}">+</button></td>
      <td><button class="pos-ed" data-pu="${i}">${m2(l.pu)}</button></td><td class="r">${m2(l.imp)}</td>
      <td><button class="pos-ed" data-d="${i}" title="Descuento">%</button><button class="pos-del" data-del="${i}">🗑</button></td></tr>`).join("")||`<tr><td colspan="5" class="vacio">Sin productos</td></tr>`}</table>
    <div class="pos-add"><select id="pos-prod"><option value="">➕ Agregar producto…</option>${Object.keys(PRODUCTOS).map(n=>`<option>${esc(n)}</option>`).join("")}</select></div>
    <label class="pos-fila">Descuento general % <input id="pos-dg" type="number" min="0" max="100" value="${t.descG||0}"></label>
    <div class="pos-tot"><div><span>Subtotal</span><span>${m2(c.sub)}</span></div>${c.desc?`<div><span>Descuento ${t.descG}%</span><span>−${m2(c.desc)}</span></div>`:""}
      <div><span>Base imponible</span><span>${m2(c.base)}</span></div><div><span>IVA ${IVA}%${IVA_INCLUIDO?" (incluido)":""}</span><span>${m2(c.iva)}</span></div>
      <div class="pos-g"><span>TOTAL A PAGAR</span><span>${m2(c.total)}</span></div></div>
    ${t.cambios.length?`<div class="pos-cam"><b>Cambios en caja:</b><br>${t.cambios.map(esc).join("<br>")}<input id="pos-mot" placeholder="Motivo del cambio (obligatorio)" value="${esc(t.motivo||"")}"></div>`:""}
    <div class="pos-lbl">Forma de pago</div><div class="pos-pagos">${PAGOS.map(p=>`<button data-pago="${esc(p)}" class="${t.pago==p?"sel":""}">${esc(p)}</button>`).join("")}</div>
    <div class="pos-lbl">Enviar ticket al cliente (opcional)</div>
    <input id="pos-mail" type="email" placeholder="✉️ Correo del cliente" value="${esc(t.correo)}"><input id="pos-tel" inputmode="tel" placeholder="🟢 WhatsApp del cliente (ej: 04141234567)" value="${esc(t.tel)}">
    <label class="ac-chk"><input type="checkbox" id="pos-ok"> Confirmo que recibí el pago completo</label>
    <button id="pos-cobrar" class="pos-big" disabled>💵 Cobrar ${m2(c.total)} y cerrar mesa</button><button data-x class="pos-big gris">Cancelar</button></div>`;
    const q=s=>v.querySelector(s), linea=i=>t.lineas[i];
    v.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>v.remove());
    v.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const l=linea(b.dataset.m); l.q=Math.max(0,l.q-1); anota("Quitó 1 x "+l.n); if(!l.q) t.lineas.splice(b.dataset.m,1); pintar(); });
    v.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const l=linea(b.dataset.p); l.q+=1; anota("Agregó 1 x "+l.n); pintar(); });
    v.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ const l=linea(b.dataset.del); if(!confirm("¿Quitar "+l.q+" x "+l.n+" del ticket?")) return; anota("Eliminó "+l.q+" x "+l.n); t.lineas.splice(b.dataset.del,1); pintar(); });
    v.querySelectorAll("[data-pu]").forEach(b=>b.onclick=()=>{ const l=linea(b.dataset.pu), x=prompt("Precio unitario de "+l.n,l.pu); if(x==null) return; const n=Math.max(0,nNum(x)); if(n!=l.pu){ anota("Precio de "+l.n+": "+m2(l.pu)+" → "+m2(n)); l.pu=n; } pintar(); });
    v.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ const l=linea(b.dataset.d), x=prompt("Descuento % para "+l.n,l.d); if(x==null) return; const n=Math.min(100,Math.max(0,nNum(x))); if(n!=l.d){ anota("Descuento "+n+"% en "+l.n); l.d=n; } pintar(); });
    q("#pos-prod").onchange=e=>{ const n=e.target.value; if(!n) return; const l=t.lineas.find(x=>x.n==n&&x.pu==PRODUCTOS[n]&&!x.d); if(l) l.q+=1; else t.lineas.push({n,q:1,pu:PRODUCTOS[n],d:0}); anota("Agregó 1 x "+n); pintar(); };
    q("#pos-dg").onchange=e=>{ const n=Math.min(100,Math.max(0,nNum(e.target.value))); if(n!=t.descG){ anota("Descuento general "+n+"%"); t.descG=n; } pintar(); };
    v.querySelectorAll("[data-pago]").forEach(b=>b.onclick=()=>{ t.pago=b.dataset.pago; guardar(); pintar(); });
    const leer=()=>{ t.correo=q("#pos-mail").value.trim(); t.tel=q("#pos-tel").value.trim(); if(q("#pos-mot")) t.motivo=q("#pos-mot").value.trim(); guardar(); };
    ["#pos-mail","#pos-tel","#pos-mot"].forEach(s=>{ const e=q(s); if(e) e.oninput=leer; });
    q("#pos-ok").onchange=e=>{ q("#pos-cobrar").disabled=!e.target.checked; };
    q("#pos-cobrar").onclick=()=>{
      leer();
      if(!t.lineas.length) return alert("El ticket no tiene productos.");
      if(!t.pago) return alert("Elige la forma de pago.");
      if(t.cambios.length&&!t.motivo) return alert("Escribe el motivo del cambio.");
      if(t.correo&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.correo)) return alert("El correo no es válido.");
      const b=q("#pos-cobrar"); b.disabled=true; b.textContent="Cobrando…";
      const cambios=t.cambios.length?t.cambios.join("; ")+" · Motivo: "+t.motivo:"";
      api({accion:"cerrarmesa",rol:ROL,pin:PIN,mesa,mesero:MESERO,ticket:JSON.stringify({lineas:t.lineas,descG:t.descG,pago:t.pago,correo:t.correo,tel:t.tel,cambios})}).then(r=>{
        if(!r.ok){ alert(r.error); b.disabled=false; b.textContent="💵 Cobrar y cerrar mesa"; return; }
        localStorage.removeItem(clave); ABIERTA=""; cargar();
        listo(r, c);
      }).catch(()=>{ alert("Sin conexión. Revisa si la mesa se cerró antes de cobrar de nuevo."); v.remove(); cargar(); });
    };
  }
  function listo(r,c){
    const txt=textoTicket(r.ticket,mesa,c,t.pago,r.pdf), tel=waNumero(t.tel);
    v.innerHTML=`<div class="pos-caja" style="text-align:center"><div style="font-size:46px">✅</div><h3>Ticket ${esc(r.ticket)} · Mesa ${esc(mesa)}</h3>
      <div class="ac-tot">Cobrado: ${m2(r.total)} · ${esc(t.pago)}</div>
      <p style="opacity:.85">🧾 Este ticket es solo para el cliente.</p>
      ${r.correo?`<p>✉️ Enviado a ${esc(r.correo)}</p>`:""}
      ${r.pdf?`<a class="pos-big azul" target="_blank" rel="noopener" href="${esc(r.pdf)}">📄 Ver ticket PDF</a>`:""}
      <input id="fin-tel" inputmode="tel" placeholder="🟢 WhatsApp del cliente (ej: 04141234567)" value="${esc(t.tel||"")}" style="width:100%;margin:8px 0;padding:12px;font-size:1.05rem;border-radius:10px;box-sizing:border-box">
      <button class="pos-big wa" data-wa>🟢 Enviar al cliente por WhatsApp</button>
      <button data-x class="pos-big gris">Listo</button></div>`;
    v.querySelector("[data-x]").onclick=()=>v.remove();
    v.querySelector("[data-wa]").onclick=()=>{ const n=waNumero(v.querySelector("#fin-tel").value); if(n.length<11){ alert("Escribe el número de WhatsApp del cliente."); v.querySelector("#fin-tel").focus(); return; } window.open("https://wa.me/"+n+"?text="+encodeURIComponent(txt),"_blank"); };
  }
  pintar();
}
// Tickets de hoy: volver a ver, reenviar por correo o por WhatsApp.
function verTickets(){
  const v=document.createElement("div"); v.className="alerta-cierre pos"; document.body.appendChild(v);
  v.innerHTML=`<div class="pos-caja"><div class="pos-top"><b>🧾 Tickets de hoy</b><button data-x>✕</button></div><p>Cargando…</p></div>`;
  v.querySelector("[data-x]").onclick=()=>v.remove();
  api({accion:"tickets",pin:PIN}).then(r=>{
    if(!r.ok) return alert(r.error);
    const lista=r.tickets.map(o=>{ const pdf=String(o.PDF||"").split(" ")[0], tel=waNumero(o.WhatsApp);
      const txt="🧾 Ticket "+o.Ticket+" · Mesa "+o.Mesa+"\n"+String(o.Detalle).replace(/ @ [^=]+=/g,"")+"\n*TOTAL $"+o.Total+"*\nPago: "+o.Pago+(pdf?"\n📄 "+pdf:"")+"\n¡Gracias por tu visita!";
      return `<div class="card"><div class="top"><b>${esc(o.Ticket)} · Mesa ${esc(o.Mesa)}</b><span>${esc(o.Hora)} · ${esc(o.Cajero)}</span></div>
        <div class="items" style="font-size:.95rem">${esc(o.Detalle).replace(/\n/g,"<br>")}</div><div class="tot">Total: $${esc(o.Total)} · ${esc(o.Pago)}</div>
        ${o.Cambios?`<div class="nota">✏️ ${esc(o.Cambios)}</div>`:""}
        <div class="bts">${pdf?`<a class="pos-mini" target="_blank" rel="noopener" href="${esc(pdf)}">📄 PDF</a>`:""}
        <a class="pos-mini wa" target="_blank" rel="noopener" href="https://wa.me/${tel}?text=${encodeURIComponent(txt)}">🟢 WhatsApp</a>
        <button class="pos-mini" data-mail="${esc(o.Ticket)}" data-c="${esc(o.Correo)}">✉️ Correo</button></div></div>`; }).join("");
    v.querySelector(".pos-caja").innerHTML=`<div class="pos-top"><b>🧾 Tickets de hoy</b><button data-x>✕</button></div>${lista||`<p class="vacio">Todavía no hay tickets hoy.</p>`}`;
    v.querySelector("[data-x]").onclick=()=>v.remove();
    v.querySelectorAll("[data-mail]").forEach(b=>b.onclick=()=>{ const c=prompt("Correo del cliente",b.dataset.c||""); if(!c) return; b.textContent="Enviando…";
      api({accion:"reenviar",pin:PIN,ticket:b.dataset.mail,correo:c.trim()}).then(x=>{ b.textContent=x.ok?"✅ Enviado":"✉️ Correo"; if(!x.ok) alert(x.error); }).catch(()=>{ b.textContent="✉️ Correo"; alert("Sin conexión"); }); });
  }).catch(()=>alert("Sin conexión"));
}
(function(){ const st=document.createElement("style"); st.textContent=`
.pos{align-items:flex-start;overflow:auto}.pos-caja{background:#fff;color:#222;border-radius:18px;padding:16px;max-width:520px;width:100%;margin:auto}
.pos-top{display:flex;justify-content:space-between;align-items:center;font-size:1.15em;margin-bottom:10px}.pos-top button{background:#eee;border:0;border-radius:20px;padding:6px 12px;font:inherit}
.pos-t{width:100%;border-collapse:collapse;font-size:.92em}.pos-t th{text-align:left;font-size:.8em;color:#777;border-bottom:2px solid #ddd;padding:4px 2px}
.pos-t td{border-bottom:1px dashed #ddd;padding:6px 2px;vertical-align:middle}.pos-t .r{text-align:right;font-weight:700;white-space:nowrap}
.pos-q{white-space:nowrap}.pos-q button{width:28px;height:28px;border-radius:50%;border:1.5px solid #5a3825;background:#fff;color:#5a3825;font-weight:800}.pos-q b{display:inline-block;min-width:22px;text-align:center}
.pos-ed{background:#f3ece4;border:0;border-radius:8px;padding:5px 7px;font:inherit;font-size:.95em}.pos-del{background:none;border:0;font-size:1.1em}.pos-d{color:#c0392b}
.pos-add select,.pos-caja input[type=email],.pos-caja input[inputmode],.pos-cam input{width:100%;padding:10px;border:1.5px solid #ddd;border-radius:10px;font:inherit;margin-top:8px}
.pos-fila{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-weight:600}.pos-fila input{width:80px;padding:8px;border:1.5px solid #ddd;border-radius:10px;font:inherit;text-align:center}
.pos-tot{background:#faf5ef;border-radius:12px;padding:10px;margin-top:10px}.pos-tot div{display:flex;justify-content:space-between;padding:2px 0}
.pos-g{font-size:1.35em;font-weight:800;color:#5a3825;border-top:2px solid #5a3825;margin-top:6px;padding-top:6px!important}
.pos-cam{background:#fff1c9;border-radius:10px;padding:8px;margin-top:10px;font-size:.9em}
.pos-lbl{font-weight:700;margin-top:12px}.pos-pagos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
.pos-pagos button{padding:11px;border:2px solid #5a3825;background:#fff;color:#5a3825;border-radius:10px;font:inherit;font-weight:700}.pos-pagos button.sel{background:#5a3825;color:#fff}
.pos-big{display:block;width:100%;margin-top:8px;padding:14px;border:0;border-radius:12px;font:inherit;font-weight:800;color:#fff;background:#1e7a3c;text-align:center;text-decoration:none}
.pos-big:disabled{background:#9bbfa6}.pos-big.gris{background:#7a7a7a}.pos-big.wa{background:#25a244}.pos-big.azul{background:#1a5fa8}
.pos-mini{flex:1;min-width:90px;text-align:center;background:#5a3825;color:#fff;border:0;border-radius:10px;padding:10px;font:inherit;font-weight:700;text-decoration:none}.pos-mini.wa{background:#25a244}
.num-ped{background:#5a3825;color:#fff;border-radius:12px;padding:1px 8px;font-size:.8em;margin-left:4px}`; document.head.appendChild(st); })();

(function(){ const st=document.createElement("style"); st.textContent=`
#lista:has(.mesas-grid){display:block}
.mesas-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:14px}
.mesa-cuadro{display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:left;background:#3a2a1e;color:#fff;border:3px solid #5a4330;border-radius:16px;padding:14px;font:inherit;cursor:pointer;min-height:100px}
.mesa-cuadro .mc-nom{font-size:1.3em;font-weight:800}.mesa-cuadro .mc-est{font-weight:700}.mesa-cuadro .mc-det{opacity:.85;font-size:.9em}
.mesa-celda{display:flex;flex-direction:column;gap:6px}.mesa-celda .mesa-cuadro{flex:1}
.mesa-cerrar{background:#1e7a3c;color:#fff;border:0;border-radius:12px;padding:10px;font:inherit;font-weight:700}
.mesa-bloq{background:#7a6a5a;font-size:.85em}
.mesa-alerta{background:#c0392b;border-color:#ff6b5b;animation:mesaLuz 1s ease-in-out infinite}
.mesa-abierta{outline:4px solid #f0b93a;outline-offset:2px}
@keyframes mesaLuz{0%,100%{background:#c0392b;box-shadow:0 0 0 0 rgba(231,76,60,.7)}50%{background:#e74c3c;box-shadow:0 0 18px 4px rgba(231,76,60,.8)}}
.mesa-detalle{background:#3a2a1e;border-radius:16px;padding:12px}
.md-top{display:flex;justify-content:space-between;align-items:center;color:#fff;font-size:1.2em;margin-bottom:10px}
.md-cerrar{background:#5a4330;color:#fff;border:0;border-radius:20px;padding:8px 14px;font:inherit;font-size:.8em}
.alerta-cierre{position:fixed;inset:0;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
.ac-caja{background:#fff;color:#222;border-radius:18px;padding:20px;max-width:380px;width:100%;text-align:center;border:4px solid #e67e22}
.ac-caja h3{margin:6px 0 10px}.ac-caja p{line-height:1.45}.ac-tot{font-size:1.3em;font-weight:800;margin:10px 0}
.ac-chk{display:flex;gap:8px;align-items:center;justify-content:center;margin:10px 0;font-weight:700}.ac-chk input{width:22px;height:22px}
.ac-caja button{display:block;width:100%;margin-top:8px;padding:14px;border:0;border-radius:12px;font:inherit;font-weight:700;color:#fff;background:#1e7a3c}
.ac-caja button:disabled{background:#9bbfa6}.ac-caja #ac-no{background:#7a7a7a}
.tl{font-size:.85em;line-height:1.5;margin-top:6px;padding:6px 8px;background:rgba(0,0,0,.06);border-radius:8px}
.tl-tarde{color:#c0392b;font-weight:700}.tl-esp{opacity:.9}
@media (prefers-reduced-motion:reduce){.mesa-alerta{animation:none}}`; document.head.appendChild(st); })();

let MOTO_ABIERTOS=new Set();
document.addEventListener("toggle",e=>{ const d=e.target; if(d.dataset&&d.dataset.moto){ d.open?MOTO_ABIERTOS.delete(d.dataset.moto):MOTO_ABIERTOS.add(d.dataset.moto); } },true);
// ===== Alo Chinito: resumen de motorizados del día (quién tomó cada pedido) =====
function esEfectivo(o){ return /(^|·\s*)Pago:\s*Efectivo/i.test(String(o.Nota||"")); }
// Efectivo cobrado hoy por cada motorizado (lo debe entregar en caja)
// Teléfono venezolano a formato WhatsApp (0412… → 58412…)
function waNum(t){ let d=String(t||"").replace(/\D/g,""); if(!d) return ""; if(d.startsWith("00")) d=d.slice(2); if(d.startsWith("0")) d="58"+d.slice(1); else if(d.length==10&&d.startsWith("4")) d="58"+d; return d.length>=11?d:""; }
// Ganancia del motorizado por pedido: el delivery guardado en la nota ("Delivery: $X"); si no está, km × tarifa desde el local.
function gananciaMoto(o){ const {dir,env}=partir(o.Nota); const ev=String(env||"").match(/\$\s*([\d.]+)/); if(ev) return +ev[1];
  const c=coords(dir), L=coords(window.LC&&LC.LOCAL); if(!c||!L) return 0;
  const calle=km(L,c)*1.3, tarifa=(window.LC&&LC.KM_MOTO)||0.25, tope=(window.LC&&LC.TOPE_MOTO)||3; return Math.min(tope,Math.max(tarifa,Math.round(calle*tarifa*100)/100)); }
function gananciasMotos(ps){ const m={}; GANBS={}; GANN={}; (ps||[]).forEach(o=>{ if(o.Tipo=="pedido"&&!o.Mesa&&String(o.Estado).toLowerCase()=="entregado"&&o.Mesero){ const g=gananciaMoto(o); m[o.Mesero]=(m[o.Mesero]||0)+g; GANN[o.Mesero]=(GANN[o.Mesero]||0)+1; GANBS[o.Mesero]=(GANBS[o.Mesero]||0)+(window.LCBS?LCBS.bsN(g,o):0); } }); return m; }
function fechaCorta(f){ const m=String(f||"").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m?(+m[3])+"/"+(+m[2]):""; }
// Acumulado semanal por motorizado (se les paga cada semana; se reinicia el lunes con el cierre semanal)
function semanaCajaHTML(){ if(!SEMANA||!SEMANA.motos) return ""; const ks=Object.keys(SEMANA.motos).sort((a,b)=>SEMANA.motos[b].usd-SEMANA.motos[a].usd); if(!ks.length) return "";
  return `<div class="efe">📅 Acumulado de la semana por motorizado <small>(desde el lunes ${fechaCorta(SEMANA.desde)})</small>`+ks.map(k=>`<br>🛵 ${esc(k)}: <b>$${Number(SEMANA.motos[k].usd).toFixed(2)}</b>${BSPb(window.LCBS&&LCBS.bsN?LCBS.bsN(Number(SEMANA.motos[k].usd)):0)} <b>· ${SEMANA.motos[k].n} pedido${SEMANA.motos[k].n==1?"":"s"}</b>`).join("")+`</div>`; }
let GANN={}, SEMANA=null, MISEM=null, HOY_MOTOS=[], HOY_T=0, GAN={}, GANBS={}, EFEBS={};
function leerHoyMotos(){ if(!PIN||Date.now()-HOY_T<20000) return; HOY_T=Date.now(); api({accion:"motohoy",pin:PIN}).then(r=>{ if(r.ok){ HOY_MOTOS=r.pedidos||[]; if(r.semana) SEMANA=r.semana; } }).catch(()=>{}); }
function efectivoMotos(ps){ const m={}; EFEBS={}; (ps||[]).forEach(o=>{ if(o.Tipo=="pedido"&&!o.Mesa&&String(o.Estado).toLowerCase()=="entregado"&&o.Mesero&&esEfectivo(o)){ m[o.Mesero]=(m[o.Mesero]||0)+Number(o.Total||0); EFEBS[o.Mesero]=(EFEBS[o.Mesero]||0)+(window.LCBS?LCBS.bsN(o.Total,o):0); } }); return m; }
function resumenMotos(ms){
  const tot=ms.reduce((s,m)=>s+m.pedidos,0), cam=ms.reduce((s,m)=>s+m.enCamino,0);
  const filas=ms.map(m=>`<details class="moto-fila" data-moto="${esc(m.nombre)}" ${MOTO_ABIERTOS.has(m.nombre)?"":"open"}><summary><span>🛵 ${esc(m.nombre)}</span><span class="moto-n">${m.pedidos} ${m.pedidos==1?"pedido":"pedidos"}</span></summary>
    <div class="moto-sub">${m.entregados} entregado${m.entregados==1?"":"s"}${m.enCamino?` · <span class="moto-cam">${m.enCamino} en camino</span>`:""} · 💵 Ganancia <b>$${(GAN[m.nombre]||0).toFixed(2)}</b>${BSPb(GANBS[m.nombre]||0)}</div>
    <div class="moto-l">${m.lista.map(x=>`<b>N.º ${esc(x.num)}</b> · ${esc(x.pedido||"")}<br><small>tomó ${esc(x.tomado)}${x.entregado?" → entregó "+esc(x.entregado)+(x.cliente?" a "+esc(x.cliente):""):" · <span class='moto-cam'>en camino</span>"+(x.cliente?" · para "+esc(x.cliente):"")}</small>`).join("<br>")}</div></details>`).join("");
  return `<section class="moto"><div class="moto-top"><b>🛵 Motorizados hoy · ${tot} ${tot==1?"pedido":"pedidos"}${cam?` · <span class="moto-cam">${cam} en camino</span>`:""}</b><button data-reporte>📊 Reporte del día</button></div>
    ${filas||`<div class="moto-vacio">Todavía ningún motorizado ha tomado pedidos hoy. Cuando despaches pedidos a un motorizado, aparece aquí con su nombre.</div>`}</section>`;
}
// Bs del cierre: cada pedido con su tasa (la de su nota que este teléfono vio, o la BCV del día del cierre).
function bsCierre(r){ const L=window.LCBS; if(!L) return {ventas:0,local:0,motos:{}}; const f=r.fecha, motos={}, conocidos=[];
  (r.motorizados||[]).forEach(m=>{ const it=(m.lista||[]).map(x=>({usd:x.total,o:{ID:x.id,Num:x.num,Fecha:f,Nota:x.nota||x.Nota}}));
    motos[m.nombre]=L.totalDia(m.total,f,it); it.forEach(x=>conocidos.push(x)); });
  (r.sinMotorizado||[]).forEach(x=>conocidos.push({usd:x.total,o:{Num:x.num,Fecha:f,Nota:x.nota||x.Nota}}));
  (r.lista||[]).forEach(o=>{ if(!conocidos.some(x=>String(x.o.Num)==String(o.Num||o.num))) conocidos.push({usd:o.Total||o.total,o}); });
  return {ventas:L.totalDia(r.ventas,f,conocidos), local:L.totalDia(r.ventasLocal,f,[]), motos}; }
// Reporte de cierre: pedidos, ventas, motorizados y lo que falta comprar en cocina.
function textoReporte(r){ const B=bsCierre(r), info=window.LCBS?LCBS.infoDia(r.fecha):"";
  const L=[`📊 *${r.negocio} · Cierre ${r.fecha}* (${r.hora})`,`Pedidos: ${r.pedidos} · Ventas: $${Number(r.ventas).toFixed(2)}${BSTb(B.ventas)} · Entregados: ${r.entregados}`,...(r.enLocal?[`En el local: ${r.enLocal} pedidos · $${Number(r.ventasLocal).toFixed(2)}${BSTb(B.local)}`]:[]),...(info?["💱 "+info+" · cada pedido en Bs con la tasa del día en que se hizo"]:[]),"","🛵 *Motorizados*"];
  if(!r.motorizados.length) L.push("Ninguno tomó pedidos.");
  r.motorizados.forEach(m=>{ L.push(`• ${m.nombre}: ${m.pedidos} pedido${m.pedidos==1?"":"s"} ($${Number(m.total).toFixed(2)}${BSTb(B.motos[m.nombre])})${m.enCamino?" · "+m.enCamino+" en camino":""}`); m.lista.forEach(x=>L.push(`   N.º ${x.num} · ${x.pedido||""} · ${x.entregado?"entregó "+x.entregado+(x.cliente?" a "+x.cliente:""):"tomó "+x.tomado+" · EN CAMINO"}`)); });
  if(r.sinMotorizado.length) L.push("", "⚠️ Sin motorizado: "+r.sinMotorizado.map(x=>"N.º "+x.num+" ("+x.estado+")").join(", "));
  return L.join("\n");
}
// Corte de caja: al enviar el cierre (WhatsApp o PDF) la caja queda limpia; los pedidos terminados antes del corte se ocultan y "Hoy" arranca en cero (2026-12-21).
const CORTE_K="lc_corte_caja";
function corteCaja(){ try{ const c=JSON.parse(localStorage.getItem(CORTE_K)||"null"); return c&&c.dia==new Date().toDateString()?c:null; }catch(e){ return null; } }
const terminado=o=>/^(entregado|rechazado|cancelado|anulado)$/i.test(String(o.Estado||"").trim());
function antesCorte(o,c){ return c&&terminado(o)&&Number(o.ID)>0&&Number(o.ID)<c.t; }
function marcarCorte(){ if(ROL!="caja") return; const v=$("ventas"), m=String(v&&v.dataset.hoy||"0|0").split("|"); try{ localStorage.setItem(CORTE_K,JSON.stringify({t:Date.now(),dia:new Date().toDateString(),p:+m[0]||0,v:+m[1]||0})); }catch(e){} HOY_T=0; setTimeout(()=>{ try{ if(PIN) cargar(); }catch(e){} },300); }
// Fecha de hoy en Caracas (ISO 8601, yyyy-mm-dd), la misma zona que usa el servidor (2026-12-27)
function hoyVE(){ try{ return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Caracas",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()); }catch(e){ return new Date(Date.now()-4*3600e3).toISOString().slice(0,10); } }
// op.cierre = viene de «Cerrar caja» (sin selector de fecha); op.alListo(r) se llama UNA vez, solo cuando el reporte llegó bien y ya se ve.
function verReporte(alCerrar, op){
  op=op||{}; let FECHA=/^\d{4}-\d{2}-\d{2}$/.test(String(op.fecha||""))?op.fecha:hoyVE();
  const v=document.createElement("div"); v.className="alerta-cierre pos"; document.body.appendChild(v);
  const fallo=msg=>{ if(!v.isConnected) return;
    v.innerHTML=`<div class="rep"><p style="color:#c62828;font-weight:800">⚠️ No se pudo cargar el reporte${FECHA!=hoyVE()?" del "+esc(FECHA):""}: ${esc(msg)}</p>${op.alListo?"<p>La caja <b>sigue abierta</b>: no se cerró la sesión. Toca Reintentar.</p>":""}<div class="rep-bts"><button class="azul" data-re>🔄 Reintentar</button><button class="gris" data-x>Cancelar</button></div></div>`;
    v.querySelector("[data-re]").onclick=pedir; v.querySelector("[data-x]").onclick=()=>v.remove(); };
  const pedir=()=>{ const hoy=hoyVE(), esHoy=FECHA==hoy;
    v.innerHTML=`<div class="rep"><p>Cargando reporte${esHoy?"":" del "+esc(FECHA)}…</p></div>`;
    Promise.all([api({accion:"cierre",rol:"caja",pin:PIN,fecha:FECHA}),esHoy?api({accion:"tickets",pin:PIN}).catch(()=>({tickets:[]})):Promise.resolve({tickets:[]})]).then(([r,tk])=>{
    if(!v.isConnected) return;
    if(!r||!r.ok) return fallo(!r?"respuesta vacía":r.error=="PIN"?"PIN incorrecto":r.error=="SESION"?"la sesión no es válida; vuelve a entrar a la caja":(r.error||"error del sistema"));
    if(!Array.isArray(r.motorizados)||!Array.isArray(r.faltantes)||!Array.isArray(r.sinMotorizado)) return fallo("el sistema respondió incompleto");
    const tks=((tk&&tk.tickets)||[]).map(o=>{ const pdf=String(o.PDF||"").split(" ")[0]; return `<tr><td><b>${esc(o.Ticket)} · Mesa ${esc(o.Mesa)}</b><br><small>${esc(o.Hora)} · ${esc(String(o.Detalle||"").replace(/ @ [^=]+=/g,"").replace(/\n/g," · "))}</small></td><td class="r">$${esc(o.Total)}<br><small>${esc(o.Pago||"")}</small></td><td class="r">${pdf?`<a target="_blank" rel="noopener" href="${esc(pdf)}">📄 PDF</a>`:"–"}</td></tr>`; }).join("");
    const B=bsCierre(r), info=window.LCBS?LCBS.infoDia(r.fecha):"";
    const motos=r.motorizados.map(m=>`<div class="rp-moto"><div class="rp-mh"><span class="rp-av">🛵</span><b>${esc(m.nombre)}</b><span class="rp-mt">$${Number(m.total).toFixed(2)}${BSPb(B.motos[m.nombre])}</span></div>
      <div class="rp-ms">${m.pedidos} pedido${m.pedidos==1?"":"s"}${m.enCamino?` · <span class="falta">${m.enCamino} en camino</span>`:""}</div>
      ${m.lista.map(x=>`<div class="rp-ped"><span class="rp-n">N.º ${esc(x.num)}</span><span class="rp-d">${esc(x.pedido||"")}<small>${x.entregado?"✅ entregó "+esc(x.entregado)+(x.cliente?" · "+esc(x.cliente):""):"🔴 en camino · tomó "+esc(x.tomado||"")}</small></span></div>`).join("")}</div>`).join("");
    const falt=r.faltantes.map(f=>`<tr><td>${esc(f.insumo)}</td><td class="r">${f.cantidad} ${esc(f.unidad)}</td><td class="r">${f.minimo}</td><td class="r falta">${f.falta} ${esc(f.unidad)}</td></tr>`).join("");
    v.innerHTML=`<div class="rep rp"><div class="rp-top"><div class="rp-tt">📊 ${esHoy?"Cierre del día":"Cierre del "+esc(fechaCorta(r.fecha)||r.fecha)}</div><div class="rp-sub">${esc(r.negocio)} · ${esc(r.fecha)} · ${esHoy?esc(r.hora):"consultado "+esc(r.hora)}</div></div>
      ${op.cierre?"":`<div class="rp-fecha" style="text-align:center;margin:8px 0"><label style="font-weight:800">📅 Día: <input type="date" data-fecha value="${esc(FECHA)}" max="${esc(hoy)}" style="font:inherit;padding:6px 8px;border-radius:8px;border:1px solid #bbb"></label>${esHoy?"":` <button type="button" data-hoy style="font:inherit;padding:6px 10px;border-radius:8px;border:0;background:#f5c542;color:#3a0a0a;font-weight:800">Hoy</button>`}</div>`}
      <div class="rp-kpis"><div class="rp-k"><b>${r.pedidos}</b><span>Pedidos</span></div><div class="rp-k rp-kv"><b>$${Number(r.ventas).toFixed(2)}</b>${BSPb(B.ventas)}<span>Ventas</span></div><div class="rp-k"><b>${r.entregados}</b><span>Entregados</span></div></div>
      ${info?`<div style="text-align:center"><span class="bs-info">💱 ${esc(info)}</span><br><small>Cada pedido va en Bs con la tasa del día en que se hizo.</small></div>`:""}
      ${r.rechazados?`<div class="rp-av2 falta">✕ ${r.rechazados} rechazado${r.rechazados==1?"":"s"}</div>`:""}
      ${r.sinMotorizado.length?`<div class="rp-av2 falta">⚠️ Sin motorizado todavía: ${r.sinMotorizado.map(x=>"N.º "+esc(x.num)+" ("+esc(x.estado)+")").join(", ")}</div>`:""}
      ${(r.personal||[]).length?`<h4>👷 Comida del personal (no suma a las ventas)</h4><table><tr><th>N.º</th><th>Trabajador · pedido</th><th class="r">Valor</th></tr>${r.personal.map(x=>`<tr><td>${esc(x.num)}</td><td><b>${esc(x.cliente||"")}</b><br><small>${esc(String(x.pedido||"").replace(/\n/g," · "))} · ${esc(x.pago||"")}</small></td><td class="r">$${Number(x.total||0).toFixed(2)}</td></tr>`).join("")}<tr><td></td><td><b>Total personal</b></td><td class="r"><b>$${Number(r.personalTotal||0).toFixed(2)}</b></td></tr></table>`:""}
      <h4>🛵 Motorizados</h4>${motos||"<p class='rp-vacio'>Ningún motorizado tomó pedidos.</p>"}
      ${tks?`<h4>🧾 Tickets de clientes (mesas)</h4><small>Recibos que se le dieron a cada cliente al cobrar.</small><table><tr><th>Ticket</th><th class="r">Total</th><th class="r">PDF</th></tr>${tks}</table>`:""}
      <div class="rep-bts"><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(textoReporte(r))}">🟢 Enviar por WhatsApp</a>
      <button class="azul" data-imp>🖨️ Imprimir / guardar PDF</button><button class="gris" data-x>${alCerrar?"Listo":"Cerrar"}</button></div></div>`;
    v.querySelector("[data-x]").onclick=()=>{ v.remove(); if(alCerrar) alCerrar(); };
    v.querySelector("[data-imp]").onclick=()=>{ window.print(); if(esHoy) marcarCorte(); };
    const wa=v.querySelector(".rep-bts a"); if(wa&&esHoy) wa.addEventListener("click",()=>marcarCorte());
    const fi=v.querySelector("[data-fecha]"); if(fi) fi.onchange=()=>{ const f=String(fi.value||""); if(!/^\d{4}-\d{2}-\d{2}$/.test(f)) return; FECHA=f>hoy?hoy:f; pedir(); };
    const bh=v.querySelector("[data-hoy]"); if(bh) bh.onclick=()=>{ FECHA=hoyVE(); pedir(); };
    if(op.alListo){ const f=op.alListo; op.alListo=null; try{ f(r); }catch(e){} }
  }).catch(()=>fallo("sin conexión con el sistema")); };
  pedir();
}
// ===== Dirección escrita a partir del GPS del cliente (OpenStreetMap), guardada en este teléfono (David 2026-12-16) =====
const DIRS=(()=>{ try{ return JSON.parse(localStorage.getItem("dirs_gps")||"{}"); }catch(e){ return {}; } })(), DIR_COLA=[]; let DIR_T=0;
function claveGps(a,b){ return (+a).toFixed(4)+","+(+b).toFixed(4); }
const DIR_FALLO={};
function dirGps(a,b){ const k=claveGps(a,b); if(DIRS[k]) return DIRS[k]; if(Date.now()-(DIR_FALLO[k]||0)<300000) return null; if(!DIR_COLA.includes(k)) DIR_COLA.push(k); if(!DIR_T) DIR_T=setTimeout(dirSig,50); return null; }
function dirSig(){
  const k=DIR_COLA.shift(); if(!k){ DIR_T=0; cargar(); return; } const [a,b]=k.split(",");
  fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=es&lat="+a+"&lon="+b).then(r=>r.json()).then(j=>{
    const d=j.address||{}, calle=d.road||d.pedestrian||d.residential||d.footway||"", zona=d.neighbourhood||d.suburb||d.quarter||d.hamlet||d.village||"", ciudad=d.city||d.town||d.municipality||d.county||"";
    DIRS[k]={t:[calle,zona,ciudad].filter(Boolean).join(", ")||String(j.display_name||"").split(",").slice(0,3).join(","), z:zona||ciudad||""};
    try{ localStorage.setItem("dirs_gps",JSON.stringify(DIRS)); }catch(e){}
  }).catch(()=>{ DIR_FALLO[k]=Date.now(); }).finally(()=>{ DIR_T=setTimeout(dirSig,1100); });
}
function gpsDe(o){ const m=String(partir(o.Nota).dir||"").match(/^(-?\d+\.\d+),\s*(-?\d+\.\d+)/); return m?[+m[1],+m[2]]:null; }
function kmEntre(p,q){ const R=6371,r=Math.PI/180,dl=(q[0]-p[0])*r,dn=(q[1]-p[1])*r,x=Math.sin(dl/2)**2+Math.cos(p[0]*r)*Math.cos(q[0]*r)*Math.sin(dn/2)**2; return 2*R*Math.asin(Math.sqrt(x)); }
// Agrupa los pedidos listos que quedan cerca (a 2 km o menos) para dárselos a un solo motorizado
function zonasListos(listos){
  const gs=[];
  listos.forEach(o=>{ const p=gpsDe(o); if(!p) return; let g=gs.find(g=>g.ps.some(q=>kmEntre(q,p)<=2)); if(!g){ g={ids:[],ps:[],nom:{}}; gs.push(g); } g.ids.push(String(o.ID)); g.ps.push(p);
    const d=DIRS[claveGps(p[0],p[1])]; if(d&&d.z) g.nom[d.z]=(g.nom[d.z]||0)+1; });
  return gs.map((g,i)=>({ids:g.ids, nombre:Object.keys(g.nom).sort((a,b)=>g.nom[b]-g.nom[a])[0]||("Zona "+(i+1))})).sort((a,b)=>b.ids.length-a.ids.length);
}
// ===== Despacho: Caja marca los pedidos listos y elige a qué motorizado entregarlos (David 2026-12-15) =====
const MARCADOS=new Set(); let ZONAS=[], MOTOS=[], MOTOS_PEND=[], MOTOS_T=0, MOTO_SEL=localStorage.getItem("despacho_moto")||"";
function leerMotos(f){ if(!PIN) return; api({accion:"motos",pin:PIN}).then(r=>{ if(r.ok){ MOTOS=r.motos||[]; MOTOS_PEND=r.pendientes||[]; MOTOS_T=Date.now(); if(f) f(); } }).catch(()=>{}); }
function barraDespacho(ps){
  const listos=ps.filter(o=>o.Estado=="listo"&&!o.Mesa); [...MARCADOS].forEach(id=>{ if(!listos.some(o=>String(o.ID)==id)) MARCADOS.delete(id); });
  if(Date.now()-MOTOS_T>60000) leerMotos(()=>{ if(listos.length) cargar(); });
  const pend=MOTOS_PEND.length?`<div class="desp-pend">⏳ Esperando aprobación del Panel de control: <b>${MOTOS_PEND.map(m=>esc(m.nombre)).join(", ")}</b></div>`:"";
  const coc=ps.filter(o=>o.Tipo=="pedido"&&!o.Mesa&&o.Estado=="en cocina").map(o=>"N.º "+esc(o.Num));
  const disp=MOTOS.length?`<div class="desp-pend" style="color:inherit">Motorizados: <b>${MOTOS.map(m=>esc(m.nombre)).join(", ")}</b></div>`:"";
  if(!listos.length) return `<div class="despacho"><b>🛵 Despacho</b> · ${coc.length?`🍳 ${coc.join(", ")} en cocina. Cuando cocina toque «Listo» aparece aquí para elegir el motorizado.`:"sin pedidos listos para entregar."} ${disp}${pend}</div>`;
  const ops=MOTOS.map(m=>`<option ${m.nombre==MOTO_SEL?"selected":""}>${esc(m.nombre)}</option>`).join("");
  ZONAS=zonasListos(listos);
  const zon=ZONAS.length>1||(ZONAS[0]&&ZONAS[0].ids.length>1) ? `<div class="desp-zonas">📍 Por zona: ${ZONAS.map((z,i)=>`<button type="button" data-zona="${i}">${esc(z.nombre)} · ${z.ids.length}</button>`).join("")}<small>Toca una zona para marcar todos los pedidos de ahí y dárselos a un solo motorizado.</small></div>` : "";
  return `<div class="despacho desp-on"><b>🛵 Despacho · ${listos.length} listo${listos.length>1?"s":""}</b><div class="desp-f">
    <button type="button" data-marca-todo>${MARCADOS.size==listos.length?"Desmarcar":"Marcar todos"}</button>
    <select id="desp-moto"><option value="">Elegir motorizado…</option>${ops}</select>
    <button type="button" class="desp-ok" data-asignar ${MARCADOS.size?"":"disabled"}>Entregar ${MARCADOS.size||""} ${MARCADOS.size==1?"pedido":"pedidos"}</button>
    </div>${zon}${MOTOS.length?"":`<div class="desp-pend">No hay motorizados. Agrégalos en Panel de control › Equipo.</div>`}${pend}</div>`;
}
function activarDespacho(){
  const L=$("lista");
  L.querySelectorAll("input[data-asig]").forEach(c=>c.onchange=()=>{ c.checked?MARCADOS.add(c.dataset.asig):MARCADOS.delete(c.dataset.asig); cargar(); });
  const t=L.querySelector("[data-marca-todo]"); if(t) t.onclick=()=>{ const cs=[...L.querySelectorAll("input[data-asig]")]; const todos=cs.every(c=>c.checked); cs.forEach(c=>todos?MARCADOS.delete(c.dataset.asig):MARCADOS.add(c.dataset.asig)); cargar(); };
  L.querySelectorAll("[data-zona]").forEach(b=>b.onclick=()=>{ const z=ZONAS[+b.dataset.zona]; if(!z) return; MARCADOS.clear(); z.ids.forEach(id=>MARCADOS.add(id)); cargar(); });
  const s=$("desp-moto"); if(s) s.onchange=()=>{ MOTO_SEL=s.value; localStorage.setItem("despacho_moto",MOTO_SEL); };
  const a=L.querySelector("[data-asignar]"); if(a) a.onclick=()=>{
    const m=($("desp-moto")||{}).value; if(!m){ alert("Elige el motorizado"); return; }
    const ids=[...MARCADOS]; if(!ids.length) return;
    if(!confirm("¿Entregar "+ids.length+" pedido"+(ids.length>1?"s":"")+" a "+m+"?")) return;
    a.disabled=true; a.textContent="Enviando…";
    api({accion:"asignar",pin:PIN,ids:ids.join(","),moto:m}).then(r=>{ if(!r.ok) alert(r.error); else { MARCADOS.clear(); toast("🛵 "+r.moto+" lleva N.º "+r.asignados.join(", ")); } cargar(); }).catch(()=>{ alert("Sin conexión"); cargar(); });
  };
  L.querySelectorAll("[data-moto-add]").forEach(b=>b.onclick=formMoto);
}
// Caja pide el alta de un motorizado; Inventario (el dueño) la aprueba y al motorizado le llega el correo para crear su clave.
function formMoto(){
  const m=document.createElement("div"); m.className="moto-modal";
  m.innerHTML=`<div class="moto-hoja"><h3>🛵 Nuevo motorizado</h3><p>Lo aprueba el Panel de control. Al aprobarlo, le llega un correo para crear su clave.</p>
    <label class="nm-foto" id="nm-fv">📷<small>Foto del motorizado</small><input id="nm-f" type="file" accept="image/*" capture="user" hidden></label><input id="nm-n" placeholder="Nombre" autocomplete="off"><input id="nm-e" type="email" placeholder="Correo"><input id="nm-t" type="tel" inputmode="tel" placeholder="Teléfono"><input id="nm-c" inputmode="numeric" placeholder="Cédula"><input id="nm-p" placeholder="Placa de la moto" autocapitalize="characters">
    <div id="nm-err" class="moto-err"></div><button type="button" id="nm-ok" class="desp-ok">Pedir aprobación</button><button type="button" id="nm-x">Cancelar</button></div>`;
  document.body.appendChild(m); m.onclick=e=>{ if(e.target==m) m.remove(); }; m.querySelector("#nm-x").onclick=()=>m.remove();
  const v=id=>m.querySelector(id).value.trim(), err=t=>m.querySelector("#nm-err").textContent=t, ok=m.querySelector("#nm-ok");
  let FOTO="";
  m.querySelector("#nm-f").onchange=e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const u=URL.createObjectURL(f), img=new Image();
    img.onload=()=>{ const k=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(img.naturalWidth*k); c.height=Math.round(img.naturalHeight*k);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(u); FOTO=c.toDataURL("image/jpeg",0.8); m.querySelector("#nm-fv").innerHTML=`<img src="${FOTO}" alt=""><small>Toca para cambiarla</small>`; m.querySelector("#nm-fv").appendChild(e.target); err(""); };
    img.onerror=()=>err("No pude abrir esa foto"); img.src=u; };
  ok.onclick=()=>{ const n=v("#nm-n"), e=v("#nm-e"), t=v("#nm-t"), c=v("#nm-c"), pl=v("#nm-p").toUpperCase();
    if(!FOTO) return err("Toma la foto del motorizado"); if(n.length<2) return err("Escribe el nombre"); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return err("Escribe un correo válido");
    if(t.replace(/\D/g,"").length<7) return err("Escribe el teléfono"); if(c.replace(/\D/g,"").length<5) return err("Escribe la cédula"); if(pl.replace(/[^A-Z0-9]/g,"").length<5) return err("Escribe la placa de la moto");
    ok.disabled=true; ok.textContent="Enviando…";
    apiPost({accion:"motoagregar",pin:PIN,nombre:n,email:e,tel:t,cedula:c,placa:pl,foto:FOTO,mesero:MESERO||""}).then(r=>{ ok.disabled=false; ok.textContent="Pedir aprobación";
      if(!r.ok) return err(r.error); m.remove(); toast(r.pendiente?"⏳ "+n+" quedó esperando la aprobación del Panel de control":"✓ "+n+" registrado. Le llegó un correo para crear su clave."); MOTOS_T=0; leerMotos(cargar); })
    .catch(()=>{ ok.disabled=false; ok.textContent="Pedir aprobación"; err("Sin conexión"); }); };
}
function cargar(){
  if(ocupado) return; if(!puedeCargar()) return; AVISO=false; ULT_CARGA=Date.now(); ocupado=true;
  api(ROL=="repartidor"?{accion:"motolista",s:PIN}:{accion:"lista",rol:ROL,pin:PIN}).then(r=>{
    if(!r.ok){ if(r.error=="SESION"){ localStorage.removeItem("pin_"+ROL); localStorage.removeItem("es_"+ROL); SES=""; PIN=""; pedirPin("Entra con tu correo y tu clave"); } else if(r.error=="PIN"){ localStorage.removeItem("pin_"+ROL); PIN=""; pedirPin("PIN incorrecto"); } else $("estado").textContent="⚠️ "+r.error; return; }
    if(RT && ROL=="repartidor" && r.email && !MIHASH) LCAPI.corto(r.email).then(h=>{ MIHASH=h; });
    if(ROL=="repartidor" && r.semana) MISEM=r.semana;
    if(ROL=="repartidor" && r.nombre){ MESERO=r.nombre; localStorage.setItem(CLAVE_NOMBRE,MESERO); $("rol").textContent="Motorizado · "+MESERO; }
    $("estado").textContent="🟢 Conectado · "+new Date().toLocaleTimeString("es-VE",{hour:"2-digit",minute:"2-digit"});
    MESAS = (r.mesas || []).filter(m=>esMia(m.mesa));
    if(ROL=="mesero") pintarMisMesas();
    if(ROL=="caja"){ leerHoyMotos(); const C=corteCaja(); if(C){ r.pedidos=(r.pedidos||[]).filter(o=>!antesCorte(o,C)); HOY_MOTOS=(HOY_MOTOS||[]).filter(o=>!antesCorte(o,C)); } }
    if(window.LCBS){ (r.pedidos||[]).forEach(o=>LCBS.recordar(o)); (HOY_MOTOS||[]).forEach(o=>LCBS.recordar(o)); }
    const BASE = ROL=="caja" ? HOY_MOTOS : r.pedidos;
    const EFE = efectivoMotos(BASE); GAN = gananciasMotos(BASE);
    const ps = filtrar(r.pedidos.map(o=>Object.assign(o,{Telefono:o["Teléfono"]})));
    const efeHTML = ROL=="caja" ? semanaCajaHTML()+Object.keys(EFE).map(k=>`<div class="efe">💵 ${esc(k)} debe entregar en caja: <b>$${EFE[k].toFixed(2)}</b>${BSPb(EFEBS[k]||0)} en efectivo</div>`).join("") : (ROL=="repartidor" ? `<div class="efe">🛵 Tu ganancia hoy: <b>$${(GAN[MESERO]||0).toFixed(2)}</b>${BSPb(GANBS[MESERO]||0)} <b>· ${GANN[MESERO]||0} pedido${(GANN[MESERO]||0)==1?"":"s"}</b>${MISEM?`<br>📅 Acumulado de la semana: <b>$${Number(MISEM.usd||0).toFixed(2)}</b>${BSPb(window.LCBS&&LCBS.bsN?LCBS.bsN(Number(MISEM.usd||0)):0)} <b>· ${MISEM.n||0} pedido${(MISEM.n||0)==1?"":"s"}</b> <small>(desde el lunes ${fechaCorta(MISEM.desde)})</small>`:""}${EFE[MESERO]?`<br>💵 Efectivo cobrado: <b>$${EFE[MESERO].toFixed(2)}</b>${BSPb(EFEBS[MESERO]||0)} · entrégalo en caja`:""}</div>` : "");
    const claves = ps.filter(importante).map(o=>o.ID+o.Estado);
    if(vistos && claves.some(k=>!vistos.has(k))){ if(!(window.LCTONO&&LCTONO.aviso())) sonar(); }
    vistos = new Set(claves);
    if(window.AloApp&&AloApp.sondeo) try{ const q=ROL=="repartidor"?{accion:"motolista",s:PIN}:{accion:"lista",rol:ROL,pin:PIN}; const u=RT ? (LCRT.vivo("lc-equipo") ? "" : LCAPI.urlLigera(conSes(Object.assign({app:LC.APP||"lochinito"},q)))) : API+"?"+new URLSearchParams(conSes(Object.assign({app:LC.APP||"lochinito"},q))); AloApp.sondeo(u,ROL,claves.join("\n")); }catch(e){}
    const escribiendo = document.activeElement && document.activeElement.tagName=="TEXTAREA";
    const motoHTML = efeHTML + (ROL=="caja" ? barraDespacho(ps) : "") + (ROL=="caja" ? resumenMotos(r.motorizados||[]) : "") + (ROL=="caja"&&ESPERAN ? `<p class="vacio" style="margin:6px 0">⏳ ${ESPERAN} pedido${ESPERAN>1?"s":""} de delivery esperando que el cliente envíe la referencia de pago. <button type="button" id="ver-esperan" style="margin-left:6px">${VER_ESPERAN?"Ocultar":"Ver"}</button></p>` : "");
    if(ROL=="mesero" && !misMesas().length){ $("lista").innerHTML=`<p class="vacio">${ASIGNA?"🪑 "+esc(MESERO)+", todavía no tienes mesas asignadas. Pídele al encargado que te asigne tus mesas.":"Cargando tus mesas…"}</p>`; return; }
    if(!escribiendo) $("lista").innerHTML = motoHTML + ((ps.length||((ROL=="caja"||ROL=="mesero")&&MESAS.length)) ? (ROL=="caja" ? listaCaja(ps) : ROL!="repartidor" ? porMesa(ps.reverse()) : ps.reverse().map(tarjeta).join("")) : `<p class="vacio">Sin pedidos por ahora. Esta pantalla se actualiza sola.</p>`);
    if(ROL=="caja"){ const b=$("lista").querySelector("[data-reporte]"); if(b) b.onclick=()=>verReporte(); }
    if(ROL=="caja"){ const v=$("ver-esperan"); if(v) v.onclick=()=>{ VER_ESPERAN=!VER_ESPERAN; cargar(); }; }
    $("lista").querySelectorAll("button[data-id]").forEach(b=>b.onclick=()=>cambiar(b)); $("lista").querySelectorAll("button[data-ed]").forEach(b=>b.onclick=()=>editarPedido(b.dataset.ed));
    if(ROL=="caja") activarDespacho();
    if(ROL!="repartidor") activarMesas();
    activarCierre();
    if(ROL=="caja"){ const C=corteCaja(), P=Number(r.pedidosHoy)||0, V=Number(r.ventasHoy)||0; $("ventas").dataset.hoy=P+"|"+V; const pp=C?Math.max(0,P-C.p):P, vv=C?Math.max(0,V-C.v):V; const HP=(r.pedidos||[]).filter(o=>o.Tipo=="pedido"&&o.Estado!="rechazado"&&(!o.Fecha||!window.LCBS||o.Fecha==LCBS.hoy())), nD=HP.filter(o=>!o.Mesa).length, nR=HP.filter(o=>o.Mesa=="Kiosco").length; $("ventas").innerHTML=esc((C?"Desde el último cierre: ":"Hoy: ")+pp+" pedidos · $"+vv.toFixed(2))+`<br><small>🛵 Delivery: <b>${nD}</b> · 🏪 Recoger: <b>${nR}</b></small>`+(window.LCBS?BSPb(LCBS.totalDia(vv,LCBS.hoy(),(r.pedidos||[]).filter(o=>o.Tipo=="pedido"&&o.Estado!="rechazado"&&(!o.Fecha||o.Fecha==LCBS.hoy())).map(o=>({usd:o.Total,o})))):""); }
  }).catch(()=>{$("estado").textContent="🔴 Sin conexión, reintentando…"}).finally(()=>{ocupado=false});
}
// Clave para recoger: 6 letras/números (ej. K7P-4QX); se muestra en dos grupos de 3. Las viejas de 3 números siguen igual.
function normClave(c){ return String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,""); }
function verClave(c){ const n=normClave(c); return n.length==6 ? n.slice(0,3)+"-"+n.slice(3) : n; }
function cambiar(b){
  if(b.dataset.clave){ const e=prompt("🔑 Pide al cliente su clave para recoger y escríbela aquí:");
    if(e===null) return;
    if(normClave(e)!==normClave(b.dataset.clave)){ alert("❌ La clave no coincide. Revísala con el cliente antes de entregar."); return; } }
  if(b.dataset.efe && !confirm("¿Cobraste $"+b.dataset.efe+(b.dataset.efebs||"")+" en efectivo? Ese dinero queda a tu cargo hasta entregarlo en caja.")) return;
  let motivo="";
  if(ROL=="caja" && b.dataset.n=="rechazado"){
    const op=prompt((b.dataset.cancela?"✕ Cancelar pedido":"✕ Rechazar pedido")+"\nEscribe el número del motivo (obligatorio):\n1 Pago falso o no llegó\n2 Error al pasar a cocina\n3 Problema del cliente\n4 Problema en caja\n5 Otro (lo escribes)");
    if(op===null) return;
    const M={"1":"Pago falso o no llegó","2":"Error al pasar a cocina","3":"Problema del cliente","4":"Problema en caja"};
    motivo=M[String(op).trim()]||"";
    if(!motivo){ const t=String(op).trim()=="5"?prompt("Escribe el motivo:"):String(op).trim(); if(!t||t.trim().length<3){ alert("Debes escribir un motivo."); return; } motivo=t.trim().slice(0,150); }
    if(!confirm((b.dataset.cancela?"¿Cancelar":"¿Rechazar")+" este pedido?\nMotivo: "+motivo+"\n\nNo se puede deshacer.")) return;
    motivo=(b.dataset.cancela?"Cancelado: ":"Rechazado: ")+motivo;
  }
  b.disabled=true; b.textContent="Enviando…";
  const m=document.getElementById("msg-"+b.dataset.id);
  api(ROL=="repartidor"?{accion:"motocambiar",s:PIN,id:b.dataset.id}:{accion:"cambiar",rol:ROL,pin:PIN,id:b.dataset.id,nuevo:b.dataset.n,mesero:MESERO,msg:motivo||(m?m.value.trim():"")}).then(r=>{ if(!r.ok) alert(r.error); else if(r.aviso) toast("📦 "+r.aviso); cargar(); }).catch(()=>{alert("Sin conexión");cargar()});
}

function toast(t){ let d=document.getElementById("toast"); if(!d){ d=document.createElement("div"); d.id="toast"; document.body.appendChild(d); }
  d.textContent=t; d.className="on"; clearTimeout(d._t); d._t=setTimeout(()=>d.className="",6000); }
function pedirPin(msg){
  $("login").style.display="flex"; $("login-msg").textContent=msg||"";
  if(ROL=="repartidor"||EQ){ $("m-email").value=localStorage.getItem(EQ?"eq_email":"moto_email")||""; return; }
  $("mesero-nombre").style.display = CON_NOMBRE ? "block" : "none";
  $("mesero-nombre").value = MESERO;
}
if(EQ){                                      // caja y cocina: correo y clave que da de alta el Panel de control
  $("entrar").onclick=()=>{
    const e=$("m-email").value.trim(), c=$("m-clave").value; if(!e||!c){ $("login-msg").textContent="Escribe tu correo y tu clave"; return; }
    $("entrar").disabled=true; $("login-msg").textContent="Entrando…";
    api({accion:"equipoentrar",erol:ROL,email:e,clave:c}).then(r=>{ $("entrar").disabled=false;
      if(!r.ok){ $("login-msg").textContent=r.error; return; }
      localStorage.setItem("eq_email",e); SES=r.s; localStorage.setItem("es_"+ROL,SES); PIN="s"; MESERO=r.nombre; localStorage.setItem(CLAVE_NOMBRE,MESERO);
      $("rol").textContent=NOMBRES[ROL]+" · "+MESERO; $("m-clave").value=""; $("login").style.display="none"; $("login-msg").textContent=""; sonar(); vistos=null; cargar(); verTv(); verPedTel(); })
    .catch(()=>{ $("entrar").disabled=false; $("login-msg").textContent="Sin conexión"; });
  };
  $("m-olvide").onclick=()=>{
    const e=$("m-email").value.trim(); if(!e){ $("login-msg").textContent="Primero escribe tu correo"; return; }
    $("login-msg").textContent="Enviando…";
    api({accion:"equipoolvide",erol:ROL,email:e}).then(r=>{ $("login-msg").textContent=r.ok?r.msg:r.error; }).catch(()=>{ $("login-msg").textContent="Sin conexión"; });
  };
} else
if(ROL=="repartidor"){                       // motorizado: entra con su correo y su clave (David 2026-12-15)
  $("entrar").onclick=()=>{
    const e=$("m-email").value.trim(), c=$("m-clave").value; if(!e||!c){ $("login-msg").textContent="Escribe tu correo y tu clave"; return; }
    $("entrar").disabled=true; $("login-msg").textContent="Entrando…";
    api({accion:"motoentrar",email:e,clave:c}).then(r=>{ $("entrar").disabled=false;
      if(!r.ok){ $("login-msg").textContent=r.error; return; }
      localStorage.setItem("moto_email",e); PIN=r.s; localStorage.setItem("pin_"+ROL,PIN); MESERO=r.nombre; localStorage.setItem(CLAVE_NOMBRE,MESERO);
      $("m-clave").value=""; $("login").style.display="none"; $("login-msg").textContent=""; sonar(); vistos=null; cargar(); })
    .catch(()=>{ $("entrar").disabled=false; $("login-msg").textContent="Sin conexión"; });
  };
  $("m-olvide").onclick=()=>{
    const e=$("m-email").value.trim(); if(!e){ $("login-msg").textContent="Primero escribe tu correo"; return; }
    $("login-msg").textContent="Enviando…";
    api({accion:"motoolvide",email:e}).then(r=>{ $("login-msg").textContent=r.ok?r.msg:r.error; }).catch(()=>{ $("login-msg").textContent="Sin conexión"; });
  };
  $("salir").textContent="Cambiar de cuenta";
  $("salir").onclick=()=>{ if(!confirm("¿Cerrar tu sesión para entrar con otra cuenta?")) return; if(PIN) api({accion:"motosalir",s:PIN}).catch(()=>{}); localStorage.removeItem("pin_"+ROL); PIN=""; pedirPin(); };
  if($("perfil")) $("perfil").onclick=()=>{ const n=prompt("Tu nombre (así te verá la caja):",MESERO||""); if(!n) return;
    api({accion:"motoperfil",s:PIN,nombre:n.trim()}).then(r=>{ if(!r.ok) alert(r.error); else { MESERO=r.nombre; $("rol").textContent="Motorizado · "+MESERO; toast("✓ Nombre guardado"); } }).catch(()=>alert("Sin conexión")); };
} else
$("entrar").onclick=()=>{
  const p=$("pin").value.trim(); if(!p) return;
  if(CON_NOMBRE){ const n=$("mesero-nombre").value.trim(); if(!n){ $("login-msg").textContent="Escribe tu nombre"; return; } MESERO=n; localStorage.setItem(CLAVE_NOMBRE,n); }
  PIN=p; localStorage.setItem("pin_"+ROL,p); $("login").style.display="none"; sonar(); vistos=null; cargar();
};
function salirEq(){ if(SES) api({accion:"equiposalir",erol:ROL,es:SES}).catch(()=>{}); localStorage.removeItem("es_"+ROL); SES=""; PIN=""; }
if(ROL!="repartidor") $("salir").onclick=()=>{ if(EQ){ if(!confirm("¿Cerrar tu sesión?")) return; salirEq(); } localStorage.removeItem("pin_"+ROL); PIN=""; pedirPin(); };
// Cocina enciende o apaga la pantalla de Cocina TV (sin PIN en el televisor)
let TV_ON=null;
function verTv(){ if(ROL!="cocina"||!API) return; verCocineras();
  let b=$("tv-btn"); if(!b){ b=document.createElement("button"); b.id="tv-btn"; b.type="button"; document.body.appendChild(b);
    const st=document.createElement("style"); st.textContent="#tv-btn{position:fixed;right:14px;bottom:14px;z-index:900;border:0;border-radius:999px;padding:14px 18px;font:inherit;font-weight:800;font-size:1rem;box-shadow:0 6px 18px rgba(0,0,0,.35);background:#2b2b2b;color:#fff}#tv-btn.on{background:#1e8449}"; document.head.appendChild(st);
    b.onclick=()=>{ if(!PIN) return; const si=!TV_ON; b.disabled=true; b.textContent="…";
      api({accion:"tvactivar",si:si?1:0}).then(r=>{ b.disabled=false; if(!r.ok){ alert(r.error); return pintaTv(); } TV_ON=r.activa; pintaTv(); toast(TV_ON?"📺 Pantalla de TV encendida":"📺 Pantalla de TV apagada"); }).catch(()=>{ b.disabled=false; pintaTv(); alert("Sin conexión"); }); }; }
  api({accion:"tvestado"}).then(r=>{ if(r.ok){ TV_ON=r.activa; pintaTv(); } }).catch(()=>{});
}
// Cocineras en la TV: quien maneja Cocina toca las que están trabajando y salen con su foto en la TV (David 2026-12-16)
function verCocineras(){ if(ROL!="cocina"||$("coc-btn")) return;
  const b=document.createElement("button"); b.id="coc-btn"; b.type="button"; b.textContent="👩‍🍳 Cocineras en TV"; document.body.appendChild(b);
  const st=document.createElement("style"); st.textContent=`#coc-btn{position:fixed;right:14px;bottom:80px;z-index:900;border:0;border-radius:999px;padding:14px 18px;font:inherit;font-weight:800;font-size:1rem;box-shadow:0 6px 18px rgba(0,0,0,.35);background:#9c2b2b;color:#fff}
#coc-v{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:14px}
#coc-v .h{background:#141826;color:#fff;border-radius:14px;width:100%;max-width:460px;max-height:92vh;overflow:auto;padding:20px;text-align:center}
#coc-v h3{margin:0 0 4px}#coc-v p{margin:0 0 14px;opacity:.8;font-size:.95rem}
#coc-v .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
#coc-v .c{border:3px solid transparent;border-radius:14px;background:#222838;color:#fff;padding:12px 8px;font:inherit;font-weight:700;position:relative}
#coc-v .c.on{border-color:#2ecc71;background:#1d3a2a}#coc-v .c.on:after{content:"✓";position:absolute;top:6px;right:8px;background:#2ecc71;color:#fff;border-radius:50%;width:24px;height:24px;line-height:24px}
#coc-v .c img,#coc-v .c span.av{display:block;width:76px;height:76px;margin:0 auto 8px;border-radius:50%;object-fit:cover;background:#9c2b2b;font-size:30px;line-height:76px}
#coc-v .ok{display:block;width:100%;margin-top:16px;padding:15px;border:0;border-radius:12px;background:#1e8449;color:#fff;font:inherit;font-weight:800;font-size:1.1rem}
#coc-v .x{display:block;width:100%;margin-top:8px;padding:12px;border:0;background:none;color:#aaa;font:inherit}
#coc-v .c{cursor:pointer}#coc-v .c i{position:absolute;top:4px;left:6px;font-style:normal;font-size:14px;opacity:.6;padding:4px}
#coc-v .nv{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.2);text-align:left}#coc-v .nv b{display:block;margin-bottom:8px}
#coc-v .nv input{width:100%;box-sizing:border-box;padding:12px;border:0;border-radius:8px;font:inherit;font-size:16px}
#coc-v .fb{display:block;margin-top:8px;padding:12px;border:1px dashed rgba(255,255,255,.5);border-radius:8px;text-align:center;cursor:pointer}
#coc-v .c small{display:block;font-weight:400;font-size:.8rem;opacity:.75}#coc-v .pu{display:flex;gap:8px;margin-bottom:8px}#coc-v .pu button{flex:1;padding:11px;border:2px solid rgba(255,255,255,.3);border-radius:8px;background:none;color:#fff;font:inherit;font-weight:700}#coc-v .pu button.on{border-color:#ffd23f;background:rgba(255,210,63,.15)}
#cn-fv img{display:block;width:80px;height:80px;border-radius:50%;object-fit:cover;margin:10px auto 0}
#coc-v .ag{display:block;width:100%;margin-top:10px;padding:13px;border:0;border-radius:10px;background:#9c2b2b;color:#fff;font:inherit;font-weight:800}`; document.head.appendChild(st);
  b.onclick=()=>{ if(!PIN&&!SES) return; const v=document.createElement("div"); v.id="coc-v"; let FOTO="";
    v.innerHTML=`<div class="h"><h3>👩‍🍳 Equipo de cocina en la TV</h3><p>Toca a las que están trabajando ahora y dale a Guardar. Salen con su foto en la TV.</p><div class="g">Cargando…</div><button class="ok" disabled>Guardar</button>
      <div class="nv"><b>➕ Agregar persona</b><div class="pu"><button type="button" data-p="encargado">👨‍🍳 Encargado de cocina</button><button type="button" data-p="cocinera" class="on">👩‍🍳 Cocinera(o)</button></div><input id="cn-n" placeholder="Nombre" autocomplete="off"><label for="cn-f" class="fb">📷 Foto</label><input id="cn-f" type="file" accept="image/*" style="display:none"><div id="cn-fv"></div><button class="ag" type="button">Agregar</button></div>
      <button class="x">Cerrar</button></div>`; document.body.appendChild(v);
    const q=x=>v.querySelector(x); q(".x").onclick=()=>v.remove(); v.onclick=e=>{ if(e.target===v) v.remove(); };
    let PU="cocinera"; v.querySelectorAll(".pu button").forEach(x=>x.onclick=()=>{ PU=x.dataset.p; v.querySelectorAll(".pu button").forEach(y=>y.classList.toggle("on",y===x)); });
    const pinta=L0=>{ const L=[...L0].sort((a,b)=>(a.puesto=="encargado"?0:1)-(b.puesto=="encargado"?0:1)); q(".g").innerHTML=L.length?L.map(c=>`<div class="c${c.tv?" on":""}" data-i="${esc(c.id)}">${c.foto?`<img src="${esc(c.foto)}" alt="">`:`<span class="av">${esc((c.nombre||"?")[0].toUpperCase())}</span>`}${esc(c.nombre)}<small>${c.puesto=="encargado"?"Encargado de cocina":"Cocinera(o)"}</small><i data-q="${esc(c.id)}" title="Quitar">✕</i></div>`).join(""):"<p style='grid-column:1/-1'>Todavía no hay nadie. Agrega al encargado de cocina y a las cocineras(os) aquí abajo, con nombre y foto.</p>";
      v.querySelectorAll(".c").forEach(x=>x.onclick=e=>{ if(e.target.dataset.q) return; x.classList.toggle("on"); });
      v.querySelectorAll("[data-q]").forEach(x=>x.onclick=()=>{ if(!confirm("¿Quitar a esta cocinera de la lista?")) return; api({accion:"tvcocquitar",pin:PIN,id:x.dataset.q}).then(r=>r.ok?pinta(r.cocineras):alert(r.error)).catch(()=>alert("Sin conexión")); });
      q(".ok").disabled=!L.length; };
    api({accion:"tvcocineras",pin:PIN}).then(r=>{ if(!r.ok){ q(".g").textContent=r.error=="SESION"?"Vuelve a entrar a Cocina.":r.error; return; } pinta(r.cocineras||[]); }).catch(()=>{ q(".g").textContent="Sin conexión"; });
    q("#cn-f").onchange=e=>{ const fl=e.target.files[0]; if(!fl) return; const im=new Image(); im.onload=()=>{ const k=Math.min(1,480/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=im.width*k; c.height=im.height*k; c.getContext("2d").drawImage(im,0,0,c.width,c.height); FOTO=c.toDataURL("image/jpeg",.8); q("#cn-fv").innerHTML=`<img src="${FOTO}" alt="">`; }; im.src=URL.createObjectURL(fl); };
    q(".ag").onclick=()=>{ const n=q("#cn-n").value.trim(), b2=q(".ag"); if(n.length<2) return alert("Escribe el nombre"); b2.disabled=true; b2.textContent="Agregando…";
      apiPost({accion:"tvcocagregar",pin:PIN,nombre:n,foto:FOTO,puesto:PU}).then(r=>{ b2.disabled=false; b2.textContent="Agregar"; if(!r.ok) return alert(r.error); q("#cn-n").value=""; q("#cn-f").value=""; FOTO=""; q("#cn-fv").innerHTML=""; pinta(r.cocineras||[]); toast("✓ "+n+" agregada"); }).catch(()=>{ b2.disabled=false; b2.textContent="Agregar"; alert("Sin conexión"); }); };
    q(".ok").onclick=()=>{ const sel=[...v.querySelectorAll(".c.on")].map(x=>x.dataset.i); q(".ok").disabled=true; q(".ok").textContent="Guardando…";
      api({accion:"tvcocineras",pin:PIN,sel:JSON.stringify(sel)}).then(x=>{ if(!x.ok){ alert(x.error); q(".ok").disabled=false; q(".ok").textContent="Guardar"; return; } v.remove(); toast(sel.length?"👩‍🍳 "+sel.length+" en la TV":"👩‍🍳 Nadie en la TV"); }).catch(()=>{ alert("Sin conexión"); q(".ok").disabled=false; q(".ok").textContent="Guardar"; }); }; };
}
// Caja carga un pedido que llegó por llamada o por fuera: abre el menú en modo caja
function verPedTel(){ if(ROL!="caja"||$("ptel-btn")) return;
  const b=document.createElement("button"); b.id="ptel-btn"; b.type="button"; b.textContent="📞 Nuevo pedido"; document.body.appendChild(b);
  const st=document.createElement("style"); st.textContent="#ptel-btn{position:fixed;right:14px;bottom:14px;z-index:900;border:0;border-radius:999px;padding:15px 20px;font:inherit;font-weight:800;font-size:1.05rem;box-shadow:0 6px 18px rgba(0,0,0,.35);background:#2e7d4f;color:#fff}"; document.head.appendChild(st);
  b.onclick=()=>{ if(!PIN) return pedirPin(); location.href="../?caja=1"; };
  const b2=document.createElement("button"); b2.id="pers-btn"; b2.type="button"; b2.textContent="👷 Personal"; document.body.appendChild(b2);
  b2.style.cssText="position:fixed;right:14px;bottom:76px;z-index:900;border:0;border-radius:999px;padding:13px 18px;font:inherit;font-weight:800;font-size:1rem;box-shadow:0 6px 18px rgba(0,0,0,.35);background:#5a3a22;color:#fff";
  b2.onclick=()=>{ if(!PIN) return pedirPin(); location.href="../?caja=1&personal=1"; }; }
function pintaTv(){ const b=$("tv-btn"); if(!b) return; b.classList.toggle("on",!!TV_ON); b.textContent=TV_ON?"📺 TV encendida · Apagar":"📺 Encender TV"; }
if($("tickets")) $("tickets").onclick=()=>verTickets();
function cerrarCaja(p){
  if(!p){ pedirPin("Escribe el PIN para cerrar la caja"); return; }
  if(!API){ alert("Sin conexión con el sistema"); return; }
  if(!confirm("¿Cerrar la caja? Verás el reporte del día con los motorizados y lo que falta comprar.")) return;
  api({accion:"lista",rol:ROL,pin:p}).then(r=>{
    if(!r.ok){ const m = r.error=="PIN" ? "PIN incorrecto" : r.error; pedirPin(m); return; }
    PIN=p;
    // 2026-12-27: antes se cerraba la sesión al mismo tiempo que se pedía el reporte (a veces el servidor
    // borraba la sesión primero → «SESION» y el reporte no salía). Ahora se cierra solo cuando el reporte ya se ve.
    verReporte(()=>{}, {cierre:true, alListo:()=>{
      if(EQ) salirEq(); localStorage.removeItem("pin_"+ROL); PIN=""; $("pin").value="";
      $("ventas").textContent=""; $("lista").innerHTML='<div class="vacio">Caja cerrada.</div>';
      pedirPin("Caja cerrada · Hoy: "+r.pedidosHoy+" pedidos · $"+Number(r.ventasHoy).toFixed(2)+(window.LCBS?BSTb(LCBS.totalDia(r.ventasHoy,LCBS.hoy(),[])):""));
      $("login-msg").style.color="#1e8449"; setTimeout(()=>{ $("login-msg").style.color=""; },8000); }});
  }).catch(()=>{ alert("Sin conexión"); });
}
if($("cerrar-caja")) $("cerrar-caja").onclick=()=>cerrarCaja($("pin").value.trim()||PIN);
if($("cerrar-caja-top")) $("cerrar-caja-top").onclick=()=>cerrarCaja(PIN);

$("activar").onclick=()=>{ $("activar").closest(".capa").style.display="none"; sonar(); iniciarGPS(); if(!PIN) pedirPin(); else { cargar(); verTv(); verPedTel(); } };

document.title = NOMBRES[ROL]+" · Alo Chinito";
$("rol").textContent = NOMBRES[ROL] + (CON_NOMBRE&&MESERO?" · "+MESERO:"");
if(EQ&&PIN) setTimeout(verTv,500);
API = LC.API || "";
if(!/^https:\/\/(script\.google\.com|[a-z0-9]+\.supabase\.co)\//.test(API)){ $("estado").textContent="⚠️ Falta la URL del sistema en config.js."; }
else {
  api({accion:"menu"}).then(r=>{
    const c=(r&&r.config)||{};
    if(c.Tasa&&window.LCBS) LCBS.fija(c.Tasa);   // respaldo si la BCV no carga
    if(parseInt(c["Minutos de alerta"],10)>0) LIMITE=parseInt(c["Minutos de alerta"],10);
    if(ROL=="caja") cargarProductos(r.productos);
    if(ROL=="mesero"){ leerAsigna(c["Mesas de meseros"]); if(PIN) cargar(); }
  }).catch(()=>{ if(ROL=="mesero") ASIGNA={}; });
  if(RT){
    LCAPI.alCambiar(misClaves, ()=>{ AVISO=true; if(PIN && $("login").style.display!="flex") cargar(); else AVISO=false; });
    setInterval(()=>{ if(PIN && $("login").style.display!="flex") cargar(); }, 3000);
  } else setInterval(()=>{ if(PIN && $("login").style.display!="flex") cargar(); }, 5000);
}
// ✏️ Caja edita los datos de un pedido (2026-12-23): nombre, teléfono, dirección y pago; platos y total solo si está «nuevo».
function editarPedido(id){
  const o=(window.LCPED||{})[id]; if(!o) return;
  const P=partir(o.Nota), pago0=String(P.pago||""), ret=o.Mesa=="Kiosco";
  const met0=/efectivo/i.test(pago0)?"Efectivo":/binance/i.test(pago0)?"Binance":/m[óo]vil/i.test(pago0)?"Pago Móvil":"";
  const ref0=((pago0.match(/Ref\s*([^\s·(]+)/i)||[])[1]||""), vu0=((pago0.match(/paga con\s*([^·]+)/i)||[])[1]||"").trim();
  const nuevo=o.Estado=="nuevo", dir0=String(P.dir||"");
  const v=document.createElement("div"); v.id="ed-modal";
  v.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px";
  const F=(l,h)=>`<label style="display:block;font-weight:800;margin:10px 0 4px">${l}</label>${h}`;
  const I="width:100%;padding:11px;border-radius:10px;border:1px solid #bbb;font:inherit;font-size:1rem;box-sizing:border-box";
  v.innerHTML=`<div style="background:#fff;color:#222;border-radius:16px;max-width:480px;width:100%;padding:16px">
   <div style="font-size:1.2rem;font-weight:900">✏️ Editar pedido N.º ${esc(o.Num||"")}</div>
   ${F("Nombre y apellido",`<input id="ed-cli" style="${I}" value="${esc(o.Cliente||"")}">`)}
   ${F("Teléfono",`<input id="ed-tel" style="${I}" inputmode="tel" value="${esc(o.Telefono||"")}">`)}
   ${!o.Mesa?F("Dirección o ubicación",`<input id="ed-dir" style="${I}" value="${esc(dir0)}">`):""}
   ${F("Forma de pago",`<select id="ed-met" style="${I}"><option value="">(sin cambiar)</option>${["Pago Móvil","Binance","Efectivo"].map(m=>`<option ${m==met0?"selected":""}>${m}</option>`).join("")}</select>`)}
   <div id="ed-refw">${F("Referencia",`<input id="ed-ref" style="${I}" value="${esc(ref0)}">`)}</div>
   <div id="ed-vuw">${F(ret?"Cobrado en caja":"¿Con cuánto paga?",ret?`<div style="font-size:.9rem">💵 El cliente paga en efectivo en el local.</div>`:`<input id="ed-vu" style="${I}" value="${esc(vu0)}">`)}</div>
   ${nuevo?F("Platos (uno por línea, ej. 1 x Combo 2 · Personal)",`<textarea id="ed-ped" rows="4" style="${I}">${esc(o.Pedido||"")}</textarea>`)+F("Total $ (se calcula solo con los precios del menú; no se puede escribir)",`<div id="ed-tot" style="${I};background:#f1f1f1;font-weight:900">$${esc(o.Total||"")}</div>`):`<div style="margin-top:10px;font-size:.85rem;color:#666">Los platos y el total ya no se cambian porque el pedido pasó a cocina.</div>`}
   <div style="display:flex;gap:8px;margin-top:14px"><button id="ed-no" style="flex:1;padding:12px;border-radius:12px;border:2px solid #999;background:#fff;font:inherit;font-weight:800">Cancelar</button><button id="ed-ok" style="flex:1;padding:12px;border-radius:12px;border:0;background:#2e7d4f;color:#fff;font:inherit;font-weight:900">Guardar</button></div>
   <div id="ed-err" style="color:#c62828;font-weight:800;margin-top:8px"></div></div>`;
  document.body.appendChild(v);
  const g=i=>document.getElementById(i), vis=()=>{ const m=g("ed-met").value; g("ed-refw").style.display=(m&&m!="Efectivo")||(!m&&met0&&met0!="Efectivo")?"block":"none"; g("ed-vuw").style.display=(m||met0)=="Efectivo"?"block":"none"; };
  g("ed-met").onchange=vis; vis();
  // Seguridad 2026-12-23: caja NO puede escribir el total; se recalcula con los precios del menú + el delivery original
  const envO=nNum((String(P.env||"").match(/\$?\s*([\d.,]+)/)||[])[1]||0);
  const calcTot=()=>{ const pd=g("ed-ped").value.trim(); let sub=0, mal="";
    pd.split("\n").map(x=>x.trim()).filter(Boolean).forEach(l=>{ const m=l.match(/^(\d+)\s*x\s*(.+)$/i); if(!m){ mal=mal||l; return; }
      const k=Object.keys(PRODUCTOS).find(x=>x.toLowerCase()==m[2].trim().toLowerCase()); if(k==null){ mal=mal||m[2]; return; } sub+=Number(m[1])*PRODUCTOS[k]; });
    return {tot:Math.round((sub+envO)*100)/100, mal}; };
  if(nuevo&&g("ed-ped")) g("ed-ped").oninput=()=>{ const c=calcTot(); g("ed-tot").textContent=c.mal?"⚠️ No está en el menú: "+c.mal:m2(c.tot)+(envO?" (incluye delivery "+m2(envO)+")":""); };
  g("ed-no").onclick=()=>v.remove();
  g("ed-ok").onclick=()=>{
    const q={accion:"editar",rol:ROL,pin:PIN,id:o.ID};
    const cli=g("ed-cli").value.trim(), tel=g("ed-tel").value.trim();
    if(cli!==(o.Cliente||"")) q.cliente=cli; if(tel!==(o.Telefono||"")) q.tel=tel;
    if(g("ed-dir")&&g("ed-dir").value.trim()!==dir0) q.dir=g("ed-dir").value.trim();
    const m=g("ed-met").value||met0, ref=g("ed-ref").value.trim(), vu=g("ed-vu")?g("ed-vu").value.trim():"";
    if(m && (m!==met0 || (m!="Efectivo"&&ref!==ref0) || (m=="Efectivo"&&!ret&&vu!==vu0))){
      if(m!="Efectivo" && ref.replace(/[^0-9A-Za-z]/g,"").length<4){ g("ed-err").textContent="Escribe la referencia del pago"; return; }
      q.pago=m=="Efectivo"&&ret?"Efectivo en caja (cobrado)":m;
      if(m!="Efectivo") q.ref=ref+(ret?" (pagado)":""); if(m=="Efectivo"&&!ret&&vu) q.vuelto=vu; }
    if(nuevo){ const pd=g("ed-ped").value.trim(); if(pd!==(o.Pedido||"")){ const c=calcTot(); if(c.mal){ g("ed-err").textContent="Este plato no está en el menú: "+c.mal+" (escríbelo igual que en el menú, ej. 1 x Combo 2 · Personal)"; return; } q.pedido=pd; q.total=c.tot.toFixed(2); } }
    if(Object.keys(q).length<=4){ v.remove(); return; }
    g("ed-ok").disabled=true; g("ed-ok").textContent="Guardando…";
    api(q).then(r=>{ if(!r.ok){ g("ed-ok").disabled=false; g("ed-ok").textContent="Guardar"; g("ed-err").textContent=r.error||"No se pudo guardar"; return; }
      v.remove(); toast("✅ Pedido N.º "+(o.Num||"")+" actualizado"); cargar(); }).catch(()=>{ g("ed-ok").disabled=false; g("ed-ok").textContent="Guardar"; g("ed-err").textContent="Sin conexión, intenta de nuevo"; });
  };
}
// 2026-12-27: estos bloques estaban DESPUÉS del cierre del módulo y fallaban ($, PIN, cargar, CORTE_K son privados)
/* Bolívares: al llegar la tasa BCV (o cambiar) se repinta la pantalla */
if(window.LCBS) LCBS.alCambiar(()=>{ try{ if(PIN && $("login").style.display!="flex"){ ocupado=false; cargar(); } }catch(e){} });
/* Botón Actualizar (2026-12-21): pide la lista al instante */
(function(){ const b=document.createElement("button"); b.id="btn-actualizar"; b.type="button"; b.textContent="🔄 Actualizar";
  b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:50;padding:12px 22px;border:0;border-radius:30px;background:#f5c542;color:#3a0a0a;font:700 17px Poppins,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4)";
  b.onclick=()=>{ b.textContent="⏳ Actualizando…"; try{ ocupado=false; cargar(); }catch(e){} setTimeout(()=>{ b.textContent="🔄 Actualizar"; },1500); };
  document.body.appendChild(b); })();
/* Una sola vez (21-dic-2026): quitar el corte para que vuelvan N.º 10-12 al cierre */
try{ if(!localStorage.getItem("lc_corte_reset1")){ localStorage.removeItem("lc_corte_caja"); localStorage.setItem("lc_corte_reset1","1"); } }catch(e){}
/* Botón "Mostrar pedidos ocultos" (2026-12-21): deshace el corte de caja de este teléfono */
(function(){ if(typeof ROL=="undefined"||ROL!="caja") return; const v=$("ventas"); if(!v) return;
  const b=document.createElement("button"); b.type="button"; b.textContent="📋 Mostrar pedidos ocultos";
  b.style.cssText="margin:6px 0;padding:8px 16px;border:0;border-radius:20px;background:#f5c542;color:#3a0a0a;font:700 15px Poppins,sans-serif;display:none";
  b.onclick=()=>{ localStorage.removeItem(CORTE_K); b.style.display="none"; try{ ocupado=false; cargar(); }catch(e){} toast&&toast("Mostrando todos los pedidos del día"); };
  v.insertAdjacentElement("afterend",b); setInterval(()=>{ b.style.display=corteCaja()?"inline-block":"none"; },1000); })();
})();
