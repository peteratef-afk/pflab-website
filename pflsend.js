/* PFL form sender: every submission goes to TWO services so one outage can't lose it.
   1) Web3Forms (fast, confirms delivery)  2) FormSubmit (standard POST in a hidden frame).
   Drop-in for fetch(url, opts): resolves like a Response when Web3Forms confirms,
   rejects if Web3Forms fails or takes over 10 seconds (FormSubmit keeps going regardless). */
(function(){
  var W3KEY='99252023-fc0c-42b6-99ad-ee6ba913f8d9', FS='https://formsubmit.co/info@pflab.com.au', n=0;
  function viaFormSubmit(d){
    try{
      var name='pflsink'+(++n),fr=document.createElement('iframe');fr.name=name;fr.style.display='none';document.body.appendChild(fr);
      var f=document.createElement('form');f.method='POST';f.action=FS;f.target=name;f.style.display='none';
      var x={};for(var k in d)x[k]=d[k];x._captcha='false';x._next='https://www.pflab.com.au/robots.txt';
      for(var k2 in x){var i=document.createElement('input');i.type='hidden';i.name=k2;i.value=(x[k2]==null||x[k2]==='')?'-':String(x[k2]);f.appendChild(i)}
      document.body.appendChild(f);f.submit();setTimeout(function(){f.remove()},2000);setTimeout(function(){fr.remove()},120000);
    }catch(e){}
  }
  function viaWeb3(d){
    var w={access_key:W3KEY,from_name:'PFL Website',subject:d._subject||'PFL website form'};
    if(d._replyto)w.replyto=d._replyto;
    for(var k in d){if(k.charAt(0)!=='_')w[k]=d[k]}
    var ctl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctl)ctl.abort()},10000);
    return fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(w),signal:ctl?ctl.signal:undefined})
      .then(function(r){clearTimeout(t);return r.json().then(function(j){if(!r.ok||!j.success)throw new Error('w3');return j})});
  }
  window.pflSend=function(url,opts){
    var d={};try{d=JSON.parse(opts&&opts.body||'{}')}catch(e){}
    viaFormSubmit(d);
    return viaWeb3(d).then(function(){return {ok:true,status:200,json:function(){return Promise.resolve({success:'true'})}}});
  };
})();
