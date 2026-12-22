package ve.alochinito.equipo;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.os.*;
import org.json.JSONObject;

/* App de clientes (menú): mientras haya un pedido activo, la app lo revisa cada 30 s con un aviso fijo pequeño
   y lanza una notificación con sonido cuando pasa a "listo" (retiro) o "en camino" (delivery), aunque la app
   esté atrás o la pantalla apagada. Se apaga sola al entregarse, si lo rechazan, o a las 4 horas. Sin servidores pagos. */
public class Seguimiento extends Service {
  static final String CANAL_SEG = "seg_pedido", CANAL_AVISO = "aviso_pedido", CANAL_MUDO = "aviso_pedido_mudo";
  static final int ID_SEG = 41, ID_AVISO = 42;
  static final long CADA = 30000, MAXIMO = 4L * 3600 * 1000;
  PowerManager.WakeLock cpu;
  final Handler h = new Handler(Looper.getMainLooper());
  final Runnable tic = new Runnable() { public void run() { new Thread(Seguimiento.this::revisar).start(); h.postDelayed(this, CADA); } };

  static SharedPreferences pref(Context c) { return c.getSharedPreferences("app", MODE_PRIVATE); }

  static void canales(Context c) {
    if (Build.VERSION.SDK_INT < 26) return;
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    NotificationChannel s = new NotificationChannel(CANAL_SEG, "Seguimiento de tu pedido", NotificationManager.IMPORTANCE_LOW);
    s.setShowBadge(false); s.setSound(null, null); s.enableVibration(false);
    nm.createNotificationChannel(s);
    NotificationChannel a = new NotificationChannel(CANAL_AVISO, "Tu pedido está listo / en camino", NotificationManager.IMPORTANCE_HIGH);
    a.setSound(android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION),
      new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION)
        .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
    a.enableVibration(true); a.setVibrationPattern(new long[]{0, 400, 200, 400, 200, 400});
    a.enableLights(true); a.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
    nm.createNotificationChannel(a);
    /* Con la app a la vista el sonido lo toca la página */
    NotificationChannel m = new NotificationChannel(CANAL_MUDO, "Avisos con la app abierta", NotificationManager.IMPORTANCE_DEFAULT);
    m.setSound(null, null); m.enableVibration(false);
    nm.createNotificationChannel(m);
  }

  /* json: {id, num, url, retiro, estado} — lo manda la página al enviar el pedido o al volver a abrir la app */
  static void empezar(Context c, String json) {
    try {
      JSONObject j = new JSONObject(json);
      String id = j.optString("id"), url = j.optString("url"), est = j.optString("estado", "nuevo");
      if (id.isEmpty() || !url.startsWith("https://")) return;
      if (est.equals("entregado") || est.equals("rechazado") || est.equals("cobrada")) { parar(c); return; }
      SharedPreferences p = pref(c); JSONObject viejo = null;
      try { viejo = new JSONObject(p.getString("seg", "")); } catch (Exception e) {}
      boolean mismo = viejo != null && id.equals(viejo.optString("id"));
      j.put("t", mismo ? viejo.optLong("t", System.currentTimeMillis()) : System.currentTimeMillis());
      /* lo que la persona ya está viendo en pantalla no se vuelve a avisar */
      String av = mismo ? viejo.optString("avisados", "") : "";
      if (!av.contains("|" + est + "|")) av += "|" + est + "|";
      j.put("avisados", av);
      p.edit().putString("seg", j.toString()).apply();
      Intent i = new Intent(c, Seguimiento.class);
      if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    } catch (Exception e) {}
  }

  static void parar(Context c) {
    pref(c).edit().remove("seg").apply();
    try { c.stopService(new Intent(c, Seguimiento.class)); } catch (Exception e) {}
    c.getSystemService(NotificationManager.class).cancel(ID_SEG);
  }

  JSONObject leer() { try { return new JSONObject(pref(this).getString("seg", "")); } catch (Exception e) { return null; } }

  Notification fija(JSONObject j) {
    String num = j.optString("num"), est = j.optString("estado");
    boolean ret = j.optBoolean("retiro");
    String txt = est.equals("listo") && ret ? "✅ Listo: pasa a retirarlo" : est.equals("en camino") ? "🛵 Va en camino" : est.equals("listo") ? "✅ Listo, pronto sale" : est.equals("en cocina") ? "👨‍🍳 Lo están preparando" : "📥 Caja está revisando tu pedido";
    Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL_SEG) : new Notification.Builder(this);
    n.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle("Tu pedido" + (num.isEmpty() ? "" : " N.º " + num) + " · " + txt)
     .setContentText(ret ? "Te avisamos con sonido cuando esté listo" : "Te avisamos con sonido cuando vaya en camino")
     .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setContentIntent(Avisos.abrir(this));
    return n.build();
  }

  @Override public int onStartCommand(Intent i, int f, int id) {
    canales(this);
    JSONObject j = leer();
    Notification n;
    if (j == null) {   /* sin pedido: se apaga (antes hay que mostrar el aviso fijo, lo exige Android) */
      Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL_SEG) : new Notification.Builder(this);
      n = b.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle("Aló Chinito").build();
    } else n = fija(j);
    try {
      if (Build.VERSION.SDK_INT >= 34) startForeground(ID_SEG, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      else startForeground(ID_SEG, n);
    } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
    if (j == null) { stopForeground(true); stopSelf(); return START_NOT_STICKY; }
    if (cpu == null) { cpu = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "alo:seguimiento"); cpu.setReferenceCounted(false); }
    cpu.acquire(MAXIMO);
    h.removeCallbacks(tic); h.postDelayed(tic, 3000);
    return START_STICKY;
  }

  void revisar() {
    JSONObject j = leer();
    if (j == null) { fin(); return; }
    if (System.currentTimeMillis() - j.optLong("t", 0) > MAXIMO) { fin(); return; }
    try {
      java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(j.optString("url") + "&t=" + System.currentTimeMillis()).openConnection();
      c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setInstanceFollowRedirects(true);
      java.io.InputStream in = c.getInputStream(); java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
      byte[] buf = new byte[8192]; int k; while ((k = in.read(buf)) > 0) b.write(buf, 0, k); in.close();
      JSONObject r = new JSONObject(b.toString("UTF-8"));
      if (!r.optBoolean("ok")) return;
      String est = r.optString("estado"); if (est.equals("cobrada")) est = "entregado";
      if (est.isEmpty()) return;
      if (!r.optString("num").isEmpty()) j.put("num", r.optString("num"));
      boolean cambio = !est.equals(j.optString("estado"));
      j.put("estado", est);
      boolean ret = j.optBoolean("retiro");
      String av = j.optString("avisados", "");
      String titulo = null, texto = null, num = j.optString("num");
      if (!av.contains("|" + est + "|")) {
        if (ret && est.equals("listo")) { titulo = "✅ ¡Tu pedido está listo!"; texto = "Pasa a retirarlo con tu código" + (num.isEmpty() ? "" : " · N.º " + num); }
        else if (!ret && est.equals("en camino")) { titulo = "🛵 ¡Tu pedido va en camino!"; texto = "El motorizado ya salió" + (num.isEmpty() ? "" : " con tu pedido N.º " + num); }
        else if (est.equals("rechazado")) { titulo = "❌ Tu pedido no pudo ser aceptado"; texto = "Abre Aló Chinito para ver más"; }
        if (titulo != null) j.put("avisados", av + "|" + est + "|");
      }
      pref(this).edit().putString("seg", j.toString()).apply();
      if (titulo != null) avisar(titulo, texto);
      if (cambio && MainActivity.yo != null) MainActivity.yo.js("try{if(typeof SG!='undefined'&&SG&&typeof verEstado=='function')verEstado(SG.id)}catch(e){}");
      if (est.equals("entregado") || est.equals("rechazado")) { fin(); return; }
      if (cambio) { final JSONObject jj = j; h.post(() -> { try { getSystemService(NotificationManager.class).notify(ID_SEG, fija(jj)); } catch (Exception e) {} }); }
    } catch (Exception e) {}
  }

  void avisar(String titulo, String texto) {
    canales(this);
    boolean fuera = !MainActivity.visible;
    Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, fuera ? CANAL_AVISO : CANAL_MUDO) : new Notification.Builder(this);
    n.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle(titulo).setContentText(texto)
     .setCategory(Notification.CATEGORY_STATUS).setPriority(Notification.PRIORITY_MAX).setAutoCancel(true)
     .setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(Avisos.abrir(this));
    if (Build.VERSION.SDK_INT < 26 && fuera) { n.setVibrate(new long[]{0, 400, 200, 400, 200, 400}); n.setSound(android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION)); }
    NotificationManager nm = getSystemService(NotificationManager.class);
    nm.cancel(ID_AVISO); nm.notify(ID_AVISO, n.build());
    if (fuera) try {   /* enciende la pantalla unos segundos para que se vea */
      PowerManager.WakeLock w = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "alo:listo");
      w.acquire(8000);
    } catch (Exception e) {}
  }

  void fin() {
    pref(this).edit().remove("seg").apply();
    h.post(() -> { h.removeCallbacks(tic); try { stopForeground(true); } catch (Exception e) {} stopSelf(); });
  }

  @Override public void onDestroy() {
    h.removeCallbacks(tic);
    if (cpu != null && cpu.isHeld()) cpu.release();
    super.onDestroy();
  }

  @Override public IBinder onBind(Intent i) { return null; }
}
