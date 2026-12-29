// Shortlisting records curiosity and reasons. Only final choices are scored.
const isGallery = s=>s.options.length===10
const browsing = ()=>isGallery(step())&&!row().comparing
const shortlist = ()=>row().shortlist??[]
function validShortlist(r,s){
 if(!isGallery(s))return !r.shortlist&&!r.comparing
 const picks=r.shortlist??[]
 return Array.isArray(picks)&&picks.length<=3&&new Set(picks).size===picks.length&&
  picks.every(id=>findOption(s,id))&&(!r.comparing||picks.length>0)&&
  (!r.reasons||typeof r.reasons==='object'&&Object.entries(r.reasons).every(([id,msg])=>findOption(s,id)&&typeof msg==='string'&&msg.length<=400))
}
function originLink(option){
 const src=option.source||designSources.sources?.find(x=>x.name===option.sourceName)?.url
 if(!src||!/^https:\/\//.test(src))return ''
 return '<a class="origin-link" target="_blank" rel="noreferrer noopener" href="'+esc(src)+'" title="원본 코드 열기">'+esc(option.sourceLabel||'원본')+' ↗</a>'
}
function updateListing(){
 const picks=shortlist()
 const gallery=browsing()
 $('#next').innerHTML=gallery?('선택한 안 비교 · '+picks.length+'/3 '+ic('right',18)):(state.pos===steps.length-1?'결과 확인':'다음 항목')+ic('right',18)
 $('#next').disabled=gallery&&!picks.length
 for(const el of document.querySelectorAll('[data-candidate]')){
   const id=el.dataset.candidate,tag=el.querySelector('[data-pick]')
   const on=gallery?picks.includes(id):id===row().choice
   el.classList.toggle('selected',on)
   tag.setAttribute('aria-pressed',String(on))
   tag.innerHTML=on?ic('check',16)+(gallery?'담음':'최종 선택'):gallery?ic('plus',15)+'비교에 담기':'이 안 선택'
   tag.disabled=!on&&gallery&&picks.length===3
 }
}
function galleryCard(o,score){
 const inList=browsing()
 const selected=score.tally.some(x=>x.id===o.id&&x.score>=2)
 return '<article class="card candidate" data-candidate="'+o.id+'">'+
   '<div class="catalog-caption"><span class="idx">'+String(o.n+1).padStart(2,'0')+'</span><h3>'+esc(o.title)+'</h3>'+
   (row().declined.includes(o.id)?'<small>거절함</small>':selected?'<small>자주 선택</small>':'')+
   '<span class="grow"></span><button class="iconbtn" data-preview="'+o.id+'" aria-label="'+esc(o.title)+' 확대">'+ic('expand',17)+'</button></div>'+
   '<p class="explain">'+esc(o.description)+'</p><div class="component-stage">'+example.render(choicesFor(state.pos,o),state.pos,!inList)+'</div>'+
   (inList?'':'<label class="rationale">'+esc(o.tryText||'마음에 든 부분')+'<textarea data-reason="'+o.id+'" rows="2" maxlength="400" placeholder="이 안에서 유지할 점이나 아쉬운 점">'+esc(row().reasons?.[o.id])+'</textarea></label>')+
   '<div class="candidate-end">'+originLink(o)+'<span class="grow"></span><button class="btn white" data-pick="'+o.id+'"></button></div></article>'
}
function showCandidates(opts,score,keepEditors){
 const gallery=browsing()
 document.body.classList.toggle('shortlisting',gallery)
 $('#cards').classList.toggle('catalog',gallery)
 $('#cards').dataset.count=opts.length
 if(!keepEditors)$('#cards').innerHTML=opts.map(o=>galleryCard(o,score)).join('')
 if(!gallery){
   $('#heading').textContent='어떤 안을 채택할까요?'
   $('#subtitle').textContent='직접 사용해 보고 각 안의 의견을 남긴 뒤 하나를 선택하세요.'
 }
 $('#swap').hidden=gallery||steps.length===1
 $('#swap').innerHTML=ic('left',16)+'후보 다시 고르기'
 $('#reject').hidden=gallery||(opts.length===1&&opts[0].id===row().choice)
 $('#prev').disabled=!state.pos&&gallery
 $('#prev').innerHTML=ic('left',18)+(gallery?'이전':'후보 목록')
 $('#skip').hidden=gallery&&steps.length===1
 if(steps.length===1)$('#steps').innerHTML='<div class="process"><b class="'+(gallery?'on':'')+'">01　후보 탐색</b><span></span><b class="'+(gallery?'':'on')+'">02　직접 비교</b><span></span><button data-results>03　결과</button></div>'
 if(steps.length===1)$('#steps [data-results]').onclick=summary
 updateListing()
 if(!keepEditors)example.afterRender?.($('#cards'),gallery)
}
function editCandidates(){
 if(row().locked){notify('선택 고정을 해제하면 다시 고를 수 있어요.');return}
 row().comparing=false
 render()
 window.scrollTo(0,0)
}
function pickForComparison(id){
 const r=row()
 if(r.locked){notify('이 항목은 고정되어 있습니다.');return}
 if(!browsing()){choose(id);return}
 if(shortlist().includes(id)){
   r.shortlist=shortlist().filter(x=>x!==id)
   if(id===r.choice)r.choice=null
 }else{
   if(shortlist().length===3){notify('이미 세 안을 담았습니다. 하나를 빼고 추가하세요.');return}
   r.shortlist=[...shortlist(),id]
 }
 markChanged();updateListing();save()
}
$('#cards').addEventListener('input',e=>{
 const id=e.target.dataset.reason
 if(!id)return
 ;(row().reasons??={})[id]=e.target.value
 markChanged();save()
})

function showSources(){
 const labels={component:'원본 부품 사용',adapted:'동작 응용',rule:'가이드라인'}
 const items=designSources.mode==='original'?'<p>'+esc(designSources.reason)+'</p>':
 designSources.sources.map(s=>'<section class="storage-box"><h3><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+' ↗</a></h3><p>'+esc(labels[s.kind])+' · '+esc(s.via.join(' / '))+'</p><p>'+esc(s.observed)+'</p><p>'+esc(s.usage)+'</p></section>').join('')
 modal('출처와 적용 근거',items+'<div class="dialog-bottom"><button class="btn black" data-close>닫기</button></div>','review')
}
