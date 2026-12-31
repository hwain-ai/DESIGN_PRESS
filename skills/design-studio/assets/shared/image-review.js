// This page contains pictures and selection controls only. Product code starts in the next round.
;(()=>{
 const {id:projectId,title,imageSet,catalog}=roundProject
 const key='design-press.'+projectId+'.images.'+imageSet
 const number=i=>String(i+1).padStart(2,'0')
 const pop=$('#pop')
 let state={reviewId:crypto.randomUUID(),picks:[],notes:catalog.map(()=>''),comment:''}
 let local=true,current=0,ready=false
 try{
   const raw=localStorage.getItem(key)
   if(raw){
     const saved=JSON.parse(raw)
     const note=s=>typeof s==='string'&&s.length<=1200
     if(typeof saved.reviewId!=='string'||!Array.isArray(saved.picks)||saved.picks.length>3||
       new Set(saved.picks).size!==saved.picks.length||saved.picks.some(i=>!Number.isInteger(i)||!catalog[i])||
       !note(saved.comment)||!Array.isArray(saved.notes)||saved.notes.length!==catalog.length||!saved.notes.every(note))throw Error()
     state=saved
   }
 }catch{local=false}

 document.title=title+' · 이미지 선택 · Design Press'
 $('.bar').innerHTML='<strong class="brand">'+ic('layers',23)+'Design Press</strong><span class="barline"></span>'+
   '<span class="project">'+esc(title)+'</span><span class="grow"></span><a id="pickCount" href="#selection" aria-live="polite"></a>'
 const card=({title},i)=>'<article class="direction"><button class="frame" data-zoom="'+i+'" aria-label="'+esc(title)+' 확대">'+
   '<img alt="'+esc(previews[i].alt)+'"><span>'+ic('expand',16)+'</span></button>'+
   '<div class="caption"><span>'+number(i)+'</span><h2>'+esc(title)+'</h2><button class="btn pick" data-pick="'+i+'"></button></div></article>'
 $('main').innerHTML='<div class="intro"><div><h1>마음에 드는 이미지 3장을 골라 주세요</h1>'+
   '<p>이미지를 눌러 크게 볼 수 있어요. 고른 세 장을 바탕으로 다음 단계에서 직접 써 볼 수 있는 시안을 만듭니다.</p></div>'+
   '<button class="btn white" id="rejectAll">'+ic('down',16)+'모두 별로예요</button></div>'+
   '<section class="image-grid" aria-label="첫 이미지 5장">'+catalog.map(card).join('')+
   '<section id="selection" aria-label="의견과 파일 저장"><div class="caption"><h2>선택한 이미지</h2><span>의견은 자유롭게 남겨 주세요</span></div>'+
   '<div id="slots"></div><textarea id="comment" maxlength="1200" rows="1" aria-label="공통 의견" placeholder="세 안에 공통으로 바라는 점">'+esc(state.comment)+'</textarea>'+
   '<button class="btn primary" id="next" disabled>'+ic('download',17)+'선택 파일 저장</button>'+
   '<p id="status" role="status">저장한 파일을 에이전트와의 대화에 첨부하세요.</p></section></section>'+
   '<p id="storageHint" hidden>브라우저에 임시 저장할 수 없습니다. 선택 파일을 따로 저장해 주세요.</p>'

 function persist(){
   if(local)try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}
   $('#storageHint').hidden=local
 }
 function updateButtons(){
   const count=state.picks.length
   $('#pickCount').textContent=count+' / 3 선택'
   $('#next').disabled=!ready||count!==3
   document.querySelectorAll('[data-pick]').forEach(button=>{
     const i=+button.dataset.pick
     const on=state.picks.includes(i)
     button.setAttribute('aria-pressed',String(on))
     button.setAttribute('aria-label',catalog[i].title+(on?' 선택 해제':' 선택'))
     button.disabled=!ready||!on&&count===3
     button.innerHTML=on?ic('check',16)+'선택됨':ic('plus',16)+'선택'
     button.closest('article')?.classList.toggle('selected',on)
   })
 }
 function showNotes(){
   $('#slots').innerHTML=[0,1,2].map(slot=>{
     const i=state.picks[slot]
     if(i===undefined)return '<div class="empty-slot">'+ic('plus',14)+'이미지를 선택해 주세요</div>'
     return '<label><b>'+number(i)+'</b><textarea data-note="'+i+'" maxlength="1200" rows="1" aria-label="'+esc(catalog[i].title)+' 의견" placeholder="'+
       esc(catalog[i].title)+' · 살릴 부분">'+esc(state.notes[i])+'</textarea></label>'
   }).join('')
   updateButtons()
 }
 function toggle(i){
   if(state.picks.includes(i))state.picks=state.picks.filter(n=>n!==i)
   else if(state.picks.length<3)state.picks.push(i)
   persist()
   showNotes()
   $('#status').textContent='저장한 파일을 에이전트와의 대화에 첨부하세요.'
 }
 function preview(i){
   current=(i+catalog.length)%catalog.length
   pop.className='viewer'
   pop.innerHTML='<div class="dialog-head"><button class="iconbtn" id="back" aria-label="이전 이미지">'+ic('left')+'</button>'+
     '<h2 id="dialogTitle" aria-live="polite">'+number(current)+' · '+esc(catalog[current].title)+'</h2>'+
     '<button class="iconbtn" id="forward" aria-label="다음 이미지">'+ic('right')+'</button><span class="grow"></span>'+
     '<button class="btn pick" data-pick="'+current+'"></button><button class="iconbtn" id="closeImage" aria-label="닫기">'+ic('close')+'</button></div>'+
     '<div class="viewport"><button id="actual" aria-label="원본 크기 전환" aria-pressed="false"><img></button></div>'
   const img=pop.querySelector('img')
   img.alt=previews[current].alt
   img.src=previews[current].url
   $('#actual').onclick=e=>{
     const button=e.currentTarget
     button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'))
   }
   $('#back').onclick=()=>preview(current-1)
   $('#forward').onclick=()=>preview(current+1)
   $('#closeImage').onclick=()=>pop.close()
   pop.querySelector('[data-pick]').onclick=()=>toggle(current)
   updateButtons()
   if(!pop.open)pop.showModal()
   else $('#forward').focus()
 }
 pop.addEventListener('keydown',e=>{
   if(!pop.classList.contains('viewer'))return
   if(e.key==='ArrowLeft')preview(current-1)
   if(e.key==='ArrowRight')preview(current+1)
 })
 function download(){
   if(!ready||state.picks.length!==3)return
   const shortlist=state.picks.map(i=>({...catalog[i],number:i+1,comment:state.notes[i]}))
   const data={format:'design-press-selection-v1',projectId,imageSet,round:1,reviewId:state.reviewId,comment:state.comment,shortlist}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   link.download='design-selection-r1.json'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),4000)
   $('#status').textContent=link.download+'을 대화에 첨부하세요.'
 }
 $('main').onclick=e=>{
   const button=e.target.closest('button')
   if(!button)return
   if(button.hasAttribute('data-zoom'))preview(+button.dataset.zoom)
   if(button.hasAttribute('data-pick'))toggle(+button.dataset.pick)
   if(button.id==='next')download()
   if(button.id==='rejectAll'){
     askTaste({projectId,imageSet,round:1,reviewId:state.reviewId,rejected:catalog,fixed:[],learnable:true,previous:state.tasteFeedback,persist:taste=>{
       state.tasteFeedback=taste
       state.picks=[]
       persist()
       showNotes()
       $('#status').textContent='취향 파일을 대화에 첨부하면 새 이미지 5장을 요청할 수 있어요.'
       return local
     }})
   }
 }
 $('main').oninput=e=>{
   if(e.target.id==='comment')state.comment=e.target.value
   else if(e.target.hasAttribute('data-note'))state.notes[+e.target.dataset.note]=e.target.value
   else return
   persist()
   $('#status').textContent='변경한 의견은 선택 파일을 다시 저장하면 반영됩니다.'
 }
 showNotes()
 $('#storageHint').hidden=local
 const images=Array.from(document.querySelectorAll('.frame img'))
 Promise.all(images.map((img,i)=>{
   img.src=previews[i].url
   return img.decode()
 })).then(()=>{
   if(images.every(img=>img.naturalHeight>img.naturalWidth))$('.image-grid').classList.add('portrait')
   ready=true
   updateButtons()
 }).catch(()=>{
   $('#status').textContent='이미지를 열지 못했습니다. 에이전트에게 원본 확인을 요청하세요.'
 })
})()
