/* Gift Crear: cámara, video 15/60 s, foto, texto, filtros, plantillas, sonido, subir de galería */
(function(){
var W=window,$=function(i){return document.getElementById(i)},CW=540,CH=960;
var st=document.createElement('style');st.textContent=
'.cr{position:fixed;inset:0;z-index:85;background:#000;display:none;overflow:hidden;color:#fff;font-family:inherit}.cr.on{display:block}'+
'.cr #crV{position:absolute;width:2px;height:2px;opacity:0;pointer-events:none}'+
'.cr canvas{position:absolute;left:50%;top:0;height:calc(100% - 92px);aspect-ratio:9/16;max-width:100%;transform:translateX(-50%);border-radius:0 0 22px 22px;object-fit:cover;background:#111}'+
'.crTop{position:absolute;top:12px;left:12px;right:12px;display:flex;align-items:center;justify-content:center;z-index:3}.crTop .crx{position:absolute;left:0;top:0}'+
'.crx,.crSide button,.crSnd{border:0;color:#fff;font-weight:800;cursor:pointer}'+
'.crx{width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.35);font-size:20px}'+
'.crSnd{padding:9px 16px;border-radius:20px;background:linear-gradient(90deg,rgba(0,240,255,.25),rgba(255,43,214,.25));border:1px solid rgba(255,255,255,.25)!important;font-size:14px;max-width:62%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.crSide{position:absolute;right:8px;top:64px;display:flex;flex-direction:column;gap:12px;z-index:3}.crSide button{background:none;display:flex;flex-direction:column;align-items:center;font-size:10px;gap:2px;text-shadow:0 1px 3px #000}'+
'.crSide i{font-style:normal;width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:19px;background:rgba(10,10,25,.45);border:1px solid rgba(255,255,255,.18)}.crSide button.on i{background:linear-gradient(135deg,#00f0ff,#ff2bd6);border-color:transparent}'+
'.crCount{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-size:120px;font-weight:900;z-index:5;text-shadow:0 0 30px #ff2bd6;pointer-events:none}.crCount.on{display:flex}'+
'.crRec{position:absolute;top:62px;left:50%;transform:translateX(-50%);background:#ff2d55;padding:4px 12px;border-radius:12px;font-weight:800;font-size:13px;display:none;z-index:3}.crRec.on{display:block}'+
'.crModes{position:absolute;left:0;right:0;bottom:190px;display:flex;justify-content:center;gap:6px;z-index:3}.crModes button{border:0;background:rgba(0,0,0,.3);color:rgba(255,255,255,.75);font-weight:800;font-size:13px;padding:7px 13px;border-radius:16px}.crModes button.on{background:#fff;color:#111}'+
'.crBot{position:absolute;left:0;right:0;bottom:98px;display:flex;align-items:center;justify-content:space-around;z-index:3}'+
'.crGal{position:absolute;left:14px;top:50%;transform:translateY(-50%);overflow:hidden;padding:0;width:52px;height:52px;border-radius:14px;border:2px solid #fff;background:rgba(255,255,255,.12);color:#fff;font-size:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.crGal small{font-size:9px;font-weight:800;margin-top:2px;position:relative}.crGal span{position:relative}.crGal img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none}.crGal img.ok{display:block}.crGal img.ok~span,.crGal img.ok~small{display:none}'+
'.crShut{width:80px;height:80px;border-radius:50%;border:0;background:none;position:relative;padding:0}.crShut svg{position:absolute;inset:0;transform:rotate(-90deg)}.crShut b{position:absolute;inset:11px;border-radius:50%;background:linear-gradient(135deg,#00f0ff,#ff2bd6 60%,#7c5cff);transition:all .2s}.crShut.foto b{background:#fff}.crShut.rec b{inset:24px;border-radius:9px;background:#ff2d55}'+
'.crSp{width:52px}'+
'.crTabs{position:absolute;left:0;right:0;bottom:0;height:92px;display:flex;justify-content:center;align-items:center;gap:22px;z-index:3;background:#000;padding-left:60px}.crTabs button{border:0;background:none;color:rgba(255,255,255,.45);font-weight:900;font-size:15px;letter-spacing:1px}.crTabs button.on{color:#fff}'+
'.crPanel{position:absolute;left:0;right:0;bottom:92px;z-index:6;background:rgba(10,11,25,.96);border-radius:20px 20px 0 0;padding:14px 12px 16px;display:none;border-top:1px solid rgba(255,255,255,.12)}.crPanel.on{display:block}'+
'.crPanel h5{margin:0 0 10px;font-size:13px;letter-spacing:1px;color:#00f0ff;text-transform:uppercase;display:flex;justify-content:space-between}.crPanel h5 button{background:none;border:0;color:#fff;font-size:15px}'+
'.crRow{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.crRow button{flex:none;min-width:70px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;border-radius:14px;padding:8px 6px;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:3px}.crRow button i{font-style:normal;font-size:22px}.crRow button.on{border-color:#ff2bd6;box-shadow:0 0 12px rgba(255,43,214,.5)}'+
'.crPanel input{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:16px;margin-bottom:10px}'+
'.crSw{width:30px;height:30px;min-width:30px!important;border-radius:50%!important;padding:0!important}'+
'.crPrev{position:absolute;inset:0;z-index:8;background:#000;display:none;flex-direction:column}.crPrev.on{display:flex}.crPrev video,.crPrev img{flex:1;min-height:0;width:100%;object-fit:contain;background:#000}'+
'.crPB{display:flex;gap:10px;padding:14px 12px calc(16px + env(safe-area-inset-bottom))}.crPB button{flex:1;border:0;border-radius:16px;padding:15px;font-weight:900;font-size:15px;color:#fff;background:rgba(255,255,255,.12)}.crPB .go{flex:2;background:linear-gradient(90deg,#00f0ff,#ff2bd6 55%,#7c5cff)}';
document.head.appendChild(st);
var box=document.createElement('div');box.className='cr';box.id='cr';box.innerHTML=
'<video id="crV" playsinline muted autoplay></video><canvas id="crC" width="'+CW+'" height="'+CH+'"></canvas>'+
'<div class="crTop"><button class="crx" id="crX">✕</button><button class="crSnd" id="crSnd">🎵 Agregar sonido</button></div>'+
'<div class="crSide"><button id="crFlip"><i>🔄</i>Girar</button><button id="crFlash"><i>⚡</i>Flash</button><button id="crTimer"><i>⏱</i><span id="crTimerT">No</span></button><button id="crFil"><i>✨</i>Filtros</button><button id="crTpl"><i>🧩</i>Plantillas</button><button id="crTxt"><i>Aa</i>Texto</button></div>'+
'<div class="crRec" id="crRec">● 0:00</div><div class="crCount" id="crCount"></div>'+
'<div class="crModes" id="crModes"><button data-m="60">60 s</button><button data-m="15" class="on">15 s</button><button data-m="foto">FOTO</button><button data-m="texto">TEXTO</button></div>'+
'<div class="crBot"><span class="crSp"></span><button class="crShut" id="crShut"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="5"/><circle id="crProg" cx="40" cy="40" r="37" fill="none" stroke="#ff2d55" stroke-width="5" stroke-dasharray="232.5" stroke-dashoffset="232.5" stroke-linecap="round"/></svg><b></b></button><span class="crSp"></span></div>'+
'<div class="crTabs"><button class="crGal" id="crGal"><img id="crGalI" alt=""><span>🖼</span><small>Subir</small></button><button data-t="live">🔴 LIVE</button><button data-t="cam" class="on">CÁMARA</button><button data-t="tpl">✨ CREAR</button></div>'+
'<div class="crPanel" id="crPanel"></div>'+
'<input type="file" id="crGalF" accept="image/*,video/*" hidden><input type="file" id="crSndF" accept="audio/*" hidden>'+
'<div class="crPrev" id="crPrev"><video id="crPV" playsinline loop></video><img id="crPI" alt=""><div class="crPB"><button id="crRe">↺ Repetir</button><button class="go" id="crPub">Publicar en mi perfil</button></div></div>';
document.body.appendChild(box);

var C=$('crC'),X=C.getContext('2d'),V=$('crV');
var S={open:false,stream:null,facing:'user',fil:0,tpl:0,txt:'',pos:1,col:0,timer:0,mode:'15',bg:null,rec:null,raf:0,t0:0,blob:null,thumb:null,photo:null,music:null,mname:'',ac:null,dest:null,mic:null,torch:false,parts:[],tbg:0};
var FIL=[['none','⚪','Normal'],['brightness(1.08) contrast(1.06) saturate(1.12)','✨','Belleza'],['sepia(.22) saturate(1.35) hue-rotate(-8deg) brightness(1.04)','🌅','Cálido'],['saturate(1.15) hue-rotate(12deg) brightness(1.06) contrast(1.05)','❄️','Frío'],['grayscale(1) contrast(1.15)','🎞','B/N'],['sepia(.55) contrast(1.12) brightness(.96)','📼','Retro'],['saturate(2.2) contrast(1.25) hue-rotate(-20deg)','💜','Neón'],['saturate(1.6) contrast(1.15) brightness(1.05)','🌈','Vivo']];
var COLS=['#ffffff','#ffe14d','#00f0ff','#ff2bd6','#39ff88','#111111'];
var TBG=[['#ff2bd6','#7c5cff'],['#00f0ff','#0044ff'],['#ff9500','#ff2d55'],['#111','#3a3a3c'],['#39ff88','#00a0a0']];
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function wrap(c,t,maxw){var ws=String(t).split(/\s+/),ls=[],l='';ws.forEach(function(w){var p=l?l+' '+w:w;if(c.measureText(p).width>maxw&&l){ls.push(l);l=w}else l=p});if(l)ls.push(l);return ls}
function txt(c,t,x,y,size,color,maxw,stroke){c.font='900 '+size+'px system-ui,Roboto,Arial';c.textAlign='center';c.textBaseline='middle';var ls=wrap(c,t,maxw||CW-60),lh=size*1.15,y0=y-(ls.length-1)*lh/2;
 ls.forEach(function(l,i){if(stroke!==false){c.lineWidth=size/6;c.strokeStyle='rgba(0,0,0,.85)';c.lineJoin='round';c.strokeText(l,x,y0+i*lh)}c.fillStyle=color;c.fillText(l,x,y0+i*lh)})}
function T(){return S.txt.trim()}
/* plantillas: [icono, nombre, texto sugerido, dibujo(c,t) -> true si ya dibujó el texto] */
var TPL=[
 ['⭕','Ninguna','',function(){}],
 ['💠','Marco neón','',function(c,t){var g=c.createLinearGradient(0,0,CW,CH);g.addColorStop(0,'#00f0ff');g.addColorStop(.5,'#ff2bd6');g.addColorStop(1,'#7c5cff');c.save();c.shadowColor='#ff2bd6';c.shadowBlur=24;c.lineWidth=10;c.strokeStyle=g;rr(c,18,18,CW-36,CH-36,34);c.stroke();c.restore()}],
 ['❓','Pregunta','¿Qué pruebo mañana?',function(c,t){c.save();c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=18;c.fillStyle='#fff';rr(c,40,110,CW-80,190,28);c.fill();c.restore();
   var g=c.createLinearGradient(40,0,CW-40,0);g.addColorStop(0,'#00f0ff');g.addColorStop(1,'#ff2bd6');c.fillStyle=g;rr(c,40,110,CW-80,46,{}.x||20);c.fill();c.fillRect(40,136,CW-80,20);
   txt(c,'PREGUNTA DEL DÍA',CW/2,133,22,'#fff',CW-100,false);txt(c,T()||'¿Qué pruebo mañana?',CW/2,228,34,'#111',CW-120,false);return true}],
 ['🔥','Oferta','Solo hoy',function(c,t){c.save();c.translate(CW/2,150);c.rotate(-.06);c.fillStyle='#ff2d55';c.shadowColor='#ff2d55';c.shadowBlur=20;rr(c,-200,-55,400,110,18);c.fill();c.restore();
   txt(c,'🔥 OFERTA 🔥',CW/2,150,52,'#fff',420,false);c.fillStyle='#ffe14d';rr(c,60,CH-230,CW-120,110,22);c.fill();txt(c,T()||'Solo hoy',CW/2,CH-175,44,'#111',CW-150,false);return true}],
 ['🎬','Cine','Mi historia',function(c,t){c.fillStyle='#000';c.fillRect(0,0,CW,120);c.fillRect(0,CH-170,CW,170);c.fillStyle='rgba(255,255,255,.5)';for(var i=0;i<9;i++){c.fillRect(22+i*60,48,28,18)}
   txt(c,T()||'Mi historia',CW/2,CH-90,36,'#fff',CW-60,false);return true}],
 ['🖼','Polaroid','Un día bonito',function(c,t){c.fillStyle='#f6f2ea';c.fillRect(0,0,CW,40);c.fillRect(0,0,40,CH);c.fillRect(CW-40,0,40,CH);c.fillRect(0,CH-230,CW,230);
   c.save();c.font='italic 700 40px Georgia,serif';c.fillStyle='#333';c.textAlign='center';c.textBaseline='middle';c.fillText(T()||'Un día bonito',CW/2,CH-120);c.restore();return true}],
 ['🏆','Top 3','Uno, Dos, Tres',function(c,t){var it=(T()||'Uno, Dos, Tres').split(',').slice(0,3);c.fillStyle='rgba(5,6,20,.6)';rr(c,30,90,CW-60,90+it.length*84,26);c.fill();
   txt(c,'🏆 MI TOP 3',CW/2,135,36,'#ffe14d',CW-100);it.forEach(function(x,i){c.font='900 34px system-ui,Roboto,Arial';c.textAlign='left';c.textBaseline='middle';c.fillStyle=['#ffe14d','#d9d9d9','#ff9a3d'][i];c.fillText((i+1)+'.',60,215+i*84);c.fillStyle='#fff';c.fillText(x.trim().slice(0,22),110,215+i*84)});return true}],
 ['🎉','Fiesta','¡A celebrar!',function(c,t,n){if(!S.parts.length)for(var i=0;i<70;i++)S.parts.push([Math.random()*CW,Math.random()*CH,4+Math.random()*7,1+Math.random()*3,Math.floor(Math.random()*5)]);
   var cs=['#ff2bd6','#00f0ff','#ffe14d','#39ff88','#ff2d55'];S.parts.forEach(function(p){p[1]+=p[3];if(p[1]>CH)p[1]=-10;c.fillStyle=cs[p[4]];c.fillRect(p[0]+Math.sin((p[1]+n/8)/30)*10,p[1],p[2],p[2]*1.6)})}],
 ['💖','Corazones','Te quiero',function(c,t,n){if(!S.parts.length)for(var i=0;i<18;i++)S.parts.push([Math.random()*CW,CH+Math.random()*CH,22+Math.random()*24,1+Math.random()*2]);
   c.textAlign='center';c.textBaseline='middle';S.parts.forEach(function(p){p[1]-=p[3];if(p[1]<-40)p[1]=CH+40;c.font=p[2]+'px serif';c.globalAlpha=.85;c.fillText('💖',p[0]+Math.sin(p[1]/40)*14,p[1])});c.globalAlpha=1}],
 ['🛍','Tienda','Pide por WhatsApp',function(c,t){var g=c.createLinearGradient(0,CH-240,0,CH);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.85)');c.fillStyle=g;c.fillRect(0,CH-240,CW,240);
   c.fillStyle='#39ff88';rr(c,40,CH-150,CW-80,84,42);c.fill();txt(c,'🛍 '+(T()||'Pide por WhatsApp'),CW/2,CH-108,32,'#05260f',CW-110,false);return true}]
];
var POS=[0.18,0.5,0.8];
function frame(){if(!S.open)return;S.raf=requestAnimationFrame(frame);var c=X,n=performance.now()/16;
 c.save();c.fillStyle='#000';c.fillRect(0,0,CW,CH);
 if(S.mode==='texto'){var b=TBG[S.tbg],g=c.createLinearGradient(0,0,CW,CH);g.addColorStop(0,b[0]);g.addColorStop(1,b[1]);c.fillStyle=g;c.fillRect(0,0,CW,CH)}
 else{var src=S.bg||(V.readyState>=2?V:null);if(src){var sw=src.videoWidth||src.naturalWidth||src.width,sh=src.videoHeight||src.naturalHeight||src.height;
   if(sw&&sh){var s=Math.max(CW/sw,CH/sh),dw=sw*s,dh=sh*s;c.filter=FIL[S.fil][0];if(!S.bg&&S.facing==='user'){c.translate(CW,0);c.scale(-1,1)}c.drawImage(src,(CW-dw)/2,(CH-dh)/2,dw,dh)}}}
 c.restore();c.filter='none';
 var done=TPL[S.tpl][3](c,T(),n);
 if(!done&&(T()||S.mode==='texto'))txt(c,T()||'Escribe algo ✍️',CW/2,CH*POS[S.pos],S.mode==='texto'?52:42,COLS[S.col],CW-70,S.mode!=='texto');
 c.save();c.font='800 18px system-ui,Roboto,Arial';c.textAlign='right';c.fillStyle='rgba(255,255,255,.75)';c.shadowColor='#000';c.shadowBlur=4;c.fillText('🎁 Gift'+(W.MP?' · @'+W.MP.h:''),CW-22,CH-24);c.restore();
 if(S.rec){var el=(Date.now()-S.t0)/1000,du=Number(S.mode)||15;$('crProg').setAttribute('stroke-dashoffset',String(232.5*(1-Math.min(1,el/du))));$('crRec').textContent='● 0:'+('0'+Math.floor(el)).slice(-2)+' / 0:'+('0'+du).slice(-2);if(el>=du)parar()}}
function cam(){if(S.stream)S.stream.getTracks().forEach(function(t){t.stop()});S.stream=null;S.torch=false;$('crFlash').classList.remove('on');
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){aviso('Tu navegador no deja usar la cámara. Usa «Subir».');return Promise.resolve()}
 return navigator.mediaDevices.getUserMedia({video:{facingMode:S.facing,width:{ideal:720},height:{ideal:1280}},audio:{echoCancellation:true,noiseSuppression:true}}).then(function(s){S.stream=s;V.srcObject=new MediaStream(s.getVideoTracks());V.play().catch(function(){})})
  .catch(function(){return navigator.mediaDevices.getUserMedia({video:{facingMode:S.facing}}).then(function(s){S.stream=s;V.srcObject=s;V.play().catch(function(){})}).catch(function(){aviso('Permite la cámara para grabar, o usa «Subir».')})})}
