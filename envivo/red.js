/* Gift · red.js — identidad local + red P2P + La Corriente.
   - Tu perfil vive solo en este teléfono: llave ECDSA (WebCrypto) guardada aquí; tu id = huella de la llave; tu código = 4 letras de esa huella.
   - Punto de encuentro: un "hub" PeerJS (cualquier teléfono abierto toma ese papel). Nadie guarda nada en un servidor.
   - La Corriente: cada post entra con fuerza inicial, sube con likes/vistas completas/compartidos y baja con el tiempo.
     Si baja del mínimo, es "arrastrado": todos los teléfonos lo sueltan. El cálculo es igual en todos (mismos eventos -> misma fuerza). */
(function(){
var W=window,D=document;
var CFG={S0:10,W:{l:3,v:1,s:5},HL:6*3600e3,MIN:1,SMAX:40,MAXC:10,MAXHOLD:30,HUB:'giftsp-corriente-hub-v1'};
try{var _o=JSON.parse(localStorage.getItem('gift_corr_cfg')||'null');if(_o)for(var _k in _o)CFG[_k]=_o[_k]}catch(e){}
var R={cfg:CFG,id:localStorage.getItem('gift_id')||null,code:null,ok:false};
if(R.id)R.code=R.id.slice(0,4).toUpperCase();
var EVS={};function on(n,f){(EVS[n]=EVS[n]||[]).push(f)}function emit(n,a){(EVS[n]||[]).forEach(function(f){try{f(a)}catch(e){console.error(e)}})}
R.on=on;
/* ---------- utilidades ---------- */
function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
function b64(b){var s='',a=new Uint8Array(b);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function unb64(s){var t=atob(s),a=new Uint8Array(t.length);for(var i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a}
function canon(o){if(o===null||typeof o!=='object')return JSON.stringify(o);if(Array.isArray(o))return '['+o.map(canon).join(',')+']';return '{'+Object.keys(o).filter(function(k){return o[k]!==undefined}).sort().map(function(k){return JSON.stringify(k)+':'+canon(o[k])}).join(',')+'}'}
var TE=new TextEncoder();
/* pid sincrónico: FNV-1a doble (64 bits) de "dueño|k" -> 16 hex. Solo números/hex, no revela el id completo del dueño. */
function fnv(s,seed){var h=seed>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ('0000000'+h.toString(16)).slice(-8)}
R.pid=function(o,k){var s=String(o)+'|'+String(k);return fnv(s,2166136261)+fnv(s,0x9747b28c)};
R.codeDe=function(o){return String(o||'').slice(0,4).toUpperCase()};
/* ---------- identidad ---------- */
var K={priv:null,pub:null};
function idDe(jwk){return crypto.subtle.digest('SHA-256',TE.encode(jwk.x+'.'+jwk.y)).then(function(h){return hex(h).slice(0,16)})}
R.listo=(function(){
 var s=null;try{s=JSON.parse(localStorage.getItem('gift_llave')||'null')}catch(e){}
 var p=s?Promise.resolve(s):crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']).then(function(kp){return Promise.all([crypto.subtle.exportKey('jwk',kp.publicKey),crypto.subtle.exportKey('jwk',kp.privateKey)])}).then(function(a){var x={pub:{kty:a[0].kty,crv:a[0].crv,x:a[0].x,y:a[0].y},priv:a[1]};localStorage.setItem('gift_llave',JSON.stringify(x));return x});
 return p.then(function(x){K.pub=x.pub;return Promise.all([crypto.subtle.importKey('jwk',x.priv,{name:'ECDSA',namedCurve:'P-256'},false,['sign']),idDe(x.pub)])}).then(function(a){K.priv=a[0];R.id=a[1];R.code=R.codeDe(R.id);localStorage.setItem('gift_id',R.id);R.ok=true;return R})})();
function firmar(o){return crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},K.priv,TE.encode(canon(o))).then(b64)}
var VKEY={};function verificar(o,sig,pub){var k=pub.x+pub.y;var kp=VKEY[k]||(VKEY[k]=crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:pub.x,y:pub.y},{name:'ECDSA',namedCurve:'P-256'},false,['verify']));
 return kp.then(function(key){return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,unb64(sig),TE.encode(canon(o)))}).catch(function(){return false})}
