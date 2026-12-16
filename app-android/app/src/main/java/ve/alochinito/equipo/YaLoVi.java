package ve.alochinito.equipo;

import android.content.*;

public class YaLoVi extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    Avisos.parar(c);
    if (MainActivity.yo != null) MainActivity.yo.js("window.LCTONO&&LCTONO.parar()");
  }
}
