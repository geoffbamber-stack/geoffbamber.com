// Mobile menu toggle
(function(){
  var nav=document.querySelector('nav'),btn=document.querySelector('.nav-toggle');
  if(!nav||!btn)return;
  function set(open){nav.classList.toggle('open',open);btn.setAttribute('aria-expanded',open?'true':'false');}
  btn.addEventListener('click',function(){set(!nav.classList.contains('open'));});
  nav.querySelectorAll('.nav-links a').forEach(function(a){a.addEventListener('click',function(){set(false);});});
})();

// Scroll reveal: content fades up as it enters the viewport.
// Classes are added by script, so with JavaScript off everything simply shows.
(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var sel='.reveal,.section-head,.ledger-row,.strand,.article,.tile,.about-photo,.credentials,.index-mark,.index-copy,.destination,.logo-row .client-logo';
  var els=[].slice.call(document.querySelectorAll(sel));
  if(!els.length)return;
  document.documentElement.classList.add('js-reveal');
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target,sibs=[].slice.call(el.parentNode.children).filter(function(s){return els.indexOf(s)>-1;});
      el.style.transitionDelay=Math.min(sibs.indexOf(el),5)*90+'ms';
      el.classList.add('is-in');io.unobserve(el);
      setTimeout(function(){el.classList.remove('reveal','is-in');el.style.transitionDelay='';},1400);
    });
  },{rootMargin:'0px 0px -8% 0px',threshold:.08});
  els.forEach(function(el){el.classList.add('reveal');io.observe(el);});
})();
