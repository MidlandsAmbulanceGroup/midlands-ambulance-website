// After a quote or training Cognito form is submitted, copy the entry to the UKMRG Control Centre (Client Hub pipeline),
// then send the visitor to the matching thank-you page. Cognito keeps the entry and sends its emails either way, so a failed
// copy never stops the visitor. Careers forms have no data-thanks and are not copied.
(function(){
  var INTAKE='https://mag-sag-operations-ukrmg.vercel.app/api/intake?key=mag-website';
  function flat(o,p,out){Object.keys(o||{}).forEach(function(k){var v=o[k];if(/^\$|^(Id|Entry|Form|Order)$/.test(k)||v==null||v==='')return;
    if(Array.isArray(v)){v=v.map(function(x){return x&&typeof x==='object'?(x.FirstAndLast||x.Name||JSON.stringify(x)):x;}).join(', ');if(v)out[p+k]=v;}
    else if(typeof v==='object'){if(v.FirstAndLast)out[p+k]=v.FirstAndLast;else if(v.FullAddress)out[p+k]=v.FullAddress;else flat(v,p+k+'.',out);}
    else out[p+k]=String(v);});return out;}
  function pick(f,re,not){var k=Object.keys(f).filter(function(k){return re.test(k)&&!(not&&not.test(k));})[0];return k?f[k]:'';}
  function toIntake(kind,entry){
    var f=flat(entry,'',{}),d={form:kind,page:location.pathname,source:'cognito'};
    d.name=pick(f,/(^|\.)(Your)?(Full)?Name$/i,/Event|Venue|Company|Organisation|Course/i);
    d.contact=[pick(f,/Email/i),pick(f,/Phone|Mobile|Telephone/i)].filter(Boolean).join(' / ');
    if(kind==='quote'){d.eventType=pick(f,/EventType$/i);d.eventDate=pick(f,/(Start|Event)Date$/i);d.venue=pick(f,/VenuePostcode$/i)||pick(f,/Venue/i);d.attendance=pick(f,/Attendance/i);}
    else{d.course=pick(f,/Course/i);d.preferredDates=pick(f,/Date/i);d.attendees=pick(f,/Delegates|Attendees|NumberOf/i);}
    d.message=Object.keys(f).map(function(k){return k.replace(/\./g,' > ').replace(/([a-z])([A-Z])/g,'$1 $2')+': '+f[k];}).join('\n');
    Object.keys(d).forEach(function(k){if(!d[k])delete d[k];});return d;}
  window.MAGtoIntake=toIntake;
  if(!(window.Cognito&&Cognito.on))return;
  Cognito.on('afterSubmit',function(e){
    var w=document.querySelector('.cog-wrap[data-thanks]');if(!w)return;
    var go=function(){location.href='/'+w.dataset.thanks+'.html';},done=false,next=function(){if(!done){done=true;go();}};
    try{var entry=e&&e.data&&e.data.entry;if(!entry)return next();
      fetch(INTAKE,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(toIntake(/training/.test(w.dataset.thanks)?'training':'quote',entry))}).then(next,next);
      setTimeout(next,4000);}catch(err){next();}
  });
})();
// Medical cover guide: picks an indicative level from crowd size and risk factors. A guide only; cover is confirmed in the medical plan.
// MAGlaw lists the rules that apply at a crowd size. Checked 1 Dec 2026: Martyn's Law expected in force spring 2027 (SIA);
// CQC registration for treatment at sporting and cultural events in England required from 6 Dec 2027.
window.MAGlaw=function(n){
  var a=['<b>Health and safety law.</b> A suitable and sufficient risk assessment that covers first aid and medical needs for everyone on site, including the public.'];
  if(n<200)a.push('<b>Martyn\u2019s Law.</b> Under 200 people at once is below the law\u2019s thresholds. If you use a venue, check its own capacity, as that sets its tier.');
  else if(n<800)a.push('<b>Martyn\u2019s Law (expected spring 2027).</b> Venues that can hold 200 to 799 people are in the standard tier: register with the SIA and have evacuation, invacuation, lockdown and communication procedures.');
  else a.push('<b>Martyn\u2019s Law (expected spring 2027).</b> 800 or more is the enhanced tier. A public event this size with entry checks is a qualifying event: written security measures sent to the SIA and a named senior individual.');
  if(n>=5000)a.push('<b>Safety Advisory Group.</b> Events this size are usually reviewed by the council\u2019s SAG, who will ask for your event management and medical plans.');
  a.push('<b>CQC.</b> From 6 December 2027, anyone giving treatment beyond first aid at sporting or cultural events in England must be registered with the Care Quality Commission.');
  return a;
};
window.MAGinit=function(){
  document.querySelectorAll('[data-est]:not([data-ready])').forEach(function(el){
    el.setAttribute('data-ready','');
    var L=JSON.parse(el.querySelector('.lvl-data').textContent),r=el.querySelector('[data-crowd]'),out=el.querySelector('[data-crowd-out]'),boxes=el.querySelectorAll('[data-risk]');
    // Each slider position is a real attendance figure, listed in data-stops, so the number shown always matches the tick marks.
    var S=r.getAttribute('data-stops').split(',').map(Number),law=el.querySelector('[data-law-list]');
    function draw(){
      var i=+r.value,n=S[i],top=i>=S.length-1,f=0,lvl=n<500?1:n<2000?2:n<5000?3:n<10000?4:5,txt=n.toLocaleString('en-GB')+(top?'+':'');
      out.textContent=txt;r.setAttribute('aria-valuetext',txt+' people');
      boxes.forEach(function(b){if(b.checked)f+=+b.dataset.risk;});
      if(f>=2)lvl++;if(f>=4)lvl++;lvl=Math.min(5,lvl);
      var d=L[lvl-1];
      el.querySelectorAll('.level i').forEach(function(i,k){i.classList.toggle('on',k<lvl);});
      el.querySelector('[data-lvl-name]').textContent='Level '+lvl+': '+d.name;
      el.querySelector('[data-lvl-sum]').textContent=d.sum;
      el.querySelector('[data-lvl-list]').innerHTML=d.items.map(function(x){return '<li>'+x+'</li>';}).join('');
      if(law)law.innerHTML=MAGlaw(n).map(function(x){return '<li>'+x+'</li>';}).join('');
    }
    r.addEventListener('input',draw);boxes.forEach(function(b){b.addEventListener('change',draw);});draw();
  });
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.MAGinit);else window.MAGinit();
// Google Analytics (G-HR5SEVPPY7), loaded only after the visitor accepts cookies, and only on the live domain.
(function(){
  var ID='G-HR5SEVPPY7',K='mag-consent',live=/(^|\.)midlandsambulance\.co\.uk$/.test(location.hostname);
  function get(){try{return localStorage.getItem(K);}catch(e){return null;}}
  function set(v){try{localStorage.setItem(K,v);}catch(e){}}
  function load(){
    window['ga-disable-'+ID]=false;
    if(!live||window.gtag)return;
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};
    gtag('js',new Date());gtag('config',ID);
    var m=location.pathname.match(/thank-you-(quote|training)/);if(m)gtag('event','generate_lead',{form_name:m[1]});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
  }
  function clear(){
    window['ga-disable-'+ID]=true;
    document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga/.test(n)){['',';domain=.midlandsambulance.co.uk',';domain=midlandsambulance.co.uk'].forEach(function(d){document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d;});}});
  }
  function banner(){
    if(document.getElementById('ck'))return;
    var d=document.createElement('div');d.id='ck';d.className='ck';d.setAttribute('role','region');d.setAttribute('aria-label','Cookie choice');
    d.innerHTML='<p>We would like to use Google Analytics cookies to see how people use our website, so we can improve it. They are only set if you accept. <a href="/privacy-policy.html#cookies">Privacy policy</a></p><div class="ck-b"><button type="button" class="btn btn-red" data-ck="granted">Accept</button><button type="button" class="btn btn-ghost" data-ck="denied">Reject</button></div>';
    d.addEventListener('click',function(e){var v=e.target.getAttribute('data-ck');if(!v)return;set(v);d.parentNode.removeChild(d);if(v==='granted')load();else clear();});
    document.body.appendChild(d);
  }
  // Phone calls are leads too: record clicks on any phone link (only sent when analytics are running).
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="tel:"]');if(a&&window.gtag&&!window['ga-disable-'+ID])gtag('event','phone_call_click',{link_url:a.getAttribute('href'),page_path:location.pathname});});
  function init(){
    var c=get();if(c==='granted')load();else if(c!=='denied')banner();
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-cookies]'))banner();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
