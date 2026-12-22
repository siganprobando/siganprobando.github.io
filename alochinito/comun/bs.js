// Aló Chinito · Bolívares con la tasa oficial BCV del día (2026-12-21).
// Misma fuente que el menú del cliente: https://ve.dolarapi.com/v1/dolares/oficial (campo "promedio" = tasa BCV).
// Se pide al abrir, cada 10 minutos y al volver a la pantalla; se guarda en el teléfono (localStorage "cat_tasa_bcv",
// la misma clave que usa el menú). Respaldo: la "Tasa" de la pestaña Config (si existe). Si no hay tasa: solo $.
// Uso: LCBS.pill(19.3) -> '<span class="bs-pill">Bs 18.284,87</span>' (o "" sin tasa) · LCBS.txt(19.3) -> " (Bs 18.284,87)"
(function(){
  if(window.LCBS) return;
  const API="https://ve.dolarapi.com/v1/dolares/oficial", K="cat_tasa_bcv", VIEJA=4*24*3600e3; // caché sirve máx. 4 días
  let T=0, F="", G=0, FIJA=0; const fns=[];
  try{ const c=JSON.parse(localStorage.getItem(K)||"null"); if(c&&c.v>0&&(!c.g||Date.now()-c.g<VIEJA)){ T=+c.v; F=c.f||""; G=c.g||0; } }catch(e){}
  const num=v=>{ if(typeof v=="number") return v; const s=String(v==null?"":v).replace(/[^\d.,-]/g,""); if(!s) return NaN;
    // "1.234,56" -> 1234.56 · "19.30" -> 19.3 · "19,3" -> 19.3
    return parseFloat(/,\d{1,2}$/.test(s)?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"")); };
  const ve=n=>{ const neg=n<0, x=Math.round(Math.abs(n)*100)/100, e=Math.floor(x), d=Math.round((x-e)*100);
    return (neg?"-":"")+String(e).replace(/\B(?=(\d{3})+(?!\d))/g,".")+","+String(d).padStart(2,"0"); };
  const tasa=()=>T||FIJA;
  function bs(usd){ const t=tasa(), n=num(usd); if(!t||!isFinite(n)) return ""; return "Bs "+ve(n*t); }
  function pill(usd){ const b=bs(usd); return b?' <span class="bs-pill">'+b+'</span>':""; }
  function txt(usd){ const b=bs(usd); return b?" ("+b+")":""; }
  function fecha(){ if(!F) return ""; const m=String(F).match(/(\d{4})-(\d{2})-(\d{2})/); return m?m[3]+"/"+m[2]+"/"+m[1]:""; }
  function info(){ const t=tasa(); if(!t) return ""; return (T?"Tasa BCV":"Tasa del negocio")+": Bs "+ve(t)+" por $"+(T&&fecha()?" ("+fecha()+")":""); }
  function avisar(){ fns.forEach(f=>{ try{ f(tasa()); }catch(e){} }); }
  function cargar(){ return fetch(API+"?t="+Date.now()).then(r=>r.json()).then(d=>{ const v=Number(d&&d.promedio);
      if(v>0){ const cambio=v!=T; T=v; F=d.fechaActualizacion||""; G=Date.now(); try{ localStorage.setItem(K,JSON.stringify({v:T,f:F,g:G})); }catch(e){} if(cambio) avisar(); } }).catch(()=>{}); }
  function fija(v){ const n=num(v); if(n>0&&n!=FIJA){ FIJA=n; if(!T) avisar(); } }
  // Estilo de la pastilla: fondo crema con letra vino, se lee sobre el rojo oscuro y en blanco (impreso).
  try{ const s=document.createElement("style"); s.textContent=".bs-pill{display:inline-block;background:#ffe9a8;color:#5a1000;border:1px solid #e0b84a;border-radius:999px;padding:1px 9px;margin:0 2px 0 6px;font-weight:700;font-size:.88em;line-height:1.35;white-space:nowrap;vertical-align:middle;text-shadow:none;letter-spacing:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bs-info{display:inline-block;background:#ffe9a8;color:#5a1000;border-radius:8px;padding:3px 10px;font-weight:600;font-size:.85rem;margin:4px 0}";
    (document.head||document.documentElement).appendChild(s); }catch(e){}
  cargar(); setInterval(cargar,10*60*1000);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&Date.now()-G>10*60*1000) cargar(); });
  window.LCBS={bs,pill,txt,info,tasa,fija,cargar,ve,alCambiar:f=>fns.push(f)};
})();
