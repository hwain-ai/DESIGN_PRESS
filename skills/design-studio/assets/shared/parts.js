// Display the three options for one axis. Only explicit choices affect the return file.
function createPartReview({axes,steps,variants,letters,state,screen,preview,update}){
 const host=$('#parts')
 let current=-1,dispose=[],sample=0
 const selectedMix=(index,option)=>state.decisions.map((d,i)=>variants[i===index?option:d.choice??state.choice].mix[i])
 const footer=$('main>footer')
 const stepButton=(id,text)=>{
   const button=document.createElement('button')
   button.type='button'
   button.id=id
   button.hidden=true
   button.className='btn white'
   button.innerHTML=text
   return button
 }
 const prev=stepButton('prevPart',ic('left',16)+'이전 항목')
 const next=stepButton('nextPart','')
 next.className='btn primary'
 footer.prepend(prev)
 footer.append(next)
 prev.onclick=()=>open(current-1)
 next.onclick=()=>open(current+1)
 const valid=i=>Number.isInteger(i)&&i>=0&&i<axes.length
 const release=()=>{for(const cleanup of dispose)cleanup();dispose=[]}
 const active=()=>state.choice!==null&&valid(state.activePart)?state.activePart:-1
 if(state.activePart===undefined&&state.choice!==null)state.activePart=0

 function open(index){
   state.activePart=valid(index)?index:-1
   if(valid(index))state.lastPart=index
   update()
   window.scrollTo(0,0)
   if(host.hidden)$('[data-pick="'+state.choice+'"]')?.focus({preventScroll:true})
   else $('#partHeading').focus({preventScroll:true})
 }
 function draw(){
   const [id,label]=axes[current]
   const view=example.partViews?.[id]
   const item=state.decisions[current]
   const bindings=variants.map((v,i)=>{
     const option=steps[current].options[v.mix[current]]
     const title=view?.title?.(option)??option.description??v.title
     return {id,index:current,option,title,letter:letters[i],mix:selectedMix(current,i)}
   })
   const cards=bindings.map(({letter,title},i)=>
     '<article class="part-card"><div class="part-card-head"><h3><span>'+letter+'</span>'+esc(title)+'</h3>'+
     '<button type="button" class="part-expand" data-expand-part="'+i+'" aria-label="'+letter+'안 '+esc(label)+' 크게 보기">'+ic('expand',15)+'크게 보기</button></div>'+
     '<div class="part-sample" role="group" aria-label="'+letter+'안 '+esc(label)+' 미리보기"></div>'+
     '<button type="button" class="btn part-choose" data-axis="'+current+'" data-use="'+i+'"></button></article>').join('')
   const tabs=axes.map(([,name],i)=>'<button type="button" data-part-step="'+i+'" '+(current===i?'aria-current="step"':'')+'>'+
     '<small>'+String(i+1).padStart(2,'0')+'</small>'+esc(name)+'<span></span></button>').join('')
   const samples=view?.samples?.length?'<div class="part-samples" role="group" aria-label="비교할 상태">'+view.samples.map((name,i)=>
     '<button type="button" data-sample="'+i+'">'+esc(name)+'</button>').join('')+'</div>':''
   host.innerHTML='<div class="part-path"><button class="btn white" id="toOverview">'+ic('left',16)+'전체 시안</button>'+
     '<span id="partBase"></span><span class="grow"></span><span>항목 '+(current+1)+' / '+axes.length+'</span></div>'+
     '<nav class="part-tabs" aria-label="비교 항목">'+tabs+'</nav>'+
     '<div class="part-title"><div><h2 id="partHeading" tabindex="-1">'+esc(label)+'</h2>'+
     '<p>'+esc(view?.prompt??'다른 항목은 그대로 두고 이 부분만 바꿔서 비교하세요.')+'</p></div>'+samples+'</div>'+
     '<div class="part-grid">'+cards+'</div>'+
     '<div class="part-note"><label for="axisComment">'+esc(label)+' 의견</label>'+
     '<textarea rows="1" id="axisComment" data-feedback="'+current+'" maxlength="900" placeholder="이 항목에서 유지하거나 바꿀 부분을 적어 주세요.">'+esc(item.comment)+'</textarea>'+
     '<label class="part-lock"><input type="checkbox" data-lock="'+current+'"><span></span></label></div>'
   host.dataset.partId=id
   $('#toOverview').onclick=()=>open(-1)
   host.querySelectorAll('[data-part-step]').forEach((b,i)=>b.onclick=()=>open(i))
   host.querySelectorAll('[data-expand-part]').forEach((b,i)=>b.onclick=()=>{
     const binding=bindings[i]
     const mix=selectedMix(current,i)
     preview(mix,binding.letter+'안 · '+binding.title,{...binding,mix,sample,
       choose:()=>host.querySelector('[data-use="'+i+'"]').click()})
   })
   function populate(){
     release()
     host.querySelectorAll('[data-sample]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sample)))
     host.querySelectorAll('.part-sample').forEach((target,i)=>{
       const context={...bindings[i],sample}
       if(view?.mount){
         target.replaceChildren()
         const cleanup=view.mount(target,context)
         if(typeof cleanup==='function')dispose.push(cleanup)
       }else{
         const visual=example.partPreview?.(context.mix,current)??screen(context.mix,false)
         target.innerHTML='<div class="part-screen" inert>'+visual+'</div>'
         target.onclick=()=>host.querySelector('[data-expand-part="'+i+'"]').click()
       }
     })
     if(!view?.mount)example.afterRender?.(host,false)
   }
   host.querySelectorAll('[data-sample]').forEach((b,i)=>b.onclick=()=>{
     if(sample===i)return
     sample=i
     populate()
   })
   populate()
 }
 function refresh(){
   const index=active()
   if(current!==index){
     release()
     current=index
     sample=0
     host.hidden=index<0
     document.body.classList.toggle('reviewing-parts',index>=0)
     prev.hidden=index<=0
     next.hidden=index<0||index===axes.length-1
     if(!next.hidden)next.innerHTML='다음 · '+esc(axes[index+1][1])+ic('right',16)
     $('#export').className=next.hidden?'btn primary':'btn white'
     if(index<0){
       host.replaceChildren()
       if(!example.partViews)example.afterRender?.($('main'),false)
     }
     else draw()
   }
   if(index<0)return
   const item=state.decisions[index]
   $('#partBase').textContent='기본 '+letters[state.choice]+'안 · '+variants[state.choice].title
   host.querySelectorAll('[data-part-step]').forEach((b,i)=>{
     const d=state.decisions[i]
     b.querySelector('span').innerHTML=(d.locked?ic('lock',12):'')+(letters[d.choice]||'')
   })
   host.querySelectorAll('.part-choose').forEach((b,i)=>{
     const chosen=item.choice===i
     b.closest('article').classList.toggle('is-choice',chosen)
     b.innerHTML=(chosen?ic(item.locked?'lock':'check',17):'')+letters[i]+'안 '+(chosen?item.locked?'고정됨':'선택됨':'선택')
   })
   host.querySelector('.part-lock span').textContent=(letters[item.choice]||'')+'안 고정'
 }
 return {open,refresh}
}
