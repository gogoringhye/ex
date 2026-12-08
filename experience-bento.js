/* Scoped motion / independent from existing navigation and portfolio scripts. */
(()=>{
  'use strict';
  const root=document.getElementById('experience');
  if(!root) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const process=root.querySelector('[data-eb-process]');
  let frame=0;
  function progress(){
    frame=0;
    if(!process || root.closest('[hidden]')) return;
    if(reduced.matches){process.style.setProperty('--eb-progress','1');return;}
    const box=process.getBoundingClientRect();
    const start=innerHeight*.9;
    const range=Math.min(innerHeight*.7, Math.max(160,box.height+120));
    const n=Math.max(0,Math.min(1,(start-box.top)/range));
    process.style.setProperty('--eb-progress',n.toFixed(3));
  }
  function queueProgress(){if(!frame)frame=requestAnimationFrame(progress);}
  window.addEventListener('scroll',queueProgress,{passive:true});
  window.addEventListener('resize',queueProgress,{passive:true});
  reduced.addEventListener?.('change',queueProgress);
  queueProgress();
  function count(el){
    const end=Number(el.dataset.ebCount);
    if(!Number.isFinite(end))return;
    if(reduced.matches){el.textContent=String(end);return;}
    const start=performance.now();
    const duration=780;
    function tick(now){
      if(reduced.matches || root.closest('[hidden]')){el.textContent=String(end);return;}
      const t=Math.min(1,(now-start)/duration);
      el.textContent=String(Math.round(end*(1-Math.pow(1-t,3))));
      if(t<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if(!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting || root.closest('[hidden]'))continue;
      const el=entry.target;observer.unobserve(el);
      if(reduced.matches)continue;
      el.classList.add('eb-inview');
      const delay=parseInt(getComputedStyle(el).getPropertyValue('--eb-delay'),10)||0;
      // Only play a brief entrance once. Content is visible even if JS fails.
      if(typeof el.animate==='function')el.animate([{opacity:.25,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],{duration:520,delay:Math.min(delay,250),easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'});
      el.querySelectorAll('[data-eb-count]').forEach(count);
    }
  },{threshold:.12});
  root.querySelectorAll('[data-eb-reveal]').forEach(el=>observer.observe(el));
  if('MutationObserver' in window){new MutationObserver(queueProgress).observe(root,{attributes:true,attributeFilter:['hidden']});}
})();
