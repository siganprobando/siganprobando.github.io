// Modo prueba (2026-12-25). Solo aparece en negocios con la propiedad PRUEBA_LIBRE = '1' en el servidor
// (hoy: Arepa la negra 0000 y Pollo grill 0001). Muestra el aviso «Modo prueba» y un botón para entrar sin clave.
// La sesión la da la función edge (accion=pruebaentrar); en otros negocios el servidor la rechaza.
// Uso: <script src="../comun/prueba.js?v1" data-rol="caja|moto|dueno|tv"></script> (después de config.js)
(function () {
  var LC = window.LC || {}, sc = document.currentScript, ROL = sc && sc.getAttribute("data-rol");
  if (!LC.API || !ROL) return;
  var url = LC.API + "?app=lochinito";
  function post(d) { return fetch(url, { method: "POST", body: JSON.stringify(Object.assign({ app: "lochinito" }, d)) }).then(function (r) { return r.json(); }); }
  var GUARDA = {
    caja: function (r) { localStorage.setItem("es_caja", r.s); localStorage.setItem("eq_email", r.email || ""); localStorage.setItem("caja_nombre", r.nombre || "Caja"); },
    moto: function (r) { localStorage.setItem("pin_repartidor", r.s); localStorage.setItem("moto_email", r.email || ""); localStorage.setItem("repartidor_nombre", r.nombre || "Motorizado"); },
    dueno: function (r) { localStorage.setItem("dueno_s", r.s); localStorage.setItem("dueno_nombre", r.nombre || "Dueño"); localStorage.setItem("dueno_email", r.email || ""); },
    tv: function () {}
  };
  function aviso() {
    if (document.getElementById("mt-prueba")) return;
    var st = document.createElement("style");
    st.textContent = "#mt-prueba{position:fixed;left:8px;top:8px;z-index:99999;background:#ffd23f;color:#3a0a0a;font:800 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.35);pointer-events:none}" +
      ".mt-prueba-btn{display:block;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:14px;background:#ffd23f;color:#3a0a0a;font:800 1rem system-ui,sans-serif;cursor:pointer}" +
      "#mt-prueba-tv{position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:99999;width:auto;padding:16px 26px;font-size:1.2rem}";
    document.head.appendChild(st);
    var b = document.createElement("div"); b.id = "mt-prueba"; b.textContent = "🧪 Modo prueba"; document.body.appendChild(b);
  }
  function boton(donde, id, txt) {
    var b = document.createElement("button"); b.type = "button"; b.className = "mt-prueba-btn"; if (id) b.id = id; b.textContent = txt;
    b.onclick = function () {
      b.disabled = true; b.textContent = "Entrando…";
      post({ accion: "pruebaentrar", prol: ROL }).then(function (r) {
        if (!r || !r.ok) { b.disabled = false; b.textContent = txt; alert((r && r.error) || "No se pudo entrar"); return; }
        try { GUARDA[ROL](r); } catch (e) {}
        location.reload();
      }).catch(function () { b.disabled = false; b.textContent = txt; alert("Sin conexión"); });
    };
    donde.insertBefore(b, donde.firstChild && donde.firstChild.nextSibling ? donde.firstChild.nextSibling : null);
    return b;
  }
  function poner() {
    aviso();
    if (ROL === "tv") { var d = document.getElementById("dvd"); if (d && !document.getElementById("mt-prueba-tv")) { var b = boton(document.body, "mt-prueba-tv", "🧪 Encender TV (modo prueba)"); document.body.appendChild(b);
      var ver = function () { b.style.display = d.style.display === "none" ? "none" : "block"; }; ver(); setInterval(ver, 1000); } return; }
    var caja = document.querySelector("#login .caja"); if (caja && !caja.querySelector(".mt-prueba-btn")) boton(caja, "", "🧪 Entrar en modo prueba (sin clave)");
  }
  function iniciar() {
    fetch(url + "&accion=pruebaestado").then(function (r) { return r.json(); }).then(function (r) { if (r && r.ok && r.prueba) poner(); }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
