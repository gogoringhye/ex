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

/* Optional actual work screenshots: populate only with approved, existing local files. */
(()=>{
  'use strict';
  const root=document.getElementById('experience');
  if(!root)return;
  // Example: {'kao-desktop-ko':'kao-desktop-ko.png'}.
  // Keep empty until the matching evidence is supplied and approved for publication.
  const evidenceFiles={};
  const coverProof=new Set(['kao-desktop-ko','ksbb-program-overview','ksid-registration','renewal-kao-after','newsletter-01']);
  root.querySelectorAll('[data-eb-proof]').forEach(figure=>{
    const filename=evidenceFiles[figure.dataset.ebProof];
    if(typeof filename!=='string'||!/^[\w.-]+\.(png|jpe?g|webp)$/i.test(filename))return;
    const img=figure.querySelector('img'),link=figure.querySelector('a');
    const path='./img/experience/'+filename;
    img.addEventListener('load',()=>{
      figure.hidden=false;figure.closest('.eb-evidence').hidden=false;
      if(coverProof.has(figure.dataset.ebProof)){
        const card=figure.closest('.eb-work-card'),art=card.querySelector('.eb-preview-art');
        const preview=link.cloneNode(true);preview.className='eb-demo-preview';
        preview.setAttribute('aria-label',img.alt+' 실제 작업 화면 새 창에서 보기');
        art.replaceChildren(preview);
        card.querySelector('.eb-preview-label span:last-child').textContent='ACTUAL WORK CAPTURE';
        card.querySelector('.eb-preview-caption').textContent=img.alt+' · 제공된 실제 작업 화면';
      }
    },{once:true});
    link.href=path;img.loading='eager';img.src=path;
  });
})();


/* FULL RECORD / independent inline disclosure buttons. */
(()=>{
  'use strict';
  const archive=document.querySelector('#experience #exp-archive');
  if(!archive)return;
  archive.addEventListener('click',event=>{
    const button=event.target.closest('.exp-record-toggle');
    if(!button || !archive.contains(button))return;
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel || !archive.contains(panel))return;
    const open=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(open));
    button.querySelector('.exp-record-toggle-label').textContent=open?'업무 접기':'업무 자세히 보기';
    button.setAttribute('aria-label',button.dataset.recordTitle+' '+(open?'업무 접기':'업무 자세히 보기'));
    panel.hidden=!open;
  });
})();
