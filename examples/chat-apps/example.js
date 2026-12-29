const example=(()=>{
 const patterns=[
  ['atlas','여행 리서치','대화 이력과 장소 사진을 한 화면에','최근 대화 목록','바다색과 화이트','균형 잡힌 고딕','사진 두 장과 날짜별 설명','첨부와 검색 도구 줄'],
  ['focus','포커스','가운데 입력창에서 바로 시작하는 집중형','숨김 메뉴와 상단 모델명','차콜과 라벤더','큰 질문과 가는 본문','추천 질문과 간결한 목록','중앙 입력과 주제 선택'],
  ['canvas','캔버스','대화하며 옆에서 일정 문서를 편집','접이식 도구 레일','라일락과 보랏빛 잉크','강조된 문서 제목','요약과 열어 보는 문서','간결한 바로 보내기'],
  ['inbox','메신저','대화방별로 오가는 질문과 답변','대화 상대와 상태 목록','흰색과 검정','표준 대화 본문','아바타와 메시지','한 줄에서 확장'],
  ['cards','컬렉션','장소를 큰 사진 카드로 모아 보기','아이콘 탐색 메뉴','세이지와 딥 그린','둥근 큰 제목','장소 카드와 설명','둥근 검색창'],
  ['paper','리더','긴 답변이 잘 읽히는 여백 중심 화면','문서 상단 메뉴','웜 아이보리와 브릭','명조체와 넓은 행간','에세이와 소제목','최소한의 하단 편집줄'],
  ['sources','출처 탐색','답변과 근거를 이어서 보는 검색형','검색과 보관함','백색과 코발트','선명한 검색 제목','출처 칩과 관련 질문','후속 질문과 검색'],
  ['tasks','프로젝트','팀 작업 공간과 할 일을 함께 관리','프로젝트 트리와 목록','클라우드와 인디고','작은 업무용 본문','일정표와 체크리스트','파일과 작업 도구'],
  ['code','개발 콘솔','구조화된 답변을 복사하고 다듬기','세션과 명령 메뉴','그래파이트와 민트','고정폭 글자','코드 패널과 복사','명령어 입력줄'],
  ['context','사이드노트','현재 대화와 연결된 자료를 함께 탐색','대화별 관련 자료','샌드와 올리브','또렷한 짧은 문단','시간 순서와 자료 카드','첨부 우선 인터페이스']
 ]
 const axes=[
  ['layout','전체 구성','어떤 구성을 바탕으로 할까요?','전체 화면의 정보량과 시선이 머무는 위치를 비교하세요.'],
  ['navigation','탐색 메뉴','대화를 어디서 찾을까요?','세 시안의 새 대화, 이전 대화와 자료 탐색 위치를 비교하세요.'],
  ['palette','색상','어떤 색 조합을 쓸까요?','배경과 본문, 보조 영역과 강조색을 함께 비교하세요.'],
  ['type','글자','어떤 글자가 읽기 편한가요?','같은 제목과 문장을 각 시안의 서체와 행간으로 표시했습니다.'],
  ['answer','답변 표현','어떻게 읽고 싶으세요?','동일한 제주 여행 질문에 대한 각 시안의 답변 방식입니다.'],
  ['composer','입력창','어떤 방식으로 입력할까요?','확대 화면에서 한국어 문장과 줄바꿈을 시험할 수 있습니다.']
 ]
 const opts=axes.map(([id,label,heading,sub],axis)=>({
   id,label,heading,sub,options:patterns.map(([slug,name,...parts],n)=>({
     id:id+'-'+slug,design:slug,title:name,description:parts[axis],trait:parts[axis],n,
     source:designSources.sources[n].url,sourceLabel:designSources.sources[n].name.split(' · ')[0],
     provenance:designSources.sources[n].kind
   }))
 }))
 const count=n=>String(n+1).padStart(2,'0')
 function card(o,idx,gallery,r,score){
   const points=score.tally.find(x=>x.id===o.id)?.score||0
   const badge=r.declined.includes(o.id)?'거절함':points>=2?'자주 선택':points<=-2?'자주 거절':''
   const head='<div class="dc-title"><span class="dc-num">'+count(o.n)+'</span><strong>'+o.title+'</strong><span class="grow"></span>'+originLink(o)+'</div>'
   const tile='<button type="button" class="dc-preview" data-preview="'+o.id+'" aria-label="'+o.title+' 전체 화면 확대">'+ic('expand',17)+'</button>'
   const stage=appScreens.preview(o.n,idx)
   const desc='<p class="dc-desc">'+o.description+'</p>'
   return '<article data-candidate="'+o.id+'" data-design="'+o.n+'" class="card candidate dc-choice">'+
    (gallery?'':head+desc)+'<div class="dc-stage" data-enlarge="'+o.id+'">'+stage+tile+(badge?'<span class="dc-flag">'+badge+'</span>':'')+'</div>'+
    (gallery?head+desc:'<label class="dc-reason">'+o.title+' 의견<textarea data-reason="'+o.id+'" maxlength="400" rows="2" placeholder="유지하거나 바꾸고 싶은 점">'+esc(r.reasons?.[o.id])+'</textarea></label>')+
    '<button class="btn white dc-select" data-pick="'+o.id+'" aria-label="'+o.title+(gallery?' 비교에 담기':' 선택')+'"></button></article>'
 }
 function updatePicker(picks,gallery){
   if(!gallery)return
   const tray=$('#shortlistTray')
   tray.innerHTML='<b>선택한 시안 <span>'+picks.length+'/3</span></b>'+[0,1,2].map(i=>{
     const opt=opts[0].options.find(o=>o.id===picks[i])
     return opt?'<button data-drop="'+opt.id+'" title="'+opt.title+' 빼기">'+count(opt.n)+' '+opt.title+ic('close',14)+'</button>':'<span class="empty-slot">'+ic('plus',14)+'</span>'
   }).join('')
   $('#next').innerHTML='선택한 안 비교 '+ic('right')
 }
 function render(choices,idx,live){
   const base=choices[0]?.n??choices.find(Boolean)?.n??selectedDesigns()[0]??0
   const mix=idx>=0?axes.map(()=>choices[idx]?.n??base):choices.map(c=>c?.n??base)
   return appScreens.live(mix)
 }
 const tray=document.createElement('div')
 tray.id='shortlistTray'
 $('footer').prepend(tray)
 tray.onclick=e=>{const btn=e.target.closest('[data-drop]');if(btn)pickForComparison(btn.dataset.drop)}
 $('#cards').addEventListener('click',event=>{
   if(event.target.closest('button,a,textarea'))return
   const stage=event.target.closest('[data-enlarge]')
   if(stage)preview(stage.dataset.enlarge)
 })
 return {id:'chat-apps',key:'design-press.chat-apps.v1',project:'AI 채팅 앱',steps:opts,linkedApps:true,
   galleryTitle:'AI 채팅 앱 시안 10개',gallerySubtitle:'화면을 눌러 직접 사용해 보세요. 세 가지를 담으면 같은 항목끼리 비교할 수 있어요.',
   notice:'예시 대화입니다. 입력한 내용과 첨부 파일은 전송되지 않습니다.',
   render,card,updatePicker,afterRender:appScreens.mount,connect:appScreens.connect}
})()
