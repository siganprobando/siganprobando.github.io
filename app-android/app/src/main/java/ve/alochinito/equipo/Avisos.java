package ve.alochinito.equipo;

import android.app.*;
import android.content.*;
import android.os.*;

public class Avisos {
  static final String PEDIDOS = "pedidos2", ATENTO = "atento";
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
    NotificationChannel b = new NotificationChannel(ATENTO, "Atento a pedidos", NotificationManager.IMPORTANCE_LOW);
    b.setShowBadge(false);
    nm.createNotificationChannel(b);
  }

  static PendingIntent abrir(Context c) {
    Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    return PendingIntent.getActivity(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static void alerta(Context c, String texto) {
    canales(c);
    PendingIntent ya = PendingIntent.getBroadcast(c, 2, new Intent(c, YaLoVi.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, PEDIDOS) : new Notification.Builder(c);
    n.setSmallIcon(android.R.drawable.ic_popup_reminder)
     .setContentTitle("🔔 ¡Pedido nuevo!")
     .setContentText(texto == null || texto.isEmpty() ? "Toca para abrir" : texto)
     .setCategory(Notification.CATEGORY_ALARM)
     .setPriority(Notification.PRIORITY_MAX)
     .setOngoing(true)
     .setContentIntent(abrir(c))
     .setFullScreenIntent(abrir(c), true)
     .addAction(new Notification.Action.Builder(null, "Ya lo vi", ya).build());
    if (Build.VERSION.SDK_INT < 26) n.setVibrate(new long[]{0, 400, 200, 400, 200, 400});
    c.getSystemService(NotificationManager.class).notify(ID_ALERTA, n.build());
    PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
    PowerManager.WakeLock w = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "alo:aviso");
    w.acquire(10000);
  }

  static void parar(Context c) {
    c.getSystemService(NotificationManager.class).cancel(ID_ALERTA);
  }
}
