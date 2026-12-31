import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createRounds} from '../skills/design-studio/scripts/rounds.mjs'
import {roundMemory,readMemory,forgetMemory} from '../skills/design-studio/scripts/preferences.mjs'

function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'dp-pref-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'private','preferences.json')
  const project={id:'one',axes:['layout','palette','input'].map(id=>({id,title:id})),
    catalog:['a','b','c'].map(id=>({id,title:'Demo '+id}))}
  const references={traits:{a:{layout:['compact'],palette:['warm']},b:{layout:['airy'],palette:['cool']},c:{layout:['split'],palette:['neutral']}}}
  const first={format:'design-press-selection-v1',reviewId:randomUUID(),projectId:'one',round:1,comment:'do not save',
    shortlist:project.catalog.map((item,i)=>({...item,number:i+1,comment:'user secret'}))}
  const next={...first,round:2,choice:0,previous:[[1,0,2],[0,2,1],[2,1,0]].map((mix,i)=>({title:'Option '+i,why:'Compare',mix,comment:'sensitive'})),
    decisions:project.axes.map(({id})=>({id,choice:0,locked:false,comment:'private'})),
    learning:{enabled:true,updatedAt:'2026-01-01T00:00:00.000Z',
      axes:project.axes.map(({id},i)=>({id,include:i===0,avoid:i===0?[1]:[]}))}}
  function process(data,proj=project,refs=references,disabled=false){
    const memory=roundMemory(proj,refs,data,{file,disabled})
    const result=createRounds(proj,undefined,memory).prepare(data)
    memory.save()
    return {result,summary:memory.summary()}
  }
  return {dir,file,project,references,first,next,process}
}

test('shortlisting alone learns nothing, a returned choice changes a fresh session and the current choice still wins',t=>{
  const {dir,file,first,next,process}=fixture(t)
  const initial=process(first).result.suggestions
  assert.equal(initial[0][0],0)
  assert.deepEqual(readdirSync(dir),[])
  const a=process(next)
  assert.equal(a.summary.rounds,1)
  assert.equal(a.summary.prefer[0].id,'airy')
  assert.equal(a.summary.avoid[0].id,'compact')
  assert.ok(!a.summary.prefer.some(s=>s.id==='warm'))
  assert.equal(process(first).result.suggestions[0][0],1)
  assert.deepEqual(process(first,undefined,undefined,true).result.suggestions,initial)
  const now=structuredClone(next)
  delete now.learning
  now.decisions[0].choice=1
  assert.equal(process(now).result.suggestions[0][0],0)
  now.decisions[0].locked=true
  assert.ok(process(now).result.suggestions.every(m=>m[0]===0))
  const raw=readFileSync(file,'utf8')
  for(const s of ['user secret','do not save','sensitive','private','Option','Demo','shortlist',next.reviewId])assert.ok(!raw.includes(s),s)
})

test('a repeated file is counted once, revisions replace it, separate rounds accumulate, opt-out retracts only its round',t=>{
  const {file,process,next}=fixture(t)
  process(next)
  const old=readFileSync(file,'utf8')
  process(next)
  assert.equal(readFileSync(file,'utf8'),old)
  const later=structuredClone(next)
  later.round=3
  const total=process(later).summary
  assert.equal(total.rounds,2)
  assert.equal(total.prefer[0].score,2)
  const edit=structuredClone(next)
  edit.learning.updatedAt='2026-01-02T00:00:00.000Z'
  edit.decisions[0].choice=2
  assert.equal(process(edit).summary.prefer.find(v=>v.id==='airy').score,1)
  assert.equal(process(next).summary.prefer.find(v=>v.id==='airy').score,1)
  edit.learning={enabled:false,updatedAt:'2026-01-03T00:00:00.000Z',axes:[]}
  assert.equal(process(edit).summary.rounds,1)
  assert.equal(process(next).summary.rounds,1)
  forgetMemory(file)
  assert.equal(readMemory(file).length,0)
})

test('only stable common tags follow a changed project, axis and source order',t=>{
  const {first,next,project,process}=fixture(t)
  process(next)
  const other={...project,id:'other',axes:[{id:'navigation'},...project.axes.slice(1)]}
  const reply={...first,projectId:'other'}
  assert.equal(process(reply,other,{}).result.suggestions[0][0],0)
  const remapped={traits:{c:{navigation:['airy']}}}
  assert.equal(process(reply,other,remapped).result.suggestions[0][0],2)
  const sameId={...project,imageSet:'new-set'}
  assert.equal(process(first,sameId,{imageLinks:{c:{layout:{traits:['airy']}}}}).result.suggestions[0][0],2)
})

