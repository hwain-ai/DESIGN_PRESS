import {existsSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {readProject} from './project.mjs'
import {createRounds} from './rounds.mjs'
import {render} from './render.mjs'

const usage='node next-round.mjs [--project 폴더] (--start 출력.html | 선택파일.json [제안3개.json 출력.html])'
const read=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const configName='design-project.json'

// Resolve only operator-selected folders or registered examples, never a path from an uploaded file.
export async function run(args,examples=new Map()){
  const {values,positionals}=parseArgs({args,allowPositionals:true,options:{
    project:{type:'string'},start:{type:'string'},help:{type:'boolean',short:'h'}
  }})
  if(values.help){console.log(usage);return}
  const first=values.start!==undefined
  const valid=first?values.start&&positionals.length===0:[1,3].includes(positionals.length)
  if(!valid||values.project==='')throw Error(usage)
  const [input,proposalPath,output]=positionals
  const data=first?null:read(input)
  const local=values.project??(existsSync(configName)?'.':undefined)
  const preset=examples.get(data?.projectId)
  if(!local&&!preset)throw Error('프로젝트를 찾지 못했습니다. --project 로 검토한 프로젝트 폴더를 지정하세요.')
  const folder=resolve(local??preset.folder)
  const project=readProject(folder)
  const registered=examples.get(project.id)
  const sameFolder=registered&&folder===resolve(registered.folder)
  const mixer=sameFolder?await registered.loadMixer?.():undefined
  const {prepare,readFeedback}=createRounds(project,mixer)

  function write(name,round){
    const target=resolve(name)
    if(existsSync(target))throw Error('기존 파일을 보호하려면 새 출력 이름을 사용하세요.')
    render(folder,target,project.scripts,{round,project,legacy:registered?.legacy===true})
    console.log(round.round+'차 비교 화면 생성 · '+target)
  }
  if(first)return write(values.start,{round:1})
  if(data?.format==='design-press-feedback-v1'){
    if(proposalPath)throw Error('거절한 후보를 그대로 조합할 수 없습니다. 취향 답변을 확인하고 새 시안을 설계하세요.')
    console.log(JSON.stringify(readFeedback(data),null,2))
    return
  }
  if(!proposalPath){
    const info=prepare(data)
    console.log(JSON.stringify({...info,order:project.axes.map(a=>a.id),
      index:'시안 번호에서 1을 뺀 값입니다. 이 목록은 검토용이며 아직 어떤 시안도 만들지 않았습니다.'},null,2))
    return
  }
  const proposals=read(proposalPath)
  if(!Array.isArray(proposals))throw Error('제안 파일에는 세 시안을 배열로 넣으세요.')
  const round=prepare(data,proposals)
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
