// Collect only confirmed part choices, never a shortlist, previews or free-form comments.
function createPreferenceControls({state,axes,variants,locks,update}){
  const original=(axis,i)=>variants[i].mix[axis]
  const valid=n=>[0,1,2].includes(n)
  const saved=state.memory
  if(!saved||typeof saved.enabled!=='boolean'||!Array.isArray(saved.rows)||saved.rows.length!==axes.length||
    saved.rows.some(r=>typeof r?.include!=='boolean'||!Array.isArray(r.avoid)||!r.avoid.every(valid))){
    state.memory={enabled:nextRound.remember===true,rows:axes.map(()=>({include:true,avoid:[]}))}
  }
  const memory=state.memory
  const bar=document.createElement('section')
  bar.className='remember-bar'
  bar.innerHTML='<label><input type="checkbox" id="rememberTaste">내 취향에 반영</label>'+
    '<p>파일을 전달하면 기본안에서 유지한 부분과 직접 바꾼 부분을 기억합니다. 공통 특징은 다른 프로젝트에도 반영됩니다.</p>'+
    '<span role="status" id="tasteCount"></span>'
  $('.more-notes').before(bar)
  const master=$('#rememberTaste')
  master.onchange=()=>{
    memory.enabled=master.checked
    memory.touched=true
    update()
  }
  const eligible=i=>valid(state.choice)&&(!locks.includes(axes[i][0])||!state.decisions[i].locked)&&
    variants.some(v=>v.mix[i]!==original(i,0))
  const rowLabel=document.createElement('label')
  rowLabel.className='remember-row'
  rowLabel.innerHTML='<input type="checkbox" id="rememberPart">이 항목 반영'
  $('#partCount').before(rowLabel)
  const include=$('#rememberPart')
  include.onchange=()=>{
    memory.rows[state.step].include=include.checked
    update()
  }
  function decorate(axis){
    const row=memory.rows[axis]
    document.querySelectorAll('#partOptions .part-card').forEach((card,i)=>{
      const tags=nextRound.features?.[axis]?.[original(axis,i)]||[]
      const line=document.createElement('div')
      line.className='remember-actions'
      line.innerHTML='<span>'+esc(tags.join(' · '))+'</span><button type="button" data-avoid="'+i+'"></button>'
      const button=line.querySelector('button')
      button.onclick=()=>{
        const existing=row.avoid.find(n=>original(axis,n)===original(axis,i))
        if(existing===undefined)row.avoid.push(i)
        else row.avoid=row.avoid.filter(n=>n!==existing)
        update()
      }
      card.append(line)
    })
  }
  function refresh(){
    master.checked=memory.enabled
    bar.classList.toggle('on',memory.enabled)
    let likes=0,skips=0
    memory.rows.forEach((row,i)=>{
      const chosen=state.decisions[i].choice
      if(valid(chosen))row.avoid=row.avoid.filter(n=>original(i,n)!==original(i,chosen))
      if(eligible(i)&&row.include){likes++;skips+=row.avoid.length}
    })
    $('#tasteCount').textContent=!memory.enabled?'이번 선택만 사용':valid(state.choice)?
      '선호 '+likes+'개 · 덜 보기 '+skips+'개':'같은 항목은 중복 집계하지 않아요'
    const axis=state.step
    if($('#parts').hidden)return
    const row=memory.rows[axis]
    rowLabel.hidden=!memory.enabled||!eligible(axis)
    include.checked=row.include
    document.querySelectorAll('#partOptions [data-avoid]').forEach((button,i)=>{
      const chosen=original(axis,state.decisions[axis].choice)===original(axis,i)
      const declined=row.avoid.some(n=>original(axis,n)===original(axis,i))
      button.parentElement.hidden=!memory.enabled||!row.include||!eligible(axis)
      button.disabled=chosen
      button.textContent=chosen?(state.decisions[axis].choice===i?'선호 +1':'선택과 같음'):declined?'덜 보기 −1':'덜 보기'
      button.setAttribute('aria-pressed',String(declined))
      button.setAttribute('aria-label','ABC'[i]+'안 '+(chosen?'선호':declined?'덜 보기 취소':'덜 보기'))
    })
  }
  function selection(){
    if(!memory.touched&&!memory.enabled&&!memory.last)return
    const time=Math.max(Date.now(),Number(memory.last||0)+1)
    memory.last=time
    const items=memory.enabled?memory.rows.map((row,i)=>{
      const include=row.include&&eligible(i)
      return {id:axes[i][0],include,avoid:include?[...row.avoid]:[]}
    }):[]
    update()
    return {enabled:memory.enabled,updatedAt:new Date(time).toISOString(),axes:items}
  }
  return {refresh,decorate,selection}
}
