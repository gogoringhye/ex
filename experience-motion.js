/* Original, dependency-free spatial interaction. Reference: https://wodniack.dev/
   Native scroll drives progress. No wheel hijacking, global pointer tracking, or external assets. */
(() => {
  'use strict';
  const root = document.querySelector('#experience.exp-v8');
  const run = root?.querySelector('.sp-run');
  if (!run) return;
  const sticky = run.querySelector('.sp-sticky');
  const stage = run.querySelector('.sp-stage');
  const entries = [...run.querySelectorAll('.sp-entry')];
  const buttons = entries.map(e => e.querySelector('.sp-select'));
  const planes = [...run.querySelectorAll('.sp-plane')];
  const fill = run.querySelector('.sp-mask-fill');
  const lines = run.querySelector('.sp-mask-lines');
  const caption = run.querySelector('[data-sp-caption]');
  const instruction = run.querySelector('.sp-instruction');
  const current = run.querySelector('[data-sp-current]');
  const percent = run.querySelector('[data-sp-percent]');
  const openRecord=run.querySelector('.sp-open');
  const recordIds=['17','16','03'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px), (max-height: 650px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const titles = ['KAO 2026','ICKSMCB 2026','KSID 2026'];
  const stops = [.16,.50,.82];
  const clamp = x => Math.max(0,Math.min(1,x));
  const smooth = x => { x=clamp(x); return x*x*(3-2*x); };
  const lerp = (a,b,p) => a+(b-a)*p;
  let raf=0, selection=0, shown=-1, hover=null, progress=0, visual=0, aperture=0, target=0, lastY=window.scrollY;
  let swipe=null, initialized=false, suppressUntil=0;
  run.classList.add('sp-ready');
  buttons.forEach(b=>b.disabled=false);
  function staticMode(){return compact.matches || reduce.matches;}
  function topOffset(){return parseFloat(getComputedStyle(sticky).top)||0;}
  function configure(){
    run.classList.toggle('sp-static',staticMode());
    instruction.textContent=staticMode()?(matchMedia('(max-width: 760px) and (pointer: coarse)').matches?'좌우 밀기 / 항목 선택':'항목 선택'):'스크롤 / 항목 선택';
    run.style.setProperty('--sp-height',`${sticky.offsetHeight}px`);
    if(!initialized){visual=selection;initialized=true;}
    schedule();
  }
  function updateIndex(i){
    if(i===shown)return;
    shown=i;run.dataset.active=String(i);
    entries.forEach((e,n)=>{e.classList.toggle('is-active',n===i);buttons[n].setAttribute('aria-pressed',String(n===i));});
    current.textContent=String(i+1).padStart(2,'0');caption.textContent=titles[i];
    openRecord.dataset.exRecord=recordIds[i];openRecord.setAttribute('aria-label',`${titles[i]} 업무 상세 보기`);
  }
  function drawMask(open){
    // A geometric corridor: four corners and intermediate cross-sections all converge on the opening.
    const w=lerp(570,940,open), h=lerp(370,592,open), x=(1000-w)/2,y=(640-h)/2;
    fill.setAttribute('d',`M0 0H1000V640H0Z M${x} ${y}H${1000-x}V${640-y}H${x}Z`);
    let d=`M${x} ${y}H${1000-x}V${640-y}H${x}Z`;
    for(let i=0;i<=8;i++){
      const t=i/8, X=t*1000, Y=t*640, ix=x+w*t,iy=y+h*t;
      d+=` M${X} 0L${ix} ${y} M${X} 640L${ix} ${640-y} M0 ${Y}L${x} ${iy} M1000 ${Y}L${1000-x} ${iy}`;
    }
    for(const t of [.32,.64]){const a=x*t,b=y*t;d+=` M${a} ${b}H${1000-a}V${640-b}H${a}Z`;}
    lines.setAttribute('d',d);
  }
  function frame(){
    raf=0;
    if(root.hidden||!run.getClientRects().length)return;
    const simple=staticMode(), rect=run.getBoundingClientRect();
    if(rect.bottom<-100||rect.top>innerHeight+150)return;
    const distance=Math.max(1,run.offsetHeight-sticky.offsetHeight);
    progress=simple?stops[selection]:clamp((topOffset()-rect.top)/distance);
    // Two continuous depth transitions, with a resting interval for each project.
    const base=smooth((progress-.23)/.16)+smooth((progress-.57)/.16);
    target=simple?selection:(hover===null?base:hover);
    const wantedOpen=simple?1:Math.max(.0,smooth(progress/.19)-.34*smooth((progress-.88)/.12));
    // When selecting explicitly, use the same geometry, not an unrelated crossfade.
    const weight=reduce.matches?1:.20;
    visual+=(target-visual)*weight;aperture+=(wantedOpen-aperture)*weight;
    if(Math.abs(target-visual)<.002)visual=target;if(Math.abs(wantedOpen-aperture)<.002)aperture=wantedOpen;
    const i=Math.max(0,Math.min(2,Math.round(target)));updateIndex(i);
    planes.forEach((el,n)=>{
      const d=n-visual, abs=Math.abs(d), scale=(simple?.98:lerp(.69,1.09,aperture))/(1+abs*.58), shift=d*stage.clientWidth*.56;
      const vertical=simple?0:d*stage.clientHeight*.19;
      el.style.transform=`translate3d(${shift.toFixed(2)}px,${vertical.toFixed(2)}px,${(-abs*185).toFixed(2)}px) scale(${scale.toFixed(4)}) rotateY(${(-d*15).toFixed(2)}deg)`;
      el.style.zIndex=String(4-Math.round(abs*1.5));
      el.style.visibility=abs>1.35?'hidden':'visible';
    });
    drawMask(aperture);
    run.style.setProperty('--sp-p',progress.toFixed(4));
    run.dataset.progress=progress.toFixed(4);run.dataset.visual=visual.toFixed(4);run.dataset.aperture=aperture.toFixed(4);
    percent.textContent=`${Math.round(progress*100)}%`;
    if(!simple&&hover===null)selection=Math.round(base);
    if(Math.abs(target-visual)>.002||Math.abs(wantedOpen-aperture)>.002)schedule();
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(frame);}
  function select(i){
    if(!titles[i])return;
    selection=i;hover=null;
    if(!staticMode()){
      const distance=Math.max(1,run.offsetHeight-sticky.offsetHeight);
      const y=scrollY+run.getBoundingClientRect().top-topOffset()+distance*stops[i];
      scrollTo({top:Math.max(0,y),behavior:reduce.matches?'instant':'smooth'});
    }
    schedule();
  }
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>select(i));
    button.addEventListener('pointerenter',()=>{if(fine.matches&&!staticMode()){hover=i;schedule();}});
    button.addEventListener('pointerleave',()=>{if(hover===i){hover=null;schedule();}});
    button.addEventListener('keydown',event=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();const n=(i+(['ArrowDown','ArrowRight'].includes(event.key)?1:2))%3;buttons[n].focus({preventScroll:true});select(n);});
  });
  stage.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')swipe={x:event.clientX,y:event.clientY,id:event.pointerId};});
  stage.addEventListener('pointerup',event=>{if(!swipe||swipe.id!==event.pointerId)return;const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;swipe=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){suppressUntil=performance.now()+450;select(Math.max(0,Math.min(2,selection+(dx<0?1:-1))));}});
  stage.addEventListener('pointercancel',()=>{swipe=null;});
  stage.addEventListener('click',event=>{if(performance.now()<suppressUntil){event.preventDefault();event.stopPropagation();}},true);
  addEventListener('scroll',()=>{if(Math.abs(scrollY-lastY)>2){hover=null;lastY=scrollY;}schedule();},{passive:true});
  addEventListener('resize',configure,{passive:true});
  [reduce,compact].forEach(m=>m.addEventListener('change',configure));
  new ResizeObserver(()=>{if(sticky.offsetHeight>0)configure();}).observe(sticky);
  new MutationObserver(configure).observe(root,{attributes:true,attributeFilter:['hidden']});
  configure();
})();