/* objeto firmado = {d:datos, pub, sig}; datos.o debe ser la huella de pub */
function sellar(d){return firmar(d).then(function(sig){return {d:d,pub:K.pub,sig:sig}})}
var OKS={};function valido(x){if(!x||!x.d||!x.pub||!x.sig)return Promise.resolve(false);var key=x.sig;if(OKS[key])return Promise.resolve(true);
 return idDe(x.pub).then(function(id){if(id!==x.d.o)return false;return verificar(x.d,x.sig,x.pub)}).then(function(ok){if(ok)OKS[key]=1;return ok})}
/* ---------- tarjetas de perfil (viajan pegadas a los posts) ---------- */
var CARDS={};try{CARDS=JSON.parse(localStorage.getItem('gift_tarjetas')||'{}')}catch(e){}
var MYCARD=null;
function guardaCards(){var ks=Object.keys(CARDS);if(ks.length>300){ks.sort(function(a,b){return CARDS[a].d.u-CARDS[b].d.u}).slice(0,ks.length-300).forEach(function(k){delete CARDS[k]})}try{localStorage.setItem('gift_tarjetas',JSON.stringify(CARDS))}catch(e){}}
function tomaCard(c){if(!c||!c.d)return Promise.resolve(false);var o=c.d.o;if(o===R.id)return Promise.resolve(false);var y=CARDS[o];if(y&&y.d.u>=c.d.u)return Promise.resolve(false);
 return valido(c).then(function(ok){if(!ok)return false;CARDS[o]=c;guardaCards();emit('card',c.d);return true})}
R.card=function(o){return CARDS[o]?CARDS[o].d:null};R.cards=function(){return Object.keys(CARDS).map(function(k){return CARDS[k].d})};
R.perfil=function(mp){return R.listo.then(function(){var d={o:R.id,n:String(mp&&mp.n||'').slice(0,30),d:String(mp&&mp.d||'').slice(0,150),b:String(mp&&mp.b||'').slice(0,500),as:String(mp&&mp.as||'').slice(0,20000),u:Date.now()};
 return sellar(d).then(function(c){MYCARD=c;try{localStorage.setItem('gift_micard',JSON.stringify(c))}catch(e){}manda({q:'card',c:c});uneHub()})})};
