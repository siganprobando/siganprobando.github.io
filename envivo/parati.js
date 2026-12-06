/* Gift · Para ti: videos y fotos para deslizar. Trae lo de quienes están en línea (P2P) y lo tuyo. */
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
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
var v=D.createElement('div');v.className='view';v.id='vFeed';
v.innerHTML='<div class="fdH"><button id="fdLive">'+ico('live',26)+'</button><div class="fdTabs"><button data-t="sig">Siguiendo</button><button data-t="pt" class="on">Para ti</button></div><button id="fdBus">'+ico('search',24)+'</button></div><div class="fdL" id="fdL"></div>';
var host=$('vHome').parentNode;host.appendChild(v);
var F={tab:'pt',items:[],peer:null,con:{},pend:{},med:{},act:-1,sig:null,gen:0};
function myH(){return W.MP?W.MP.h:''}
function peer(){return new Promise(function(ok){if(F.peer&&F.peer.open)return ok(F.peer);if(typeof Peer==='undefined')return ok(null);if(!F.peer){try{F.peer=new Peer(W.ICE)}catch(e){return ok(null)}F.peer.on('error',function(){})}
 var t=setTimeout(function(){ok(F.peer&&F.peer.open?F.peer:null)},8000);F.peer.on('open',function(){clearTimeout(t);ok(F.peer)})})}
function conecta(h,pid){if(F.con[h]&&F.con[h].open)return Promise.resolve(F.con[h]);return peer().then(function(p){if(!p)return null;return new Promise(function(ok){var c=p.connect(pid,{reliable:true});var t=setTimeout(function(){ok(null)},9000);
 c.on('open',function(){clearTimeout(t);F.con[h]=c;ok(c)});c.on('data',function(m){recibe(h,m)});c.on('close',function(){delete F.con[h]});c.on('error',function(){clearTimeout(t);ok(null)})})})}
function recibe(h,m){if(!m||!m.r)return;var id=h+'|'+m.k;
 if(m.r==='perfil'){var cb=F.pend['p|'+h];delete F.pend['p|'+h];if(cb)cb(m);return}
 var u=null,ex={};if(m.r==='foto'){u=m.d}else if(m.r==='video'){u=URL.createObjectURL(new Blob([m.b],{type:m.mime}));ex.vid=1}
 if(m.sb)ex.snd=URL.createObjectURL(new Blob([m.sb],{type:m.st}));if(u){F.med[id]={u:u,vid:ex.vid,snd:ex.snd};var cb2=F.pend[id];delete F.pend[id];if(cb2)cb2(F.med[id])}}
function listaDe(h,pid){return conecta(h,pid).then(function(c){if(!c)return [];return new Promise(function(ok){F.pend['p|'+h]=function(m){if(m.a&&W.PERF[h])W.PERF[h].a=W.PERF[h].a||m.a;ok((m.fotos||[]).map(function(x){return {h:h,k:String(x.k),t:x.t,v:x.v,m:x.m||{}}}))};setTimeout(function(){if(F.pend['p|'+h]){delete F.pend['p|'+h];ok([])}},10000);c.send({q:'perfil'})})})}
function cargar(){var g=++F.gen;F.items=[];F.act=-1;var L=$('fdL');L.innerHTML='<div class="fdE"><div class="fdW" style="position:static;transform:none"></div>Buscando videos…</div>';
 var pSig=(F.tab==='sig'&&W.MP)?(F.sig?Promise.resolve(F.sig):W.api({ev:'lista',h:myH(),tipo:'sig'}).then(function(r){F.sig={};(r.r||[]).forEach(function(p){F.sig[p.h]=1});return F.sig}).catch(function(){return {}})):Promise.resolve(null);
 Promise.all([W.api({ev:'enlinea'}).catch(function(){return {on:[]}}),pSig]).then(function(r){var on=(r[0].on||[]).filter(function(p){return p.h!==myH()&&p.pid&&(!r[1]||r[1][p.h])}).slice(0,12);
  on.forEach(function(p){W.PERF[p.h]=Object.assign(W.PERF[p.h]||{},p)});
  var ps=on.map(function(p){if(!W.VER[p.h])W.verPerfil(p.h).then(function(){if(g===F.gen)pintaCont()});return listaDe(p.h,p.pid)});
  var mine=new Promise(function(ok){if(F.tab==='sig'||!W.MP)return ok([]);W.gTodas(function(a){ok(a.map(function(x){return {h:myH(),k:String(x.k),t:x.t,v:x.tipo==='v'?1:0,m:x.m||{},mio:x}}))})});
  var hecho=false,otros=[];function mezcla(arr){var porH={};arr.sort(function(a,b){return Number(b.k)-Number(a.k)}).forEach(function(x){(porH[x.h]=porH[x.h]||[]).push(x)});var hs=Object.keys(porH),mix=[];while(hs.some(function(h){return porH[h].length}))hs.forEach(function(h){if(porH[h].length)mix.push(porH[h].shift())});return mix}
  function render(mio){if(g!==F.gen||hecho)return;hecho=true;F.items=mezcla(otros.slice()).concat(mio);F.mio=mio;pinta()}
  mine.then(function(mio){setTimeout(function(){render(mio)},otros.length||!ps.length?0:3500);Promise.all(ps.map(function(pp){return pp.then(function(l){if(g!==F.gen)return;if(!hecho){otros=otros.concat(l);return}
    l.forEach(function(it){var i=F.items.length;F.items.push(it);if(i===0)$('fdL').innerHTML='';slide(it,i);if(IO)IO.observe($('fdL').lastChild)});pintaCont()})})).then(function(){render(mio)})})})}
