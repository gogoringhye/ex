(()=>{'use strict';
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const topics=[['디지털 연구의 새로운 방향','New directions in digital research'],['임상 데이터와 협업','Clinical data and collaboration'],['연구 발표 및 질의응답','Research presentation and discussion'],['지속 가능한 연구 설계','Sustainable research design'],['정밀 분석 기술의 활용','Applications of precision analysis'],['세션 종합 토론','Panel discussion'],['학술 연구의 재현성','Reproducibility in research'],['융합 연구의 사례','Interdisciplinary research cases'],['차세대 연구 방법론','Next-generation research methods'],['연구 커뮤니케이션','Research communication'],['데이터 시각화의 원칙','Principles of data visualization'],['마무리 토론','Closing discussion']];
let day=0,room=0,en=false;const dialog=q('#speaker-dialog');let lastTrigger;
const render=()=>{
 document.documentElement.lang=en?'en':'ko';q('#language').textContent=en?'KO':'EN';q('#language').setAttribute('aria-pressed',String(en));
 q('#intro').textContent=en?'Select a day and room to browse sessions and open speaker details.':'날짜와 회의실을 선택해 세션을 확인하고, 상세 버튼으로 연자 정보를 살펴볼 수 있습니다.';
 q('#notice').textContent=en?'Fictional conference and sample speakers. Not a live event.':'가상 학술행사 및 샘플 연자 정보입니다. 실제 행사 자료와 별개입니다.';
 q('#day-label').textContent=en?'Select day':'날짜 선택';q('#room-label').textContent=en?'Select room':'회의실 선택';q('#close-speaker').textContent=en?'Close ×':'닫기 ×';
 all('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.day===day)));all('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.room===room)));
 q('#schedule-title').textContent=`DAY 0${day+1} / HALL ${room?'B':'A'}`;q('#session-count').textContent=en?'3 sessions':'세션 3개';
 q('#schedule').replaceChildren(...Array.from({length:3},(_,i)=>{
  const idx=(day*2+room)*3+i, li=document.createElement('li');const start=9+i+(room?1:0), t=`${String(start).padStart(2,'0')}:00 – ${String(start).padStart(2,'0')}:40`;
  li.innerHTML=`<span class="time">${t}</span><div><span class="session-label">SESSION ${String(idx+1).padStart(2,'0')}</span><strong class="session-title"></strong><span class="speaker"></span></div><button class="outline" type="button"></button>`;
  li.querySelector('.session-title').textContent=topics[idx][+en];li.querySelector('.speaker').textContent=en?`Sample Speaker ${idx+1} · Sample Institute`:`샘플 연자 ${idx+1} · 가상 연구기관`;
  const button=li.querySelector('button');button.textContent=en?'Details ↗':'연자 상세 ↗';button.setAttribute('aria-label',`${topics[idx][+en]} ${en?'details':'연자 상세'}`);button.addEventListener('click',()=>{lastTrigger=button;q('#speaker-title').textContent=topics[idx][+en];q('#speaker-name').textContent=li.querySelector('.speaker').textContent;q('#speaker-info').textContent=en?'Sample speaker biography and session description for testing the details UI.':'연자 소개와 세션 설명을 표시하는 상세 UI 예시입니다. 실제 인물이나 강연 내용이 아닙니다.';dialog.showModal();});return li;
 }));
};
all('[data-day]').forEach(b=>b.addEventListener('click',()=>{day=+b.dataset.day;render()}));all('[data-room]').forEach(b=>b.addEventListener('click',()=>{room=+b.dataset.room;render()}));q('#language').addEventListener('click',()=>{en=!en;render()});dialog.addEventListener('close',()=>lastTrigger?.focus());render();})();
