// ===== 🔔 Avisos del pedido al cliente (listo para recoger / en camino) =====
// App Android Aló Chinito (versión nueva): la propia app sigue el pedido cada 30 s con un aviso fijo pequeño y lanza
//   una notificación con sonido aunque la app esté atrás o la pantalla apagada (sin servidores pagos). Se apaga sola al entregarse.
// Navegador: notificación del teléfono mientras la página siga abierta (aunque esté atrás). En iPhone: solo con la página abierta.
// Todo pasa dentro de Aló Chinito, nada por WhatsApp.
(function(){
const P=new URLSearchParams(location.search);
if(P.get("caja")=="1"||P.get("kiosco")=="1"||P.get("mesa")) return;
const A=window.AloApp, ENAPP=!!(A&&typeof A.esApp=="function");
const NUEVA=ENAPP&&typeof A.seguir=="function", VIEJA=ENAPP&&!NUEVA;
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const $=i=>document.getElementById(i);
const st=document.createElement("style"); st.textContent=`#nt-v{position:fixed;inset:0;z-index:10060;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}
#nt-v .c{background:#fff;color:#222;border-radius:22px;max-width:400px;width:100%;padding:22px 18px;text-align:center;max-height:92vh;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.5)}
#nt-v .ic{font-size:3.6rem;line-height:1}#nt-v h3{margin:8px 0 6px;font-size:1.35rem;line-height:1.25;color:#7a0d0d}
#nt-v p{margin:6px 0 12px;font-size:1rem;line-height:1.4;color:#444}#nt-v ol{text-align:left;margin:6px 0 12px;padding-left:22px;font-size:1rem;line-height:1.5;color:#333}
#nt-v .b{display:block;width:100%;margin-top:10px;padding:16px;border:0;border-radius:14px;font:inherit;font-weight:900;font-size:1.15rem;color:#fff;background:#1e9e4f;text-decoration:none;box-sizing:border-box}
#nt-v .g{background:#7a0d0d}#nt-v .x{background:none;color:#777;font-weight:700;font-size:1rem}
#nt-bar{display:none;margin:8px 0 0;padding:10px 12px;border-radius:14px;background:#fff3c4;color:#3a2a00;border:2px solid #e9b949;font-weight:800;text-align:center;line-height:1.35}
#nt-bar button{display:block;width:100%;margin-top:8px;padding:12px;border:0;border-radius:12px;background:#1e9e4f;color:#fff;font:inherit;font-weight:900;font-size:1.05rem}`;
document.head.appendChild(st);

function permiso(){
  if(NUEVA){ try{ return String(A.notifEstado()||"preguntar"); }catch(e){ return "preguntar"; } }
  if(VIEJA) return "vieja";
  if(!("Notification" in window)) return IOS?"ios":"nosoporta";
  return Notification.permission=="granted"?"ok":Notification.permission=="denied"?"bloqueado":"preguntar";
}
let REG=null;
function registrarSW(){
  if(ENAPP||REG||!("serviceWorker" in navigator)) return Promise.resolve(REG);
  return navigator.serviceWorker.register("sw-avisos.js?v1",{scope:"./"}).then(r=>REG=r).catch(()=>null);
}
function urlVer(id){
  try{ if(window.LCAPI&&LCAPI.activo()){ const u=LCAPI.urlLigera({app:(window.LC&&LC.APP)||"lochinito",accion:"ver",id:String(id)}); if(u) return u; } }catch(e){}
  return API+"?app=lochinito&accion=ver&id="+encodeURIComponent(id);
}
function seguirEnApp(SG){
  if(!NUEVA||!SG||!SG.id||!API) return;
  try{ A.seguir(JSON.stringify({id:String(SG.id),num:String(SG.num||""),url:urlVer(SG.id),retiro:!!SG.retiro,estado:SG.estado||"nuevo"})); }catch(e){}
}
function bateriaUnaVez(){ if(!NUEVA) return; try{ if(!localStorage.getItem("lc_noti_bat")){ localStorage.setItem("lc_noti_bat","1"); A.bateria&&A.bateria(); } }catch(e){} }

// ---- Ventana grande y simple ----
function cerrar(){ const v=$("nt-v"); if(v) v.remove(); pintarBarra(); }
function ventana(){
  cerrar(); const e=permiso(); if(e=="ok") return listo();
  const v=document.createElement("div"); v.id="nt-v"; let h=`<div class="c"><div class="ic">🔔</div><h3>Activa las notificaciones y el sonido para saber cuándo tu pedido está listo</h3>`;
  if(e=="preguntar") h+=`<p>Te avisamos con sonido cuando tu pedido esté <b>listo para recoger</b> o <b>en camino</b>${NUEVA?", aunque tengas la pantalla apagada":""}.</p><button class="b" id="nt-si">🔔 Activar notificaciones</button>`;
  else if(e=="bloqueado") h+=NUEVA
    ? `<p>Las notificaciones de la app están apagadas. Actívalas así:</p><ol><li>Toca <b>Abrir ajustes</b>.</li><li>Entra en <b>Notificaciones</b>.</li><li>Actívalas y deja el <b>sonido</b> encendido.</li></ol><button class="b" id="nt-aj">⚙️ Abrir ajustes</button>`
    : `<p>Las notificaciones están bloqueadas en este navegador. Actívalas así:</p><ol><li>Toca el <b>candado 🔒</b> o <b>ⓘ</b> junto a la dirección de arriba.</li><li>Entra en <b>Permisos</b> o <b>Notificaciones</b>.</li><li>Elige <b>Permitir</b> y vuelve aquí.</li></ol>`;
  else if(e=="vieja") h+=`<p>Tu app es una versión vieja. Descarga la <b>nueva</b> para que te avise con sonido aunque la pantalla esté apagada.</p><a class="b g" href="menu-app/">📲 Descargar la app nueva</a>`;
  else h+=`<p>${IOS?"En iPhone":"En este teléfono"} te avisamos <b>aquí mismo con sonido</b>. Deja esta pantalla <b>abierta</b> y el <b>volumen alto</b> hasta que tu pedido esté listo.</p>`;
  h+=`<button class="b x" id="nt-no">${e=="ios"||e=="nosoporta"?"Entendido":"Ahora no"}</button></div>`;
  v.innerHTML=h; document.body.appendChild(v);
  v.onclick=ev=>{ if(ev.target===v) cerrar(); };
  $("nt-no").onclick=cerrar;
  if($("nt-aj")) $("nt-aj").onclick=()=>{ try{ A.ajustesNotif(); }catch(x){} };
  if($("nt-si")) $("nt-si").onclick=()=>{
    $("nt-si").textContent="⏳ Espera…";
    if(NUEVA){ try{ A.pedirNotif(); }catch(x){ cerrar(); } return; }   // la app responde con LCNOTI.resultado()
    try{ Promise.resolve(Notification.requestPermission()).then(r=>LCNOTI.resultado(r=="granted"?"ok":"no")); }catch(x){ cerrar(); }
  };
}
function listo(){
  cerrar(); bateriaUnaVez(); registrarSW();
  let silencio=false; try{ silencio=NUEVA&&A.silencio&&A.silencio(); }catch(e){}
  const v=document.createElement("div"); v.id="nt-v";
  v.innerHTML=`<div class="c"><div class="ic">✅</div><h3>¡Listo! Te avisaremos</h3><p>${silencio?"⚠️ Tu teléfono está en <b>silencio o vibración</b>. Súbele el volumen para oír el aviso.":"Deja el <b>volumen alto</b> para oír el aviso."}</p><button class="b" id="nt-ok">👍 Entendido</button></div>`;
  document.body.appendChild(v); $("nt-ok").onclick=cerrar; v.onclick=ev=>{ if(ev.target===v) cerrar(); };
  if(typeof SG!="undefined"&&SG) seguirEnApp(SG);
}
// Franja pequeña bajo el seguimiento mientras el aviso no esté activo
function pintarBarra(){
  const sg=$("seguimiento"); if(!sg) return;
  let b=$("nt-bar"); if(!b){ b=document.createElement("div"); b.id="nt-bar"; sg.insertAdjacentElement("afterend",b); }
  const activo=typeof SG!="undefined"&&SG&&!SG.mesa&&SG.estado!="entregado"&&SG.estado!="rechazado"&&sg.style.display!="none";
  const e=permiso();
  if(!activo||e=="ok"){ b.style.display="none"; return; }
  b.innerHTML=(e=="ios"||e=="nosoporta")?"🔔 Deja esta pantalla abierta y con volumen: te avisamos aquí cuando esté listo."
    :`🔔 Activa las notificaciones para saber cuándo tu pedido está listo<button type="button">Activar</button>`;
  b.style.display="block"; const bt=b.querySelector("button"); if(bt) bt.onclick=ventana;
}

// ---- Notificación en el navegador (la app Android la lanza ella misma) ----
const TXT={listo:["✅ ¡Tu pedido está listo!","Pasa a recogerlo con tu código"],camino:["🛵 ¡Tu pedido va en camino!","El motorizado ya salió con tu pedido"],rechazado:["❌ Tu pedido no pudo ser aceptado","Abre Aló Chinito para ver más"]};
function notificarWeb(SG,k){
  if(ENAPP||!("Notification" in window)||Notification.permission!="granted") return;
  const t=TXT[k], body=t[1]+(SG.num?" · N.º "+SG.num:""), op={body,icon:"icono-192.png",badge:"icono-192.png",tag:"pedido-"+SG.id+"-"+k,renotify:true,requireInteraction:true,vibrate:[300,120,300,120,300],data:{url:location.href}};
  registrarSW().then(r=>{ if(r&&r.showNotification) return r.showNotification(t[0],op); return new Notification(t[0],op); }).catch(()=>{ try{ new Notification(t[0],op); }catch(e){} });
}

window.LCNOTI={
  enviado(SG){ seguirEnApp(SG); registrarSW(); pintarBarra(); if(permiso()=="ok"){ bateriaUnaVez(); return; } setTimeout(ventana,1400); },
  retomar(SG){ seguirEnApp(SG); if(permiso()=="ok") registrarSW(); pintarBarra(); },
  estado(SG,est,antes){
    pintarBarra(); if(!SG||SG.mesa||est==antes) return;
    const k=SG.retiro&&est=="listo"?"listo":!SG.retiro&&est=="en camino"?"camino":est=="rechazado"?"rechazado":"";
    if(!k) return;
    if(document.hidden) notificarWeb(SG,k);
  },
  resultado(r){ if(r=="ok") listo(); else ventana(); },   // respuesta al pedir permiso
  volvio(){ const v=$("nt-v"); if(v&&permiso()=="ok") listo(); pintarBarra(); },   // al volver de Ajustes
  abrir: ventana
};
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) LCNOTI.volvio(); });
// Por si el pedido guardado se retomó antes de cargar este archivo
setTimeout(()=>{ try{ if(typeof SG!="undefined"&&SG&&!SG.mesa) LCNOTI.retomar(SG); }catch(e){} },300);
// Primera vez que abre: aviso una sola vez (si se puede activar algo)
setTimeout(()=>{ try{
  if(localStorage.getItem("lc_noti_intro")) return; const e=permiso();
  if(e=="ok"||e=="ios"||e=="nosoporta") return;
  if($("nt-v")||$("ap-v")) return;
  localStorage.setItem("lc_noti_intro","1"); ventana();
}catch(x){} },3500);

