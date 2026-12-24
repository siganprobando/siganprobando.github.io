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
  // Ocultar la página hasta poner el nombre, logo y colores del negocio (así no se ve la plantilla un instante).
  var tapa = document.createElement("style"); tapa.id = "mt-tapa"; tapa.textContent = "html{visibility:hidden!important;background:#140b06}";
  (document.head || document.documentElement).appendChild(tapa);
  function destapar() { var t = document.getElementById("mt-tapa"); if (t) t.remove(); }
  setTimeout(destapar, 3000);
  if (!a.logo) {   // sin logo propio: círculo con la inicial del negocio, nunca el de la plantilla
    var ini = String((info && info.nombre) || "?").trim().charAt(0).toUpperCase() || "?", col = /^#[0-9a-f]{6}$/i.test(a.color || "") ? a.color : "#c4161c";
    a = Object.assign({}, a, { logo: "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><circle cx="128" cy="128" r="124" fill="' + col + '" stroke="#ffd23f" stroke-width="8"/><text x="128" y="168" font-family="Arial,sans-serif" font-size="120" font-weight="900" fill="#fff" text-anchor="middle">' + ini.replace(/[<&]/g, "") + '</text></svg>'), _gen: 1 });
  }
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
  // Marca propia del negocio: logo, fondo de portada y color (se ponen en Panel de control → Mi negocio).
  var RE_LOGO = /(^|\/)(logo(-mesa)?\.png|icono-(192|512)\.png|chinito3d[^\/]*\.webp|apple-touch-icon\.png)(\?|$)/;
  function logos(raiz) { if (!a.logo) return; try { (raiz.querySelectorAll ? raiz.querySelectorAll("img") : []).forEach(function (im) { if (RE_LOGO.test(im.getAttribute("src") || "")) im.src = a.logo; }); if (raiz.tagName === "IMG" && RE_LOGO.test(raiz.getAttribute("src") || "")) raiz.src = a.logo; } catch (e) {} }
  function marca() {
    var css = "";
    if (a.color && /^#[0-9a-f]{6}$/i.test(a.color)) {
      var c = a.color;
      css += ":root{--oro:linear-gradient(110deg," + c + " 0%," + c + " 100%)!important;--dorado:" + c + "!important;--oro2:" + c + "!important;--borde-oro:" + c + "!important;--g-oro:linear-gradient(180deg," + c + "," + c + ")!important}";
    }
    if (!a.fondo) { var c2 = /^#[0-9a-f]{6}$/i.test(a.color || "") ? a.color : "#7a0a0e"; css += ".hero-vid{display:none!important}.hero-fondo{display:block!important;filter:none!important;inset:0!important;background:radial-gradient(circle at 30% 20%," + c2 + ",#140b06 75%)!important}"; }
    if (a.fondo) css += ".hero-vid{display:none!important}.hero-fondo{display:block!important;filter:none!important;inset:0!important;background:url('" + String(a.fondo).replace(/'/g, "") + "') center/cover!important}";
    if (css) { var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }
    try { document.querySelectorAll("video").forEach(function (v) { if (/portada/.test(v.getAttribute("src") || "")) { v.removeAttribute("poster"); if (!a.fondo) { v.pause(); v.removeAttribute("src"); v.load(); } } }); } catch (e) {}
    if (a.logo) { logos(document.body); try { var l = document.querySelector("link[rel~=icon]"); if (l) l.href = a.logo; } catch (e) {} }
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!n || !info || !info.ok) {
      document.body.innerHTML = '<div style="font-family:system-ui;padding:40px 20px;text-align:center;max-width:420px;margin:auto"><h2>Negocio no encontrado</h2><p>Abre el enlace que te dio el negocio (termina en <b>?n=codigo</b>).</p><p><a href="' + new URL("general.html", document.querySelector('script[src*="config.js"]').src).href + '">Ver Sigan probando</a></p><p><a href="' + new URL("registro.html", document.querySelector('script[src*="config.js"]').src).href + '">¿Tienes un negocio? Regístralo aquí</a></p></div>';
      destapar(); return;
    }
    if (info.estado !== "activo") {
      document.body.innerHTML = '<div style="font-family:system-ui;padding:40px 20px;text-align:center;max-width:420px;margin:auto"><h2>' + nom.replace(/</g, "&lt;") + '</h2><p>' + (info.estado === "pendiente" ? "Este negocio está esperando aprobación. Vuelve a intentarlo más tarde." : "Este negocio no está disponible por ahora.") + '</p></div>';
      destapar(); return;
    }
    cambiar(document.body); marca(); destapar();
    try { new MutationObserver(function (m) { m.forEach(function (r) { if (r.type === "attributes") { logos(r.target); return; } r.addedNodes.forEach(function (x) { if (x.nodeType === 1) { cambiar(x); logos(x); } else if (x.nodeType === 3 && /Al[oó] ?Chinito/i.test(x.nodeValue)) x.nodeValue = x.nodeValue.replace(/Al[oó] ?Chinito/gi, nom); }); }); }).observe(document.body, { childList: true, subtree: true, attributes: !!a.logo, attributeFilter: a.logo ? ["src"] : undefined }); } catch (e) {}
  });
})();
