import {createMixer} from './combine.mjs'

const uuid=/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i
const choice=n=>n===null||[0,1,2].includes(n)
function check(ok,message){
  if(!ok)throw new Error(message)
}
function text(value,max,notes){
  check(typeof value==='string'&&value.trim()&&value.length<=max,'시안 제목과 설명의 길이를 확인하세요.')
  const clean=value.trim()
  check(!/[<>\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069@]|https?:\/\/|0\d{1,2}[- ]?\d{3,4}[- ]?\d{4}/i.test(clean),
    '제목과 설명에 마크업, 연락처, 주소를 넣지 마세요.')
  check(!notes.some(note=>note===clean||note.length>=8&&clean.includes(note)),'개인 의견을 설명에 복사하지 마세요.')
  return clean
}

function checkRound({round,reviewId}){
  check(Number.isSafeInteger(round)&&round>0&&round<Number.MAX_SAFE_INTEGER&&
    typeof reviewId==='string'&&uuid.test(reviewId),'회차와 비교 식별자를 확인하세요.')
}

export function createRounds(project,mixer,memory){
 const {catalog,id:projectId}=project
 const axes=project.axes.map(item=>item.id)
 const handle=(data,variants,recordOnly)=>prepare({
   data,variants,recordOnly,project,axes,memory,
   mixer:mixer??createMixer({size:catalog.length,axisCount:axes.length})
 })
 return {
   readFeedback:data=>readFeedback(data,projectId,catalog,axes),
   prepare:(data,variants)=>handle(data,variants,false),
   record:data=>handle(data,undefined,true)
 }
}

function readFeedback(data,projectId,catalog,axes){
  check(data?.format==='design-press-feedback-v1'&&data.projectId===projectId&&data.decision==='reject-all',
    '이 프로젝트의 전체 거절 파일을 확인하세요.')
  checkRound(data)
  const first=data.round===1
  const ids=new Set(first?catalog.map(item=>item.id):['A','B','C'])
  const count=ids.size
  const source=n=>Number.isInteger(n)&&n>=0&&n<catalog.length
  function field(value){
    check(typeof value==='string'&&value.length<=1200,'각 항목은 1,200자 이내의 문자열이어야 합니다.')
    return value.trim()
  }
  const taste={comment:field(data.taste?.comment)}
  const questions=['dislikes','mood','layout','color']
  for(const key of questions){
    const answers=data.taste[key]
    check(Array.isArray(answers)&&answers.length<=10,'취향 질문마다 최대 10개까지 입력할 수 있습니다.')
    taste[key]=Array.from(answers,field).filter(Boolean)
  }
  check(taste.comment||questions.some(key=>taste[key].length),'취향이나 의견을 한 가지 이상 남겨 주세요.')

  check(Array.isArray(data.rejected)&&data.rejected.length===count,'거절한 시안 수를 확인하세요.')
  const rejected=Array.from(data.rejected,item=>{
    const title=field(item?.title)
    check(title&&ids.delete(item.id),'거절한 시안의 제목과 식별자를 확인하세요.')
    if(first)return {id:item.id,title}
    check(Array.isArray(item.mix)&&item.mix.length===axes.length&&Array.from(item.mix).every(source),
      '각 시안의 항목 수와 원본 번호를 확인하세요.')
    return {id:item.id,title,mix:[...item.mix]}
  })
  const available=new Set(first?[]:axes)
  check(Array.isArray(data.fixed)&&data.fixed.length<=available.size,'고정 항목 수를 확인하세요.')
  const fixed=Array.from(data.fixed,item=>{
    check(available.delete(item?.id)&&source(item.source),'고정 항목과 원본 번호를 확인하세요.')
    return {id:item.id,source:item.source}
  })
  return {next:first?'new-directions':'new-variants',count,round:data.round+1,fixed,taste,rejected}
}

