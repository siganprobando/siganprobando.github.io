/* Pestaña «Mi negocio» del Panel de control (multinegocio, 2026-12-24): enlaces de pantallas, logo, fondo, color,
   ubicación del local, pago por km al motorizado y formas de pago. Solo el dueño (sesión del Panel). */
(function () {
  const OCULTAR_MOTO_NEGOCIO = false;  // 2026-12-25 23:43: el negocio vuelve a manejar SUS motorizados (máx. 15). true = ocultarlos otra vez.
  var AJ = null, LOGO = "", FONDO = "";
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function base() { return location.origin + location.pathname.replace(/panel\/.*$/, ""); }
  function achicar(fl, max, tipo, cb) {
    var im = new Image(); im.onload = function () {
      var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      cb(c.toDataURL(tipo, .82)); URL.revokeObjectURL(im.src);
    }; im.src = URL.createObjectURL(fl);
  }
  function pinta() {
    var v = document.getElementById("v-neg"), a = AJ || {}, n = encodeURIComponent(LC.N), b = base();
    var L = [["🛍️ Menú para clientes", b + "?n=" + n], ["💵 Caja", b + "caja/?n=" + n], ["👨‍🍳 Cocina", b + "cocina/?n=" + n], ["📺 TV de cocina", b + "tv/?n=" + n], ["🛵 Motorizado", b + "motorizado/?n=" + n]];
    if (OCULTAR_MOTO_NEGOCIO) L = L.filter(function (x) { return x[1].indexOf("motorizado/") < 0; });
    var pg = a.pagos || ["pagomovil", "binance", "efectivo"];
    v.innerHTML =
      '<div class="neg-c"><h3>🔗 Tus pantallas</h3><p class="gris">Abre cada una en su teléfono o TV. ' + (OCULTAR_MOTO_NEGOCIO ? 'Caja y cocina entran' : 'Caja, cocina y motorizados entran') + ' con el correo y la clave que les pones en 👥 Equipo.</p>' +
      L.map(function (x) { return '<div class="neg-l"><a href="' + x[1] + '" target="_blank">' + x[0] + '</a><button type="button" data-cp="' + e(x[1]) + '">Copiar</button></div>'; }).join("") + '</div>' +
      '<div class="neg-c"><h3>🎨 Tu marca</h3>' +
      '<label>Logo</label><div class="neg-img"><img id="ng-lv" src="' + e(a.logo || "../logo.png") + '" alt=""><label class="neg-b">📷 Cambiar logo<input id="ng-l" type="file" accept="image/*" hidden></label></div>' +
      '<label>Fondo de la portada del menú</label><div class="neg-img"><img id="ng-fv" src="' + e(a.fondo || "data:image/gif;base64,R0lGODlhAQABAAAAACw=") + '" alt="" style="width:120px;height:70px;border-radius:10px"><label class="neg-b">🖼️ Cambiar fondo<input id="ng-f" type="file" accept="image/*" hidden></label></div>' +
      '<label>Color principal</label><div class="neg-img"><input id="ng-c" type="color" value="' + e(a.color || "#ffd23f") + '" style="width:70px;height:46px;padding:2px;border-radius:10px"><button type="button" id="ng-cq" class="neg-b">Quitar color</button></div></div>' +
      '<div class="neg-c"><h3>📍 Local y delivery</h3>' +
      '<label>Ubicación del local (desde aquí se mide el delivery)</label><div class="neg-img"><input id="ng-u" value="' + e(a.local || "") + '" placeholder="Toca el botón estando en el local"><button type="button" id="ng-g" class="neg-b">📍 Estoy aquí</button></div>' +
      '<label>Pago al motorizado por km ($)</label><input id="ng-k" inputmode="decimal" value="' + e(a.km_moto != null ? a.km_moto : "0.30") + '"></div>' +
      '<div class="neg-c"><h3>💳 Formas de pago que aceptas</h3><p class="gris">Los datos (Pago Móvil, Binance) se ponen en la pestaña Pagos.</p>' +
      [["pagomovil", "Pago Móvil"], ["binance", "Binance"], ["efectivo", "Efectivo"]].map(function (x) { return '<label class="neg-ch"><input type="checkbox" value="' + x[0] + '"' + (pg.indexOf(x[0]) >= 0 ? " checked" : "") + '> ' + x[1] + '</label>'; }).join("") + '</div>' +
      '<button id="ng-ok" class="neg-ok">💾 Guardar cambios</button><div id="ng-m" class="aviso-m"></div>';
    v.querySelectorAll("[data-cp]").forEach(function (bt) { bt.onclick = function () { var t = bt.dataset.cp; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { bt.textContent = "✅"; setTimeout(function () { bt.textContent = "Copiar"; }, 1500); }).catch(function () { prompt("Copia:", t); }); }; });
    document.getElementById("ng-l").onchange = function (ev) { var f = ev.target.files[0]; if (f) achicar(f, 512, "image/png", function (d) { LOGO = d; document.getElementById("ng-lv").src = d; }); };
    document.getElementById("ng-f").onchange = function (ev) { var f = ev.target.files[0]; if (f) achicar(f, 1280, "image/jpeg", function (d) { FONDO = d; document.getElementById("ng-fv").src = d; }); };
    var sinColor = !a.color;
    document.getElementById("ng-c").oninput = function () { sinColor = false; };
    document.getElementById("ng-cq").onclick = function () { sinColor = true; document.getElementById("ng-c").value = "#ffd23f"; };
    document.getElementById("ng-g").onclick = function () { if (!navigator.geolocation) return alert("Este teléfono no da la ubicación");
      navigator.geolocation.getCurrentPosition(function (p) { document.getElementById("ng-u").value = p.coords.latitude.toFixed(6) + "," + p.coords.longitude.toFixed(6); }, function () { alert("No se pudo leer la ubicación. Activa el GPS y da permiso."); }, { enableHighAccuracy: true, timeout: 15000 }); };
    document.getElementById("ng-ok").onclick = function () {
      var bt = this, m = document.getElementById("ng-m"), pagos = [].slice.call(v.querySelectorAll(".neg-ch input:checked")).map(function (c) { return c.value; });
      if (!pagos.length) { m.textContent = "⚠️ Elige al menos una forma de pago"; return; }
      bt.disabled = true; bt.textContent = "Guardando…"; m.textContent = "";
      var d = { accion: "mtajustes", ajustes: { local: document.getElementById("ng-u").value.trim(), km_moto: document.getElementById("ng-k").value.trim().replace(",", "."), pagos: pagos, color: sinColor ? "" : document.getElementById("ng-c").value } };
      if (LOGO) d.logo = LOGO; if (FONDO) d.fondo = FONDO;
      window.LCP.apiPost(d).then(function (r) {
        bt.disabled = false; bt.textContent = "💾 Guardar cambios";
        if (!r.ok) { m.textContent = "⚠️ " + (r.error || "No se pudo guardar"); return; }
        AJ = r.ajustes; LOGO = FONDO = ""; try { sessionStorage.removeItem("mt_info_" + LC.N); } catch (x) {}
        m.style.color = "#86efac"; m.textContent = "✅ Guardado. Las pantallas lo toman al recargar."; setTimeout(function () { m.textContent = ""; m.style.color = ""; }, 5000);
      }).catch(function () { bt.disabled = false; bt.textContent = "💾 Guardar cambios"; m.textContent = "Sin conexión"; });
    };
  }
  window.pintarNeg = function () {
    try { window.LCP.kpis([]); } catch (x) {}
    var v = document.getElementById("v-neg"); if (!v) return;
    if (AJ) { pinta(); return; }
    v.innerHTML = '<div class="gris" style="padding:20px;text-align:center">Cargando…</div>';
    window.LCP.api({ accion: "mtajustesver" }).then(function (r) { if (!r.ok) { v.innerHTML = '<div class="gris">⚠️ ' + e(r.error) + '</div>'; return; } AJ = r.ajustes || {}; pinta(); verCierres(v, r.cierres || []); })
      .catch(function () { v.innerHTML = '<div class="gris">Sin conexión</div>'; });
  };
  var st = document.createElement("style");
  st.textContent = ".neg-c{background:rgba(255,255,255,.06);border:1px solid rgba(255,210,63,.35);border-radius:16px;padding:14px;margin:0 0 12px}.neg-c h3{margin:0 0 6px;color:#ffd23f;font-size:1.1rem}" +
    ".neg-c label{display:block;font-size:.8rem;font-weight:700;opacity:.8;margin:12px 0 6px;text-transform:uppercase}.neg-c input:not([type=checkbox]):not([type=color]){width:100%;padding:12px;border-radius:12px;border:1px solid #555;background:rgba(0,0,0,.35);color:#fff;font:inherit}" +
    ".neg-l{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.1)}.neg-l a{color:#ffd23f;font-weight:800}.neg-l button,.neg-b{flex:none;border:1px solid #ffd23f;background:transparent;color:#ffd23f;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer;text-transform:none!important;margin:0!important;font-size:.9rem!important;opacity:1!important}" +
    ".neg-img{display:flex;align-items:center;gap:12px}.neg-img img{width:70px;height:70px;object-fit:cover;border-radius:50%;background:#222}.neg-img input{flex:1}" +
    ".neg-ch{display:flex!important;align-items:center;gap:10px;text-transform:none!important;font-size:1rem!important;opacity:1!important}.neg-ch input{width:22px;height:22px}" +
    ".neg-ok{width:100%;padding:15px;border:0;border-radius:14px;background:linear-gradient(110deg,#f5a300,#ffd23f);color:#1a1200;font:inherit;font-weight:900;font-size:1.1rem}";
  document.head.appendChild(st);

  // Cierres semanales (cada lunes 4:30 am se guarda el resumen de la semana y se borran esos pedidos)
  function verCierres(v, L) {
    var d = document.createElement("div"); d.style.marginTop = "18px";
    var m = function (x) { return "$" + (+x || 0).toFixed(2); };
    d.innerHTML = '<h3 style="margin:0 0 6px">📊 Cierres semanales</h3><div class="gris" style="margin-bottom:8px">Cada lunes a las 4:30 am se guarda el resumen de la semana anterior y esos pedidos se borran para no llenar el sistema.</div>'
      + (L.length ? L.map(function (c) {
          var mo = Object.keys(c.por_moto || {}).map(function (k) { var x = c.por_moto[k]; return e(k) + ": " + x.entregas + " entregas · " + m(x.delivery); }).join("<br>");
          return '<div style="background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px;margin-bottom:8px"><b>' + e(c.desde) + ' al ' + e(c.hasta) + '</b><br>'
            + c.entregados + ' entregados de ' + c.pedidos + ' pedidos · ' + c.cancelados + ' cancelados<br>Ventas: <b>' + m(c.total) + '</b> · Delivery: ' + m(c.delivery)
            + (mo ? '<div class="gris" style="margin-top:4px">🛵 ' + mo + '</div>' : '') + '</div>';
        }).join("") : '<div class="gris">Todavía no hay cierres. El primero sale el próximo lunes.</div>');
    v.appendChild(d);
  }
})();
