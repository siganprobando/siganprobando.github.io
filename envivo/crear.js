/* Gift Crear v2: usa la cámara nativa del teléfono (calidad original). Texto, plantillas, filtros y sonido van
   como capas encima del archivo original, sin recomprimir. Todo se guarda en el teléfono del usuario. */
(function(){
var W=window,D=document,$=function(i){return D.getElementById(i)};
/* ---------- ÍCONOS (línea fina, estilo propio) ---------- */
var IC={x:'<path d="M18 6 6 18M6 6l12 12"/>',type:'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',tpl:'<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="9" height="7" rx="1.5"/><rect x="16" y="14" width="5" height="7" rx="1.5"/>',
 fil:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none"/>',music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 video:'<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2.5"/>',camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3.5"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',live:'<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>',
 search:'<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',plus:'<path d="M5 12h14M12 5v14"/>',back:'<path d="m15 18-6-6 6-6"/>',check:'<path d="M20 6 9 17l-5-5"/>',
 vol:'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>',volx:'<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>',
 share:'<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4M12 2v13"/>',edit:'<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
 heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',play:'<path d="m7 4 13 8-13 8V4z" fill="currentColor"/>',
 upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'};
W.ico=function(n,s){return '<svg class="ico" width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(IC[n]||'')+'</svg>'};
var ico=W.ico;
/* ---------- FUENTES ---------- */
if(!$('gfonts')){var lk=D.createElement('link');lk.id='gfonts';lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&family=Playfair+Display:ital,wght@1,600;1,700&display=swap';D.head.appendChild(lk)}
/* ---------- ESTILOS ---------- */
var css=
/* capas (se usan en el editor y en el visor) */
'.gcapa{position:absolute;inset:0;pointer-events:none;overflow:hidden;font-family:Inter,system-ui,-apple-system,Roboto,sans-serif;--u:4px;--c:#fff;color:#fff}'+
'.gtx{position:absolute;left:7%;right:7%;transform:translateY(-50%);text-align:center;font-weight:800;font-size:calc(var(--u)*6.6);line-height:1.18;letter-spacing:-.015em;white-space:pre-wrap;word-break:break-word;color:var(--c);text-shadow:0 calc(var(--u)*.25) calc(var(--u)*1.6) rgba(0,0,0,.42)}'+
'.s-elegante{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:700;letter-spacing:0}'+
'.s-neon{font-weight:900;color:#fff;text-shadow:0 0 calc(var(--u)*.6) var(--c),0 0 calc(var(--u)*2.2) var(--c),0 0 calc(var(--u)*5) var(--c)}'+
'.s-caja{text-shadow:none}.s-caja span{background:var(--c);color:var(--k,#111);padding:.08em .34em;border-radius:.22em;-webkit-box-decoration-break:clone;box-decoration-break:clone;line-height:1.45}'+
'.s-maquina{font-family:ui-monospace,"Courier New",monospace;font-weight:700;letter-spacing:0}'+
'.t-scrim{position:absolute;left:0;right:0;height:42%}.t-scrim.b{bottom:0;background:linear-gradient(transparent,rgba(0,0,0,.72))}.t-scrim.t{top:0;background:linear-gradient(rgba(0,0,0,.6),transparent)}'+
'.t-sub{position:absolute;left:7%;right:7%;bottom:9%;text-align:center;font-weight:700;font-size:calc(var(--u)*4.8);line-height:1.3;white-space:pre-wrap}'+
'.t-top{position:absolute;left:7%;right:7%;top:8%}.t-lbl{font-size:calc(var(--u)*2.6);font-weight:700;letter-spacing:.32em;text-transform:uppercase;opacity:.85;display:flex;align-items:center;gap:calc(var(--u)*2)}.t-lbl:after{content:"";flex:1;height:1px;background:rgba(255,255,255,.55)}'+
'.t-big{margin-top:calc(var(--u)*2.4);font-weight:900;font-size:calc(var(--u)*10);line-height:.98;letter-spacing:-.03em;text-transform:uppercase;white-space:pre-wrap;word-break:break-word}'+
'.t-card{position:absolute;left:9%;right:9%;top:14%;background:rgba(255,255,255,.94);color:#111;border-radius:calc(var(--u)*4);padding:calc(var(--u)*4.5) calc(var(--u)*5);box-shadow:0 calc(var(--u)*2) calc(var(--u)*8) rgba(0,0,0,.28);text-align:center}'+
'.t-card .k{font-size:calc(var(--u)*2.5);font-weight:800;letter-spacing:.28em;text-transform:uppercase;color:#7c5cff}.t-card .q{margin-top:calc(var(--u)*2);font-weight:800;font-size:calc(var(--u)*6);line-height:1.15;letter-spacing:-.02em;white-space:pre-wrap;word-break:break-word}'+
'.t-quote{position:absolute;left:10%;right:10%;top:50%;transform:translateY(-50%);text-align:center}.t-quote .m{width:calc(var(--u)*12);height:max(2px,calc(var(--u)*.7));margin:0 auto calc(var(--u)*5);border-radius:9px;background:linear-gradient(90deg,#00e5ff,#ff2bd6)}.t-quote .t{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:600;font-size:calc(var(--u)*7);line-height:1.22;white-space:pre-wrap}.t-quote .a{margin-top:calc(var(--u)*4);font-size:calc(var(--u)*2.8);letter-spacing:.24em;text-transform:uppercase;opacity:.8}'+
'.t-dim{position:absolute;inset:0;background:rgba(0,0,0,.38)}'+
'.t-bar{position:absolute;left:0;right:0;height:11%;background:#000}.t-bar.t{top:0}.t-bar.b{bottom:0}.t-cine{position:absolute;left:6%;right:6%;bottom:3.2%;height:5%;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:500;font-size:calc(var(--u)*3.8);letter-spacing:.06em;color:#f3e7c4}'+
'.t-of{position:absolute;left:7%;right:7%;bottom:9%}.t-pill{display:inline-block;background:#ff2b6a;color:#fff;font-weight:800;font-size:calc(var(--u)*2.8);letter-spacing:.22em;text-transform:uppercase;padding:calc(var(--u)*1.2) calc(var(--u)*3);border-radius:99px}.t-ofx{margin-top:calc(var(--u)*2.4);font-weight:900;font-size:calc(var(--u)*9);line-height:1;letter-spacing:-.03em;white-space:pre-wrap}'+
'.t-frame{position:absolute;inset:3.2%;border:max(1.5px,calc(var(--u)*.45)) solid rgba(255,255,255,.92);border-radius:calc(var(--u)*3)}.t-fcap{position:absolute;left:10%;right:10%;bottom:6.5%;text-align:center;font-size:calc(var(--u)*3.6);font-weight:700;letter-spacing:.04em}'+
'.t-list{position:absolute;left:7%;right:7%;top:12%;background:rgba(10,10,20,.55);border:1px solid rgba(255,255,255,.18);border-radius:calc(var(--u)*4);padding:calc(var(--u)*4.5)}.t-list .h{font-size:calc(var(--u)*2.6);font-weight:800;letter-spacing:.28em;text-transform:uppercase;opacity:.85}'+
'.t-list .r{display:flex;align-items:baseline;gap:calc(var(--u)*3);margin-top:calc(var(--u)*3);font-weight:800;font-size:calc(var(--u)*5.6);letter-spacing:-.02em}.t-list .r b{font-size:calc(var(--u)*8);font-weight:900;background:linear-gradient(135deg,#00f0ff,#ff2bd6);-webkit-background-clip:text;background-clip:text;color:transparent;min-width:1.1em}'+
'.t-ev{position:absolute;left:7%;top:8%;right:7%}.t-date{display:inline-flex;flex-direction:column;align-items:center;background:#fff;color:#111;border-radius:calc(var(--u)*2.6);padding:calc(var(--u)*1.6) calc(var(--u)*3);line-height:1}.t-date b{font-size:calc(var(--u)*7);font-weight:900}.t-date small{font-size:calc(var(--u)*2.4);font-weight:800;letter-spacing:.2em;color:#ff2b6a;margin-top:calc(var(--u)*.6)}.t-evt{margin-top:calc(var(--u)*3);font-weight:900;font-size:calc(var(--u)*8);line-height:1;letter-spacing:-.03em;white-space:pre-wrap}'+
'.t-wm{position:absolute;right:4%;bottom:2.4%;font-size:calc(var(--u)*2.3);font-weight:700;letter-spacing:.06em;opacity:.7;text-shadow:0 1px 3px rgba(0,0,0,.5)}'+
/* pantalla crear */
'.cr{position:fixed;inset:0;z-index:85;background:#07070d;display:none;color:#fff;font-family:Inter,system-ui,Roboto,sans-serif}.cr.on{display:flex;flex-direction:column}'+
'.crH{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 6px}.crH h2{margin:0;font-size:20px;font-weight:800;letter-spacing:-.02em}.crIb{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.07);color:#fff;display:flex;align-items:center;justify-content:center}'+
'.crBody{flex:1;overflow-y:auto;padding:8px 16px 16px}.crSub{color:rgba(255,255,255,.55);font-size:13px;margin:2px 0 16px}'+
'.crG{display:grid;grid-template-columns:1fr 1fr;gap:12px}.crO{border:1px solid rgba(255,255,255,.09);background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.02));border-radius:20px;padding:18px 14px;color:#fff;text-align:left;display:flex;flex-direction:column;gap:12px;min-height:118px}'+
'.crO .i{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08)}.crO b{font-size:15px;font-weight:700}.crO small{font-size:12px;color:rgba(255,255,255,.5);margin-top:-8px}'+
'.crO.a .i{background:linear-gradient(135deg,#00e5ff,#7c5cff)}.crO.b .i{background:linear-gradient(135deg,#ff2bd6,#ff7a59)}'+
'.crSec{margin:22px 0 10px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5)}'+
'.crTg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.crT{position:relative;aspect-ratio:9/16;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.1);background:linear-gradient(160deg,#2b2f4a,#121423);padding:0;color:#fff}.crT .gcapa{--u:1.15px}.crT span{position:absolute;left:0;right:0;bottom:0;padding:6px;font-size:11px;font-weight:700;background:linear-gradient(transparent,rgba(0,0,0,.75));text-align:left}.crT.on{outline:2px solid #ff2bd6;outline-offset:2px}'+
'.crTabs{display:flex;align-items:center;justify-content:center;gap:28px;height:64px;border-top:1px solid rgba(255,255,255,.06);padding-bottom:env(safe-area-inset-bottom)}.crTabs button{border:0;background:none;color:rgba(255,255,255,.42);font-weight:800;font-size:13px;letter-spacing:.12em}.crTabs button.on{color:#fff}'+
/* editor */
'.ed{position:fixed;inset:0;z-index:86;background:#000;display:none;flex-direction:column;color:#fff;font-family:Inter,system-ui,Roboto,sans-serif}.ed.on{display:flex}'+
'.edTop{height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;flex:none}.edSnd{border:0;border-radius:99px;background:rgba(255,255,255,.1);color:#fff;font-weight:700;font-size:13px;padding:9px 14px;display:flex;align-items:center;gap:7px;max-width:58%;white-space:nowrap;overflow:hidden}'+
'.edMid{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center}.stg{position:relative;overflow:hidden;border-radius:14px;background:#111}.stg img,.stg video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}'+
'.edSide{position:absolute;right:10px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:16px;z-index:3}.edSide button{border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10.5px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.6)}'+
'.edSide .i{width:42px;height:42px;border-radius:50%;background:rgba(0,0,0,.42);border:1px solid rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}.edSide button.on .i{background:#fff;color:#111}'+
'.edBot{flex:none;display:flex;gap:10px;padding:12px 14px calc(14px + env(safe-area-inset-bottom))}.edBot button{flex:1;border:0;border-radius:14px;padding:15px;font-weight:800;font-size:15px;color:#fff;background:rgba(255,255,255,.1)}.edBot .go{flex:2;background:linear-gradient(90deg,#00d4ff,#ff2bd6);box-shadow:0 6px 22px rgba(255,43,214,.32)}'+
'.edP{position:absolute;left:0;right:0;bottom:0;z-index:5;background:rgba(14,14,22,.97);border-radius:20px 20px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom));display:none;border-top:1px solid rgba(255,255,255,.08)}.edP.on{display:block}'+
'.edP .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;font-weight:700;font-size:14px}.edP .hd button{border:0;background:#fff;color:#111;border-radius:99px;padding:7px 14px;font-weight:800;font-size:13px}'+
'.edRow{display:flex;gap:9px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.edRow::-webkit-scrollbar{display:none}.edCh{flex:none;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;border-radius:99px;padding:9px 15px;font-size:13px;font-weight:700}.edCh.on{background:#fff;color:#111;border-color:#fff}'+
'.edFi{flex:none;width:68px;border:0;background:none;color:#fff;font-size:11px;font-weight:600;padding:0}.edFi div{width:68px;height:88px;border-radius:12px;background:#222 center/cover;margin-bottom:5px;border:2px solid transparent}.edFi.on div{border-color:#fff}'+
'.edSw{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.25);padding:0}.edSw.on{border-color:#fff;box-shadow:0 0 0 2px #000 inset}'+
'.edTxt{position:absolute;inset:0;z-index:7;background:rgba(0,0,0,.72);display:none;flex-direction:column}.edTxt.on{display:flex}.edTxt textarea{flex:1;background:none;border:0;outline:0;color:#fff;font:800 30px/1.2 Inter,system-ui,sans-serif;text-align:center;padding:90px 24px 20px;resize:none}'+
'.edTxt .tb{position:absolute;top:12px;right:12px;border:0;background:#fff;color:#111;border-radius:99px;padding:9px 18px;font-weight:800}.edTxt .opts{padding:10px 14px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}'+
'.edHint{position:absolute;top:10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.55);border-radius:99px;padding:6px 12px;font-size:12px;font-weight:600;z-index:3;pointer-events:none;transition:opacity .4s}'+
'.ico{display:block;flex:none}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* ---------- PLANTILLAS ---------- */
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var MES=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
var TPL=[
 ['libre','Libre','Escribe algo'],
 ['sub','Subtítulo','Así empezó todo'],
 ['titular','Titular','Probé esto por ti'],
 ['pregunta','Pregunta','¿Qué pruebo mañana?'],
 ['cita','Frase','Sigue probando, algo bueno sale'],
 ['cine','Cine','Capítulo uno'],
 ['oferta','Oferta','2 x $5'],
 ['marco','Marco','Un buen día'],
 ['top3','Top 3','Arepa, Empanada, Cachapa'],
 ['evento','Evento','En vivo hoy 8 pm']
];
function tplDe(id){for(var i=0;i<TPL.length;i++)if(TPL[i][0]===id)return TPL[i];return TPL[0]}
W.giftCapa=function(el,m,h,k){m=m||{};var t=tplDe(m.tpl||'libre'),x=(m.txt||'').trim(),ph=!x,tx=esc(x||t[2]),hh=esc(h?(W.etiqueta?W.etiqueta(h):'@'+h):'Gift'),o='';
 var c=m.col||'#ffffff',sty=m.sty||'clasica';el.style.setProperty('--c',c);el.style.setProperty('--k',oscuro(c)?'#fff':'#111');
 var d=new Date(k?Math.floor(k/10):Date.now());
 switch(t[0]){
  case 'sub':o='<div class="t-scrim b"></div><div class="t-sub">'+tx+'</div>';break;
  case 'titular':o='<div class="t-scrim t"></div><div class="t-top"><div class="t-lbl">'+hh+'</div><div class="t-big">'+tx+'</div></div>';break;
  case 'pregunta':o='<div class="t-card"><div class="k">Pregunta</div><div class="q">'+tx+'</div></div>';break;
  case 'cita':o='<div class="t-dim"></div><div class="t-quote"><div class="m"></div><div class="t">'+tx+'</div><div class="a">— '+hh+'</div></div>';break;
  case 'cine':o='<div class="t-bar t"></div><div class="t-bar b"></div><div class="t-cine">'+tx+'</div>';break;
  case 'oferta':o='<div class="t-scrim b"></div><div class="t-of"><span class="t-pill">Oferta</span><div class="t-ofx">'+tx+'</div></div>';break;
  case 'marco':o='<div class="t-scrim b" style="height:30%"></div><div class="t-frame"></div><div class="t-fcap">'+tx+'</div>';break;
  case 'top3':var it=(x||t[2]).split(',').slice(0,3);o='<div class="t-list"><div class="h">Mi top 3</div>'+it.map(function(s,i){return '<div class="r"><b>'+(i+1)+'</b>'+esc(s.trim())+'</div>'}).join('')+'</div>';break;
  case 'evento':o='<div class="t-scrim t"></div><div class="t-ev"><div class="t-date"><b>'+d.getDate()+'</b><small>'+MES[d.getMonth()]+'</small></div><div class="t-evt">'+tx+'</div></div>';break;
  default:if(!ph||m.forzar)o='<div class="gtx s-'+sty+'" style="top:'+(m.y==null?50:m.y)+'%">'+(sty==='caja'?'<span>'+tx.replace(/\n/g,'</span>\n<span>')+'</span>':tx)+'</div>'}
 el.innerHTML=o+'<div class="t-wm">Gift · '+hh+'</div>'};
function oscuro(c){var m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return false;var n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;return (r*299+g*587+b*114)/1000<140}
W.giftFil=function(i){return (FIL[i]||FIL[0])[1]};
var FIL=[['Original','none'],['Nítido','contrast(1.08) saturate(1.1)'],['Cálido','sepia(.18) saturate(1.2) brightness(1.03)'],['Frío','saturate(1.05) hue-rotate(10deg) brightness(1.03)'],['Mate','contrast(.9) brightness(1.06) saturate(.85)'],['Dorado','sepia(.35) saturate(1.4) contrast(1.05)'],['B/N','grayscale(1) contrast(1.1)'],['Noche','brightness(.92) contrast(1.15) saturate(1.25) hue-rotate(-8deg)']];
var COLS=['#ffffff','#111111','#ffd84d','#ff2b6a','#00e5ff','#7cff9e','#b18cff','#ff9a3d'];
var STY=[['clasica','Clásica'],['elegante','Elegante'],['neon','Neón'],['caja','Caja'],['maquina','Máquina']];
var FONDOS=[['#7c5cff','#ff2bd6'],['#0f2027','#2c5364'],['#ff7a59','#ff2b6a'],['#111111','#3a3a46'],['#00c6a7','#1e3c72'],['#f7e8d0','#e8c9a0']];

/* ---------- HTML ---------- */
var cr=D.createElement('div');cr.className='cr';cr.id='cr';
cr.innerHTML='<div class="crH"><button class="crIb" id="crX">'+ico('x')+'</button><h2>Crear</h2><span style="width:40px"></span></div>'+
'<div class="crBody" id="crBody"><div class="crSub">Usa la cámara de tu teléfono, en su calidad original.</div>'+
'<div class="crG"><button class="crO a" id="crVid"><span class="i">'+ico('video',24)+'</span><b>Grabar video</b><small>Cámara del teléfono</small></button>'+
'<button class="crO b" id="crFot"><span class="i">'+ico('camera',24)+'</span><b>Tomar foto</b><small>Cámara del teléfono</small></button>'+
'<button class="crO" id="crGal"><span class="i">'+ico('image',24)+'</span><b>Subir</b><small>Fotos y videos</small></button>'+
'<button class="crO" id="crTxtP"><span class="i">'+ico('type',24)+'</span><b>Texto</b><small>Frase con fondo</small></button></div>'+
'<div class="crSec" id="crTplS">Plantillas</div><div class="crTg" id="crTg"></div></div>'+
'<div class="crTabs"><button data-t="live">LIVE</button><button data-t="cam" class="on">CREAR</button><button data-t="tpl">PLANTILLAS</button></div>'+
'<input type="file" id="crVidF" accept="video/*" capture="environment" hidden><input type="file" id="crFotF" accept="image/*" capture="environment" hidden><input type="file" id="crGalF" accept="image/*,video/*" hidden><input type="file" id="crSndF" accept="audio/*" hidden>';
D.body.appendChild(cr);
var ed=D.createElement('div');ed.className='ed';ed.id='ed';
ed.innerHTML='<div class="edTop"><button class="crIb" id="edX">'+ico('back')+'</button><button class="edSnd" id="edSnd">'+ico('music',16)+'<span id="edSndT">Agregar sonido</span></button><button class="crIb" id="edOrig" title="Sonido original">'+ico('vol',20)+'</button></div>'+
'<div class="edMid" id="edMid"><div class="stg" id="stg"><img id="edI" alt=""><video id="edV" playsinline loop></video><div class="gcapa" id="edC"></div><div class="edHint" id="edHint">Arrastra el texto para moverlo</div></div>'+
'<div class="edSide"><button id="edT"><span class="i">'+ico('type',20)+'</span>Texto</button><button id="edTp"><span class="i">'+ico('tpl',20)+'</span>Plantilla</button><button id="edF"><span class="i">'+ico('fil',20)+'</span>Filtro</button><button id="edFo" style="display:none"><span class="i">'+ico('spark',20)+'</span>Fondo</button></div>'+
'<div class="edP" id="edP"></div></div>'+
'<div class="edBot"><button id="edRe">Descartar</button><button class="go" id="edPub">Publicar</button></div>'+
'<div class="edTxt" id="edTxt"><button class="tb" id="edTok">Listo</button><textarea id="edTa" maxlength="120" placeholder="Escribe aquí"></textarea><div class="opts"><div class="edRow" id="edSty"></div><div class="edRow" id="edCol"></div></div></div>'+
'<audio id="edA" loop></audio>';
D.body.appendChild(ed);

/* ---------- ESTADO ---------- */
var S={src:null,kind:'',url:'',w:1080,h:1920,m:{tpl:'libre',txt:'',sty:'clasica',col:'#ffffff',y:50,fil:0,orig:1},snd:null,sname:'',fondo:0,tplPre:'libre'};
function aviso(t){if(W.toast)W.toast(t)}
function h(){return W.MP?W.MP.h:''}
/* miniaturas de plantillas */
function pintaTpls(){var g=$('crTg');g.innerHTML='';TPL.forEach(function(t,i){if(!i)return;var b=D.createElement('button');b.className='crT'+(S.tplPre===t[0]?' on':'');b.innerHTML='<div class="gcapa"></div><span>'+t[1]+'</span>';
 W.giftCapa(b.querySelector('.gcapa'),{tpl:t[0]},h());b.onclick=function(){S.tplPre=t[0];pintaTpls();aviso('Plantilla «'+t[1]+'» lista. Ahora graba, toma una foto o sube.')};g.appendChild(b)})}
/* ---------- ABRIR / CERRAR ---------- */
function abrir(){if(!W.MP){if(W.editar)W.editar();return}S.tplPre='libre';pintaTpls();tabs('cam');cr.classList.add('on');$('crBody').scrollTop=0;history.pushState({cr:1},'',location.href)}
function cerrar(fromPop){cr.classList.remove('on');cerrarEd(true);if(!fromPop&&history.state&&history.state.cr)history.back()}
W.addEventListener('popstate',function(){if(S.skip){S.skip=0;return}if(ed.classList.contains('on')){cerrarEd(true);return}if(cr.classList.contains('on'))cerrar(true)});
$('crX').onclick=function(){cerrar()};
function tabs(t){D.querySelectorAll('.crTabs button').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)})}
D.querySelectorAll('.crTabs button').forEach(function(b){b.onclick=function(){var t=b.dataset.t;if(t==='live'){cerrar();setTimeout(function(){W.ir('sala',W.MP.h,true)},80);return}tabs(t);if(t==='tpl')$('crTplS').scrollIntoView({behavior:'smooth'});else $('crBody').scrollTo({top:0,behavior:'smooth'})}});
$('crVid').onclick=function(){$('crVidF').click()};$('crFot').onclick=function(){$('crFotF').click()};$('crGal').onclick=function(){$('crGalF').click()};
$('crTxtP').onclick=function(){S.src=null;S.kind='t';S.w=1080;S.h=1920;abrirEd()};
['crVidF','crFotF','crGalF'].forEach(function(id){$(id).onchange=function(){var f=this.files&&this.files[0];this.value='';if(!f)return;
 if(/^video\//.test(f.type)){if(f.size>120e6){aviso('Ese video pesa más de 120 MB. Prueba uno más corto.');return}S.src=f;S.kind='v'}else if(/^image\//.test(f.type)){S.src=f;S.kind='f'}else{aviso('Ese archivo no es foto ni video');return}abrirEd()}});
/* ---------- EDITOR ---------- */
function abrirEd(){var m=S.m;m.tpl=S.tplPre;m.txt='';m.sty='clasica';m.col='#ffffff';m.y=50;m.fil=0;m.orig=1;S.snd=null;S.sname='';S.fondo=0;
 $('edSndT').textContent='Agregar sonido';$('edOrig').style.display=S.kind==='v'?'flex':'none';$('edOrig').innerHTML=ico('vol',20);$('edFo').style.display=S.kind==='t'?'flex':'none';
 var I=$('edI'),V=$('edV');if(S.url)URL.revokeObjectURL(S.url);S.url='';I.style.display='none';V.style.display='none';V.pause();
 if(S.kind==='v'){S.url=URL.createObjectURL(S.src);V.src=S.url;V.style.display='block';V.muted=false;V.onloadedmetadata=function(){S.w=V.videoWidth||1080;S.h=V.videoHeight||1920;ajusta()};V.play().catch(function(){V.muted=true;V.play().catch(function(){})})}
 else if(S.kind==='f'){S.url=URL.createObjectURL(S.src);I.onload=function(){S.w=I.naturalWidth;S.h=I.naturalHeight;ajusta()};I.src=S.url;I.style.display='block'}
 else{fondoTxt();I.style.display='block';if(m.tpl==='libre')m.forzar=1}
 ed.classList.add('on');history.pushState({ed:1},'',location.href);ajusta();pinta();panel('');$('edHint').style.opacity=m.tpl==='libre'&&S.kind!=='t'?'0':'0';
 if(S.kind==='t')setTimeout(abrirTexto,250)}
function fondoTxt(){var f=FONDOS[S.fondo],c=D.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1920);g.addColorStop(0,f[0]);g.addColorStop(1,f[1]);x.fillStyle=g;x.fillRect(0,0,1080,1920);
 S.bgData=c.toDataURL('image/jpeg',.92);$('edI').src=S.bgData;S.w=1080;S.h=1920;S.m.col=oscuro(f[0])||oscuro(f[1])?'#ffffff':'#111111'}
function cerrarEd(fromPop){if(!ed.classList.contains('on'))return;ed.classList.remove('on');var V=$('edV');V.pause();V.removeAttribute('src');$('edA').pause();if(S.url){URL.revokeObjectURL(S.url);S.url=''}panel('');$('edTxt').classList.remove('on');if(!fromPop&&history.state&&history.state.ed){S.skip=1;history.back()}}
$('edX').onclick=function(){cerrarEd()};$('edRe').onclick=function(){cerrarEd()};
function ajusta(){var mid=$('edMid'),aw=mid.clientWidth-8,ah=mid.clientHeight-8,ar=S.w/S.h;if(!aw||!ah)return;var w=aw,hh=w/ar;if(hh>ah){hh=ah;w=hh*ar}
 var s=$('stg');s.style.width=Math.round(w)+'px';s.style.height=Math.round(hh)+'px';$('edC').style.setProperty('--u',(w/100)+'px')}
W.addEventListener('resize',function(){if(ed.classList.contains('on'))ajusta()});
function pinta(){var m=S.m;W.giftCapa($('edC'),m,h());var f=FIL[m.fil][1];$('edI').style.filter=f;$('edV').style.filter=f;
 $('edT').classList.toggle('on',!!m.txt.trim());$('edTp').classList.toggle('on',m.tpl!=='libre');$('edF').classList.toggle('on',m.fil>0)}
/* arrastrar texto libre */
(function(){var drag=false,sy=0,y0=0;var s=$('stg');
 s.addEventListener('pointerdown',function(e){if(S.m.tpl!=='libre'||!S.m.txt.trim())return;var t=e.target.closest?null:null;drag=true;sy=e.clientY;y0=S.m.y;s.setPointerCapture&&s.setPointerCapture(e.pointerId)});
 s.addEventListener('pointermove',function(e){if(!drag)return;var dh=s.clientHeight;S.m.y=Math.max(8,Math.min(92,y0+(e.clientY-sy)/dh*100));var g=$('edC').querySelector('.gtx');if(g)g.style.top=S.m.y+'%'});
 s.addEventListener('pointerup',function(e){if(drag&&Math.abs(e.clientY-sy)<6)abrirTexto();drag=false});
 s.addEventListener('pointercancel',function(){drag=false})})();
/* paneles */
function panel(html){var p=$('edP');if(!html){p.classList.remove('on');p.innerHTML='';return}p.innerHTML=html;p.classList.add('on');var b=p.querySelector('.hd button');if(b)b.onclick=function(){panel('')}}
$('edTp').onclick=function(){panel('<div class="hd">Plantilla<button>Listo</button></div><div class="edRow">'+TPL.map(function(t){return '<button class="edCh'+(S.m.tpl===t[0]?' on':'')+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>');
 $('edP').querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){S.m.tpl=b.dataset.t;$('edP').querySelectorAll('[data-t]').forEach(function(x){x.classList.toggle('on',x===b)});pinta()}})};
$('edF').onclick=function(){var src=S.kind==='v'?'':($('edI').src||'');panel('<div class="hd">Filtro<button>Listo</button></div><div class="edRow">'+FIL.map(function(f,i){return '<button class="edFi'+(S.m.fil===i?' on':'')+'" data-i="'+i+'"><div style="filter:'+f[1]+';'+(src?'background-image:url(\''+src+'\')':'background:linear-gradient(160deg,#5a4a8a,#c06a8a)')+'"></div>'+f[0]+'</button>'}).join('')+'</div>');
 $('edP').querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){S.m.fil=+b.dataset.i;$('edP').querySelectorAll('[data-i]').forEach(function(x){x.classList.toggle('on',x===b)});pinta()}})};
$('edFo').onclick=function(){panel('<div class="hd">Fondo<button>Listo</button></div><div class="edRow">'+FONDOS.map(function(f,i){return '<button class="edSw'+(S.fondo===i?' on':'')+'" data-i="'+i+'" style="width:44px;height:44px;background:linear-gradient(135deg,'+f[0]+','+f[1]+')"></button>'}).join('')+'</div>');
 $('edP').querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){S.fondo=+b.dataset.i;fondoTxt();$('edP').querySelectorAll('[data-i]').forEach(function(x){x.classList.toggle('on',x===b)});pinta()}})};
