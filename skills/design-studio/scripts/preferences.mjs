// Private, per-device history. Editable project files never choose a storage path.
import {createHash,randomUUID} from 'node:crypto'
import {homedir} from 'node:os'
import {dirname,join} from 'node:path'
import {lstatSync,mkdirSync,readFileSync,renameSync,unlinkSync,writeFileSync} from 'node:fs'

// Public keys describe a reusable design choice, never a person's notes or a product.
export const traitLabels=Object.freeze({
  airy:'여백이 넓은', compact:'정보가 한눈에 보이는', focus:'주요 작업에 집중',
  split:'목록과 본문을 나란히', document:'문서를 함께 편집', grid:'격자형 목록', list:'한 열 목록',
  sidebar:'고정 사이드바', drawer:'접이식 메뉴', rail:'아이콘 메뉴', bottom:'하단 탐색',
  calendar:'달력 선택', timeline:'시간순 목록', accordion:'접고 펼치는 목록', inline:'한 줄 도구', stacked:'분리된 도구 줄',
  adaptive:'내용에 따라 확장', floating:'떠 있는 주요 버튼', fixed:'하단 고정 버튼',
  warm:'따뜻하고 편안한', cool:'차가운 색감', calm:'차분하고 단정한', vivid:'선명하고 대담한',
  practical:'업무에 어울리는', experimental:'개성 있고 실험적인',
  light:'밝은 화면', dark:'어두운 화면', neutral:'무채색 중심', muted:'은은한 색감', accent:'선명한 포인트 색',
  glass:'반투명 유리', soft:'부드러운 입체감', flat:'평면 표현', round:'둥근 모서리',
  sharp:'각진 모서리', contrast:'높은 명암 대비', large:'큰 글자', photo:'사진 중심'
})
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const isHash=value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value)
const validTime=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value
const isTag=key=>typeof key==='string'&&Object.hasOwn(traitLabels,key)
const check=(ok,msg='취향 기록 형식을 확인하세요.')=>{if(!ok)throw Error(msg)}
const defaultFile=()=>join(process.env.DESIGN_PRESS_HOME||join(homedir(),'.design-press'),'preferences.json')
const stat=path=>lstatSync(path,{throwIfNoEntry:false})

export function readMemory(file=defaultFile()){
  const info=stat(file)
  if(!info)return []
  check(info.isFile()&&!info.isSymbolicLink(),'취향 기록에는 일반 파일만 사용할 수 있습니다.')
  let db
  try{db=JSON.parse(readFileSync(file,'utf8'))}
  catch(cause){throw Error('취향 기록을 읽지 못했습니다. 파일을 확인하거나 --no-taste로 진행하세요.',{cause})}
  check(db?.version===1&&Array.isArray(db.rounds))
  const seen=new Set()
  return db.rounds.map(row=>{
    check(isHash(row?.id)&&!seen.has(row.id)&&isHash(row.project)&&validTime(row.at)&&Array.isArray(row.votes))
    seen.add(row.id)
    const keys=new Set()
    const votes=row.votes.map(v=>{
      check(Array.isArray(v)&&v.length===2&&(isHash(v[0])||isTag(v[0]))&&[1,-1].includes(v[1])&&!keys.has(v[0]))
      keys.add(v[0])
      return [v[0],v[1]]
    })
    return {id:row.id,project:row.project,at:row.at,votes}
  })
}

function merge(rows,record){
  const old=rows.find(r=>r.id===record.id)
  if(!old&&!record.votes.length)return rows
  if(old&&old.at>=record.at){
    check(old.at!==record.at||JSON.stringify(old.votes)===JSON.stringify(record.votes),'저장 시간이 같은 두 취향 기록이 다릅니다. 선택 파일을 다시 저장하세요.')
    return rows
  }
  return [...rows.filter(r=>r.id!==record.id),record]
}

// RISK(race): re-read under an exclusive lock, then replace the whole file atomically.
function update(file,change,{reset=false}={}){
  const dir=dirname(file)
  mkdirSync(dir,{recursive:true,mode:0o700})
  check(stat(dir)?.isDirectory(),'취향 폴더가 다른 위치와 연결되어 있습니다.')
  const lock=file+'.lock',tmp=file+'.'+randomUUID()+'.tmp'
  try{writeFileSync(lock,'',{flag:'wx',mode:0o600})}
  catch(cause){throw Error('취향 기록을 잠글 수 없습니다. 다른 저장이 끝난 뒤 다시 실행하세요.',{cause})}
  let staged=false
  try{
    if(reset)check(stat(file)?.isFile(),'일반 취향 파일만 초기화할 수 있습니다.')
    const rows=reset?[]:readMemory(file)
    const next=change(rows)
    if(next===rows)return
    writeFileSync(tmp,JSON.stringify({version:1,rounds:next})+'\n',{flag:'wx',mode:0o600})
    staged=true
    renameSync(tmp,file)
    staged=false
  }finally{
    try{if(staged)unlinkSync(tmp)}
    finally{unlinkSync(lock)}
  }
}

// RISK(data-loss): invoked only by the explicit local reset command.
export function forgetMemory(file=defaultFile()){
  if(stat(file))update(file,()=>[],{reset:true})
}

