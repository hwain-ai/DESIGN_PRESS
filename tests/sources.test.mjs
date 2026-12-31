import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,rmSync,realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {render} from '../skills/design-studio/scripts/render.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
function temp(t){
  const parent=realpathSync(tmpdir())
  const folder=mkdtempSync(join(parent,'design-sources-'))
  t.after(()=>{
    assert.equal(dirname(realpathSync(folder)),parent)
    rmSync(folder,{recursive:true,force:true})
  })
  return folder
}

test('missing and incomplete evidence is refused, original requires an explicit request',t=>{
  const dir=temp(t)
  const out=join(dir,'trial.html')
  const save=o=>writeFileSync(join(dir,'design-sources.json'),JSON.stringify(o))
  writeFileSync(join(dir,'example.js'),'const example={}')
  writeFileSync(join(dir,'example.css'),'')
  assert.throws(()=>render(dir,out),/design-sources/)
  save({mode:'reference',sources:[{url:'https://coss.com/ui'}]})
  assert.throws(()=>render(dir,out),/적용/)
  save({mode:'original',reason:'직접 제작'})
  assert.throws(()=>render(dir,out),/공식/)
  save({mode:'legacy',reason:'이전'})
  assert.throws(()=>render(dir,out),/공식/)
  save({mode:'original',requestedByUser:true,reason:'행 높이 직접 비교'})
  render(dir,out)
  assert.ok(readFileSync(out,'utf8').includes('행 높이 직접 비교'))
})

test('a standalone project render uses its first round without publishing its rubric',t=>{
  const source=join(root,'examples/ledger')
  const target=join(temp(t),'budget.html')
  render(source,target)
  const html=readFileSync(target,'utf8')
  assert.ok(html.includes('const roundProject={"id":"ledger"'))
  assert.ok(html.includes('const nextRound={"round":1}'))
  assert.doesNotMatch(html,/balance-first|collapsed-header|chat-apps/)
})

test('coss offline pack keeps the ten official particle sources and notices',t=>{
  const source=join(root,'examples/source-chat')
  const target=join(temp(t),'new.html')
  render(source,target)
  const html=readFileSync(target,'utf8')
  assert.equal(html,readFileSync(join(root,'skills/design-studio/assets/Source-Chat-Studio.html'),'utf8').replaceAll('\r\n','\n'))
  assert.match(html,/Copyright \(c\) 2025 coss.com and Origin UI/)
  assert.match(html,/sandbox="allow-scripts"/)
  for(const n of [8,4,9,11,1,10,6,5,2,12]){
    const particle=readFileSync(join(source,'vendor-build/registry/default/particles/p-composer-'+n+'.tsx'),'utf8')
    assert.ok(particle.includes('<Composer'))
    assert.ok(html.includes('p-composer-'+n))
  }
})

test('complete chat example includes ten mapped sources, three credited photos and the coss chat bundle', t=>{
  const folder=join(root,'examples/chat-apps')
  const meta=JSON.parse(readFileSync(join(folder,'design-sources.json'),'utf8'))
  assert.equal(meta.pack,'chat-apps')
  for(const [index,record] of meta.sources.slice(0,10).entries()){
    assert.ok(record.usage.startsWith(String(index+1).padStart(2,'0')))
  }
  assert.equal(meta.sources.filter(s=>s.kind==='photo'&&s.observed.includes('creativecommons.org')).length,3)
  const target=join(temp(t),'complete.html')
  render(folder,target,['screens.js'])
  const html=readFileSync(target,'utf8')
  assert.equal(html,readFileSync(join(root,'skills/design-studio/assets/Chat-App-Studio.html'),'utf8').replaceAll('\r\n','\n'))
  assert.equal(html.match(/data:image\/jpeg;base64,/g)?.length,3)
  assert.ok(html.includes('window.mountChat'))
  assert.ok(html.includes('sandbox="allow-scripts allow-forms"'))
  assert.ok(html.includes('form-action &apos;none&apos;'))
  assert.ok(html.includes('ProjectManhattan'))
})