function aviso(t){if(W.toast)W.toast(t)}
function galMini(){try{W.gTodas(function(a){var i=$('crGalI');if(a&&a[0]&&a[0].t){i.src=a[0].t;i.className='ok'}})}catch(e){}}
function abrir(){if(!W.MP){if(W.editar)W.editar();return}galMini();S.open=true;S.bg=null;S.blob=null;box.classList.add('on');history.pushState({cr:1},'',location.href);modo(S.mode);cam();frame()}
function cerrar(fromPop){if(S.rec)try{S.rec.stop()}catch(e){}S.rec=null;S.open=false;cancelAnimationFrame(S.raf);if(S.stream)S.stream.getTracks().forEach(function(t){t.stop()});S.stream=null;V.srcObject=null;
 if(S.music)S.music.pause();box.classList.remove('on');$('crPrev').classList.remove('on');panel('');var pv=$('crPV');pv.pause();if(pv.src.indexOf('blob:')===0)URL.revokeObjectURL(pv.src);pv.removeAttribute('src');if(!fromPop&&history.state&&history.state.cr)history.back()}
W.addEventListener('popstate',function(){if(S.open)cerrar(true)});
function modo(m){S.mode=m;document.querySelectorAll('#crModes button').forEach(function(b){b.classList.toggle('on',b.dataset.m===m)});$('crShut').classList.toggle('foto',m==='foto'||m==='texto');if(m==='texto'&&!S.txt)panelTexto()}
document.querySelectorAll('#crModes button').forEach(function(b){b.onclick=function(){if(!S.rec)modo(b.dataset.m)}});
document.querySelectorAll('.crTabs button[data-t]').forEach(function(b){b.onclick=function(){var t=b.dataset.t;if(t==='live'){cerrar();setTimeout(function(){W.ir('sala',W.MP.h,true)},60);return}document.querySelectorAll('.crTabs button[data-t]').forEach(function(x){x.classList.toggle('on',x===b)});if(t==='tpl')$('crTpl').onclick();else panel('')}});
$('crX').onclick=function(){cerrar()};
$('crFlip').onclick=function(){if(S.rec)return;S.bg=null;S.facing=S.facing==='user'?'environment':'user';cam()};
$('crFlash').onclick=function(){var t=S.stream&&S.stream.getVideoTracks()[0];var cap=t&&t.getCapabilities?t.getCapabilities():{};if(!cap.torch){aviso(S.facing==='user'?'Gira a la cámara de atrás para usar el flash':'Tu teléfono no deja usar el flash aquí');return}
 S.torch=!S.torch;t.applyConstraints({advanced:[{torch:S.torch}]}).catch(function(){});$('crFlash').classList.toggle('on',S.torch)};
