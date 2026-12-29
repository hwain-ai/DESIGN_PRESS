import {readProject} from './project.mjs'
import {mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const shared = fileURLToPath(new URL('../assets/shared/', import.meta.url))
const read = (folder, name) => readFileSync(join(folder, name), 'utf8').replaceAll('\r\n','\n')

// Only use reviewed local project code. The generated page executes these scripts.
function proof(folder,legacy){
  let data
  try{data=JSON.parse(read(folder,'design-sources.json'))}
  catch(err){throw new Error('design-sources.json을 준비하세요. 확인한 예제와 적용 방법이 필요합니다.',{cause:err})}
  if(legacy&&data.mode==='legacy'&&data.reason?.trim())return data
  if(data.mode==='original'&&data.requestedByUser===true&&data.reason?.trim())return data
  if(data.mode!=='reference'||!Array.isArray(data.sources)||!data.sources.length){
    throw new Error('공식 예제를 확인하고 design-sources.json에 출처와 적용 근거를 기록하세요.')
  }
  for(const source of data.sources){
    if(!source.name?.trim() || !source.observed?.trim() || !source.usage?.trim() ||
       !['component','adapted','rule','photo'].includes(source.kind) || !/^https:\/\//.test(source.url) ||
       !Array.isArray(source.via)||!source.via.length||!source.via.every(m=>['cli','mcp','skill','docs','source'].includes(m))){
      throw new Error('출처 이름, HTTPS 주소, 확인 방법, 관찰·적용 내용과 사용 유형을 확인하세요.')
    }
  }
  return data
}

export function render(folder, destination, extraScripts = [], {legacy=false,round=null,project=null} = {}) {
  if (!destination.endsWith('.html') || extraScripts.some(name => !/^[\w-]+\.js$/.test(name))) {
    throw new Error('출력 HTML 경로와 프로젝트 안의 추가 스크립트 파일명을 확인하세요.')
  }
  const references=proof(folder,legacy)
  const dependencies=[]
  const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')
  const withFeedback=!!round||references.pack==='chat-apps'
  if(withFeedback){
    project??=readProject(folder)
    dependencies.push('const roundProject='+json(project)+';',read(shared,'feedback.js'))
  }
  if (references.pack==='coss-composer'){
    for (const [name,file] of [['componentJS','vendor.js'],['componentCSS','vendor.css']]) {
      dependencies.push('const '+name+'='+JSON.stringify(read(folder,'vendor-build/dist/'+file)).replaceAll('<','\\u003c')+';')
    }
  }
  if (references.pack==='chat-apps'){
    const photos={}
    for(const name of ['woljeongri','seongsan','bijarim']){
      photos[name]='data:image/jpeg;base64,'+readFileSync(join(folder,'media',name+'.jpg')).toString('base64')
    }
    dependencies.push('const photos='+JSON.stringify(photos)+';',read(folder,'vendor/feather.js'))
    for(const [name,file] of [['chatBundle','vendor.js'],['chatSkin','vendor.css']]){
      dependencies.push('const '+name+'='+JSON.stringify(read(folder,'chat-vendor/dist/'+file)).replaceAll('<','\\u003c')+';')
    }
  }
  const js = [
    'const designSources='+json(references)+';', ...dependencies, read(shared,'icons.js'),
    ...(round?['const nextRound='+json(round)+';']:[read(shared,'taste.js'),read(shared,'sync.js'),read(shared,'explore.js')]),
    ...extraScripts.map(name=>read(folder,name)), read(folder,'example.js'),
    read(shared,round?'review.js':'studio.js')
  ].join('\n')
  const css=[read(shared,'studio.css'),read(folder,'example.css')]
  if(withFeedback)css.push(read(shared,'feedback.css'))
  if(round)css.push(read(shared,'review.css'))
  if (/<\/script\b/i.test(js) || /<\/style\b/i.test(css.join('\n'))) throw new Error('닫는 태그를 소스 코드에서 이스케이프하세요.')
  const html = read(shared, 'layout.html')
    .replace('/*STYLE*/', () => css.join('\n'))
    .replace('/*SCRIPT*/', () => js)
  mkdirSync(dirname(destination), {recursive:true})
  writeFileSync(destination + '.tmp', html)
  renameSync(destination + '.tmp', destination)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , folder, target, ...extras] = process.argv
  if (!folder || !target) throw new Error('node render.mjs <예제 폴더> <출력.html> [추가.js ...]')
  render(resolve(folder), resolve(target), extras)
}
