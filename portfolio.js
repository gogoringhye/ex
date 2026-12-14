(()=>{
'use strict';
const projects=[{"title": "Hana Card", "category": ["publishing"], "kind": "ACCESSIBLE WEB", "description": "웹 접근성을 중심에 두고 HTML, CSS, jQuery로 구성한 프로젝트입니다.", "tags": ["Accessibility", "HTML", "CSS", "jQuery"], "image": "./img/hanacard.png", "links": [{"label": "사이트 보기", "href": "https://hanacardzzizone.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/%ED%95%98%EB%82%98%EC%B9%B4%EB%93%9C"}]}, {"title": "Kylie Cosmetics", "category": ["publishing"], "kind": "RESPONSIVE SITE", "description": "화면 크기에 맞춘 레이아웃과 jQuery를 활용한 개선 작업입니다.", "tags": ["Responsive", "HTML", "CSS", "jQuery"], "image": "./img/kyliecosmetics.png", "links": [{"label": "사이트 보기", "href": "https://kyliecosmetics.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/Kylie-Cosmetics"}]}, {"title": "MAGMA", "category": ["publishing", "interaction"], "kind": "INTERACTIVE WEB", "description": "HTML, CSS, JavaScript와 GSAP를 활용한 인터랙티브 웹 작업입니다.", "tags": ["HTML", "CSS", "JavaScript", "GSAP"], "image": "./img/magma.png", "links": [{"label": "사이트 보기", "href": "https://realmagma.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/Magma"}]}, {"title": "Sushi", "category": ["publishing"], "kind": "RESPONSIVE WEB", "description": "시맨틱 마크업과 JavaScript를 적용한 반응형 웹 프로젝트입니다.", "tags": ["HTML", "CSS", "JavaScript", "Responsive"], "image": "./img/sushis.png", "links": [{"label": "사이트 보기", "href": "https://responsivesushi.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/sushi"}]}, {"title": "SABON", "category": ["publishing"], "kind": "WEB APPLICATION", "description": "React와 Vite를 활용한 반응형 쇼핑몰 프로젝트로, 홀리데이 캠페인과 상품 탐색·장바구니·선물 포장 인터랙션을 구현했습니다.", "tags": ["React", "Vite", "JSX", "SPA"], "image": "./img/sabon.png", "links": [{"label": "사이트 보기", "href": "https://reactsabon.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/08-쇼핑몰-프로젝트-만들기-동적-라우팅-장바구니-이미지-관리-및-Netlify-배포"}]}, {"title": "Cyberfiction", "category": ["publishing", "interaction"], "kind": "MOTION WEB", "description": "HTML, CSS, JavaScript와 GSAP를 활용한 스크롤 중심 웹 작업입니다.", "tags": ["HTML", "CSS", "JavaScript", "GSAP"], "image": "./img/cyberfiction.png", "links": [{"label": "사이트 보기", "href": "https://cyberfiction1.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/Cyberfiction"}]}, {"title": "BABYMETALCLUB", "category": ["publishing", "prototype"], "kind": "E-COMMERCE UI · PUBLISHING", "description": "갸루 감성과 패션 매거진 스타일을 반영한 반응형 쇼핑몰 데모로, 스크롤 화보 전환과 상품 탐색·주문 흐름을 HTML, CSS, JavaScript로 구현했습니다.", "tags": ["HTML", "CSS", "JavaScript", "Responsive", "localStorage"], "image": "./img/babymetalclub.png", "links": [{"label": "사이트 보기", "href": "https://galismind.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/Babymetalclub"}]}, {"title": "PSD to Web", "category": ["publishing", "prototype"], "kind": "DESIGN · PUBLISHING", "description": "직접 디자인한 Photoshop 시안을 웹사이트로 구현한 작업입니다.", "tags": ["Photoshop", "HTML", "CSS"], "image": "./img/psd_to_web.png", "links": [{"label": "사이트 보기", "href": "https://photoshopweb.netlify.app/"}]}, {"title": "Explore Cappadocia", "category": ["interaction", "prototype"], "kind": "WEB PLANNING · 3D WEB", "description": "카파도키아 여행을 주제로 웹사이트를 직접 기획·제작하고, 3D 애니메이션을 적용한 프로젝트입니다.", "tags": ["Dora", "3D", "Animation"], "image": "./img/dorarun.png", "links": [{"label": "사이트 보기", "href": "https://explorecappadocia.netlify.app/"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/Explore-Cappadocia"}]}, {"title": "TOCOBO", "category": ["publishing", "prototype"], "kind": "E-COMMERCE UI · PUBLISHING", "description": "직접 설계한 TOCOBO 쇼핑몰 UI를 HTML, CSS, JavaScript로 구현하고, 상품 탐색과 구매 흐름, 반응형 레이아웃 및 인터랙션을 구성한 프로젝트입니다.", "tags": ["Figma", "HTML", "CSS", "JavaScript", "Responsive"], "image": "./img/tocobo.png", "links": [{"label": "사이트 보기", "href": "https://tocobo-demo.netlify.app/"}, {"label": "프로토타입 보기", "href": "https://www.figma.com/proto/gzq7l2MsZFCaeAIm0MEFaQ/TOCOBO?node-id=34-213&p=f&t=mgTrXYRAdAOpye7F-1&scaling=scale-down&content-scaling=fixed&page-id=1%3A3&starting-point-node-id=34%3A213"}, {"label": "코드 리뷰", "href": "https://velog.io/@nanaportfolio/TOCOBO"}]}, {"title": "Spline Keyboard", "category": ["interaction"], "kind": "3D INTERACTION", "description": "화면 키패드 클릭이나 숫자·Enter 키 입력으로 작동하는 3D 모델을 구현했습니다.", "tags": ["Spline", "3D", "Interaction"], "image": "./img/spline_bg.png", "links": [{"label": "인터랙션 보기", "href": "https://my.spline.design/untitled-63c60b07e6e1d5d659ef8afb73ab6e1f/"}]}, {"title": "마루는 강쥐", "category": ["graphic"], "kind": "ILLUSTRATION STUDY", "description": "펜툴로 곡선을 다듬으며 세밀한 디지털 드로잉 표현을 연습했습니다.", "tags": ["Illustrator", "Pen Tool", "Digital Drawing"], "image": "./img/Illustrator_maru.png", "links": [{"label": "원본 이미지 보기", "href": "./img/maru.png"}]}, {"title": "와와일공구 아이네꼬", "category": ["graphic"], "kind": "ILLUSTRATION STUDY", "description": "펜툴을 활용해 곡선을 조절하고 디지털 드로잉의 디테일을 연습했습니다.", "tags": ["Illustrator", "Pen Tool", "Digital Drawing"], "image": "./img/Illustrator_aineko.png", "links": [{"label": "원본 이미지 보기", "href": "./img/aineko.png"}]}];
document.documentElement.classList.add('js');
const palette=['#282624','#514c45','#827a6f','#b2a99d','#ded8cf','#f2eee8'];
const mosaic=document.getElementById('mosaic');
for(let y=0;y<6;y++)for(let x=0;x<12;x++){const tile=document.createElement('div');tile.className='tile';const val=Math.floor((Math.sin(x*.72+y*.85)+1)*2.65);tile.style.setProperty('--c',palette[Math.max(0,Math.min(5,val))]);tile.style.setProperty('--d',`${-((x*.25+y*.12)%6)}s`);mosaic.append(tile);}
const clock=document.getElementById('clock');const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false});const tick=()=>{clock.textContent=format.format(new Date())+' KST'};tick();setInterval(tick,30000);
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.remove('pending');observer.unobserve(entry.target)}},{threshold:.05});document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pending');observer.observe(el)}});}
// V12 / Four independent header views; WORK contains personal projects only.
const categoryPanels=[...document.querySelectorAll('[data-category-panel]')];
const filterButtons=[...document.querySelectorAll('[data-filter]')];
const categoryArchive=document.getElementById('category-panels');
const contentRegion=document.getElementById('work');
const workChrome=[...contentRegion.querySelectorAll('[data-work-chrome]')];
const experiencePanel=document.getElementById('category-experience');
const experienceViews=[...experiencePanel.querySelectorAll('[data-experience-view]')];
const archiveNote=document.getElementById('archive-note');
const navViews=[...document.querySelectorAll('.nav [data-open-view]')];
let activeView='work';
let lastProjectFilter='publishing';
const stickyNav=document.querySelector('.nav');
function syncNavOffset(){document.documentElement.style.setProperty('--nav-offset',`${Math.ceil(stickyNav.getBoundingClientRect().height)+8}px`);}
syncNavOffset();
if('ResizeObserver' in window)new ResizeObserver(syncNavOffset).observe(stickyNav);
else window.addEventListener('resize',syncNavOffset,{passive:true});

function updateArchiveNote(){
  archiveNote.hidden=activeView!=='work'||projects.every(p=>availableImages.has(p.image));
}
function setView(view,filter=lastProjectFilter){
  if(!['work','experience','skills','contact'].includes(view))return;
  const isWork=view==='work';
  const button=filterButtons.find(b=>b.dataset.filter===filter);
  if(isWork&&!button)return;
  if(isWork)lastProjectFilter=filter;
  activeView=view;
  contentRegion.dataset.view=view;
  contentRegion.setAttribute('aria-labelledby',isWork?'work-title':`${view}-title`);
  workChrome.forEach(el=>{el.hidden=!isWork;});
  categoryArchive.hidden=!isWork;
  experiencePanel.hidden=isWork;
  navViews.forEach(a=>{
    if(a.dataset.openView===view)a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
  });
  if(isWork){
    filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    categoryArchive.dataset.active=filter;
    categoryPanels.forEach(panel=>{panel.hidden=filter!=='all'&&panel.dataset.categoryPanel!==filter;});
    const panel=categoryPanels.find(p=>p.dataset.categoryPanel===filter);
    const label=button.querySelector('.filter-label').textContent.trim();
    document.getElementById('filter-status').textContent=filter==='all'
      ? `전체 개인 프로젝트 ${projects.length}개 (복수 분야에 해당하는 작업은 각 카테고리에 표시됩니다.)`
      : `${label} 프로젝트 ${panel.dataset.count}개`;
  }
  experienceViews.forEach(section=>{section.hidden=isWork||section.dataset.experienceView!==view;});
  contentRegion.querySelectorAll('.reveal.pending').forEach(el=>{
    if(!el.closest('[hidden]'))el.classList.remove('pending');
  });
  updateArchiveNote();
}
function scrollToView(id){
  const target=document.getElementById(id);
  if(!target)return;
  requestAnimationFrame(()=>{
    if(target.closest('[hidden]'))return;
    target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
}
function writeHash(hash,replace=false){
  if(location.hash===hash)return;
  try{history[replace?'replaceState':'pushState'](null,'',hash);}
  catch{location.hash=hash;}
}
function openHashView(hash,scroll=false){
  const id=hash.replace(/^#/,'');
  if(id==='category-experience')setView('experience');
  else if(['experience','skills','contact'].includes(id))setView(id);
  else if(id==='work'||id==='project-filters')setView('work',lastProjectFilter);
  else if(id==='category-panels')setView('work','all');
  else if(categoryPanels.some(panel=>panel.id===id))setView('work',document.getElementById(id).dataset.categoryPanel);
  else return;
  if(scroll)scrollToView(id==='category-experience'?'experience':id);
}
filterButtons.forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  setView('work',filter);
  writeHash(filter==='all'?'#category-panels':`#category-${filter}`,true);
}));
document.querySelectorAll('a[data-open-view]').forEach(a=>a.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  openHashView(a.hash,false);
  writeHash(a.hash);
  scrollToView(a.hash.slice(1));
}));
window.addEventListener('hashchange',()=>openHashView(location.hash,true));
const skillButtons=[...document.querySelectorAll('[data-skill-toggle]')];function setSkills(group){skillButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skillToggle===group)));document.querySelectorAll('[data-skill-group]').forEach(el=>{el.hidden=el.dataset.skillGroup!==group;});}skillButtons.forEach(b=>b.addEventListener('click',()=>setSkills(b.dataset.skillToggle)));setSkills('skills');
// Original images are optional until the source img/ folder is supplied. Keep visible text plates on failure.
const availableImages=new Set();const imageStatus=new Map();const imageDimensions=new Map();
function probeImage(src){if(!imageStatus.has(src)){imageStatus.set(src,new Promise(resolve=>{const img=new Image();img.onload=()=>{availableImages.add(src);imageDimensions.set(src,{width:img.naturalWidth,height:img.naturalHeight});resolve(true)};img.onerror=()=>resolve(false);img.src=src;}));}return imageStatus.get(src);}
setView('work','publishing');
openHashView(location.hash,true);
const projectImageTasks=[];document.querySelectorAll('img[data-src]').forEach(img=>{const task=probeImage(img.dataset.src).then(ok=>{if(!ok)return;img.src=img.dataset.src;img.hidden=false;img.closest('.project-art')?.classList.add('has-image');});if(img.closest('.project-art'))projectImageTasks.push(task);});
Promise.all(projectImageTasks).then(updateArchiveNote);
document.querySelectorAll('a[data-local-image]:not([data-graphic-viewer])').forEach(a=>{probeImage(a.getAttribute('href')).then(ok=>{if(ok){a.hidden=false;const note=a.parentElement.querySelector('[data-missing-local]');if(note)note.hidden=true;}})});
const dialog=document.getElementById('project-dialog');let lastButton,dialogVersion=0;const field=id=>document.getElementById(id);
// V13: the modal's preview opens the original project destination, not a review.
function openProject(button){
  const i=Number(button.dataset.project),p=projects[i],version=++dialogVersion;
  if(!p)return;
  lastButton=button;
  field('dialog-index').textContent=`PROJECT / ${String(i+1).padStart(2,'0')}`;
  field('dialog-type').textContent=p.kind;
  field('dialog-title').textContent=p.title;
  field('dialog-description').textContent=p.description;
  field('dialog-tags').replaceChildren(...p.tags.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
  const art=field('dialog-art');
  art.hidden=p.category.includes('graphic');
  if(p.category.includes('graphic')){
    renderGraphicProject(p,version);
    dialog.showModal();field('close-dialog').focus();
    dialog.querySelector('.dialog-body').scrollTop=0;
    return;
  }
  const primary=p.links.find(l=>/^(사이트 보기|프로토타입(?: 보기)?|인터랙션 보기|원본 이미지 보기)$/.test(l.label));
  const local=primary?.href.startsWith('./img/');
  let previewImage=null;
  function renderPreview(href){
    if(version!==dialogVersion)return;
    const preview=document.createElement(href?'a':'div');
    preview.className='dialog-preview';
    if(href){preview.href=href;preview.target='_blank';preview.rel='noopener noreferrer';preview.setAttribute('aria-label',`${p.title} ${primary.label} (새 탭)`);}
    if(previewImage)preview.append(previewImage);
    else {const placeholder=document.createElement('span');placeholder.className='dialog-preview-placeholder';placeholder.textContent='프로젝트 이미지 파일 필요';preview.append(placeholder);}
    if(href){const cta=document.createElement('span');cta.className='dialog-preview-cta';cta.setAttribute('aria-hidden','true');cta.textContent=local?'VIEW IMAGE ↗':'VIEW PROJECT ↗';preview.append(cta);}
    art.replaceChildren(preview);
  }
  let destination=primary&&!local?primary.href:null;
  renderPreview(destination);
  probeImage(p.image).then(ok=>{
    if(!ok||version!==dialogVersion)return;
    previewImage=document.createElement('img');previewImage.src=p.image;previewImage.alt=p.title+' 프로젝트 이미지';
    renderPreview(destination);
  });
  const links=field('dialog-links');links.replaceChildren();
  p.links.forEach(l=>{
    const a=document.createElement('a');a.href=l.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=l.label+' ↗';
    if(l.href.startsWith('./img/')){
      const note=document.createElement('span');note.className='asset-note';note.textContent='원본 이미지 파일 필요';a.hidden=true;links.append(a,note);
      probeImage(l.href).then(ok=>{
        if(!ok||version!==dialogVersion)return;
        a.hidden=false;note.hidden=true;
        if(l===primary){destination=l.href;renderPreview(destination);}
      });
    }else links.append(a);
  });
  renderProcess(p);
  dialog.showModal();field('close-dialog').focus();
  dialog.querySelector('.dialog-body').scrollTop=0;
}
document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>openProject(b)));field('close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{dialogVersion++;lastButton?.focus()});


// V19 / Project-specific process material. No changes to project destinations.
const processCatalog={"SABON":{"intro":"SABON의 홀리데이 캠페인을 반영한 구현 화면을 바탕으로 4열·2열 반응형 상품 그리드와 에디토리얼 레이아웃을 정리하고, 상품 탐색부터 장바구니, 선물 포장 및 메시지 카드까지의 사용자 동선과 주요 인터랙션을 분석했습니다.","files":[{"title":"Grid & Layout","description":"홀리데이 캠페인 레이아웃과 4열·2열 반응형 상품 그리드 분석","width":2048,"height":1472,"src":"./img/sabon-grid-layout.png"},{"title":"UX & Interaction Flow","description":"상품 탐색·장바구니 동선과 홀리데이 선물 체험 및 주요 인터랙션 구현","width":2048,"height":1472,"src":"./img/sabon-ux-flow.png"}]},"PSD to Web":{"intro":"디자인을 코드로 옮기기 전, 컬럼과 기준선을 기준으로 레이아웃의 구조와 콘텐츠 간격을 정리했습니다.","files":[{"title":"Grid System","description":"12컬럼 그리드와 콘텐츠 정렬 기준","width":1281,"height":2048,"src":"./img/photoshop_guideline.png"},{"title":"Layout & Baseline","description":"가로 기준선과 콘텐츠의 수직 간격 검토","width":1267,"height":2048,"src":"./img/photoshop_web.png"}]},"Explore Cappadocia":{"intro":"8개 섹션의 콘텐츠 구성과 화면 흐름을 설계하고, 스크롤에 따라 이동하는 3D 비행기 오브젝트의 경로를 계획했습니다.","files":[{"title":"Website Wireframe","description":"8개 섹션의 콘텐츠 구조와 화면 배치","width":673,"height":2047,"src":"./img/dorarun draft.jpg"},{"title":"3D Motion Planning","description":"스크롤에 따른 비행기 오브젝트 이동 경로 설계","width":673,"height":2047,"src":"./img/dorarun 3D draft.jpg"}]},"TOCOBO":{"intro":"TOCOBO 시안과 구현 화면을 바탕으로 상품 중심의 그리드와 반응형 레이아웃을 정리하고, 상품 탐색부터 주문서까지의 사용자 동선 및 인터랙션을 분석했습니다.","files":[{"title":"Grid & Layout","description":"4열 상품 그리드와 반응형 레이아웃 분석","width":2040,"height":1580,"src":"./img/tocobo-grid-layout.jpg"},{"title":"UX & Interaction Flow","description":"상품 탐색·구매 동선과 주요 인터랙션 구현","width":2048,"height":1828,"src":"./img/tocobo-ux-flow.jpg"}]},"BABYMETALCLUB":{"intro":"BABYMETALCLUB의 갸루 감성과 패션 매거진 스타일을 반영한 구현 화면을 바탕으로 화보 중심의 레이아웃과 반응형 상품 그리드를 정리하고, 상품 탐색부터 데모 주문 완료까지의 사용자 동선 및 주요 인터랙션을 분석했습니다.","files":[{"title":"Grid & Layout","description":"화보 중심의 비대칭 레이아웃과 4열·2열 반응형 상품 그리드 분석","width":2400,"height":1860,"src":"./img/babymetalclub-grid-layout.png"},{"title":"UX & Interaction Flow","description":"상품 탐색·주문 동선과 스크롤 화보 전환 및 주요 인터랙션 구현","width":2400,"height":2140,"src":"./img/babymetalclub-ux-flow.png"}]}};
const processSection=field('dialog-process'), processGrid=field('process-grid');
const processViewer=field('process-viewer'), processStage=field('process-viewer-stage'), processImage=field('process-viewer-image');
const zoomSteps=[0.5,0.75,1,1.25,1.5,2,2.5,3];
let processProject='', processFiles=[], processIndex=0, processZoom=1, processFitMode='width', processTrigger=null, processIsGraphic=false;
// Graphic artwork shares the original design-process viewer. Only include existing files.
const graphicGroups=new Map();
function getGraphicGroup(p){
  if(!graphicGroups.has(p.title)){
    const original=p.links.find(l=>l.href.startsWith('./img/'));
    const candidates=original?[{title:'Original Artwork',description:'원본 일러스트레이션',src:original.href}]:[];
    graphicGroups.set(p.title,Promise.all(candidates.map(async item=>{
      if(!await probeImage(item.src))return null;
      return {...item,...imageDimensions.get(item.src)};
    })).then(files=>({graphic:true,intro:'원본 일러스트레이션을 선택하면 확대하거나 전체 화면에 맞춰 살펴볼 수 있습니다.',files:files.filter(Boolean)})));
  }
  return graphicGroups.get(p.title);
}
function connectGraphicViewer(link,p,group){
  link.href=group.files[0].src;
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    openProcessViewer(p.title,group.files,0,link,true);
  });
}
function renderGraphicProject(p,version){
  const art=field('dialog-art'),links=field('dialog-links');
  art.replaceChildren();links.replaceChildren();renderProcess(p,null);
  const note=document.createElement('span');note.className='asset-note';note.textContent='원본 이미지 확인 중';links.append(note);
  getGraphicGroup(p).then(group=>{
    if(version!==dialogVersion||!dialog.open)return;
    if(!group.files.length){note.textContent='원본 이미지 파일 필요';return;}
    links.replaceChildren();
    renderProcess(p,group);
  });
}
document.querySelectorAll('[data-graphic-viewer]').forEach(link=>{
  const p=projects[Number(link.dataset.graphicViewer)];
  if(!p?.category.includes('graphic'))return;
  getGraphicGroup(p).then(group=>{
    if(!group.files.length)return;
    connectGraphicViewer(link,p,group);link.hidden=false;
    const note=link.parentElement.querySelector('[data-missing-local]');if(note)note.hidden=true;
  });
});
function renderProcess(p,group=processCatalog[p.title]){
  processSection.hidden=!group;
  processGrid.replaceChildren();
  if(!group)return;
  const graphic=Boolean(group.graphic);
  field('process-heading-label').textContent=graphic?'GRAPHIC DESIGN / ARTWORK':'DESIGN DEVELOPMENT / PROCESS';
  const heading=document.createElement('em');heading.textContent=graphic?'artwork.':'process.';
  field('dialog-process-title').replaceChildren(graphic?'Graphic ':'Design ',heading);
  field('process-count').textContent=`${String(group.files.length).padStart(2,'0')} FILES`;
  field('process-intro').textContent=group.intro;
  group.files.forEach((item,i)=>{
    const button=document.createElement('button');button.type='button';button.className='process-card';button.dataset.processIndex=String(i);button.setAttribute('aria-label',`${item.title} 확대 보기`);
    const thumb=document.createElement('span');thumb.className='process-thumb';
    const img=document.createElement('img');img.src=item.src;img.alt='';img.decoding='async';
    const expand=document.createElement('span');expand.className='process-expand';expand.textContent='VIEW ↗';expand.setAttribute('aria-hidden','true');thumb.append(img,expand);
    const info=document.createElement('span');info.className='process-card-info';
    const title=document.createElement('span');title.className='process-card-title';title.textContent=item.title;
    const desc=document.createElement('span');desc.className='process-card-description';desc.textContent=item.description;
    info.append(title,desc);button.append(thumb,info);processGrid.append(button);
    button.addEventListener('click',()=>openProcessViewer(p.title,group.files,i,button,graphic));
  });
}
function processBaseWidth(item){
  const available=Math.max(1,processStage.clientWidth-32);
  if(processFitMode==='full')return Math.min(item.width,available,Math.max(1,processStage.clientHeight-32)*item.width/item.height);
  return Math.min(item.width,available);
}
function sizeProcessImage(reset=false){
  if(!processViewer.open||!processFiles.length)return;
  const item=processFiles[processIndex];
  const oldWidth=processImage.getBoundingClientRect().width||1;
  const oldHeight=processImage.getBoundingClientRect().height||1;
  const ratioX=(processStage.scrollLeft+processStage.clientWidth/2)/oldWidth;
  const ratioY=(processStage.scrollTop+processStage.clientHeight/2)/oldHeight;
  const width=Math.max(1,Math.round(processBaseWidth(item)*processZoom));
  processImage.style.width=`${width}px`;
  processImage.style.height=`${Math.round(width*item.height/item.width)}px`;
  field('process-zoom-value').textContent=`${Math.round(processZoom*100)}%`;
  field('process-zoom-out').disabled=processZoom<=zoomSteps[0];
  field('process-zoom-in').disabled=processZoom>=zoomSteps.at(-1);
  if(reset){processStage.scrollTop=0;processStage.scrollLeft=0;}
  else {processStage.scrollLeft=Math.max(0,ratioX*width-processStage.clientWidth/2);processStage.scrollTop=Math.max(0,ratioY*width*item.height/item.width-processStage.clientHeight/2);}
}
function showProcessImage(i){
  if(i<0||i>=processFiles.length)return;
  processIndex=i;processZoom=1;processFitMode='width';
  const item=processFiles[i];
  field('process-viewer-project').textContent=`${processProject} / ${processIsGraphic?'GRAPHIC DESIGN':'DESIGN PROCESS'}`;
  field('process-viewer-title').textContent=item.title;
  field('process-viewer-caption').textContent=item.description;
  field('process-position').textContent=`${String(i+1).padStart(2,'0')} / ${String(processFiles.length).padStart(2,'0')}`;
  field('process-prev').disabled=i===0;field('process-next').disabled=i===processFiles.length-1;
  processImage.alt=`${processProject} – ${item.title}: ${item.description}`;
  processImage.src=item.src;
  sizeProcessImage(true);
}
function openProcessViewer(title,files,index,trigger,graphic=false){
  if(!files.length||processViewer.open)return;
  processProject=title;processFiles=files;processTrigger=trigger;processIsGraphic=graphic;
  processViewer.showModal();showProcessImage(index);field('process-viewer-close').focus({preventScroll:true});
}
function changeProcessZoom(direction){
  if(direction>0){const next=zoomSteps.find(v=>v>processZoom);if(next)processZoom=next;}
  else {const prev=zoomSteps.filter(v=>v<processZoom).at(-1);if(prev)processZoom=prev;}
  sizeProcessImage();
}
field('process-viewer-close').addEventListener('click',()=>processViewer.close());
field('process-prev').addEventListener('click',()=>showProcessImage(processIndex-1));
field('process-next').addEventListener('click',()=>showProcessImage(processIndex+1));
field('process-zoom-out').addEventListener('click',()=>changeProcessZoom(-1));
field('process-zoom-in').addEventListener('click',()=>changeProcessZoom(1));
field('process-fit').addEventListener('click',()=>{processFitMode='width';processZoom=1;sizeProcessImage(true);});
field('process-full').addEventListener('click',()=>{processFitMode='full';processZoom=1;sizeProcessImage(true);});
processViewer.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key==='ArrowLeft'){event.preventDefault();showProcessImage(processIndex-1);}
  else if(event.key==='ArrowRight'){event.preventDefault();showProcessImage(processIndex+1);}
  else if(event.key==='+'||event.key==='='){event.preventDefault();changeProcessZoom(1);}
  else if(event.key==='-'){event.preventDefault();changeProcessZoom(-1);}
});
processViewer.addEventListener('close',()=>{processImage.removeAttribute('src');if(processTrigger?.isConnected&&(!processTrigger.closest('dialog')||dialog.open))processTrigger.focus({preventScroll:true});processTrigger=null;});
window.addEventListener('resize',()=>{if(processViewer.open)sizeProcessImage();},{passive:true});
dialog.addEventListener('close',()=>{if(processViewer.open)processViewer.close();});

