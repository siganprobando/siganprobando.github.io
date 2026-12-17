package ve.alochinito.equipo;

import android.app.*;
import android.content.*;
import android.os.*;

public class Avisos {
  static final String PEDIDOS = "pedidos2", SONIDO = "pedidos3", ATENTO = "atento", MOTO = "moto_alochinito", CUENTA = "pendientes2";
  static final int ID_ALERTA = 22;

  static void canales(Context c) {
    if (Build.VERSION.SDK_INT < 26) return;
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    NotificationChannel a = new NotificationChannel(PEDIDOS, "Pedidos nuevos", NotificationManager.IMPORTANCE_HIGH);
    a.setSound(null, null); /* el tono lo toca la pantalla */
    a.enableVibration(true); a.setVibrationPattern(new long[]{0, 400, 200, 400, 200, 400});
    a.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
    a.setBypassDnd(true);
    nm.createNotificationChannel(a);
    /* Con la app cerrada, la pantalla apagada o en otra app: suena como un mensaje normal */
    NotificationChannel s = new NotificationChannel(SONIDO, "Pedidos nuevos con sonido", NotificationManager.IMPORTANCE_HIGH);
    s.setSound(android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION),
      new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_COMMUNICATION_INSTANT)
        .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
    s.enableVibration(true); s.setVibrationPattern(new long[]{0, 400, 200, 400, 200, 400});
    s.enableLights(true); s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); s.setBypassDnd(true);
    nm.createNotificationChannel(s);
    /* Motorizado: un solo tono fijo con la voz «¡Aló Chinito! Nuevo pedido» (David 2026-12-16) */
    NotificationChannel m = new NotificationChannel(MOTO, "Pedidos del motorizado", NotificationManager.IMPORTANCE_HIGH);
    m.setSound(android.net.Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.alochinito),
      new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_COMMUNICATION_INSTANT)
        .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
    m.enableVibration(true); m.setVibrationPattern(new long[]{0, 400, 200, 400, 200, 400});
    m.enableLights(true); m.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); m.setBypassDnd(true);
    nm.createNotificationChannel(m);
    NotificationChannel b = new NotificationChannel(ATENTO, "Atento a pedidos", NotificationManager.IMPORTANCE_LOW);
    b.setShowBadge(false);
    nm.createNotificationChannel(b);
    /* Número de pendientes en el ícono de la app (sin sonido; el sonido lo da la alerta) */
    NotificationChannel q = new NotificationChannel(CUENTA, "Pedidos pendientes", NotificationManager.IMPORTANCE_DEFAULT);
    q.setShowBadge(true); q.setSound(null, null); q.enableVibration(false);
    nm.createNotificationChannel(q);
  }

  static PendingIntent abrir(Context c) {
    Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    return PendingIntent.getActivity(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static long ultima = 0;
  static void alerta(Context c, String texto) { alerta(c, texto, c.getSharedPreferences("app", Context.MODE_PRIVATE).getString("s_rol", "")); }
  static synchronized void alerta(Context c, String texto, String rol) {
    boolean moto = "repartidor".equals(rol);
    long t = System.currentTimeMillis(); if (t - ultima < 30000) return; ultima = t;   /* un solo sonido por pedido */
    canales(c);
    PendingIntent ya = PendingIntent.getBroadcast(c, 2, new Intent(c, YaLoVi.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    boolean fuera = !MainActivity.visible;   /* si la pantalla está a la vista, el tono lo toca la página */
    Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, fuera ? (moto ? MOTO : SONIDO) : PEDIDOS) : new Notification.Builder(c);
    n.setSmallIcon(android.R.drawable.ic_popup_reminder)
     .setContentTitle("🔔 ¡Pedido nuevo!")
     .setContentText(texto == null || texto.isEmpty() ? "Toca para abrir" : texto)
     .setCategory(Notification.CATEGORY_ALARM)
     .setPriority(Notification.PRIORITY_MAX)
     .setOngoing(true)
     .setContentIntent(abrir(c))
     .setFullScreenIntent(abrir(c), true)
     .addAction(new Notification.Action.Builder(null, "Ya lo vi", ya).build());
    if (Build.VERSION.SDK_INT < 26) { n.setVibrate(new long[]{0, 400, 200, 400, 200, 400}); if (fuera) n.setSound(moto ? android.net.Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.alochinito) : android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION)); }
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.cancel(ID_ALERTA);   /* así vuelve a sonar con cada pedido nuevo */
    nm.notify(ID_ALERTA, n.build());
    PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
    PowerManager.WakeLock w = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "alo:aviso");
    w.acquire(10000);
  }

  static int ultimaCuenta = -1;
  static void contador(Context c, int n, String rol) {
    if (n == ultimaCuenta) return; ultimaCuenta = n;
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    insignia(c, Math.max(n, 0));
    if (n <= 0) { nm.cancel(33); return; }
    canales(c);
    String que = "repartidor".equals(rol) ? (n == 1 ? "pedido por entregar" : "pedidos por entregar") : "cocina".equals(rol) ? (n == 1 ? "pedido por preparar" : "pedidos por preparar") : (n == 1 ? "pedido pendiente" : "pedidos pendientes");
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CUENTA) : new Notification.Builder(c);
    b.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle(n + " " + que).setContentText("Toca para abrir")
     .setNumber(n).setOnlyAlertOnce(true).setShowWhen(false).setContentIntent(abrir(c));
    if (Build.VERSION.SDK_INT >= 26) b.setBadgeIconType(Notification.BADGE_ICON_SMALL);
    nm.notify(33, b.build());
  }

  /* Número en el ícono para lanzadores que no lo toman de la notificación (Samsung, LG, Huawei/Honor, Sony, HTC, Tecno/Infinix antiguos) */
  static void insignia(Context c, int n) {
    String pkg = c.getPackageName(), act = pkg + ".MainActivity";
    try { Intent i = new Intent("android.intent.action.BADGE_COUNT_UPDATE");
      i.putExtra("badge_count", n); i.putExtra("badge_count_package_name", pkg); i.putExtra("badge_count_class_name", MainActivity.class.getName());
      c.sendBroadcast(i); } catch (Exception e) {}
    try { Bundle b = new Bundle(); b.putString("package", pkg); b.putString("class", MainActivity.class.getName()); b.putInt("badgenumber", n);
      c.getContentResolver().call(android.net.Uri.parse("content://com.huawei.android.launcher.settings/badge/"), "change_badge", null, b); } catch (Exception e) {}
    try { Intent i = new Intent("com.sonyericsson.home.action.UPDATE_BADGE");
      i.putExtra("com.sonyericsson.home.intent.extra.badge.PACKAGE_NAME", pkg); i.putExtra("com.sonyericsson.home.intent.extra.badge.ACTIVITY_NAME", MainActivity.class.getName());
      i.putExtra("com.sonyericsson.home.intent.extra.badge.MESSAGE", String.valueOf(n)); i.putExtra("com.sonyericsson.home.intent.extra.badge.SHOW_MESSAGE", n > 0);
      c.sendBroadcast(i); } catch (Exception e) {}
    try { Intent i = new Intent("com.htc.launcher.action.UPDATE_SHORTCUT"); i.putExtra("packagename", pkg); i.putExtra("count", n); c.sendBroadcast(i); } catch (Exception e) {}
    try { Intent i = new Intent("com.transsion.launcher.action.UPDATE_BADGE"); i.putExtra("packageName", pkg); i.putExtra("className", MainActivity.class.getName()); i.putExtra("badgeCount", n); c.sendBroadcast(i); } catch (Exception e) {}
  }

  static void parar(Context c) {
    c.getSystemService(NotificationManager.class).cancel(ID_ALERTA);
  }
}