// ---- App vieja: aviso verde a pantalla completa para actualizar (2026-12-21) ----
if(VIEJA){ setTimeout(function(){ if($("lc-upd")) return;
  const APK="https://github.com/siganprobando/siganprobando.github.io/releases/download/app-equipo/app-menu-release.apk";
  const d=document.createElement("div"); d.id="lc-upd";
  d.style.cssText="position:fixed;inset:0;z-index:99999;background:linear-gradient(160deg,#16a34a,#065f46);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;font-family:Poppins,system-ui,sans-serif";
  d.innerHTML='<div style="font-size:72px;line-height:1">⬆️</div><h2 style="font-size:30px;margin:14px 0 8px">¡Nueva versión!</h2><p style="font-size:18px;max-width:340px;margin:0 0 26px">Actualiza Aló Chinito para que tu teléfono te avise con sonido cuando tu pedido esté listo.</p><a id="lc-upd-si" href="'+APK+'" style="display:block;background:#fff;color:#065f46;font-weight:800;font-size:26px;padding:20px 44px;border-radius:40px;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.3)">ACTUALIZAR</a><p style="font-size:15px;margin:18px 0 0;max-width:320px;opacity:.9">Toca Actualizar, abre el archivo descargado y toca <b>Actualizar</b> o <b>Instalar</b>.</p><button id="lc-upd-no" style="margin-top:22px;background:none;border:0;color:#d1fae5;font-size:15px;text-decoration:underline">Ahora no</button>';
  document.body.appendChild(d);
  $("lc-upd-no").onclick=function(){ d.remove(); };
},800); }
})();
