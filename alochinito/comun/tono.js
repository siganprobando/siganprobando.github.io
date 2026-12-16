/* Aló Chinito · Sonido de avisos: cada pantalla elige su tono (normal o uno guardado en el teléfono). 2026-12-16 */
(function(){
  var ROLK = "tono_" + (window.ROL || (location.pathname.split("/").filter(Boolean).slice(-1)[0] || "x"));
  var DB = null, URLT = null, AUD = null, NOMBRE = localStorage.getItem(ROLK + "_n") || "", VOL = parseFloat(localStorage.getItem(ROLK + "_v") || "1");
  if (!(VOL >= 0 && VOL <= 1)) VOL = 1;
  var APP = window.AloApp && AloApp.esApp && AloApp.esApp(), REPG = localStorage.getItem(ROLK + "_r"), REP = REPG ? REPG === "1" : !!APP, REPI = 0, REPV = null;

  function db(){ return new Promise(function(ok, no){
    if (DB) return ok(DB);
    try { var r = indexedDB.open("alo_tonos", 1);
      r.onupgradeneeded = function(){ r.result.createObjectStore("t"); };
      r.onsuccess = function(){ DB = r.result; ok(DB); }; r.onerror = function(){ no(r.error); };
    } catch (e) { no(e); }
  }); }
  function guardar(blob){ return db().then(function(d){ return new Promise(function(ok, no){ var t = d.transaction("t", "readwrite"); t.objectStore("t").put(blob, ROLK); t.oncomplete = ok; t.onerror = function(){ no(t.error); }; }); }); }
  function leer(){ return db().then(function(d){ return new Promise(function(ok){ var q = d.transaction("t").objectStore("t").get(ROLK); q.onsuccess = function(){ ok(q.result || null); }; q.onerror = function(){ ok(null); }; }); }).catch(function(){ return null; }); }
  function borrar(){ return db().then(function(d){ return new Promise(function(ok){ var t = d.transaction("t", "readwrite"); t.objectStore("t").delete(ROLK); t.oncomplete = ok; t.onerror = ok; }); }).catch(function(){}); }

  function preparar(blob){
    if (URLT) { try { URL.revokeObjectURL(URLT); } catch (e) {} URLT = null; }
    if (!blob) { AUD = null; return; }
    URLT = URL.createObjectURL(blob); AUD = new Audio(URLT); AUD.preload = "auto"; AUD.volume = VOL;
  }
  /* Motorizado: tono fijo «¡Aló Chinito! Nuevo pedido», sin elegir (David 2026-12-16) */
  var FIJO = window.ROL === "repartidor";
  if (FIJO) { AUD = new Audio("../comun/alochinito.mp3"); AUD.preload = "auto"; AUD.volume = 1; VOL = 1; }
  else leer().then(function(b){ if (b) preparar(b); else if (NOMBRE) { NOMBRE = ""; localStorage.removeItem(ROLK + "_n"); } pintarBtn(); });

  /* El navegador solo deja sonar audio después de un toque: lo "despertamos" en el primer toque. */
  var listo = false;
  document.addEventListener("pointerdown", function(){ if (listo || !AUD) return; listo = true;
    var v = AUD.volume; AUD.volume = 0; var p = AUD.play(); if (p && p.then) p.then(function(){ AUD.pause(); AUD.currentTime = 0; AUD.volume = v; }).catch(function(){ AUD.volume = v; listo = false; }); else { AUD.pause(); AUD.volume = v; }
  }, true);

  var corte = 0;
  function sonarPropio(){
    if (!AUD) return false;
    try { clearTimeout(corte); AUD.pause(); AUD.currentTime = 0; AUD.volume = VOL;
      var p = AUD.play(); if (p && p.catch) p.catch(function(){});
      corte = setTimeout(function(){ try { AUD.pause(); AUD.currentTime = 0; } catch (e) {} }, 15000); /* máximo 15 s por aviso */
      return true;
    } catch (e) { return false; }
  }
  /* Repetir hasta que alguien toque «Ya lo vi» */
  function parar(){ if (APP) try { AloApp.parar(); } catch (e) {} clearInterval(REPI); REPI = 0; if (AUD) { AUD.loop = false; try { AUD.pause(); AUD.currentTime = 0; } catch (e) {} } if (REPV) { REPV.remove(); REPV = null; } }
  function aviso(){
    if (APP) try { AloApp.alerta("Abre la pantalla para verlo"); } catch (e) {}
    if (!REP) { if (APP) setTimeout(function(){ try { AloApp.parar(); } catch (e) {} }, 20000); return false; }
    if (REPV) return true;
    REPV = document.createElement("div"); REPV.className = "tono-rep";
    REPV.innerHTML = '<div><b>🔔 ¡Pedido nuevo!</b><button type="button">Ya lo vi</button></div>';
    REPV.querySelector("button").onclick = parar; document.body.appendChild(REPV); try { REPV.querySelector("button").focus(); } catch (e) {}
    if (AUD) { clearTimeout(corte); AUD.loop = true; AUD.currentTime = 0; AUD.volume = VOL; var p = AUD.play(); if (p && p.catch) p.catch(function(){}); }
    else { pitidos(); REPI = setInterval(pitidos, 2500); }
    if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
    return true;
  }
  window.LCTONO = { play: sonarPropio, abrir: abrir, aviso: aviso, parar: parar, pitidos: function(){ pitidos(); return true; } };

  /* ---------- botón y ventana ---------- */
  var st = document.createElement("style");
  st.textContent = ".tono-fab{position:fixed;left:12px;bottom:14px;z-index:900;width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:#1a1113;color:#fff;font-size:1.45rem;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer;display:flex;align-items:center;justify-content:center}"
    + ".tono-fab.on:after{content:'';position:absolute;top:6px;right:7px;width:10px;height:10px;border-radius:50%;background:#2ecc71;box-shadow:0 0 0 2px #1a1113}"
    + ".tono-v{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}"
    + ".tono-c{width:100%;max-width:460px;background:#1a1113;color:#f6ece3;border-radius:22px 22px 0 0;padding:20px 18px 26px;font-family:inherit;box-shadow:0 -10px 30px rgba(0,0,0,.5)}"
    + ".tono-c h3{margin:0 0 4px;font-size:1.25rem}.tono-c p{margin:0 0 14px;color:#cdb9a8;font-size:.95rem}"
    + ".tono-a{background:#0f0a0b;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px 14px;margin-bottom:12px;font-weight:700;word-break:break-word}"
    + ".tono-c button{width:100%;border:0;border-radius:14px;padding:15px;font:inherit;font-weight:800;font-size:1.05rem;margin-top:10px;cursor:pointer}"
    + ".tono-1{background:#d9a441;color:#1b0c06}.tono-2{background:#2a1d20;color:#fff}.tono-3{background:transparent;color:#ff8a8a}"
    + ".tono-rep{position:fixed;inset:0;z-index:2100;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;animation:tnp 1s infinite alternate}@keyframes tnp{from{background:rgba(120,0,20,.75)}to{background:rgba(0,0,0,.75)}}.tono-rep>div{background:#1a1113;border:2px solid #d9a441;border-radius:22px;padding:26px 22px;text-align:center;width:min(86vw,360px);color:#fff}.tono-rep b{display:block;font-size:1.5rem;margin-bottom:16px}.tono-rep button{width:100%;border:0;border-radius:14px;padding:18px;font:inherit;font-weight:800;font-size:1.2rem;background:#d9a441;color:#1b0c06}"
    + ".tono-sw{display:flex;align-items:center;gap:10px;margin:12px 0 2px;font-weight:700}.tono-sw input{width:22px;height:22px;accent-color:#d9a441}"
    + ".tono-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tono-c .tono-p{margin-top:0;background:#2a1d20;color:#fff;border:2px solid transparent}.tono-c .tono-p.on{border-color:#d9a441;background:#3a2a10}"
    + ".tono-c button:focus,.tono-fab:focus,.tono-rep button:focus{outline:4px solid #ffd23f;outline-offset:2px}"
    + ".tono-c label{display:block;margin:6px 0 2px;font-weight:700}.tono-c input[type=range]{width:100%;accent-color:#d9a441}";
  document.head.appendChild(st);

  var fab = null;
  function pintarBtn(){
    if (FIJO) return;
    if (!document.body) return document.addEventListener("DOMContentLoaded", pintarBtn);
    if (!fab) { fab = document.createElement("button"); fab.className = "tono-fab"; fab.type = "button"; fab.setAttribute("aria-label", "Sonido de avisos"); fab.textContent = "🔔"; fab.onclick = abrir; document.body.appendChild(fab); }
    fab.classList.toggle("on", !!AUD);
  }

  /* Tonos incluidos (para la TV, donde con el control no se puede elegir música) */
  var TV = /\/tv\/?(index\.html)?$/.test(location.pathname);
  var PRE = [
    { n: "Pitidos", t: [[880,0,.2],[880,.25,.2],[880,.5,.2]] },
    { n: "Campana", t: [[1318,0,1.2,"sine"],[1976,0,.8,"sine"]] },
    { n: "Ding dong", t: [[784,0,.5,"sine"],[622,.45,.8,"sine"]] },
    { n: "Doble aviso", t: [[1046,0,.12,"square"],[1046,.16,.12,"square"],[1046,.6,.12,"square"],[1046,.76,.12,"square"]] },
    { n: "Sirena", t: [[600,0,.3,"sawtooth",1200],[1200,.3,.3,"sawtooth",600],[600,.6,.3,"sawtooth",1200],[1200,.9,.3,"sawtooth",600]] },
    { n: "Alarma fuerte", t: [[1400,0,.15,"square"],[1000,.18,.15,"square"],[1400,.36,.15,"square"],[1000,.54,.15,"square"],[1400,.72,.15,"square"],[1000,.9,.15,"square"]] },
    { n: "Melodía", t: [[523,0,.18,"triangle"],[659,.2,.18,"triangle"],[784,.4,.18,"triangle"],[1046,.6,.4,"triangle"]] }
  ];
  var PI = parseInt(localStorage.getItem(ROLK + "_p") || "0", 10); if (!(PI >= 0 && PI < PRE.length)) PI = 0;
  var ACX = null;
  function pitidos(k){ try { var A = ACX = ACX || new (window.AudioContext || window.webkitAudioContext)(); if (A.resume) A.resume(); var p = PRE[typeof k === "number" ? k : PI] || PRE[0];
    p.t.forEach(function(x){ var o = A.createOscillator(), g = A.createGain(), t0 = A.currentTime + x[1]; o.type = x[3] || "sine"; o.frequency.setValueAtTime(x[0], t0); if (x[4]) o.frequency.linearRampToValueAtTime(x[4], t0 + x[2]);
      o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(.35 * VOL, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + x[2]); o.start(t0); o.stop(t0 + x[2] + .02); }); } catch (e) {} }

  function abrir(){
    var v = document.createElement("div"); v.className = "tono-v";
    v.innerHTML = '<div class="tono-c"><h3>🔔 Sonido de avisos</h3><p>Elige el tono que suena cuando llega un aviso a esta pantalla.</p>'
      + '<div class="tono-a" id="tn-a"></div>'
      + '<label class="tono-sw"><input type="checkbox" id="tn-rep"> Repetir hasta que toque «Ya lo vi»</label>'
      + '<label for="tn-vol">Volumen</label><input type="range" id="tn-vol" min="0" max="1" step="0.05">'
      + (TV ? '<div class="tono-g">' + PRE.map(function(p, k){ return '<button type="button" class="tono-p' + (k === PI ? ' on' : '') + '" data-k="' + k + '">' + (k === PI ? '✅ ' : '🔔 ') + p.n + '</button>'; }).join("") + '</div>'
        : '<button class="tono-1" id="tn-el">🎵 Elegir música o tono del teléfono</button>')
      + '<button class="tono-2" id="tn-pr">▶️ Probar</button>'
      + '<button class="tono-3" id="tn-qu">Usar el tono normal</button>'
      + '<button class="tono-2" id="tn-ce">Listo</button>'
      + '<input type="file" id="tn-f" accept="audio/*" style="display:none"></div>';
    document.body.appendChild(v);
    var q = function(s){ return v.querySelector(s); };
    var pinta = function(){ q("#tn-a").textContent = AUD ? "🎵 " + (NOMBRE || "Tono del teléfono") : "🔔 " + PRE[PI].n; q("#tn-qu").style.display = AUD ? "" : "none"; };
    pinta(); q("#tn-vol").value = VOL; q("#tn-rep").checked = REP; q("#tn-rep").onchange = function(e){ REP = e.target.checked; localStorage.setItem(ROLK + "_r", REP ? "1" : "0"); };
    q("#tn-vol").oninput = function(e){ VOL = parseFloat(e.target.value); localStorage.setItem(ROLK + "_v", VOL); if (AUD) AUD.volume = VOL; };
    if (TV) { v.querySelectorAll(".tono-p").forEach(function(b){ b.onclick = function(){ PI = +b.dataset.k; localStorage.setItem(ROLK + "_p", PI);
        if (AUD) { borrar(); NOMBRE = ""; localStorage.removeItem(ROLK + "_n"); preparar(null); pintarBtn(); }
        v.querySelectorAll(".tono-p").forEach(function(y){ var on = +y.dataset.k === PI; y.classList.toggle("on", on); y.textContent = (on ? "✅ " : "🔔 ") + PRE[+y.dataset.k].n; }); pinta(); pitidos(PI); }; });
      setTimeout(function(){ var b = v.querySelector(".tono-p.on"); if (b) b.focus(); }, 50); }
    else q("#tn-el").onclick = function(){ q("#tn-f").click(); };
    q("#tn-f").onchange = function(e){
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > 15 * 1024 * 1024) { q("#tn-a").textContent = "⚠️ Ese archivo es muy grande (máx. 15 MB). Elige un tono más corto."; return; }
      q("#tn-a").textContent = "Guardando…";
      guardar(f).then(function(){ NOMBRE = f.name.replace(/\.[^.]+$/, "").slice(0, 60); localStorage.setItem(ROLK + "_n", NOMBRE); preparar(f); listo = true; pintarBtn(); pinta(); sonarPropio(); })
        .catch(function(){ q("#tn-a").textContent = "⚠️ No pude guardar ese tono en este teléfono."; });
    };
    q("#tn-pr").onclick = function(){ if (!sonarPropio()) pitidos(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); };
    q("#tn-qu").onclick = function(){ borrar().then(function(){ NOMBRE = ""; localStorage.removeItem(ROLK + "_n"); if (AUD) AUD.pause(); preparar(null); pintarBtn(); pinta(); }); };
    var cerrar = function(){ if (AUD) { AUD.pause(); AUD.currentTime = 0; } clearTimeout(corte); v.remove(); };
    q("#tn-ce").onclick = cerrar; v.onclick = function(e){ if (e.target === v) cerrar(); };
  }
  pintarBtn();
})();
