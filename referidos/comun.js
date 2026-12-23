/* Red de Afiliados Siganprobando · conexión a la plataforma (clave pública anon: solo puede llamar funciones) */
window.REF={URL:"https://bqyznlqpengcsvniuybq.supabase.co",ANON:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeXpubHFwZW5nY3N2bml1eWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5ODg3OTksImV4cCI6MjExMzU2NDc5OX0.1cwD3gYEA_TCXRdnBSYpWissMZRL0Ashd54pu6laN5c"};
REF.rpc=function(fn,args){return fetch(REF.URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":REF.ANON,"Authorization":"Bearer "+REF.ANON,"Content-Type":"application/json"},body:JSON.stringify(args||{})}).then(function(r){return r.json();});};
REF.$=function(n){return "$"+Number(n||0).toFixed(2);};
REF.esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
