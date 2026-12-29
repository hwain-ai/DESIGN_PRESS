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