// Floating back-to-top and a WhatsApp-style message composer (no fake delivery state).
const topButton=document.querySelector('.back-to-top');
const waLaunch=document.querySelector('.wa-launch'),waPanel=document.getElementById('wa-chat-panel');
const waForm=waPanel.querySelector('.wa-composer'),waInput=waPanel.querySelector('textarea'),waSend=waPanel.querySelector('.wa-send');
const defaultMessage='안녕하세요. 포트폴리오를 보고 연락드립니다.';
function updateTop(){topButton.hidden=window.scrollY<220 || !waPanel.hidden;}
window.addEventListener('scroll',updateTop,{passive:true});updateTop();
topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
function toggleChat(open,returnFocus=false){
  waPanel.hidden=!open;waLaunch.setAttribute('aria-expanded',String(open));
  waLaunch.setAttribute('aria-label',`WhatsApp 채팅창 ${open?'닫기':'열기'}`);updateTop();
  if(open)waPanel.querySelector('.wa-close').focus({preventScroll:true});
  else if(returnFocus)waLaunch.focus({preventScroll:true});
}
waLaunch.addEventListener('click',()=>toggleChat(waPanel.hidden,true));
waPanel.querySelectorAll('.wa-close').forEach(b=>b.addEventListener('click',()=>toggleChat(false,true)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!waPanel.hidden&&!dialog.open){e.preventDefault();toggleChat(false,true);}});
function syncMessage(){waSend.disabled=!waInput.value.trim();waInput.style.height='24px';waInput.style.height=`${Math.min(100,Math.max(24,waInput.scrollHeight))}px`;}
waInput.addEventListener('input',syncMessage);syncMessage();
waPanel.querySelector('.wa-quick').addEventListener('click',()=>{waInput.value=defaultMessage;syncMessage();waInput.focus({preventScroll:true});});
waInput.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(waInput.value.trim())waForm.requestSubmit();}});
waForm.addEventListener('submit',e=>{if(!waInput.value.trim()){e.preventDefault();return;}waInput.value=waInput.value.trim();syncMessage();});

