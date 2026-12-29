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
  return {id:data.id,title:data.title,catalog:items('catalog',3),axes:items('axes',1),scripts}
}