export function readSelection(data,{id:projectId,catalog}){
  check(data?.format==='design-press-selection-v1'&&data.projectId===projectId,'이 프로젝트의 선택 파일을 확인하세요.')
  checkRound(data)
  const {round}=data
  if(round===1)check(!('previous' in data||'decisions' in data||'choice' in data),'첫 선택 파일에는 이전 회차가 없어야 합니다.')
  const notes=[]
  function readNote(value){
    check(typeof value==='string'&&value.length<=4000,'의견은 4,000자 이내의 문자열로 입력하세요.')
    if(value.trim())notes.push(value.trim())
  }
  readNote(data.comment)
  check(Array.isArray(data.shortlist)&&data.shortlist.length===3,'시안 세 개를 선택하세요.')
  const shortlist=Array.from(data.shortlist,item=>{
    const number=item?.number
    const entry=Number.isInteger(number)&&catalog[number-1]
    check(entry&&item.id===entry.id&&item.title===entry.title,'시안 번호, 이름과 식별자가 일치하지 않습니다.')
    // A follow-up page only receives the public shortlist, without the original notes.
    if(round===1||'comment' in item)readNote(item.comment)
    return {id:entry.id,number,title:entry.title}
  })
  const picks=shortlist.map(s=>s.number-1)
  check(new Set(picks).size===3,'중복된 시안이 있습니다.')
  return {shortlist,picks,notes,readNote}
}

function prepare({data,variants,project,axes,mixer,memory,recordOnly}){
  const {shortlist,picks,notes,readNote}=readSelection(data,project)
  if(data.order!==undefined)check(JSON.stringify(data.order)===JSON.stringify(axes),'비교 항목의 순서가 변경되었습니다.')
  const {round,reviewId}=data
  const rules=axes.map(()=>({locked:null,blocked:[],scores:{}}))

  function inspect(rows,previous){
    check(Array.isArray(rows)&&rows.length===3,'비교할 조합 세 개가 필요합니다.')
    const seen=new Set()
    return Array.from(rows,v=>{
      check(mixer.validate(v?.mix,picks,rules,previous?round===2:round===1),
        '조합에 선택한 시안과 고정 항목을 사용하세요. 첫 조합은 가능한 한 세 안의 요소를 모두 사용해야 합니다.')
      const key=v.mix.join(',')
      check(!seen.has(key),'서로 다른 세 조합이 필요합니다.')
      seen.add(key)
      if(previous)readNote(v.comment)
      else check(Object.keys(v).every(k=>['title','why','mix'].includes(k)),'제목, 설명, 조합만 전달하세요.')
      return {title:text(v.title,60,previous?[]:notes),why:text(v.why,300,previous?[]:notes),mix:[...v.mix]}
    })
  }
  if(round>1){
    check(choice(data.choice)&&Array.isArray(data.decisions)&&data.decisions.length===axes.length,
      '이전 시안과 비교 항목을 확인하세요.')
    const previous=inspect(data.previous,true)
    axes.forEach((id,i)=>{
      const d=data.decisions[i]
      check(d?.id===id,"이전 회차의 비교 항목 순서를 확인하세요.")
      check(d&&choice(d.choice)&&typeof d.locked==='boolean'&&(!d.locked||d.choice!==null),
        '각 항목의 선택과 고정 상태를 확인하세요.')
      readNote(d.comment)
      const target=d.choice??data.choice
      if(target===null)return
      const source=previous[target].mix[i]
      if(d.locked)rules[i].locked=source
      rules[i].scores[source]=d.choice===null?1:2
    })
  }
  if(recordOnly){
    check(round>1&&memory,'비교한 세 안의 최종 선택 파일이 필요합니다.')
    memory.capture()
    return
  }
  const result={round:round+1,shortlist,reviewId}
  if(variants!==undefined){
    const verified=inspect(variants,false)
    memory?.capture()
    return {...result,variants:verified}
  }
  memory?.apply(rules,picks)
  const suggestions=mixer.generate(picks,rules,round===1)
  check(suggestions.length>=3,'고정된 항목을 유지하면 세 가지 조합을 만들 수 없습니다.')
  return {...result,suggestions}
}
