// Full chat screens are built from six independently selectable parts.
// Shape and color are localized to the current app, including inside an enlarged preview.
const appScreens=(()=>{
 const themes=[
  ['#ffffff','#f2f6f6','#162b30','#157668','#ddf0ed','#233d40'],
  ['#ffffff','#f4f1fa','#342c48','#7254b2','#e6dafa','#50407d'],
  ['#ffffff','#fdf4ef','#49313e','#98506b','#f9dcd1','#74344a'],
  ['#ffffff','#f6f6f6','#171717','#242424','#ececec','#252525'],
  ['#ffffff','#f0f6ed','#20382a','#196447','#dcecd6','#225e47'],
  ['#ffffff','#fcf7f0','#48372e','#a35030','#f6e2cb','#78442c'],
  ['#ffffff','#f1f5fc','#18253e','#2458c7','#dfeaff','#143675'],
  ['#ffffff','#f4f3fc','#302f50','#6554b3','#e2e0fa','#42377d'],
  ['#ffffff','#edf3f5','#22373d','#176b61','#d7eceb','#26505b'],
  ['#ffffff','#f7f5ed','#35392b','#677234','#e7edce','#556338']
 ]
 function style(t){
   return ['bg','panel','ink','accent','tint','strong'].map((name,i)=>'--c-'+name+':'+themes[t][i]).join(';')+';--c-inv:#fff'
 }
 const icon=(name,size=18)=>'<svg class="l-icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+featherIcons[name]+'</svg>'
 const btn=(id,inner,title='',attr='')=>'<button type="button" data-do="'+id+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+' '+attr+'>'+inner+'</button>'
 const tool=(id,name,title)=>btn(id,icon(name),title)
 const ask='제주에서 이틀 동안 조용히 쉴 수 있는 코스를 짜줘.'
 const topics=['제주 동쪽 2일 여행','브랜드 문구 다듬기','주간 회의 요약','저녁 메뉴 추천','작업 일정 정리','책 추천 받기']
 const intros=['제주 동쪽, 바다와 숲 사이','조용한 제주 여행','제주 여행 일정 초안','제주 동쪽 2일 여행','이틀간의 제주 산책','이틀, 제주를 천천히','제주 동쪽 여행 가이드','제주 일정 계획','Jeju · itinerary.json','제주 동쪽 2일 여행']
 const prompts=['차 없이 갈 수 있어?','비가 오면 어떡해?','준비물도 알려줘']
 const img=(name,alt)=>'<img class="l-photo" alt="'+alt+'" src="'+photos[name]+'">'
 const tag=(i,compact=false)=>'<span class="l-label">'+icon(['compass','aperture','layers','message-circle','wind','feather','command','grid','terminal','sidebar'][i],20)+(compact?'':' Lumi')+'</span>'
 const thread=(text,i,n)=>btn('topic',icon(n===7?'file-text':n===8?'hash':'message-square',15)+'<span>'+text+'</span>',text,'data-thread="'+i+'"')
 function side(n){
  const rail=n===2||n===4
  const people=['Lumi','서연','민준','팀 디자인','서재 모임']
  const menu=n===3?'<div class="l-channel"><strong>메시지</strong>'+tool('new','edit','새 대화')+'</div>'+
   btn('search',icon('search',14)+'대화 검색')+
   people.map((p,i)=>btn('topic','<i>'+p[0]+'</i><span><b>'+p+'</b><small>'+[topics[0],'주말에 같이 갈까요?','기획서 확인했어요','새 시안이 도착했습니다','다음 책은 뭘로 할까요?'][i]+'</small></span>',p,'data-thread="'+i+'"')).join(''):
   rail?tag(n,true)+tool('new','plus','새 대화')+tool('search','search','대화 검색')+tool('history','clock','최근 대화')+tool('save','bookmark','저장')+tool('files','folder','자료'):
   tag(n)+btn('new',icon('edit-3',16)+'새 대화')+btn('search',icon('search',16)+'검색')+
   (n===7?'<small>워크스페이스</small>'+btn('files',icon('folder',16)+'여행 프로젝트')+btn('save',icon('check-square',16)+'작업 보관함'):'')+
   (n===9?'<small>이 대화의 자료</small>'+btn('files',icon('map',16)+'장소 목록')+btn('notes',icon('file-text',16)+'일정 노트'):'')+
   '<small>'+(n===8?'SESSIONS':'오늘')+'</small>'+topics.slice(0,3).map((name,i)=>thread(name,i,n)).join('')+
   '<small>'+(n===8?'PREVIOUS':'지난 7일')+'</small>'+topics.slice(3).map((name,i)=>thread(name,i+3,n)).join('')
  return '<aside class="l-side">'+menu+'<div class="l-flex"></div><div class="l-profile"><i>나</i>'+(rail?'':'<span>내 공간</span>')+'</div></aside>'
 }
 function top(n,l){
  return '<header class="l-top">'+tool('toggle',n===1||n===5?'menu':'sidebar','대화 목록 열기 또는 닫기')+
    ([1,5,6].includes(n)?tag(n):'')+'<b class="l-topic">'+(l===1?'Lumi 2.0':intros[l])+'</b><span class="l-flex"></span>'+
    tool('new','edit','새 대화')+tool('save','bookmark','이 대화 저장')+(l===2||l===7||l===9?tool('pane','columns','자료 패널 열기 또는 닫기'):tool('copy','copy','대화 복사'))+'</header>'
 }
 const day=['월정리 해변과 세화','비자림과 송당']
 const text=['아침에는 월정리 바닷길을 걷고 오후에는 세화의 작은 책방에서 쉬어 보세요.','한적한 숲길을 따라 걷고, 송당에서 느긋하게 점심을 즐겨 보세요.']
 const itinerary=()=>day.map((d,i)=>'<div class="l-day"><b>'+(i+1)+'일차 · '+d+'</b><p>'+text[i]+'</p></div>').join('')
 const intro='제주 동쪽의 바다와 숲을 하루씩 나눠 볼게요.'
 const sourceBar=()=>'<div class="l-cites">'+['월정리','비자림','성산일출봉'].map((d,i)=>btn('photo',icon('image',14)+d+' '+icon('arrow-up-right',12),d,'data-index="'+i+'"')).join('')+'</div>'
 const photo=(i,sub)=>btn('photo',img(['woljeongri','bijarim','seongsan'][i],['월정리 해변','비자림 입구','성산일출봉'][i])+(sub?'<span><b>'+['월정리 해변','비자림','성산일출봉'][i]+'</b><small>'+sub+'</small></span>':''),'사진 보기','data-index="'+i+'"')
 const table=()=>'<div class="l-tasks">'+['월정리 해변 산책','세화 책방 들르기','비자림 숲길 걷기','송당에서 점심'].map((place,i)=>'<label><input type="checkbox" '+(i===0?'checked':'')+'><span>'+place+'</span><small>'+(i<2?'1일차':'2일차')+' · '+['09:00','14:00','10:00','12:30'][i]+'</small></label>').join('')+'</div>'
 const actions=()=>'<div class="l-tools">'+tool('copy','copy','답변 복사')+tool('up','thumbs-up','좋아요')+tool('down','thumbs-down','아쉬워요')+tool('again','refresh-cw','다른 답변 보기')+'</div>'
 const nextAsk=()=>'<div class="l-asks">'+prompts.map(p=>btn('ask',p+icon('arrow-up-right',14))).join('')+'</div>'
 function body(r){
   const title='<h2>'+intros[r]+'</h2>'
   const q='<div class="l-question">'+ask+'</div>'
   const msg=[
    title+'<p>'+intro+'</p><div class="l-pics">'+photo(0,'1일차 · 바닷길 산책')+photo(1,'2일차 · 숲길 산책')+'</div><p>숙소는 동선의 중간인 <b>세화</b>에 두면 두 날 모두 여유로워요.</p>',
    '<h2>바다에서 숲으로</h2>'+itinerary()+nextAsk(),
    '<p>이동을 줄이고 오래 머무를 수 있도록 동쪽에 일정을 모았어요.</p><div class="l-file">'+icon('file-text',30)+'<span><b>제주 2일 일정</b><small>여행 문서 · 2일</small></span>'+btn('notes','문서 열기')+'</div><p>첫날은 바다, 다음 날은 숲입니다. 원하는 장소를 바꿔 볼까요?</p>',
    '<p>'+intro+'</p>'+itinerary()+nextAsk(),
    title+'<div class="l-pics">'+photo(0,'바다 · 오전 9시')+photo(1,'숲 · 오전 10시')+photo(2,'추가 후보 · 전망')+'</div><p>첫날은 월정리에서 세화까지, 둘째 날은 비자림과 송당 사이에서 머물러 보세요.</p>'+nextAsk(),
    '<span class="l-kicker">JEJU　 /　 2 DAYS</span>'+title+'<p>바다가 먼저, 숲은 그다음입니다. 한날에 한 동네씩, 느리게 가도 충분한 이틀이에요.</p>'+itinerary(),
    title+sourceBar()+'<p>월정리와 비자림을 중심으로 짧은 동선을 추천해요. 두 곳의 분위기가 달라 이틀이 또렷이 구분됩니다.</p>'+itinerary()+nextAsk(),
    '<h2>이틀간의 할 일</h2><p>완료한 항목은 체크해서 관리할 수 있어요.</p>'+table(),
    '<p>이동을 줄인 제주 동쪽 일정입니다. 날짜별로 나누어 정리했어요.</p><div class="l-code"><div>itinerary.json'+tool('copy-code','copy','코드 복사')+'</div><pre>{\n   <em>"day_1"</em>: [<b>"월정리"</b>, <b>"세화"</b>],\n   <em>"day_2"</em>: [<b>"비자림"</b>, <b>"송당"</b>]\n}</pre></div>'+nextAsk(),
    '<p>'+intro+'</p><div class="l-timeline">'+itinerary()+'</div>'+btn('notes',icon('file-text',15)+' 일정 노트에 모아 보기')
   ][r]
   return q+'<section class="l-answer">'+tag(r)+msg+actions()+'</section>'
 }
 function panel(l){
   if(![2,7,9].includes(l))return ''
   const content=l===2?'<div class="l-document">'+img('seongsan','성산일출봉')+'<small>ITINERARY　 /　 JEJU</small><h2>제주 2일 일정</h2>'+'<div contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="일정 문서 편집">'+itinerary()+'</div></div>':
      l===7?'<h3>참고 자료</h3>'+['월정리','비자림','성산일출봉'].map((p,i)=>photo(i,'사진 열기')).join(''):'<h3>장소 모음</h3>'+photo(0,'1일차')+photo(1,'2일차')
   return '<aside class="l-pane"><header>'+icon(l===2?'file-text':'folder',16)+(l===2?'일정 문서':'연결된 자료')+'<span class="l-flex"></span>'+tool('pane','x','패널 닫기')+'</header>'+content+'</aside>'
 }
 function writer(c){
   const attach=tool('attach',c===1||c===6?'plus':'paperclip','파일 선택')+'<input type="file" hidden>'
   const send=tool('send',[5,8].includes(c)?'send':'arrow-up','메시지 보내기')
   const special=[
     btn('search-mode',icon('globe',15)+'웹 검색'),
     btn('model',icon('zap',15)+'Auto')+btn('files',icon('sliders',15)+'자료'),
     '', '',btn('search-mode',icon('compass',16)+'장소'),'',btn('search-mode',icon('search',16)+'검색'),
     btn('files',icon('folder',15)+'프로젝트'),'<span class="l-command">&gt;_</span>',btn('notes',icon('file-text',15)+'노트')
   ][c]
   return '<div class="l-compose">'+
     '<button class="l-attached" data-do="unfile" hidden></button><div class="l-write">'+
     '<textarea rows="1" maxlength="1500" aria-label="메시지 입력" placeholder="'+['무엇이든 물어보세요','메시지를 입력하세요','일정에 대해 물어보세요','메시지 입력','다음 장소를 찾아볼까요?','이어서 질문하기','추가 질문을 입력하세요','새 작업을 입력하세요','질문 또는 명령을 입력하세요','메시지 또는 파일 추가'][c]+'"></textarea>'+
     '<span class="l-left">'+attach+special+'</span>'+send+'</div></div>'
 }
 // The layout controls depth, independently of the palette chosen for a mix.
 const surface=n=>[0,3,6].includes(n)?'':' l-soft'
 function frame(mix){
   const [l,n,t,f,r,c]=mix
   const native=mix.every(v=>v===3)
   const introScreen=l===1&&mix.every(n=>n===1)
   const landing='<div class="l-welcome"><span>'+icon('aperture',19)+' 반가워요, 여행자님</span><h2>무엇부터 시작할까요?</h2></div>'
   const inputs=writer(c)
   const transcript='<div class="l-stream" role="log" '+(introScreen?'hidden':'')+'><div class="l-inner">'+body(r)+'</div></div>'
   const pane=native?'<iframe class="l-coss" sandbox="allow-scripts allow-forms" title="coss 실제 채팅"></iframe>':transcript+
      (introScreen?landing:'')+inputs+(introScreen?'<div class="l-first">'+[ask,'주말에 읽을 책을 추천해 줘','회의록을 정리해 줘'].map((p,i)=>btn('ask',icon(['map','book-open','edit-3'][i],18)+p)).join('')+'</div>':'')
   return '<div class="lumi layout-'+l+' nav-'+n+' tone-'+t+' type-'+f+' reply-'+r+' input-'+c+surface(l)+(introScreen?' start-page':'')+'" style="'+style(t)+'">'+
    side(n)+btn('toggle','','메뉴 닫기','class="l-scrim"')+'<div class="l-room">'+top(n,l)+'<div class="l-page"><div class="l-main">'+pane+'</div>'+panel(l)+'</div></div><div class="l-overlay" hidden></div><div role="status" hidden class="l-toast"></div></div>'
 }
 function thumbnail(mix){
   return '<div class="l-scene" aria-hidden="true" inert><div class="l-scaled">'+frame(mix)+'</div></div>'
 }
 function partPreview(mix,axis){
   const [layout,nav,tone,font,answer,input]=mix
   const detail=(classes,content)=>'<div class="l-detail'+surface(layout)+' '+classes+'" style="'+style(tone)+'">'+content+'</div>'
   switch(axis){
     case 0:return thumbnail(mix)
     case 1:return detail('nav-'+nav,[1,5,6].includes(nav)?top(nav,layout):side(nav))
     case 2:return '<div class="l-swatch">'+themes[tone].slice(0,5).map((col,i)=>'<span><i style="background:'+col+'"></i><b>'+['배경','패널','본문','강조','선택'][i]+'</b>'+col.toUpperCase()+'</span>').join('')+'</div>'
     case 3:return detail('type-'+font,'<div class="l-answer"><h2>제주, 이틀의 기록</h2><p>바다에서 숲으로 걸어요.<br>여행은 월정리에서 시작해요.</p></div>')
     case 4:return detail('l-fragment reply-'+answer+' type-'+font,body(answer))
     case 5:return detail('input-'+input,writer(input))
   }
 }
 function preview(n,idx){
   const mix=Array(6).fill(n)
   return thumbnail(mix)+(idx>0?'<div class="l-focus" aria-hidden="true" inert>'+partPreview(mix,idx)+'</div>':'')
 }
 function live(mix){
   return '<div class="l-big live" data-live-app data-mix="'+mix.join(',')+'">'+frame(mix)+'</div>'
 }
 function mountCoss(el){
   const end='</scr'+'ipt>',cssEnd='</sty'+'le>'
   el.srcdoc='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="form-action &apos;none&apos;; connect-src &apos;none&apos;"><style>'+chatSkin+cssEnd+
    '</head><body><div id="root"></div><script>'+chatBundle+'\n;window.mountChat(document.getElementById("root"));'+end+'</body></html>'
 }
 let observer
 function mount(root){
   observer?.disconnect()
   observer=new ResizeObserver(entries=>{for(const {target,contentRect} of entries)target.firstElementChild.style.transform='scale('+contentRect.width/1000+')'})
   root.querySelectorAll('.l-scene').forEach(tile=>observer.observe(tile))
   root.querySelectorAll('.l-coss:not([srcdoc])').forEach(mountCoss)
 }
 function connect(root){
   const box=root.querySelector('.lumi')
   const [l,n,t,f,r,c]=root.dataset.mix.split(',').map(Number)
   const find=s=>box.querySelector(s)
   const overlay=find('.l-overlay'), notice=find('.l-toast')
   let ticker
   function info(msg){clearTimeout(ticker);notice.textContent=msg;notice.hidden=false;ticker=setTimeout(()=>notice.hidden=true,2200)}
   function show(title,inner){
     overlay.hidden=false
     overlay.innerHTML='<div><header><b>'+title+'</b>'+tool('close','x','닫기')+'</header>'+inner+'</div>'
   }
   function removeWelcome(){
     box.classList.remove('start-page')
     find('.l-welcome')?.remove();find('.l-first')?.remove()
   }
   function setup(){
     const field=find('textarea')
     if(!field)return
     field.oninput=()=>{field.style.height='auto';field.style.height=Math.min(field.scrollHeight,120)+'px';field.parentElement.classList.toggle('multi',field.scrollHeight>34)}
     field.onkeydown=e=>{
      if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send()}
     }
     find('input[type=file]').onchange=e=>{
       const file=e.target.files?.[0]
       if(file){find('.l-attached').textContent=file.name+'  ×';find('.l-attached').hidden=false}
     }
   }
   function threadBody(content){
     overlay.hidden=true;box.classList.remove('nav-open')
     removeWelcome()
     find('.l-main').innerHTML='<div class="l-stream" role="log"><div class="l-inner">'+content+'</div></div>'+writer(c)
     setup()
   }
   function send(){
     const field=find('textarea')
     if(!field)return
     const q=field.value.trim(),file=find('input[type=file]').files?.[0]
     if(!q&&!file){field.focus();return}
     if(box.classList.contains('start-page')&&q===ask&&!file){
       removeWelcome();find('.l-stream').hidden=false
       field.value='';field.oninput();field.focus();return
     }
     if(box.classList.contains('start-page'))find('.l-inner').replaceChildren()
     removeWelcome()
     const msg=q.includes('비가')?'비가 오면 세화의 서점과 송당의 작은 찻집을 연결해 보세요.':q.includes('차 없이')?'세화에 머물며 하루에 한 마을씩 돌아보세요.':q.includes('준비물')?'걷기 좋은 운동화와 얇은 바람막이를 챙겨 보세요.':q.includes('제주')?intro+' '+text.join(' '):'메시지를 확인했어요. 이 대화는 시안의 동작을 확인하기 위한 예시입니다.'
     const stream=find('.l-stream')
     stream.hidden=false;find('.l-inner').insertAdjacentHTML('beforeend','<div class="l-question">'+esc((file?'첨부 · '+file.name+'\n':'')+q)+'</div><section class="l-answer">'+tag(r)+'<p>'+esc(msg)+'</p>'+actions()+'</section>')
     field.value='';field.oninput();find('input[type=file]').value='';find('.l-attached').hidden=true
     stream.scrollTop=stream.scrollHeight;field.focus()
   }
   if(find('.l-coss'))mountCoss(find('.l-coss'))
   setup()
   root.onclick=async e=>{
     if(e.target===overlay){overlay.hidden=true;return}
     const b=e.target.closest('[data-do]')
     if(!b)return
     const op=b.dataset.do
     if(op==='toggle'){
       if(box.classList.contains('nav-open'))box.classList.remove('nav-open')
       else if(root.clientWidth<690||[1,5,6].includes(n))box.classList.add('nav-open')
       else box.classList.toggle('nav-closed')
     }
     if(op==='new'){
       threadBody('<h2>새 대화</h2>'+nextAsk())
       if(l===1){
         find('.l-stream').hidden=true;box.classList.add('start-page')
         find('.l-compose').insertAdjacentHTML('beforebegin','<div class="l-welcome"><span>'+icon('aperture',19)+' 반가워요, 여행자님</span><h2>무엇부터 시작할까요?</h2></div>')
         find('.l-compose').insertAdjacentHTML('afterend','<div class="l-first">'+btn('ask',ask)+'</div>')
         find('.l-inner').innerHTML=body(r)
       }
       find('textarea').focus();find('.l-topic').textContent='새 대화'
     }
     if(op==='save'||op==='up'||op==='down'||op==='search-mode'){
       const enabled=b.getAttribute('aria-pressed')!=='true'
       b.setAttribute('aria-pressed',String(enabled));info(enabled?'미리보기에 반영했어요.':'선택을 취소했어요.')
     }
     if(op==='pane')box.classList.toggle(root.clientWidth<690?'pane-open':'pane-closed')
     if(op==='close')overlay.hidden=true
     if(op==='notes'){
       const editor=find('[contenteditable]')
       if(editor){
         box.classList.remove('pane-closed')
         if(root.clientWidth<690)box.classList.add('pane-open')
         editor.focus()
       }else show('제주 2일 일정',itinerary()+table())
     }
     if(op==='files')show('여행 자료',sourceBar())
     if(op==='photo'){
       const i=Number(b.dataset.index)
       show(['월정리 해변','비자림','성산일출봉'][i],img(['woljeongri','bijarim','seongsan'][i],'여행 자료')+'<p>사진 · '+['Sgroey','ProjectManhattan','Bernard Gagnon'][i]+' · Wikimedia Commons</p>')
     }
     if(op==='attach')find('input[type=file]').click()
     if(op==='unfile'){find('input[type=file]').value='';b.hidden=true}
     if(op==='model')b.textContent=b.textContent.trim()==='Auto'?'Fast':'Auto'
     if(op==='topic'){
       const i=Number(b.dataset.thread)
       threadBody(i===0?body(r):'<h2>'+topics[i]+'</h2><p>새로운 질문을 입력하면 이 주제로 대화를 이어갑니다.</p>')
       find('.l-topic').textContent=topics[i]
     }
     if(op==='history'||op==='search'){
       show('이전 대화','<input class="l-search" aria-label="검색" placeholder="대화 검색">'+topics.map((x,i)=>thread(x,i,n)).join(''))
       find('.l-search').oninput=e=>overlay.querySelectorAll('button[data-thread]').forEach(t=>t.hidden=!t.textContent.includes(e.target.value))
       find('.l-search').focus()
     }
     if(op==='send')send()
     if(op==='ask'&&find('textarea')){find('textarea').value=b.textContent;find('textarea').oninput();find('textarea').focus()}
     if(op==='again'){const a=b.closest('.l-answer');a.querySelector('p')?.remove();a.insertAdjacentHTML('beforeend','<p>순서를 바꿔 첫날에 숲길을, 둘째 날에 해변을 걸어도 좋아요.</p>');b.disabled=true}
     if(op==='copy'||op==='copy-code'){
       const content=op==='copy-code'?find('pre'):b.closest('.l-answer')||find('.l-stream')
       if(!content){info('복사할 메시지를 선택해 주세요.');return}
       try{await navigator.clipboard.writeText(content.innerText);info('클립보드에 복사했어요.')}catch{info('브라우저가 복사를 차단했습니다.')}
     }
   }
   return ()=>clearTimeout(ticker)
 }
 return {preview,partPreview,thumbnail,live,mount,connect}
})()
