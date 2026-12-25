package com.siganprobando.repartidor;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Permisos que necesita el repartidor: ubicación todo el tiempo, avisos y batería sin restricción. */
@CapacitorPlugin(name = "Repartidor")
public class RepartidorPlugin extends Plugin {

    private boolean tiene(String p) {
        return ContextCompat.checkSelfPermission(getContext(), p) == PackageManager.PERMISSION_GRANTED;
    }

    private JSObject estadoObj() {
        Context c = getContext();
        JSObject o = new JSObject();
        boolean fina = tiene(Manifest.permission.ACCESS_FINE_LOCATION);
        o.put("ubicacion", fina || tiene(Manifest.permission.ACCESS_COARSE_LOCATION));
        o.put("precisa", fina);
        o.put("fondo", Build.VERSION.SDK_INT < 29 ? fina : tiene(Manifest.permission.ACCESS_BACKGROUND_LOCATION));
        o.put("avisos", NotificationManagerCompat.from(c).areNotificationsEnabled());
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        o.put("bateria", pm == null || pm.isIgnoringBatteryOptimizations(c.getPackageName()));
        o.put("android", Build.VERSION.SDK_INT);
        o.put("version", BuildConfig.VERSION_NAME);
        return o;
    }

    @PluginMethod
    public void estado(PluginCall call) { call.resolve(estadoObj()); }

    @PluginMethod
    public void pedirUbicacion(PluginCall call) {
        ActivityCompat.requestPermissions(getActivity(), new String[] {
            Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }, 7101);
        call.resolve(estadoObj());
    }

    /** Android 10: muestra "Permitir todo el tiempo". Android 11+: abre la pantalla de permiso de ubicación de la app. */
    @PluginMethod
    public void pedirFondo(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 29) {
            ActivityCompat.requestPermissions(getActivity(), new String[] { Manifest.permission.ACCESS_BACKGROUND_LOCATION }, 7102);
        }
        call.resolve(estadoObj());
    }

    @PluginMethod
    public void pedirAvisos(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && !tiene(Manifest.permission.POST_NOTIFICATIONS)) {
            ActivityCompat.requestPermissions(getActivity(), new String[] { Manifest.permission.POST_NOTIFICATIONS }, 7103);
        } else if (!NotificationManagerCompat.from(getContext()).areNotificationsEnabled()) {
            Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            i.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        }
        call.resolve(estadoObj());
    }

    @PluginMethod
    public void pedirBateria(PluginCall call) {
        Context c = getContext();
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            i.setData(Uri.parse("package:" + c.getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
        } catch (Exception e) {
            Intent i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
        }
        call.resolve(estadoObj());
    }

    @PluginMethod
    public void ajustes(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve(estadoObj());
    }

    /** Abre Google Maps navegando hacia lat,lng (si no está Maps, el navegador). */
    @PluginMethod
    public void navegar(PluginCall call) {
        Double lat = call.getDouble("lat"), lng = call.getDouble("lng");
        if (lat == null || lng == null) { call.reject("Faltan coordenadas"); return; }
        Context c = getContext();
        String q = lat + "," + lng;
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("google.navigation:q=" + q + "&mode=d"));
            i.setPackage("com.google.android.apps.maps");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
        } catch (Exception e) {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.google.com/maps/dir/?api=1&destination=" + q + "&travelmode=driving"));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
        }
        call.resolve();
    }
}