try{MYCARD=JSON.parse(localStorage.getItem('gift_micard')||'null')}catch(e){}
/* ---------- seguidos (solo en este teléfono) ---------- */
var SIG={};try{SIG=JSON.parse(localStorage.getItem('gift_sig')||'{}')}catch(e){}
R.sigo=function(h){return !!SIG[h]};R.seguidos=function(){return Object.keys(SIG).map(function(h){return {h:h,t:SIG[h].t}})};
R.seguir=function(h,si){if(si)SIG[h]={t:Date.now()};else delete SIG[h];localStorage.setItem('gift_sig',JSON.stringify(SIG));emit('sig',h);if(si)conectaH(h)};
/* ---------- base local de la corriente ---------- */
var CDB=null;function cdb(){if(CDB)return CDB;CDB=new Promise(function(ok){try{var r=indexedDB.open('gift_corriente',1);r.onupgradeneeded=function(){r.result.createObjectStore('p',{keyPath:'pid'});r.result.createObjectStore('m',{keyPath:'pid'})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){ok(null)}}catch(e){ok(null)}});return CDB}
function dbPut(st,v){return cdb().then(function(db){if(!db)return;return new Promise(function(ok){var tx=db.transaction(st,'readwrite');tx.objectStore(st).put(v);tx.oncomplete=ok;tx.onerror=ok})})}
function dbDel(st,k){return cdb().then(function(db){if(!db)return;return new Promise(function(ok){var tx=db.transaction(st,'readwrite');tx.objectStore(st).delete(k);tx.oncomplete=ok;tx.onerror=ok})})}
function dbGet(st,k){return cdb().then(function(db){if(!db)return null;return new Promise(function(ok){var g=db.transaction(st).objectStore(st).get(k);g.onsuccess=function(){ok(g.result||null)};g.onerror=function(){ok(null)}})})}
function dbAll(st){return cdb().then(function(db){if(!db)return [];return new Promise(function(ok){var out=[],c=db.transaction(st).objectStore(st).openCursor();c.onsuccess=function(){var x=c.result;if(x){out.push(x.value);x.continue()}else ok(out)};c.onerror=function(){ok(out)}})})}
var P={};          /* pid -> {man:{d,pub,sig}, ev:{}, mine, held} */
var ARR={};try{ARR=JSON.parse(localStorage.getItem('gift_arrastrados')||'{}')}catch(e){}  /* pid -> {b,d,o,k} récords de los arrastrados */
function guardaArr(){var ks=Object.keys(ARR);if(ks.length>600)ks.sort(function(a,b){return ARR[a].d-ARR[b].d}).slice(0,ks.length-600).forEach(function(k){delete ARR[k]});try{localStorage.setItem('gift_arrastrados',JSON.stringify(ARR))}catch(e){}}
function dec(dt){return Math.pow(0.5,Math.max(0,dt)/CFG.HL)}
function fuerza(p,now){now=now||Date.now();var b=p.man.d.b,s=CFG.S0*dec(now-b);for(var k in p.ev){var v=p.ev[k];if(v>0&&v>=b&&v<=now+60000){var w=CFG.W[k.slice(-1)]||0;s+=w*dec(now-v)}}return s}
R.fuerza=function(pid){var p=P[pid];return p?fuerza(p):0};
function cuenta(p,t){var n=0;for(var k in p.ev)if(p.ev[k]>0&&k.slice(-1)===t)n++;return n}
R.info=function(pid){var p=P[pid];if(!p){var a=ARR[pid];return a?{arr:1,b:a.b,d:a.d}:null}var d=p.man.d;return {pid:pid,o:d.o,k:d.k,b:d.b,v:d.v,m:d.m||{},t:d.tm,s:fuerza(p),l:cuenta(p,'l'),vs:cuenta(p,'v'),sh:cuenta(p,'s'),yo:(p.ev[R.id+':l']||0)>0,mine:!!p.mine,held:!!p.held}};
R.lista=function(){return Object.keys(P).map(R.info)};
R.arrastrados=function(){return ARR};
R.dePid=function(o,k){return R.info(R.pid(o,k))};
/* mezcla LWW por clave: gana el |t| mayor (t<0 = deshecho) */
function mezcla(p,ev){var ch=false,now=Date.now()+60000;for(var k in ev){var v=Number(ev[k]);if(!isFinite(v)||Math.abs(v)>now||!/^[a-f0-9]{16}:[lvs]$/.test(k))continue;var y=p.ev[k];if(y===undefined||Math.abs(v)>Math.abs(y)){p.ev[k]=v;ch=true}}return ch}
function persiste(pid){var p=P[pid];if(!p)return;dbPut('p',{pid:pid,man:p.man,ev:p.ev,mine:!!p.mine,held:!!p.held})}
function arrastrar(pid,now){var p=P[pid];if(!p)return;var d=p.man.d;ARR[pid]={b:d.b,d:now||Date.now(),o:d.o,k:d.k,mine:!!p.mine};guardaArr();delete P[pid];delete HAS[pid];dbDel('p',pid);dbDel('m',pid);manda({q:'arr',pid:pid});emit('arr',{pid:pid,o:d.o,k:d.k,b:d.b,d:ARR[pid].d,mine:!!p.mine})}
function revisa(){var now=Date.now();Object.keys(P).forEach(function(pid){if(fuerza(P[pid],now)<CFG.MIN)arrastrar(pid,now)})}
setInterval(revisa,1000);
/* recibir un post de otro teléfono */
function tomaPost(it,de){var man=it&&it.man;if(!man||!man.d)return Promise.resolve(false);var pid=man.d.pid;
 if(ARR[pid]){return Promise.resolve(false)}
 if(P[pid]){var ch=mezcla(P[pid],it.ev||{});if(it.has&&de)tiene(pid,de);if(ch){persiste(pid);emit('ev',pid)}return Promise.resolve(ch)}
 return valido(man).then(function(ok){if(!ok||man.d.pid!==R.pid(man.d.o,man.d.k))return false;if(P[pid])return tomaPost(it,de);var p={man:man,ev:{},mine:man.d.o===R.id,held:false};mezcla(p,it.ev||{});
  if(fuerza(p)<CFG.MIN){ARR[pid]={b:man.d.b,d:Date.now(),o:man.d.o,k:man.d.k};guardaArr();return false}
  P[pid]=p;persiste(pid);if(it.has&&de)tiene(pid,de);if(it.card)tomaCard(it.card);emit('post',pid);return true})}
