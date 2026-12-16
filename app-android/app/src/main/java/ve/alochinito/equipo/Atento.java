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
    if (!MainActivity.visible && MainActivity.yo != null)
      MainActivity.yo.js("try{if(typeof cargar=='function'&&PIN&&document.getElementById('login').style.display!='flex')cargar()}catch(e){}");
    h.postDelayed(this, 6000);
  } };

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
    h.removeCallbacks(revisar); h.postDelayed(revisar, 6000);
    return START_STICKY;
  }

  @Override public void onDestroy() {
    h.removeCallbacks(revisar);
    if (cpu != null && cpu.isHeld()) cpu.release();
    if (wifi != null && wifi.isHeld()) wifi.release();
    super.onDestroy();
  }

  @Override public IBinder onBind(Intent i) { return null; }
}
