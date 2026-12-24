// Sistema de pedidos para varios negocios (prueba, 2026-12-24). Mismo sistema que Aló Chinito.
// El negocio sale de ?n=codigo (se recuerda en el teléfono). Datos privados: todo pasa por la función "mt" o por rpc/mt_leer.
(function () {
  var SB = "https://bqyznlqpengcsvniuybq.supabase.co";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeXpubHFwZW5nY3N2bml1eWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5ODg3OTksImV4cCI6MjExMzU2NDc5OX0.1cwD3gYEA_TCXRdnBSYpWissMZRL0Ashd54pu6laN5c";
  var q = new URLSearchParams(location.search), n = String(q.get("n") || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  try { if (n) localStorage.setItem("mt_n", n); else n = localStorage.getItem("mt_n") || ""; } catch (e) {}
  var info = null;
  if (n) {
    var k = "mt_info_" + n;
    try { info = JSON.parse(sessionStorage.getItem(k) || "null"); } catch (e) {}
    if (!info) try {
      var x = new XMLHttpRequest(); x.open("POST", SB + "/rest/v1/rpc/mt_info", false);
      x.setRequestHeader("apikey", ANON); x.setRequestHeader("Authorization", "Bearer " + ANON); x.setRequestHeader("Content-Type", "application/json");
      x.send(JSON.stringify({ p_id: n })); info = JSON.parse(x.responseText);
      if (info && info.ok) sessionStorage.setItem(k, JSON.stringify(info));
    } catch (e) { info = null; }
  }
  var a = (info && info.ajustes) || {};
  window.LC = { N: n, API: n ? SB + "/functions/v1/mt/" + n : "", APP: "lochinito", NOMBRE: (info && info.nombre) || "Mi negocio",
    RPC: SB + "/rest/v1/rpc/mt_leer", SB_URL: SB, SB_ANON: ANON, ESTADO: info && info.estado };
  var todos = [{ id: "pagomovil", nombre: "Pago Móvil", ref: true, bs: true }, { id: "binance", nombre: "Binance", ref: true }, { id: "efectivo", nombre: "Efectivo", vuelto: true, efectivo: true }];
  var usa = Array.isArray(a.pagos) && a.pagos.length ? a.pagos : ["pagomovil", "binance", "efectivo"];
  window.LC.PAGOS = todos.filter(function (p) { return usa.indexOf(p.id) >= 0; });
  window.LC.WA = a.wa || "";
  window.LC.KM_MOTO = Number(a.km_moto) > 0 ? Number(a.km_moto) : 0.30;
  window.LC.TOPE_MOTO = Infinity;
  window.LC.LOCAL = a.local || "";
  // Nombre del negocio en lugar de "Aló Chinito" en los textos de la pantalla.
  var nom = window.LC.NOMBRE;
  function cambiar(raiz) {
    try {
      var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), t;
      while ((t = w.nextNode())) if (/Al[oó] ?Chinito/i.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/Al[oó] ?Chinito/gi, nom);
      document.title = document.title.replace(/Al[oó] ?Chinito/gi, nom);
    } catch (e) {}
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!n || !info || !info.ok) {
      document.body.innerHTML = '<div style="font-family:system-ui;padding:40px 20px;text-align:center;max-width:420px;margin:auto"><h2>Negocio no encontrado</h2><p>Abre el enlace que te dio el negocio (termina en <b>?n=codigo</b>).</p><p><a href="' + new URL("registro.html", document.querySelector('script[src*="config.js"]').src).href + '">¿Tienes un negocio? Regístralo aquí</a></p></div>';
      return;
    }
    if (info.estado !== "activo") {
      document.body.innerHTML = '<div style="font-family:system-ui;padding:40px 20px;text-align:center;max-width:420px;margin:auto"><h2>' + nom.replace(/</g, "&lt;") + '</h2><p>' + (info.estado === "pendiente" ? "Este negocio está esperando aprobación. Vuelve a intentarlo más tarde." : "Este negocio no está disponible por ahora.") + '</p></div>';
      return;
    }
    cambiar(document.body);
    try { new MutationObserver(function (m) { m.forEach(function (r) { r.addedNodes.forEach(function (x) { if (x.nodeType === 1) cambiar(x); else if (x.nodeType === 3 && /Al[oó] ?Chinito/i.test(x.nodeValue)) x.nodeValue = x.nodeValue.replace(/Al[oó] ?Chinito/gi, nom); }); }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  });
})();