/* texto */
function abrirTexto(){panel('');var t=$('edTxt'),a=$('edTa');a.value=S.m.txt;a.placeholder=tplDe(S.m.tpl)[2];t.classList.add('on');
 $('edSty').innerHTML=STY.map(function(s){return '<button class="edCh'+(S.m.sty===s[0]?' on':'')+'" data-s="'+s[0]+'">'+s[1]+'</button>'}).join('');
 $('edCol').innerHTML=COLS.map(function(c){return '<button class="edSw'+(S.m.col===c?' on':'')+'" data-c="'+c+'" style="background:'+c+'"></button>'}).join('');
 $('edSty').querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){S.m.sty=b.dataset.s;$('edSty').querySelectorAll('[data-s]').forEach(function(x){x.classList.toggle('on',x===b)});estTa()}});
 $('edCol').querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){S.m.col=b.dataset.c;$('edCol').querySelectorAll('[data-c]').forEach(function(x){x.classList.toggle('on',x===b)});estTa()}});
 estTa();setTimeout(function(){a.focus()},60)}
function estTa(){var a=$('edTa'),s=S.m.sty;a.style.fontFamily=s==='elegante'?'"Playfair Display",Georgia,serif':s==='maquina'?'ui-monospace,"Courier New",monospace':'Inter,system-ui,sans-serif';a.style.fontStyle=s==='elegante'?'italic':'normal';a.style.color=s==='caja'?(oscuro(S.m.col)?'#fff':'#111'):S.m.col;a.style.background=s==='caja'?S.m.col+'':'none';a.style.textShadow=s==='neon'?'0 0 8px '+S.m.col+',0 0 22px '+S.m.col:'none';if(s==='neon')a.style.color='#fff'}
$('edT').onclick=abrirTexto;
$('edTok').onclick=function(){S.m.txt=$('edTa').value;$('edTxt').classList.remove('on');pinta();if(S.m.tpl==='libre'&&S.m.txt.trim()){var hn=$('edHint');hn.style.opacity='1';setTimeout(function(){hn.style.opacity='0'},2200)}};
/* sonido */
$('edSnd').onclick=function(){if(S.snd){S.snd=null;S.sname='';$('edA').pause();$('edSndT').textContent='Agregar sonido';return}$('crSndF').click()};
$('crSndF').onchange=function(){var f=this.files&&this.files[0];this.value='';if(!f)return;if(f.size>15e6){aviso('Ese audio pesa mucho. Usa uno de menos de 15 MB.');return}S.snd=f;S.sname=f.name.replace(/\.[^.]+$/,'').slice(0,30);$('edSndT').textContent=S.sname+'  ✕';
 var a=$('edA');a.src=URL.createObjectURL(f);a.currentTime=0;a.play().catch(function(){});var V=$('edV');if(S.kind==='v'){V.currentTime=0;V.play().catch(function(){})}};
