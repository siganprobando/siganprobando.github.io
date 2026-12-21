// Alo Chinito · conexión con el sistema (Supabase, 2026-12-21). Los datos son privados: todo pasa por la función "api"
// (acciones) o por rpc/lc_leer (listas, con PIN o sesión). La clave "anon" es pública por diseño: no abre ninguna tabla.
// VOLVER AL APPS SCRIPT: poner API = "https://script.google.com/macros/s/AKfycbyxIzzHfhv54Op7CEXw88ZwcH2FTJBgSUtRekEld0RcWIm5zdWeSYONuRbOS3-OUsg/exec"
// y borrar RPC, SB_URL y SB_ANON (las pantallas vuelven solas al sondeo de antes). Subir ?v= de config.js.
window.LC = { API: "https://dygdzfxrixymuojdqhjw.supabase.co/functions/v1/api", APP: "lochinito", NOMBRE: "Alo Chinito",
  RPC: "https://dygdzfxrixymuojdqhjw.supabase.co/rest/v1/rpc/lc_leer", SB_URL: "https://dygdzfxrixymuojdqhjw.supabase.co",
  SB_ANON: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5Z2R6ZnhyaXh5bXVvamRxaGp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4MTc1MzEsImV4cCI6MjExMzM5MzUzMX0.ep2um5bIEMsIj-L9RO4EHLRm82ljpZWjICm3bkoCBug" };

// Métodos de pago para delivery. Efectivo = el cliente paga al recibir y el motorizado entrega ese dinero en caja (David 2026-12-15).
// Los datos de cobro NO van aquí: el cliente los pide por WhatsApp (seguridad).
window.LC.WA = "584122722188";
window.LC.PAGOS = [
  { id:"pagomovil", nombre:"Pago Móvil", ref:true, bs:true },
  { id:"binance", nombre:"Binance", ref:true },
  { id:"efectivo", nombre:"Efectivo", vuelto:true, efectivo:true }
];

// Pago al motorizado: $ por km (por calle, aprox.) desde el local hasta el cliente. LOCAL = "lat,lng" del local (pendiente).
window.LC.KM_MOTO = 0.30;   // $0,30 por km, mínimo $0,30 (2026-12-20)
window.LC.TOPE_MOTO = Infinity; // sin tope: $0,30 por km completo (2026-12-20)
window.LC.LOCAL = "8.597113,-71.151578"; // HRWX+R9V, Avenida Principal, Mérida 5101 (2026-12-20)
