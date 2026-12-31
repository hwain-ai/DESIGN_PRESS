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

test('standard skill folders select a complete guide and enforce the first round without a model flag',t=>{
  const {temp,run}=fixture(t)
  const image=join(root,'examples/image-chat')
  const code=join(root,'examples/ledger')
  const guides=[]
  for (const parent of ['.agents','.claude','.codex']) {
    const claude=parent==='.claude'
    const target=join(temp,'같은 프로젝트',parent,'skills')
    const preview=run('--target',target)
    assert.equal(preview.status,0,preview.stderr)
    assert.match(preview.stdout,claude?/Claude Code.*10/:/Codex.*5/)
    assert.ok(!existsSync(target))
    const installed=run('--target',target,'--apply')
    assert.equal(installed.status,0,installed.stderr)
    assert.equal(run('--target',target,'--apply').stdout.match(/동일 · 유지/g)?.length,3)
    const studio=join(target,'design-studio')
    const guide=readFileSync(join(studio,'SKILL.md'),'utf8')
    guides.push(guide)
    assert.match(guide,/^---\r?\nname: design-studio\r?\n/)
    assert.doesNotMatch(guide,/--agent|Codex|Claude|\]\([^)]*\.md(?:#|\))/i)
    assert.match(guide,claude?/10개/:/5장/)
    assert.doesNotMatch(guide,claude?/5장|imageFirst|imageLinks/:/10개/)
    const sequence=claude
      ? ['shadcn view','design-sources.json','--brief','design-criteria.json','--start']
      : ['shadcn view','design-sources.json','--check-sources','이미지 생성 도구로','--start','--brief','design-criteria.json']
    let position=-1
    for(const step of sequence){
      const found=guide.indexOf(step)
      assert.ok(found>position,parent+' first occurrence out of order: '+step)
      position=found
    }
    for (const term of ['--start','--brief','design-project.json','design-sources.json','design-criteria.json',
      'design-selection-r1.json','design-feedback-r','partViews','고정','보류','CLI','MCP','verify','mix']) {
      assert.ok(guide.includes(term),term)
    }
    for (const name of skills) assert.equal(existsSync(join(target,name,'agents/openai.yaml')),!claude)
    const start=(project,...args)=>spawnSync(process.execPath,[join(studio,'scripts/next-round.mjs'),
      '--project',project,...args,'--start',parent+'.html'],{cwd:temp,encoding:'utf8'})
    assert.match(start(claude?image:code).stderr,claude?/10개/:/5장/)
    assert.match(start(join(root,'tests/fixtures/store')).stderr,claude?/10개/:/5장/)
    assert.notEqual(start(claude?image:code,'--agent',claude?'codex':'claude-code').status,0)
    assert.ok(!existsSync(join(temp,parent+'.html')))
    const ok=start(claude?code:image)
    assert.equal(ok.status,0,ok.stderr)
    assert.ok(existsSync(join(temp,parent+'.html')))
  }
  assert.equal(guides[0],guides[2])
  assert.notEqual(guides[0],guides[1])
})

test('the two standalone guides keep the same research, scoring and visual comparison steps',()=>{
  function sectionMap(path){
    const guide=readFileSync(join(root,path,'design-studio/SKILL.md'),'utf8').replaceAll('\r\n','\n')
    return new Map(guide.split(/^## \d+\. /m).slice(1).map(section=>{
      const [heading,...lines]=section.trim().split('\n')
      return [heading,lines.join('\n')]
    }))
  }
  const images=sectionMap('skills')
  const screens=sectionMap('clients/claude-code')
  for(const term of ['shadcn view','design-criteria.json','example.css','variants.json','partViews']){
    const entry=[...images].find(([,text])=>text.includes(term))
    assert.ok(entry,term)
    const [heading,content]=entry
    assert.equal(screens.get(heading),content,heading)
  }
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

test('a linked personal skills folder stays untouched and the project gets the correct guide',t=>{
  const {temp,run}=fixture(t)
  const shared=join(temp,'elsewhere')
  const personal=join(temp,'home','.claude','skills')
  const project=join(temp,'my-app','.claude','skills')
  mkdirSync(shared)
  mkdirSync(dirname(personal),{recursive:true})
  symlinkSync(shared,personal,'junction')
  const blocked=run('--target',personal,'--apply')
  assert.notEqual(blocked.status,0)
  assert.match(blocked.stderr,/연결된 경로.*프로젝트.*\.claude\/skills/)
  assert.deepEqual(readdirSync(shared),[])
  const installed=run('--target',project,'--apply')
  assert.equal(installed.status,0,installed.stderr)
  assert.match(readFileSync(join(project,'design-studio/SKILL.md'),'utf8'),/10개/)
  assert.deepEqual(readdirSync(shared),[])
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
