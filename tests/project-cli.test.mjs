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
