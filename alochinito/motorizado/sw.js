// Aló Chinito · Motorizado: recibe los avisos push (pedido asignado / listo para despachar) aunque la app esté cerrada.
// No guarda nada en caché.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { texto: e.data ? e.data.text() : "" }; }
  const titulo = d.titulo || "🛵 Aló Chinito";
  const op = {
    body: d.texto || "Tienes un pedido nuevo",
    icon: "../icono-192.png",
    badge: "../icono-192.png",
    data: { url: d.url || "./" },
    tag: d.tag || "pedido-" + Date.now(),
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [300, 120, 300, 120, 500]
  };
  e.waitUntil(self.registration.showNotification(titulo, op).then(() =>
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ls => ls.forEach(c => c.postMessage({ tipo: "push", d })))));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ls => {
    for (const c of ls) if (c.url.indexOf("/motorizado/") >= 0 && "focus" in c) return c.focus().then(w => { try { (w || c).postMessage({ tipo: "abrir" }); } catch (x) {} });
    return self.clients.openWindow(url);
  }));
});