function resumen(pid,conCard){var p=P[pid];var x={man:p.man,ev:p.ev,has:!!(p.mine||p.held)};if(conCard){var c=p.man.d.o===R.id?MYCARD:CARDS[p.man.d.o];if(c)x.card=c}return x}
/* ---------- tus posts entran a la corriente ---------- */
function mini(src){return new Promise(function(ok){if(!src)return ok('');var im=new Image();im.onload=function(){var s=Math.min(1,200/Math.max(im.width,im.height)),c=D.createElement('canvas');c.width=Math.round(im.width*s)||1;c.height=Math.round(im.height*s)||1;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};im.onerror=function(){ok('')};im.src=src})}
function publicaItem(x){var pid=R.pid(R.id,x.k);if(P[pid]||ARR[pid])return Promise.resolve(false);
 return mini(x.t).then(function(tm){var m=x.m||{};var d={o:R.id,k:String(x.k),pid:pid,b:Date.now(),v:x.tipo==='v'?1:0,tm:tm,m:{txt:String(m.txt||'').slice(0,300),fil:m.fil||0,tpl:m.tpl||'',orig:m.orig,w:x.w||m.w||0,h:x.h||m.h||0}};
  return sellar(JSON.parse(JSON.stringify(d)))}).then(function(man){if(P[pid]||ARR[pid])return false;P[pid]={man:man,ev:{},mine:true,held:false};persiste(pid);emit('post',pid);manda({q:'nuevo',it:resumen(pid,true)});return true})}
R.publicar=function(k){return R.listo.then(function(){return new Promise(function(ok){if(!W.gdb)return ok(false);W.gdb(function(db){if(!db)return ok(false);var g=db.transaction('f').objectStore('f').get(Number(k));g.onsuccess=function(){g.result?publicaItem(g.result).then(ok):ok(false)};g.onerror=function(){ok(false)}})})})};
R.publicaTodo=function(){R.listo.then(publicaTodo)};
R.borrarMio=function(k){var pid=R.pid(R.id,k);if(!P[pid])return;delete P[pid];dbDel('p',pid);ARR[pid]={b:0,d:Date.now(),o:R.id,k:String(k),borrado:1};guardaArr();emit('arr',{pid:pid,borrado:1});sellar({o:R.id,pid:pid,x:1,u:Date.now()}).then(function(s){manda({q:'quita',s:s})})};
function publicaTodo(){if(!W.gTodas)return;W.gTodas(function(a){a.slice().reverse().reduce(function(pr,x){return pr.then(function(){return publicaItem(x)})},Promise.resolve())})}
/* ---------- eventos: like / vista completa / compartir ---------- */
R.evento=function(pid,t,si){var p=P[pid];if(!p||!R.id)return false;var key=R.id+':'+t,y=p.ev[key];
 if(t==='v'&&y>0)return false;if(t==='l'&&(si===(y>0)))return false;
 var now=Date.now();if(y!==undefined&&Math.abs(y)>=now)now=Math.abs(y)+1;var v=(si===false)?-now:now;var ev={};ev[key]=v;mezcla(p,ev);persiste(pid);manda({q:'ev',pid:pid,ev:ev});emit('ev',pid);return true};
