// Both rounds render the project's own options. The user supplies the feedback file separately.
;(()=>{
 const {id:projectId,title,catalog}=roundProject
 const axes=roundProject.axes.map(a=>[a.id,a.title])
 const order=axes.map(([id])=>id)
 const {round,locks=[],shortlist}=nextRound
 const first=round===1
 const visualParts=!first&&!!roundProject.imageSet
 const letters=['A','B','C']
 const variants=first?catalog.map((item,n)=>({...item,mix:axes.map(()=>n)})):nextRound.variants
 const steps=axes.map(([id])=>example.steps.find(s=>s.id===id))
 if(example.id!==projectId||steps.some(s=>!s||s.options.length!==catalog.length||
    s.options.some((o,i)=>o.n!==i))){
   $('main').textContent='프로젝트 설정과 화면의 비교 항목, 후보 번호가 일치하지 않습니다.'
   throw Error('Invalid project configuration')
 }
 const number=i=>first?String(i+1).padStart(2,'0'):letters[i]
 const key='design-press.'+projectId+'.'+(roundProject.imageSet?roundProject.imageSet+'.':'')+(nextRound.reviewId||'start')+'.r'+round+'.'+
   JSON.stringify([order,catalog.map(c=>c.id),variants.map(v=>v.mix),locks])
 const blank=()=>({reviewId:nextRound.reviewId||crypto.randomUUID(),choice:null,picks:[],rejected:false,
   notes:variants.map(()=>''),comment:'',decisions:axes.map(([id])=>({
     id,choice:locks.includes(id)?0:null,locked:locks.includes(id),comment:''}))})
 let state=blank(),local=true,cleanup
 try{
   const raw=localStorage.getItem(key)
   if(raw){
     const saved=JSON.parse(raw)
     const valid=n=>n===null||[0,1,2].includes(n)
     if(typeof saved.reviewId!=='string'||!valid(saved.choice)||typeof saved.rejected!=='boolean'||typeof saved.comment!=='string'||
        !Array.isArray(saved.picks)||saved.picks.length>3||new Set(saved.picks).size!==saved.picks.length||
        saved.picks.some(i=>!Number.isInteger(i)||!catalog[i])||
        !Array.isArray(saved.notes)||saved.notes.length!==variants.length||saved.notes.some(n=>typeof n!=='string')||
        !Array.isArray(saved.decisions)||saved.decisions.length!==axes.length||
        saved.decisions.some((d,i)=>d.id!==axes[i][0]||!valid(d.choice)||typeof d.comment!=='string'||typeof d.locked!=='boolean'||d.locked&&d.choice===null))throw Error()
     state=saved
   }
 }catch{local=false}
 const reviewId=state.reviewId
 document.title=title+' · '+round+'차 디자인 선택 · Design Press'
 document.body.classList.add('follow-up')
 $('.bar').innerHTML='<strong class="brand">Design Press</strong><span class="project">'+esc(title)+'</span><span class="grow"></span><span id="progress"></span>'
 function screen(mix,live){
   if(!live&&example.thumbnail)return example.thumbnail(mix)
   return example.render(mix.map((n,i)=>steps[i].options[n]),-1,live)
 }
 const card=(v,i)=>'<article class="proposal"><h2><span>'+number(i)+'</span>'+esc(v.title)+'</h2>'+
   '<div class="round-scene"><div inert>'+screen(v.mix,false)+'</div><button data-zoom="'+i+'" aria-label="'+number(i)+'안 확대">'+ic('expand')+'</button></div>'+
   (v.why?'<p>'+esc(v.why)+'</p>':'')+'<label>'+number(i)+'안 의견<textarea data-note="'+i+'" maxlength="900" placeholder="가져오거나 바꿀 부분" rows="2">'+esc(state.notes[i])+'</textarea></label>'+
   '<button class="btn white" data-pick="'+i+'"></button></article>'
 const row=([id,label],axis)=>{
   const item=state.decisions[axis]
   return '<div class="part"><strong>'+esc(label)+'</strong><div>'+letters.map((l,i)=>
     '<button data-axis="'+axis+'" data-use="'+i+'" aria-label="'+esc(label)+' '+l+'안">'+l+'</button>').join('')+
     '</div><input type="text" maxlength="900" data-feedback="'+axis+'" aria-label="'+esc(label)+' 의견" value="'+esc(item.comment)+'" placeholder="'+esc(label)+'에 대한 의견">'+
     '<label><input type="checkbox" data-lock="'+axis+'">고정</label></div>'
 }
 const intro=first?'마음에 드는 세 안을 담고 의견을 남겨 주세요.':'한 안을 기본으로 고른 뒤, 원하는 부분만 다른 안에서 가져올 수 있습니다.'
 $('main').innerHTML='<div class="round-heading"><h1>'+round+'차 시안을 골라 주세요</h1><p>'+intro+'</p></div>'+
   '<section class="proposals'+(first&&catalog.length>6?' many':'')+'">'+variants.map(card).join('')+'</section>'+
   (first?'':visualParts?'<section id="parts" class="visual-parts" aria-label="항목별 비교" hidden></section>':
     '<details id="parts"><summary>항목별로 바꾸기 · 의견과 고정</summary>'+axes.map(row).join('')+'</details>')+
   '<label class="more-notes">다음 시안에 바라는 점<textarea id="comment" rows="2" maxlength="1200" placeholder="유지할 부분이나 새로 시도해 볼 점">'+esc(state.comment)+'</textarea></label>'+
   '<footer class="row"><button id="'+(first?'rejectAll':'reject')+'" class="btn white">다 마음에 안듬</button><span class="grow"></span>'+
   (first?'<span id="pickCount"></span>':'<button id="previewMix" class="btn white">조합 미리보기</button>')+
   '<button class="btn primary" id="'+(first?'next':'export')+'">'+ic('download')+'선택 파일 저장</button></footer><p role="status" id="status"></p>'
 const pop=$('#pop')
 example.afterRender?.($('main'),first)
 const parts=visualParts?createPartReview({axes,steps,variants,letters,state,screen,preview,update}):null
 function update(save=true){
   if(save&&local)try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}
   $('#progress').textContent=local?'이 브라우저에서 이어서 작업 가능':'저장 공간을 확인하세요. 파일 저장은 가능합니다.'
   $('#status').textContent=''
   document.querySelectorAll('.proposal>[data-pick]').forEach((b,i)=>{
     const on=first?state.picks.includes(i):i===state.choice
     b.setAttribute('aria-pressed',String(on))
     b.closest('article').classList.toggle('picked',on)
     b.textContent=first?(on?'✓ 담음':'+ 담기'):letters[i]+(visualParts?(on?'안 · 항목 비교 계속':'안 선택 후 항목 비교'):(on?'안 선택됨':'안 선택'))
     b.disabled=first&&!on&&state.picks.length===3
     if(first)b.previousElementSibling.hidden=!on
   })
   if(first){
     $('#pickCount').textContent=state.picks.length+'/3'
     $('#next').disabled=state.picks.length!==3
     return
   }
   parts?.refresh()
   document.querySelectorAll('#parts [data-axis][data-use]').forEach(b=>{
     const item=state.decisions[+b.dataset.axis]
     b.setAttribute('aria-pressed',String(+b.dataset.use===item.choice))
     b.disabled=item.locked
   })
   document.querySelectorAll('#parts [data-lock]').forEach(b=>{
     const item=state.decisions[+b.dataset.lock]
     b.checked=item.locked
     b.disabled=item.choice===null
   })
   $('#reject').setAttribute('aria-pressed',String(state.rejected))
   $('#previewMix').disabled=state.decisions.some(d=>d.choice===null)
   $('#export').disabled=state.choice===null
 }
 function preview(mix,title,context){
   pop.className='wide'
   pop.innerHTML='<div class="dialog-head"><h2 id="dialogTitle">'+esc(title)+'</h2><button class="btn white">닫기</button></div><div class="pane">'+screen(mix,true)+'</div>'
   pop.querySelector('.dialog-head button').onclick=()=>pop.close()
   if(context){
     const use=document.createElement('button')
     use.className='btn primary use-part'
     use.textContent=context.letter+'안 선택'
     use.disabled=state.decisions[context.index].locked
     use.onclick=()=>{context.choose();pop.close()}
     pop.querySelector('.dialog-head h2').after(use)
   }
   pop.showModal()
   cleanup=example.connect?.(pop.querySelector('.live'),context)
 }
 pop.onclose=()=>{cleanup?.();cleanup=null}
 $('main').onclick=e=>{
   if(e.target.closest('.part-sample'))return
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-zoom')){
     const v=variants[+b.dataset.zoom]
     preview(v.mix,v.title)
   }else if(b.id==='reject'||b.id==='rejectAll'){
     const fixed=state.decisions.flatMap((d,i)=>d.locked?[{id:d.id,source:variants[d.choice].mix[i]}]:[])
     const rejected=first?catalog:variants.map((v,i)=>({id:letters[i],title:v.title,mix:v.mix}))
     askTaste({projectId,imageSet:roundProject.imageSet,round,reviewId,rejected,fixed,previous:state.tasteFeedback,persist:taste=>{
       state.tasteFeedback=taste
       state.choice=null;state.picks=[];state.rejected=true
       state.decisions.forEach(d=>{if(!d.locked)d.choice=null})
       update()
       return local
     }})
   }else if(b.hasAttribute('data-pick')){
     const old=state.choice,choice=+b.dataset.pick
     if(first){
       if(state.picks.includes(choice))state.picks=state.picks.filter(i=>i!==choice)
       else if(state.picks.length<3)state.picks.push(choice)
       state.rejected=false
       update()
       return
     }
     if(old!==null&&old!==choice&&state.decisions.some(d=>!d.locked&&d.choice!==old)&&
         !confirm('고정된 항목과 메모를 유지하고 나머지를 새 선택에 맞출까요?'))return
     state.choice=choice
     state.rejected=false
     if(choice!==old)state.decisions.forEach(d=>{if(!d.locked)d.choice=choice})
     if(parts)parts.open(choice!==old?0:state.lastPart??0)
     else update()
   }else if(b.hasAttribute('data-axis')){
     if(state.choice===null){$('#status').textContent='먼저 기본 시안을 하나 선택하세요.';return}
     const item=state.decisions[+b.dataset.axis]
     if(!item.locked)item.choice=+b.dataset.use
     update()
   }else if(b.id==='previewMix'){
     preview(state.decisions.map((d,i)=>variants[d.choice].mix[i]),'선택한 조합')
   }else if(b.id==='export'||b.id==='next'){
     const result={format:'design-press-selection-v1',projectId,imageSet:roundProject.imageSet,round,reviewId,order,comment:state.comment}
     if(first){
       result.shortlist=state.picks.map(i=>({...catalog[i],number:i+1,comment:state.notes[i]}))
     }else{
       Object.assign(result,{shortlist,choice:state.choice,previous:variants.map((v,i)=>({...v,comment:state.notes[i]})),
         decisions:state.decisions})
     }
     const link=document.createElement('a')
     link.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
     link.download='design-selection-r'+round+'.json'
     link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
     $('#status').textContent=link.download+'을 대화에 첨부해 다음 수정을 요청하세요.'
   }
 }
 $('main').oninput=e=>{
   const t=e.target
   if(t.closest('.part-sample'))return
   if(t.id==='comment')state.comment=t.value
   else if(t.hasAttribute('data-feedback'))state.decisions[+t.dataset.feedback].comment=t.value
   else if(t.hasAttribute('data-note'))state.notes[+t.dataset.note]=t.value
   else if(t.hasAttribute('data-lock'))state.decisions[+t.dataset.lock].locked=t.checked
   else return
   update()
 }
 update(false)
})()
