// Aló Chinito · solo para mostrar los avisos del pedido y abrir la app al tocarlos. No guarda nada en caché.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ls => {
    for (const c of ls) if (c.url.indexOf("/alochinito/") >= 0 && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
