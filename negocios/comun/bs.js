// Aló Chinito · Bolívares con la tasa oficial BCV (2026-12-21).
// Fuente: https://ve.dolarapi.com/v1/dolares/oficial (campo "promedio" = tasa BCV de hoy). Misma que el menú del cliente.
// Se pide al abrir, cada 10 minutos y al volver a la pantalla; se guarda en el teléfono (localStorage "cat_tasa_bcv",
// la misma clave que usa el menú). Respaldo: la "Tasa" de la pestaña Config (si existe). Si no hay tasa: solo $.
//
// v2 (2026-12-21 noche): cada pedido ya hecho conserva la tasa del día en que se hizo.
//  1) Tasa escrita en la Nota del pedido (" · Tasa: 947.4028", la pone el menú al pedir).
//  2) Si no la tiene (pedidos viejos): tasa BCV histórica de su Fecha (o del día de su ID), de
//     https://ve.dolarapi.com/v1/historicos/dolares/oficial (lista [{fecha:"2026-12-21",promedio:947.4028},…]; sin sábados/domingos:
//     se usa la última fecha anterior). Se guarda en "lc_tasa_hist" y se refresca cada 6 h.
//  3) Si tampoco: la tasa actual.
//  Los precios del menú y lo que aún no se cobra siguen con la tasa actual (bs/pill/txt).
//  Totales que suman pedidos: suma de los Bs de cada pedido con su propia tasa (suma/totalDia).
// Uso: LCBS.pill(19.3) · LCBS.pillDe(19.3,pedido) · LCBS.pillBs(bs) · LCBS.totalDia(usd,"2026-12-21",[{usd,o}]) …
(function(){
  if(window.LCBS) return;
  const API="https://ve.dolarapi.com/v1/dolares/oficial", HIST="https://ve.dolarapi.com/v1/historicos/dolares/oficial",
        K="cat_tasa_bcv", KH="lc_tasa_hist", KP="lc_tasa_ped", VIEJA=4*24*3600e3; // caché de la tasa actual sirve máx. 4 días
  let T=0, F="", G=0, FIJA=0, H={}, HG=0, HF=[]; const fns=[];
  try{ const c=JSON.parse(localStorage.getItem(K)||"null"); if(c&&c.v>0&&(!c.g||Date.now()-c.g<VIEJA)){ T=+c.v; F=c.f||""; G=c.g||0; } }catch(e){}
  try{ const h=JSON.parse(localStorage.getItem(KH)||"null"); if(h&&h.d){ H=h.d; HG=h.g||0; HF=Object.keys(H).sort(); } }catch(e){}
  let P={}; try{ P=JSON.parse(localStorage.getItem(KP)||"{}")||{}; }catch(e){ P={}; }
  const num=v=>{ if(typeof v=="number") return v; const s=String(v==null?"":v).replace(/[^\d.,-]/g,""); if(!s) return NaN;
    // "1.234,56" -> 1234.56 · "19.30" -> 19.3 · "19,3" -> 19.3
    return parseFloat(/,\d{1,2}$/.test(s)?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"")); };
  const ve=n=>{ const neg=n<0, x=Math.round(Math.abs(n)*100)/100, e=Math.floor(x), d=Math.round((x-e)*100);
    return (neg?"-":"")+String(e).replace(/\B(?=(\d{3})+(?!\d))/g,".")+","+String(d).padStart(2,"0"); };
  const tasa=()=>T||FIJA;
  // Fecha de hoy en Caracas (yyyy-mm-dd)
  const ymd=d=>{ try{ return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Caracas",year:"numeric",month:"2-digit",day:"2-digit"}).format(d); }catch(e){ return d.toISOString().slice(0,10); } };
  const hoy=()=>ymd(new Date());
  const dmy=f=>{ const m=String(f||"").match(/(\d{4})-(\d{2})-(\d{2})/); return m?m[3]+"/"+m[2]:""; };
  // Tasa de un día: hoy o después = la actual; antes = la BCV histórica de ese día (o la última anterior).
  function tasaDia(f){ f=String(f||"").slice(0,10); if(!/^\d{4}-\d{2}-\d{2}$/.test(f)||f>=hoy()) return tasa();
    let r=0; for(let i=HF.length-1;i>=0;i--){ if(HF[i]<=f){ r=+H[HF[i]]; break; } } return r||tasa(); }
  // Tasa escrita en la nota del pedido: "… · Tasa: 947.4028 · …"
  function tasaNota(n){ const m=String(n||"").match(/(?:^|·)\s*Tasa:\s*([\d.,]+)/i); if(!m) return 0; const v=num(m[1]); return v>0?v:0; }
  function fechaDe(o){ if(!o) return ""; if(/^\d{4}-\d{2}-\d{2}/.test(String(o.Fecha||o.fecha||""))) return String(o.Fecha||o.fecha).slice(0,10);
    const id=Number(o.ID||o.id); return id>1e12?ymd(new Date(id)):""; }
  function guardarP(){ try{ const ks=Object.keys(P); if(ks.length>600) ks.slice(0,ks.length-400).forEach(k=>delete P[k]); localStorage.setItem(KP,JSON.stringify(P)); }catch(e){} }
  // Recuerda la tasa de los pedidos que este teléfono ya vio (para el cierre, que no trae la nota de cada pedido).
  function recordar(o){ if(!o) return; const t=tasaNota(o.Nota||o.nota); if(!t) return; let c=false; const id=String(o.ID||o.id||""), f=fechaDe(o), n=String(o.Num||o.num||"");
    if(id&&P["i"+id]!=t){ P["i"+id]=t; c=true; } if(f&&n&&P["n"+f+"#"+n]!=t){ P["n"+f+"#"+n]=t; c=true; } if(c) guardarP(); }
  // Tasa de un pedido: la de su nota → la que este teléfono recordó → BCV del día del pedido → la actual.
  function tasaDe(o,fecha){ if(!o) return tasaDia(fecha); const t=tasaNota(o.Nota||o.nota); if(t){ recordar(o); return t; }
    const id=String(o.ID||o.id||""), f=fechaDe(o)||String(fecha||""), n=String(o.Num||o.num||"");
    if(id&&P["i"+id]) return +P["i"+id]; if(f&&n&&P["n"+f+"#"+n]) return +P["n"+f+"#"+n];
    return tasaDia(f); }
  function origenDe(o,fecha){ if(!o) return "dia"; if(tasaNota(o.Nota||o.nota)) return "nota"; const id=String(o.ID||o.id||""), f=fechaDe(o)||String(fecha||""), n=String(o.Num||o.num||"");
    if((id&&P["i"+id])||(f&&n&&P["n"+f+"#"+n])) return "nota"; return f&&f<hoy()?"hist":"hoy"; }
  const fmt=b=>"Bs "+ve(b);
  const pillBs=b=>isFinite(b)&&b?' <span class="bs-pill">'+fmt(b)+'</span>':"";
  const txtBs=b=>isFinite(b)&&b?" ("+fmt(b)+")":"";
  // Con la tasa actual (menú, lo que aún no se cobra)
  function bs(usd){ const t=tasa(), n=num(usd); if(!t||!isFinite(n)) return ""; return fmt(n*t); }
  function pill(usd){ const b=bs(usd); return b?' <span class="bs-pill">'+b+'</span>':""; }
  function txt(usd){ const b=bs(usd); return b?" ("+b+")":""; }
  // Con la tasa de un pedido ya hecho
  function bsN(usd,o,fecha){ const t=tasaDe(o,fecha), n=num(usd); return t&&isFinite(n)?n*t:0; }
  const pillDe=(usd,o,f)=>pillBs(bsN(usd,o,f)), txtDe=(usd,o,f)=>txtBs(bsN(usd,o,f));
  // Suma de varios pedidos, cada uno con su tasa: [{usd, o}] → Bs
  function suma(items){ return (items||[]).reduce((s,x)=>s+bsN(x.usd,x.o,x.f),0); }
  // Total en $ de un día que viene sumado del servidor: los pedidos conocidos con su tasa + el resto con la tasa de ese día.
  function totalDia(usdTotal,fecha,items){ const tot=num(usdTotal); if(!isFinite(tot)||!tasaDia(fecha)) return 0; let u=0, b=0;
    (items||[]).forEach(x=>{ const n=num(x.usd); if(isFinite(n)){ u+=n; b+=bsN(n,x.o,fecha); } }); return b+(tot-u)*tasaDia(fecha); }
  // Texto pequeño para el detalle del pedido en caja
  function infoDe(o,fecha){ const t=tasaDe(o,fecha); if(!t) return ""; const g=origenDe(o,fecha), f=fechaDe(o)||fecha;
    return "Tasa Bs "+ve(t)+(g=="nota"?" (al pedir)":g=="hist"?" (BCV "+dmy(f)+")":T?" (BCV de hoy)":" (del negocio)"); }
  function fecha(){ if(!F) return ""; const m=String(F).match(/(\d{4})-(\d{2})-(\d{2})/); return m?m[3]+"/"+m[2]+"/"+m[1]:""; }
  function info(){ const t=tasa(); if(!t) return ""; return (T?"Tasa BCV":"Tasa del negocio")+": Bs "+ve(t)+" por $"+(T&&fecha()?" ("+fecha()+")":""); }
  function infoDia(f){ if(!f||String(f)>=hoy()) return info(); const t=tasaDia(f); return t?"Tasa BCV del "+dmy(f)+": Bs "+ve(t)+" por $":""; }
  function avisar(){ fns.forEach(f=>{ try{ f(tasa()); }catch(e){} }); }
  function cargar(){ return fetch(API+"?t="+Date.now()).then(r=>r.json()).then(d=>{ const v=Number(d&&d.promedio);
      if(v>0){ const cambio=v!=T; T=v; F=d.fechaActualizacion||""; G=Date.now(); try{ localStorage.setItem(K,JSON.stringify({v:T,f:F,g:G})); }catch(e){} if(cambio) avisar(); } }).catch(()=>{}); }
  function cargarHist(){ if(Date.now()-HG<6*3600e3&&HF.length) return Promise.resolve();
    return fetch(HIST+"?t="+Date.now()).then(r=>r.json()).then(l=>{ if(!Array.isArray(l)) return; const d={};
      l.slice(-150).forEach(x=>{ const v=Number(x&&x.promedio), f=String(x&&x.fecha||""); if(v>0&&/^\d{4}-\d{2}-\d{2}$/.test(f)) d[f]=v; });
      if(!Object.keys(d).length) return; H=d; HG=Date.now(); HF=Object.keys(H).sort(); try{ localStorage.setItem(KH,JSON.stringify({g:HG,d:H})); }catch(e){} avisar(); }).catch(()=>{}); }
  function fija(v){ const n=num(v); if(n>0&&n!=FIJA){ FIJA=n; if(!T) avisar(); } }
  // Estilo de la pastilla: fondo crema con letra vino, se lee sobre el rojo oscuro y en blanco (impreso).
  try{ const s=document.createElement("style"); s.textContent=".bs-pill{display:inline-block;background:#ffe9a8;color:#5a1000;border:1px solid #e0b84a;border-radius:999px;padding:1px 9px;margin:0 2px 0 6px;font-weight:700;font-size:.88em;line-height:1.35;white-space:nowrap;vertical-align:middle;text-shadow:none;letter-spacing:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bs-info{display:inline-block;background:#ffe9a8;color:#5a1000;border-radius:8px;padding:3px 10px;font-weight:600;font-size:.85rem;margin:4px 0}.bs-tasa{font-size:.75em;opacity:.8;margin-top:2px}";
    (document.head||document.documentElement).appendChild(s); }catch(e){}
  if(typeof fetch=="function"){ cargar(); cargarHist(); setInterval(cargar,10*60*1000); }
  try{ document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&Date.now()-G>10*60*1000){ cargar(); cargarHist(); } }); }catch(e){}
  window.LCBS={bs,pill,txt,info,infoDia,infoDe,tasa,tasaDia,tasaDe,tasaNota,recordar,bsN,pillDe,txtDe,pillBs,txtBs,fmt,suma,totalDia,hoy,fija,cargar,cargarHist,ve,
    alCambiar:f=>fns.push(f)};
})();
