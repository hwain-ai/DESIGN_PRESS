// Run after the user transfers a selection. No browser storage, cloud or model access.
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {prepare,readFeedback} from '../examples/chat-apps/rounds.mjs'
import {render} from '../skills/design-studio/scripts/render.mjs'

const folder=fileURLToPath(new URL('../examples/chat-apps/',import.meta.url))
const read=name=>JSON.parse(readFileSync(name,'utf8').replace(/^\uFEFF/,''))
try{
  const args=process.argv.slice(2)
  if(![1,3].includes(args.length))throw Error('node scripts/next-round.mjs 선택파일.json [제안3개.json 출력.html]')
  const data=read(args[0])
  if(data?.format==='design-press-feedback-v1'){
    if(args.length!==1)throw Error('거절한 후보를 그대로 조합할 수 없습니다. 취향 답변을 확인하고 새 시안을 설계하세요.')
    console.log(JSON.stringify(readFeedback(data),null,2))
  }else if(args.length===1){
    const info=prepare(data)
    console.log(JSON.stringify({...info,order:['layout','navigation','palette','type','answer','composer'],
      index:'시안 번호에서 1을 뺀 값입니다. 이 목록은 검토용이며 아직 어떤 시안도 만들지 않았습니다.'},null,2))
  }else{
    const proposals=read(args[1])
    if(!Array.isArray(proposals))throw Error('제안 파일에는 세 시안을 배열로 넣으세요.')
    const round=prepare(data,proposals)
    round.locks=(data.decisions||[]).filter(d=>d.locked).map(d=>d.id)
    const target=resolve(args[2])
    if(existsSync(target))throw Error('기존 파일을 보호하려면 새 출력 이름을 사용하세요.')
    render(folder,target,['screens.js'],{round})
    console.log(round.round+'차 비교 화면 생성 · '+target)
  }
}catch(err){
  console.error(err instanceof SyntaxError?'JSON 파일 형식을 확인하세요.':err.message)
  process.exitCode=1
}