/* ---------- red P2P ---------- */
var ICE=function(){return W.ICE||{config:{iceServers:[{urls:['stun:stun.l.google.com:19302']}]}}};
var PEER=null,HUBC=null,HUBP=null,HUBCONNS={},ROSH={},ROS={},CON={},HAS={},PEND={},VIVO={live:'',y:''},hubT=null;
R.peer=function(){return PEER};
function miEntrada(){var c=MYCARD&&MYCARD.d;return {p:PEER&&PEER.id,h:R.id,n:c?c.n:'',live:VIVO.live||'',y:VIVO.y||''}}
R.setVivo=function(v){VIVO={live:(v&&v.live)||'',y:(v&&v.y)||''};uneHub()};
function uneHub(){var e=miEntrada();if(!e.p)return;if(HUBP&&HUBP.open){ROSH[e.p]=e;difundeRos()}else if(HUBC&&HUBC.open){try{HUBC.send({q:'unir',e:e})}catch(x){}}}
function difundeRos(){var l=Object.keys(ROSH).map(function(k){return ROSH[k]});var m={r:'ros',l:l};Object.keys(HUBCONNS).forEach(function(k){try{HUBCONNS[k].send(m)}catch(e){}});tomaRos(l)}
function tomaRos(l){var n={};(l||[]).forEach(function(e){if(e&&e.h&&e.p&&e.h!==R.id&&/^[a-f0-9]{16}$/.test(e.h)){var y=n[e.h];/* misma llave en dos teléfonos (copia restaurada): gana el que está en vivo */if(!y||((e.live||e.y)&&!(y.live||y.y)))n[e.h]=e}});ROS=n;emit('ros',ROS);malla()}
R.ros=function(){return ROS};R.vivoDe=function(h){var e=ROS[h];return e&&(e.live||e.y)?{live:e.live,y:e.y,p:e.p}:null};
function buscaHub(){clearTimeout(hubT);if(!PEER||!PEER.open)return;if(HUBP&&HUBP.open)return;INTENTO=Date.now();
 var c;try{c=PEER.connect(CFG.HUB,{reliable:true})}catch(e){return}var listo=false;
 var t=setTimeout(function(){if(!listo){try{c.close()}catch(e){}serHub()}},7000);
 c.on('open',function(){listo=true;clearTimeout(t);HUBC=c;LASTROS=Date.now();uneHub()});
 c.on('data',function(m){if(m&&m.r==='ros'){LASTROS=Date.now();tomaRos(m.l)}});
 c.on('close',function(){if(HUBC===c){HUBC=null;hubT=setTimeout(buscaHub,800+Math.random()*2500)}});
 c.on('error',function(){})}
/* latido: el hub reenvía la lista cada 12 s; si un teléfono deja de oírlo 35 s, busca (o se vuelve) hub */
var LASTROS=0,INTENTO=0;setInterval(function(){if(HUBP&&HUBP.open)difundeRos();else if(HUBC&&Date.now()-LASTROS>16000){var c=HUBC;HUBC=null;try{c.close()}catch(e){}buscaHub()}},5000);
/* vigilante: si no soy hub ni estoy unido a uno, y no hay intento en curso, vuelvo a buscar */
setInterval(function(){if(PEER&&PEER.disconnected&&!PEER.destroyed){try{PEER.reconnect()}catch(e){}return}if(HUBP&&HUBP.disconnected&&!HUBP.destroyed){try{HUBP.reconnect()}catch(e){}}if(!PEER||!PEER.open)return;if((HUBP&&HUBP.open)||(HUBC&&HUBC.open))return;if(Date.now()-INTENTO<12000)return;buscaHub()},4000);
function serHub(){if(HUBP&&!HUBP.destroyed&&!HUBP.open&&Date.now()-INTENTO<6000)return;if(HUBP)try{HUBP.destroy()}catch(e){}INTENTO=Date.now();var hp=new Peer(CFG.HUB,ICE());HUBP=hp;
 hp.on('open',function(){ROSH={};uneHub()});
 hp.on('connection',function(c){c.on('open',function(){HUBCONNS[c.peer]=c});c.on('data',function(m){if(m&&m.q==='unir'&&m.e&&m.e.p===c.peer){ROSH[c.peer]=m.e;difundeRos()}});c.on('close',function(){delete HUBCONNS[c.peer];delete ROSH[c.peer];difundeRos()});c.on('error',function(){})});
 hp.on('error',function(e){var t=e&&e.type;if(t==='peer-unavailable')return;try{hp.destroy()}catch(x){}if(HUBP===hp)HUBP=null;INTENTO=0;if(t==='unavailable-id')hubT=setTimeout(buscaHub,500+Math.random()*1500)});
 hp.on('disconnected',function(){try{hp.reconnect()}catch(e){}})}
