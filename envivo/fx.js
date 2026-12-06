/* Gift FX: regalos holográficos con explosión de luces + efectos de sonido sintetizados */
(function(){
var W=window;
/* ---------- REGALO HOLOGRÁFICO ---------- */
var layer=null,cv=null,ctx=null,parts=[],running=false,q=[],busy=false;
function ensure(){if(layer)return;layer=document.createElement('div');layer.id='gfxLayer';
 layer.innerHTML='<canvas id="gfxCv"></canvas><div id="gfxHolo"><div class="gh-rays"></div><div class="gh-ring r1"></div><div class="gh-ring r2"></div><div class="gh-ring r3"></div><div class="gh-emo"><span id="gfxE"></span><span id="gfxE2" class="gh-ghost"></span></div><div class="gh-base"></div><div class="gh-txt" id="gfxT"></div><div class="gh-val" id="gfxV"></div></div>';
 (document.querySelector('.app')||document.body).appendChild(layer);cv=layer.querySelector('canvas');ctx=cv.getContext('2d');
 var st=document.createElement('style');st.textContent=
 '#gfxLayer{position:absolute;inset:0;pointer-events:none;z-index:15;overflow:hidden}#gfxCv{position:absolute;inset:0;width:100%;height:100%}'+
 '#gfxHolo{position:absolute;left:50%;top:38%;width:240px;height:300px;margin:-150px 0 0 -120px;perspective:700px;opacity:0;transform:scale(.2);transition:opacity .35s,transform .55s cubic-bezier(.2,1.6,.4,1)}#gfxHolo.on{opacity:1;transform:scale(1)}#gfxHolo.out{opacity:0;transform:scale(1.6) translateY(-40px);transition:all .6s ease-in}'+
 '.gh-rays{position:absolute;left:50%;top:42%;width:520px;height:520px;margin:-260px 0 0 -260px;background:repeating-conic-gradient(from 0deg,rgba(0,255,240,.22) 0 6deg,transparent 6deg 18deg,rgba(255,60,200,.18) 18deg 24deg,transparent 24deg 36deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 10%,transparent 65%);mask:radial-gradient(circle,#000 10%,transparent 65%);animation:ghspin 6s linear infinite}'+
 '.gh-ring{position:absolute;left:50%;top:42%;border-radius:50%;border:2px solid rgba(0,255,240,.8);box-shadow:0 0 18px #0ff,inset 0 0 18px #0ff;transform-style:preserve-3d}'+
 '.gh-ring.r1{width:190px;height:190px;margin:-95px 0 0 -95px;animation:ghr1 2.2s linear infinite}.gh-ring.r2{width:150px;height:150px;margin:-75px 0 0 -75px;border-color:rgba(255,60,220,.85);box-shadow:0 0 18px #f3c,inset 0 0 18px #f3c;animation:ghr2 1.7s linear infinite}.gh-ring.r3{width:230px;height:230px;margin:-115px 0 0 -115px;border-style:dashed;opacity:.6;animation:ghr3 3s linear infinite}'+
 '.gh-emo{position:absolute;left:50%;top:42%;width:150px;height:150px;margin:-75px 0 0 -75px;transform-style:preserve-3d;animation:ghturn 2.4s ease-in-out infinite}'+
 '.gh-emo span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:110px;line-height:1;filter:drop-shadow(0 0 12px rgba(0,255,240,.9)) drop-shadow(0 0 28px rgba(255,60,220,.7)) saturate(1.3)}'+
 '.gh-emo .gh-ghost{opacity:.35;transform:translateZ(-30px) scale(1.12);filter:blur(2px) hue-rotate(160deg) drop-shadow(0 0 20px #0ff);mix-blend-mode:screen}'+
 '.gh-emo:after{content:"";position:absolute;inset:-10px;background:repeating-linear-gradient(0deg,rgba(0,255,240,.16) 0 2px,transparent 2px 5px);-webkit-mask:radial-gradient(circle,#000 45%,transparent 70%);mask:radial-gradient(circle,#000 45%,transparent 70%);animation:ghscan 1s linear infinite}'+
 '.gh-base{position:absolute;left:50%;top:70%;width:170px;height:34px;margin-left:-85px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,255,240,.85),rgba(0,255,240,.15) 55%,transparent 70%);box-shadow:0 0 30px #0ff;animation:ghpulse .8s ease-in-out infinite alternate}'+
 '.gh-txt{position:absolute;left:-40px;right:-40px;top:80%;text-align:center;font-weight:900;font-size:17px;letter-spacing:.5px;color:#fff;text-shadow:0 0 6px #0ff,0 0 16px #f3c,0 2px 4px #000}'+
 '.gh-val{position:absolute;left:0;right:0;top:91%;text-align:center;font-weight:900;font-size:26px;background:linear-gradient(90deg,#00fff0,#fff,#ff3cdc);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(0,255,240,.8))}'+
 '@keyframes ghspin{to{transform:rotate(360deg)}}@keyframes ghr1{from{transform:rotateX(70deg) rotateZ(0)}to{transform:rotateX(70deg) rotateZ(360deg)}}@keyframes ghr2{from{transform:rotateY(70deg) rotateZ(0)}to{transform:rotateY(70deg) rotateZ(-360deg)}}@keyframes ghr3{from{transform:rotateX(60deg) rotateY(20deg) rotateZ(0)}to{transform:rotateX(60deg) rotateY(20deg) rotateZ(360deg)}}'+
 '@keyframes ghturn{0%,100%{transform:rotateY(-28deg) translateY(4px)}50%{transform:rotateY(28deg) translateY(-8px)}}@keyframes ghscan{from{background-position:0 0}to{background-position:0 10px}}@keyframes ghpulse{from{opacity:.6;transform:scaleX(.9)}to{opacity:1;transform:scaleX(1.08)}}'+
 '#gfxFlash{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.95),rgba(0,255,240,.35) 30%,transparent 65%);opacity:0;transition:opacity .5s}';
 document.head.appendChild(st);var fl=document.createElement('div');fl.id='gfxFlash';layer.appendChild(fl)}
function size(){var r=layer.getBoundingClientRect(),d=Math.min(2,W.devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);return r}
var COLS=['#00fff0','#ff3cdc','#ffe14d','#ffffff','#7c5cff','#ff8a00'];
function burst(x,y,n,pow){for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,s=(Math.random()*.8+.4)*pow;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-pow*.15,l:1,d:.008+Math.random()*.012,c:COLS[i%COLS.length],r:1.5+Math.random()*3,t:Math.random()<.35?'star':(Math.random()<.5?'spark':'dot')})}}
function star(x,y,r){ctx.beginPath();for(var i=0;i<8;i++){var a=i*Math.PI/4,rr=i%2?r*.35:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
function loop(){if(!parts.length){running=false;ctx.clearRect(0,0,cv.width,cv.height);return}running=true;var r=layer.getBoundingClientRect();
 ctx.clearRect(0,0,r.width,r.height);ctx.globalCompositeOperation='lighter';
 for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.vx*=.985;p.l-=p.d;if(p.l<=0){parts.splice(i,1);continue}
  ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=12;
  if(p.t==='star')star(p.x,p.y,p.r*2.2);else if(p.t==='spark'){ctx.strokeStyle=p.c;ctx.lineWidth=p.r*.7;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*3,p.y-p.vy*3);ctx.stroke()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}}
 ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';requestAnimationFrame(loop)}
function play(e,txt,val){ensure();var r=size();busy=true;var big=Math.min(4,1+Math.log2(1+(val||1))/2);
 document.getElementById('gfxE').textContent=e;document.getElementById('gfxE2').textContent=e;document.getElementById('gfxT').textContent=txt;document.getElementById('gfxV').textContent=val?('$'+val):'';
 var h=document.getElementById('gfxHolo');h.className='';void h.offsetWidth;h.className='on';
 var fl=document.getElementById('gfxFlash');fl.style.opacity=1;setTimeout(function(){fl.style.opacity=0},180);
 var cx=r.width/2,cy=r.height*.38;burst(cx,cy,Math.round(90*big),6*big);
 var waves=Math.round(big*2);for(var w=1;w<=waves;w++)(function(w){setTimeout(function(){burst(cx+(Math.random()-.5)*r.width*.7,cy+(Math.random()-.5)*r.height*.4,Math.round(40*big),4*big)},w*420)})(w);
 if(!running)loop();sfx(val>=20?'fanfarria':'brillo');
 if(navigator.vibrate)try{navigator.vibrate(val>=20?[60,40,120]:40)}catch(x){}
 setTimeout(function(){h.className='on out';setTimeout(function(){h.className='';busy=false;next()},600)},2600+Math.min(2000,val*40))}
function next(){var x=q.shift();if(x)play(x[0],x[1],x[2])}
W.giftFx=function(e,txt,val){q.push([e,txt,val]);if(!busy)next()};

/* ---------- SONIDOS ---------- */
var AC=null;function ac(){if(!AC){var C=W.AudioContext||W.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}
document.addEventListener('pointerdown',function(){ac()},{once:true});
function noiseBuf(a,sec){var b=a.createBuffer(1,a.sampleRate*sec,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function out(a){var m=a.createGain();m.gain.value=.9;var c=a.createDynamicsCompressor();m.connect(c);c.connect(a.destination);return m}
var S={
 aplausos:function(a,o){var nb=noiseBuf(a,3),t=a.currentTime;for(var i=0;i<70;i++){var s=a.createBufferSource();s.buffer=nb;var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=900+Math.random()*1800;f.Q.value=1.2;var g=a.createGain();s.connect(f);f.connect(g);g.connect(o);
  var tt=t+Math.random()*2.6*(Math.random()<.8?1:.6);env(g,tt,.003,.5+Math.random()*.4,.06+Math.random()*.05);s.start(tt,Math.random()*2,.15)}},
 risas:function(a,o){var t=a.currentTime;var voces=[[230,1],[310,.8],[180,.7]];voces.forEach(function(v,vi){for(var i=0;i<7;i++){var tt=t+vi*.12+i*.19+Math.random()*.03;var os=a.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(v[0]*(1.15-i*.025),tt);os.frequency.exponentialRampToValueAtTime(v[0]*(.9-i*.02),tt+.14);
  var f1=a.createBiquadFilter();f1.type='bandpass';f1.frequency.value=800;f1.Q.value=4;var f2=a.createBiquadFilter();f2.type='bandpass';f2.frequency.value=1250;f2.Q.value=5;var g=a.createGain();os.connect(f1);os.connect(f2);f1.connect(g);f2.connect(g);g.connect(o);env(g,tt,.02,.55*v[1],.13);os.start(tt);os.stop(tt+.2);
  var n=a.createBufferSource();n.buffer=noiseBuf(a,.1);var nf=a.createBiquadFilter();nf.type='highpass';nf.frequency.value=2500;var ng=a.createGain();n.connect(nf);nf.connect(ng);ng.connect(o);env(ng,tt,.005,.08,.05);n.start(tt)}})},
 tambores:function(a,o){var t=a.currentTime,nb=noiseBuf(a,.2);for(var i=0;i<34;i++){var tt=t+i*.055;var s=a.createBufferSource();s.buffer=nb;var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;var g=a.createGain();s.connect(f);f.connect(g);g.connect(o);env(g,tt,.002,.18+i*.012,.05);s.start(tt)}
  var tc=t+1.95;var c=a.createBufferSource();c.buffer=noiseBuf(a,1.6);var hf=a.createBiquadFilter();hf.type='highpass';hf.frequency.value=5000;var cg=a.createGain();c.connect(hf);hf.connect(cg);cg.connect(o);env(cg,tc,.005,.7,1.4);c.start(tc);
  var k=a.createOscillator();k.frequency.setValueAtTime(140,tc);k.frequency.exponentialRampToValueAtTime(40,tc+.3);var kg=a.createGain();k.connect(kg);kg.connect(o);env(kg,tc,.005,1,.35);k.start(tc);k.stop(tc+.5)},
 bocina:function(a,o){var t=a.currentTime;[0,.35,.7].forEach(function(d,i){[440,554,659].forEach(function(fq){var os=a.createOscillator();os.type='sawtooth';os.frequency.value=fq;var g=a.createGain();os.connect(g);g.connect(o);var tt=t+d;env(g,tt,.02,.12,i===2?.9:.28);os.start(tt);os.stop(tt+1.1)})})},
 wow:function(a,o){var t=a.currentTime;var os=a.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(180,t);os.frequency.linearRampToValueAtTime(320,t+.5);os.frequency.linearRampToValueAtTime(150,t+1.3);var f=a.createBiquadFilter();f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(400,t);f.frequency.linearRampToValueAtTime(900,t+.6);f.frequency.linearRampToValueAtTime(350,t+1.3);var g=a.createGain();os.connect(f);f.connect(g);g.connect(o);env(g,t,.15,.9,1.2);os.start(t);os.stop(t+1.5)},
 abucheo:function(a,o){var t=a.currentTime;for(var v=0;v<5;v++){var os=a.createOscillator();os.type='sawtooth';var b=110+v*17;os.frequency.setValueAtTime(b,t);os.frequency.linearRampToValueAtTime(b*.8,t+1.4);var f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=500;var g=a.createGain();os.connect(f);f.connect(g);g.connect(o);env(g,t+v*.05,.25,.25,1.2);os.start(t);os.stop(t+1.6)}},
 brillo:function(a,o){var t=a.currentTime;[1318,1568,2093,2637,3136].forEach(function(fq,i){var os=a.createOscillator();os.type='triangle';os.frequency.value=fq;var g=a.createGain();os.connect(g);g.connect(o);env(g,t+i*.07,.005,.25,.5);os.start(t+i*.07);os.stop(t+i*.07+.6)})},
 fanfarria:function(a,o){var t=a.currentTime;[[523,0,.15],[659,.15,.15],[784,.3,.15],[1046,.45,.7]].forEach(function(n){[1,2.01].forEach(function(m){var os=a.createOscillator();os.type='square';os.frequency.value=n[0]*m;var f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=3000;var g=a.createGain();os.connect(f);f.connect(g);g.connect(o);env(g,t+n[1],.01,m===1?.16:.05,n[2]);os.start(t+n[1]);os.stop(t+n[1]+n[2]+.1)})});S.brillo(a,o)}
};
function sfx(k){var a=ac();if(!a||!S[k])return;try{S[k](a,out(a))}catch(e){}}
W.giftSfx=sfx;W.GIFT_SFX=[['risas','😂','Risas'],['aplausos','👏','Aplausos'],['tambores','🥁','Redoble'],['wow','😮','¡Wow!'],['bocina','📯','Bocina'],['abucheo','👎','Abucheo']];
})();