$('crTimer').onclick=function(){S.timer=S.timer===0?3:S.timer===3?10:0;$('crTimerT').textContent=S.timer?S.timer+' s':'No';$('crTimer').classList.toggle('on',!!S.timer)};
function panel(h){var p=$('crPanel');if(!h){p.classList.remove('on');p.innerHTML='';return}p.innerHTML=h;p.classList.add('on');var x=p.querySelector('.crCl');if(x)x.onclick=function(){panel('')}}
$('crFil').onclick=function(){panel('<h5>Filtros <button class="crCl">✓</button></h5><div class="crRow">'+FIL.map(function(f,i){return '<button data-i="'+i+'" class="'+(i===S.fil?'on':'')+'"><i>'+f[1]+'</i>'+f[2]+'</button>'}).join('')+'</div>');
 document.querySelectorAll('#crPanel .crRow button').forEach(function(b){b.onclick=function(){S.fil=+b.dataset.i;document.querySelectorAll('#crPanel .crRow button').forEach(function(x){x.classList.toggle('on',x===b)});$('crFil').classList.toggle('on',S.fil>0)}})};
$('crTpl').onclick=function(){panel('<h5>Plantillas <button class="crCl">✓</button></h5><div class="crRow">'+TPL.map(function(f,i){return '<button data-i="'+i+'" class="'+(i===S.tpl?'on':'')+'"><i>'+f[0]+'</i>'+f[1]+'</button>'}).join('')+'</div>');
 document.querySelectorAll('#crPanel .crRow button').forEach(function(b){b.onclick=function(){S.tpl=+b.dataset.i;S.parts=[];document.querySelectorAll('#crPanel .crRow button').forEach(function(x){x.classList.toggle('on',x===b)});$('crTpl').classList.toggle('on',S.tpl>0)}})};
