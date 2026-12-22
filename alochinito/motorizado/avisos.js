// Aló Chinito · Motorizado: botón "🔔 Activar avisos" (Web Push). Funciona en iPhone (iOS 16.4+, app agregada a la
// pantalla de inicio) y en Chrome de Android. En la app Android del equipo no se muestra (ya tiene sus propias alertas).
(function () {
  var FN = "https://dygdzfxrixymuojdqhjw.supabase.co/functions/v1/push";
  var PUB = "BNSlY_qwT1gFgS5dIz5jMKw14YECWwNn03mfOfU42QpSLQNdcBpMkOh2pyuA_ad8h2g4B17uZTpgeXM6Alcds_4";
  var K_OK = "moto_push_ok";                       // "sesion|hora" de la última suscripción guardada
  if (window.AloApp) return;                       // app Android del equipo
  var ua = navigator.userAgent || "";
  var IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var SOLO = !!(navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches));
  var PUEDE = ("serviceWorker" in navigator) && ("PushManager" in window) && ("Notification" in window);
  if (!PUEDE && !IOS) return;                      // navegador sin push (y no es iPhone): nada que ofrecer
  var REG = null;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { scope: "./", updateViaCache: "none" }).then(function (r) { REG = r; pintar(); }).catch(function () {});

  var css = document.createElement("style");
  css.textContent = "#push-caja{margin:10px 12px 0;padding:12px 14px;border-radius:16px;background:#fff7d6;border:2px solid #ffd23f;color:#3a2a00;font-size:.95rem;line-height:1.35}" +
    "#push-caja b{font-weight:800}#push-caja ol{margin:8px 0 0 20px;padding:0}#push-caja li{margin:3px 0}" +
    "#push-btn{display:block;width:100%;margin-top:8px;padding:16px;font-size:1.25rem;font-weight:800;border:0;border-radius:14px;background:#b71c1c;color:#fff;cursor:pointer}" +
    "#push-caja.ok{background:#e8f8ec;border-color:#7bd389;color:#0d3b18;display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:.9rem}" +
    "#push-caja.ok button{margin-left:auto;background:#fff;border:1px solid #7bd389;border-radius:999px;padding:6px 12px;font-weight:700;color:#0d3b18}";
  document.head.appendChild(css);

  function sesion() { return localStorage.getItem("pin_repartidor") || ""; }
  function dentro() { var l = document.getElementById("login"); return !!sesion() && (!l || l.style.display === "none"); }
  function caja() {
    var c = document.getElementById("push-caja");
    if (!c) { c = document.createElement("div"); c.id = "push-caja"; var L = document.getElementById("lista"); L.parentNode.insertBefore(c, L); }
    return c;
  }
  function quita() { var c = document.getElementById("push-caja"); if (c) c.remove(); }
  function b64(k) { var s = atob((k + "===".slice((k.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/")), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function post(o) { return fetch(FN, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }); }
  function aviso(t) { if (typeof toast === "function") toast(t); else alert(t); }

  function guardar(sub) {
    return post({ accion: "suscribir", s: sesion(), sub: sub.toJSON(), ua: ua.slice(0, 180) }).then(function (r) {
      if (!r.ok) throw new Error(r.error === "SESION" ? "Vuelve a entrar con tu correo y tu clave" : (r.error || "No se pudo guardar"));
      localStorage.setItem(K_OK, sesion().slice(0, 12) + "|" + Date.now()); return r;
    });
  }
  function suscribir() {
    var reg = REG ? Promise.resolve(REG) : navigator.serviceWorker.ready;
    return reg.then(function (r) { return r.pushManager.getSubscription().then(function (s) { return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(PUB) }); }); }).then(guardar);
  }

  function activar() {                              // en iPhone el permiso SOLO se puede pedir dentro de este toque
    var b = document.getElementById("push-btn"); if (b) { b.disabled = true; b.textContent = "⏳ Activando…"; }
    var p;
    try { p = Notification.requestPermission(); } catch (e) { p = null; }
    Promise.resolve(p).then(function (perm) {
      perm = perm || Notification.permission;
      if (perm !== "granted") throw new Error(perm === "denied" ? "BLOQ" : "Toca «Permitir» para recibir los avisos");
      return Promise.race([suscribir(), new Promise(function (_, no) { setTimeout(function () { no(new Error("El teléfono tardó mucho. Toca otra vez «Activar avisos».")); }, 25000); })]);
    }).then(function () { aviso("🔔 Avisos activados"); pintar(); })
      .catch(function (e) { if (String(e && e.message) === "BLOQ") return pintar(); aviso("⚠️ " + (e && e.message || e)); pintar(); });
  }
  function probar() {
    var b = document.getElementById("push-prueba"); if (b) { b.disabled = true; b.textContent = "Enviando…"; }
    post({ accion: "probar", s: sesion() }).then(function (r) {
      aviso(r.ok ? "📨 Aviso de prueba enviado. Debe sonar en unos segundos." : "⚠️ " + (r.error || "No llegó a ningún teléfono"));
      if (r.ok === false && r.enviados === 0) { localStorage.removeItem(K_OK); }
    }).catch(function () { aviso("Sin conexión"); }).then(function () { setTimeout(pintar, 1500); });
  }

  var ULT = "";
  function pintar() {
    if (!dentro()) { quita(); ULT = ""; return; }
    var est;
    if (IOS && !SOLO) est = "agregar";
    else if (!PUEDE) est = IOS ? "viejo" : "nada";
    else if (Notification.permission === "denied") est = "bloq";
    else if (Notification.permission === "granted" && (localStorage.getItem(K_OK) || "").indexOf(sesion().slice(0, 12) + "|") === 0) est = "ok";
    else est = "pedir";
    if (est === "nada") { quita(); return; }
    if (est === ULT && document.getElementById("push-caja")) return; ULT = est;
    var c = caja(); c.className = est === "ok" ? "ok" : "";
    if (est === "agregar") c.innerHTML = "<b>🔔 Para que te suenen los pedidos con el teléfono bloqueado:</b><br>Primero agrégala a la pantalla de inicio:" +
      "<ol><li>En Safari toca <b>Compartir</b> (el cuadrito con la flecha ⬆️).</li><li>Toca <b>Agregar a pantalla de inicio</b> y luego <b>Agregar</b>.</li>" +
      "<li>Cierra Safari y abre <b>Motorizado</b> desde el ícono nuevo.</li><li>Entra y toca <b>🔔 Activar avisos</b>.</li></ol>";
    else if (est === "viejo") c.innerHTML = "<b>🔔 Avisos:</b> tu iPhone necesita iOS 16.4 o más nuevo. Actualízalo en Ajustes → General → Actualización de software.";
    else if (est === "bloq") c.innerHTML = "<b>🔕 Los avisos están bloqueados.</b><br>" + (IOS ? "Ve a Ajustes → Notificaciones → <b>Motorizado</b> → activa <b>Permitir notificaciones</b> y <b>Sonidos</b>." : "Toca el candado 🔒 junto a la dirección → Permisos → Notificaciones → Permitir. Luego recarga.");
    else if (est === "ok") { c.innerHTML = "🔔 <span>Avisos activados en este teléfono</span><button id='push-prueba'>Probar</button>"; document.getElementById("push-prueba").onclick = probar; }
    else { c.innerHTML = "<b>Activa los avisos</b> para que te suene cuando haya un pedido para ti, aunque el teléfono esté bloqueado.<button id='push-btn'>🔔 Activar avisos</button>"; document.getElementById("push-btn").onclick = activar; }
  }

  // Renueva la suscripción en silencio (cambio de cuenta, o cada 12 h) cuando el permiso ya está dado.
  function renovar() {
    if (!PUEDE || !dentro() || Notification.permission !== "granted") return;
    var v = localStorage.getItem(K_OK) || "", p = v.split("|");
    if (p[0] === sesion().slice(0, 12) && Date.now() - Number(p[1] || 0) < 12 * 3600e3) return;
    suscribir().then(function () { ULT = ""; pintar(); }).catch(function () {});
  }
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", function (e) {
    if (e.data && e.data.tipo && typeof cargar === "function") try { cargar(); } catch (x) {}
  });
  setInterval(function () { pintar(); renovar(); }, 2000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { ULT = ""; pintar(); renovar(); } });
  pintar();
})();
