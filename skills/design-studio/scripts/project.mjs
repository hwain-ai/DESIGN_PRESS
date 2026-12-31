import {readFileSync} from 'node:fs'
import {join} from 'node:path'

export const validId = id => typeof id==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(id)
const label = value => typeof value==='string' && value.trim() && value.length<=120

// Only the project directory chosen by the caller supplies executable browser code.
// Selection files contain data and never control file paths or module imports.
export function readProject(folder){
  const file=join(folder,'design-project.json')
  let data
  try {data=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))}
  catch(err){throw new Error('프로젝트 설정을 읽을 수 없습니다. '+file,{cause:err})}
  if(!validId(data?.id)||!label(data.title))throw Error('프로젝트 id와 title을 확인하세요.')
  const items=(key,min)=>{
    const entries=data[key]
    if(!Array.isArray(entries)||entries.length<min||
      entries.some(e=>!validId(e?.id)||!label(e.title))||
      new Set(entries.map(e=>e.id)).size!==entries.length){
      throw Error(key+'에 서로 다른 id와 제목(title)을 가진 항목이 '+min+'개 이상 필요합니다.')
    }
    return entries.map(({id,title})=>({id,title}))
  }
  const scripts=data.scripts??[]
  if(!Array.isArray(scripts)||scripts.some(s=>typeof s!=='string'||!/^[-\w]+\.js$/.test(s)||s==='example.js')||
    new Set(scripts).size!==scripts.length)throw Error('scripts에는 로컬 보조 스크립트 파일명만 허용합니다.')
  if(data.imageFirst!==undefined&&typeof data.imageFirst!=='boolean')throw Error('imageFirst에는 true 또는 false만 사용하세요.')
  const catalog=items('catalog',3)
  const axes=data.imageFirst&&data.axes===undefined?[]:items('axes',1)
  const project={id:data.id,title:data.title,catalog,axes,scripts}
  if(data.imageFirst){
    if(catalog.length!==5)throw Error('첫 비교에는 이미지 다섯 장이 필요합니다.')
    if(data.brief!==undefined&&typeof data.brief!=='string')throw Error('brief에 요청 내용을 문자열로 적어 주세요.')
    project.brief=data.brief??''
    project.images=data.catalog.map(({image,alt,title})=>{
      if(typeof image!=='string'||!/^[-\w]+\.(png|jpe?g|webp)$/i.test(image))throw Error('images 폴더의 PNG, JPEG, WebP 파일명만 사용하세요.')
      return {file:image,alt:label(alt)?alt:title}
    })
  }
  return project
}

export function readSources(folder,legacy=false){
  let data
  try{data=JSON.parse(readFileSync(join(folder,'design-sources.json'),'utf8').replace(/^\uFEFF/,''))}
  catch(err){throw new Error('design-sources.json을 준비하세요. 확인한 예제와 적용 방법이 필요합니다.',{cause:err})}
  const filled=s=>typeof s==='string'&&s.trim()
  if(legacy&&data?.mode==='legacy'&&filled(data.reason))return data
  if(data?.mode==='original'&&data.requestedByUser===true&&filled(data.reason))return data
  if(data?.mode!=='reference'||!Array.isArray(data.sources)||!data.sources.length){
    throw new Error('공식 예제를 확인하고 design-sources.json에 출처와 적용 근거를 기록하세요.')
  }
  for(const source of data.sources){
    if(!filled(source?.name)||!filled(source.observed)||!filled(source.usage)||
       !['component','adapted','rule','photo'].includes(source.kind)||!filled(source.url)||!/^https:\/\//.test(source.url)||
       !Array.isArray(source.via)||!source.via.length||!source.via.every(m=>['cli','mcp','skill','docs','source'].includes(m))){
      throw new Error('출처 이름, HTTPS 주소, 확인 방법, 관찰·적용 내용과 사용 유형을 확인하세요.')
    }
  }
  return data
}

// This check also runs before images, project IDs or scoring criteria exist.
export function readDesignResearch(folder){
  const record=readSources(folder)
  const sources=record.mode==='reference'?record.sources.filter(item=>item.kind!=='photo'):[]
  if(!sources.length)throw Error('design-sources.json에 화면 구성이나 동작을 조사한 자료와 적용할 내용을 적으세요. 사진만으로는 부족합니다.')
  return sources
}