function panelTexto(){var ph=TPL[S.tpl][2]||'Escribe tu texto';panel('<h5>Texto <button class="crCl">✓</button></h5><input id="crTI" maxlength="90" placeholder="'+ph+'" value="'+String(S.txt).replace(/"/g,'&quot;')+'">'+
 '<div class="crRow" id="crCo">'+COLS.map(function(c,i){return '<button class="crSw'+(i===S.col?' on':'')+'" data-i="'+i+'" style="background:'+c+'"></button>'}).join('')+'<button data-p="0" class="'+(S.pos===0?'on':'')+'">⬆ Arriba</button><button data-p="1" class="'+(S.pos===1?'on':'')+'">⏺ Centro</button><button data-p="2" class="'+(S.pos===2?'on':'')+'">⬇ Abajo</button>'+
 (S.mode==='texto'?TBG.map(function(b,i){return '<button class="crSw" data-b="'+i+'" style="background:linear-gradient(135deg,'+b[0]+','+b[1]+')"></button>'}).join(''):'')+'</div>');
 var i=$('crTI');i.oninput=function(){S.txt=i.value;$('crTxt').classList.toggle('on',!!S.txt.trim())};setTimeout(function(){i.focus()},50);
 document.querySelectorAll('#crCo button').forEach(function(b){b.onclick=function(){if(b.dataset.i!=null){S.col=+b.dataset.i;document.querySelectorAll('#crCo [data-i]').forEach(function(x){x.classList.toggle('on',x===b)})}else if(b.dataset.p!=null){S.pos=+b.dataset.p;document.querySelectorAll('#crCo [data-p]').forEach(function(x){x.classList.toggle('on',x===b)})}else S.tbg=+b.dataset.b}})}
$('crTxt').onclick=panelTexto;
$('crSnd').onclick=function(){if(S.music){S.music.pause();S.music=null;S.mname='';$('crSnd').textContent='🎵 Agregar sonido';return}$('crSndF').click()};
$('crSndF').onchange=function(){var f=this.files&&this.files[0];this.value='';if(!f)return;var a=new Audio(URL.createObjectURL(f));a.loop=true;a.crossOrigin='anonymous';S.music=a;S.mnode=null;S.mname=f.name.replace(/\.[^.]+$/,'').slice(0,28);$('crSnd').textContent='🎵 '+S.mname+'  ✕';a.play().then(function(){setTimeout(function(){if(!S.rec)a.pause()},4000)}).catch(function(){})};
$('crGal').onclick=function(){if(!S.rec)$('crGalF').click()};
$('crGalF').onchange=function(){var f=this.files&&this.files[0];this.value='';if(!f)return;
 if(/^video\//.test(f.type)){if(f.size>40e6){aviso('Ese video pesa mucho (más de 40 MB). Prueba uno más corto.');return}S.blob=f;S.photo=null;var v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=URL.createObjectURL(f);
   v.onloadeddata=function(){v.currentTime=Math.min(.5,(v.duration||1)/2)};v.onseeked=function(){S.thumb=mini(v,v.videoWidth,v.videoHeight);URL.revokeObjectURL(v.src);previa()};v.onerror=function(){aviso('No pude abrir ese video')};return}
 var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){S.bg=im;if(S.mode!=='foto')modo('foto');aviso('Ponle filtro, plantilla o texto y toca el botón 📸')};im.src=r.result};r.readAsDataURL(f)};
