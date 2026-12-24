/* Aló Chinito · Candado del total en el servidor (2026-12-23)
   - Pedidos nuevos (menú del cliente, recoger, kiosco y pedido por teléfono de la Caja): el subtotal se calcula aquí
     con los precios de la pestaña Productos; el total que manda el teléfono NO se usa.
   - Delivery: viene en la Nota ("Delivery: $1.56 (6.2 km)"), pero se limita a un rango razonable.
   - Combo de referido: con "Referido: COD" válido, el combo usa el precio con código de la plataforma de afiliados.
   - Bitácora: pestaña «Bitácora» con quién (rol/PIN) editó cada pedido y qué cambió.
   Prueba sin escribir nada en la hoja: lcCandadoProbar. */
const LC_DEL_KM = 0.30;          // $ por km (igual que alochinito/config.js). Si cambia allá, cambiar aquí.
const LC_DEL_MIN = 0.30;         // mínimo de delivery
const LC_DEL_MAX_SIN_GPS = 10;   // pedido por teléfono sin coordenadas: delivery escrito a mano, máximo $10
const LC_DEL_FACTOR = 2.5;       // la ruta por calle puede ser hasta 2,5 veces la línea recta
const LC_LOCAL_GPS = [8.597113, -71.151578];
const LC_BIT_COLS = ['Fecha', 'Hora', 'Pedido ID', 'N.º', 'Rol', 'PIN', 'Cambios'];

// Entrada de accion=pedir: corrige total y delivery y luego guarda con lcPedir de siempre.
function lcPedirSeguro(p) {
  p = Object.assign({}, p || {});
  const tipo = ['pedido', 'mesonero', 'cuenta'].indexOf(p.tipo) >= 0 ? p.tipo : 'pedido';
  if (tipo !== 'pedido' || !String(p.pedido || '').trim()) return lcPedir(p);
  const r = lcCandadoPedido(p);
  if (!r.ok) return r;
  p.total = r.total; p.nota = r.nota;
  const out = lcPedir(p);
  if (out && out.ok) out.total = r.total;
  return out;
}

// Calcula el total seguro de un pedido nuevo sin escribir nada. {ok, total, nota, sub, env, cambios[]}
function lcCandadoPedido(p) {
  let nota = String(p.nota || '');
  const tel = /Por tel[eé]fono/.test(nota), mesa = String(p.mesa || '').trim();
  const s = lcCandadoSub(p.pedido, nota);
  if (!s.ok) return s;
  let env = 0; const avisos = [];
  const d = lcCandadoDelivery(nota);
  if (d != null && !(mesa && mesa !== 'Kiosco')) { // mesas del local no llevan delivery
    env = d;
    const g = lcCandadoGps(nota);
    let min = LC_DEL_MIN, max = LC_DEL_MAX_SIN_GPS;
    if (g) { const km = lcCandadoKm(LC_LOCAL_GPS[0], LC_LOCAL_GPS[1], g[0], g[1]);
      min = Math.max(LC_DEL_MIN, lcR2(km * LC_DEL_KM * 0.9)); max = Math.max(1, lcR2(km * LC_DEL_KM * LC_DEL_FACTOR + 0.5)); }
    if (env < min || env > max) {
      if (tel && !g) return { ok: false, error: 'El delivery debe estar entre $' + min.toFixed(2) + ' y $' + max.toFixed(2) };
      const nuevo = lcR2(Math.min(max, Math.max(min, env)));
      avisos.push('Delivery ajustado de $' + env.toFixed(2) + ' a $' + nuevo.toFixed(2));
      nota = nota.replace(/(Delivery:\s*\$?\s*)[\d.,]+/, '$1' + nuevo.toFixed(2));
      env = nuevo;
    }
  }
  const total = lcR2(s.sub + env).toFixed(2);
  const enviado = lcNum(p.total);
  if (Math.abs(enviado - Number(total)) > 0.009) avisos.push('Total recalculado $' + total + ' (llegó $' + enviado.toFixed(2) + ')');
  if (avisos.length) { const m = '⚠️ ' + avisos.join(' · '); nota = nota.slice(0, Math.max(0, 297 - m.length)) + (nota ? ' · ' : '') + m; }
  return { ok: true, total: total, nota: nota.slice(0, 300), sub: s.sub, env: env, avisos: avisos };
}

