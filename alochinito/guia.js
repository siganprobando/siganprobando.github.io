// ===== CHINITO GUÍA: sale del logo, camina sobre los platos y explica cada paso con voz =====
(function(){
const Q=new URLSearchParams(location.search);
if(Q.get("kiosco")=="1") return;                       // el autoservicio tiene su propia pantalla
const MESA_G=!!Q.get("mesa");
if(Q.get("guia")=="1"){ try{localStorage.removeItem("guia_off")}catch(e){} }
let OFF=false; try{OFF=localStorage.getItem("guia_off")=="1"}catch(e){}
if(OFF) return;
const CARRO=()=>{ try{ return (typeof carro!="undefined"&&carro)||{}; }catch(e){ return {}; } };
let tecleo=0; document.addEventListener("input",()=>tecleo=Date.now(),true);

// Sin instrucciones en letra: el chinito las dice
const st=document.createElement("style");
st.textContent=`
#pasos,#pasos+*{}
.sin-letra #pasos,.sin-letra .h-pasos{display:none!important}
.sin-letra #pago-box>small{display:none!important}
#guia{position:fixed;left:0;top:0;width:86px;height:122px;z-index:10000;pointer-events:none;transition:left 1.1s linear,top 1.1s linear;will-change:left,top}
#guia.abs{position:absolute}
#guia.rapido{transition:none!important}
#guia .cuerpo{position:absolute;inset:0;pointer-events:auto;cursor:pointer}
#guia .cuerpo img{width:100%;height:100%;object-fit:contain;display:block;transform-origin:50% 100%;
 filter:drop-shadow(0 0 6px rgba(255,214,90,.95)) drop-shadow(0 0 16px rgba(255,150,40,.55));animation:gFlota 2.6s ease-in-out infinite}
#guia .holo{position:absolute;inset:0;pointer-events:none;-webkit-mask:url(chinito.png) center/contain no-repeat;mask:url(chinito.png) center/contain no-repeat;
 background:repeating-linear-gradient(0deg,rgba(255,240,180,.22) 0 2px,transparent 2px 5px);background-size:100% 10px;animation:gScan 1.2s linear infinite;mix-blend-mode:screen}
#guia .piso{position:absolute;left:12%;right:12%;bottom:-6px;height:12px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,90,.75),rgba(255,140,0,.25) 60%,transparent);animation:gPiso 2.6s ease-in-out infinite}
#guia.izq .cuerpo img,#guia.izq .holo{transform:scaleX(-1)}
#guia.camina .cuerpo img{animation:gPaso .32s ease-in-out infinite}
#guia.izq.camina .cuerpo img{animation:gPasoI .32s ease-in-out infinite}
#guia.habla .cuerpo{animation:gHabla .45s ease-in-out infinite}
#guia.salta .cuerpo{animation:gSalto .9s cubic-bezier(.3,.6,.4,1)}
#guia .glob{position:absolute;bottom:62px;width:max-content;max-width:min(230px,62vw);background:#fff8e1;color:#2a1200;border:2.5px solid #ffd23f;border-radius:18px;padding:9px 12px 9px;
 font:700 .95rem/1.25 Poppins,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 18px rgba(255,210,63,.55);pointer-events:auto;cursor:pointer;opacity:0;transform:scale(.6);transform-origin:right bottom;transition:opacity .25s,transform .3s cubic-bezier(.3,1.6,.5,1)}
#guia .glob.ver{opacity:1;transform:scale(1)}
#guia.bajo .glob{bottom:auto;top:4px}#guia.bajo .glob:after{bottom:auto;top:18px}
#guia.der .glob{left:80px;transform-origin:left bottom}#guia:not(.der) .glob{right:80px}
#guia .glob:after{content:"";position:absolute;bottom:14px;width:12px;height:12px;background:#fff8e1;border:2.5px solid #ffd23f;border-width:0 0 2.5px 2.5px;transform:rotate(-135deg)}
#guia:not(.der) .glob:after{right:-8px}#guia.der .glob:after{left:-8px;transform:rotate(45deg)}
#guia .glob .oir{display:inline-block;margin-top:6px;background:#ffd23f;border-radius:999px;padding:3px 10px;font-size:.85rem;animation:gLate 1s ease-in-out infinite}
#guia .ctl{position:absolute;top:-10px;right:-10px;display:flex;gap:4px}
#guia .ctl button{width:26px;height:26px;border-radius:50%;border:2px solid #ffd23f;background:#2a0606;color:#fff;font-size:.8rem;line-height:1;cursor:pointer;padding:0}
.hero-logo.suelta{animation:gSacude .5s ease!important}
@keyframes gFlota{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes gPaso{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-7px) rotate(5deg)}}
@keyframes gPasoI{0%,100%{transform:scaleX(-1) translateY(0) rotate(-5deg)}50%{transform:scaleX(-1) translateY(-7px) rotate(5deg)}}
@keyframes gHabla{0%,100%{transform:scale(1)}50%{transform:scale(1.04,.97)}}
@keyframes gSalto{0%{transform:translateY(0)}35%{transform:translateY(-90px)}100%{transform:translateY(0)}}
@keyframes gScan{to{background-position:0 10px}}
@keyframes gPiso{0%,100%{opacity:.9;transform:scale(1)}50%{opacity:.55;transform:scale(.85)}}
@keyframes gLate{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes gSacude{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg) scale(1.05)}60%{transform:rotate(5deg)}}
@keyframes gEntra{from{opacity:0;transform:scale(.3)}}
@media (prefers-reduced-motion:reduce){#guia,#guia *{animation:none!important;transition:none!important}}
`;
document.head.appendChild(st);
function sinLetra(){ document.body.classList.add("sin-letra");
  const p=document.getElementById("pasos"); if(p&&p.previousElementSibling&&p.previousElementSibling.tagName=="H2") p.previousElementSibling.classList.add("h-pasos"); }
sinLetra();

// ---- Voz ----
let VOZ=null, sonido=true, activo=false, ultimoDicho="";
try{ sonido=localStorage.getItem("guia_mudo")!="1"; }catch(e){}
function elegirVoz(){ const vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[]; const es=vs.filter(v=>/^es/i.test(v.lang));
  VOZ=es.find(v=>/VE/i.test(v.lang))||es.find(v=>/419|US|MX|CO/i.test(v.lang))||es[0]||null; }
if(window.speechSynthesis){ elegirVoz(); speechSynthesis.onvoiceschanged=elegirVoz; }
function decir(t){ ultimoDicho=t; if(!sonido||!activo||!window.speechSynthesis) return;
  try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,"").replace(/\$ ?(\d+)[.,](\d+)/g,"$1 dólares con $2").replace(/\$ ?(\d+)/g,"$1 dólares"));
    u.lang=VOZ?VOZ.lang:"es-ES"; if(VOZ) u.voice=VOZ; u.rate=1.02; u.pitch=1.35;
    u.onstart=()=>G.classList.add("habla"); u.onend=u.onerror=()=>G.classList.remove("habla");
    speechSynthesis.speak(u); }catch(e){} }

