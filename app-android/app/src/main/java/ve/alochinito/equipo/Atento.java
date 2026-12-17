package ve.alochinito.equipo;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.*;

public class Atento extends Service {
  PowerManager.WakeLock cpu; WifiManager.WifiLock wifi;
  final Handler h = new Handler(Looper.getMainLooper());
  /* Con la pantalla apagada o la app atrás, el teléfono frena los relojes de la página: la app le pide revisar cada 6 s */
  final Runnable revisar = new Runnable() { public void run() {
    new Thread(Atento.this::sondear).start();   /* también con la app a la vista: así el número del ícono siempre está al día */
    if (!MainActivity.visible) {
      if (MainActivity.yo != null)   /* además despierta la página para que también revise */
        MainActivity.yo.js("try{if(typeof cargar=='function'&&PIN&&document.getElementById('login').style.display!='flex')cargar()}catch(e){}");
    }
    h.postDelayed(this, 4000);
  } };

  /* La propia app revisa los pedidos (no depende de la página): así suena con el teléfono bloqueado */
  void sondear() {
    SharedPreferences p = getSharedPreferences("app", MODE_PRIVATE);
    String url = p.getString("s_url", ""), rol = p.getString("s_rol", "");
    if (url.isEmpty() || rol.isEmpty()) return;
    try {
      java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
      c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setInstanceFollowRedirects(true);
      java.io.InputStream in = c.getInputStream(); java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
      byte[] buf = new byte[8192]; int n; while ((n = in.read(buf)) > 0) b.write(buf, 0, n); in.close();
      org.json.JSONObject r = new org.json.JSONObject(b.toString("UTF-8"));
      if (!r.optBoolean("ok")) return;
      org.json.JSONArray ps = r.optJSONArray("pedidos"); if (ps == null) return;
      java.util.Set<String> vistos = new java.util.HashSet<>(java.util.Arrays.asList(p.getString("s_vistos", "").split("\n")));
      StringBuilder ahora = new StringBuilder(); boolean nuevo = false; int cuenta = 0;
      for (int i = 0; i < ps.length(); i++) {
        org.json.JSONObject o = ps.getJSONObject(i);
        if (!importante(rol, o)) continue;
        cuenta++;
        String k = o.optString("ID") + o.optString("Estado");
        ahora.append(k).append("\n");
        if (!vistos.contains(k)) nuevo = true;
      }
      p.edit().putString("s_vistos", ahora.toString()).apply();
      Avisos.contador(this, cuenta, rol);
      if (nuevo && !MainActivity.visible) Avisos.alerta(this, "Abre la app para verlo", rol);
    } catch (Exception e) {}
  }

  static boolean importante(String rol, org.json.JSONObject o) {
    String tipo = o.optString("Tipo"), est = o.optString("Estado"), mesa = o.optString("Mesa");
    if (rol.equals("caja")) return tipo.equals("pedido") && (est.equals("nuevo") || (est.equals("listo") && (mesa.equals("Kiosco") || mesa.isEmpty())));
    if (rol.equals("cocina")) return est.equals("en cocina");
    if (rol.equals("repartidor")) return est.equals("en camino");
    return false;
  }

  @Override public int onStartCommand(Intent i, int f, int id) {
    Avisos.canales(this);
    String ruta = i != null && i.getStringExtra("ruta") != null ? i.getStringExtra("ruta") : getSharedPreferences("app", MODE_PRIVATE).getString("ruta", "");
    String nom = ruta.startsWith("caja") ? "Caja" : ruta.startsWith("cocina") ? "Cocina" : ruta.startsWith("tv") ? "Cocina TV" : ruta.startsWith("motorizado") ? "Motorizado" : "Panel de control";
    Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, Avisos.ATENTO) : new Notification.Builder(this);
    n.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle("Aló Chinito · " + nom).setContentText("Atento a pedidos nuevos").setOngoing(true).setContentIntent(Avisos.abrir(this));
    if (Build.VERSION.SDK_INT >= 34) startForeground(1, n.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
    else startForeground(1, n.build());
    if (cpu == null) { cpu = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "alo:atento"); cpu.acquire(); }
    if (wifi == null) { wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "alo:wifi"); wifi.acquire(); }
    h.removeCallbacks(revisar); h.postDelayed(revisar, 4000);
    return START_STICKY;
  }

  @Override public void onDestroy() {
    h.removeCallbacks(revisar);
    if (cpu != null && cpu.isHeld()) cpu.release();
    if (wifi != null && wifi.isHeld()) wifi.release();
    super.onDestroy();
  }

  /* Si cierran la app deslizándola, el aviso se vuelve a encender solo */
  @Override public void onTaskRemoved(Intent ri) {
    try {
      Intent i = new Intent(getApplicationContext(), Atento.class);
      PendingIntent pi = Build.VERSION.SDK_INT >= 26
        ? PendingIntent.getForegroundService(this, 9, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
        : PendingIntent.getService(this, 9, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
      ((AlarmManager) getSystemService(ALARM_SERVICE)).set(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 1500, pi);
    } catch (Exception e) {}
    super.onTaskRemoved(ri);
  }

  @Override public IBinder onBind(Intent i) { return null; }
}
