import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readProject} from '../skills/design-studio/scripts/project.mjs'
import {loadImages,bindImages} from '../skills/design-studio/scripts/image-first.mjs'
import {createRounds} from '../skills/design-studio/scripts/rounds.mjs'

const example=fileURLToPath(new URL('../examples/image-chat/',import.meta.url))
const cli=fileURLToPath(new URL('../scripts/next-round.mjs',import.meta.url))
const manifest=JSON.parse(readFileSync(join(example,'design-project.json')))
function setup(t){
  const parent=realpathSync(tmpdir())
  const dir=mkdtempSync(join(parent,'dp-images-'))
  t.after(()=>{
    assert.equal(dirname(realpathSync(dir)),parent)
    rmSync(dir,{recursive:true,force:true})
  })
  const run=(...args)=>spawnSync(process.execPath,[cli,'--project',dir,...args],{cwd:dir,encoding:'utf8'})
  const save=(name,data)=>writeFileSync(join(dir,name),JSON.stringify(data))
  const config=(fields={})=>save('design-project.json',{...manifest,...fields})
  const load=()=>readProject(dir)
  mkdirSync(join(dir,'images'))
  for(const {image} of manifest.catalog)copyFileSync(join(example,'images',image),join(dir,'images',image))
  config()
  const imageSet=loadImages(dir,load()).imageSet
  const choice=n=>({...load().catalog[n],number:n+1,comment:'Private note '+n})
  const selection={format:'design-press-selection-v1',projectId:manifest.id,round:1,imageSet,
    reviewId:'0b722da7-0452-482b-bdf3-3978d7c718a0',comment:'Private message',shortlist:[4,0,2].map(choice)}
  save('pick.json',selection)
  return {dir,run,save,config,load,selection,choice}
}

const source={name:'Verified layout',kind:'rule',url:'https://example.com/layout',via:['docs'],
  observed:'Private observation about navigation',usage:'Private design direction'}

test('research can be checked before a project or images exist, and the gallery requires it',t=>{
  const {dir,run,save}=setup(t)
  const before=join(dir,'research only')
  mkdirSync(before)
  writeFileSync(join(before,'design-sources.json'),JSON.stringify({mode:'reference',sources:[source]}))
  const check=spawnSync(process.execPath,[cli,'--project',before,'--check-sources'],{cwd:dir,encoding:'utf8'})
  assert.equal(check.status,0,check.stderr)
  assert.deepEqual(JSON.parse(check.stdout).sources,[source.name])
  assert.doesNotMatch(check.stdout,/Private/)
  assert.match(run('--start','images.html').stderr,/design-sources/)
  for(const data of [{mode:'original',requestedByUser:true,reason:'fixture'},
      ...[{kind:'photo'},{via:[]},{observed:''},{usage:''}].map(diff=>({mode:'reference',sources:[{...source,...diff}]}))]){
    save('design-sources.json',data)
    assert.notEqual(run('--check-sources').status,0)
    assert.notEqual(run('--start','images.html').status,0)
  }
  assert.ok(!existsSync(join(dir,'images.html')))
  assert.equal(run('--brief','pick.json').status,0,'previous selections can still open the original images')
})

test('the opening gallery never executes product scripts or exposes research or scoring data',t=>{
  const {dir,run,config,save}=setup(t)
  config({scripts:['unavailable.js'],title:'Demo </script><script>alert(9)</script>'})
  writeFileSync(join(dir,'example.js'),'throw Error("must never run")')
  save('design-sources.json',{mode:'reference',sources:[source]})
  writeFileSync(join(dir,'design-criteria.json'),'broken')
  assert.notEqual(run('--check-sources','--start','images.html').status,0)
  assert.notEqual(run('--check-sources','--brief').status,0)
  assert.notEqual(run('--check-sources','pick.json').status,0)
  const result=run('--start','images.html')
  assert.equal(result.status,0,result.stderr)
  const html=readFileSync(join(dir,'images.html'),'utf8')
  assert.equal(html.match(/data:image\/png;base64,/g).length,5)
  assert.ok(!html.includes(manifest.brief))
  assert.doesNotMatch(html,/must never run|<script>alert|gallery\.png|designSources|nextRound|unavailable\.js|Private observation|Private design direction/)
  assert.match(run('--start','images.html').stderr,/기존 파일/)
  assert.match(run('--brief').stderr,/선택 파일/)
})

