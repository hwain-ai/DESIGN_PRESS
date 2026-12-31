import {readProject,readSources,readDesignResearch} from './project.mjs'
import {readCriteria} from './criteria.mjs'
import {loadImages} from './image-first.mjs'
import {featureTable,traitLabels} from './preferences.mjs'
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const shared = fileURLToPath(new URL('../assets/shared/', import.meta.url))
const read = (folder, name) => readFileSync(join(folder, name), 'utf8').replaceAll('\r\n','\n')
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')

function renderImages(folder,destination,project){
  // Keep research in the work folder. Only the five images and their public labels go in the gallery.
  readDesignResearch(folder)
  const {id,title,catalog}=project
  const {imageSet,previews}=loadImages(folder,project,true)
  const js=[
    'const roundProject='+json({id,title,catalog,imageSet})+';',
    'const previews='+json(previews)+';',
    ...['icons.js','feedback.js','image-review.js'].map(name=>read(shared,name))
  ].join('\n')
  writeHTML(destination,js,['studio.css','feedback.css','image-review.css'].map(name=>read(shared,name)))
}

// Only use reviewed local project code. The generated page executes these scripts.
export function render(folder, destination, extraScripts = [], {legacy=false,round=null,project=null} = {}) {
  if (!destination.endsWith('.html') || extraScripts.some(name => !/^[\w-]+\.js$/.test(name))) {
    throw new Error('출력 HTML 경로와 프로젝트 안의 추가 스크립트 파일명을 확인하세요.')
  }
  if(!round&&existsSync(join(folder,'design-project.json')))project??=readProject(folder)
  if(project?.images&&(!round||round.round===1))return renderImages(folder,destination,project)
  const sources=readSources(folder,legacy)
  const references=project?.images?{mode:sources.mode,sources:sources.sources}:sources
  if(!round&&project){
    const criteria=readCriteria(folder,project,references)
    // Project-driven screens use roundProject and the file-handoff UI, even via render.mjs.
    // The bundled packs keep their independent comparison entry points.
    if(criteria&&!references.pack){
      round={round:1}
      if(!extraScripts.length)extraScripts=project.scripts
    }
  }
  const dependencies=[]
  const withFeedback=!!round||references.pack==='chat-apps'
  if(withFeedback){
    project??=readProject(folder)
    const {id,title,catalog,axes,imageSet}=project
    dependencies.push('const roundProject='+json(project.images?{id,title,catalog,axes,imageSet}:project)+';',read(shared,'feedback.js'))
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
  const visualParts=round?.round>1
  // Only project-authored labels may appear on cards. User history stays outside the HTML.
  if(visualParts){
    const features=featureTable(project,sources).map(row=>row.map(cell=>cell.tags.map(id=>traitLabels[id])))
    if(features.some(row=>row.some(cell=>cell.length)))round={...round,features}
  }
  const js = [
    'const designSources='+json(references)+';', ...dependencies, read(shared,'icons.js'),
    ...(round?['const nextRound='+json(round)+';']:[read(shared,'taste.js'),read(shared,'sync.js'),read(shared,'explore.js')]),
    ...extraScripts.map(name=>read(folder,name)), read(folder,'example.js'),
    ...(visualParts?[read(shared,'parts.js'),read(shared,'remember.js')]:[]),
    read(shared,round?'review.js':'studio.js')
  ].join('\n')
  const css=[read(shared,'studio.css'),read(folder,'example.css')]
  if(withFeedback)css.push(read(shared,'feedback.css'))
  if(round)css.push(read(shared,'review.css'))
  if(visualParts)css.push(read(shared,'parts.css'))
  writeHTML(destination,js,css)
}

function writeHTML(destination,js,css){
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
