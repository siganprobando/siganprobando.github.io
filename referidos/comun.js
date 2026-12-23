/* Red de Afiliados Siganprobando · conexión a la plataforma (clave pública anon: solo puede llamar funciones) */
window.REF={URL:"https://bqyznlqpengcsvniuybq.supabase.co",ANON:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeXpubHFwZW5nY3N2bml1eWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5ODg3OTksImV4cCI6MjExMzU2NDc5OX0.1cwD3gYEA_TCXRdnBSYpWissMZRL0Ashd54pu6laN5c"};
REF.rpc=function(fn,args){return fetch(REF.URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":REF.ANON,"Authorization":"Bearer "+REF.ANON,"Content-Type":"application/json"},body:JSON.stringify(args||{})}).then(function(r){return r.json();});};
REF.$=function(n){return "$"+Number(n||0).toFixed(2);};
REF.esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
REF.pct=function(normal,cod){normal=Number(normal||0);cod=Number(cod||0);if(!(normal>0)||!(cod<normal))return 0;return Math.round((normal-cod)/normal*100);};
REF.desc=function(r){var p=r?REF.pct(r.precio_normal,r.precio_codigo):0;return p>0?p+"% de descuento":"descuento especial";};
REF.pintaDesc=function(){REF.rpc("ref_info",{p_empresa:"alochinito"}).then(function(r){if(!r||!r.ok)return;REF.info=r;var d=REF.desc(r);document.querySelectorAll("[data-desc]").forEach(function(el){el.textContent=d;});document.querySelectorAll("[data-combo]").forEach(function(el){el.textContent=r.combo;});document.querySelectorAll("[data-empresa]").forEach(function(el){el.textContent=r.empresa;});}).catch(function(){});};
REF.menu=function(cod){return "https://siganprobando.github.io/alochinito/?ref="+encodeURIComponent(cod);};
REF.mensaje=function(cod){var r=REF.info||{};return "🥡 Mira el menú de "+(r.empresa||"Aló Chinito")+" y pide el "+(r.combo||"Combo Estrella")+" con mi código "+cod+": te lo llevas con "+REF.desc(r)+". Mi código ya va puesto en este enlace: "+REF.menu(cod);};
REF.compartir=function(cod,btn){var t=REF.mensaje(cod),ok=function(m){if(btn){var o=btn.dataset.o||btn.textContent;btn.dataset.o=o;btn.textContent=m;setTimeout(function(){btn.textContent=o;},2500);}};
  if(navigator.share){navigator.share({title:"Menú "+((REF.info||{}).empresa||"Aló Chinito"),text:t}).then(function(){ok("✅ Compartido");}).catch(function(){});return;}
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ok("✅ Mensaje copiado, pégalo en WhatsApp o tus redes");}).catch(function(){prompt("Copia este mensaje:",t);});};
