const example=(()=>{
 const patterns=[
  ['대화 이력과 장소 사진을 한 화면에','최근 대화 목록','바다색과 화이트','균형 잡힌 고딕','사진 두 장과 날짜별 설명','첨부와 검색 도구 줄'],
  ['가운데 입력창에서 바로 시작하는 집중형','상단에서 펼치는 메뉴','스노우 화이트와 라벤더','큰 질문과 가는 본문','추천 질문과 간결한 목록','모델과 자료 선택'],
  ['대화하며 옆에서 일정 문서를 편집','접이식 도구 레일','진주색과 로즈','강조된 문서 제목','요약과 열어 보는 문서','간결한 바로 보내기'],
  ['대화방별로 오가는 질문과 답변','대화 상대와 상태 목록','흰색과 검정','표준 대화 본문','아바타와 메시지','한 줄에서 확장'],
  ['장소를 큰 사진 카드로 모아 보기','아이콘 탐색 메뉴','세이지와 딥 그린','둥근 큰 제목','장소 카드와 설명','둥근 검색창'],
  ['긴 답변이 잘 읽히는 여백 중심 화면','문서 상단 메뉴','웜 아이보리와 브릭','명조체와 넓은 행간','에세이와 소제목','최소한의 하단 편집줄'],
  ['답변과 근거를 이어서 보는 검색형','검색과 보관함','백색과 코발트','선명한 검색 제목','출처 칩과 관련 질문','후속 질문과 검색'],
  ['팀 작업 공간과 할 일을 함께 관리','프로젝트 트리와 목록','클라우드와 인디고','작은 업무용 본문','일정표와 체크리스트','파일과 작업 도구'],
  ['구조화된 답변을 복사하고 다듬기','세션과 명령 메뉴','화이트와 페트롤 그린','고정폭 글자','코드 패널과 복사','명령어 입력줄'],
  ['현재 대화와 연결된 자료를 함께 탐색','대화별 관련 자료','샌드와 올리브','또렷한 짧은 문단','시간 순서와 자료 카드','첨부 우선 인터페이스']
 ].map((parts,i)=>[roundProject.catalog[i].id,roundProject.catalog[i].title,...parts])
 const axes=[
  ['어떤 구성을 바탕으로 할까요?','전체 화면의 정보량과 시선이 머무는 위치를 비교하세요.'],
  ['대화를 어디서 찾을까요?','세 시안의 새 대화, 이전 대화와 자료 탐색 위치를 비교하세요.'],
  ['어떤 색 조합을 쓸까요?','배경과 본문, 보조 영역과 강조색을 함께 비교하세요.'],
  ['어떤 글자가 읽기 편한가요?','같은 제목과 문장을 각 시안의 서체와 행간으로 표시했습니다.'],
  ['어떻게 읽고 싶으세요?','동일한 제주 여행 질문에 대한 각 시안의 답변 방식입니다.'],
  ['어떤 방식으로 입력할까요?','확대 화면에서 한국어 문장과 줄바꿈을 시험할 수 있습니다.']
 ].map((parts,i)=>[roundProject.axes[i].id,roundProject.axes[i].title,...parts])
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
   const head='<div class="dc-title"><span class="dc-num">'+count(o.n)+'</span><strong>'+o.title+'</strong><span class="grow"></span>'+'</div>'
   const tile='<button type="button" class="dc-preview" data-preview="'+o.id+'" aria-label="'+o.title+' 전체 화면 확대">'+ic('expand',17)+'</button>'
   const stage=appScreens.preview(o.n,idx)
   const desc='<p class="dc-desc">'+o.description+'</p>'
   return '<article data-candidate="'+o.id+'" data-design="'+o.n+'" class="card candidate dc-choice">'+
    (gallery?'':head+desc)+'<div class="dc-stage" data-enlarge="'+o.id+'">'+stage+tile+(badge?'<span class="dc-flag">'+badge+'</span>':'')+'</div>'+
    (gallery?head+desc:'<label class="dc-reason">'+o.title+' 의견<textarea data-reason="'+o.id+'" maxlength="400" rows="2" placeholder="유지하거나 바꾸고 싶은 점">'+esc(r.reasons?.[o.id])+'</textarea></label>')+
    '<button class="btn white dc-select" data-pick="'+o.id+'" aria-label="'+o.title+(gallery?' 비교에 담기':' 선택')+'"></button></article>'
 }
 function updatePicker(picks,gallery){
   $('#summary').hidden=gallery
   rejectAll.hidden=!gallery
   if(!gallery)return
   const tray=$('#shortlistTray')
   tray.innerHTML='<b>선택한 시안 <span>'+picks.length+'/3</span></b>'+[0,1,2].map(i=>{
     const opt=opts[0].options.find(o=>o.id===picks[i])
     return opt?'<button data-drop="'+opt.id+'" title="'+opt.title+' 빼기">'+count(opt.n)+' '+opt.title+ic('close',14)+'</button>':'<span class="empty-slot">'+ic('plus',14)+'</span>'
   }).join('')
   $('#next').innerHTML='선택 확인 및 저장 '+ic('right')
 }
 function render(choices,idx,live){
   const base=choices[0]?.n??choices.find(Boolean)?.n??selectedDesigns()[0]??0
   const mix=idx>=0?axes.map(()=>choices[idx]?.n??base):choices.map(c=>c?.n??base)
   return appScreens.live(mix)
 }
 function saveSelection(){
   const round=current(),picks=selectedDesigns()
   if(picks.length!==3)return
   const options=picks.map(n=>opts[0].options[n])
   const notes=options.map(o=>'<label for="pickNote'+o.n+'">'+count(o.n)+' '+o.title+'</label>'+
     '<textarea id="pickNote'+o.n+'" maxlength="400" rows="2" placeholder="이 안에서 살리고 싶은 부분">'+esc(round.firstNotes?.[o.design])+'</textarea>').join('')
   modal('선택한 세 안 보내기','<p>의견은 비워도 됩니다. 저장한 파일을 이 대화에 첨부하면 에이전트가 세 안을 바탕으로 다음 시안을 만듭니다.</p>'+
     notes+'<label for="firstComment">세 안에 공통으로 바라는 점</label><textarea id="firstComment" rows="2" maxlength="1200" placeholder="바꾸거나 피하고 싶은 점">'+esc(round.firstComment)+'</textarea>'+
     '<div class="dialog-bottom"><button class="btn link" id="manual">직접 항목별 비교</button><button class="btn primary" id="sendSelection">'+ic('download',16)+'선택 파일 저장</button></div><p id="sendStatus" role="status"></p>','first-file')
   for(const o of options)$('#pickNote'+o.n).oninput=e=>{(round.firstNotes??={})[o.design]=e.target.value;save()}
   $('#firstComment').oninput=e=>{round.firstComment=e.target.value;save()}
   $('#sendSelection').onclick=()=>{
     const shortlist=options.map(o=>({id:o.design,number:o.n+1,title:o.title,comment:$('#pickNote'+o.n).value}))
     download('design-selection-r1.json',{format:'design-press-selection-v1',projectId:roundProject.id,round:1,reviewId:round.id,shortlist,comment:$('#firstComment').value})
     $('#sendStatus').textContent='다운로드한 design-selection-r1.json을 대화에 첨부해 주세요. 자동 전송되지 않습니다.'
   }
   $('#manual').onclick=()=>{pop.close();linkedSelection(picks,true);go(0)}
 }
 if(typeof nextRound!=='undefined'){
   // A mixed layout does not carry the original app's navigation or answer.
   const layouts=['단일 대화 영역과 상단 구분선','상단 도구와 본문이 이어지는 화면','대화와 문서를 나란히 보기',
     '메시지 중심의 한 열 구성','넓은 대화 영역','읽기 좋은 좁은 본문','상단 제목을 생략한 검색 화면',
     '오른쪽 참고 자료 목록','넓은 코드 영역','대화 옆 장소 모음']
   opts[0].options.forEach((o,i)=>o.description=layouts[i])
   return {id:roundProject.id,steps:opts,render,thumbnail:appScreens.thumbnail,partPreview:appScreens.partPreview,afterRender:appScreens.mount,connect:appScreens.connect}
 }
 const rejectAll=document.createElement('button')
 rejectAll.className='btn white'
 rejectAll.id='rejectAll'
 rejectAll.textContent='다 마음에 안듬'
 $('#swap').before(rejectAll)
 rejectAll.onclick=()=>{
   const review=current()
   askTaste({projectId:roundProject.id,round:1,reviewId:review.id,
     rejected:opts[0].options.map(o=>({id:o.design,title:o.title})),fixed:[],
     previous:review.tasteFeedback,persist:taste=>{
       review.tasteFeedback=taste
       save()
       return saved
     }
   })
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
 return {id:roundProject.id,key:'design-press.chat-apps.v1',project:roundProject.title,steps:opts,linkedApps:true,showSources:false,
   galleryTitle:'AI 채팅 앱 시안 10개',gallerySubtitle:'화면을 눌러 확대하고 + 버튼으로 3개를 담으세요. 저장한 파일을 대화에 첨부하면 다음 시안을 만들어 드립니다.',
   notice:'예시 대화입니다. 입력한 내용과 첨부 파일은 전송되지 않습니다.',
   render,card,updatePicker,saveSelection,afterRender:appScreens.mount,connect:appScreens.connect}
})()
