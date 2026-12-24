/* Avisos al instante (Supabase Realtime, canal privado solo para escuchar). Sin datos: solo "qué cambió". */
(function () {
  var C = window.LC || {}; if (!C.SB_URL || !C.SB_ANON || !window.WebSocket) return;
  if (C.N && window.ROL === 'repartidor') return; // motorizados: sin conexión en vivo (revisan cada 45 s), para no llenar las conexiones
  var tema = function (t) { return C.N ? 'mt-' + C.N + '-' + String(t).replace(/^lc-/, '') : t; };
  var subs = {}, unidos = {}, ws = null, ref = 0, hb = 0, intentos = 0, ultimo = 0;
  function enviar(m) { if (ws && ws.readyState === 1) try { ws.send(JSON.stringify(m)); } catch (e) {} }
  function unir(t) {
    ref++; enviar({ topic: 'realtime:' + t, event: 'phx_join', ref: String(ref), join_ref: String(ref),
      payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: true }, access_token: C.SB_ANON } });
  }
  function abrir() {
    try { ws = new WebSocket(C.SB_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(C.SB_ANON) + '&vsn=1.0.0'); } catch (e) { return reabrir(); }
    ws.onopen = function () { intentos = 0; ultimo = Date.now(); unidos = {}; Object.keys(subs).forEach(unir); clearInterval(hb);
      hb = setInterval(function () { ref++; enviar({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref) }); }, 25000); };
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      ultimo = Date.now();
      var t = String(m.topic || '').replace(/^realtime:/, '');
      if (m.event === 'phx_reply' && m.payload && subs[t]) unidos[t] = m.payload.status === 'ok';
      if (m.event === 'phx_error' || m.event === 'phx_close') { unidos[t] = false; if (subs[t]) setTimeout(function () { unir(t); }, 3000); }
      if (m.event === 'broadcast' && subs[t]) { var p = (m.payload && m.payload.payload) || {}; subs[t].forEach(function (cb) { try { cb(p); } catch (x) {} }); }
    };
    ws.onclose = function () { unidos = {}; clearInterval(hb); reabrir(); };
    ws.onerror = function () { try { ws.close(); } catch (x) {} };
  }
  function reabrir() { setTimeout(abrir, Math.min(30000, 1000 * Math.pow(2, intentos++))); }
  window.LCRT = {
    escuchar: function (t, cb) { t = tema(t); (subs[t] = subs[t] || []).push(cb); if (!ws) abrir(); else if (ws.readyState === 1) unir(t); },
    vivo: function (t) { t = tema(t); return !!(ws && ws.readyState === 1 && unidos[t] && Date.now() - ultimo < 70000); }
  };
})();

/* Lecturas frecuentes por PostgREST (rpc/lc_leer, sin función edge); lo demás va a la función "api" como siempre. */
(function () {
  var C = window.LC || {};
  var RPC_ACC = { lista: 1, motolista: 1, menu: 1, pantalla: 1, ver: 1, tvestado: 1, motohoy: 1, motos: 1 };
  var RPC_PAR = { accion: 1, rol: 1, pin: 1, s: 1, es: 1, erol: 1, tv: 1, id: 1, app: 1, t: 1, mesero: 1, ligero: 1 };
  function porRpc(q) { if (!C.RPC || !C.SB_ANON || !RPC_ACC[q.accion]) return false; for (var k in q) if (!RPC_PAR[k]) return false; return true; }
  function urlRpc(q) { return C.RPC + '?' + (C.N ? 'n=' + encodeURIComponent(C.N) + '&' : '') + new URLSearchParams(q).toString() + '&apikey=' + encodeURIComponent(C.SB_ANON); }
  function edge(q) { return fetch(C.API + '?' + new URLSearchParams(Object.assign({ app: C.APP || 'lochinito' }, q))).then(function (r) { return r.json(); }); }
  window.LCAPI = function (q) {
    q = Object.assign({}, q); Object.keys(q).forEach(function (k) { if (q[k] === undefined || q[k] === null) delete q[k]; else q[k] = String(q[k]); });
    if (!porRpc(q)) return edge(q);
    return fetch(urlRpc(q)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && typeof j.ok === 'boolean' && j.error !== 'Sin datos') return j;
      return edge(q);
    }, function () { return edge(q); });
  };
  window.LCAPI.urlLigera = function (q) { q = Object.assign({}, q, { ligero: '1' }); return porRpc(q) ? urlRpc(q) : ''; };
  window.LCAPI.activo = function () { return !!(C.RPC && C.SB_ANON && (window.LCRT || (C.N && window.ROL === 'repartidor'))); };
  // Avisa a fn cuando cambia alguna de sus lecturas (claves); respaldo lento si no hay aviso. claves: array o función.
  window.LCAPI.alCambiar = function (claves, fn) {
    if (!window.LCRT) return false;
    window.LCRT.escuchar('lc-equipo', function (p) {
      var k = (p && p.k) || [], mias = typeof claves === 'function' ? claves() : claves;
      for (var i = 0; i < k.length; i++) for (var j = 0; j < mias.length; j++) if (k[i] === mias[j] || (mias[j].slice(-1) === '*' && k[i].indexOf(mias[j].slice(0, -1)) === 0)) { fn(); return; }
    });
    return true;
  };
  window.LCAPI.corto = function (txt) { // primeros 12 hex del SHA-256 (igual que el servidor)
    if (!window.crypto || !crypto.subtle) return Promise.resolve('');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(txt))).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 12); });
  };
})();
