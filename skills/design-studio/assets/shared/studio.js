const {key,project,steps}=example
const findOption=(step,id)=>step.options.find(o=>o.id===id)
const choicesFor=(idx,option)=>steps.map((s,i)=>i===idx?option:findOption(s,current().rows[i].choice)||null)
if(!key||!project||!example.id||!steps.length||new Set(steps.map(s=>s.id)).size!==steps.length||
   steps.some(s=>![3,6,10].includes(s.options.length))||
   new Set(steps.flatMap(s=>s.options.map(o=>o.id))).size!==steps.flatMap(s=>s.options).length){
 throw new Error('프로젝트 이름, 저장 키, 항목별 3개, 6개 또는 10개 후보와 고유한 식별자를 확인하세요.')
}
document.title=project+' · Design Press'
if(linked()&&steps.some(s=>s.options.length!==10||s.options.some((o,i)=>o.n!==i))){
 throw Error('전체 시안 비교에서는 각 항목에 같은 순서의 시안 10개와 0~9 번호가 필요합니다.')
}
if(isGallery(steps[0]))$('.brand').textContent='Design Press'
if(designSources.mode==='reference'&&steps.some(s=>s.options.some(o=>
  !/^https:\/\//.test(o.source||'')&&!designSources.sources.some(ref=>ref.name===o.sourceName)))){
 throw Error('각 후보에 출처 주소나 참조한 원본 이름을 지정하세요.')
}
$('.project').textContent=project+(designSources.mode==='legacy'?' · 이전 예제':'')
function startReview(){
 return {id:crypto.randomUUID(),use:true,approved:false,rows:steps.map(()=>({choice:null,comment:'',locked:false,skipped:false,group:0,declined:[]})),requests:[],order:null}
}
const emptyState=()=>({round:startReview(),pos:0,history:[]})
let state=emptyState(),saved=true,failure='',undo=null,noticeTimer,cleanup
const pop=$('#pop'),current=()=>state.round,row=()=>current().rows[state.pos],step=()=>steps[state.pos]
function notify(msg){clearTimeout(noticeTimer);$('#toast').textContent=msg;$('#toast').hidden=false;noticeTimer=setTimeout(()=>$('#toast').hidden=true,3200)}
function save(){
 if(!failure)try{localStorage.setItem(key,JSON.stringify(state));saved=true}catch(e){saved=false}
 $('#saveStatus').innerHTML=saved?ic('cloud',17)+'브라우저에 저장됨':'저장 실패 · 기록 백업 필요'
 $('#saveStatus').classList.toggle('failed',!saved)
 if(!saved)notify('브라우저에 저장하지 못했습니다. 취향 기록에서 백업해 주세요.')
}
function validRound(round){
 return round&&typeof round.id==='string'&&typeof round.approved==='boolean'&&typeof round.use==='boolean'&&Array.isArray(round.rows)&&round.rows.length===steps.length&&validLinked(round)&&
 round.rows.every((r,i)=>r&&validShortlist(r,steps[i])&&(r.choice===null||!!findOption(steps[i],r.choice))&&typeof r.locked==='boolean'&&typeof r.skipped==='boolean'&&typeof r.comment==='string'&&(r.rate===undefined||typeof r.rate==='boolean')&&Number.isInteger(r.group)&&r.group>=0&&r.group<steps[i].options.length/3&&Array.isArray(r.declined)&&r.declined.every(id=>!!findOption(steps[i],id)))&&
 Array.isArray(round.requests)&&round.requests.every(q=>q&&steps.some(s=>s.id===q.step)&&typeof q.reason==='string'&&Array.isArray(q.ids)&&q.ids.every(id=>!!findOption(steps.find(s=>s.id===q.step),id)))&&
 (!round.order||Array.isArray(round.order)&&round.order.length===steps.length&&round.order.every((order,i)=>Array.isArray(order)&&order.length===steps[i].options.length&&new Set(order).size===order.length&&order.every(id=>!!findOption(steps[i],id))))
}
function validStore(data){
 if(data?.importedVotes!==undefined){
   const imported=tasteStore.merge(data.importedVotes)
   if(imported.some(r=>r.projectId!==example.id))return false
   data.importedVotes=imported
 }
 return data&&Number.isInteger(data.pos)&&data.pos>=0&&data.pos<steps.length&&validRound(data.round)&&Array.isArray(data.history)&&new Set(data.history.map(r=>r.id)).size===data.history.length&&data.history.every(r=>validRound(r)&&r.approved&&typeof r.date==='string')}
function markChanged(){current().approved=false;undo=null}
function profile(){
 return tasteStore.tally(allVotes(),steps,example.id)
}
function initOrder(){
 if(current().order)return
 const ranks=new Map(profile().tally.map(x=>[x.id,Math.abs(x.score)>=2?x.score:0]))
 current().order=steps.map(s=>s.options.map(o=>o.id).sort((a,b)=>(ranks.get(b)||0)-(ranks.get(a)||0)))
}
function visible(){
 if(isGallery(step())){
   const ids=browsing()?current().order[state.pos]:shortlist()
   return ids.map(id=>findOption(step(),id))
 }
 const start=row().group*3
 return current().order[state.pos].slice(start,start+3).map(id=>findOption(step(),id))
}
function report(round=current()){
 return {schemaVersion:1,project,projectId:example.id,designSources,status:round.approved?'approved':'draft',reviewId:round.id,decisions:round.rows.map((r,i)=>({
   id:steps[i].id,label:steps[i].label,choice:findOption(steps[i],r.choice)||null,comment:r.comment,skipped:r.skipped,locked:r.locked,includeChoiceInProfile:r.rate!==false,
   ...(isGallery(steps[i])?{shortlist:(r.shortlist||[]).map(id=>({id,reason:r.reasons?.[id]??''}))}:{}),
   rejected:r.declined.map(id=>findOption(steps[i],id).title)
 })),requests:round.requests,profile:round.use?profile():{},includeInProfile:round.use}
}
function resizeComment(){
 const box=$('#comment');box.style.height='auto';box.style.height=box.scrollHeight+'px'
 $('#count').textContent=box.value.length+' / 1200'
}
function render(keepEditors=false){
 initOrder()
 const pos=state.pos,s=step(),r=row(),opts=visible()
 $('#steps').innerHTML=steps.map((s,i)=>{
   const done=current().rows[i].choice
   return (i?'<span class="connector"></span>':'')+'<button data-step="'+i+'" class="step '+(pos===i?'active':done?'done':'')+'" '+(pos===i?'aria-current="step"':'')+'><b>'+(done&&pos!==i?ic('check',16):i+1)+'</b>'+s.label+'</button>'
 }).join('')
 $('#heading').textContent=s.heading
 $('#subtitle').textContent=s.sub
 $('#long').hidden=s.id!==example.toggle?.step
 $('#long').textContent=example.toggle?.text()||''
 $('#scoreLabel').hidden=!r.choice
 $('#scoreChoice').checked=r.rate!==false
 $('#swap').hidden=s.options.length<=3
 $('#next').disabled=false
 $('#skip').hidden=false
 $('#reject').hidden=false
 document.body.classList.toggle('gallery-step',isGallery(s))
 if(!isGallery(s)){
   document.body.classList.remove('shortlisting')
   $('#cards').classList.remove('catalog')
   $('#prev').innerHTML=ic('left')+'이전'
 }
 const score=profile()
 const letter='ABCDEF'
 if(!isGallery(s))$('#cards').innerHTML=opts.map(o=>{
  const active=r.choice===o.id, settings=choicesFor(pos,o)
  const badge=r.declined.includes(o.id)?'거절함':score.tally.some(x=>x.id===o.id&&x.score>=2)?'자주 선택':''
  return '<article class="card '+(active?'selected':'')+'">'+example.render(settings,pos,false)+
  '<div class="card-info"><span class="letter">'+letter[o.n]+'</span><div><h3>'+o.title+'</h3>'+
  (o.colors?'<div class="trio">'+o.colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</div>':'<p>'+o.description+'</p>')+
  '</div><span class="grow"></span><span class="radio">'+(active?ic('check',16):'')+'</span></div>'+
  (badge?'<span class="chip">'+badge+'</span>':'')+
  '<button data-choice="'+o.id+'" aria-pressed="'+active+'" aria-label="'+letter[o.n]+' '+o.title+' 선택, '+o.description+'"></button>'+
  '<button data-preview="'+o.id+'" title="확대해서 체험" aria-label="'+o.title+' 확대해서 체험">'+ic('expand',17)+'</button></article>'
 }).join('')
 $('#lock').innerHTML=ic(r.locked?'lock':'unlock',15)+(r.locked?'고정됨':'선택 고정')
 $('#lock').disabled=!r.choice;$('#lock').setAttribute('aria-pressed',String(r.locked))
 $('#lock').title=r.locked?'선택 고정 해제':'선택 고정'
 $('#comment').value=r.comment;resizeComment()
 $('#reject').disabled=r.locked
 $('#reject').innerHTML=ic('down')+(opts.some(o=>r.choice===o.id)?'나머지 거절':'모두 별로예요')
 $('#swap').innerHTML=ic('swap')+(r.group?'앞의 3안 보기':'다른 3안 보기')
 $('#prev').disabled=!pos
 $('#next').innerHTML=(pos===steps.length-1?'결과 확인':'다음 항목')+ic('right',20)
 $('#skip').disabled=r.locked
 $('#proof')?.remove()
 if(isGallery(s))showCandidates(opts,score,keepEditors)
 if(designSources.mode==='reference'&&example.showSources!==false){
   $('.tools').insertAdjacentHTML('afterbegin','<button class="btn white" id="proof">출처와 적용 근거 ↗</button>')
   $('#proof').onclick=showSources
 }
 const msg=[]
 if(r.locked&&!browsing())msg.push('선택이 고정됐습니다. 변경하려면 고정을 해제하세요.')
 if(r.choice&&!opts.some(o=>o.id===r.choice))msg.push('현재 선택 · '+findOption(s,r.choice).title)
 if(r.declined.length===s.options.length)msg.push('준비한 안을 모두 거절했어요. 결과 보기에서 파일을 저장해 새 안을 요청하세요.')
 else if(r.declined.length)msg.push(r.declined.length+'개 거절됨')
 if(undo)msg.push('<button class="text-btn" id="undo">'+ic('undo',16)+'거절 취소</button>')
 if(r.skipped)msg.push('건너뛴 항목')
 $('#remove').hidden=!r.choice||r.locked||browsing()
 $('#info').innerHTML=msg.join(' ');$('#info').hidden=!msg.length
 if($('#undo'))$('#undo').onclick=()=>{state.round=undo;undo=null;render()}
 $('#remove').onclick=()=>{markChanged();r.choice=null;render(true)}
 save()
}
function go(index){
 if(index===steps.length){summary();return}
 if(linked()&&!current().rows[0].comparing)index=0
 undo=null;state.pos=index;render()
 const selected=$('.card.selected')
 $('#cards').scrollLeft=selected?selected.offsetLeft-$('#cards').offsetLeft:0
 window.scrollTo(0,0)
}
function choose(id){
 const r=row()
 if(r.locked&&r.choice!==id){notify('고정을 먼저 해제해 주세요.');return}
 if(r.choice!==id){
  markChanged();r.choice=id;r.skipped=false;r.rate=true
  r.declined=r.declined.filter(item=>item!==id)
  current().requests=current().requests.map(q=>({...q,ids:q.ids.filter(item=>item!==id)})).filter(q=>q.ids.length)
 }
 render(isGallery(step())&&!browsing())
 const tile=$('.card.selected')
 if(tile)$('#cards').scrollLeft=tile.offsetLeft-$('#cards').offsetLeft-($('#cards').clientWidth-tile.clientWidth)/2
}
function modal(title,content,type=''){
 if(cleanup){cleanup();cleanup=null}
 pop.className=type
 pop.innerHTML='<div class="dialog-head"><h2 id="dialogTitle">'+esc(title)+'</h2><div class="grow"></div><button class="iconbtn" data-close aria-label="닫기">'+ic('close',21)+'</button></div><div class="pane">'+content+'</div>'
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
pop.onclose=()=>{if(cleanup){cleanup();cleanup=null}}
pop.onclick=e=>{if(e.target.closest('[data-close]'))pop.close()}
function preview(id,back=false){
 const opt=findOption(step(),id)
 const title=opt?opt.title:'선택을 조합한 화면'
 const settings=choicesFor(opt?state.pos:-1,opt)
 modal(title,example.render(settings,opt?state.pos:-1,true)+
 '<div class="dialog-bottom">'+(opt&&example.showSources!==false?originLink(opt):'')+'<span class="muted">'+esc(example.notice)+'</span>'+
 (back?'<button class="btn white" id="back">결과로 돌아가기</button>':'<button class="btn primary" id="pick" '+(row().locked&&id!==row().choice?'disabled':'')+'>이 시안 선택 '+ic('check')+'</button>')+'</div>','wide')
 $('.dialog-head .grow').insertAdjacentHTML('afterend','<button class="iconbtn on" id="desktop" title="넓은 화면" aria-label="넓은 화면">'+ic('monitor')+'</button><button id="phone" class="iconbtn" title="좁은 화면" aria-label="좁은 화면">'+ic('phone')+'</button>')
 const compact=value=>{pop.querySelector('.live').classList.toggle('compact',value);$('#phone').classList.toggle('on',value);$('#desktop').classList.toggle('on',!value)}
 $('#phone').onclick=()=>compact(true);$('#desktop').onclick=()=>compact(false)
 if(back)$('#back').onclick=summary
 else {
   if(browsing()){
     $('#pick').textContent=shortlist().includes(id)?'비교에서 빼기':'비교에 담기'
     $('#pick').disabled=shortlist().length===3&&!shortlist().includes(id)
   }
   $('#pick').onclick=()=>{pop.close();pickForComparison(id)}
 }
 cleanup=example.connect?.(pop.querySelector('.live'))
}
function reject(){
 const r=row(),batch=visible().filter(o=>o.id!==r.choice)
 if(!batch.length){notify('선택을 해제한 후 거절할 수 있습니다.');return}
 const remaining=step().options.filter(o=>o.id!==r.choice&&!batch.includes(o)&&!r.declined.includes(o.id))
 const last=linked()||!remaining.length
 const gallery=isGallery(step())
 const tags=['너무 복잡해요','너무 단순해요','색감이 아쉬워요','구분이 어려워요']
 modal('어떤 점이 아쉬웠나요?','<p>'+batch.map(o=>o.title).join(' · ')+' 시안을 거절합니다. 기존 선택과 의견은 유지돼요. '+
 (linked()?'다른 항목의 후보 세 개는 그대로 두고 이번 항목의 수정 요청을 기록할게요. 세 안 변경에서 후보를 바꿀 수 있어요.':last?'준비한 대안을 모두 살펴봤습니다. 다음 시안 요청으로 기록할게요.':gallery?'거절한 안을 표시하고 나머지 후보를 다시 보여 드려요.':'확인하면 미리 준비한 다른 세 안이 열립니다.')+'</p>'+
 '<div class="reasons">'+tags.map(t=>'<button aria-pressed="false">'+t+'</button>').join('')+'</div><label for="reason">다음 시안에 바라는 점 <span class="muted">(선택)</span></label><textarea rows="3" id="reason" maxlength="900" placeholder="예를 들면, 배경은 가볍게 하고 본문을 키워 주세요."></textarea><p class="muted">입력한 이유는 다음 수정용으로 저장됩니다. 이 화면에서 새 디자인을 자동 생성하지는 않아요.</p><div class="dialog-bottom"><button class="btn white" data-close>취소</button><button class="btn primary" id="rejectConfirm">'+(last?'수정 요청 기록':gallery?'거절하고 목록 보기':'거절하고 다른 3안 보기')+'</button></div>')
 $('.reasons').onclick=e=>{const b=e.target.closest('button');if(b)b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))}
 $('#rejectConfirm').onclick=()=>{
   const reason=[...Array.from(pop.querySelectorAll('[aria-pressed=true]'),b=>b.textContent),$('#reason').value.trim()].filter(Boolean).join(' · ')
   undo=structuredClone(current());current().approved=false
   const ids=batch.map(o=>o.id)
   r.declined=[...new Set([...r.declined,...ids])]
   current().requests=current().requests.filter(q=>q.step!==step().id||!q.ids.some(id=>ids.includes(id)))
   current().requests.push({step:step().id,reason,ids})
   if(linked()){
     r.skipped=!r.choice
   }else if(gallery){
     r.shortlist=shortlist().filter(id=>!ids.includes(id))
     r.comparing=false
   }else if(!last)r.group=1-r.group
   pop.close();render();$('#cards').scrollLeft=0
   if(last)notify('새 시안 요청을 기록했어요. 결과 보기에서 저장할 수 있습니다.')
 }
}
function download(name,data){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function rankingNote(){
 return linked()?'점수가 +2 이상이거나 −2 이하가 되면 다음 비교에서 표시합니다. 전체 구성 점수는 첫 목록의 순서에 반영하고, 비교 중에는 담은 순서를 유지해요.':'선택과 명시적인 거절의 차이가 2회 이상 누적되면 다음 비교에서 해당 안을 먼저 또는 나중에 보여 줍니다.'
}
function summary(){
 const data=report(),picked=data.decisions.filter(d=>d.choice).length,approved=current().approved
 const refused=stepId=>data.requests.filter(q=>q.step===stepId).map(q=>'<p>거절 · '+q.ids.map(id=>findOption(steps.find(s=>s.id===q.step),id).title).join(', ')+(q.reason?' — '+esc(q.reason):'')+'</p>').join('')
 modal(approved?'확정한 디자인':'선택 결과 · '+picked+' / '+steps.length,
 '<p>선택한 항목만 확정됩니다. 미리보기의 미선택 항목은 임시 기본값입니다. 의견은 다음 수정 지침에 포함됩니다.</p>'+
 data.decisions.map((d,i)=>'<div class="record"><b>'+d.label+'</b><div>'+(d.choice?d.choice.title+(d.includeChoiceInProfile?'':' · 취향 제외')+(d.locked?' '+ic('lock',14):''):(d.skipped?'건너뜀':'미선택'))+(d.shortlist||[]).filter(x=>x.reason).map(x=>'<p>'+esc(findOption(steps[i],x.id).title)+' · '+esc(x.reason)+'</p>').join('')+(d.comment?'<p>'+esc(d.comment)+'</p>':'')+refused(d.id)+'</div><button class="text-btn" data-edit="'+i+'">수정</button></div>').join('')+
 '<label><input type="checkbox" id="learn" '+(current().use?'checked':'')+'>개인 취향 추천에 반영</label>'+
 '<p>항목별로 취향 반영을 켠 선택은 +1, 직접 거절한 안은 −1로 집계합니다. '+rankingNote()+' 단순 미선택과 자유 의견은 점수를 바꾸지 않습니다.</p>'+
 '<div class="dialog-bottom"><button class="btn white" id="combined">'+ic('expand',16)+'조합 미리보기</button>'+
 '<button class="btn white" id="download">'+ic('download',16)+(approved?'결과 저장':'초안 저장')+'</button>'+
 (approved?'<button class="btn primary" id="again">새 비교 시작</button>':'<button class="btn primary" id="approve" '+(!picked&&!current().requests.length?'disabled':'')+'>선택 확정</button>')+
 '</div><div id="resultInfo" class="muted" style="margin-top:14px">'+(approved?'확정 내용은 이 브라우저에 기록됩니다. 결과 저장으로 받은 design-decisions.json을 다음 디자인 작업에 전달하세요.':'아직 확정하지 않은 결과입니다.')+'</div>','review')
 pop.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{pop.close();go(+b.dataset.edit)})
 $('#learn').onchange=e=>{markChanged();current().use=e.target.checked;save();summary()}
 $('#combined').onclick=()=>preview(null,true)
 $('#download').onclick=()=>download('design-decisions.json',report())
 if($('#approve'))$('#approve').onclick=()=>{
  current().approved=true;current().date=new Date().toISOString()
  state.history=state.history.filter(v=>v.id!==current().id)
  state.history.push(structuredClone(current()))
  undo=null;render();summary()
  if(!saved)$('#resultInfo').textContent='저장에 실패했습니다. 결과를 파일로 내려받아 보관해 주세요.'
 }
 if($('#again'))$('#again').onclick=newReview
}
function newReview(){state.round=startReview();pop.close();go(0);notify('기존 확정 기록은 유지됩니다.')}
// A decisions file contains just one review. Only copy recognized IDs and user text.
// Historic scores and approvals must never be reconstructed from the exported summary.
function draftFromReport(data){
 const sameProject=data.projectId===example.id||
   (example.legacyBackup&&data.projectId===undefined&&data.project===project)
 if(!sameProject||data.schemaVersion!==1||!Array.isArray(data.decisions)||
    data.decisions.length!==steps.length||!Array.isArray(data.requests))throw Error('project')
 const draft=startReview()
 draft.use=false
 for(const [i,s] of steps.entries()){
   const item=data.decisions.find(d=>d.id===s.id)
   if(!item||typeof item.comment!=='string'||item.comment.length>1200||
      typeof item.skipped!=='boolean'||typeof item.locked!=='boolean')throw Error('item')
   const picked=findOption(s,item.choice?.id)
   if(item.choice!==null&&(!picked||picked.title!==item.choice.title||item.skipped))throw Error('choice')
   const target=draft.rows[i]
   if(isGallery(s)){
    const list=item.shortlist??[]
    target.shortlist=list.map(x=>x.id)
    target.reasons=Object.fromEntries(list.map(x=>[x.id,x.reason??'']))
    if(picked&&!target.shortlist.includes(picked.id))target.shortlist.push(picked.id)
    target.comparing=!!target.shortlist.length
    if(!validShortlist(target,s))throw Error('shortlist')
  }
  target.choice=picked?.id??null
   target.comment=item.comment
   target.locked=!!picked&&item.locked
   target.skipped=item.skipped
   target.rate=item.includeChoiceInProfile!==false
 }
 if(linked()&&draft.rows[0].shortlist.length!==3)draft.rows.forEach(r=>r.comparing=false)
 if(!validLinked(draft))throw Error('shortlist mismatch')
 for(const q of data.requests){
   const i=steps.findIndex(s=>s.id===q.step)
   if(i<0||typeof q.reason!=='string'||!Array.isArray(q.ids)||!q.ids.length||
       q.ids.some(id=>!findOption(steps[i],id)||draft.rows[i].choice===id))throw Error('request')
   draft.rows[i].declined=[...new Set([...draft.rows[i].declined,...q.ids])]
   draft.requests.push({step:q.step,reason:q.reason,ids:q.ids})
 }
 return draft
}
function historyPanel(){
 const result=profile(),draft=!current().approved&&current().rows.some(r=>r.choice||r.comment||r.declined.length||r.skipped||r.shortlist?.length)
 const trend=result.tally.sort((a,b)=>Math.abs(b.score)-Math.abs(a.score)).map(x=>{
   const s=steps.find(s=>s.id===x.step)
   return '<div class="record"><b>'+s.label+'</b><div>'+findOption(s,x.id).title+' <span class="muted">선택 '+x.selected+' · 거절 '+x.rejected+'</span></div><span class="chip">'+(x.score>=2?'우선 추천':x.score<=-2?'후순위':'관찰 중')+'</span></div>'
 }).join('')
 modal('취향 기록','<p>이 브라우저에 저장된 확정 '+state.history.length+'건 · 다른 기기에서 가져온 점수를 합쳐 '+result.sessions+'건을 추천에 사용합니다. 같은 비교를 다시 확정하면 한 번만 집계해요.</p>'+
 (trend||'<div class="entry">아직 반영된 취향이 없어요.<small>결과 보기에서 선택을 확정하면 여기에 쌓입니다.</small></div>')+
 '<p style="margin-top:12px">'+rankingNote()+' 프로젝트에만 남긴 기록은 추천에서 빠집니다.</p>'+
 state.history.slice().reverse().map(record=>'<details><summary>'+new Date(record.date).toLocaleString('ko-KR')+' · '+(record.use?'추천 반영':'이 프로젝트만')+'</summary><div class="entry">'+report(record).decisions.map(d=>'<div>'+d.label+' · '+(d.choice?.title||'미선택')+(d.comment?' — '+esc(d.comment):'')+'</div>').join('')+
 record.requests.map(q=>'<small>거절 · '+q.ids.map(id=>findOption(steps.find(s=>s.id===q.step),id).title).join(', ')+' '+esc(q.reason)+'</small>').join('')+
 '<button class="text-btn" data-entry="'+esc(record.id)+'">이 결과 저장</button></div></details>').join('')+
 '<div class="dialog-bottom"><button class="btn link" id="reset">기록 삭제</button><button class="btn white" id="backup">기록 백업</button><button class="btn white" id="restore">기록 불러오기</button><input id="restoreFile" type="file" accept=".json" hidden><button class="btn primary" id="newReview">새 비교 시작</button></div><p id="fileNote" style="margin-top:12px;margin-bottom:0">결과 파일은 한 회차를 초안으로 가져옵니다. 백업 파일은 전체 이력을 복원합니다.</p>','review')
 $('#newReview').onclick=()=>{if(!draft||confirm('확정 전인 이번 비교와 의견은 사라집니다. 새로 시작할까요?'))newReview()}
 $('#backup').onclick=()=>download('forma-backup.json',{format:'forma-v1',projectId:example.id,state})
 pop.querySelectorAll('[data-entry]').forEach(btn=>btn.onclick=()=>download('design-decisions.json',report(state.history.find(r=>r.id===btn.dataset.entry))))
 $('#restore').onclick=()=>$('#restoreFile').click()
 $('#restoreFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   const data=JSON.parse(await file.text())
   if(data?.schemaVersion===1){
     const imported=draftFromReport(data)
     if(!confirm('현재 편집 중인 초안을 이 파일의 선택과 의견으로 바꿀까요? 이전 확정 기록은 유지되고 새 초안은 개인 집계에서 제외됩니다.'))return
     state.round=imported
     initOrder()
     imported.rows.forEach((r,i)=>{r.group=Number(!isGallery(steps[i])&&imported.order[i].indexOf(r.choice)>=3)})
     pop.close();go(0);notify('선택과 의견을 초안으로 가져왔습니다.')
     return
   }
   if(data?.format!=='forma-v1'||(data.projectId!==example.id&&!(example.legacyBackup&&data.projectId===undefined))||!validStore(data.state))throw Error('형식 오류')
   // RISK(data-loss): restoring replaces the local draft and preference history.
   tasteStore.merge(data.state.importedVotes||[],tasteStore.records(data.state.history,steps,example.id))
   if(!confirm('현재 비교와 저장된 기록을 백업 내용으로 교체할까요?'))return
   state=data.state;failure='';undo=null;render();historyPanel()
  }catch{if($('#fileNote'))$('#fileNote').textContent='불러올 수 없습니다. 이 프로젝트의 결과나 백업 파일인지 확인해 주세요.'}
 }
 $('#reset').onclick=()=>{
   if(!confirm('이 브라우저에 저장한 비교와 점수를 모두 지울까요? 외부 폴더와 내려받은 파일은 남습니다.'))return
   localStorage.removeItem(key);state=emptyState();failure='';pop.close();go(0)
 }
}
document.querySelectorAll('[data-ic]').forEach(b=>b.insertAdjacentHTML('afterbegin',ic(b.dataset.ic)))
$('#noteIcon').innerHTML=ic('note',18)
$('#steps').onclick=e=>{const b=e.target.closest('[data-step]');if(b)go(+b.dataset.step)}
$('#cards').onclick=e=>{
 const b=e.target.closest('button')
 if(b?.dataset.preview)preview(b.dataset.preview)
 if(b?.dataset.choice)choose(b.dataset.choice)
 if(b?.dataset.pick)pickForComparison(b.dataset.pick)
}
$('#comment').oninput=e=>{markChanged();row().comment=e.target.value;resizeComment();save();if($('#undo'))$('#undo').remove()}
$('#lock').onclick=()=>{markChanged();row().locked=!row().locked;render(true)}
$('#swap').onclick=()=>{if(isGallery(step()))return editCandidates();row().group=1-row().group;undo=null;render();$('#cards').scrollLeft=0}
$('#long').onclick=()=>{example.toggle.run();render()}
$('#scoreChoice').onchange=e=>{markChanged();row().rate=e.target.checked;render(true)}
$('#reject').onclick=reject
$('#prev').onclick=()=>isGallery(step())&&!browsing()&&(!linked()||state.pos===0)?editCandidates():go(state.pos-1)
$('#next').onclick=()=>{
 if(browsing()){
   if(!shortlist().length)return
   if(linked()){
     if(shortlist().length!==3)return
     if(example.saveSelection)return example.saveSelection()
     linkedSelection(selectedDesigns(),true)
   }else row().comparing=true
   render();window.scrollTo(0,0);return
 }
 if(!row().choice&&!row().skipped){notify('시안을 고르거나 건너뛰기를 눌러 주세요.');return}go(state.pos+1)}
$('#skip').onclick=()=>{
 if(row().choice&&!confirm('이 항목의 선택을 해제하고 건너뛸까요? 의견은 유지됩니다.'))return
 markChanged();row().choice=null;row().skipped=true;save();go(state.pos+1)
}
$('#summary').onclick=summary
$('#history').onclick=historyPanel
$('#storage').onclick=openStorage
window.addEventListener('storage',e=>{
 if(e.key===key&&e.newValue){failure='conflict';saved=false;save();notify('다른 탭에서 기록을 변경했습니다. 현재 기록을 백업하거나 새로고침하세요.')}
})
try{
 const raw=localStorage.getItem(key)
 if(raw){const parsed=JSON.parse(raw);if(!validStore(parsed))throw Error('형식 오류');tasteStore.merge(parsed.importedVotes||[],tasteStore.records(parsed.history,steps,example.id));state=parsed}
}catch(e){failure='storage';saved=false}
render()