function summarize(rows){
  const valid=rows.filter(r=>r.votes.length)
  const scores=new Map()
  for(const row of valid)for(const [key,value] of row.votes)scores.set(key,(scores.get(key)??0)+value)
  const shared=[...scores].filter(([key])=>isTag(key)).map(([id,score])=>({id,label:traitLabels[id],score}))
  const summary={rounds:valid.length,projects:new Set(valid.map(r=>r.project)).size,
    prefer:shared.filter(v=>v.score>0).sort((a,b)=>b.score-a.score),
    avoid:shared.filter(v=>v.score<0).sort((a,b)=>a.score-b.score)}
  return {summary,scores}
}

export function tasteSummary(file){
  return summarize(readMemory(file)).summary
}

// A project may label the features drawn from each original. Only these registered tags
// cross projects. A local match always includes the project and the comparison axis.
export function featureTable(project,references){
  return project.axes.map(({id:axis})=>project.catalog.map(({id,title})=>{
    const source=references.imageLinks?.[id]?.[axis]
    const tags=source?.traits??references.traits?.[id]?.[axis]??[]
    check(Array.isArray(tags)&&tags.every(isTag)&&tags.length===new Set(tags).size,
      'design-sources.json · '+id+'.'+axis+'의 traits는 --preferences에 있는 공통 특징 ID로 지정하세요.')
    const identity=source?.take?.trim()||[project.imageSet??null,id,title]
    return {local:hash([project.id,axis,identity]),tags}
  }))
}

// The user can edit one exported round. An opt-out supersedes the earlier votes
// from that round. Revisiting an older selection file must not undo that edit.
function collect(project,table,data){
  const {learning,reviewId,round}=data
  check(learning&&typeof learning.enabled==='boolean'&&validTime(learning.updatedAt))
  const signals=new Map()
  const vote=(key,value)=>{
    // A shared characteristic present on both sides is not evidence for either direction.
    if(!signals.has(key))signals.set(key,value)
    else if(signals.get(key)!==value)signals.set(key,0)
  }
  if(learning.enabled&&data.format==='design-press-feedback-v1'){
    // Never turn a rejection of an entire design into individual negative votes.
    const labels=new Set([...data.taste.layout,...data.taste.mood,...data.taste.color])
    for(const [id,label] of Object.entries(traitLabels))if(labels.has(label))vote(id,1)
  }else if(learning.enabled){
    check(round>1&&Array.isArray(learning.axes)&&learning.axes.length===project.axes.length)
    for(const [i,axis] of project.axes.entries()){
      const entry=learning.axes[i]
      check(entry?.id===axis.id&&typeof entry.include==='boolean'&&Array.isArray(entry.avoid)&&
        entry.avoid.length<=2&&new Set(entry.avoid).size===entry.avoid.length&&entry.avoid.every(n=>[0,1,2].includes(n)))
      if(!entry.include)continue
      const options=data.previous.map(v=>table[i][v.mix[i]])
      const picked=options[data.decisions[i].choice]
      check(picked&&entry.avoid.every(n=>data.previous[n].mix[i]!==data.previous[data.decisions[i].choice].mix[i]),
        '선택한 항목은 동시에 거절할 수 없습니다.')
      if(options.every(o=>o.local===picked.local))continue
      const note=(option,value)=>{
        vote(option.local,value)
        for(const tag of option.tags){
          if(!options.every(o=>o.tags.includes(tag)))vote(tag,value)
        }
      }
      note(picked,1)
      for(const n of entry.avoid)if(options[n].local!==picked.local)note(options[n],-1)
    }
  }
  return {id:hash([project.id,reviewId,round]),project:hash(project.id),at:learning.updatedAt,
    votes:[...signals].filter(([,value])=>value!==0).sort(([a],[b])=>a.localeCompare(b))}
}

export function roundMemory(project,references,data,{file=defaultFile(),disabled=false}={}){
  const table=featureTable(project,references)
  const rows=disabled?[]:readMemory(file)
  let record
  let totals=summarize(rows)
  function capture(){
    if(disabled||data.learning===undefined)return
    record=collect(project,table,data)
    totals=summarize(merge(rows,record))
  }
  function apply(rules,picks){
    capture()
    if(!totals.summary.rounds)return
    const score=key=>Math.max(-3,Math.min(3,totals.scores.get(key)??0))
    const weights=table.map(row=>picks.map(n=>{
      const {local,tags}=row[n]
      // Several tags on one component must not inflate its weight.
      const shared=tags.reduce((sum,t)=>sum+score(t),0)
      return 2*score(local)+Math.max(-3,Math.min(3,shared))
    }))
    // One current vote always outweighs the whole range of historical scores.
    // The existing evaluation mixer then ranks these preferences ahead of its criteria.
    const stride=1+weights.reduce((n,w)=>n+Math.max(...w)-Math.min(...w),0)
    rules.forEach((rule,i)=>picks.forEach((n,j)=>{
      rule.scores[n]=(rule.scores[n]??0)*stride+weights[i][j]
    }))
  }
  return {apply,capture,summary:()=>totals.summary,save(){
    if(record&&merge(rows,record)!==rows)update(file,current=>merge(current,record))
  }}
}