// V14 / Contact-only interactions: copy the displayed email and open the existing chat.
const contactCopy=document.querySelector('[data-copy-email]');
let copyReset;
if(contactCopy){
  const status=document.querySelector('.contact-copy-status');
  const label=contactCopy.querySelector('.contact-copy-label');
  contactCopy.addEventListener('click',async()=>{
    const email=contactCopy.dataset.copyEmail;
    let copied=false;
    contactCopy.setAttribute('aria-busy','true');
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(email);copied=true;}}catch{}
    if(!copied){
      const temp=document.createElement('textarea');
      temp.value=email;temp.readOnly=true;temp.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
      document.body.append(temp);temp.select();
      try{copied=document.execCommand('copy');}catch{}
      temp.remove();contactCopy.focus({preventScroll:true});
    }
    contactCopy.removeAttribute('aria-busy');
    label.textContent=copied?'COPIED':'COPY';
    status.textContent=copied?'이메일 주소가 복사되었습니다.':'복사할 수 없습니다. 이메일 주소를 직접 선택해 복사해 주세요.';
    clearTimeout(copyReset);
    copyReset=setTimeout(()=>{label.textContent='COPY';status.textContent='';},3500);
  });
}
document.querySelector('[data-contact-chat]')?.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();toggleChat(true);
});
})();
