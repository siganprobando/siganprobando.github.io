/* Gift FX: regalos ligeros + efectos de sonido sintetizados */
(function(){
var W=window;
/* ---------- REGALO (versión ligera: sin lienzo ni destellos) ---------- */
var box=null,q=[],busy=false;
function ensure(){if(box)return;box=document.createElement('div');box.id='gfxBox';box.innerHTML='<div id="gfxE"></div><div id="gfxT"></div><div id="gfxV"></div>';
 (document.querySelector('.app')||document.body).appendChild(box);var st=document.createElement('style');
 st.textContent='#gfxBox{position:absolute;left:50%;top:34%;z-index:15;pointer-events:none;text-align:center;transform:translate(-50%,-50%) scale(.6);opacity:0;transition:opacity .25s,transform .3s}#gfxBox.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#gfxE{font-size:96px;line-height:1}#gfxT{font-weight:800;font-size:16px;color:#fff;text-shadow:0 2px 4px #000;margin-top:4px;white-space:nowrap}#gfxV{font-weight:900;font-size:22px;color:#ffe14d;text-shadow:0 2px 4px #000}';
 document.head.appendChild(st)}
function play(e,txt,val){ensure();busy=true;document.getElementById('gfxE').textContent=e;document.getElementById('gfxT').textContent=txt;document.getElementById('gfxV').textContent=val?('$'+val):'';
 box.className='on';sfx(val>=20?'fanfarria':'brillo');
 setTimeout(function(){box.className='';setTimeout(function(){busy=false;next()},300)},2200)}
function next(){var x=q.shift();if(x)play(x[0],x[1],x[2])}
W.giftFx=function(e,txt,val){if(q.length>3)return;q.push([e,txt,val]);if(!busy)next()};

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
