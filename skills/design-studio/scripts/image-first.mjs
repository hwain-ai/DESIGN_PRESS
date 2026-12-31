import {createHash} from 'node:crypto'
import {lstatSync,readFileSync} from 'node:fs'
import {join} from 'node:path'

const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
function matchesFormat(bytes,format){
  if(format==='png')return bytes.length>32&&bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&bytes.toString('ascii',12,16)==='IHDR'
  if(format==='jpeg')return bytes.length>4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255
  return bytes.length>16&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'
}

// Only a trusted local project supplies filenames. The return file identifies a set, never a path.
export function loadImages(folder,project,embed=false){
  const dir=join(folder,'images')
  if(!lstatSync(dir,{throwIfNoEntry:false})?.isDirectory())throw Error('images 폴더에 원본 5장을 준비하세요. 연결된 폴더는 사용할 수 없습니다.')
  const hashes=new Set(),previews=[]
  for(const {file,alt} of project.images){
    const path=join(dir,file)
    if(!lstatSync(path,{throwIfNoEntry:false})?.isFile())throw Error('원본 이미지가 없거나 링크입니다. '+file)
    const bytes=readFileSync(path)
    const format=file.split('.').pop().toLowerCase().replace(/^jpg$/,'jpeg')
    if(!matchesFormat(bytes,format))throw Error('파일의 이미지 형식과 확장자를 확인하세요. '+file)
    const hash=digest(bytes)
    if(hashes.has(hash))throw Error('중복 이미지가 있습니다. 서로 다른 5장을 준비하세요.')
    hashes.add(hash)
    if(embed)previews.push({alt,url:'data:image/'+format+';base64,'+bytes.toString('base64')})
  }
  // Axes and component code are added after the person chooses, so they do not invalidate a selection.
  const imageSet=digest(JSON.stringify([project.id,project.title,project.brief,project.catalog,project.images,[...hashes]]))
  return {imageSet,previews}
}

export function imageBrief(project,imageSet,shortlist){
  return {
    projectId:project.id,title:project.title,imageSet,
    selectedImages:shortlist.map(item=>({...item,file:'images/'+project.images[item.number-1].file})),
    referenceGuides:['../design-reference/references/design-references.md','../design-reference/references/coss-prompt-kit.md','references/image-first.md','references/criteria.md'],
    next:'선택한 원본 3장을 직접 열고 선택 파일의 의견을 읽으세요. 등록된 자료에서 실제 구현을 확인한 뒤 axes, design-sources.json의 imageSet과 imageLinks, design-criteria.json을 작성하세요.'
  }
}

// Every element in every proposed mix must point to a chosen image and an observed source.
export function bindImages(project,imageSet,shortlist,references){
  const {imageLinks:links,sources}=references
  if(references.mode!=='reference'||references.imageSet!==imageSet)throw Error('design-sources.json에 이번 imageSet과 조사한 레퍼런스를 기록하세요.')
  const exact=(obj,items)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&
    Object.keys(obj).length===items.length&&items.every(({id})=>Object.hasOwn(obj,id))
  if(!exact(links,shortlist))throw Error('imageLinks에는 선택한 이미지 3장만 연결하세요.')
  for(const {id} of shortlist){
    if(!exact(links[id],project.axes))throw Error(id+'의 모든 비교 항목에 이미지에서 가져올 부분과 출처를 연결하세요.')
    for(const {id:axis} of project.axes){
      const link=links[id][axis]
      const found=sources.filter(s=>s.name===link?.source)
      if(typeof link?.take!=='string'||!link.take.trim()||found.length!==1||found[0].kind==='photo'){
        throw Error(id+'.'+axis+'에 원본에서 가져올 특징(take)과 확인한 출처(source)가 필요합니다.')
      }
    }
  }
  return mixes=>mixes.map(mix=>mix.map((n,i)=>{
    const image=project.catalog[n].id,axis=project.axes[i].id
    const {take,source}=links[image][axis]
    return {axis,image,take,source}
  }))
}
