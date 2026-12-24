// ===== CHINITO GUÍA (personaje 3D nítido con voz, sin letras) =====
// Un chinito pequeño queda parado a un lado. En cada ventana nueva aparece su holograma en 3D y explica con voz
// lo que hay que hacer (una sola vez por paso). Para volver a escucharlo, se toca al chinito.
(function(){
const Q=new URLSearchParams(location.search);
if(Q.get("kiosco")=="1"||Q.get("caja")=="1") return;
const MESA_G=!!Q.get("mesa");
if(Q.get("guia")=="1"){ try{localStorage.removeItem("guia_off");localStorage.removeItem("guia_oidos")}catch(e){} }
let OFF=false; try{OFF=localStorage.getItem("guia_off")=="1"}catch(e){}
if(OFF) return;
const CARRO=()=>{ try{ return (typeof carro!="undefined"&&carro)||{}; }catch(e){ return {}; } };
const V="?v15";
const st=document.createElement("style");
st.textContent=`
.sin-letra #pasos,.sin-letra .h-pasos{display:none!important}
.sin-letra #pago-box>small{display:none!important}
#chin{position:fixed;left:4px;bottom:92px;width:42px;height:85px;z-index:10000;cursor:pointer;-webkit-tap-highlight-color:transparent;border:0;background:none;padding:0}
#chin img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6));animation:chFlota 2.4s ease-in-out infinite;transform-origin:50% 100%}
#chin:before{content:"";position:absolute;left:50%;bottom:-6px;width:64px;height:16px;margin-left:-32px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.45),transparent);animation:chBase 1.6s ease-in-out infinite}
#chin.llama:after{content:"";position:absolute;inset:-10px -8px -4px;border-radius:50%;border:3px solid rgba(255,214,90,.9);animation:chOnda 1.3s ease-out infinite}
#chin{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#chin.arrastra img{animation:none;transform:scale(1.25);filter:drop-shadow(0 10px 16px rgba(0,0,0,.7))}
#holo3.der .fig img{transform:scaleX(-1)}
#chin.oculto{opacity:0;pointer-events:none}
#chin.sale img{animation:none}
#holo3{position:fixed;left:0;bottom:92px;width:min(52vw,210px);height:min(50vh,400px);z-index:10001;pointer-events:none;display:none}
#holo3.on{display:block;pointer-events:auto}
#holo3 .fig{position:absolute;inset:0 0 14px 4px;transform-origin:15% 100%;animation:hEntra .45s cubic-bezier(.2,1.3,.4,1)}
#holo3 .fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:0 100%;filter:drop-shadow(0 8px 14px rgba(0,0,0,.55))}
#holo3 .fig img.b{visibility:hidden}
#holo3.boca .fig img.a{visibility:hidden}#holo3.boca .fig img.b{visibility:visible}
#holo3.habla .fig{animation:hEntra .45s cubic-bezier(.2,1.3,.4,1),hHabla 1.8s ease-in-out .45s infinite}
#holo3 .piso{position:absolute;left:6px;bottom:4px;width:min(40vw,150px);height:18px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.45),transparent)}
#holo3.cierra .fig{animation:hSale .3s ease-in forwards}
@keyframes chFlota{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes chBase{0%,100%{opacity:.95;transform:scale(1)}50%{opacity:.55;transform:scale(.88)}}
@keyframes chOnda{from{opacity:.9;transform:scale(.8)}to{opacity:0;transform:scale(1.35)}}
@keyframes hEntra{0%{opacity:0;transform:scale(.25) translateY(30%)}70%{opacity:1;transform:scale(1.04)}100%{transform:none}}
@keyframes hSale{to{opacity:0;transform:scale(.25) translateY(30%)}}
@keyframes hHabla{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-1.5deg) translateY(-3px)}75%{transform:rotate(1.5deg) translateY(-2px)}}
#chin .ch-tip{position:absolute;bottom:100%;left:0;margin-bottom:8px;white-space:nowrap;background:#ffd23f;color:#3a0507;font:800 .78rem/1.15 Poppins,system-ui,sans-serif;padding:6px 9px;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,.45);animation:chTip 1.1s ease-in-out infinite;pointer-events:none;text-align:left}
#chin .ch-tip:after{content:"";position:absolute;top:100%;left:14px;border:7px solid transparent;border-top-color:#ffd23f}
#chin.der .ch-tip{left:auto;right:0;text-align:right}#chin.der .ch-tip:after{left:auto;right:14px}
#chin.usado .ch-tip{display:none}
#chin .ch-soy{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:4px;white-space:nowrap;background:#ffd23f;color:#3a0507;font:800 .68rem/1 Poppins,system-ui,sans-serif;padding:4px 7px;border-radius:10px;box-shadow:0 3px 8px rgba(0,0,0,.45);pointer-events:none}
#chin.usado .ch-soy{display:block}
#holo3 .soy3{position:absolute;top:-6px;left:8px;z-index:2;white-space:nowrap;background:#ffd23f;color:#3a0507;font:800 .95rem/1 Poppins,system-ui,sans-serif;padding:7px 11px;border-radius:14px;box-shadow:0 4px 12px rgba(0,0,0,.5)}
#holo3.der .soy3{left:auto;right:8px}
@keyframes chTip{0%,100%{opacity:1;transform:translateY(0) scale(1)}50%{opacity:.55;transform:translateY(-4px) scale(1.05)}}
@media (prefers-reduced-motion:reduce){#chin *,#holo3 *{animation:none!important}}
`;
document.head.appendChild(st);
document.body.classList.add("sin-letra");
{ const p=document.getElementById("pasos"); if(p&&p.previousElementSibling&&p.previousElementSibling.tagName=="H2") p.previousElementSibling.classList.add("h-pasos"); }

// Precarga de imágenes
[0,1].forEach(i=>{ const im=new Image(); im.src="chinito3d-"+i+".webp"+V; });

const C=document.createElement("button"); C.id="chin"; C.type="button"; C.setAttribute("aria-label","Chinito: toca para que te explique");
C.innerHTML=`<span class="ch-tip">👋 Soy tu guía<br>¡Tócame!</span><span class="ch-soy">Soy tu guía</span><img src="chinito3d-mini.webp${V}" alt="">`;
C.classList.add("llama");
setInterval(()=>{ const r=C.getBoundingClientRect(); C.classList.toggle("der", r.left+r.width/2>innerWidth/2); },700);
C.addEventListener("click",()=>C.classList.add("usado"));
const H=document.createElement("div"); H.id="holo3";
H.innerHTML=`<div class="soy3">👋 Soy tu guía</div><div class="piso"></div><div class="fig"><img class="a" src="chinito3d-0.webp${V}" alt=""><img class="b" src="chinito3d-1.webp${V}" alt=""></div>`;

// ---- Audio con boca al ritmo de la voz ----
const A=new Audio(); A.preload="auto"; let AC=null, AN=null, BUF=null, raf=0, activo=false;
function conectar(){ if(AC) return; try{ AC=new (window.AudioContext||window.webkitAudioContext)(); const src=AC.createMediaElementSource(A); AN=AC.createAnalyser(); AN.fftSize=512; BUF=new Uint8Array(AN.fftSize); src.connect(AN); AN.connect(AC.destination); }catch(e){ AC=null; } }
function boca(){ let abierta=false;
  if(AN){ AN.getByteTimeDomainData(BUF); let s=0; for(let i=0;i<BUF.length;i++){ const v=(BUF[i]-128)/128; s+=v*v; } abierta=Math.sqrt(s/BUF.length)>0.045; }
  else abierta=(Math.floor(performance.now()/130)%2)==0;
  H.classList.toggle("boca",abierta&&!A.paused); raf=requestAnimationFrame(boca); }
function cerrar(){ cancelAnimationFrame(raf); H.classList.remove("boca"); if(!H.classList.contains("on")) return;
  H.classList.remove("habla"); H.classList.add("cierra"); setTimeout(()=>{ H.classList.remove("on","cierra"); C.classList.remove("oculto"); },360); }
// Cola de audios (negocio cerrado: saludo + día + hora + despedida, 2026-12-22)
let COLA=[];
function sigue(){ if(!COLA.length) return false; A.src="voz/"+COLA.shift()+".mp3"+V; A.currentTime=0; const p=A.play(); if(p&&p.catch) p.catch(()=>{}); return true; }
A.onended=()=>{ if(!sigue()) setTimeout(cerrar,250); }; A.onerror=()=>{ if(!sigue()) cerrar(); };
// "Abrimos mañana a las 9:00 am" → ["c-ini","d-manana","h-0900","c-fin"]
function clipsCerrado(){ let f=""; try{ f=String((typeof NEG!="undefined"&&NEG&&NEG.abreFrase)||""); }catch(e){}
  const d=/\bhoy\b/i.test(f)?"d-hoy":/mañana/i.test(f)?"d-manana":(f.match(/en (\d) días/)||[])[1]?"d-"+f.match(/en (\d) días/)[1]:"";
  const m=f.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i); let h="";
  if(m){ let H=+m[1]%12+(/pm/i.test(m[3])?12:0), M=+m[2]; if(M===0||M===30) h="h-"+String(H).padStart(2,"0")+String(M).padStart(2,"0"); }
  return d&&h ? ["c-ini",d,h,"c-fin"] : ["c-ini","c-gen","c-fin"]; }
function holograma(clip){
  if(!clip) return; try{ A.pause(); }catch(e){}
  { const ho=document.querySelector("#ficha .fi-hoja")||document.querySelector("#carro.open .hoja"); H.style.bottom=H.style.height="";
    if(ho){ const top=ho.getBoundingClientRect().top;
      if(top>200){ H.style.bottom=(innerHeight-top-6)+"px"; H.style.height=Math.min(top-60,innerHeight*.42)+"px"; }
      else H.style.height=Math.round(innerHeight*.24)+"px"; } }
  { const r=C.getBoundingClientRect(), der=r.left+r.width/2>innerWidth/2; H.style.left=der?"auto":""; H.style.right=der?"0":""; H.classList.toggle("der",der);
    if(C.style.top&&!H.style.height){ H.style.bottom=Math.max(10,innerHeight-r.bottom)+"px"; } }
  H.classList.remove("cierra","habla"); H.classList.add("on"); setTimeout(()=>H.classList.add("habla"),450); C.classList.remove("llama");
  const f=H.querySelector(".fig"); f.style.animation="none"; void f.offsetWidth; f.style.animation="";
  conectar(); try{ AC&&AC.resume&&AC.resume(); }catch(e){}
  COLA = clip=="cerrado" ? clipsCerrado() : [clip];
  A.src="voz/"+COLA.shift()+".mp3"+V; A.currentTime=0;
  const p=A.play(); if(p&&p.catch) p.catch(()=>{ PEND=clip; C.classList.add("llama"); cerrar(); });
  cancelAnimationFrame(raf); boca();
  marcar(clip);
}
// Tocar al chinito mientras habla lo pausa; tocarlo otra vez sigue hablando (David 2026-12-16)
let PEND="", TPAUSA=0;
function pausar(){ try{A.pause()}catch(e){} H.classList.remove("habla","boca"); clearTimeout(TPAUSA); TPAUSA=setTimeout(cerrar,15000); }
function seguir(){ clearTimeout(TPAUSA); if(!H.classList.contains("on")){ H.classList.remove("cierra"); H.classList.add("on"); }
  H.classList.add("habla"); try{AC&&AC.resume()}catch(e){} const p=A.play(); if(p&&p.catch) p.catch(()=>{}); cancelAnimationFrame(raf); boca(); }
// Tocar al chinito mientras habla: se calla y se guarda (David 2026-12-17)
function guardar(){ clearTimeout(TPAUSA); COLA=[]; try{A.pause(); A.currentTime=0;}catch(e){} cerrar(); }
H.addEventListener("click",e=>{ e.stopPropagation(); guardar(); });

// Pasos ya escuchados (una vez por paso; luego solo al tocar al chinito)
let OIDOS={}; try{ OIDOS=JSON.parse(localStorage.getItem("guia_oidos")||"{}")||{}; }catch(e){}
function marcar(c){ OIDOS[c]=1; try{localStorage.setItem("guia_oidos",JSON.stringify(OIDOS))}catch(e){} }

// ---- Qué ventana está viendo el cliente ----
const $=id=>document.getElementById(id);
const vis=el=>!!(el&&el.offsetParent!==null&&getComputedStyle(el).display!="none"&&getComputedStyle(el).visibility!="hidden");
function leer(){
  try{ if(typeof negCerrado=="function"&&negCerrado()) return "cerrado"; }catch(e){}   // negocio cerrado: avisa y dice cuándo abre
  if($("ficha")) return "ficha";
  if(vis($("extra"))) return "extra";
  const c=$("carro");
  if(c&&c.classList.contains("open")){
    const pp=$("pago-pedido"), seg=$("seguimiento"), items=Object.keys(CARRO()).filter(k=>CARRO()[k]>0);
    if(vis(pp)&&$("pp-ref")) return $("pp-ref").value.trim().length>=4 ? "ppenv" : "pagar";
    if(vis(seg)){ if(/no pudo ser aceptado|fue cancelado/i.test(seg.textContent)) return "rech"; if(!items.length) return "seg"; }
    if(!items.length) return "vacio";
    if(!MESA_G&&vis($("datos"))){
      let ret=false; try{ ret=(typeof RETIRO!="undefined")&&RETIRO; }catch(e){}
      return ret?"recoger":"nombre";   // explicación completa del carrito; con «Recoger en el local» su propia secuencia (2026-12-22)
    }
    return "enviar";
  }
  const bar=$("carro-bar");
  if(bar&&!bar.classList.contains("vacio")) return Object.keys(CARRO()).some(k=>CARRO()[k]>0) ? "bar1" : "bar0";
  return "platos";
}
let paso="", inicio=false, tecleo=0, tocado=false;
document.addEventListener("input",()=>tecleo=Date.now(),true);
C.addEventListener("click",e=>{ e.stopPropagation(); if(C._movido){ C._movido=false; return; } tocado=true;
  const k=leer(); if(A.paused&&A.currentTime>0&&!A.ended&&(A.src.indexOf("voz/"+k+".mp3")>=0||(k=="cerrado"&&/voz\/(c-|d-|h-)/.test(A.src)))){ seguir(); return; } holograma(k); });
// Mantener presionado al chinito y arrastrarlo a cualquier parte; se recuerda dónde quedó
(function(){ let t=null, on=false, ox=0, oy=0;
  function pon(x,y){ const w=C.offsetWidth||42, h=C.offsetHeight||85; x=Math.max(0,Math.min(innerWidth-w,x)); y=Math.max(0,Math.min(innerHeight-h,y));
    C.style.left=x+"px"; C.style.top=y+"px"; C.style.bottom="auto"; }
  try{ const p=JSON.parse(localStorage.getItem("chin_pos")||"null"); if(p) setTimeout(()=>pon(p.x*innerWidth,p.y*innerHeight),0); }catch(e){}
  C.addEventListener("pointerdown",e=>{ const r=C.getBoundingClientRect(); ox=e.clientX-r.left; oy=e.clientY-r.top;
    t=setTimeout(()=>{ on=true; C.classList.add("arrastra"); try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}; try{C.setPointerCapture(e.pointerId)}catch(_){}; },380); });
  C.addEventListener("pointermove",e=>{ if(!on) return; e.preventDefault(); pon(e.clientX-ox,e.clientY-oy); });
  const fin=()=>{ clearTimeout(t); if(on){ on=false; C._movido=true; C.classList.remove("arrastra"); const r=C.getBoundingClientRect();
    try{localStorage.setItem("chin_pos",JSON.stringify({x:r.left/innerWidth,y:r.top/innerHeight}))}catch(_){}; setTimeout(()=>C._movido=false,400); } };
  C.addEventListener("pointerup",fin); C.addEventListener("pointercancel",fin);
  C.addEventListener("contextmenu",e=>e.preventDefault());
})();
// Los teléfonos solo dejan sonar la voz después del primer toque: ahí sale el holograma del paso actual
document.addEventListener("pointerdown",e=>{ if(tocado||e.target.closest("#chin,#holo3")) return; tocado=true; conectar(); try{AC&&AC.resume()}catch(_){}
  setTimeout(()=>{ const k=leer(); if(!H.classList.contains("on")){ PEND=""; paso=k; holograma(k); } },500); },true);