$('edOrig').onclick=function(){S.m.orig=S.m.orig?0:1;$('edV').muted=!S.m.orig;$('edOrig').innerHTML=ico(S.m.orig?'vol':'volx',20);aviso(S.m.orig?'Sonido original activado':'Sonido original apagado')};
/* ---------- PUBLICAR ---------- */
function cargaImg(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function lienzo(img,w,h,max,fil){var s=Math.min(1,max/Math.max(w,h)),c=D.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);var x=c.getContext('2d');x.imageSmoothingQuality='high';if(fil&&fil!=='none')x.filter=fil;x.drawImage(img,0,0,c.width,c.height);return c}
function miniVideo(){return new Promise(function(ok){var v=D.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(S.src);var done=false;function fin(r){if(done)return;done=true;URL.revokeObjectURL(v.src);ok(r)}
 v.onloadeddata=function(){try{v.currentTime=Math.min(.6,(v.duration||1)/3)}catch(e){fin('')}};v.onseeked=function(){try{fin(lienzo(v,v.videoWidth,v.videoHeight,640,FIL[S.m.fil][1]).toDataURL('image/jpeg',.86))}catch(e){fin('')}};v.onerror=function(){fin('')};setTimeout(function(){fin('')},8000)})}
$('edPub').onclick=function(){var b=$('edPub');if(b.disabled)return;b.disabled=true;b.textContent='Guardando…';var m=JSON.parse(JSON.stringify(S.m));delete m.forzar;if(S.kind==='t'&&!m.txt.trim()){m.txt=tplDe(m.tpl)[2]}
 var it={k:Date.now()*10,m:m};var p;
 if(S.kind==='v'){it.tipo='v';it.v=S.src;it.mime=S.src.type||'video/mp4';p=miniVideo().then(function(t){it.t=t})}
 else{var src=S.kind==='t'?S.bgData:S.url;p=cargaImg(src).then(function(i){var w=i.naturalWidth,hh=i.naturalHeight;it.d=lienzo(i,w,hh,2560,'').toDataURL('image/jpeg',.92);it.t=lienzo(i,w,hh,640,FIL[m.fil][1]).toDataURL('image/jpeg',.86);it.w=w;it.h=hh})}
 if(S.snd){it.snd=S.snd;it.sname=S.sname}
 p.then(function(){W.gdb(function(db){if(!db){aviso('Tu navegador no deja guardar aquí');fin();return}var tx=db.transaction('f','readwrite');tx.objectStore('f').put(it);
  tx.oncomplete=function(){fin();if(W.RED)W.RED.publicar(it.k);aviso(it.tipo==='v'?'Video publicado: ya está en la corriente':'Publicado: ya está en la corriente');cerrarEd(true);cr.classList.remove('on');if(W.gMini)W.gMini();history.go(history.state&&(history.state.ed||history.state.cr)?-2:0);setTimeout(function(){W.ir('perfil',W.MP.h)},350)};
  tx.onerror=function(){fin();aviso('No pude guardar. ¿Tu teléfono tiene poco espacio?')}})}).catch(function(){fin();aviso('No pude procesar ese archivo')});
 function fin(){b.disabled=false;b.textContent='Publicar'}};
W.crearAbrir=abrir;W._crS=S;
})();