test('invalid learning data and invalid selections cannot update history',t=>{
  const {file,process,next,project}=fixture(t)
  for(const change of [v=>v.learning.axes[0].avoid=[0],v=>v.learning.axes[0].avoid=[4],v=>v.learning.axes[1].id='wat',
    v=>v.learning.updatedAt='now',v=>v.previous[0].mix[0]=75,v=>v.learning.enabled='yes']){
    const broken=structuredClone(next)
    change(broken)
    assert.throws(()=>process(broken))
  }
  assert.throws(()=>process(next,project,{traits:{b:{layout:['invented-private-label']}}}))
  assert.ok(!existsSync(file))
  process(next)
  writeFileSync(file,'broken')
  assert.throws(()=>process(next))
  assert.equal(readFileSync(file,'utf8'),'broken')
  forgetMemory(file)
  assert.deepEqual(readMemory(file),[])
})

test('the CLI in a new process reorders an unrelated product and still respects a session opt-out',t=>{
  const f=fixture(t)
  const cli=fileURLToPath(new URL('../scripts/next-round.mjs',import.meta.url))
  const ledger=fileURLToPath(new URL('../examples/ledger/',import.meta.url))
  const product=JSON.parse(readFileSync(join(ledger,'design-project.json')))
  const selection={...f.first,projectId:'ledger',shortlist:[0,2,6].map(n=>({...product.catalog[n],number:n+1,comment:''}))}
  const input=join(f.dir,'selection.json')
  writeFileSync(input,JSON.stringify(selection))
  const run=(...args)=>{
    const out=spawnSync(process.execPath,[cli,...args],{cwd:f.dir,encoding:'utf8',
      env:{...process.env,DESIGN_PRESS_HOME:join(f.dir,'private')}})
    assert.equal(out.status,0,out.stderr)
    return JSON.parse(out.stdout)
  }
  const plan=(...args)=>run('--project',ledger,...args,input)
  const baseline=plan().suggestions
  assert.equal(baseline[0][3],2)
  f.references.traits.b.layout=['calendar']
  f.process(f.next)
  assert.equal(run('--preferences').preferences.prefer[0].id,'calendar')
  const after=plan()
  assert.equal(after.suggestions[0][3],6)
  assert.deepEqual(plan('--no-taste').suggestions,baseline)
  assert.equal(after.preferences.projects,1)
  assert.ok(!JSON.stringify(after.preferences).includes('secret'))
  assert.deepEqual(run('--forget-preferences'),{cleared:true})
  assert.deepEqual(plan().suggestions,baseline)
})

test('redundant or conflicting tags get no extra vote and recording the same timestamp cannot overwrite a choice',t=>{
  const f=fixture(t)
  f.references.traits.a.layout=['compact','warm']
  f.references.traits.b.layout=['airy','warm']
  f.next.learning.axes[1].include=true
  f.references.traits.a.palette=['airy']
  const summary=f.process(f.next).summary
  assert.equal(summary.prefer.find(r=>r.id==='airy').score,1)
  assert.ok(![...summary.prefer,...summary.avoid].some(r=>r.id==='warm'))
  const another=structuredClone(f.next)
  another.decisions[0].choice=2
  assert.throws(()=>f.process(another),/저장 시간/)
  assert.equal(readMemory(f.file).length,1)
})

test('an invalid proposal cannot persist preferences, and an opt-out cannot create a profile',t=>{
  const f=fixture(t)
  const memory=roundMemory(f.project,f.references,f.next,{file:f.file})
  assert.throws(()=>createRounds(f.project,undefined,memory).prepare(f.next,[]))
  memory.save()
  f.process(f.next,f.project,f.references,true)
  assert.equal(existsSync(f.file),false)
  const off=structuredClone(f.next)
  off.learning.enabled=false
  f.process(off)
  assert.equal(existsSync(f.file),false)
})

test('fully locked final selections are learned without generating three impossible new suggestions',t=>{
  const f=fixture(t)
  for(const d of f.next.decisions)d.locked=true
  assert.throws(()=>f.process(f.next),/고정/)
  const final=roundMemory(f.project,f.references,f.next,{file:f.file})
  createRounds(f.project,undefined,final).record(f.next)
  final.save()
  assert.equal(readMemory(f.file).length,1)
  assert.equal(final.summary().prefer[0].id,'airy')
  assert.throws(()=>createRounds(f.project,undefined,final).record(f.first),/최종/)
})
