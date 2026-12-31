// Both rounds render the project's own options. The user supplies the feedback file separately.
;(()=>{
 const {id:projectId,title,catalog}=roundProject
 const axes=roundProject.axes.map(a=>[a.id,a.title])
 const order=axes.map(([id])=>id)
 const {round,locks=[],shortlist}=nextRound
 const first=round===1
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
 const partControls=([,label],i)=>'<div class="part-notes" hidden><label>'+esc(label)+' 의견'+
   '<input type="text" maxlength="900" data-feedback="'+i+'" value="'+esc(state.decisions[i].comment)+'" placeholder="유지하거나 바꾸고 싶은 점"></label>'+
   '<label><input type="checkbox" data-lock="'+i+'">이 항목 고정</label></div>'
 const intro=first?'마음에 드는 세 안을 담고 의견을 남겨 주세요.':'기본안을 고르면 항목별로 세 가지 모습을 비교하고 원하는 부분을 바꿀 수 있습니다.'
 $('main').innerHTML='<div id="overview"><div class="round-heading"><h1>'+round+'차 시안을 골라 주세요</h1><p>'+intro+'</p></div>'+
   '<section class="proposals'+(first&&catalog.length>6?' many':'')+'">'+variants.map(card).join('')+'</section></div>'+
   (first?'':'<section id="parts" hidden aria-labelledby="partHeading">'+
     '<div class="part-bar"><button id="backToPlans" class="btn link">'+ic('left')+'세 시안 다시 보기</button><strong id="partBase"></strong></div>'+
     '<nav aria-label="비교 항목">'+axes.map(([,label],i)=>'<button data-step="'+i+'">'+esc(label)+'<span></span></button>').join('')+'</nav>'+
     '<div class="part-heading"><h1 id="partHeading" tabindex="-1"></h1><span id="partCount"></span></div>'+
     '<p id="partHint"></p><div id="partSamples" role="group" aria-label="비교할 상태" hidden></div><div id="partOptions"></div>'+axes.map(partControls).join('')+
     '<div class="part-actions"><button class="btn white" id="partPrev">'+ic('left')+'이전 항목</button><button class="btn white" id="partNext">다음 항목'+ic('right')+'</button></div></section>')+
   '<label class="more-notes">다음 시안에 바라는 점<textarea id="comment" rows="2" maxlength="1200" placeholder="유지할 부분이나 새로 시도해 볼 점">'+esc(state.comment)+'</textarea></label>'+
   '<footer class="row"><button id="'+(first?'rejectAll':'reject')+'" class="btn white">다 마음에 안듬</button><span class="grow"></span>'+
   (first?'<span id="pickCount"></span>':'<button id="previewMix" class="btn white">조합 미리보기</button>')+
   '<button class="btn primary" id="'+(first?'next':'export')+'">'+ic('download')+'선택 파일 저장</button></footer><p role="status" id="status"></p>'
 const pop=$('#pop')
 const samples=first?null:createPartSamples($('#partSamples'))
 const preferences=first?null:createPreferenceControls({state,axes,variants,locks,update})
 // Decisions point to A/B/C, while each mix points to the project's original components.
 function combination(axis,trial){
   return state.decisions.map((d,i)=>variants[i===axis?trial:d.choice].mix[i])
 }
 const differs=axis=>variants.some(v=>v.mix[axis]!==variants[0].mix[axis])
 function partContext(i){
   const index=state.step, [id]=axes[index], mix=combination(index,i)
   const option=steps[index].options[mix[index]]
   const title=example.partViews?.[id]?.title?.(option)||option.description||option.title||'원본 시안 · '+catalog[mix[index]].title
   return {id,index,option,title,letter:letters[i],mix,sample:samples.current()}
 }
 function partCard(v,i){
   const {id,index:axis,mix,title:detail}=partContext(i)
   const source=mix[axis], label=axes[axis][1]
   const same=variants.findIndex(other=>other.mix[axis]===source)
   const visual=example.partViews?.[id]?.mount
     ? '<div class="part-preview part-sample" role="group" aria-label="'+letters[i]+'안 '+esc(label)+' 미리보기"></div>'
     : '<div class="part-preview" inert><div>'+(example.partPreview?.(mix,axis)??screen(mix,false))+'</div></div>'
   return '<article class="part-card"><div class="part-title"><b>'+letters[i]+'</b><strong>'+esc(v.title)+'</strong>'+
     '<button data-part-zoom="'+i+'" title="전체 화면에서 보기" aria-label="'+letters[i]+'안 '+esc(label)+' 전체 화면에서 보기">'+ic('expand')+'</button></div>'+
     visual+
     '<button class="part-use" data-axis="'+axis+'" data-use="'+i+'" aria-label="'+esc(label)+' '+letters[i]+'안 · '+esc(detail)+'">'+
     '<span>'+esc(detail)+(same<i?' <small>('+letters[same]+'안과 같음)</small>':'')+'</span><b></b></button></article>'
 }
 function showStep(axis,focus=true){
   samples.clear()
   state.step=axis
   $('#overview').hidden=true
   $('#parts').dataset.partId=axes[axis][0]
   $('#parts').hidden=false
   $('#partBase').textContent='기본 '+letters[state.choice]+'안 · '+variants[state.choice].title
   $('#partHeading').textContent=steps[axis].heading||axes[axis][1]+' 비교'
   $('#partCount').textContent=(axis+1)+' / '+axes.length
   $('#partOptions').innerHTML=variants.map(partCard).join('')
   preferences.decorate(axis)
   samples.mount(example.partViews?.[axes[axis][0]],$('#partOptions'),partContext)
   document.querySelectorAll('.part-notes').forEach((el,i)=>el.hidden=i!==axis)
   $('#partPrev').disabled=axis===0
   $('#partNext').disabled=axis===axes.length-1
   example.afterRender?.($('#parts'),false)
   update(focus)
   if(focus){
     $('#partHeading').focus({preventScroll:true})
     window.scrollTo(0,0)
   }
 }
 function showOverview(){
   $('#overview').hidden=false
   if(!first){
     samples.clear()
     $('#parts').hidden=true
     $('#partOptions').replaceChildren()
   }
   example.afterRender?.($('#overview'),first)
 }
 function update(save=true){
   if(save&&local)try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}
   $('#progress').textContent=local?'이 브라우저에서 이어서 작업 가능':'저장 공간을 확인하세요. 파일 저장은 가능합니다.'
   $('#status').textContent=''
   document.querySelectorAll('.proposal>[data-pick]').forEach((b,i)=>{
     const on=first?state.picks.includes(i):i===state.choice
     b.setAttribute('aria-pressed',String(on))
     b.closest('article').classList.toggle('picked',on)
     b.textContent=first?(on?'✓ 담음':'+ 담기'):letters[i]+(on?'안 비교 계속':'안 선택')
     b.disabled=first&&!on&&state.picks.length===3
     if(first)b.previousElementSibling.hidden=!on
   })
   if(first){
     $('#pickCount').textContent=state.picks.length+'/3'
     $('#next').disabled=state.picks.length!==3
     return
   }
   if(!$('#parts').hidden){
     const item=state.decisions[state.step]
     $('#partHint').textContent=item.locked?'선택을 바꾸려면 ‘이 항목 고정’을 해제하세요.':
       !differs(state.step)?'세 안이 같은 요소를 씁니다. 원하는 변화가 있으면 의견을 남겨 주세요.':
       example.partViews?.[axes[state.step][0]]?.prompt||'카드를 눌러 선택하세요. 확대하면 이 항목만 바꾼 전체 화면을 볼 수 있습니다.'
     document.querySelectorAll('#parts>nav [data-step]').forEach((b,i)=>{
       const d=state.decisions[i]
       b.setAttribute('aria-current',i===state.step?'step':'false')
       b.querySelector('span').innerHTML=letters[d.choice]+(d.locked?ic('lock',13):'')
     })
     document.querySelectorAll('.part-use').forEach(b=>{
       const on=+b.dataset.use===item.choice
       b.setAttribute('aria-pressed',String(on))
       b.closest('.part-card').classList.toggle('picked',on)
       b.querySelector('b').innerHTML=on?ic(item.locked?'lock':'check',16)+(item.locked?'고정됨':'선택됨'):'선택'
       b.disabled=item.locked
     })
   }
   preferences.refresh()
   document.querySelectorAll('.part-notes [data-lock]').forEach((b,i)=>{
     b.checked=state.decisions[i].locked
     b.disabled=state.decisions[i].choice===null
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
     use.onclick=()=>{
       const index=letters.indexOf(context.letter)
       $('#partOptions [data-use="'+index+'"]').click()
       pop.close()
     }
     pop.querySelector('.dialog-head h2').after(use)
   }
   pop.showModal()
   cleanup=example.connect?.(pop.querySelector('.live'),context)
 }
 pop.onclose=()=>{cleanup?.();cleanup=null}
 $('main').onclick=e=>{
   if(e.target.closest('.part-sample, #partSamples'))return
   const b=e.target.closest('button')
   if(!b)return
   if(b.id==='backToPlans'){
     showOverview()
     $('[data-pick="'+state.choice+'"]').focus({preventScroll:true})
     window.scrollTo(0,0)
   }else if(b.hasAttribute('data-step')){
     showStep(+b.dataset.step)
   }else if(b.id==='partNext'||b.id==='partPrev'){
     showStep(state.step+(b.id==='partNext'?1:-1))
   }else if(b.hasAttribute('data-part-zoom')){
     const i=+b.dataset.partZoom
     const context=partContext(i)
     preview(context.mix,letters[i]+'안의 '+axes[state.step][1]+' 적용',context)
   }else if(b.hasAttribute('data-zoom')){
     const v=variants[+b.dataset.zoom]
     preview(v.mix,v.title)
   }else if(b.id==='reject'||b.id==='rejectAll'){
     const fixed=state.decisions.flatMap((d,i)=>d.locked?[{id:d.id,source:variants[d.choice].mix[i]}]:[])
     const rejected=first?catalog:variants.map((v,i)=>({id:letters[i],title:v.title,mix:v.mix}))
     askTaste({projectId,imageSet:roundProject.imageSet,round,reviewId,rejected,fixed,learnable:true,previous:state.tasteFeedback,persist:taste=>{
       state.tasteFeedback=taste
       state.choice=null;state.picks=[];state.rejected=true
       state.decisions.forEach(d=>{if(!d.locked)d.choice=null})
       showOverview()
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
     const start=state.decisions.findIndex((d,i)=>!d.locked&&differs(i))
     showStep(choice===old?state.step:Math.max(0,start))
   }else if(b.hasAttribute('data-axis')){
     if(state.choice===null){$('#status').textContent='먼저 기본 시안을 하나 선택하세요.';return}
     const item=state.decisions[+b.dataset.axis]
     if(!item.locked)item.choice=+b.dataset.use
     update()
   }else if(b.id==='previewMix'){
     preview(combination(),'선택한 조합')
   }else if(b.id==='export'||b.id==='next'){
     const result={format:'design-press-selection-v1',projectId,imageSet:roundProject.imageSet,round,reviewId,order,comment:state.comment}
     if(first){
       result.shortlist=state.picks.map(i=>({...catalog[i],number:i+1,comment:state.notes[i]}))
     }else{
       Object.assign(result,{shortlist,choice:state.choice,previous:variants.map((v,i)=>({...v,comment:state.notes[i]})),
         decisions:state.decisions,learning:preferences.selection()})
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
 if(!first&&state.choice!==null&&state.decisions.every(d=>d.choice!==null)){
   showStep(Number.isInteger(state.step)&&axes[state.step]?state.step:0,false)
 }else{
   showOverview()
   update(false)
 }
})()
