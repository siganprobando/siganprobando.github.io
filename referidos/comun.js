/* Red de Afiliados Siganprobando · conexión a la plataforma (clave pública anon: solo puede llamar funciones) */
window.REF={URL:"https://bqyznlqpengcsvniuybq.supabase.co",ANON:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeXpubHFwZW5nY3N2bml1eWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5ODg3OTksImV4cCI6MjExMzU2NDc5OX0.1cwD3gYEA_TCXRdnBSYpWissMZRL0Ashd54pu6laN5c"};
REF.rpc=function(fn,args){return fetch(REF.URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":REF.ANON,"Authorization":"Bearer "+REF.ANON,"Content-Type":"application/json"},body:JSON.stringify(args||{})}).then(function(r){return r.json();});};
REF.$=function(n){return "$"+Number(n||0).toFixed(2);};
REF.esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
REF.pct=function(normal,cod){normal=Number(normal||0);cod=Number(cod||0);if(!(normal>0)||!(cod<normal))return 0;return Math.round((normal-cod)/normal*100);};
REF.desc=function(r){var p=r?REF.pct(r.precio_normal,r.precio_codigo):0;return p>0?p+"% de descuento":"descuento especial";};
/* Varios negocios (2026-12-24): Aló Chinito + negocios de Sigan probando con combo activo */
REF.BASE="https://siganprobando.github.io/";
REF.lista=[];REF.codigo="";
REF.menu=function(cod,id){id=id||"alochinito";var u=id=="alochinito"?REF.BASE+"alochinito/?":REF.BASE+"negocios/?n="+encodeURIComponent(id)+"&";return u+"ref="+encodeURIComponent(cod);};
REF.cargar=function(){if(REF._p)return REF._p;REF._p=REF.rpc("mt_catalogo",{}).catch(function(){return [];}).then(function(cat){var ids=[{id:"alochinito",logo:"",color:""}];(Array.isArray(cat)?cat:[]).forEach(function(n){ids.push({id:n.id,logo:n.logo||"",color:n.color||""});});
  return Promise.all(ids.map(function(n){return REF.rpc("ref_info",{p_empresa:n.id}).then(function(r){return r&&r.ok?{id:n.id,logo:n.logo,color:n.color,empresa:r.empresa,combo:r.combo,precio_normal:r.precio_normal,precio_codigo:r.precio_codigo}:null;}).catch(function(){return null;});}));
 }).then(function(l){REF.lista=l.filter(Boolean);return REF.lista;});return REF._p;};
REF.pintaLista=function(){var cods=document.querySelectorAll("[data-negocios]");if(!cods.length)return;var h=REF.lista.map(function(n){var ini=REF.esc((n.empresa||"?").charAt(0));
  var logo=n.logo?'<img src="'+REF.esc(n.logo)+'" alt="" style="width:44px;height:44px;border-radius:12px;object-fit:cover;flex:none">':'<div style="width:44px;height:44px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;font-weight:900;background:'+REF.esc(n.color||"#c4161c")+'">'+ini+'</div>';
  var btn=REF.codigo?'<button class="btn sec" type="button" data-comp="'+REF.esc(n.id)+'" style="margin-top:8px">📲 Compartir '+REF.esc(n.empresa)+'</button>':"";
  return '<div class="card"><div style="display:flex;gap:12px;align-items:center">'+logo+'<div><b>'+REF.esc(n.empresa)+'</b><br>🥡 '+REF.esc(n.combo)+' · <b>'+REF.esc(REF.desc(n))+'</b> con tu código</div></div>'+btn+'</div>';}).join("");
  cods.forEach(function(el){el.innerHTML=h||'<div class="card">Pronto más negocios.</div>';el.querySelectorAll("[data-comp]").forEach(function(b){b.onclick=function(){REF.compartir(REF.codigo,b,b.dataset.comp);};});});};
REF.pintaDesc=function(){REF.cargar().then(function(l){if(!l.length)return;var max=0;l.forEach(function(n){max=Math.max(max,REF.pct(n.precio_normal,n.precio_codigo));});var d=max>0?(l.length>1?"hasta "+max+"% de descuento":max+"% de descuento"):"descuento especial";
  REF.info=l[0];document.querySelectorAll("[data-desc]").forEach(function(el){el.textContent=d;});document.querySelectorAll("[data-combo]").forEach(function(el){el.textContent=l.length>1?"el combo":l[0].combo;});document.querySelectorAll("[data-empresa]").forEach(function(el){el.textContent=l.length>1?l.length+" negocios":l[0].empresa;});REF.pintaLista();}).catch(function(){});};
REF.ponCodigo=function(cod){REF.codigo=cod||"";REF.cargar().then(REF.pintaLista);};
REF.mensaje=function(cod,id){var l=REF.lista;if(id){var n=l.filter(function(x){return x.id==id;})[0]||{};return "🥡 Mira el menú de "+(n.empresa||"")+" y pide el "+(n.combo||"combo")+" con mi código "+cod+": te lo llevas con "+REF.desc(n)+". Mi código ya va puesto en este enlace: "+REF.menu(cod,id);}
  if(l.length<=1)return REF.mensaje(cod,(l[0]||{id:"alochinito"}).id);
  return "🥡 Con mi código "+cod+" pides más barato en estos negocios (mi código ya va en cada enlace):\n"+l.map(function(n){return "• "+n.empresa+": "+n.combo+" con "+REF.desc(n)+" → "+REF.menu(cod,n.id);}).join("\n");};
REF.compartir=function(cod,btn,id){var t=REF.mensaje(cod,id),n=id?(REF.lista.filter(function(x){return x.id==id;})[0]||{}):{},ok=function(m){if(btn){var o=btn.dataset.o||btn.textContent;btn.dataset.o=o;btn.textContent=m;setTimeout(function(){btn.textContent=o;},2500);}};
  if(navigator.share){navigator.share({title:"Menú "+(n.empresa||"con mi código"),text:t}).then(function(){ok("✅ Compartido");}).catch(function(){});return;}
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ok("✅ Mensaje copiado, pégalo en WhatsApp o tus redes");}).catch(function(){prompt("Copia este mensaje:",t);});};
