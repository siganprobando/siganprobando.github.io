package ve.alochinito.equipo;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;

public class MainActivity extends Activity {
  static final String BASE = "https://siganprobando.github.io/alochinito/";
  static final String ELEGIR = "file:///android_asset/elegir.html";
  static MainActivity yo;
  static volatile boolean visible;
  WebView web;
  SharedPreferences pref;
  ValueCallback<Uri[]> archivoCb;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    yo = this;
    pref = getSharedPreferences("app", MODE_PRIVATE);
    Avisos.canales(this);
    web = new WebView(this);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setCacheMode(WebSettings.LOAD_NO_CACHE);
    s.setGeolocationEnabled(true);
    s.setUserAgentString(s.getUserAgentString() + " AloChinitoApp");
    CookieManager.getInstance().setAcceptCookie(true);
    web.addJavascriptInterface(new Puente(), "AloApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (u.startsWith(BASE) || u.startsWith("file:///android_asset/") || u.startsWith("https://script.google.com") || u.startsWith("https://script.googleusercontent.com") || u.startsWith("https://accounts.google.com")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) {}
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
        if (Build.VERSION.SDK_INT < 23 || checkSelfPermission("android.permission.ACCESS_FINE_LOCATION") == 0 || checkSelfPermission("android.permission.ACCESS_COARSE_LOCATION") == 0) { cb.invoke(origin, true, false); return; }
        geoOrigen = origin; geoCb = cb;
        requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION"}, 9);
      }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (archivoCb != null) archivoCb.onReceiveValue(null);
        archivoCb = cb;
        try { startActivityForResult(p.createIntent(), 7); } catch (Exception e) { archivoCb = null; return false; }
        return true;
      }
    });
    web.setDownloadListener((url, ua, cd, mime, len) -> {
      try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) {}
    });
    /* Con cada versión nueva de la app se borra la copia vieja de las pantallas */
    try { int v = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
      if (pref.getInt("ver", 0) != v) { web.clearCache(true); pref.edit().putInt("ver", v).apply(); } } catch (Exception e) {}
    abrir(BuildConfig.RUTA);   /* cada app abre siempre su propia pantalla */
    pedirPermisos();
  }

  void abrir(String ruta) {
    pref.edit().putString("ruta", ruta).apply();
    if (ruta.startsWith("tv")) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    Intent i = new Intent(this, Atento.class).putExtra("ruta", ruta);
    if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
    web.loadUrl(BASE + ruta + (ruta.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis());
  }

  void elegirOtra() {
    pref.edit().remove("ruta").remove("s_url").remove("s_rol").remove("s_vistos").apply();
    stopService(new Intent(this, Atento.class));
    Avisos.parar(this);
    web.loadUrl(ELEGIR);
  }

  void pedirPermisos() {
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0)
      requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 3);
    if (Build.VERSION.SDK_INT >= 23 && !pref.getBoolean("bateria", false)) {
      pref.edit().putBoolean("bateria", true).apply();
      PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
      if (!pm.isIgnoringBatteryOptimizations(getPackageName())) {
        try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (Exception e) {}
      }
    }
  }

  @Override public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
    super.onRequestPermissionsResult(req, perms, res);
    if (req == 9 && geoCb != null) {
      boolean ok = false; for (int r : res) if (r == 0) ok = true;
      geoCb.invoke(geoOrigen, ok, false); geoCb = null;
    }
  }

  GeolocationPermissions.Callback geoCb; String geoOrigen;

  void js(final String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }

  @Override protected void onActivityResult(int req, int res, Intent data) {
    if (req == 7 && archivoCb != null) { archivoCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data)); archivoCb = null; return; }
    super.onActivityResult(req, res, data);
  }

  @Override public void onBackPressed() {
    if (web.canGoBack()) { web.goBack(); return; }
    if (web.getUrl() != null && web.getUrl().startsWith(ELEGIR)) { moveTaskToBack(true); return; }
    moveTaskToBack(true);   /* sigue atento en segundo plano */
  }

  /* No se pausa el WebView en onPause: así sigue revisando pedidos y puede sonar */
  @Override protected void onResume() { super.onResume(); visible = true; }
  @Override protected void onPause() { visible = false; super.onPause(); web.onResume(); web.resumeTimers(); }
  @Override protected void onStop() { visible = false; super.onStop(); web.onResume(); web.resumeTimers(); }
  @Override protected void onDestroy() { if (yo == this) yo = null; super.onDestroy(); }

  class Puente {
    @JavascriptInterface public boolean esApp() { return true; }
    @JavascriptInterface public void elegir(String ruta) { runOnUiThread(() -> abrir(BuildConfig.RUTA)); }
    @JavascriptInterface public void cambiar() { runOnUiThread(MainActivity.this::elegirOtra); }
    @JavascriptInterface public void alerta(String texto) { Avisos.alerta(MainActivity.this, texto); }
    @JavascriptInterface public void parar() { Avisos.parar(MainActivity.this); }
    /* La página le pasa a la app cómo pedir la lista y qué pedidos ya vio */
    @JavascriptInterface public void sondeo(String url, String rol, String vistos) {
      pref.edit().putString("s_url", url).putString("s_rol", rol).putString("s_vistos", vistos).apply();
    }
  }
}
