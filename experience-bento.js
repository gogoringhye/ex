/* EXPERIENCE V10 / Editorial archive. No external dependencies. */
(()=>{
  'use strict';
  const root=document.querySelector('#experience.exp-v8');
  if(!root)return;
  const archive=root.querySelector('#exp-archive');
  const rows=[...archive.querySelectorAll('.ex-record')];
  const years=[...archive.querySelectorAll('.ex-year')];
  const search=archive.querySelector('#exp-search'),type=archive.querySelector('#exp-type');
  const count=archive.querySelector('#exp-count'),empty=archive.querySelector('#exp-empty');
  const yearButtons=[...archive.querySelectorAll('[data-ex-year-filter]')];
  const viewButtons=[...archive.querySelectorAll('[data-ex-view]')];
  const preview=archive.querySelector('.ex-index-preview');
  const art=archive.querySelector('#ex-preview-art'),image=archive.querySelector('#ex-preview-image');
  const caption=archive.querySelector('#ex-preview-caption'),previewSite=archive.querySelector('#ex-preview-site');
  const previewOpen=archive.querySelector('#ex-preview-open');
  const previewArtLink=document.createElement('a');
  previewArtLink.className='ex-thumbnail-link';previewArtLink.hidden=true;
  art.append(previewArtLink);
  const recordSite=row=>row.querySelector('.ex-issue-link[href]')||row.querySelector('.ex-record-actions a[data-ex-primary][href]')||row.querySelector('.ex-record-actions a[href]');
  function bindThumbnailLink(link,site,title){
    link.href=site.getAttribute('href');link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label',`${title} ${site.dataset.exSiteLabel||'사이트'} (새 창)`);
  }
  const normalize=value=>value.toLocaleLowerCase().normalize('NFKC').replace(/\s+/g,' ').trim();
  const index=new Map(rows.map(row=>[row,normalize(row.textContent)]));
  let activeRow=null,yearFilter='all',viewMode='list',imageRequest=0;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setText=(selector,value)=>archive.querySelector(selector).textContent=value;
  function selectPreview(row){
    if(!row||row.hidden||row===activeRow)return;
    activeRow?.classList.remove('is-preview');
    activeRow=row;row.classList.add('is-preview');
    const title=row.querySelector('.ex-record-name h4').textContent.trim();
    const role=row.querySelector('.ex-detail-role p').textContent.trim();
    const scope=row.querySelector('.ex-detail-list li')?.textContent.trim()||'';
    setText('#ex-preview-index',`${row.dataset.exId} / ${rows.length}`);
    const periodLabel={recurring:'정기 발행',ongoing:'상시 운영'}[row.dataset.exYearValue]||row.dataset.exYearValue;
    setText('#ex-preview-year',`${periodLabel} / WORK RECORD`);
    setText('#ex-preview-code',row.dataset.exCode);
    setText('#ex-preview-type',(row.dataset.exTypes||row.dataset.exType).split('|').join(' · '));
    setText('#ex-preview-title',title);setText('#ex-preview-role',role);setText('#ex-preview-scope',scope);
    const issue=row.querySelector('.ex-issue-link[href]');
    const site=recordSite(row);
    // Keep the current issue behavior and expose every supplied operation URL.
    archive.querySelectorAll('.ex-preview-extra-site').forEach(link=>link.remove());
    previewSite.hidden=!site;
    if(site){
      previewSite.href=site.getAttribute('href');
      const label=issue?(row.dataset.exAccess==='member'?'회원 전용 최신호':'최신호 보기'):(site.dataset.exSiteLabel||'SITE');
      previewSite.textContent=`${label} ↗`;
      previewSite.setAttribute('aria-label',`${title} ${label} (새 창)`);
      if(!issue){
        for(const other of row.querySelectorAll('.ex-record-actions a.ex-operation-site[href]')){
          if(other===site)continue;
          const link=other.cloneNode(true);link.classList.add('ex-preview-extra-site');
          previewOpen.before(link);
        }
      }
      bindThumbnailLink(previewArtLink,site,title);
    }else{previewSite.removeAttribute('href');previewSite.removeAttribute('aria-label');previewArtLink.removeAttribute('href');}
    previewOpen.dataset.exRecord=row.dataset.exId;
    previewOpen.setAttribute('aria-label',`${title} 업무 상세 보기`);
    // Supplied event banners and approved captures use the existing preview source.
    // If no image loads, retain the typographic index.
    const request=++imageRequest;
    const isBanner=row.dataset.previewKind==='banner';
    const isThumbnail=row.dataset.previewKind==='thumbnail';
    image.hidden=true;image.removeAttribute('src');image.alt='';previewArtLink.hidden=true;
    art.classList.remove('has-banner','has-thumbnail');
    caption.textContent='TYPOGRAPHIC INDEX / 실제 사이트 캡처 아님';
    if(row.dataset.previewPlaceholder==='true'&&site)previewArtLink.hidden=false;
    if(row.dataset.previewSrc){
      const candidate=new Image();
      candidate.onload=()=>{
        if(request!==imageRequest)return;
        image.src=candidate.src;image.alt=`${title} ${isBanner?'행사 배너':isThumbnail?'제공 썸네일':'작업 화면'}`;
        image.hidden=false;art.classList.toggle('has-banner',isBanner);art.classList.toggle('has-thumbnail',isThumbnail);
        previewArtLink.hidden=!site;
        caption.textContent=isBanner?'EVENT BANNER / 제공된 행사 썸네일':isThumbnail?'PROJECT THUMBNAIL / 제공된 이미지':'PROJECT CAPTURE / 제공된 실제 작업 화면';
      };
      candidate.src=row.dataset.previewSrc;
    }
    if(!reduced()&&viewMode==='list'){
      art.classList.remove('is-changing');void art.offsetWidth;art.classList.add('is-changing');
    }
  }
  function visibleRows(){return rows.filter(row=>!row.hidden);}
  function firstPreview(){
    const available=visibleRows();
    preview.hidden=available.length===0;
    if(!available.length){activeRow?.classList.remove('is-preview');activeRow=null;return;}
    if(!activeRow||activeRow.hidden)selectPreview(available[0]);
  }
  function setView(mode){
    viewMode=mode==='grid'?'grid':'list';archive.dataset.view=viewMode;
    viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.exView===viewMode)));
    firstPreview();
  }
  function filter(){
    const tokens=normalize(search.value).split(' ').filter(Boolean);
    let visible=0;
    for(const row of rows){
      const match=(yearFilter==='all'||row.dataset.exYearValue===yearFilter)&&(!type.value||(row.dataset.exTypes||row.dataset.exType).split('|').includes(type.value))&&tokens.every(t=>index.get(row).includes(t));
      row.hidden=!match;if(match)visible++;
    }
    for(const year of years){
      const matches=[...year.querySelectorAll('.ex-record')].some(row=>!row.hidden);
      year.hidden=!matches;
      if(matches&&(tokens.length||type.value||yearFilter!=='all'))year.open=true;
    }
    count.textContent=`${visible} / ${rows.length} RECORDS`;
    empty.hidden=visible!==0;
    firstPreview();
  }
  function setYear(value){
    yearFilter=value;yearButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.exYearFilter===value)));filter();
  }
  function toggle(button,open){
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel||!archive.contains(panel))return;
    const row=button.closest('.ex-record');
    button.setAttribute('aria-expanded',String(open));
    button.querySelector('.exp-record-toggle-label').textContent=open?'업무 접기':'업무 자세히 보기';
    button.setAttribute('aria-label',`${button.dataset.recordTitle} ${open?'업무 접기':'업무 자세히 보기'}`);
    panel.hidden=!open;row.classList.toggle('is-open',open);selectPreview(row);
  }
  function scrollTo(target){
    if(target)target.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
  }
  search.addEventListener('input',filter);type.addEventListener('change',filter);
  archive.querySelector('#exp-reset').addEventListener('click',()=>{search.value='';type.value='';setYear('all');search.focus();});
  // Update a dedicated preview on hover and keyboard focus, without obscuring row links.
  archive.addEventListener('pointerover',event=>{
    if(event.pointerType==='touch'||viewMode!=='list')return;
    const main=event.target.closest('.ex-record-main');if(main)selectPreview(main.closest('.ex-record'));
  });
  archive.addEventListener('focusin',event=>{
    const row=event.target.closest('.ex-record');if(row)selectPreview(row);
  });
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.classList.contains('exp-record-toggle'))toggle(button,button.getAttribute('aria-expanded')!=='true');
    else if(button.dataset.exView)setView(button.dataset.exView);
    else if(button.dataset.exYearFilter)setYear(button.dataset.exYearFilter);
    else if(button.dataset.exTypeFilter){search.value='';type.value=button.dataset.exTypeFilter;setYear('all');scrollTo(archive);}
    else if(button.dataset.exScroll){const target=document.getElementById(button.dataset.exScroll);if(root.contains(target))scrollTo(target);}
    else if(button.dataset.exRecord){
      const row=rows.find(item=>item.dataset.exId===button.dataset.exRecord);if(!row)return;
      // Preserve filters if the target is already visible (e.g. preview button).
      if(row.hidden){search.value='';type.value='';setYear('all');}
      row.closest('.ex-year').open=true;
      const disclosure=row.querySelector('.exp-record-toggle');toggle(disclosure,true);
      disclosure.focus({preventScroll:true});scrollTo(row);
    }
  });
  // Reuse the same image for list thumbnails, grid covers and the preview rail.
  function linkCover(row,cover){
    const site=recordSite(row);if(!site)return;
    const title=row.querySelector('.ex-record-name h4').textContent.trim();
    const link=document.createElement('a');link.className='ex-thumbnail-link';
    bindThumbnailLink(link,site,title);
    // The surrounding art remains decorative; only the link is exposed to assistive technology.
    for(const child of cover.children)child.setAttribute('aria-hidden','true');
    cover.removeAttribute('aria-hidden');cover.append(link);
  }
  for(const row of rows){
    const cover=row.querySelector('.ex-record-cover');
    if(row.dataset.previewPlaceholder==='true'){
      row.classList.add('has-site-placeholder');linkCover(row,cover);
    }
    if(!row.dataset.previewSrc)continue;
    const img=document.createElement('img');
    const isBanner=row.dataset.previewKind==='banner';
    const isThumbnail=row.dataset.previewKind==='thumbnail';
    img.alt='';img.loading=(isBanner||isThumbnail)?'eager':'lazy';img.hidden=true;
    img.addEventListener('load',()=>{
      img.hidden=false;
      cover.classList.add(isBanner?'has-banner':isThumbnail?'has-thumbnail':'has-capture');
      if(isBanner)row.classList.add('has-event-banner');
      if(isThumbnail)row.classList.add('has-supplied-thumbnail');
      linkCover(row,cover);
    });
    cover.append(img);img.src=row.dataset.previewSrc;
    if(!isBanner&&!isThumbnail){
      const marker=document.createElement('span');marker.className='ex-cover-capture-label';marker.textContent='PROJECT CAPTURE';cover.append(marker);
    }
  }
  setView('list');filter();
})();