// ---- Personaje ----
const W=86,H=122;
const G=document.createElement("div"); G.id="guia";
G.innerHTML=`<div class="glob"></div><div class="cuerpo"><img src="chinito.png?v1" alt="Chinito guía"><div class="holo"></div><div class="piso"></div></div>`;
const glob=G.querySelector(".glob");
let modo="fijo", X=0, Y=0, DX=0, DY=0;
function vp(){ return {w:document.documentElement.clientWidth, h:innerHeight}; }
function poner(x,y,abs,rapido){       // x,y en pantalla (px)
  const v=vp(); x=Math.max(4,Math.min(v.w-W-4,x)); y=Math.max(6,Math.min(v.h-H-6,y));
  if(abs!=(modo=="abs")){ G.classList.add("rapido"); const r=G.getBoundingClientRect();
    G.classList.toggle("abs",abs); modo=abs?"abs":"fijo";
    G.style.left=(r.left+(abs?scrollX:0))+"px"; G.style.top=(r.top+(abs?scrollY:0))+"px"; void G.offsetWidth; G.classList.remove("rapido"); }
  const r0=G.getBoundingClientRect(), dx=x-r0.left, dy=y-r0.top, dist=Math.hypot(dx,dy);
  if(Math.abs(dx)>3) G.classList.toggle("izq",dx<0);
  G.classList.toggle("der", x < Math.min(170,v.w*.42));
  if(rapido||dist<3){ G.classList.add("rapido"); }
  const dur=Math.min(1.6,Math.max(.35,dist/260));
  G.style.transitionDuration=dur+"s";
  if(!rapido&&dist>=3){
    if(Math.abs(dy)>50){ G.classList.remove("salta"); void G.offsetWidth; G.classList.add("salta"); G.style.transitionDuration=".9s"; G.style.transitionTimingFunction="cubic-bezier(.45,0,.55,1)"; setTimeout(()=>G.classList.remove("salta"),950); }
    else { G.style.transitionTimingFunction="linear"; G.classList.add("camina"); clearTimeout(G._c); G._c=setTimeout(()=>G.classList.remove("camina"),dur*1000); }
  }
  G.classList.toggle("bajo",y<110);
  G.style.left=(x+(abs?scrollX:0))+"px"; G.style.top=(y+(abs?scrollY:0))+"px"; X=x;Y=y;DX=x+(abs?scrollX:0);DY=y+(abs?scrollY:0);
  if(rapido||dist<3){ void G.offsetWidth; G.classList.remove("rapido"); }
}
function sobre(el,lado){       // posición para pararse encima de un elemento
  const r=el.getBoundingClientRect(); const x = lado=="izq" ? r.left+8 : lado=="centro" ? r.left+r.width/2-W/2 : r.right-W-8;
  return {x, y:r.top-H+10, r}; }