function tick(){
  if(!document.querySelector("#grid .card")) return;
  if(!inicio){ inicio=true; arrancar(); return; }
  if(Date.now()-tecleo<2200) return;
  const k=leer(); if(k==paso) return; paso=k;
  holograma(k);   // cada ventana empieza hablando sola (David 2026-12-16)
}
function arrancar(){   // el chinito sale del logo y se para a un lado
  document.body.appendChild(H); document.body.appendChild(C);
  paso=leer(); C.classList.add("llama");
  // Al abrir la pantalla habla solo; si el teléfono no deja sonar sin toque, habla con el primer toque
  setTimeout(()=>{ if(!H.classList.contains("on")) holograma(paso); },1300);
  const lg=document.querySelector(".hero-logo"); if(!lg||!C.animate) return;
  const r=lg.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
  const c=C.getBoundingClientRect(), dx=r.left+r.width/2-(c.left+c.width/2), dy=r.top+r.height/2-(c.top+c.height/2);
  C.classList.add("sale");
  C.animate([{transform:`translate(${dx}px,${dy}px) scale(.6)`,opacity:0},{transform:`translate(${dx*.5}px,${dy*.5-120}px) scale(1.3)`,opacity:1,offset:.45},{transform:"translate(0,0) scale(1)"}],{duration:1100,easing:"cubic-bezier(.3,.7,.4,1)"}).onfinish=()=>C.classList.remove("sale");
  try{ lg.animate([{transform:"rotate(0)"},{transform:"rotate(-6deg) scale(1.05)"},{transform:"rotate(5deg)"},{transform:"rotate(0)"}],{duration:500}); }catch(e){}
}
setInterval(tick,600);
})();
