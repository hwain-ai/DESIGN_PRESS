const chatSamples=[
 ['오늘 할 일을 정리해 줘.','먼저 가장 중요한 일부터 시작해 보세요.','오전에는 기획안을 완성하고, 오후에는 팀과 진행 상황을 공유해 보세요.'],
 ['이번 주 회의를 요약해 줘.','이번 주의 핵심은 새 채팅 화면입니다.','금요일까지 화면을 정리하고 다음 주에 사용성 테스트를 진행하기로 했어요.'],
 ['여행 준비물을 추천해 줘.','가벼운 짐으로 시작해 볼까요?','신분증, 휴대폰 충전기, 얇은 겉옷부터 챙기세요.']
]
function messages(lines){
 return lines.map(([q,title,answer])=>'<div class="qa"><div class="question">'+esc(q)+'</div><div class="answer" data-chat-answer><strong>'+ic('spark',16)+' Lumi</strong><b>'+esc(title)+'</b><span>'+esc(answer)+'</span></div></div>').join('')
}
function chat(settings,idx,live=false){
 const [m,n,t,f,i,r]=settings, [paper,ink,accent,light,soft,box]=palettes[t]
 const dark=t===3
 const cls='mock m'+m+' n'+n+' t'+t+' f'+f+' i'+i+' r'+r+(live?' live':' mini')
 const sample=idx===3||idx===5
 const style='--paper:'+paper+';--ink:'+ink+';--ac:'+accent+';--soft:'+soft+';--box:'+box+';--inv:'+(dark?'#15112e':'#fff')
 const nav= ['오늘 할 일','주간 회의 요약','여행 준비물'].map((name,j)=>'<button data-topic="'+j+'">'+ic('chat',14)+'<span>'+name+'</span></button>').join('')
 const navList='<div class="topics"><button data-new>'+ic('plus',14)+'<span>새 대화</span></button><small>최근 대화</small>'+nav+'</div>'
 const top='<div class="chat-top"><button data-menu aria-label="대화 목록">'+ic(n===1?'menu':'panel',18)+'</button><b>Lumi</b><button data-new class="new" aria-label="새 대화">'+ic('edit',17)+'</button></div>'
 const hello=['무엇을 도와드릴까요?','어떤 생각을 함께할까요?','무엇이 궁금하세요?','무엇을 도와드릴까요?','어떤 하루를 보냈나요?','무엇이 궁금하세요?'][m]
 const hero='<div class="welcome" '+(sample?'hidden':'')+'><img alt="" src="'+artwork(m,t)+'"><div class="greeting"><b>'+hello+'</b></div></div>'
 const long=idx===4&&!live&&longPrompt
 const prompt='<div class="composer'+(long&&i===0?' multi':'')+'"><button data-file aria-label="파일 첨부">'+ic([1,3,5].includes(i)?'attach':'plus',19)+'</button>'+
   (live?'<textarea data-chat rows="1" maxlength="1800" placeholder="메시지를 입력하세요" aria-label="대화 입력"></textarea><input type="file" hidden>':long?'<div class="hint filled">회의 내용을 요약하고<br>할 일도 정리해 줘.</div>':'<div class="hint">메시지를 입력하세요</div>')+
   '<button data-send aria-label="전송">'+ic('up',18)+'</button></div>'
 const suggestions='<div class="asks">'+[['pen','글쓰기'],['bulb','아이디어'],['file','요약하기']].map(([icon,str],idx)=>'<button data-ask="'+idx+'">'+ic(icon,14)+str+'</button>').join('')+'</div>'
 return '<div class="'+cls+'" style="'+style+'" '+(live?'':'inert aria-hidden="true"')+'>'+navList+'<div class="room">'+top+hero+
  '<div class="messages" aria-live="polite" '+(!sample?'hidden':'')+'>'+(sample?messages([chatSamples[0]]):'')+'</div>'+
  '<div class="compose-area"><button hidden class="attached" title="첨부 지우기"></button>'+prompt+(!sample?suggestions:'')+'</div></div></div>'
}
function connectChat(){
 const mock=$('.live'), field=$('[data-chat]'), composer=mock.querySelector('.composer')
 const doc=mock.querySelector('.messages'), welcome=mock.querySelector('.welcome')
 const file=mock.querySelector('input[type=file]'), attached=mock.querySelector('.attached')
 function resize(){
   field.style.height='auto'
   const line=parseFloat(getComputedStyle(field).lineHeight)
   if(mock.classList.contains('i0')){
     const probe=field.cloneNode(false)
     probe.removeAttribute('data-chat')
     probe.value=field.value
     probe.style.cssText='visibility:hidden;position:absolute;left:0;top:0;min-height:0;height:1px;width:calc(100% - 94px);padding:0;'
     composer.append(probe)
     composer.classList.toggle('multi',probe.scrollHeight>line+3)
     probe.remove()
   }
   field.style.height=Math.min(128,field.scrollHeight)+'px'
 }
 function setThread(lines){
  welcome.hidden=!!lines.length;doc.hidden=!lines.length
  doc.innerHTML=messages(lines);doc.scrollTop=doc.scrollHeight
  mock.classList.remove('menu-open')
 }
 function removeFile(){attached.hidden=true;file.value=''}
 function send(){
   const q=field.value.trim()
   if(!q&&!file.files.length){field.focus();return}
   const reply=q.includes('회의')?chatSamples[1].slice(1):q.includes('여행')?chatSamples[2].slice(1):q.includes('할 일')?chatSamples[0].slice(1):
   ['메시지를 잘 받았어요.','이곳은 시안 체험용 대화입니다. 긴 문장을 보내거나 입력창의 줄바꿈을 확인해 보세요.']
   welcome.hidden=true;doc.hidden=false
   doc.insertAdjacentHTML('beforeend',messages([[(file.files.length?'첨부 · '+file.files[0].name+'\n':'')+q,...reply]]))
   field.value='';removeFile();resize();doc.scrollTop=doc.scrollHeight;field.focus()
 }
 field.oninput=resize
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send()}}
 file.onchange=()=>{if(file.files[0]){attached.hidden=false;attached.textContent=file.files[0].name+'  ×'}}
 attached.onclick=removeFile
 mock.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.hasAttribute('data-menu'))mock.classList.toggle('menu-open')
   if(btn.hasAttribute('data-new')){setThread([]);field.value='';removeFile();resize()}
   if(btn.hasAttribute('data-topic'))setThread([chatSamples[+btn.dataset.topic]])
   if(btn.hasAttribute('data-ask')){field.value=['짧은 소개 글을 써 줘.','여행 계획을 도와줘.','이번 주 회의를 요약해 줘.'][+btn.dataset.ask];field.focus();resize()}
   if(btn.hasAttribute('data-file'))file.click()
   if(btn.hasAttribute('data-send'))send()
 }
 const ob=new ResizeObserver(resize);ob.observe(mock.querySelector('.room'));return ()=>ob.disconnect()
}