/* conexiones directas entre teléfonos */
function conectaH(h){var e=ROS[h];if(!e||CON[e.p]||!PEER||!PEER.open)return;var c=PEER.connect(e.p,{reliable:true,metadata:{h:R.id}});prepara(c)}
function malla(){var hs=Object.keys(ROS),n=Object.keys(CON).length;hs.sort(function(a,b){return (SIG[b]?1:0)-(SIG[a]?1:0)||(Math.random()-.5)});
 hs.forEach(function(h){if(n>=CFG.MAXC)return;if(!CON[ROS[h].p]){conectaH(h);n++}})}
function prepara(c){CON[c.peer]=c;c._h=(c.metadata||{}).h||null;
 c.on('open',function(){CON[c.peer]=c;holaA(c)});
 c.on('data',function(m){recibe(c,m)});
 c.on('close',function(){if(CON[c.peer]===c)delete CON[c.peer];Object.keys(HAS).forEach(function(pid){delete HAS[pid][c.peer]})});
 c.on('error',function(){if(CON[c.peer]===c)delete CON[c.peer]})}
function holaA(c){var l=Object.keys(P).map(function(pid){return resumen(pid,false)});var cards={};Object.keys(P).forEach(function(pid){var o=P[pid].man.d.o;if(o!==R.id&&CARDS[o])cards[o]=CARDS[o]});
 try{c.send({q:'hola',card:MYCARD,cards:Object.keys(cards).map(function(k){return cards[k]}),l:l})}catch(e){}}
function manda(m,salvo){Object.keys(CON).forEach(function(k){var c=CON[k];if(c.open&&c!==salvo)try{c.send(m)}catch(e){}})}
function tiene(pid,peer){(HAS[pid]=HAS[pid]||{})[peer]=1}
function recibe(c,m){if(!m)return;
 if(m.q==='hola'){if(m.card&&m.card.d){c._h=m.card.d.o;tomaCard(m.card)}(m.cards||[]).forEach(tomaCard);(m.l||[]).reduce(function(pr,it){return pr.then(function(){return tomaPost(it,c.peer)})},Promise.resolve()).then(function(){emit('lista')}).catch(function(e){console.error('corriente hola',e)});return}
 if(m.q==='card'){tomaCard(m.c).then(function(n){if(n)manda(m,c)});return}
 if(m.q==='nuevo'){tomaPost(m.it,c.peer).then(function(n){if(n){var x=resumen(m.it.man.d.pid,true);x.has=false;manda({q:'nuevo',it:x},c)}});return}
 if(m.q==='ev'){var p=P[m.pid];if(p&&mezcla(p,m.ev||{})){persiste(m.pid);emit('ev',m.pid);manda(m,c);if(fuerza(p)<CFG.MIN)arrastrar(m.pid)}return}
 if(m.q==='tengo'){if(P[m.pid])tiene(m.pid,c.peer);return}
 if(m.q==='arr'){var q=P[m.pid];if(q&&fuerza(q)<CFG.MIN)arrastrar(m.pid);else if(q)try{c.send({q:'ev',pid:m.pid,ev:q.ev})}catch(e){}return}
 if(m.q==='quita'){var sq=m.s;if(!sq||!sq.d||sq.d.x!==1)return;var z=P[sq.d.pid];if(!z||z.man.d.o!==sq.d.o)return;valido(sq).then(function(ok){if(!ok||!P[sq.d.pid])return;var pq=sq.d.pid;delete P[pq];delete HAS[pq];dbDel('p',pq);dbDel('m',pq);ARR[pq]={b:z.man.d.b,d:Date.now(),o:sq.d.o,k:z.man.d.k,borrado:1};guardaArr();emit('arr',{pid:pq,borrado:1});manda(m,c)});return}
 if(m.q==='media'){sirve(c,m.pid);return}
 if(m.r==='media'){var cb=PEND[m.pid+'|'+c.peer];if(cb){delete PEND[m.pid+'|'+c.peer];cb(m.no?null:m)}return}
 /* consultas de perfil/galería del dueño (perfil abierto en línea) */
 if(m.q==='perfil'||m.q==='foto'||m.q==='video'){if(W.giftServirGaleria)W.giftServirGaleria(c,m);return}
 if(m.r&&W.giftRespuestaGaleria)W.giftRespuestaGaleria(c,m)}