function hablar(t,oir){ glob.innerHTML=t+(oir&&!activo&&sonido&&window.speechSynthesis?`<br><span class="oir">🔊 Toca y te lo digo</span>`:"")+
   `<span class="ctl"><button type="button" data-g="mudo" aria-label="Sonido">${sonido?"🔊":"🔇"}</button><button type="button" data-g="x" aria-label="Ocultar guía">✕</button></span>`;
  glob.classList.remove("ver"); void glob.offsetWidth; glob.classList.add("ver"); decir(t); }
G.addEventListener("click",e=>{ const b=e.target.closest("[data-g]");
  if(b&&b.dataset.g=="x"){ e.stopPropagation(); try{localStorage.setItem("guia_off","1")}catch(_){} try{speechSynthesis.cancel()}catch(_){} G.remove(); document.body.classList.remove("sin-letra"); parar=true; return; }
  if(b&&b.dataset.g=="mudo"){ e.stopPropagation(); sonido=!sonido; try{localStorage.setItem("guia_mudo",sonido?"0":"1")}catch(_){} if(!sonido){try{speechSynthesis.cancel()}catch(_){}} b.textContent=sonido?"🔊":"🔇"; if(sonido){activo=true;decir(ultimoDicho);} return; }
  activo=true; decir(ultimoDicho); const o=glob.querySelector(".oir"); if(o) o.remove();
  if(estado=="hola"){ const m=document.querySelector("main"); m&&m.scrollIntoView({behavior:"smooth"}); }
});
// La primera vez que el cliente toca la pantalla se activa la voz (los teléfonos lo exigen)
document.addEventListener("pointerdown",e=>{ if(activo||e.target.closest("#guia")) return; activo=true; const o=glob.querySelector(".oir"); if(o) o.remove(); setTimeout(()=>decir(ultimoDicho),250); },true);

