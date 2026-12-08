// Alo Chinito · conexión con el sistema (Apps Script). La hoja de Google es privada:
// el menú, los pedidos y el inventario pasan siempre por esta URL.
window.LC = { API: "https://script.google.com/macros/s/AKfycbyxIzzHfhv54Op7CEXw88ZwcH2FTJBgSUtRekEld0RcWIm5zdWeSYONuRbOS3-OUsg/exec", APP: "lochinito", NOMBRE: "Alo Chinito" };

// Métodos de pago para delivery. Cambiar los datos por los reales del negocio.
window.LC.WA = "584122722188";
window.LC.PAGOS = [
  { id:"pagomovil", nombre:"Pago Móvil", datos:"Banco: (por confirmar)<br>Teléfono: (por confirmar)<br>Cédula/RIF: (por confirmar)", ref:true, bs:true },
  { id:"zelle", nombre:"Zelle", datos:"Correo: (por confirmar)<br>Titular: (por confirmar)", ref:true },
  { id:"efectivo", nombre:"Efectivo al recibir", datos:"Paga al motorizado. Si necesitas vuelto, dinos con cuánto pagas.", ref:false, vuelto:true },
  { id:"punto", nombre:"Punto de venta al recibir", datos:"El motorizado lleva punto.", ref:false }
];
