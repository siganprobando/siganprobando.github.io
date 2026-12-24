/* Aló Chinito · Código de referido para el Combo Estrella (2026-12-22)
   El precio especial del combo solo se da con un código válido de la Red de Afiliados.
   Código inventado o desactivado: "Código inválido" y el combo queda a precio normal.
   El pedido lleva "Referido: CODIGO" en la Nota; el sistema lo sincroniza con la plataforma de afiliados. */
(function(){
  var Q=new URLSearchParams(location.search);
  if(Q.get("caja")=="1"||Q.get("kiosco")=="1"||Q.get("mesa")) return;
  var EMP=(window.LC&&LC.N)||"alochinito", INFO=null, COD="", CHECK=0;
  (function(){ var r=String(Q.get("ref")||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,""); if(r.length>=4&&r.length<=12){ try{ localStorage.setItem("lc_ref",r); }catch(e){} } })();
  var $=function(id){return document.getElementById(id);};
  function rpc(fn,a){ return window.REF?REF.rpc(fn,a):Promise.reject(); }
  function prod(){ if(!INFO||typeof productos=="undefined") return null; var k=String(INFO.combo).trim().toLowerCase(); return productos.find(function(p){return String(p.nombre).trim().toLowerCase()==k;})||null; }
  function enCarro(){ var p=prod(); return !!(p&&typeof carro!="undefined"&&carro[p.nombre]>0); }
  function precio(aplicar){ var p=prod(); if(!p) return; if(p._normal==null) p._normal=p.precio; p.precio=aplicar?String(INFO.precio_codigo):p._normal; }
  function sync(){ var p=prod(); if(!p) return; if(!p._refDesc){ p._refDesc=1; p.desc=(p.desc?p.desc+" · ":"")+"🎟️ Con código de referido: $"+Number(INFO.precio_codigo).toFixed(2).replace(/\.00$/,""); } precio(!!COD); }
  function guarda(c){ try{ c?localStorage.setItem("lc_ref",c):localStorage.removeItem("lc_ref"); }catch(e){} }
  function caja(){
    var b=$("ref-box"); if(b) return b;
    var d=$("datos"), n=$("cli-nombre"); if(!d||!n) return null;
    var st=document.createElement("style");
    st.textContent="#ref-box{margin:4px 0 10px;padding:12px;border-radius:14px;background:rgba(255,210,63,.12);border:2px dashed rgba(255,210,63,.8)}#ref-box .rf-t{font-weight:800;margin-bottom:6px}#ref-box .rf-f{display:flex;gap:8px}#ref-box input{flex:1;text-transform:uppercase;margin:0}#ref-box button{padding:0 14px;border-radius:12px;border:0;background:#ffd23f;color:#3a0507;font:inherit;font-weight:900}#ref-box .rf-m{margin-top:6px;font-weight:700;font-size:.92rem}#ref-box .rf-ok{color:#7ee07e}#ref-box .rf-no{color:#ff8a80}";
    document.head.appendChild(st);
    b=document.createElement("div"); b.id="ref-box"; b.style.display="none";
    b.innerHTML='<div class="rf-t">🎟️ ¿Tienes código de referido?</div><div class="rf-f"><input id="ref-cod" class="campo" placeholder="Código" autocapitalize="characters" maxlength="12"><button type="button" id="ref-ap">Aplicar</button></div><div class="rf-m" id="ref-m"></div>';
    n.parentNode.insertBefore(b,n);
    $("ref-ap").onclick=function(){ validar($("ref-cod").value,true); };
    $("ref-cod").addEventListener("input",function(){ if(COD&&this.value.trim().toUpperCase()!==COD){ COD=""; precio(false); msg(""); pintarCarro(); } });
    return b;
  }
  function msg(t,ok){ var m=$("ref-m"); if(m){ m.textContent=t; m.className="rf-m "+(ok?"rf-ok":t?"rf-no":""); } }
  function validar(c,avisa){
    c=String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,""); var yo=++CHECK;
    if(!c){ COD=""; precio(false); msg(""); pintarCarro(); return; }
    msg("Revisando…",true);
    rpc("ref_validar",{p_empresa:EMP,p_codigo:c}).then(function(r){ if(yo!==CHECK) return;
      if(r&&r.ok){ COD=r.codigo; guarda(COD); precio(true); msg("✅ Código de "+r.afiliado+": "+INFO.combo+" a $"+Number(INFO.precio_codigo).toFixed(2).replace(/\.00$/,""),true); if(avisa&&window.aviso) aviso("✅ Código aplicado"); }
      else { COD=""; precio(false); msg("❌ Código inválido"); if(avisa&&window.aviso) aviso("❌ Código inválido"); }
      pintarCarro();
    }).catch(function(){ if(yo!==CHECK) return; COD=""; precio(false); msg("⚠️ Sin conexión, no se pudo revisar el código"); pintarCarro(); });
  }
  function mostrar(){ var b=caja(); if(!b) return; var si=!!INFO&&enCarro()&&!(window.MESA);
    b.style.display=si?"block":"none";
    if(si&&!COD&&!$("ref-cod").value){ var g=""; try{ g=localStorage.getItem("lc_ref")||""; }catch(e){} if(g){ $("ref-cod").value=g; validar(g,false); } } }
  function ponerDesc(){ var p=prod(); if(!p||p._refDesc) return; sync(); if(typeof pintar=="function") pintar(); }
  function enganchar(){
    if(typeof pintarCarro!="function"||typeof enviarSistema!="function") return setTimeout(enganchar,300);
    var pc=pintarCarro; window.pintarCarro=function(){ try{ sync(); }catch(e){} var r=pc.apply(this,arguments); try{ mostrar(); }catch(e){} return r; };
    var es=enviarSistema; window.enviarSistema=function(q){
      try{ var p=prod(); if(COD&&p&&String(q.pedido||"").toLowerCase().indexOf(String(p.nombre).toLowerCase())>=0) q.nota=(q.nota?String(q.nota).slice(0,276)+" · ":"")+"Referido: "+COD; }catch(e){}
      return es.apply(this,arguments); };
    setInterval(function(){ if(typeof productos!="undefined"&&productos.length){ var p=prod(); if(p&&!p._refDesc){ ponerDesc(); mostrar(); } } },1000);
  }
  function arrancar(){ rpc("ref_info",{p_empresa:EMP}).then(function(r){ if(r&&r.ok){ INFO=r; enganchar(); } }).catch(function(){}); }
  if(window.REF) arrancar(); else { var s=document.createElement("script"); s.src="../referidos/comun.js?v1"; s.onload=arrancar; document.head.appendChild(s); }
})();