// ---- Qué está viendo el cliente ----
const $=id=>document.getElementById(id);
const vis=el=>!!(el&&el.offsetParent!==null&&getComputedStyle(el).display!="none"&&getComputedStyle(el).visibility!="hidden");
const enPantalla=el=>{ if(!el||!el.isConnected) return false; const r=el.getBoundingClientRect(); return r.bottom>90&&r.top<innerHeight-110; };
let tarjeta=null;
function tarjetaVisible(){ const cs=[...document.querySelectorAll("#grid .card")]; const ok=cs.filter(c=>!c.classList.contains("agotado"));
  return (ok.find(enPantalla)||cs.find(enPantalla)||null); }
function leer(){
  const f=$("ficha"); if(f) return {k:"ficha", el:f.querySelector(".fi-cant")||f.querySelector("#fi-ok"), fijo:true, lado:"der",
     t: f.querySelector(".fi-ex") ? "Con el más y el menos eliges cuántos quieres. Si quieres algo extra, toca «Agregar extras». Después toca el botón amarillo." : "Con el más y el menos eliges cuántos quieres. Después toca el botón amarillo para agregarlo a tu pedido."};
  const ex=$("extra"); if(vis(ex)) return {k:"extra", el:ex, fijo:true, t:"¿Le agregas algo? Toca lo que quieras, o la X para seguir."};
  const c=$("carro");
  if(c&&c.classList.contains("open")){
    const pp=$("pago-pedido"), seg=$("seguimiento");
    if(vis(pp)&&$("pp-ref")){ const v=$("pp-ref").value.trim();
      return v.length>=4 ? {k:"pp-env", el:$("pp-env"), fijo:true, t:"¡Eso! Ahora toca «Enviar referencia» para que la caja verifique tu pago."}
        : {k:"pagar", el:$("pp-datos")||$("pp-ref"), fijo:true, t:"Paga en tu banco con estos datos. Toca «Copiar datos» si quieres. Luego escribe aquí abajo el número de referencia. Solo paga a los datos que ves aquí."}; }
    if(vis(seg)){ const a=seg.querySelector(".sg-paso.ahora b"), txt=a?a.textContent.replace(/[^\p{L}\p{N} ,.¡!]/gu,"").trim():"";
      if(/no pudo ser aceptado/i.test(seg.textContent)) return {k:"rech", el:seg, fijo:true, t:"Ay, tu pedido no pudo ser aceptado. Escríbele al negocio para saber qué pasó."};
      if(!Object.keys(CARRO()).some(k=>CARRO()[k]>0)) return {k:"seg:"+txt, el:seg, fijo:true, lado:"der", t:(txt?"Tu pedido: "+txt+". ":"")+"No cierres esta página: aquí te voy diciendo cada paso hasta que llegue."}; }
    const items=Object.keys(CARRO()).filter(k=>CARRO()[k]>0);
    if(!items.length) return {k:"vacio", el:$("carro-items"), fijo:true, t:"Tu pedido está vacío. Cierra con la X y toca un plato."};
    if(!MESA_G&&vis($("datos"))){
      const nom=$("cli-nombre"), tel=$("cli-tel");
      if(!nom.value.trim()) return {k:"nombre", el:nom, fijo:true, t:"Aquí ves lo que vas a pedir. Con más y menos cambias la cantidad. Ahora escribe tu nombre."};
      if(tel.value.replace(/\D/g,"").length<7) return {k:"tel", el:tel, fijo:true, t:"Ahora escribe tu número de teléfono, para llamarte si hace falta."};
      if(!/✅/.test(($("gps-ok")||{}).textContent||"")) return {k:"gps", el:$("gps-btn"), fijo:true, t:"Toca este botón para marcar dónde estás. Si te pregunta, dale «Permitir». Así sé a dónde llevarte la comida y cuánto cuesta el delivery."};
      if(!document.querySelector("#pago-ops .on")) return {k:"pago", el:$("pago-ops"), fijo:true, t:(/Delivery/i.test($("carro-tot").textContent)?"Listo, el delivery ya está sumado al total. ":"")+"Ahora elige cómo vas a pagar."};
      const vu=$("pago-vuelto"); if(vis(vu)&&!vu.value.trim()) return {k:"vuelto", el:vu, fijo:true, t:"Escribe con cuánto vas a pagar, para llevarte el vuelto."};
    }
    return {k:"enviar", el:$("enviar"), fijo:true, t:"¡Perfecto! Toca «Enviar pedido». Si quieres, escribe una nota arriba, por ejemplo: salsa aparte."};
  }
  const bar=$("carro-bar");
  if(bar&&!bar.classList.contains("vacio")){ let sg=null; try{sg=JSON.parse(localStorage.getItem("sg_pedido")||"null")}catch(e){}
    const tiene=Object.keys(CARRO()).some(k=>CARRO()[k]>0);
    return {k:"bar"+(tiene?"1":"0"), el:bar, fijo:true, lado:"izq", t: tiene ? "¡Agregado! Puedes elegir más platos. Cuando termines, toca aquí abajo para ver tu pedido." : "Toca aquí abajo para ver cómo va tu pedido."}; }
  const tj=tarjetaVisible();
  if(tj) return {k:"platos", el:tj, fijo:false, t:"¡Hola! Soy el Chinito. Toca el plato que quieras para verlo y agregarlo a tu pedido."};
  const lg=document.querySelector(".hero-logo");
  if(lg&&enPantalla(lg)) return {k:"hola", el:lg, fijo:false, lado:"centro", t:"¡Hola! Soy el Chinito. Te enseño a pedir. Baja al menú y te muestro."};
  return {k:"platos", el:document.querySelector("#grid .card"), fijo:false, t:"Toca el plato que quieras."};
}