function mini(src,w,h){var s=Math.min(1,320/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}
function cuenta(cb){if(!S.timer){cb();return}var n=S.timer,el=$('crCount');el.classList.add('on');el.textContent=n;var t=setInterval(function(){n--;if(n<=0){clearInterval(t);el.classList.remove('on');cb()}else el.textContent=n},1000)}
$('crShut').onclick=function(){panel('');if(S.rec){parar();return}if(S.mode==='foto'||S.mode==='texto')cuenta(foto);else cuenta(grabar)};
function foto(){S.photo=C.toDataURL('image/jpeg',.88);S.thumb=mini(C,CW,CH);S.blob=null;if(W.giftSfx)try{W.giftSfx('brillo')}catch(e){}previa()}
function audioMix(){try{if(!S.ac)S.ac=new (W.AudioContext||W.webkitAudioContext)();var ac=S.ac;if(ac.state==='suspended')ac.resume();var d=ac.createMediaStreamDestination();
  var at=S.stream&&S.stream.getAudioTracks();if(at&&at.length&&!S.bg){var m=ac.createMediaStreamSource(new MediaStream(at));m.connect(d)}
  if(S.music){if(!S.mnode)S.mnode=ac.createMediaElementSource(S.music);try{S.mnode.disconnect()}catch(e){}var gn=ac.createGain();gn.gain.value=.8;S.mnode.connect(gn);gn.connect(d);S.mnode.connect(ac.destination);S.music.currentTime=0;S.music.play().catch(function(){})}
  return d.stream.getAudioTracks()}catch(e){return []}}
function tipo(){var l=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm','video/mp4'];for(var i=0;i<l.length;i++)if(W.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(l[i]))return l[i];return ''}
function grabar(){if(!W.MediaRecorder||!C.captureStream){aviso('Tu navegador no deja grabar video aquí. Usa «Subir».');return}
 var vs=C.captureStream(30),tr=vs.getVideoTracks().concat(audioMix()),ms=new MediaStream(tr),mt=tipo(),ch=[];
 try{S.rec=new MediaRecorder(ms,mt?{mimeType:mt,videoBitsPerSecond:1100000,audioBitsPerSecond:96000}:{})}catch(e){try{S.rec=new MediaRecorder(ms)}catch(e2){aviso('No pude empezar a grabar');return}}
 S.rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
 S.rec.onstop=function(){if(S.music)S.music.pause();var b=new Blob(ch,{type:(S.rec&&S.rec.mimeType||mt||'video/webm').split(';')[0]});S.rec=null;$('crShut').classList.remove('rec');$('crRec').classList.remove('on');$('crProg').setAttribute('stroke-dashoffset','232.5');
  if(b.size<2000){aviso('El video quedó vacío, intenta de nuevo');return}S.blob=b;S.photo=null;previa()};
 S.t0=Date.now();S.thumb=null;S.rec.start(1000);$('crShut').classList.add('rec');$('crRec').classList.add('on');setTimeout(function(){if(S.rec)S.thumb=mini(C,CW,CH)},600)}
function parar(){if(!S.rec)return;if(Date.now()-S.t0<1000){setTimeout(parar,1000-(Date.now()-S.t0));return}try{S.rec.stop()}catch(e){}}
function previa(){var p=$('crPrev'),v=$('crPV'),i=$('crPI');p.classList.add('on');
 if(S.blob){i.style.display='none';v.style.display='block';v.src=URL.createObjectURL(S.blob);v.muted=false;v.play().catch(function(){v.muted=true;v.play().catch(function(){})})}
 else{v.style.display='none';i.style.display='block';i.src=S.photo}}
$('crRe').onclick=function(){var v=$('crPV');v.pause();if(v.src.indexOf('blob:')===0)URL.revokeObjectURL(v.src);v.removeAttribute('src');$('crPrev').classList.remove('on');S.blob=null;S.photo=null};
$('crPub').onclick=function(){var it={k:Date.now()*10,t:S.thumb||S.photo};if(S.blob){it.tipo='v';it.v=S.blob;it.mime=S.blob.type}else it.d=S.photo;if(!it.t){aviso('Espera un segundo…');return}
 W.gdb(function(db){if(!db){aviso('Tu navegador no deja guardar aquí');return}var tx=db.transaction('f','readwrite');tx.objectStore('f').put(it);tx.oncomplete=function(){S.txt='';S.tpl=0;S.fil=0;S.parts=[];['crTxt','crTpl','crFil'].forEach(function(i){$(i).classList.remove('on')});aviso(S.blob?'🎬 Video publicado en tu perfil':'📸 Foto publicada en tu perfil');cerrar();if(W.gMini)W.gMini();setTimeout(function(){if(W.ir)W.ir('perfil',W.MP.h)},80)};tx.onerror=function(){aviso('No pude guardar. ¿Tu teléfono tiene poco espacio?')}})};
W.crearAbrir=abrir;W._crS=S;
})();
