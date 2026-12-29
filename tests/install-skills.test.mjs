import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const skills = ['design-reference', 'design-studio', 'design-implement']
const cli = 'scripts/install-skills.mjs'

function fixture(t) {
  const parent = realpathSync(tmpdir())
  const temp = mkdtempSync(join(parent, 'design-install-'))
  t.after(()=>{
    assert.equal(dirname(realpathSync(temp)), parent)
    rmSync(temp,{recursive:true,force:true})
  })
  const target=join(temp,'user data','skills')
  function run(...args) {
    const r=spawnSync(process.execPath,[join(root,cli),...args],{cwd:temp,encoding:'utf8'})
    if (r.error) throw r.error
    return r
  }
  return {temp,target,run}
}

test('preview and invalid arguments create nothing',t=>{
  const {temp,target,run}=fixture(t)
  assert.equal(run().status,0)
  const preview=run('--target',target)
  assert.equal(preview.status,0,preview.stderr)
  for (const name of skills) assert.match(preview.stdout,new RegExp(name))
  assert.notEqual(run('--apply').status,0)
  assert.notEqual(run('--target',target,'--target',target,'--apply').status,0)
  assert.notEqual(run('--target',parse(temp).root).status,0)
  assert.deepEqual(readdirSync(temp),[])
})

test('relative destinations install all distributed files and license only once',t=>{
  const {temp,target,run}=fixture(t)
  const result=run('--target',join('user data','skills'),'--apply')
  assert.equal(result.status,0,result.stderr)
  assert.deepEqual(readdirSync(target).sort(),[...skills].sort())
  for (const name of skills) {
    const skill=join(target,name)
    assert.deepEqual(readFileSync(join(skill,'LICENSE')),readFileSync(join(root,'LICENSE')))
    assert.ok(existsSync(join(skill,'SKILL.md')))
    assert.ok(existsSync(join(skill,'agents/openai.yaml')))
    const installed = readdirSync(skill,{recursive:true})
    assert.equal(installed.some(path=>/\.(png|log|zip|json|tmp|bak)$/i.test(path)),false)
    const expected = readdirSync(join(root,'skills',name),{recursive:true})
      .filter(entry=>/\.(?:js|mjs|css|html|md|yaml)$/.test(entry)&&!entry.endsWith('.local.html'))
    for(const file of expected){
      assert.deepEqual(readFileSync(join(skill,file)),readFileSync(join(root,'skills',name,file)))
    }
  }
  const second=run('--target',target,'--apply')
  assert.equal(second.status,0,second.stderr)
  assert.equal(second.stdout.match(/동일 · 유지/g)?.length,3)
  assert.deepEqual(readdirSync(temp),['user data'])
})

test('a modified package is rejected before the first sibling is created',t=>{
  const {target,run}=fixture(t)
  const local=join(target,'design-implement')
  mkdirSync(local,{recursive:true})
  writeFileSync(join(local,'SKILL.md'),'private')
  const result=run('--target',target,'--apply')
  assert.notEqual(result.status,0)
  assert.deepEqual(readdirSync(target),['design-implement'])
  assert.equal(readFileSync(join(local,'SKILL.md'),'utf8'),'private')
})

test('a junction in an ancestor or destination package is never followed',t=>{
  const {target,temp,run}=fixture(t)
  const other=join(temp,'elsewhere')
  mkdirSync(other)
  const alias=join(temp,'redirect')
  symlinkSync(other,alias,'junction')
  assert.notEqual(run('--target',join(alias,'skills'),'--apply').status,0)
  mkdirSync(target,{recursive:true})
  symlinkSync(other,join(target,'design-studio'),'junction')
  assert.notEqual(run('--target',target,'--apply').status,0)
  assert.deepEqual(readdirSync(other),[])
  assert.deepEqual(readdirSync(target),['design-studio'])
})

test('a link replacing a published source directory fails before installation',t=>{
  const {target,temp}=fixture(t)
  const clone=join(temp,'clone')
  mkdirSync(join(clone,'scripts'),{recursive:true})
  mkdirSync(join(clone,'skills'))
  copyFileSync(join(root,'LICENSE'),join(clone,'LICENSE'))
  copyFileSync(join(root,cli),join(clone,cli))
  const source=join(clone,'skills','design-reference')
  mkdirSync(source)
  copyFileSync(join(root,'skills','design-reference','SKILL.md'),join(source,'SKILL.md'))
  const fakeAgents=join(temp,'agents')
  mkdirSync(fakeAgents)
  writeFileSync(join(fakeAgents,'openai.yaml'),'not a real package')
  symlinkSync(fakeAgents,join(source,'agents'),'junction')
  const result=spawnSync(process.execPath,[join(clone,cli),'--target',target,'--apply'],{cwd:temp,encoding:'utf8'})
  assert.equal(result.status,1)
  assert.match(result.stderr,/연결된 경로/)
  assert.equal(existsSync(target),false)
})