/* servir media de un post a otro teléfono (mío o copia que guardo) */
function sirve(c,pid){var p=P[pid];function no(){try{c.send({r:'media',pid:pid,no:1})}catch(e){}}if(!p)return no();
 if(p.mine){W.gdb(function(db){if(!db)return no();var g=db.transaction('f').objectStore('f').get(Number(p.man.d.k));g.onsuccess=function(){var x=g.result;if(!x)return no();
   Promise.all([x.v?x.v.arrayBuffer():null,x.snd?x.snd.arrayBuffer():null]).then(function(r){try{c.send({r:'media',pid:pid,d:x.d||'',b:r[0],mime:x.mime||(x.v&&x.v.type)||'',sb:r[1],st:x.snd?x.snd.type:'',t:x.t||''})}catch(e){}})};g.onerror=no});return}
 dbGet('m',pid).then(function(x){if(!x)return no();try{c.send({r:'media',pid:pid,d:x.d||'',b:x.b||null,mime:x.mime||'',sb:x.sb||null,st:x.st||'',t:x.t||''})}catch(e){}})}
/* guardar una copia para poder servirla mientras siga a flote */
function guarda(pid,m){var p=P[pid];if(!p||p.mine)return;var hold=Object.keys(P).filter(function(k){return P[k].held&&k!==pid});
 if(hold.length>=CFG.MAXHOLD){hold.sort(function(a,b){return fuerza(P[a])-fuerza(P[b])});var fuera=hold[0];if(fuerza(P[fuera])>fuerza(p))return;P[fuera].held=false;persiste(fuera);dbDel('m',fuera)}
 dbPut('m',{pid:pid,d:m.d||'',b:m.b||null,mime:m.mime||'',sb:m.sb||null,st:m.st||'',t:m.t||''}).then(function(){if(!P[pid])return dbDel('m',pid);p.held=true;persiste(pid);manda({q:'tengo',pid:pid})})}
function aMedia(m,vid){var r={};if(vid&&m.b){r.u=URL.createObjectURL(new Blob([m.b],{type:m.mime||'video/mp4'}));r.vid=1}else r.u=m.d||m.t;if(m.sb)r.snd=URL.createObjectURL(new Blob([m.sb],{type:m.st}));return r}
function pide(c,pid){return new Promise(function(ok){var key=pid+'|'+c.peer;PEND[key]=ok;try{c.send({q:'media',pid:pid})}catch(e){delete PEND[key];return ok(null)}setTimeout(function(){if(PEND[key]){delete PEND[key];ok(null)}},25000)})}
R.media=function(pid){var p=P[pid];if(!p)return Promise.resolve(null);var vid=!!p.man.d.v;
 if(p.mine)return new Promise(function(ok){W.gdb(function(db){if(!db)return ok(null);var g=db.transaction('f').objectStore('f').get(Number(p.man.d.k));g.onsuccess=function(){var x=g.result;if(!x)return ok(null);var r=x.tipo==='v'?{u:URL.createObjectURL(x.v),vid:1}:{u:x.d};if(x.snd)r.snd=URL.createObjectURL(x.snd);ok(r)};g.onerror=function(){ok(null)}})});
 return dbGet('m',pid).then(function(x){if(x)return aMedia(x,vid);
  var cand=Object.keys(HAS[pid]||{}).filter(function(k){return CON[k]&&CON[k].open});var own=ROS[p.man.d.o];if(own&&CON[own.p]&&cand.indexOf(own.p)<0)cand.push(own.p);
  if(!cand.length&&own){conectaH(p.man.d.o);return new Promise(function(ok){setTimeout(function(){var c=CON[own.p];if(c&&c.open)pide(c,pid).then(function(m){if(m){guarda(pid,m);ok(aMedia(m,vid))}else ok(null)});else ok(null)},4000)})}
  return cand.reduce(function(pr,k){return pr.then(function(r){if(r)return r;return pide(CON[k],pid).then(function(m){if(!m)return null;guarda(pid,m);return aMedia(m,vid)})})},Promise.resolve(null))})};