function pinta(){var L=$('fdL');L.innerHTML='';
 if(!F.items.length){L.innerHTML='<div class="fdE"><b>'+(F.tab==='sig'?'Nadie que sigues está en línea':'Todavía no hay videos aquí')+'</b>Los videos viven en el teléfono de cada persona. Aparecen aquí cuando su dueño tiene Gift abierto.<button id="fdCr">'+(W.MP?'Crear el primero':'Crear mi perfil')+'</button></div>';$('fdCr').onclick=function(){if(W.MP)W.crearAbrir();else W.editar(true)};return}
 F.items.forEach(slide);pintaCont();obs()}
function slide(it,i){var L=$('fdL');{var s=D.createElement('div');s.className='fdS';s.dataset.i=i;var p=W.PERF[it.h]||{h:it.h,n:it.h};
  s.innerHTML='<div class="fdBg" style="background-image:url(\''+it.t+'\')"></div><div class="fdSt"><img alt=""><div class="gcapa"></div></div><div class="fdW"></div><div class="fdP">'+ico('play',64)+'</div><div class="fdH2">'+ico('heart',96)+'</div>'+
   '<div class="fdR"><button class="fAv"><div class="fdAv"></div></button><button class="fLk">'+ico('heart',34)+'<span>0</span></button><button class="fVs">'+ico('play',30)+'<span>0</span></button><button class="fSh">'+ico('share',30)+'<span>Compartir</span></button></div>'+
   '<div class="fdB"><b>@'+W.esc(it.h)+'</b>'+(it.m&&it.m.txt?'<p>'+W.esc(it.m.txt)+'</p>':'')+'</div>';
  var im=s.querySelector('.fdSt img');im.src=it.t;var fl=W.giftFil?W.giftFil(it.m.fil||0):'none';im.style.filter=fl;
  ajusta(s,it,it.m.w&&it.m.h?it.m.w/it.m.h:9/16);var av=s.querySelector('.fdAv');W.avatar(av,p);if(it.h!==myH()&&!(W.VER[it.h]||{}).losigo)av.insertAdjacentHTML('beforeend','<i>+</i>');
  s.querySelector('.fAv').onclick=function(){W.ir('perfil',it.h)};
  s.querySelector('.fLk').onclick=function(){like(it,s)};
  s.querySelector('.fSh').onclick=function(){W.compartir(W.BASE+'?p='+it.h+'&d=1','📲 Mira esto en Gift de @'+it.h)};
  var lt=0;s.addEventListener('click',function(e){if(e.target.closest('.fdR'))return;var n=Date.now();if(n-lt<300){like(it,s,true);var hh=s.querySelector('.fdH2');hh.classList.add('on');setTimeout(function(){hh.classList.remove('on')},600);clearTimeout(s._t);lt=0;return}lt=n;s._t=setTimeout(function(){pausa(s)},300)});
  L.appendChild(s)}}
function ajusta(s,it,ar){var st=s.querySelector('.fdSt'),vw=$('fdL').clientWidth||innerWidth,vh=$('fdL').clientHeight||innerHeight,w=vw,h=w/ar;if(h>vh){h=vh;w=h*ar}
 /* si casi llena la pantalla (vertical), la llena como TikTok */if(ar<0.62&&ar>0.5){w=vw;h=vh;if(vw/vh>ar)h=vw/ar;else w=vh*ar}
 st.style.width=Math.round(w)+'px';st.style.height=Math.round(h)+'px';var c=st.querySelector('.gcapa');c.style.setProperty('--u',(w/100)+'px');if(W.giftCapa)W.giftCapa(c,it.m,it.h,Number(it.k))}
