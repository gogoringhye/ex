/* EXPERIENCE v8 — independent controls, native disclosures and scoped search. */
(()=>{
  'use strict';
  const root=document.querySelector('#experience.exp-v8');
  if(!root)return;
  const archive=root.querySelector('#exp-archive');
  const rows=[...archive.querySelectorAll('.ex-record')];
  const years=[...archive.querySelectorAll('.ex-year')];
  const search=archive.querySelector('#exp-search'), type=archive.querySelector('#exp-type');
  const count=archive.querySelector('#exp-count'), empty=archive.querySelector('#exp-empty');
  const normalize=value=>value.toLocaleLowerCase().normalize('NFKC').replace(/\s+/g,' ').trim();
  const index=new Map(rows.map(row=>[row,normalize(row.textContent)]));
  function filter(){
    const tokens=normalize(search.value).split(' ').filter(Boolean);
    let visible=0;
    for(const row of rows){
      const match=(!type.value||row.dataset.exType===type.value)&&tokens.every(t=>index.get(row).includes(t));
      row.hidden=!match;if(match)visible++;
    }
    for(const year of years){
      const matches=[...year.querySelectorAll('.ex-record')].some(row=>!row.hidden);
      year.hidden=!matches;
      if(matches&&(tokens.length||type.value))year.open=true;
    }
    count.textContent=`${visible} / ${rows.length} RECORDS`;
    empty.hidden=visible!==0;
  }
  function toggle(button,open){
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel||!archive.contains(panel))return;
    button.setAttribute('aria-expanded',String(open));
    button.querySelector('.exp-record-toggle-label').textContent=open?'업무 접기':'업무 자세히 보기';
    button.setAttribute('aria-label',`${button.dataset.recordTitle} ${open?'업무 접기':'업무 자세히 보기'}`);
    panel.hidden=!open;
  }
  function scrollTo(target){
    if(target)target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  search.addEventListener('input',filter);type.addEventListener('change',filter);
  archive.querySelector('#exp-reset').addEventListener('click',()=>{search.value='';type.value='';filter();search.focus();});
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.classList.contains('exp-record-toggle'))toggle(button,button.getAttribute('aria-expanded')!=='true');
    else if(button.dataset.exScroll){const target=document.getElementById(button.dataset.exScroll);if(root.contains(target))scrollTo(target);}
    else if(button.dataset.exRecord){
      const row=rows.find(item=>item.dataset.exId===button.dataset.exRecord);if(!row)return;
      search.value='';type.value='';filter();row.closest('.ex-year').open=true;
      const disclosure=row.querySelector('.exp-record-toggle');toggle(disclosure,true);
      disclosure.focus({preventScroll:true});scrollTo(row);
    }
  });
  filter();
})();
