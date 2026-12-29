// Follow-up file. It contains only the three proposals the agent supplied for this selection.
;(()=>{
 const {round,reviewId,shortlist,variants,locks}=nextRound
 const axes=[['layout','전체 구성'],['navigation','탐색 메뉴'],['palette','색상'],['type','글자'],['answer','답변 표현'],['composer','입력창']]
 const letters=['A','B','C']
 const key='design-press.chat-apps.'+reviewId+'.r'+round+'.'+variants.map(v=>v.mix.join('')).join('-')
 const blank=()=>({choice:null,rejected:false,notes:['','',''],comment:'',decisions:axes.map(([id])=>({
   id,choice:locks.includes(id)?0:null,locked:locks.includes(id),comment:''}))})
 let state=blank(),local=true,cleanup
 try{
   const raw=localStorage.getItem(key)
   if(raw){
     const saved=JSON.parse(raw)
     const valid=n=>n===null||[0,1,2].includes(n)
     if(!valid(saved.choice)||typeof saved.rejected!=='boolean'||typeof saved.comment!=='string'||
        !Array.isArray(saved.notes)||saved.notes.length!==3||saved.notes.some(n=>typeof n!=='string')||
        !Array.isArray(saved.decisions)||saved.decisions.length!==axes.length||
        saved.decisions.some((d,i)=>d.id!==axes[i][0]||!valid(d.choice)||typeof d.comment!=='string'||typeof d.locked!=='boolean'||d.locked&&d.choice===null))throw Error()
     state=saved
   }
 }catch{local=false}
 document.title=round+'차 디자인 선택 · Design Press'
 document.body.classList.add('follow-up')
 $('.bar').innerHTML='<strong class="brand">Design Press</strong><span class="project">AI 채팅 앱</span><span class="grow"></span><span id="progress"></span>'
 const card=(v,i)=>'<article class="proposal"><h2><span>'+letters[i]+'</span>'+esc(v.title)+'</h2>'+
   '<div class="round-scene">'+appScreens.thumbnail(v.mix)+'<button data-zoom="'+i+'" aria-label="'+letters[i]+'안 확대">'+ic('expand')+'</button></div>'+
   '<p>'+esc(v.why)+'</p><label>'+letters[i]+'안 의견<textarea data-note="'+i+'" maxlength="900" placeholder="가져오거나 바꿀 부분" rows="2">'+esc(state.notes[i])+'</textarea></label>'+
   '<button class="btn white" data-pick="'+i+'"></button></article>'
 const row=([id,label],axis)=>{
   const item=state.decisions[axis]
   return '<div class="part"><strong>'+label+'</strong><div>'+letters.map((l,i)=>
     '<button data-axis="'+axis+'" data-use="'+i+'" aria-label="'+label+' '+l+'안">'+l+'</button>').join('')+
     '</div><input type="text" maxlength="900" data-feedback="'+axis+'" aria-label="'+label+' 의견" value="'+esc(item.comment)+'" placeholder="'+label+'에 대한 의견">'+
     '<label><input type="checkbox" data-lock="'+axis+'">고정</label></div>'
 }
 $('main').innerHTML='<div class="round-heading"><h1>'+round+'차 시안을 골라 주세요</h1>'+
   '<p>한 안을 기본으로 고른 뒤, 원하는 부분만 다른 안에서 가져올 수 있습니다.</p></div>'+
   '<section class="proposals">'+variants.map(card).join('')+'</section>'+
   '<details id="parts"><summary>항목별로 바꾸기 · 의견과 고정</summary>'+axes.map(row).join('')+'</details>'+
   '<label class="more-notes">다음 시안에 바라는 점<textarea id="comment" rows="2" maxlength="1200" placeholder="유지할 부분이나 새로 시도해 볼 점">'+esc(state.comment)+'</textarea></label>'+
   '<footer class="row"><button id="reject" class="btn white">다 마음에 안듬</button><span class="grow"></span><button id="previewMix" class="btn white">조합 미리보기</button><button class="btn primary" id="export">'+ic('download')+'선택 파일 저장</button></footer><p role="status" id="status"></p>'
 const pop=$('#pop')
 appScreens.mount($('main'))
 function update(save=true){
   if(save&&local)try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}
   $('#progress').textContent=local?'이 브라우저에서 이어서 작업 가능':'저장 공간을 확인하세요. 파일 저장은 가능합니다.'
   $('#status').textContent=''
   document.querySelectorAll('[data-pick]').forEach((b,i)=>{
     const on=i===state.choice
     b.setAttribute('aria-pressed',String(on))
     b.closest('article').classList.toggle('picked',on)
     b.textContent=letters[i]+(on?'안 선택됨':'안 선택')
   })
   document.querySelectorAll('[data-axis]').forEach(b=>{
     const item=state.decisions[+b.dataset.axis]
     b.setAttribute('aria-pressed',String(+b.dataset.use===item.choice))
     b.disabled=item.locked
   })
   document.querySelectorAll('[data-lock]').forEach((b,i)=>{
     b.checked=state.decisions[i].locked
     b.disabled=state.decisions[i].choice===null
   })
   $('#reject').setAttribute('aria-pressed',String(state.rejected))
   $('#previewMix').disabled=state.decisions.some(d=>d.choice===null)
   $('#export').disabled=state.choice===null
 }
 function preview(mix,title){
   pop.className='wide'
   pop.innerHTML='<div class="dialog-head"><h2 id="dialogTitle">'+esc(title)+'</h2><button class="btn white">닫기</button></div><div class="pane">'+appScreens.live(mix)+'</div>'
   pop.querySelector('.dialog-head button').onclick=()=>pop.close()
   pop.showModal()
   cleanup=appScreens.connect(pop.querySelector('.live'))
 }
 pop.onclose=()=>cleanup?.()
 $('main').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-zoom')){
     const v=variants[+b.dataset.zoom]
     preview(v.mix,v.title)
   }else if(b.id==='reject'){
     const fixed=state.decisions.flatMap((d,i)=>d.locked?[{id:d.id,source:variants[d.choice].mix[i]}]:[])
     askTaste({round,reviewId,rejected:variants.map((v,i)=>({id:letters[i],title:v.title,mix:v.mix})),
       fixed,previous:state.tasteFeedback,persist:taste=>{
         state.tasteFeedback=taste
         state.choice=null;state.rejected=true
         state.decisions.forEach(d=>{if(!d.locked)d.choice=null})
         update()
         return local
       }
     })
   }else if(b.hasAttribute('data-pick')){
     const old=state.choice
     const choice=+b.dataset.pick
     if(old!==null&&old!==choice&&state.decisions.some(d=>!d.locked&&d.choice!==old)&&
         !confirm('고정된 항목과 메모를 유지하고 나머지를 새 선택에 맞출까요?'))return
     state.choice=choice
     state.rejected=false
     if(choice!==old)state.decisions.forEach(d=>{if(!d.locked)d.choice=choice})
     update()
   }else if(b.hasAttribute('data-axis')){
     if(state.choice===null){$('#status').textContent='먼저 기본 시안을 하나 선택하세요.';return}
     const item=state.decisions[+b.dataset.axis]
     if(!item.locked)item.choice=+b.dataset.use
     update()
   }else if(b.id==='previewMix'){
     preview(state.decisions.map((d,i)=>variants[d.choice].mix[i]),'선택한 조합')
   }else if(b.id==='export'){
     const result={format:'design-press-selection-v1',projectId:'chat-apps',round,reviewId,shortlist,
       choice:state.choice,previous:variants.map((v,i)=>({...v,comment:state.notes[i]})),
       decisions:state.decisions,comment:state.comment}
     const link=document.createElement('a')
     link.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
     link.download='design-selection-r'+round+'.json'
     link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
     $('#status').textContent=link.download+'을 대화에 첨부해 다음 수정을 요청하세요.'
   }
 }
 $('main').oninput=e=>{
   const t=e.target
   if(t.id==='comment')state.comment=t.value
   else if(t.hasAttribute('data-feedback'))state.decisions[+t.dataset.feedback].comment=t.value
   else if(t.hasAttribute('data-note'))state.notes[+t.dataset.note]=t.value
   else if(t.hasAttribute('data-lock'))state.decisions[+t.dataset.lock].locked=t.checked
   else return
   update()
 }
 update(false)
})()
