
/* NANA / tactile playground. Opaline edition. Procedural studio renders embedded as WebP.  Self-contained, no external dependencies. */
(()=>{
'use strict';
const scope=document.getElementById('opaline-hero').shadowRoot;
const stage=scope.getElementById('stage'),root=scope.querySelector('.playground');
const arrange=scope.getElementById('arrange'),dot=scope.querySelector('.hero-dot');
const pause=scope.getElementById('pause'),status=scope.getElementById('status');
const shadow=scope.getElementById('ball-shadow'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const geo={"box": {"w": 208.0, "h": 134.0, "cx": 0.0, "cy": 226.0}, "ring": {"w": 201.0, "h": 157.0, "cx": 0.0, "cy": 89.0}, "ball": {"w": 166.0, "h": 147.0, "cx": 0.0, "cy": -55.0}, "pebble": {"w": 226.0, "h": 174.0, "cx": 0.0, "cy": -207.5}};
const ghost=scope.getElementById("snap-ghost"),counter=scope.getElementById("piece-count");
const poses={
 spread:{ball:[.29,.33,-20,1,1],ring:[.72,.66,18,1,1],box:[.32,.77,-12,1,1],pebble:[.68,.24,12,1,1]},
 gathered:{}
};
const settings={ball:{mass:1.1,drag:1.85,bounce:.83,r:.44,z:4},ring:{mass:1.5,drag:1.75,bounce:.85,r:.42,z:3},box:{mass:2.7,drag:3.1,bounce:.68,r:.40,z:2},pebble:{mass:1.4,drag:1.55,bounce:.86,r:.44,z:5}};
const shapes=[...stage.querySelectorAll('[data-shape]')].map(el=>({el,key:el.dataset.shape,cfg:settings[el.dataset.shape],p:[...poses.spread[el.dataset.shape]],v:[0,0],angleV:0,w:1,h:1,press:0,fx:null,trail:[],trailClock:0,link:null,z:settings[el.dataset.shape].z,glow:0,flash:0}));
const byKey=Object.fromEntries(shapes.map(s=>[s.key,s]));
const state={mode:'spread',paused:reduced.matches,visible:true,raf:0,last:0,w:1,h:1,drag:null,transition:null,hover:[0,0],hoverGoal:[0,0],touched:false,still:false,bursts:[],blank:null,unit:1,candidate:null};
const canvas=scope.getElementById("kinetic-fx"),ctx=canvas.getContext("2d");
let dpr=1;
const scale=()=>clamp(state.w/650,.58,1.45);
const limitVelocity=(s,max=1550*scale())=>{const n=speed(s);if(n>max)s.v=s.v.map(v=>v*max/n);};
function pulse(x,y,k=1){if(calm())return;state.bursts.push({x,y,t:0,k:clamp(k,.25,1.6)});if(state.bursts.length>14)state.bursts.shift();wake();}
function paintFX(){if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,state.w,state.h);if(calm())return;for(const s of shapes){const a=s.trail;if(a.length<2)continue;ctx.lineCap="round";for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i];ctx.strokeStyle=`rgba(123,109,87,${Math.max(0,1-q.t/.30)*.16})`;ctx.lineWidth=Math.max(1,Math.min(4,s.w*.024))*(1-q.t/.38);ctx.beginPath();ctx.moveTo(p.x*state.w,p.y*state.h);ctx.lineTo(q.x*state.w,q.y*state.h);ctx.stroke();}}for(const b of state.bursts){const t=b.t/.52,r=(8+110*(1-Math.pow(1-t,2)))*b.k*scale();ctx.strokeStyle=`rgba(169,150,107,${.20*(1-t)})`;ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(b.x*state.w,b.y*state.h,r,0,Math.PI*2);ctx.stroke();if(t<.7){ctx.strokeStyle=`rgba(186,164,116,${.10*(1-t/.7)})`;ctx.beginPath();ctx.arc(b.x*state.w,b.y*state.h,r*.6,0,Math.PI*2);ctx.stroke();}}}
function updateFX(dt){for(const b of state.bursts)b.t+=dt;state.bursts=state.bursts.filter(b=>b.t<.52);let active=state.bursts.length>0;for(const s of shapes){for(const p of s.trail)p.t+=dt;s.trail=s.trail.filter(p=>p.t<.30);const v=state.drag?.s===s?Math.hypot(...state.drag.v):speed(s);s.trailClock+=dt;if(v>340*scale()&&s.trailClock>.025&&!s.link&&!calm()){s.trail.push({x:s.p[0],y:s.p[1],t:0});s.trailClock=0;}if(s.trail.length)active=true;}return active;}
const calm=()=>state.paused||reduced.matches;
const speed=s=>Math.hypot(...s.v);
const leader=s=>s.link?byKey[s.link]:s;
const members=s=>shapes.filter(a=>leader(a)===leader(s));
const assembled=()=>members(shapes[0]).length===shapes.length;
const groupSize=s=>members(s).length;
const neighbors={box:["ring"],ring:["box","ball"],ball:["ring","pebble"],pebble:["ball"]};
function offset(s,b,a){const x=(geo[s.key].cx-geo[b.key].cx)*state.unit,y=(geo[s.key].cy-geo[b.key].cy)*state.unit,r=a*Math.PI/180;return [Math.cos(r)*x-Math.sin(r)*y,Math.sin(r)*x+Math.cos(r)*y];}
function aligned(s,b){const [x,y]=offset(s,b,b.p[2]);return [b.p[0]+x/state.w,b.p[1]+y/state.h,b.p[2],1,1];}
function hideGuide(){state.candidate=null;ghost.classList.remove("visible");}
function layoutGeometry(){for(const s of shapes){const g=geo[s.key];poses.gathered[s.key]=[.53+g.cx*state.unit/state.w,.50+g.cy*state.unit/state.h,0,1,1];}}
const announce=t=>{status.textContent=t;};
function refreshPause(){const t=state.paused?'움직임 재생':'움직임 멈추기';pause.setAttribute('aria-pressed',String(state.paused));pause.setAttribute('aria-label',t);pause.title=t;}
function updateControls(){const g=state.mode==='gathered'||assembled();root.classList.toggle('is-gathered',g);arrange.setAttribute('aria-pressed',String(g));arrange.querySelector('.button-label').textContent=g?'흩트리기':'조합하기';dot.setAttribute('aria-label',g?'조각 흩트리기':'조각 조합하기');const n=Math.max(...shapes.map(groupSize));counter.textContent=n>1?`${n}/4`:'';}
function free(){if(state.transition){for(const s of shapes){s.p[3]=s.p[4]=1;}}state.transition=null;state.still=false;state.touched=true;if(state.mode!=='free'){state.mode='free';updateControls();}state.hover=[0,0];state.hoverGoal=[0,0];}
function stop(s){s.v=[0,0];s.angleV=0;s.fx=null;s.press=0;s.trail=[];s.snap=null;}
function clearLinks(){hideGuide();for(const s of shapes){s.link=null;s.z=s.cfg.z;}updateControls();}
function detach(s){
 const g=members(s);if(g.length<2)return;const old=leader(s),velocity=[...old.v];
 const remaining=g.filter(a=>a!==s);g.forEach(a=>{a.link=null;a.z=a.cfg.z;a.v=[...velocity];a.angleV=0;});
 const unseen=new Set(remaining.map(a=>a.key));
 while(unseen.size){const first=unseen.values().next().value,queue=[first],component=[];unseen.delete(first);
  while(queue.length){const key=queue.shift();component.push(byKey[key]);for(const n of neighbors[key])if(unseen.has(n)){unseen.delete(n);queue.push(n);}}
  const base=component.find(a=>a.key==='box')||component[0];for(const a of component)if(a!==base){a.link=base.key;a.v=[0,0];}
 }syncLinks();updateControls();
}
function connectAll(){const b=byKey.box;for(const s of shapes){s.flash=calm()?0:.8;}for(const s of shapes){s.link=s===b?null:b.key;s.z=s.cfg.z;}syncLinks();updateControls();}
function extent(s){const a=s.p[2]*Math.PI/180,c=Math.abs(Math.cos(a)),q=Math.abs(Math.sin(a));return [(s.w*c+s.h*q)*.5,(s.w*q+s.h*c)*.5];}
function groupBounds(s){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const a of members(s)){const [rx,ry]=extent(a),x=a.p[0]*state.w,y=a.p[1]*state.h;x0=Math.min(x0,x-rx);x1=Math.max(x1,x+rx);y0=Math.min(y0,y-ry);y1=Math.max(y1,y+ry);}return [x0,y0,x1,y1];}
function constrain(s,bounce=false){s=leader(s);syncLinks();const [x0,y0,x1,y1]=groupBounds(s),pad=4;let dx=x0<pad?pad-x0:x1>state.w-pad?state.w-pad-x1:0,dy=y0<pad?pad-y0:y1>state.h-pad?state.h-pad-y1:0;if(x1-x0>state.w-2*pad)dx=state.w/2-(x0+x1)/2;if(y1-y0>state.h-2*pad)dy=state.h/2-(y0+y1)/2;
 if(bounce&&dx*s.v[0]<0){const k=Math.abs(s.v[0]);s.v[0]*=-s.cfg.bounce;if(groupSize(s)===1){s.angleV+=clamp(s.v[1]*.5,-300,300);impact(s,k/700);}if(k>380*scale())pulse(s.p[0],s.p[1],k/1100);}
 if(bounce&&dy*s.v[1]<0){const k=Math.abs(s.v[1]);s.v[1]*=-s.cfg.bounce;if(groupSize(s)===1){s.angleV-=clamp(s.v[0]*.5,-300,300);impact(s,k/700);}if(k>380*scale())pulse(s.p[0],s.p[1],k/1100);}
 s.p[0]+=dx/state.w;s.p[1]+=dy/state.h;syncLinks();}
