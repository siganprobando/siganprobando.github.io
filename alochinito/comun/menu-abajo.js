/* Menú de configuración (2026-12-24; engranaje arriba a la derecha desde las 14:00): los botones flotantes (Nuevo pedido, Personal, Actualizar, campanita de avisos)
   y los de arriba (Cerrar caja, Mi nombre, Salir) se juntan en un solo botón de configuración ⚙️ arriba a la derecha.
   No cambia lo que hace cada botón: el menú solo toca el botón original, que queda escondido. */
(function () {
  var SEL = ["#ptel-btn", "#pers-btn", "#btn-actualizar", ".tono-fab", "#cerrar-caja-top", "#perfil", "#salir"];
  var NOM = { "tono-fab": "🔔 Sonido de avisos", "salir": "🚪 Salir", "perfil": "👤 Mi nombre" };
  var st = document.createElement("style");
  st.textContent =
    ".ma-oculto{display:none!important}" +
    "header{padding-right:72px!important}#ma-btn{position:fixed;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:950;border:0;border-radius:50%;width:50px;height:50px;padding:0;font-size:1.6rem;line-height:50px;text-align:center;background:linear-gradient(180deg,#ffd23f,#f4b400);color:#3a0507;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer}" +
    "#ma-velo{position:fixed;inset:0;z-index:960;background:rgba(0,0,0,.5);display:none}#ma-velo.on{display:block}" +
    "#ma-hoja{position:fixed;left:0;right:0;top:0;z-index:970;background:#1a1113;border-radius:0 0 22px 22px;padding:calc(14px + env(safe-area-inset-top)) 14px 10px;box-shadow:0 8px 30px rgba(0,0,0,.5);transform:translateY(-105%);transition:transform .22s ease;max-height:90vh;overflow:auto}" +
    "#ma-hoja.on{transform:none}#ma-hoja .ma-raya{display:none}" +
    "#ma-hoja button{display:block;width:100%;margin:0 0 8px;padding:15px 16px;border:0;border-radius:14px;background:rgba(255,255,255,.08);color:#fff;font:inherit;font-weight:800;font-size:1.05rem;text-align:left;cursor:pointer}" +
    "#ma-hoja button.ma-rojo{background:rgba(229,57,53,.25);color:#ffb4ab}#ma-hoja button.ma-x{background:transparent;text-align:center;opacity:.8;margin:4px 0 0}";
  document.head.appendChild(st);
  var btn, velo, hoja;
  function propios() { var L = []; SEL.forEach(function (s) { document.querySelectorAll(s).forEach(function (el) { if (el.id !== "ma-btn" && L.indexOf(el) < 0) L.push(el); }); }); return L; }
  function visible(el) { return !el.hidden && el.style.display !== "none"; }
  function esconder() { var hay = false; propios().forEach(function (el) { el.classList.add("ma-oculto"); if (visible(el)) hay = true; }); var lg = document.getElementById("login"); if (lg && getComputedStyle(lg).display !== "none") hay = false; if (btn) btn.style.display = hay ? "" : "none"; }
  function cerrar() { velo.classList.remove("on"); hoja.classList.remove("on"); }
  function abrir() {
    hoja.innerHTML = '<div class="ma-raya"></div>';
    propios().filter(visible).forEach(function (el) {
      var k = el.id || (el.classList.contains("tono-fab") ? "tono-fab" : ""), t = NOM[k] || (el.textContent || "").trim();
      var b = document.createElement("button"); b.type = "button"; b.textContent = t;
      if (k === "salir" || k === "cerrar-caja-top") b.className = "ma-rojo";
      b.onclick = function () { cerrar(); setTimeout(function () { el.click(); }, 60); };
      hoja.appendChild(b);
    });
    var x = document.createElement("button"); x.type = "button"; x.className = "ma-x"; x.textContent = "Cerrar"; x.onclick = cerrar; hoja.appendChild(x);
    velo.classList.add("on"); hoja.classList.add("on");
  }
  function arrancar() {
    btn = document.createElement("button"); btn.id = "ma-btn"; btn.type = "button"; btn.textContent = "⚙️"; btn.setAttribute("aria-label", "Menú"); btn.onclick = abrir;
    velo = document.createElement("div"); velo.id = "ma-velo"; velo.onclick = cerrar;
    hoja = document.createElement("div"); hoja.id = "ma-hoja";
    document.body.appendChild(velo); document.body.appendChild(hoja); document.body.appendChild(btn);
    esconder();
    var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(esconder, 50); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "style"] }); setInterval(esconder, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar); else arrancar();
})();