R.puedeVer=function(pid){var p=P[pid];if(!p)return false;if(p.mine||p.held)return true;if(Object.keys(HAS[pid]||{}).some(function(k){return CON[k]&&CON[k].open}))return true;var own=ROS[p.man.d.o];return !!own};
R.conexion=function(h){var e=ROS[h];return e&&CON[e.p]&&CON[e.p].open?CON[e.p]:null};
R.conectar=function(h){var e=ROS[h];if(!e)return Promise.resolve(null);conectaH(h);return new Promise(function(ok){var n=0;(function mira(){var c=CON[e.p];if(c&&c.open)return ok(c);if(++n>40)return ok(null);setTimeout(mira,250)})()})};
/* ---------- tabla del servidor: solo [post, código, fuerza, hora] ---------- */
R.reporta=function(){if(!W.API)return;var now=Date.now();var l=Object.keys(P).map(function(pid){return [pid,R.codeDe(P[pid].man.d.o),Math.round(fuerza(P[pid],now)*100)/100,now]}).sort(function(a,b){return b[2]-a[2]}).slice(0,50);if(!l.length)return;
 fetch(W.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({ev:'corr',p:l})}).catch(function(){})};
var TOP={};R.top=function(){return TOP};
R.leeTop=function(){if(!W.API)return Promise.resolve();return fetch(W.API+'?ev=corrtop&n=300').then(function(r){return r.json()}).then(function(r){TOP={};(r.l||[]).forEach(function(x,i){TOP[x[0]]=i+1});emit('top',TOP)}).catch(function(){})};
/* ---------- arranque ---------- */
R.iniciar=function(){R.listo.then(function(){
 dbAll('p').then(function(a){a.forEach(function(x){if(ARR[x.pid])return dbDel('p',x.pid);P[x.pid]={man:x.man,ev:x.ev||{},mine:!!x.mine,held:!!x.held}});revisa();emit('lista');publicaTodo()});
 if(typeof Peer==='undefined')return;PEER=new Peer(ICE());
 PEER.on('open',function(){buscaHub();uneHub()});
 PEER.on('connection',function(c){prepara(c)});
 PEER.on('disconnected',function(){try{PEER.reconnect()}catch(e){}});
 PEER.on('error',function(e){if(e&&e.type==='peer-unavailable'&&String(e.message||'').indexOf(CFG.HUB)>=0&&!(HUBP&&HUBP.open)){clearTimeout(hubT);serHub()}});
 setTimeout(R.reporta,15000);setInterval(R.reporta,60000);setTimeout(R.leeTop,3000);setInterval(R.leeTop,120000)})};
/* ---------- copia de seguridad del perfil ---------- */
R.copia=function(mp){var o={app:'gift',v:1,fecha:new Date().toISOString(),llave:JSON.parse(localStorage.getItem('gift_llave')||'null'),perfil:mp||null,seguidos:SIG,nombreChat:localStorage.getItem('ev_nombre')||''};return new Blob([JSON.stringify(o)],{type:'application/json'})};
R.restaurar=function(txt){var o=JSON.parse(txt);if(!o||o.app!=='gift'||!o.llave||!o.llave.pub||!o.llave.priv)throw new Error('Ese archivo no es una copia de Gift');
 return idDe(o.llave.pub).then(function(id){localStorage.setItem('gift_llave',JSON.stringify(o.llave));localStorage.setItem('gift_id',id);localStorage.removeItem('gift_micard');
  if(o.perfil){o.perfil.h=id;localStorage.setItem('gift_perfil',JSON.stringify(o.perfil))}if(o.seguidos)localStorage.setItem('gift_sig',JSON.stringify(o.seguidos));if(o.nombreChat)localStorage.setItem('ev_nombre',o.nombreChat);return id})};
R._dbg=function(){return {hub:!!(HUBP&&HUBP.open),hubc:!!(HUBC&&HUBC.open),ros:ROS,rosh:Object.keys(ROSH).length,vivo:VIVO,con:Object.keys(CON),me:PEER&&PEER.id}};
W.RED=R;
})();
