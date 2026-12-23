/* Aló Chinito · todas las pantallas usan la misma versión (2026-12-21).
   Cada minuto (y al volver a la app) mira alochinito/version.json sin caché. Si cambió, recarga la pantalla
   sola cuando nadie la está tocando (90 s quieta o en segundo plano). Así, al cambiar de servidor, ningún teléfono se queda con código viejo. */
(function () {
  var URL_V = new URL("../version.json", document.currentScript ? document.currentScript.src : location.href).href;
  var base = null, esperando = false, toque = Date.now();
  ["pointerdown", "keydown", "touchstart", "scroll"].forEach(function (e) { window.addEventListener(e, function () { toque = Date.now(); }, { passive: true, capture: true }); });
  function ocupado() {
    var a = document.activeElement;
    if (document.visibilityState !== "visible") return true;   /* 2026-12-22: nunca recargar en segundo plano (un teléfono quedó en negro al volver) */
    try { if (window.LC_OCUPADO && window.LC_OCUPADO()) return true; } catch (e) {}
    if (document.visibilityState === "visible" && Date.now() - toque < 90000) return true;   /* alguien la está usando */
    if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable)) return true;
    return !!document.querySelector("dialog[open], .modal.show, .modal.abierto, .hoja.abierta");
  }
  function recargar() {
    if (ocupado()) { if (!esperando) { esperando = true; setTimeout(function () { esperando = false; recargar(); }, 15000); } return; }
    var u = new URL(location.href); u.searchParams.set("t", Date.now()); location.replace(u.href);
  }
  function mirar() {
    fetch(URL_V + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.v) return;
      window.LC_VERSION = j.v;
      if (base === null) { base = j.v; return; }
      if (j.v !== base) recargar();
    }).catch(function () {});
  }
  mirar();
  setInterval(mirar, 60000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { toque = 0; mirar(); } });
  window.addEventListener("online", mirar);
  window.addEventListener("focus", mirar);
})();
