package com.siganprobando.repartidor;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.concurrent.Executor;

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

    private static final int AUT = BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL;

    /** ¿El teléfono puede verificar al dueño? (huella/cara o, si no hay, PIN/patrón/contraseña del teléfono) */
    @PluginMethod
    public void puedeVerificar(PluginCall call) {
        int r = BiometricManager.from(getContext()).canAuthenticate(AUT);
        JSObject o = new JSObject();
        o.put("ok", r == BiometricManager.BIOMETRIC_SUCCESS);
        o.put("codigo", r);
        call.resolve(o);
    }

    /** Pide la huella (o el bloqueo del teléfono). La app nunca ve ni guarda la huella: solo recibe sí o no. */
    @PluginMethod
    public void verificar(PluginCall call) {
        int r = BiometricManager.from(getContext()).canAuthenticate(AUT);
        if (r != BiometricManager.BIOMETRIC_SUCCESS) {
            call.reject("Este teléfono no tiene huella ni bloqueo de pantalla", "SIN_BLOQUEO");
            return;
        }
        String motivo = call.getString("motivo", "Confirma que eres tú");
        getActivity().runOnUiThread(() -> {
            try {
                Executor ex = ContextCompat.getMainExecutor(getContext());
                BiometricPrompt bp = new BiometricPrompt(getActivity(), ex, new BiometricPrompt.AuthenticationCallback() {
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult res) {
                        JSObject o = new JSObject(); o.put("ok", true); call.resolve(o);
                    }
                    @Override public void onAuthenticationError(int code, CharSequence msg) {
                        call.reject(String.valueOf(msg), "ERROR_" + code);
                    }
                    // onAuthenticationFailed = huella no reconocida; el diálogo sigue abierto para reintentar.
                });
                BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle("Burda de hambre")
                    .setSubtitle(motivo)
                    .setDescription("Usa tu huella (o el PIN/patrón de tu teléfono). Solo el dueño de la cuenta puede repartir.")
                    .setAllowedAuthenticators(AUT)
                    .build();
                bp.authenticate(info);
            } catch (Exception e) {
                call.reject("No se pudo pedir la huella: " + e.getMessage(), "FALLO");
            }
        });
    }

    @PluginMethod
    public void ajustesSeguridad(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_SECURITY_SETTINGS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { getContext().startActivity(i); } catch (Exception e) {
            Intent j = new Intent(Settings.ACTION_SETTINGS); j.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(j);
        }
        call.resolve();
    }
}
