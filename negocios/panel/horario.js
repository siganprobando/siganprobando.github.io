// Alo Chinito · Panel de control: horario de trabajo y botón grande Abrir / Cerrar negocio (2026-12-21).
// Usa la misma sesión del dueño (localStorage dueno_s → ds). El servidor calcula la hora de Venezuela.
(function(){
const LC=window.LC||{}, API=LC.API||"";
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ses=()=>localStorage.getItem("dueno_s")||"";
let N=null, EDIT=false, OCUPADO=false, ULT="", T=0;
const api=q=>{ const ac=window.AbortController?new AbortController():null, t=ac?setTimeout(()=>ac.abort(),30000):0;
  return fetch(API+"?"+new URLSearchParams(Object.assign({app:LC.APP||"lochinito",accion:"horario",ds:ses(),t:Date.now()},q)),{signal:ac?ac.signal:undefined})
    .then(r=>r.json()).finally(()=>clearTimeout(t)); };
const caja=()=>$("neg");

function pintar(msg){
  const c=caja(); if(!c) return;
  if(!N){ c.style.display="none"; return; }
  const ab=N.abierto;
  c.style.display="block";
  c.innerHTML=`<div class="ng-est ${ab?"ng-si":"ng-no"}"><div class="ng-t">${ab?"🟢 ABIERTO":"🔴 CERRADO"}</div>
      <div class="ng-m">${esc(ab?N.mensaje:(N.abreFrase||N.mensaje))}</div>
      <div class="ng-h">🕘 Horario: <b>${esc(N.horarioTxt)}</b> <small>(hora de Venezuela)</small></div></div>
    <button class="b3d ${ab?"rojo":"verde"} ng-btn" id="ng-btn">${ab?"🔒 Cerrar negocio":"🔓 Abrir negocio"}</button>
    <div class="ng-ay">${ab?"Al cerrar, los clientes ven el menú pero no pueden pedir. Se abre solo a las "+esc(N.abreTxt)+".":(N.modo=="manual"?"Lo cerraste tú. Se abre solo "+esc(N.hastaTxt)+".":"Está fuera del horario. Se abre solo "+esc(N.hastaTxt)+".")}</div>
    <button class="ng-lnk" id="ng-ed" type="button">${EDIT?"✖ Cancelar":"✏️ Cambiar horario"}</button>
    ${EDIT?`<div class="ng-edit"><label>Abre a las<input type="time" id="ng-a" value="${esc(N.abre)}"></label><label>Cierra a las<input type="time" id="ng-c" value="${esc(N.cierra)}"></label>
      <button class="b3d verde ng-btn" id="ng-gu">💾 Guardar horario</button></div>`:""}
    <div class="ng-msg" id="ng-msg">${msg?esc(msg):""}</div>`;
  $("ng-btn").onclick=boton; $("ng-ed").onclick=()=>{ EDIT=!EDIT; pintar(); };
  if(EDIT) $("ng-gu").onclick=guardar;
}
function hacer(q,ok){
  if(OCUPADO) return; OCUPADO=true;
  document.querySelectorAll("#neg button").forEach(b=>b.disabled=true);
  const m=$("ng-msg"); if(m) m.textContent="Guardando…";
  api(q).then(r=>{ OCUPADO=false;
    if(!r||!r.ok){ if(r&&(r.error=="SESION"||r.error=="PIN")){ N=null; pintar(); return; } pintar("⚠️ "+((r&&r.error)||"No se pudo")); return; }
    N=r.negocio; if(q.op=="guardar") EDIT=false; pintar(ok); programar();
  }).catch(()=>{ OCUPADO=false; pintar("⚠️ Sin conexión. Intenta de nuevo."); });
}
function boton(){
  if(!N) return;
  if(N.abierto){
    if(!confirm("¿Cerrar el negocio ahora?\n\nLos clientes verán el menú pero NO podrán pedir.\nSe abre solo a las "+N.abreTxt+".")) return;
    hacer({op:"cerrar"},"✅ Negocio cerrado");
  } else {
    const fuera=N.modo!="manual";
    if(fuera&&!confirm("Ahora está fuera del horario ("+N.horarioTxt+").\n\n¿Abrir igual? Quedará abierto hasta la hora de cierre o hasta la medianoche, o hasta que lo cierres.")) return;
    hacer({op:"abrir"},"✅ Negocio abierto");
  }
}
function guardar(){
  const a=$("ng-a").value, c=$("ng-c").value;
  if(!a||!c) return pintar("Escribe la hora de abrir y la de cerrar.");
  if(a==c) return pintar("La hora de abrir y la de cerrar no pueden ser iguales.");
  hacer({op:"guardar",abre:a,cierra:c},"✅ Horario guardado");
}
function cargar(){ if(!API||!ses()){ N=null; pintar(); return; }
  api({op:"ver"}).then(r=>{ if(r&&r.ok){ N=r.negocio; if(!OCUPADO) pintar(); programar(); } else if(r&&(r.error=="SESION"||r.error=="PIN")){ N=null; pintar(); } }).catch(()=>{}); }
// Vuelve a leer justo cuando cambia (p. ej. a las 9:00 am) y cada 5 minutos.
function programar(){ clearTimeout(T); let ms=5*60000; if(N&&N.cambia&&N.ahora) ms=Math.min(ms,Math.max(N.cambia-N.ahora+4000,5000)); T=setTimeout(cargar,ms); }
// Cuando el dueño entra o sale del panel
setInterval(()=>{ const s=ses(); if(s!==ULT){ ULT=s; cargar(); } },2000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&ses()&&!EDIT) cargar(); });
ULT=ses(); cargar();
})();