// Subtotal con precios de Productos (y combo de referido). Rechaza platos que no están en Productos.
function lcCandadoSub(pedido, nota) {
  const precios = lcPrecios();
  const lineas = String(pedido || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (!lineas.length) return { ok: false, error: 'El pedido está vacío' };
  const ref = lcCandadoReferido(nota);
  let sub = 0;
  for (let i = 0; i < lineas.length; i++) {
    const m = lineas[i].match(/^(\d+)\s*x\s*(.+)$/i);
    if (!m) return { ok: false, error: 'Línea no válida: «' + lineas[i] + '» (escribe, por ejemplo, 1 x Lumpia)' };
    const q = Number(m[1]), k = m[2].trim().toLowerCase();
    if (!(q >= 1 && q <= 99)) return { ok: false, error: 'Cantidad no válida en «' + lineas[i] + '»' };
    if (!(k in precios)) return { ok: false, error: 'Este plato no está en el menú: ' + m[2].trim() };
    const pu = ref && ref.combo === k ? ref.precio : precios[k];
    sub += q * pu;
  }
  return { ok: true, sub: lcR2(sub) };
}

function lcCandadoDelivery(nota) {
  const m = String(nota || '').match(/(?:^|·\s*)Delivery:\s*\$?\s*([\d.,]+)/);
  return m ? lcR2(lcNum(m[1])) : null;
}
function lcCandadoGps(nota) {
  const t = String(nota || ''), i = t.indexOf('Dirección:');
  const m = (i >= 0 ? t.slice(i) : t).match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
function lcCandadoKm(a1, o1, a2, o2) {
  const R = 6371, r = x => x * Math.PI / 180, da = r(a2 - a1), dlo = r(o2 - o1);
  const h = Math.sin(da / 2) ** 2 + Math.cos(r(a1)) * Math.cos(r(a2)) * Math.sin(dlo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// {combo, precio} si la Nota trae un código de referido válido; null si no.
function lcCandadoReferido(nota) {
  const m = String(nota || '').match(/Referido:\s*([A-Za-z0-9]+)/);
  if (!m || typeof lcrPost_ !== 'function') return null;
  const cache = CacheService.getScriptCache();
  let info = null;
  try {
    const c = cache.get('lc_ref_info');
    info = c ? JSON.parse(c) : lcrPost_('ref_info', { p_empresa: 'alochinito' });
    if (!c && info && info.ok) cache.put('lc_ref_info', JSON.stringify(info), 600);
  } catch (e) { return null; }
  if (!info || !info.ok) return null;
  const cod = m[1].toUpperCase(), ck = 'lc_ref_cod_' + cod;
  let v = cache.get(ck);
  if (v == null) {
    try { const r = lcrPost_('ref_validar', { p_empresa: 'alochinito', p_codigo: cod }); v = r && r.ok ? '1' : '0'; }
    catch (e) { v = '1'; } // sin conexión con la plataforma: el menú ya lo validó
    cache.put(ck, v, 600);
  }
  return v === '1' ? { combo: String(info.combo).trim().toLowerCase(), precio: Number(info.precio_codigo) } : null;
}

// Bitácora de ediciones
function lcBitacora(o, rol, pin, antes, despues) {
  const cambios = Object.keys(despues).filter(k => String(antes[k] == null ? '' : antes[k]) !== String(despues[k]))
    .map(k => k + ': «' + String(antes[k] == null ? '' : antes[k]).replace(/\n/g, ' / ') + '» → «' + String(despues[k]).replace(/\n/g, ' / ') + '»');
  if (!cambios.length) return;
  const pinTxt = String(pin || ''), masc = pinTxt.length > 2 ? '••' + pinTxt.slice(-2) : pinTxt;
  lcAgregar(lcHoja('Bitácora', LC_BIT_COLS), [lcHoy(), lcHora(), o.ID, o.Num, rol, masc, cambios.join(' | ').slice(0, 4000)]);
}

// Prueba sin escribir en la hoja. Ver resultado en Ejecuciones / registro.
function lcCandadoProbar() {
  const P = lcPrecios(), out = [];
  const casos = [
    { n: 'menu delivery total falso', p: { tipo: 'pedido', pedido: '2 x Lumpia\n1 x Combo 2 · Personal', total: '1.00', nota: 'Delivery: $1.50 (4.0 km) · Pago: Pago Móvil · Ref 1234 · Dirección: 8.6100,-71.1400' } },
    { n: 'menu delivery inflado', p: { tipo: 'pedido', pedido: '1 x Lumpia', total: '52.00', nota: 'Delivery: $50.00 (4.0 km) · Pago: Pago Móvil · Ref 1234 · Dirección: 8.6100,-71.1400' } },
    { n: 'menu delivery en cero', p: { tipo: 'pedido', pedido: '1 x Lumpia', total: '2.00', nota: 'Delivery: $0.00 (4.0 km) · Pago: Binance · Ref 1234 · Dirección: 8.6100,-71.1400' } },
    { n: 'recoger', p: { tipo: 'pedido', mesa: 'Kiosco', pedido: '1 x Pote de arroz', total: '4.50', nota: '🏪 Recoger en el local · Clave: 123 · Pago: Pago Móvil · Ref 9999 (pagado)' } },
    { n: 'telefono sin gps ok', p: { tipo: 'pedido', pedido: '1 x Lumpia', total: '3.00', nota: '📞 Por teléfono · Delivery: $1.00 · Pago: Efectivo · Dirección: Av. Las Américas' } },
    { n: 'telefono sin gps excesivo', p: { tipo: 'pedido', pedido: '1 x Lumpia', total: '27.00', nota: '📞 Por teléfono · Delivery: $25.00 · Pago: Efectivo · Dirección: Av. Las Américas' } },
    { n: 'plato inventado', p: { tipo: 'pedido', pedido: '1 x Langosta', total: '1.00', nota: 'Delivery: $1.00 · Dirección: 8.6100,-71.1400' } },
  ];
  casos.forEach(c => { const r = lcCandadoPedido(c.p); out.push(c.n + ' → ' + JSON.stringify(r)); });
  const e = lcCandadoSub('1 x Lumpia\n2 x Galleta de la fortuna', ''), e2 = lcCandadoSub('1 x Plato falso', '');
  out.push('editar sub ok → ' + JSON.stringify(e)); out.push('editar plato falso → ' + JSON.stringify(e2));
  out.push('precios: ' + JSON.stringify(P));
  out.forEach(x => Logger.log(x));
  return out;
}
