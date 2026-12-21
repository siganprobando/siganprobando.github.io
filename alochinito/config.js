// Alo Chinito · conexión con el sistema (Apps Script). La hoja de Google es privada:
// el menú, los pedidos y el inventario pasan siempre por esta URL.
window.LC = { API: "https://script.google.com/macros/s/AKfycbyxIzzHfhv54Op7CEXw88ZwcH2FTJBgSUtRekEld0RcWIm5zdWeSYONuRbOS3-OUsg/exec", APP: "lochinito", NOMBRE: "Alo Chinito" };

// Métodos de pago para delivery. Efectivo = el cliente paga al recibir y el motorizado entrega ese dinero en caja (David 2026-12-15).
// Los datos de cobro NO van aquí: el cliente los pide por WhatsApp (seguridad).
window.LC.WA = "584122722188";
window.LC.PAGOS = [
  { id:"pagomovil", nombre:"Pago Móvil", ref:true, bs:true },
  { id:"zelle", nombre:"Zelle", ref:true },
  { id:"binance", nombre:"Binance", ref:true },
  { id:"efectivo", nombre:"Efectivo", vuelto:true, efectivo:true }
];

// Pago al motorizado: $ por km (por calle, aprox.) desde el local hasta el cliente. LOCAL = "lat,lng" del local (pendiente).
window.LC.KM_MOTO = 0.30;   // $0,30 por km, mínimo $0,30 (2026-12-20)
window.LC.TOPE_MOTO = Infinity; // sin tope: $0,30 por km completo (2026-12-20)
window.LC.LOCAL = "8.597113,-71.151578"; // HRWX+R9V, Avenida Principal, Mérida 5101 (2026-12-20)