test('rejects missing, invalid, repeated and non-local images',t=>{
  const {dir,load,config}=setup(t)
  const {catalog}=manifest
  for(const list of [catalog.slice(0,4),[...catalog,{...catalog[0],id:'six'}]]){
    config({catalog:list})
    assert.throws(load,/다섯 장/)
  }
  for(const image of ['../travel.png','C:\\image.png','a.svg','https://example.com/a.png']){
    config({catalog:[{...catalog[0],image},...catalog.slice(1)]})
    assert.throws(load,/파일명/)
  }
  config({catalog:[{...catalog[0],image:'missing.jpg'},...catalog.slice(1)]})
  assert.throws(()=>loadImages(dir,load()),/없거나 링크/)
  config()
  const first=join(dir,'images',catalog[0].image)
  writeFileSync(first,'no pixels')
  assert.throws(()=>loadImages(dir,load()),/이미지 형식/)
  copyFileSync(join(dir,'images',catalog[1].image),first)
  assert.throws(()=>loadImages(dir,load()),/중복 이미지/)
})

test('the handoff uses three local originals in pick order and never reads input paths or outputs notes',t=>{
  const {dir,run,save,selection,config,load}=setup(t)
  selection.shortlist[0].file='../../never-open.png'
  save('user.json',selection)
  const result=run('--brief','user.json')
  assert.equal(result.status,0,result.stderr)
  assert.doesNotMatch(result.stdout,/never-open|Private|base64|suggestions|inbox\.png|focus\.png/)
  const handoff=JSON.parse(result.stdout)
  assert.equal(handoff.imageSet,selection.imageSet)
  assert.deepEqual(handoff.selectedImages.map(i=>i.file),['images/map.png','images/gallery.png','images/canvas.png'])
  assert.deepEqual(JSON.parse(run('pick.json').stdout),handoff)
  for(const fields of [{projectId:'unrelated'},{imageSet:''},{shortlist:selection.shortlist.slice(1)},
      {shortlist:selection.shortlist.map(()=>selection.shortlist[0])},{round:2},{decisions:[]}]){
    save('bad.json',{...selection,...fields})
    assert.equal(run('--brief','bad.json').status,1)
  }
  config({axes:[{id:'surface',title:'표면'}]})
  assert.equal(loadImages(dir,load()).imageSet,selection.imageSet)
  assert.match(run('pick.json').stderr,/design-sources/)
  config({brief:'다른 요청'})
  assert.match(run('pick.json').stderr,/이미지 세트/)
  config({imageFirst:false,axes:[{id:'surface',title:'표면'}]})
  assert.match(run('pick.json').stderr,/이미지 비교를 시작한 프로젝트/)
  config()
  const {catalog}=manifest
  for(const [a,b] of [[0,1],[1,0]])copyFileSync(join(example,'images',catalog[a].image),join(dir,'images',catalog[b].image))
  assert.match(run('pick.json').stderr,/이미지 세트/)
})

test('all ten shortlists lead only to their own images and a source for every axis',t=>{
  const {load,selection,choice}=setup(t)
  const project=load()
  project.axes=['layout','type','navigation','actions'].map(id=>({id,title:id}))
  const {imageSet}=selection
  const {prepare}=createRounds(project)
  let count=0
  for(let a=0;a<3;a++)for(let b=a+1;b<4;b++)for(let c=b+1;c<5;c++){
    const shortlist=[b,c,a].map(choice)
    const links=Object.fromEntries(shortlist.map(({id})=>[id,Object.fromEntries(project.axes.map(
      axis=>[axis.id,{take:id+' '+axis.id,source:'Test component'}]))]))
    const references={mode:'reference',imageSet,sources:[{name:'Test component',kind:'adapted'}],imageLinks:links}
    const bind=()=>bindImages(project,imageSet,shortlist,references)
    const {suggestions}=prepare({...selection,shortlist})
    const assemblies=bind()(suggestions)
    for(const [index,mix] of suggestions.entries()){
      assert.deepEqual([...new Set(mix)].sort(),[a,b,c])
      assert.deepEqual(assemblies[index].map(row=>row.take),mix.map((n,i)=>project.catalog[n].id+' '+project.axes[i].id))
    }
    const [first]=shortlist
    links[first.id].layout.source='Missing'
    assert.throws(bind,/출처/)
    links[first.id].layout.source='Test component'
    references.sources[0].kind='photo'
    assert.throws(bind,/출처/)
    references.sources[0].kind='rule'
    delete links[first.id].layout
    assert.throws(bind,/비교 항목/)
    delete links[first.id]
    assert.throws(bind,/imageLinks/)
    references.imageSet='stale'
    assert.throws(bind,/imageSet/)
    count++
  }
  assert.equal(count,10)
})