function setLayout(mode,instant=false){cancelDrag();clearLinks();shapes.forEach(stop);state.bursts=[];state.mode=mode;state.still=false;state.touched=true;state.hover=[0,0];state.hoverGoal=[0,0];updateControls();if(instant||calm()){state.transition=null;for(const s of shapes)s.p=[...poses[mode][s.key]];if(mode==='gathered')connectAll();paint();}else{state.transition={t:0,from:shapes.map(s=>[...s.p]),mode};wake();}announce(mode==='gathered'?'네 조각이 하나의 작품으로 맞물립니다.':'도형이 다시 펼쳐집니다.');}
function toggle(){if((state.mode==='gathered'||assembled())&&!calm()&&!state.transition){burst(.51,.52,1.3);announce('도형이 사방으로 흩어집니다.');}else setLayout(state.mode==='gathered'||assembled()?'spread':'gathered');}
function unstack(s,kick=0){detach(s);}
function burst(x,y,k=1){if(calm()){announce('움직임이 멈춰 있습니다.');return;}free();clearLinks();for(const s of shapes){s.p[3]=1;s.p[4]=1;}pulse(x,y,1.25*k);for(let i=0;i<shapes.length;i++){const s=shapes[i];if(state.drag?.s===s)continue;let dx=(s.p[0]-x)*state.w,dy=(s.p[1]-y)*state.h;let n=Math.hypot(dx,dy);if(n<15){const a=i*1.57-.8;dx=Math.cos(a);dy=Math.sin(a);n=1;}const strength=(460+420*Math.exp(-n/(state.w*.38)))*k*scale()/Math.sqrt(s.cfg.mass);s.v[0]+=dx/n*strength;s.v[1]+=dy/n*strength;limitVelocity(s);s.angleV+=((i%2)?1:-1)*strength*.52;effect(s,s.key==='ball'?'bounce':s.key==='box'?'land':s.key==='ring'?'spin':'wobble',.8); }wake();}
function normalizeAngle(v){return ((v+180)%360+360)%360-180;}
function effect(s,type,strength=1){if(calm())return;s.fx={type,t:0,strength};wake();}
function impact(s,strength){if(strength<.1||calm())return;if(s.fx&&s.fx.t<.09)return;effect(s,s.key==='ball'?'bounce':s.key==='box'?'land':'wobble',clamp(strength,.20,1.35));}
function syncLinks(){for(const s of shapes){if(!s.link)continue;const b=byKey[s.link];s.p=aligned(s,b);s.z=s.cfg.z;s.v[0]=s.v[1]=0;s.angleV=0;}}
function findCandidate(s,wide=false){
 const moving=members(s);let best=null;const range=Math.max(26,Math.min(85,state.unit*88))*(wide?1.6:1);
 for(const b of shapes){
  if(moving.includes(b)||!moving.some(m=>neighbors[m.key].includes(b.key))||speed(leader(b))>180*scale())continue;
  const p=aligned(s,b),d=Math.hypot((s.p[0]-p[0])*state.w,(s.p[1]-p[1])*state.h);
  if(d>range||best&&d>=best.d)continue;
  const all=[...members(b),...moving],br=leader(b);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const a of all){const t=aligned(a,br),r=t[2]*Math.PI/180,c=Math.abs(Math.cos(r)),q=Math.abs(Math.sin(r)),rx=(a.w*c+a.h*q)*.5,ry=(a.w*q+a.h*c)*.5,x=t[0]*state.w,y=t[1]*state.h;
   x0=Math.min(x0,x-rx);x1=Math.max(x1,x+rx);y0=Math.min(y0,y-ry);y1=Math.max(y1,y+ry);
  }
  if(x1-x0>state.w-8||y1-y0>state.h-8)continue;
  const dx=x0<4?4-x0:x1>state.w-4?state.w-4-x1:0,dy=y0<4?4-y0:y1>state.h-4?state.h-4-y1:0;
  p[0]+=dx/state.w;p[1]+=dy/state.h;best={b,p,d};
 }return best;
}
function showGuide(s){const c=findCandidate(s,true);if(!c){hideGuide();return;}state.candidate=c;ghost.src=s.el.querySelector('img').src;ghost.style.width=s.w+'px';ghost.style.height=s.h+'px';ghost.style.transform=`translate(${c.p[0]*state.w}px,${c.p[1]*state.h}px) translate(-50%,-50%) rotate(${c.p[2]}deg)`;ghost.classList.add('visible');}
function tryStack(s){const c=findCandidate(s);hideGuide();if(!c)return false;const a=members(s),b=members(c.b),l=leader(c.b);for(const q of [...a,...b]){const from=[...q.p];stop(q);q.link=q===l?null:l.key;q.p=aligned(q,l);if(!calm())q.snap={from,t:0};}syncLinks();constrain(l);for(const q of [...a,...b])q.flash=calm()?0:1;updateControls();pulse(s.p[0],s.p[1],.38);announce(assembled()?'완성! 네 조각이 하나의 작품으로 연결되었습니다.':'찰칵! 조각이 맞물렸어요. 드래그하면 함께 이동합니다.');wake();return true;}
function paint(){for(const s of shapes){s.el.style.setProperty("--warm",s.glow.toFixed(3));let v=s.p;if(s.snap){const u=1-Math.pow(1-clamp(s.snap.t/.24,0,1),3);v=s.p.map((n,i)=>i===2?s.snap.from[i]+normalizeAngle(n-s.snap.from[i])*u:mix(s.snap.from[i],n,u));}let [nx,ny,a,sx,sy]=v,x=nx*state.w,y=ny*state.h,tilt=0,pitch=0;const d=state.drag&&state.drag.s===s?state.drag:null;
 if(!state.touched&&!calm()){const w=s.key==='pebble'?1.4:s.key==='ring'?1:.7;x+=state.hover[0]*7*w;y+=state.hover[1]*4*w;}
 if(!calm()&&groupSize(s)===1){
  if(s.press>0){if(s.key==='ball'){sx*=1+.11*s.press;sy*=1-.14*s.press;y+=s.h*.06*s.press;}else if(s.key==='box'){sy*=1-.10*s.press;y+=7*s.press;pitch+=12*s.press;}else if(s.key==='ring'){sx*=1-.20*s.press;tilt+=48*s.press;}else{sx*=1+.12*s.press;sy*=1-.13*s.press;}}
  if(d&&d.moved){if(s.key==='box'){a+=clamp(d.v[0]*.05,-35,35);pitch+=clamp(-d.v[1]*.025,-25,25);}if(s.key==='ring')tilt+=clamp(d.v[0]*.055,-70,70);if(s.key==='ball'||s.key==='pebble'){const n=Math.min(.30,Math.hypot(...d.v)/4200);sx*=1+n;sy*=1-n*.62;}}if(!d&&speed(s)>15){const n=clamp(speed(s)/(1350*scale()),0,1);if(s.key==='ring')tilt+=Math.sin(a*Math.PI/180)*65*n;if(s.key==='box')pitch+=Math.sin(a*Math.PI/180)*24*n;}
  if(s.fx){const {t,type,strength:k}=s.fx;const decay=Math.exp(-t*(type==='spin'?2.1:3.4));
   if(type==='bounce'){const wave=Math.sin(t*12);y-=Math.abs(wave)*s.h*.28*k*decay;sx*=1+.13*wave*k*decay;sy*=1-.16*wave*k*decay;}
   if(type==='spin'){a+=k*780*(1-Math.exp(-t*2.1));tilt+=Math.sin(t*20)*78*k*decay;pitch+=Math.sin(t*13)*40*k*decay;sy*=1-.22*Math.abs(Math.sin(t*15))*k*decay;}
   if(type==='land'){y-=Math.abs(Math.sin(t*14))*s.h*.15*k*decay;a+=Math.sin(t*20)*22*k*decay;pitch+=Math.sin(t*16)*24*k*decay;sy*=1-.09*Math.sin(t*22)*k*decay;}
   if(type==='wobble'){a+=Math.sin(t*24)*36*k*decay;tilt+=Math.sin(t*20)*55*k*decay;}
  }
 }
 s.el.style.zIndex=String(d&&groupSize(s)===1?30:s.z);s.el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${a}deg) rotateY(${tilt}deg) rotateX(${pitch}deg) scale(${sx},${sy})`;
 }
 const b=byKey.box,top=byKey.pebble;shadow.style.left=(b.p[0]*100-15.5)+'%';shadow.style.top=clamp(b.p[1]*100+b.h/state.h*48,15,96)+'%';shadow.style.opacity=assembled()?'.75':'.34';
 const aura=scope.getElementById('opal-aura');aura.style.transform=`translate(${top.p[0]*state.w}px,${top.p[1]*state.h}px) translate(-50%,-50%)`;aura.style.opacity=String(top.glow*.8);paintFX();
}
function collide(a,b,dt){const al=leader(a),bl=leader(b);if(al===bl)return;
 const ad=state.drag?.leader===al,bd=state.drag?.leader===bl;if(ad&&bd)return;const av=ad?state.drag.v:al.v,bv=bd?state.drag.v:bl.v;const motion=Math.max(Math.hypot(...av),Math.hypot(...bv));if(motion<45*scale()||((ad||bd)&&motion<270*scale()))return;
 const dx=(b.p[0]-a.p[0])*state.w,dy=(b.p[1]-a.p[1])*state.h,d=Math.hypot(dx,dy),limit=Math.min(a.w,a.h)*a.cfg.r+Math.min(b.w,b.h)*b.cfg.r;if(d<.01||d>=limit)return;const nx=dx/d,ny=dy/d,closing=(av[0]-bv[0])*nx+(av[1]-bv[1])*ny;if(closing<18*scale())return;
 const mass=s=>members(s).reduce((v,q)=>v+q.cfg.mass,0);const ia=ad?0:1/mass(al),ib=bd?0:1/mass(bl);const j=Math.min(1400*scale(),(1+Math.min(a.cfg.bounce,b.cfg.bounce))*closing/(ia+ib));
 if(!ad){al.v[0]-=j*ia*nx;al.v[1]-=j*ia*ny;if(groupSize(al)===1){al.angleV-=ny*j*ia*.7;impact(al,closing/(680*scale()));}}
 if(!bd){bl.v[0]+=j*ib*nx;bl.v[1]+=j*ib*ny;if(groupSize(bl)===1){bl.angleV+=ny*j*ib*.7;impact(bl,closing/(680*scale()));}}
 if(closing>260*scale())pulse((a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2,closing/(1050*scale()));limitVelocity(al);limitVelocity(bl);}
function update(dt){let moving=false;
 if(state.transition){const tr=state.transition;tr.t+=dt;const t=clamp(tr.t/1.0,0,1);for(let i=0;i<shapes.length;i++){const s=shapes[i],a=tr.from[i],b=poses[tr.mode][s.key],u=clamp((t-i*.06)/(1-i*.06),0,1);const e=1-Math.exp(-6.8*u)*Math.cos(u*10.2);s.p=a.map((v,j)=>j===2?v+normalizeAngle(b[j]-v)*e:mix(v,b[j],e));if(u<1){s.p[1]-=Math.sin(Math.PI*u)*.065*(i%2?1:.5);s.p[0]=clamp(s.p[0],.10,.90);s.p[1]=clamp(s.p[1],.12,.89);}}if(t===1){state.transition=null;for(const s of shapes)s.p=[...poses[tr.mode][s.key]];if(tr.mode==='gathered')connectAll();pulse(.51,.58,.65);}else moving=true;
 }else if(!calm()&&state.mode==='free'){
  // Small time steps keep fast objects from passing through each other.
  const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
  for(let step=0;step<steps;step++){
   for(const s of shapes){const held=state.drag?.leader===s;if(held||s.link)continue;const n=speed(s);if(n>5){s.p[0]+=s.v[0]*h/state.w;s.p[1]+=s.v[1]*h/state.h;constrain(s,true);const f=Math.exp(-s.cfg.drag*h);s.v[0]*=f;s.v[1]*=f;if(groupSize(s)===1&&(s.key==='ball'||s.key==='pebble'))s.p[2]+=s.v[0]*h/Math.max(12,s.w*.5)*57;moving=true;}else s.v=[0,0];if(Math.abs(s.angleV)>1.5){s.p[2]=normalizeAngle(s.p[2]+s.angleV*h);s.angleV*=Math.exp(-2.8*h);moving=true;}else s.angleV=0;}
   syncLinks();for(let i=0;i<shapes.length;i++)for(let j=i+1;j<shapes.length;j++)collide(shapes[i],shapes[j],h);
  }
 }
 if(state.drag){const d=state.drag;if(performance.now()-d.lastMove>85){d.v=[0,0];if(d.moved)showGuide(d.s);}if(!calm()){d.s.press=mix(d.s.press,d.moved?0:1,1-Math.exp(-dt*11));moving=true;}}
 for(const s of shapes){if(s.snap){s.snap.t+=dt;if(s.snap.t>=.24)s.snap=null;else moving=true;}if(!state.drag||state.drag.s!==s){s.press*=Math.exp(-dt*16);if(s.press>.005)moving=true;else s.press=0;}if(s.fx){s.fx.t+=dt;const duration=s.fx.type==='spin'?2.5:1.7;if(s.fx.t>=duration){if(s.fx.type==='spin')s.p[2]=normalizeAngle(s.p[2]+s.fx.strength*780*(1-Math.exp(-duration*2.1)));s.fx=null;}else moving=true;}}
 if(!state.touched&&!calm())for(let i=0;i<2;i++){state.hover[i]=mix(state.hover[i],state.hoverGoal[i],1-Math.exp(-dt*8));if(Math.abs(state.hover[i]-state.hoverGoal[i])>.002)moving=true;}
 for(const s of shapes){s.flash=Math.max(0,s.flash-dt*.8);const target=assembled()?(s.key==='pebble'?.90:.22):s.flash*.80;
 const next=calm()?target:mix(s.glow,target,1-Math.exp(-dt*5));if(Math.abs(s.glow-next)>.0001||s.flash>0)moving=true;s.glow=Math.abs(next-target)<.001?target:next;}
 syncLinks();const fxMoving=updateFX(dt);return moving||fxMoving||shapes.some(s=>speed(s)>3||Math.abs(s.angleV)>1);
}
function frame(now){state.raf=0;if(document.hidden||!state.visible||state.still)return;const dt=clamp((now-(state.last||now-16.67))/1000,.001,.033);state.last=now;const moving=update(dt);paint();if(moving)state.raf=requestAnimationFrame(frame);else state.last=0;}
function wake(){if(!state.raf&&!state.still&&!document.hidden&&state.visible){state.last=0;state.raf=requestAnimationFrame(frame);}}
function resize(){const r=stage.getBoundingClientRect();state.w=Math.max(1,r.width);state.h=Math.max(1,r.height);state.unit=Math.min(state.w*.60/226,state.h*.86/587.5);dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(state.w*dpr);canvas.height=Math.round(state.h*dpr);for(const s of shapes){s.w=geo[s.key].w*state.unit;s.h=geo[s.key].h*state.unit;s.el.style.width=s.w+'px';s.el.style.height=s.h+'px';}layoutGeometry();if(state.mode==='gathered'&&!state.transition){for(const s of shapes)s.p=[...poses.gathered[s.key]];connectAll();}else if(state.mode==='free')for(const s of shapes)if(!s.link)constrain(s);syncLinks();paint();wake();}
function tap(s,d=null){free();detach(s);hideGuide();if(calm()){announce('움직임이 멈춰 있습니다. 도형을 직접 옮길 수 있어요.');paint();return;}s.p[3]=1;s.p[4]=1;const k=clamp(.85+(d?d.held/900:0),.85,1.65),f=scale();const sign=s.p[0]>.55?-1:1;
 if(s.key==='ball'){unstack(s,200*f);effect(s,'bounce',k);s.v=[sign*260*k*f,-480*k*f];s.angleV=sign*160;}
 if(s.key==='ring'){unstack(s,180*f);effect(s,'spin',k);s.v=[sign*360*k*f,-150*f];s.angleV=sign*300;}
 if(s.key==='box'){unstack(s,180*f);effect(s,'land',k);s.v=[sign*220*f,140*f];s.angleV=sign*110;for(const o of shapes){if(o===s||o.link)continue;let dx=(o.p[0]-s.p[0])*state.w,dy=(o.p[1]-s.p[1])*state.h,n=Math.hypot(dx,dy);if(n<state.w*.49&&n>1){const power=(1-n/(state.w*.55))*520*k*f/Math.sqrt(o.cfg.mass);o.v[0]+=dx/n*power;o.v[1]+=dy/n*power;impact(o,k*.5);limitVelocity(o);}}}
 if(s.key==='pebble'){detach(s);const r=s.el.getBoundingClientRect(),dx=d?d.x-(r.left+r.width/2):0,dy=d?d.y-(r.top+r.height/2):0,n=Math.hypot(dx,dy);s.v=n>5?[-dx/n*720*k*f,-dy/n*720*k*f]:[sign*680*k*f,-440*k*f];s.angleV=sign*520;effect(s,'wobble',k);}
 pulse(s.p[0],s.p[1],k*.7);limitVelocity(s);wake();}
function release(e,cancelled=false){const d=state.drag;if(!d||d.id!==e.pointerId)return;const s=d.s,l=d.leader;state.drag=null;stage.classList.remove('dragging');hideGuide();if(s.el.hasPointerCapture(d.id))s.el.releasePointerCapture(d.id);d.held=performance.now()-d.down;
 if(cancelled){s.press=0;members(s).forEach(stop);paint();wake();return;}if(!d.moved){tap(s,d);return;}
 const age=performance.now()-d.lastMove,vel=age>100?[0,0]:d.v.slice(),n=Math.hypot(...vel);if(n<300*scale()||calm()){if(tryStack(s)){paint();wake();return;}l.v=[0,0];}else{const factor=groupSize(l)>1?.92:s.key==='box'?.80:s.key==='pebble'?1.65:1.30,boost=Math.min(factor,1550*scale()/Math.max(n,1));l.v=vel.map(x=>x*boost);l.angleV=groupSize(l)>1?0:clamp(vel[0]*(s.key==='box'?.25:.66)+vel[1]*.15,-850,850);pulse(s.p[0],s.p[1],clamp(n/1000,.3,1.2));}
 if(!calm()&&groupSize(s)===1)effect(s,s.key==='ball'?'bounce':s.key==='box'?'land':'wobble',s.key==='box'?1.0:.65);paint();wake();}
function cancelDrag(){if(state.drag)release({pointerId:state.drag.id},true);}
for(const s of shapes){
 s.el.addEventListener('pointerdown',e=>{if(e.button!==0||state.drag)return;free();const l=leader(s);members(s).forEach(stop);const r=stage.getBoundingClientRect();state.drag={s,leader:l,id:e.pointerId,x:e.clientX,y:e.clientY,offset:[e.clientX-r.left-l.p[0]*state.w,e.clientY-r.top-l.p[1]*state.h],last:[e.clientX,e.clientY],lastMove:performance.now(),down:performance.now(),v:[0,0],moved:false};s.el.setPointerCapture(e.pointerId);stage.classList.add('dragging');wake();});
 s.el.addEventListener('pointermove',e=>{const d=state.drag;if(!d||d.id!==e.pointerId)return;const now=performance.now(),r=stage.getBoundingClientRect();if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>5){d.moved=true;s.p[3]=1;s.p[4]=1;}
  if(!d.moved)return;const delta=Math.max(8,now-d.lastMove)/1000,dx=e.clientX-d.last[0],dy=e.clientY-d.last[1];if(Math.hypot(dx,dy)>.2){d.v=[mix(d.v[0],dx/delta,.65),mix(d.v[1],dy/delta,.65)];const n=Math.hypot(...d.v);if(n>2600)d.v=d.v.map(v=>v*2600/n);d.last=[e.clientX,e.clientY];d.lastMove=now;}d.leader.p[0]=(e.clientX-r.left-d.offset[0])/state.w;d.leader.p[1]=(e.clientY-r.top-d.offset[1])/state.h;constrain(d.leader);syncLinks();if(Math.hypot(...d.v)<420*scale())showGuide(s);else hideGuide();paint();wake();});
 s.el.addEventListener('pointerup',e=>release(e));s.el.addEventListener('pointercancel',e=>release(e,true));s.el.addEventListener('lostpointercapture',e=>release(e,true));
 // Pointer interactions are handled on release; native keyboard activation remains available.
 s.el.addEventListener('click',e=>{if(e.detail===0)tap(s);});
 s.el.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelDrag();return;}const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!dirs[e.key])return;e.preventDefault();free();const l=leader(s);members(s).forEach(stop);s.p[3]=s.p[4]=1;const [dx,dy]=dirs[e.key],n=e.shiftKey?32:12;l.p[0]+=dx*n/state.w;l.p[1]+=dy*n/state.h;constrain(l);syncLinks();tryStack(s);paint();wake();});
}
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||state.touched||calm())return;const r=stage.getBoundingClientRect();state.hoverGoal=[clamp((e.clientX-r.left)/r.width*2-1,-1,1),clamp((e.clientY-r.top)/r.height*2-1,-1,1)];wake();});
stage.addEventListener('pointerleave',()=>{state.hoverGoal=[0,0];wake();});
// A tap on the empty stage is a shockwave. Vertical touch scrolling is untouched.
stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.shape'))return;state.blank={id:e.pointerId,x:e.clientX,y:e.clientY};});
stage.addEventListener('pointerup',e=>{const b=state.blank;state.blank=null;if(!b||b.id!==e.pointerId||state.drag||Math.hypot(e.clientX-b.x,e.clientY-b.y)>10||e.target.closest('.shape'))return;const r=stage.getBoundingClientRect();burst((e.clientX-r.left)/state.w,(e.clientY-r.top)/state.h);});
stage.addEventListener('pointercancel',()=>{state.blank=null;});
stage.addEventListener('keydown',e=>{if(e.target!==stage||!['Enter',' '].includes(e.key))return;e.preventDefault();burst(.5,.5);});
function quiet(){hideGuide();state.bursts=[];for(const s of shapes)stop(s);if(state.transition)setLayout(state.transition.mode,true);paint();}
arrange.addEventListener('click',toggle);dot.addEventListener('click',toggle);
pause.addEventListener('click',()=>{state.paused=!state.paused;refreshPause();if(calm())quiet();else wake();});
reduced.addEventListener('change',()=>{state.paused=reduced.matches;refreshPause();if(calm())quiet();else wake();});
window.addEventListener('blur',()=>{state.blank=null;cancelDrag();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();cancelAnimationFrame(state.raf);state.raf=0;state.last=0;}else wake();});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{state.visible=entries[0].isIntersecting;if(state.visible)wake();else{cancelAnimationFrame(state.raf);state.raf=0;state.last=0;}},{threshold:.01}).observe(stage);
if('ResizeObserver' in window)new ResizeObserver(resize).observe(stage);else window.addEventListener('resize',resize);
refreshPause();resize();setLayout('gathered',true);for(const s of shapes){s.flash=0;s.glow=s.key==='pebble'?.90:.22;}paint();updateControls();wake();
window.nanaPreview={target:(key,anchor)=>aligned(byKey[key],byKey[anchor]),toggle,pause:()=>{state.paused=true;refreshPause();quiet();},snapshot:()=>({mode:state.mode,gathered:state.mode==='gathered',paused:state.paused,stage:{width:state.w,height:state.h},unit:state.unit,poses:shapes.map(s=>({key:s.key,pose:[...s.p],velocity:[...s.v],stackedOn:s.link,connected:groupSize(s),effect:s.fx?.type||null,width:s.w,height:s.h,glow:s.glow}))}),setPose:g=>setLayout(g?'gathered':'spread',true),captureAt:t=>{cancelDrag();state.transition=null;state.still=true;cancelAnimationFrame(state.raf);state.raf=0;clearLinks();for(const s of shapes){stop(s);s.p=poses.spread[s.key].map((v,i)=>mix(v,poses.gathered[s.key][i],t));}paint();}};
})();
