import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createMixer} from './combine.mjs'
import {validId} from './project.mjs'

const filename='design-criteria.json'
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
const text=value=>typeof value==='string'&&value.trim().length>0
const unique=values=>Array.isArray(values)&&new Set(values).size===values.length
function check(ok,message){
  if(!ok)throw new Error(filename+' · '+message)
}
function fields(value,allowed){
  check(record(value)&&Object.keys(value).every(k=>allowed.includes(k)),
    '허용한 항목만 사용하세요. '+allowed.join(', '))
}

// Conditions are data. No paths, scripts or executable expressions come from a project rule.
function condition(rule,axes,candidates){
  const {when,same,id}=rule
  check(Object.hasOwn(rule,'same')!==Object.hasOwn(rule,'when'),id+'에 when 또는 same 하나를 지정하세요.')
  if(same!==undefined){
    check(unique(same)&&same.length===2&&same.every(key=>axes.has(key)),
      id+'의 same에 서로 다른 두 비교 항목이 필요합니다.')
    const [a,b]=same.map(key=>axes.get(key))
    return mix=>a>=mix.length||b>=mix.length?null:mix[a]===mix[b]
  }
  check(record(when)&&Object.keys(when).length,id+'의 when에 조건이 필요합니다.')
  const terms=Object.entries(when).map(([axis,ids])=>{
    check(axes.has(axis)&&unique(ids)&&ids.length&&ids.every(key=>candidates.has(key)),
      id+'의 비교 항목과 후보 ID를 확인하세요. '+axis)
    return [axes.get(axis),new Set(ids.map(key=>candidates.get(key)))]
  })
  return mix=>{
    let complete=true
    for(const [i,options] of terms){
      if(i>=mix.length)complete=false
      else if(!options.has(mix[i]))return false
    }
    return complete?true:null
  }
}

export function compileCriteria(project,references,spec){
  fields(spec,['projectId','goal','diversity','criteria'])
  const {projectId,goal,criteria,diversity=project.axes.slice(0,2).map(a=>a.id)}=spec
  check(projectId===project.id&&text(goal),'현재 프로젝트 ID와 평가 목적을 확인하세요.')
  check(references.mode==='reference'&&Array.isArray(references.sources),'조사한 출처가 필요합니다.')
  const axes=new Map(project.axes.map((a,i)=>[a.id,i]))
  const candidates=new Map(project.catalog.map((c,i)=>[c.id,i]))
  check(unique(diversity)&&diversity.length<=2&&diversity.every(k=>axes.has(k)),
    'diversity에는 서로 다른 비교 항목 ID를 두 개까지 넣으세요.')
  check(Array.isArray(criteria)&&criteria.length>0,'조사한 자료를 바탕으로 기준을 한 개 이상 작성하세요.')
  const ids=new Set()
  const rules=criteria.map(rule=>{
    fields(rule,['id','source','evidence','reason','verify','weight','same','when'])
    const {id,source,evidence,reason,verify,weight}=rule
    check(validId(id)&&!ids.has(id),'기준 ID는 고유해야 합니다.')
    ids.add(id)
    const found=references.sources.filter(s=>s.name===source)
    check(found.length===1&&found[0].kind!=='photo',id+'의 근거를 design-sources.json에서 하나로 식별할 수 없습니다.')
    const {url,observed}=found[0]
    check(text(evidence)&&observed.includes(evidence),id+'의 evidence가 출처의 observed와 일치하지 않습니다.')
    check(text(reason)&&text(verify),id+'의 판단 이유와 화면 검증 방법이 필요합니다.')
    check(Number.isInteger(weight)&&weight!==0&&Math.abs(weight)<=5,id+'의 가중치는 0을 제외한 -5~5 정수입니다.')
    return {details:{...rule,url,observed},match:condition(rule,axes,candidates)}
  })

  // One step of explicit preference outweighs the entire range of reference scores.
  // A partially evaluated condition (null) can still earn its positive weight.
  const stride=1+criteria.reduce((n,c)=>n+Math.abs(c.weight),0)
  function rank(mix,history){
    let total=history*stride
    for(const {details:{weight},match} of rules){
      const hit=match(mix)
      if(hit===true||(hit===null&&weight>0))total+=weight
    }
    return total
  }
  const mixer=createMixer({
    size:candidates.size,axisCount:axes.size,diversity:diversity.map(k=>axes.get(k)),
    score:(mix,_,history)=>rank(mix,history),rankPrefix:rank
  })
  function report(mixes){
    const results=mixes.map(mix=>{
      check(Array.isArray(mix)&&mix.length===axes.size&&
        Array.from(mix).every(n=>Number.isInteger(n)&&n>=0&&n<candidates.size),'평가할 조합을 확인하세요.')
      const matched=rules.filter(r=>r.match(mix)).map(r=>r.details.id)
      return {mix,points:rank(mix,0),matched}
    })
    return {projectId,goal,diversity,criteria:rules.map(r=>r.details),results}
  }
  return {mixer,report}
}

export function readCriteria(folder,project,references){
  let input
  try{input=readFileSync(join(folder,filename),'utf8').replace(/^\uFEFF/,'')}
  catch(err){
    if(err.code!=='ENOENT')throw err
    if(references.mode!=='reference')return
    throw new Error(filename+' · --brief로 조사 기록을 확인하고 이 프로젝트의 평가 기준을 작성하세요.',{cause:err})
  }
  let spec
  try{spec=JSON.parse(input)}
  catch(err){throw new Error(filename+'의 JSON 형식을 확인하세요.',{cause:err})}
  return compileCriteria(project,references,spec)
}
