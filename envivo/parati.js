/* Gift · Para ti: La Corriente. Posts que siguen a flote, primero los de quienes sigues; cada uno con su barra de fuerza. */
(function(){
var W=window,D=document,$=function(i){return D.getElementById(i)},ico=function(n,s){return W.ico?W.ico(n,s):''};
var css='#vFeed{background:#000;overflow:hidden}#vFeed.on{display:block}'+
'.fdH{position:absolute;top:0;left:0;right:0;z-index:6;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:linear-gradient(rgba(0,0,0,.45),transparent);pointer-events:none}.fdH>*{pointer-events:auto}'+
'.fdH button{border:0;background:none;color:#fff;padding:6px;display:flex}.fdTabs{display:flex;gap:22px}.fdTabs button{font:700 16px Inter,system-ui,sans-serif;color:rgba(255,255,255,.6);padding:6px 0;position:relative;text-shadow:0 1px 4px rgba(0,0,0,.5)}.fdTabs button.on{color:#fff}.fdTabs button.on:after{content:"";position:absolute;left:30%;right:30%;bottom:-2px;height:3px;border-radius:3px;background:#fff}'+
'.fdL{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none}.fdL::-webkit-scrollbar{display:none}'+
'.fdS{position:relative;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#000}'+
'.fdBg{position:absolute;inset:-30px;background:center/cover;filter:blur(26px) brightness(.45);transform:scale(1.1)}'+
'.fdSt{position:relative;overflow:hidden}.fdSt img,.fdSt video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}'+
'.fdR{position:absolute;right:8px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:4;display:flex;flex-direction:column;align-items:center;gap:18px}'+
'.fdR button{border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px;font:700 12px Inter,system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.7);padding:0}.fdR .ico{filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}'+
'.fdR .yo .ico{fill:#ff2b6a;stroke:#ff2b6a}.fdAv{width:48px;height:48px;border-radius:50%;border:2px solid #fff;background:#333 center/cover;display:flex;align-items:center;justify-content:center;font-weight:800;position:relative}.fdAv i{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);width:20px;height:20px;border-radius:50%;background:#ff2b6a;color:#fff;font:800 15px/20px Inter,sans-serif;font-style:normal;text-align:center}'+
'.fdB{position:absolute;left:14px;right:80px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:4;color:#fff;font-family:Inter,system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.7)}.fdB b{font-size:16px;font-weight:800}.fdB p{margin:6px 0 0;font-size:14px;line-height:1.35;opacity:.95}'+
'.fdW{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;animation:fdg 0.9s linear infinite}@keyframes fdg{to{transform:translate(-50%,-50%) rotate(360deg)}}'+
'.fdP{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;color:rgba(255,255,255,.85);display:none;pointer-events:none}.fdS.pausa .fdP{display:block}'+
'.fdH2{position:absolute;left:50%;top:50%;z-index:5;color:#ff2b6a;transform:translate(-50%,-50%) scale(0);opacity:0;transition:transform .25s,opacity .45s;pointer-events:none}.fdH2.on{transform:translate(-50%,-50%) scale(1);opacity:1}.fdH2 .ico{fill:#ff2b6a}'+
'.fdE{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;color:rgba(255,255,255,.75);font:500 15px/1.45 Inter,system-ui,sans-serif;gap:14px}.fdE b{color:#fff;font-size:18px}.fdE button{border:0;border-radius:14px;padding:13px 20px;font-weight:800;color:#fff;background:linear-gradient(90deg,#00d4ff,#ff2bd6)}';
css+='.fdB{bottom:calc(112px + env(safe-area-inset-bottom))!important}.fdF{position:absolute;left:14px;right:80px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:4;font:700 11px Inter,system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8)}.fdF .bar{height:6px;border-radius:4px;background:rgba(255,255,255,.18);overflow:hidden;margin-bottom:5px}.fdF .bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#00d4ff,#7c5cff,#ff2bd6);transition:width .8s linear}.fdF.baja .bar i{background:linear-gradient(90deg,#ff5a5a,#ff9500)}.fdF span{opacity:.9;margin-right:10px}.fdArr{position:absolute;inset:0;z-index:7;display:none;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:rgba(0,10,30,.78);color:#9be7ff;font:800 18px Inter,system-ui,sans-serif;text-align:center;padding:30px}.fdS.arr .fdArr{display:flex}.fdArr small{color:#fff;opacity:.8;font-weight:600;font-size:14px}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
var v=D.createElement('div');v.className='view';v.id='vFeed';
v.innerHTML='<div class="fdH"><button id="fdLive">'+ico('live',26)+'</button><div class="fdTabs"><button data-t="sig">Siguiendo</button><button data-t="pt" class="on">Para ti</button></div><button id="fdBus">'+ico('search',24)+'</button></div><div class="fdL" id="fdL"></div>';
var host=$('vHome').parentNode;host.appendChild(v);
var F={tab:'pt',items:[],act:-1,med:{},gen:0};
var R=function(){return W.RED};
function myH(){return W.myH||(W.MP?W.MP.h:'')}
function orden(){var r=R();if(!r)return [];var l=r.lista().filter(function(x){return x&&!x.arr});
 if(F.tab==='sig')l=l.filter(function(x){return r.sigo(x.o)});
 /* primero los de quienes sigues (si están en la corriente), luego por fuerza; lo tuyo al final */
 l.sort(function(a,b){var sa=r.sigo(a.o)?1:0,sb=r.sigo(b.o)?1:0;if(sa!==sb)return sb-sa;var ma=a.mine?1:0,mb=b.mine?1:0;if(ma!==mb)return ma-mb;return b.s-a.s});
 return l}
function cargar(){var g=++F.gen;F.act=-1;F.items=orden();pinta()}
function pinta(){var L=$('fdL');L.innerHTML='';
 if(!F.items.length){L.innerHTML='<div class="fdE"><b>'+(F.tab==='sig'?'Nadie que sigues tiene posts a flote':'La corriente está tranquila')+'</b>Los posts viven en los teléfonos. Pasan de teléfono a teléfono mientras tengan fuerza; si nadie los mueve, la corriente se los lleva.<button id="fdCr">'+(W.MP?'Crear el primero':'Crear mi perfil')+'</button></div>';$('fdCr').onclick=function(){if(W.MP)W.crearAbrir();else W.editar(true)};return}
 F.items.forEach(slide);pintaCont();obs()}
function nuevos(){if(!$('vFeed').classList.contains('on'))return;var r=R(),ya={};F.items.forEach(function(x){ya[x.pid]=1});
 var nv=orden().filter(function(x){return !ya[x.pid]});if(!F.items.length&&nv.length){cargar();return}
 nv.forEach(function(it){var i=F.items.length;F.items.push(it);slide(it,i);if(IO)IO.observe($('fdL').lastChild)})}
function slide(it,i){var L=$('fdL');var s=D.createElement('div');s.className='fdS';s.dataset.i=i;s.dataset.pid=it.pid;var p=W.conoce?W.conoce(it.o):{h:it.o,n:it.o};var m=it.m||{};
  s.innerHTML='<div class="fdBg" style="background-image:url(\''+it.t+'\')"></div><div class="fdSt"><img alt=""><div class="gcapa"></div></div><div class="fdW"></div><div class="fdP">'+ico('play',64)+'</div><div class="fdH2">'+ico('heart',96)+'</div>'+
   '<div class="fdR"><button class="fAv"><div class="fdAv"></div></button><button class="fLk">'+ico('heart',34)+'<span>0</span></button><button class="fVs">'+ico('play',30)+'<span>0</span></button><button class="fSh">'+ico('share',30)+'<span>Compartir</span></button></div>'+
   '<div class="fdB"><b>'+W.esc(W.etiqueta?W.etiqueta(it.o):it.o)+'</b>'+(m.txt?'<p>'+W.esc(m.txt)+'</p>':'')+'</div>'+
   '<div class="fdF"><div class="bar"><i></i></div><span class="fz"></span><span class="ag"></span><span class="tp"></span></div><div class="fdArr">🌊 La corriente se lo llevó<small class="arrT"></small></div>';
  var im=s.querySelector('.fdSt img');im.src=it.t;var fl=W.giftFil?W.giftFil(m.fil||0):'none';im.style.filter=fl;
  ajusta(s,it,m.w&&m.h?m.w/m.h:9/16);var av=s.querySelector('.fdAv');W.avatar(av,p);if(it.o!==myH()&&!R().sigo(it.o)){av.insertAdjacentHTML('beforeend','<i>+</i>')}
  s.querySelector('.fAv').onclick=function(){if(it.o!==myH()&&!R().sigo(it.o)){R().seguir(it.o,true);var x=av.querySelector('i');if(x)x.remove();W.toast('Ahora sigues a '+W.etiqueta(it.o));return}W.ir('perfil',it.o)};
  s.querySelector('.fLk').onclick=function(){like(it,s)};
  s.querySelector('.fSh').onclick=function(){R().evento(it.pid,'s',true);pintaCont();W.compartir(W.BASE+'?p='+it.o+'&d=1','📲 Mira esto en Gift de '+W.etiqueta(it.o)+' antes de que se lo lleve la corriente')};
  var lt=0;s.addEventListener('click',function(e){if(e.target.closest('.fdR'))return;var n=Date.now();if(n-lt<300){like(it,s,true);var hh=s.querySelector('.fdH2');hh.classList.add('on');setTimeout(function(){hh.classList.remove('on')},600);clearTimeout(s._t);lt=0;return}lt=n;s._t=setTimeout(function(){pausa(s)},300)});
  L.appendChild(s)}
function ajusta(s,it,ar){var st=s.querySelector('.fdSt'),vw=$('fdL').clientWidth||innerWidth,vh=$('fdL').clientHeight||innerHeight,w=vw,h=w/ar;if(h>vh){h=vh;w=h*ar}
 if(ar<0.62&&ar>0.5){w=vw;h=vh;if(vw/vh>ar)h=vw/ar;else w=vh*ar}
 st.style.width=Math.round(w)+'px';st.style.height=Math.round(h)+'px';var c=st.querySelector('.gcapa');c.style.setProperty('--u',(w/100)+'px');if(W.giftCapa)W.giftCapa(c,it.m||{},it.o,Number(it.k))}
/* barra de fuerza + "aguantó X" en vivo */
function pintaCont(){var r=R(),now=Date.now(),top=r.top();D.querySelectorAll('#fdL .fdS').forEach(function(s){var pid=s.dataset.pid,inf=r.info(pid);if(!inf)return;
  if(inf.arr){if(!s.classList.contains('arr')){s.classList.add('arr');s.querySelector('.arrT').textContent='Aguantó '+W.dur(inf.d-inf.b)+' a flote';var v=s.querySelector('video');if(v)v.pause()}return}
  var b=s.querySelector('.fLk');b.classList.toggle('yo',!!inf.yo);b.querySelector('span').textContent=W.nfmt(inf.l);s.querySelector('.fVs span').textContent=W.nfmt(inf.vs);
  var pc=Math.max(2,Math.min(100,100*Math.log(1+inf.s)/Math.log(1+r.cfg.SMAX)));var f=s.querySelector('.fdF');f.querySelector('.bar i').style.width=pc.toFixed(1)+'%';f.classList.toggle('baja',inf.s<r.cfg.MIN*3);
  f.querySelector('.fz').textContent='⚡ Fuerza '+(inf.s<10?inf.s.toFixed(1):Math.round(inf.s));f.querySelector('.ag').textContent='⏱ aguantó '+W.dur(now-inf.b);f.querySelector('.tp').textContent=top[pid]?'🏆 #'+top[pid]+' en la corriente':''})}
setInterval(function(){if($('vFeed').classList.contains('on'))pintaCont()},1000);
function like(it,s,solo){var inf=R().info(it.pid);if(!inf||inf.arr)return;if(solo&&inf.yo)return;R().evento(it.pid,'l',!inf.yo);pintaCont()}
function pausa(s){var v=s.querySelector('video');if(!v)return;if(v.paused){v.play().catch(function(){});s.classList.remove('pausa')}else{v.pause();s.classList.add('pausa')}}
var IO=null;function obs(){if(IO)IO.disconnect();IO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>.6)activa(+e.target.dataset.i)})},{root:$('fdL'),threshold:[.6]});D.querySelectorAll('#fdL .fdS').forEach(function(s){IO.observe(s)});activa(0)}
var A=new Audio();A.loop=true;var vT=null;
function vista(it){if(it.mine||it.o===myH())return;R().evento(it.pid,'v');pintaCont()}
function activa(i){if(F.act===i)return;F.act=i;clearTimeout(vT);D.querySelectorAll('#fdL video').forEach(function(x){x.pause()});A.pause();
 var s=D.querySelector('#fdL .fdS[data-i="'+i+'"]'),it=F.items[i];if(!s||!it)return;s.classList.remove('pausa');if(s.classList.contains('arr'))return;
 media(it).then(function(md){if(F.act!==i)return;var w=s.querySelector('.fdW');if(!md){w.style.display='none';return}w.style.display='none';var st=s.querySelector('.fdSt'),m=it.m||{},fl=W.giftFil?W.giftFil(m.fil||0):'none';
  if(md.vid){var vd=st.querySelector('video');if(!vd){vd=D.createElement('video');vd.playsInline=true;vd.loop=true;vd.setAttribute('playsinline','');vd.style.filter=fl;vd.poster=it.t;st.insertBefore(vd,st.querySelector('.gcapa'));vd.src=md.u;vd.onloadedmetadata=function(){ajusta(s,it,vd.videoWidth/vd.videoHeight)};
     vd.addEventListener('timeupdate',function(){if(vd.duration&&vd._lt>vd.duration-0.7&&vd.currentTime<0.6)vista(it);vd._lt=vd.currentTime})}
   vd.muted=m.orig===0;vd.currentTime=0;vd.play().catch(function(){vd.muted=true;vd.play().catch(function(){})})}
  else{var im=st.querySelector('img');if(im.src!==md.u){im.onload=function(){ajusta(s,it,im.naturalWidth/im.naturalHeight)};im.src=md.u}vT=setTimeout(function(){if(F.act===i)vista(it)},3000)}
  if(md.snd){A.src=md.snd;A.currentTime=0;A.play().catch(function(){})}});
 limpia(i);[i+1].forEach(function(j){if(F.items[j])media(F.items[j])})}