let estado="", parar=false, ultimoEl=null, inicio=false;
function seguirObjetivo(s,rapido){
  if(!s.el||!s.el.isConnected) return;
  let p=sobre(s.el,s.lado);
  if(s.k=="hola"){ p.y=s.el.getBoundingClientRect().bottom-H-2; }
  if(s.k=="platos"){ // camina encima de la tarjeta
    p.y=s.el.getBoundingClientRect().top-H+14; }
  if(s.fijo&&s.el.closest&&s.el.closest(".hoja,.fi-hoja")){ const r=s.el.getBoundingClientRect(); if(r.top<70||r.bottom>innerHeight-20){ s.el.scrollIntoView({block:"center",behavior:"smooth"}); setTimeout(()=>seguirObjetivo(s,false),450); return; } }
  poner(p.x,p.y,!s.fijo,rapido);
}
function paseo(c){   // al llegar a los platos: camina por encima de dos o tres tarjetas
  const cs=[...document.querySelectorAll("#grid .card")].filter(enPantalla).slice(0,3); if(cs.length<2) return;
  let i=1; const t=setInterval(()=>{ if(estado!="platos"||parar||!cs.every(c=>c.isConnected)){clearInterval(t);return;} const el=cs[i%cs.length]; tarjeta=el; seguirObjetivo({k:"platos",el,fijo:false},false); i++; if(i>cs.length){clearInterval(t); setTimeout(()=>{ if(estado=="platos"&&cs[0].isConnected){ tarjeta=cs[0]; seguirObjetivo({k:"platos",el:cs[0],fijo:false},false);} },1300);} },1400);
}
const DBG=Q.get("debug")=="1"; let dbg=null, lastErr="";
function tickSeguro(){ try{ tick(); }catch(e){ lastErr=e.message; }
  if(DBG){ if(!dbg){dbg=document.createElement("div");dbg.style.cssText="position:fixed;left:0;bottom:0;z-index:10001;background:#000;color:#0f0;font:11px monospace;padding:4px;max-width:100vw;white-space:pre-wrap";document.body.appendChild(dbg);}
    const r=ultimoEl&&ultimoEl.getBoundingClientRect?ultimoEl.getBoundingClientRect():null, g=G.getBoundingClientRect();
    dbg.textContent="estado="+estado+" modo="+modo+" X,Y="+Math.round(X)+","+Math.round(Y)+" DX,DY="+Math.round(DX)+","+Math.round(DY)+" sY="+Math.round(scrollY)+"\nel="+(ultimoEl?(ultimoEl.className||ultimoEl.id)+" conn="+ultimoEl.isConnected:"-")+" r="+(r?[r.left,r.top,r.right,r.bottom].map(Math.round):"-")+"\nG="+[g.left,g.top].map(Math.round)+" css="+G.style.left+","+G.style.top+" err="+lastErr; } }