function pintaCont(){D.querySelectorAll('#fdL .fdS').forEach(function(s){var it=F.items[s.dataset.i];if(!it)return;var l=W.lkDe(it.h,it.k);var b=s.querySelector('.fLk');b.classList.toggle('yo',!!l.yo);b.querySelector('span').textContent=W.nfmt(l.n);s.querySelector('.fVs span').textContent=W.nfmt(W.vsDe(it.h,it.k))})}
function like(it,s,solo){if(it.h===myH()&&!solo){}W.darLike(it.h,it.k,!!solo);setTimeout(pintaCont,50);setTimeout(pintaCont,2500)}
function pausa(s){var v=s.querySelector('video');if(!v)return;if(v.paused){v.play().catch(function(){});s.classList.remove('pausa')}else{v.pause();s.classList.add('pausa')}}
var IO=null;function obs(){if(IO)IO.disconnect();IO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>.6)activa(+e.target.dataset.i)})},{root:$('fdL'),threshold:[.6]});D.querySelectorAll('#fdL .fdS').forEach(function(s){IO.observe(s)});activa(0)}
var A=new Audio();A.loop=true;
function activa(i){if(F.act===i)return;F.act=i;D.querySelectorAll('#fdL video').forEach(function(x){x.pause()});A.pause();
 var s=D.querySelector('#fdL .fdS[data-i="'+i+'"]'),it=F.items[i];if(!s||!it)return;s.classList.remove('pausa');
 media(it).then(function(md){if(F.act!==i||!md)return;s.querySelector('.fdW').style.display='none';var st=s.querySelector('.fdSt'),fl=W.giftFil?W.giftFil(it.m.fil||0):'none';
  if(md.vid){var vd=st.querySelector('video');if(!vd){vd=D.createElement('video');vd.playsInline=true;vd.loop=true;vd.setAttribute('playsinline','');vd.style.filter=fl;vd.poster=it.t;st.insertBefore(vd,st.querySelector('.gcapa'));vd.src=md.u;vd.onloadedmetadata=function(){ajusta(s,it,vd.videoWidth/vd.videoHeight)}}
   vd.muted=it.m.orig===0;vd.currentTime=0;vd.play().catch(function(){vd.muted=true;vd.play().catch(function(){})})}
  else{var im=st.querySelector('img');if(im.src!==md.u){im.onload=function(){ajusta(s,it,im.naturalWidth/im.naturalHeight)};im.src=md.u}}
  if(md.snd){A.src=md.snd;A.currentTime=0;A.play().catch(function(){})}
  setTimeout(function(){if(F.act===i)W.contarVista(it.h,it.k,it.h===myH())},1200)});
 limpia(i);[i+1].forEach(function(j){if(F.items[j])media(F.items[j])})}
function media(it){var id=it.h+'|'+it.k;if(F.med[id])return Promise.resolve(F.med[id]);
 if(it.mio){var x=it.mio,r=x.tipo==='v'?{u:URL.createObjectURL(x.v),vid:1}:{u:x.d};if(x.snd)r.snd=URL.createObjectURL(x.snd);F.med[id]=r;return Promise.resolve(r)}
 var c=F.con[it.h];if(!c||!c.open)return Promise.resolve(null);if(F.pend[id])return new Promise(function(ok){var o=F.pend[id];F.pend[id]=function(m){o(m);ok(m)}});
 return new Promise(function(ok){F.pend[id]=ok;c.send({q:it.v?'video':'foto',k:it.k});setTimeout(function(){if(F.pend[id]){delete F.pend[id];ok(null)}},25000)})}
function limpia(i){Object.keys(F.med).forEach(function(id){var j=-1;F.items.forEach(function(x,n){if(x.h+'|'+x.k===id)j=n});if(j>=0&&Math.abs(j-i)>2){var md=F.med[id];if(md.vid){var s=D.querySelector('#fdL .fdS[data-i="'+j+'"] video');if(s){s.removeAttribute('src');s.remove()}URL.revokeObjectURL(md.u)}delete F.med[id]}})}
function salir(){D.querySelectorAll('#fdL video').forEach(function(x){x.pause()});A.pause()}
W.feedAbrir=function(){cargar()};W.feedSalir=salir;
D.querySelectorAll('.fdTabs button').forEach(function(b){b.onclick=function(){if(b.dataset.t==='sig'&&!W.MP){W.editar(true);return}F.tab=b.dataset.t;D.querySelectorAll('.fdTabs button').forEach(function(x){x.classList.toggle('on',x===b)});cargar()}});
$('fdLive').onclick=function(){W.ir(W.MP?'envivo':'inicio')};$('fdBus').onclick=function(){W.ir('buscar')};
})();