function media(it){if(F.med[it.pid])return F.med[it.pid];var pr=R().media(it.pid).then(function(md){if(!md)delete F.med[it.pid];return md});F.med[it.pid]=pr;return pr}
function limpia(i){Object.keys(F.med).forEach(function(pid){var j=-1;F.items.forEach(function(x,n){if(x.pid===pid)j=n});if(j<0||Math.abs(j-i)>2){F.med[pid].then(function(md){if(!md)return;if(md.vid){var s=D.querySelector('#fdL .fdS[data-pid="'+pid+'"] video');if(s){s.removeAttribute('src');s.remove()}URL.revokeObjectURL(md.u)}});delete F.med[pid]}})}
function salir(){D.querySelectorAll('#fdL video').forEach(function(x){x.pause()});A.pause()}
W.feedAbrir=function(){cargar()};W.feedSalir=salir;
if(W.RED){W.RED.on('post',function(){setTimeout(nuevos,50)});W.RED.on('lista',function(){setTimeout(nuevos,50)});W.RED.on('ev',function(){if($('vFeed').classList.contains('on'))pintaCont()});W.RED.on('arr',function(){if($('vFeed').classList.contains('on'))pintaCont()});W.RED.on('top',function(){if($('vFeed').classList.contains('on'))pintaCont()})}
D.querySelectorAll('.fdTabs button').forEach(function(b){b.onclick=function(){F.tab=b.dataset.t;D.querySelectorAll('.fdTabs button').forEach(function(x){x.classList.toggle('on',x===b)});cargar()}});
$('fdLive').onclick=function(){W.ir(W.MP?'envivo':'inicio')};$('fdBus').onclick=function(){W.ir('buscar')};
W._corrFeed=F;
})();
