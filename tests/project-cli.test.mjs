import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {test} from 'node:test'
import {fileURLToPath} from 'node:url'

const installer = fileURLToPath(new URL('../scripts/install-skills.mjs', import.meta.url))
const project = {
  id: 'orchard-planner',
  title: 'Orchard Planner',
  catalog: [
    {id: 'field', title: 'Field Map'}, {id: 'tiles', title: 'Tree Tiles'},
    {id: 'ledger', title: 'Fruit Ledger'}, {id: 'season', title: 'Harvest Calendar'}
  ],
  axes: [
    {id: 'grove', title: 'Grove View'}, {id: 'yield', title: 'Yield Summary'},
    {id: 'weather', title: 'Weather Detail'}
  ],
  scripts: ['extra.js']
}
const selection = {
  format: 'design-press-selection-v1', projectId: project.id, round: 1,
  reviewId: '60a43d8b-a315-416a-982a-da705c716414',
  order: project.axes.map(axis => axis.id),
  comment: 'Private orchard memo',
  shortlist: [4, 1, 3].map(number => ({
    ...project.catalog[number - 1], number, comment: 'Private tree note ' + number
  }))
}

function setup(t) {
  const parent = realpathSync(tmpdir())
  const root = mkdtempSync(join(parent, 'dp-project-'))
  t.after(() => {
    assert.equal(dirname(realpathSync(root)), parent)
    rmSync(root, {recursive: true, force: true})
  })
  const cwd = join(root, 'work')
  const folder = join(root, 'fruit farm')
  const target = join(root, 'installed skills')
  mkdirSync(cwd)
  mkdirSync(folder)
  function node(...args) {
    const result = spawnSync(process.execPath, args, {cwd, encoding: 'utf8'})
    if (result.error) throw result.error
    return result
  }
  const install = node(installer, '--target', target, '--apply')
  assert.equal(install.status, 0, install.stderr)
  const cli = join(target, 'design-studio', 'scripts', 'next-round.mjs')
  const run = (...args) => node(cli, '--project', folder, ...args)
  const saveConfig = config => writeFileSync(join(folder, 'design-project.json'), JSON.stringify(config))
  const save = (name, data) => writeFileSync(join(cwd, name), JSON.stringify(data))
  saveConfig(project)
  save('selection.json', selection)
  writeFileSync(join(folder, 'design-sources.json'), JSON.stringify({
    mode: 'original', requestedByUser: true, reason: 'Local test fixture'
  }))
  writeFileSync(join(folder, 'extra.js'), 'const orchardLabel = "Orchard render helper";')
  writeFileSync(join(folder, 'example.css'), '.orchard { display: grid; }')
  writeFileSync(join(folder, 'example.js'), `
    const example = {
      id: roundProject.id,
      steps: roundProject.axes.map(({id}) => ({
        id, options: roundProject.catalog.map((item, n) => ({...item, n}))
      })),
      render(choices, index, live) {
        return '<div class="orchard ' + (live ? 'live' : 'mini') + '">' +
          orchardLabel + choices.map(option => option.title).join(' / ') + '</div>'
      }
    };`)
  return {cwd, folder, run, save, saveConfig}
}

test('installed CLI starts and advances an independent four-design project', t => {
  const {cwd, run, save} = setup(t)
  const start = run('--start', 'first.html')
  assert.equal(start.status, 0, start.stderr)
  const result = run('selection.json')
  assert.equal(result.status, 0, result.stderr)
  const plan = JSON.parse(result.stdout)
  assert.equal(plan.round, 2)
  assert.deepEqual(plan.order, selection.order)
  assert.deepEqual(plan.shortlist.map(s => s.number), [4, 1, 3])
  assert.doesNotMatch(result.stdout, /Private orchard memo|Private tree note/)
  assert.ok(plan.suggestions.length >= 3)
  for (const mix of plan.suggestions) assert.deepEqual([...mix].sort(), [0, 2, 3])
  const variants = plan.suggestions.slice(0, 3).map((mix, i) => ({
    title: 'Orchard variant ' + i, why: 'Compare harvest schedules', mix
  }))
  save('variants.json', variants)
  const next = run('selection.json', 'variants.json', 'second.html')
  assert.equal(next.status, 0, next.stderr)
  for (const name of ['first.html', 'second.html']) {
    const html = readFileSync(join(cwd, name), 'utf8')
    assert.ok(html.includes(project.id))
    assert.ok(html.includes(project.title))
    assert.match(html, /Orchard render helper/)
    assert.doesNotMatch(html, /Private orchard memo|Private tree note/)
    if (name === 'second.html') {
      assert.ok(html.includes(selection.reviewId))
      for (const variant of variants) assert.ok(html.includes(variant.title))
    }
  }
})

