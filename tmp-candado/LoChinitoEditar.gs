/* Aló Chinito · Caja edita los datos de un pedido (2026-12-23)
   accion=editar (solo rol caja, con PIN). Cambia nombre, teléfono, dirección y forma de pago.
   El pedido y el total solo se cambian mientras está «nuevo» (antes de descontar inventario).
   Deja la marca «✏️ Editado por caja HH:MM» en la Nota.
   Candado 2026-12-23: total recalculado en el servidor (LoChinitoCandado.gs) y bitácora de cambios. */
function lcEditarPedido(rol, p) {
  if (rol !== 'caja') return { ok: false, error: 'Solo la caja puede editar pedidos' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const h = lcPedidos();
    const o = lcFilas(h).find(x => x.ID === String(p.id));
    if (!o) return { ok: false, error: 'Pedido no encontrado' };
    if (o.Tipo !== 'pedido') return { ok: false, error: 'Solo se editan pedidos' };
    if (o.Estado === 'entregado' || o.Estado === 'rechazado') return { ok: false, error: 'El pedido ya está «' + o.Estado + '» y no se puede editar' };
    const set = {};
    const limpio = t => String(t == null ? '' : t).replace(/·/g, '-').replace(/\s+/g, ' ').trim();
    if (p.cliente != null) { const c = limpio(p.cliente).slice(0, 60); if (c.split(' ').filter(w => w.length >= 2).length < 2) return { ok: false, error: 'Escribe nombre y apellido' }; set.Cliente = c; }
    if (p.tel != null) { const t = limpio(p.tel).slice(0, 30); if (t.replace(/\D/g, '').length < 10) return { ok: false, error: 'Teléfono inválido' }; set['Teléfono'] = t; }
    // Candado 2026-12-23: el total que manda la Caja se IGNORA. Si cambian los platos, el servidor recalcula
    // con los precios de Productos + el delivery que ya está en la Nota. Plato que no exista → error.
    if (p.pedido != null) {
      if (o.Estado !== 'nuevo') return { ok: false, error: 'Los platos y el total solo se cambian antes de pasar a cocina' };
      const pd = String(p.pedido).trim().slice(0, 1500); if (!pd) return { ok: false, error: 'El pedido está vacío' };
      const s = lcCandadoSub(pd, o.Nota); if (!s.ok) return s;
      set.Pedido = pd; set.Total = lcR2(s.sub + (lcCandadoDelivery(o.Nota) || 0)).toFixed(2);
    }
    let segs = String(o.Nota || '').split(/\s·\s/).map(s => s.trim()).filter(s => s && !/^✏️ Editado/.test(s));
    const reemplaza = (re, extra, nuevo) => {
      let pos = -1; const out = [];
      segs.forEach(s => { if (re.test(s) || (extra && extra.test(s))) { if (pos < 0) pos = out.length; } else out.push(s); });
      if (nuevo) out.splice(pos < 0 ? out.length : pos, 0, nuevo);
      segs = out;
    };
    if (p.dir != null) { const d = limpio(p.dir).slice(0, 120); if (!d) return { ok: false, error: 'Escribe la dirección o ubicación' }; reemplaza(/^Dirección:/i, null, 'Dirección: ' + d); }
    if (p.pago != null) { const pg = limpio(p.pago).slice(0, 80); if (!pg) return { ok: false, error: 'Escribe la forma de pago' }; const ref = limpio(p.ref).slice(0, 40), vu = limpio(p.vuelto).slice(0, 30);
      reemplaza(/^Pago:/i, /^(Ref\b|paga con\b)/i, 'Pago: ' + pg + (ref ? ' · Ref ' + ref : '') + (vu ? ' · paga con ' + vu : '')); }
    let nota = segs.join(' · ');
    const marca = '✏️ Editado por caja ' + lcHora();
    if ((nota + ' · ' + marca).length <= 300) nota += (nota ? ' · ' : '') + marca;
    set.Nota = nota.slice(0, 300);
    Object.keys(set).forEach(k => h.getRange(o._fila, LC_PED_COLS.indexOf(k) + 1).setValue(String(set[k])));
    try { const nl = s0 => String(s0 || '').split(/\s·\s/).filter(x => !/^✏️ Editado/.test(x.trim())).join(' · ');
      const a = {}, d = {}; Object.keys(set).forEach(k => { a[k] = k === 'Nota' ? nl(o.Nota) : o[k]; d[k] = k === 'Nota' ? nl(set.Nota) : set[k]; });
      lcBitacora(o, rol, p.pin, a, d); } catch (e) { }
    return set.Total ? { ok: true, total: set.Total } : { ok: true };
  } finally { lock.releaseLock(); }
}
