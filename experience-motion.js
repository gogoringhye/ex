/* 02 EXPERIENCE / isolated scroll-linked typography and interactive case demos.
   No scroll interception or dependencies. Every demo also works via keyboard. */
(() => {
  'use strict';
  const root = document.querySelector('#experience.exp-v8');
  if (!root) return;
  const hero = root.querySelector('.kin-hero');
  if (!hero) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...root.querySelectorAll('[data-kin-scene]')];
  const nav = [...root.querySelectorAll('.kin-index button')];
  const responsive = root.querySelector('.kin-responsive');
  const template = root.querySelector('.kin-template');
  const qa = root.querySelector('.kin-qa');
  const widths = [1400, 1300, 1200, 1024, 768, 420];
  const manual = new Set();
  let frame = 0, wasVisible = false;
  let animations = [];
  const limit = (n, a=0, b=1) => Math.min(b, Math.max(a,n));
  const setPressed = (group, selector, attr, value) => {
    group.querySelectorAll(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[attr] === String(value))));
  };
  function setDevice(index) {
    index = limit(index, 0, widths.length - 1);
    if (responsive.dataset.kinDevice === String(index)) return;
    responsive.dataset.kinDevice = String(index);
    responsive.dataset.kinLayout = index >= 4 ? 'narrow' : 'wide';
    responsive.querySelector('[data-kin-size]').textContent = widths[index];
    responsive.querySelector('.kin-device-number').textContent = widths[index];
    responsive.querySelector('[data-kin-format]').textContent = index === 5 ? 'MOBILE' : index === 4 ? 'TABLET' : 'DESKTOP';
    setPressed(responsive, '[data-kin-width]', 'kinWidth', index);
  }
  function setTemplate(value) {
    if (template.dataset.kinTemplate === value) return;
    template.dataset.kinTemplate = value;
    template.querySelector('[data-kin-template-status]').textContent = value === 'after' ? '공통 변수 → 텍스트 제목' : '이미지 파일별 편집';
    setPressed(template, '[data-kin-template-option]', 'kinTemplateOption', value);
  }
  const qaStates = [
    {label:'ISSUE / DATA MISMATCH', text:'삭제된 원고가 로그인 데이터에 포함됨', user:'삭제 원고 노출', mark:'×', icon:'!'},
    {label:'HANDOFF / DEVELOPER', text:'오류 재현 내용과 함께 개발팀에 전달', user:'오류 전달', mark:'!', icon:'→'},
    {label:'VERIFIED / RECHECK', text:'개발팀 수정 후 반영 여부 확인', user:'수정 확인', mark:'✓', icon:'✓'}
  ];
  function setQa(index) {
    if (qa.dataset.kinQa === String(index)) return;
    qa.dataset.kinQa = String(index);
    const state = qaStates[index];
    qa.querySelector('[data-kin-qa-label]').textContent = state.label;
    qa.querySelector('[data-kin-qa-text]').textContent = state.text;
    qa.querySelector('[data-kin-user]').textContent = state.user;
    qa.querySelector('.kin-qa-mark').textContent = state.mark;
    qa.querySelector('.kin-qa-icon').textContent = state.icon;
    setPressed(qa, '[data-kin-qa-step]', 'kinQaStep', index);
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if ('kinWidth' in button.dataset) {manual.add('build');setDevice(Number(button.dataset.kinWidth));}
    else if ('kinTemplateOption' in button.dataset) {manual.add('improve');setTemplate(button.dataset.kinTemplateOption);}
    else if ('kinMenu' in button.dataset) {
      manual.add('improve');
      const name = button.dataset.kinMenu;
      const file = name.toLowerCase().replace(/\s+/g,'-') + '-title.png';
      template.querySelector('[data-kin-heading]').textContent = name;
      template.querySelector('.kin-filename').textContent = file;
      template.querySelector('[data-kin-filename]').textContent = file;
      setPressed(template,'[data-kin-menu]','kinMenu',name);
    } else if ('kinQaStep' in button.dataset) {manual.add('verify');setQa(Number(button.dataset.kinQaStep));}
    else if (button.classList.contains('kin-language')) {
      manual.add('build');
      const en = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed',String(en));
      responsive.querySelectorAll('[data-kin-ko]').forEach(el => el.textContent = en ? el.dataset.kinEn : el.dataset.kinKo);
    }
  });
  // Stop auto changes as soon as a user is navigating a demo with a keyboard.
  root.addEventListener('focusin', event => {
    const scene = event.target.closest('[data-kin-scene]');
    if (scene && event.target.closest('.kin-stage')) manual.add(scene.dataset.kinScene);
  });
  function stopAnimations() {
    animations.forEach(animation => animation.cancel()); animations = [];
  }
  function playHero() {
    if (reduced.matches || typeof Element.prototype.animate !== 'function') return;
    stopAnimations();
    // Transform only: if Web Animations is unavailable, the full content is visible.
    hero.querySelectorAll('.kin-type-line > span').forEach((el,i) => {
      try {animations.push(el.animate([
        {translate:'0 108%', rotate:'8deg'}, {translate:'0 0', rotate:'0deg'}
      ], {duration:740, delay:i*120, easing:'cubic-bezier(.2,.78,.2,1)',fill:'backwards'}));} catch (_) {}
    });
    try {animations.push(hero.querySelector('.kin-hero-art').animate([
      {clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}
    ],{duration:820,delay:170,easing:'cubic-bezier(.2,.78,.2,1)',fill:'backwards'}));} catch (_) {}
  }
  function update() {
    frame=0;
    const visible = !root.hidden && root.getClientRects().length > 0;
    if (!visible) {wasVisible=false;stopAnimations();return;}
    if (!wasVisible) {wasVisible=true;playHero();}
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const hr = hero.getBoundingClientRect();
    const p = reduced.matches ? 0 : limit((70 - hr.top) / Math.max(hr.height * .83,1));
    hero.style.setProperty('--kin-p',p.toFixed(3));
    let active='';
    for(const scene of scenes) {
      const rect = scene.getBoundingClientRect();
      const name = scene.dataset.kinScene;
      const progress = limit((vh*.78 - rect.top) / Math.max(rect.height + vh*.16,1));
      scene.style.setProperty('--kin-p',reduced.matches ? '0' : progress.toFixed(3));
      if(rect.top < vh*.5 && rect.bottom > vh*.24) active=scene.id;
      if(reduced.matches || manual.has(name) || rect.bottom<0 || rect.top>vh) continue;
      // These scene changes are tied to scroll position, not a timed slideshow.
      if(name==='build') setDevice(Math.round(limit((progress-.13)/.65)*5));
      if(name==='improve') setTemplate(progress>.49?'after':'before');
      if(name==='verify') setQa(progress>.68?2:progress>.39?1:0);
    }
    const archive=root.querySelector('#exp-archive').getBoundingClientRect();
    if(archive.top<vh*.5 && archive.bottom>0) active='exp-archive';
    nav.forEach(b=>b.classList.toggle('is-current',b.dataset.exScroll===active));
  }
  function request(){if(!frame)frame=requestAnimationFrame(update);}
  window.addEventListener('scroll', request, {passive:true});
  window.addEventListener('resize', request, {passive:true});
  const observer = new MutationObserver(request);
  observer.observe(root,{attributes:true,attributeFilter:['hidden']});
  if(root.parentElement)observer.observe(root.parentElement,{attributes:true,attributeFilter:['hidden']});
  const change=()=>{if(reduced.matches){stopAnimations();hero.style.setProperty('--kin-p','0');scenes.forEach(s=>s.style.setProperty('--kin-p','0'));}request();};
  if(reduced.addEventListener)reduced.addEventListener('change',change);else if(reduced.addListener)reduced.addListener(change);
  request();
})();