test('installed CLI rejects unrelated data, changed axes and nonlocal script paths', t => {
  const {cwd, folder, run, save, saveConfig} = setup(t)
  const fail = (...args) => {
    const result = run(...args)
    assert.equal(result.status, 1, result.stdout)
    assert.ok(result.stderr.trim())
    assert.equal(existsSync(join(cwd, 'invalid.html')), false)
  }
  for (const change of [{projectId: 'some-other-farm'}, {order: [...selection.order].reverse()}]) {
    save('wrong.json', {...selection, ...change})
    fail('wrong.json')
  }
  // The external file exists, so a missing file cannot accidentally make this check pass.
  const other = join(dirname(folder), 'outside.js')
  writeFileSync(other, 'const outsideMarker = true;')
  for (const change of [
    {scripts: ['../outside.js']}, {scripts: [other]},
    {axes: []}, {axes: [project.axes[0], project.axes[0]]}
  ]) {
    saveConfig({...project, ...change})
    fail('--start', 'invalid.html')
  }
})

test('the installed workflow turns a project brief into scored proposals only after the agent supplies rules', t => {
  const {cwd,folder,run,save} = setup(t)
  const source = {
    name:'Fluent 2 · Layout', url:'https://fluent2.microsoft.design/layout',
    kind:'rule', via:['docs'], observed:'좁은 화면에서 핵심 정보를 먼저 본다.', usage:'수확 시기와 당일 날씨를 함께 확인한다.'
  }
  const research = {mode:'reference',sources:[source,{...source,name:'Orchard photo',kind:'photo'}]}
  const store = (name,data) => writeFileSync(join(folder,name),JSON.stringify(data))
  store('design-sources.json',research)
  const brief = JSON.parse(run('--brief').stdout)
  assert.deepEqual(brief.sources,[source])
  assert.deepEqual(brief.axes,project.axes)
  assert.equal(brief.projectId,project.id)
  assert.equal(existsSync(join(folder,'design-criteria.json')),false)
  for (const args of [['--start','invalid.html'],['selection.json']]) {
    const result = run(...args)
    assert.equal(result.status,1)
    assert.match(result.stderr,/design-criteria\.json.*--brief/)
  }
  assert.equal(existsSync(join(cwd,'invalid.html')),false)
  const criteria = {
    projectId:brief.projectId,goal:'오늘 수확할 구역의 위치 확인',diversity:['yield'],
    criteria:[{
      id:'season-map',source:brief.sources[0].name,evidence:brief.sources[0].observed,
      reason:'현장에서는 지도를 보며 오늘 일정을 함께 본다.',weight:5,
      when:{grove:['field'],weather:['season']},verify:'달력에서 오늘을 누르고 대상 필지를 확인한다.'
    }]
  }
  store('design-criteria.json',criteria)
  const first = JSON.parse(run('--start','orchard.html').stdout)
  assert.equal(first.evaluation.results.length,4)
  assert.equal(first.evaluation.criteria[0].observed,source.observed)
  const plan = JSON.parse(run('selection.json').stdout)
  assert.deepEqual(plan.suggestions[0],[0,2,3])
  assert.equal(plan.evaluation.results[0].points,5)
  // A file handed back by the browser cannot replace the agent's local criteria.
  save('other.json',{...selection,criteria:{projectId:'other'},evaluation:{points:1000},scripts:['elsewhere']})
  assert.deepEqual(JSON.parse(run('other.json').stdout),plan)
  criteria.goal='수확량을 장부와 나란히 확인'
  criteria.criteria=[{...criteria.criteria[0],id:'ledger-summary',
    reason:'장부의 목록과 구역별 합계를 한 화면에서 확인한다.',
    when:{grove:['ledger'],yield:['field']},verify:'구역을 바꾸며 장부 합계를 확인한다.'}]
  store('design-criteria.json',criteria)
  const otherPlan=JSON.parse(run('selection.json').stdout)
  assert.deepEqual(otherPlan.suggestions[0],[2,0,3])
  assert.deepEqual(otherPlan.evaluation.results[0].matched,['ledger-summary'])
  const variants=plan.suggestions.slice(0,3).map((mix,i)=>({title:'Plan '+i,why:'Harvest check',mix}))
  save('variants.json',variants)
  const report=JSON.parse(run('selection.json','variants.json','result.html').stdout)
  assert.deepEqual(report.evaluation.results.map(r=>r.mix),variants.map(v=>v.mix))
  assert.equal(report.evaluation.results[0].points,0)
  for (const name of ['orchard.html','result.html']){
    const html=readFileSync(join(cwd,name),'utf8')
    assert.doesNotMatch(html,/season-map|ledger-summary|Private orchard memo|Private tree note/)
  }
  source.observed='새 조사 결과'
  store('design-sources.json',research)
  const stale=run('selection.json','variants.json','invalid.html')
  assert.equal(stale.status,1)
  assert.match(stale.stderr,/evidence/)
  assert.equal(existsSync(join(cwd,'invalid.html')),false)
})
