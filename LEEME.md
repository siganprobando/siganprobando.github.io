# Sigan probando Repartidor (Android)

App Capacitor que abre https://siganprobando.github.io/negocios/repartidor/ y agrega GPS en segundo plano
(servicio con aviso fijo «Sigan probando · enviando ubicación») mientras el repartidor está Conectado o tiene un pedido.
La posición se envía con HTTP nativo a la RPC `rep_pos` de Supabase cada ~5 s.

- Paquete: com.siganprobando.repartidor
- Plugin nativo propio `Repartidor` (permisos: ubicación todo el tiempo, avisos, batería; abrir Google Maps navegando).
- El workflow construye el APK sin firmar (artefacto). La firma se hace aparte con la llave de Sigan probando (no está en este repositorio).
- Para cambiar textos o lógica basta con editar la página web: la app la carga en vivo.
