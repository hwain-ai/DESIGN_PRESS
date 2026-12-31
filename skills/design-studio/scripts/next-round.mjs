import {existsSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {readProject,readSources,readDesignResearch} from './project.mjs'
import {readCriteria} from './criteria.mjs'
import {createRounds,readSelection} from './rounds.mjs'
import {loadImages,imageBrief,bindImages} from './image-first.mjs'
import {roundMemory,tasteSummary,traitLabels,forgetMemory} from './preferences.mjs'
import {render} from './render.mjs'

const usage='node next-round.mjs [--project 폴더] [--no-taste] (--preferences | --record-preferences 선택파일.json | --check-sources | --brief [선택파일.json] | --start 출력.html | 선택파일.json [제안3개.json 출력.html]) 또는 node next-round.mjs --forget-preferences'
const read=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const configName='design-project.json'
const print=value=>console.log(JSON.stringify(value,null,2))

// The installer records the allowed opening screen next to this script, outside user projects.
// Repository examples and existing selection files keep their original format.
function checkFirstRound(project){
  const file=new URL('./first-round.txt',import.meta.url)
  if(!existsSync(file))return
  const format=readFileSync(file,'utf8').trim()
  if(format==='images'){
    if(!project.images)throw Error('전체 화면 이미지 5장이 필요합니다. imageFirst를 true로 설정하세요.')
  }else if(format==='screens'){
    if(project.images||project.catalog.length!==10)throw Error('코드로 만든 전체 화면 시안 10개가 필요합니다. imageFirst를 생략하세요.')
  }else throw Error('설치한 스킬의 첫 비교 설정을 확인하세요.')
}

// Resolve only operator-selected folders or registered examples, never a path from an uploaded file.
export async function run(args,examples=new Map()){
  const {values,positionals}=parseArgs({args,allowPositionals:true,options:{
    project:{type:'string'},'check-sources':{type:'boolean'},brief:{type:'boolean'},start:{type:'string'},help:{type:'boolean',short:'h'},
    preferences:{type:'boolean'},'no-taste':{type:'boolean'},'forget-preferences':{type:'boolean'},'record-preferences':{type:'boolean'}
  }})
  if(values.help){console.log(usage);return}
  const first=values.start!==undefined
  const disabled=!!values['no-taste']
  const recordOnly=values['record-preferences']
  if(recordOnly&&(disabled||first||values.preferences||values.brief||values['check-sources']||positionals.length!==1))throw Error(usage)
  if(values['forget-preferences']){
    if(args.length!==1)throw Error(usage)
    forgetMemory()
    print({cleared:true})
    return
  }
  function personal(summary){
    if(disabled)return {}
    const preferences=summary??tasteSummary()
    return preferences.rounds?{preferences}:{}
  }
  if(values.preferences){
    if(values.brief||first||positionals.length||values['check-sources'])throw Error(usage)
    print({preferences:disabled?null:tasteSummary(),traits:traitLabels})
    return
  }
  if(values['check-sources']){
    if(values.brief||first||positionals.length||values.project==='')throw Error(usage)
    const sources=readDesignResearch(resolve(values.project??'.'))
    print({sources:sources.map(s=>s.name),...personal()})
    return
  }
  const valid=values.brief?!first&&positionals.length<=1:
    first?values.start&&positionals.length===0:[1,3].includes(positionals.length)
  if(!valid||values.project==='')throw Error(usage)
  const [input,proposalPath,output]=positionals
  const data=input?read(input):null
  if(recordOnly&&(data?.format!=='design-press-selection-v1'||!(data.round>1)))throw Error('두 번째 비교부터의 선택 파일이 필요합니다.')
  const local=values.project??(existsSync(configName)?'.':undefined)
  const preset=examples.get(data?.projectId)
  if(!local&&!preset)throw Error('프로젝트를 찾지 못했습니다. --project 로 검토한 프로젝트 폴더를 지정하세요.')
  const folder=resolve(local??preset.folder)
  const project=readProject(folder)
  if(first)checkFirstRound(project)
  const legacy=examples.get(project.id)?.legacy===true
  const order=project.axes.map(a=>a.id)
  let shortlist,assembly,evaluation,memory
  if(project.images){
    if(first)return write(values.start,{round:1})
    if(!data)throw Error('이미지 5장을 먼저 보여 주고 사용자가 저장한 선택 파일을 --brief 뒤에 지정하세요.')
    project.imageSet=loadImages(folder,project).imageSet
    if(data.imageSet!==project.imageSet)throw Error('선택 파일과 원본 이미지 세트가 다릅니다. 처음 비교한 프로젝트와 원본 5장을 확인하세요.')
    if(data.round!==1&&!order.length)throw Error('후속 비교에는 선택한 이미지로 정한 비교 항목이 필요합니다.')
  }else{
    if(data?.imageSet!==undefined)throw Error('이미지 비교를 시작한 프로젝트 폴더를 지정하세요.')
    if(values.brief&&input)throw Error(usage)
  }
  if(data?.format==='design-press-feedback-v1'){
    if(proposalPath)throw Error('거절한 후보를 그대로 조합할 수 없습니다. 취향 답변을 확인하고 새 시안을 설계하세요.')
    const feedback=createRounds(project).readFeedback(data)
    const memory=roundMemory(project,{},data,{disabled})
    memory.capture()
    memory.save()
    print({...feedback,...personal(memory.summary())})
    return
  }
  if(project.images){
    shortlist=readSelection(data,project).shortlist
    if(values.brief||(!order.length&&!proposalPath)){
      print({...imageBrief(project,project.imageSet,shortlist),...personal()})
      return
    }
    if(!order.length)throw Error('--brief 선택파일.json으로 원본을 확인하고 비교 항목을 정하세요.')
  }
  const references=readSources(folder,legacy)
  if(project.images)assembly=bindImages(project,project.imageSet,shortlist,references)
  if(values.brief){
    const sources=references.mode==='reference'?references.sources.filter(s=>s.kind!=='photo'):[]
    if(!sources.length)throw Error('평가 기준을 만들려면 동작이나 원칙을 조사한 자료가 필요합니다.')
    print({projectId:project.id,title:project.title,axes:project.axes,catalog:project.catalog,sources,...personal(),
      next:'프로젝트 목적과 관찰한 근거로 design-criteria.json을 작성하세요. design-sources.json의 traits에는 후보와 항목별로 실제 확인한 공통 특징 ID를 기록하세요.'})
    return
  }
  if(!first)memory=roundMemory(project,references,data,{disabled})
  if(recordOnly){
    createRounds(project,undefined,memory).record(data)
    memory.save()
    print({preferences:memory.summary()})
    return
  }
  evaluation=readCriteria(folder,project,references)
  const {prepare}=createRounds(project,evaluation?.mixer,memory)

  function write(name,round){
    const target=resolve(name)
    if(existsSync(target))throw Error('기존 파일을 보호하려면 새 출력 이름을 사용하세요.')
    // Reports stay with the agent. Never put scoring rules or notes in the HTML.
    const report=evaluation?.report(first?project.catalog.map((_,n)=>order.map(()=>n)):round.variants.map(v=>v.mix))
    render(folder,target,project.scripts,{round,project,legacy})
    memory?.save()
    if(report)print({round:round.round,output:target,order,evaluation:report,assembly:assembly?.(round.variants.map(v=>v.mix))})
    else console.log(round.round+'차 비교 화면 생성 · '+target)
  }
  if(first)return write(values.start,{round:1})
  if(!proposalPath){
    const info=prepare(data)
    memory.save()
    print({...info,order,...personal(memory.summary()),evaluation:evaluation?.report(info.suggestions),assembly:assembly?.(info.suggestions),
      index:'시안 번호에서 1을 뺀 값입니다. 이 목록은 검토용이며 아직 어떤 시안도 만들지 않았습니다.'})
    return
  }
  const proposals=read(proposalPath)
  if(!Array.isArray(proposals))throw Error('제안 파일에는 세 시안을 배열로 넣으세요.')
  const round=prepare(data,proposals)
  if(data.learning?.enabled&&!disabled)round.remember=true
  round.locks=(data.decisions||[]).filter(d=>d.locked).map(d=>d.id)
  write(output,round)
}

export async function main(examples){
  try{await run(process.argv.slice(2),examples)}
  catch(err){
    console.error(err instanceof SyntaxError?'JSON 파일 형식을 확인하세요.':err.message)
    process.exitCode=1
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main()