function tick(){
  if(parar) return;
  if(!document.querySelector("#grid .card")) return;          // espera a que cargue el menú
  if(!inicio){ inicio=true; arrancar(); return; }
  if(Date.now()-tecleo<2500) return;     // no interrumpe mientras escribe
  const s=leer();
  if(s.k=="platos"&&enPantalla(tarjeta)&&estado=="platos") s.el=tarjeta;
  if(s.k!=estado){ const antes=estado; estado=s.k; ultimoEl=s.el; if(s.k=="platos") tarjeta=s.el; seguirObjetivo(s,false); hablar(s.t,true);
    if(s.k=="platos"&&(antes=="hola"||antes=="")) setTimeout(()=>paseo(),1000); }
  else if(s.el!==ultimoEl){ ultimoEl=s.el; if(s.k=="platos") tarjeta=s.el; seguirObjetivo(s,false); }
  else if(s.el){ const r=s.el.getBoundingClientRect(); let p=sobre(s.el,s.lado); if(s.k=="platos") p.y=r.top-H+14; if(s.k=="hola") p.y=r.bottom-H-2;
    const v=vp(); const px=Math.max(4,Math.min(v.w-W-4,p.x)), py=Math.max(6,Math.min(v.h-H-6,p.y));
    const ox=s.fijo?X:DX-scrollX, oy=s.fijo?Y:DY-scrollY;
    if(Math.abs(px-ox)>6||Math.abs(py-oy)>6) seguirObjetivo(s,false); }
}
function arrancar(){   // sale del logo
  document.body.appendChild(G);
  const lg=document.querySelector(".hero-logo");
  if(lg&&enPantalla(lg)){ const r=lg.getBoundingClientRect(); poner(r.left+r.width/2-W/2, r.top+r.height/2-H/2, true, true);
    G.style.animation="gEntra .5s cubic-bezier(.3,1.6,.5,1)"; lg.classList.add("suelta"); setTimeout(()=>lg.classList.remove("suelta"),600);
    setTimeout(()=>{ const s=leer(); estado=s.k; ultimoEl=s.el; if(s.k=="platos") tarjeta=s.el; seguirObjetivo(s,false); hablar(s.t,true); if(s.k=="platos") setTimeout(paseo,1000); },650);
  } else { const s=leer(); estado=s.k; ultimoEl=s.el; poner(vp().w-W-10, vp().h-H-90, false, true); setTimeout(()=>{ seguirObjetivo(s,false); hablar(s.t,true); },100); }
}
// Avisos de error en letra: el chinito también los dice
const av=document.getElementById("aviso");
if(av) new MutationObserver(()=>{ if(parar||!inicio) return; const t=av.textContent.trim(); if(/^⚠️/.test(t)&&av.style.display!="none"){ glob.innerHTML=t.replace(/^⚠️\s*/,""); glob.classList.add("ver"); decir(t.replace(/^⚠️\s*/,"")); setTimeout(()=>{ if(estado){ const s=leer(); hablar(s.t,false); try{speechSynthesis.cancel()}catch(e){} } },4200); } }).observe(av,{childList:true,characterData:true,subtree:true});
let scT=null;
addEventListener("scroll",()=>{ clearTimeout(scT); scT=setTimeout(tickSeguro,220); },{passive:true});
document.addEventListener("scroll",e=>{ if(e.target&&e.target.closest&&e.target.closest(".hoja,.fi-hoja")){ clearTimeout(scT); scT=setTimeout(tickSeguro,120);} },true);
addEventListener("resize",()=>setTimeout(tickSeguro,200));
setInterval(tickSeguro,600);
})();