/* Elastic field: independent mathematical implementation; pointer movement is local. */
(() => {
  'use strict';
  const root=document.querySelector('#experience.exp-v8');
  const field=root?.querySelector('.sp-wavefield');
  if(!field)return;
  const svg=field.querySelector('svg'), paths=[...svg.querySelectorAll('path')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,raf=0,phase=0,last=0,px=300,py=60,previous=null, impulse=0,velocity=0,active=false;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function pointer(event){
    if(reduce.matches||event.pointerType==='touch'&&event.type==='pointermove'&&event.buttons===0)return;
    const b=field.getBoundingClientRect();if(!b.width||!b.height)return;
    const x=clamp((event.clientX-b.left)/b.width*600,0,600), y=clamp((event.clientY-b.top)/b.height*120,0,120);
    const delta=previous===null?18:x-previous;
    px=x;py=y;previous=x;active=true;velocity+=clamp(delta*.19,-12,12);schedule();
  }
  function release(){active=false;previous=null;schedule();}
  function render(time){
    raf=0;
    if(root.hidden||!visible||document.hidden)return;
    const dt=last?Math.min(33,time-last):16;last=time;
    if(!reduce.matches){phase+=dt*.0018;velocity+=-impulse*.10;velocity*=.82;impulse=clamp(impulse+velocity,-40,40);}else{phase=0;impulse=velocity=0;}
    paths.forEach((path,i)=>{
      const base=i*12, points=[];
      for(let y=-5;y<=125;y+=5){
        const wave=(10*Math.sin(base*.028+y*.055+phase)+5*Math.sin(base*.014-y*.041-phase*.65));
        const proximity=Math.exp(-((base-px)**2/5200+(y-py)**2/1500));
        const tension=reduce.matches?0:(impulse+(active?12:0))*proximity;
        points.push(`${(base+wave+tension).toFixed(2)} ${y}`);
      }
      path.setAttribute('d','M'+points.join(' L'));
    });
    field.dataset.waveImpulse=impulse.toFixed(3);
    if(!reduce.matches)schedule();
  }
  function schedule(){if(!raf&&visible&&!root.hidden&&!document.hidden)raf=requestAnimationFrame(render);}
  field.addEventListener('pointermove',pointer,{passive:true});field.addEventListener('pointerdown',pointer,{passive:true});field.addEventListener('pointerleave',release);field.addEventListener('pointerup',release);field.addEventListener('pointercancel',release);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;schedule();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(field);
  new MutationObserver(()=>{if(root.hidden){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}else schedule();}).observe(root,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;schedule();}});
  reduce.addEventListener('change',()=>{last=0;release();schedule();});
})();
