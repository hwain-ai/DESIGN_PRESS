import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const repo = fileURLToPath(new URL('../', import.meta.url))
const source = join(repo, 'skills')
const usage = 'node scripts/install-skills.mjs --target <스킬 루트 폴더> [--apply]'

// An allowlist works in a downloaded ZIP too. Never copy a development directory wholesale.
const manifest = {
  'design-reference': [
    'references/chat-input.example.md', 'references/coss-prompt-kit.md', 'references/design-references.md',
  ],
  'design-studio': [
    'references/create.md', 'references/feedback.md', 'references/criteria.md', 'references/image-first.md',
    ...['render','project','combine','criteria','rounds','next-round','image-first','preferences'].map(name=>'scripts/'+name+'.mjs'),
    'assets/Chat-App-Studio.html', 'assets/AI-Chat-Studio.html', 'assets/Reading-List-Studio.html', 'assets/Source-Chat-Studio.html',
    ...['explore.js', 'icons.js', 'layout.html', 'studio.css', 'studio.js', 'sync.js', 'taste.js', 'review.js', 'review.css', 'parts.js', 'parts.css', 'remember.js', 'feedback.js', 'feedback.css', 'image-review.js', 'image-review.css']
      .map(file => 'assets/shared/' + file),
  ],
  'design-implement': ['scripts/inspect-decisions.mjs'],
}

const stat = file => lstatSync(file, { throwIfNoEntry:false })

function checkDirectory(path) {
  // lstat treats a symlink or a Windows junction as a link, including in a parent directory.
  for (let current = path; current !== dirname(current); current = dirname(current)) {
    const item = stat(current)
    if (item && !item.isDirectory()) throw Error('연결된 경로나 일반 폴더가 아닌 위치입니다. ' + current)
  }
}

function safeRead(file) {
  checkDirectory(dirname(file))
  if (!stat(file)?.isFile()) throw Error('필수 파일이 없거나 링크입니다. ' + file)
  return readFileSync(file)
}

function matches(root, files) {
  let count = 0
  function visit(dir) {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      const nameInSkill = relative(root, path).split(sep).join('/')
      const info = lstatSync(path)
      if (info.isDirectory() && [...files.keys()].some(f => f.startsWith(nameInSkill + '/'))) {
        if (!visit(path)) return false
      } else if (info.isFile() && files.has(nameInSkill) && files.get(nameInSkill).equals(safeRead(path))) {
        count++
      } else return false
    }
    return true
  }
  return visit(root) && count === files.size
}

// Select the package once, at install time. A custom staging folder keeps the portable CLI.
function distribution(target) {
  if (basename(target).toLowerCase() === 'skills') {
    switch (basename(dirname(target)).toLowerCase()) {
      case '.claude': return { label:'Claude Code · 동작 시안 10개', firstRound:'screens' }
      case '.agents':
      case '.codex': return { label:'Codex · 전체 화면 이미지 5장', firstRound:'images' }
    }
  }
  return { label:'사용자 지정 경로 · Codex 안내서와 기존 프로젝트용 공통 실행 도구' }
}

function plan(target, firstRound) {
  const rel = relative(source, target)
  if (parse(target).root === target || !(isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep))) {
    throw Error('파일 시스템 루트와 배포 원본 내부에는 설치할 수 없습니다.')
  }
  if (firstRound && stat(target)?.isSymbolicLink()) {
    const folder = firstRound === 'images' ? '.agents/skills' : '.claude/skills'
    throw Error(`연결된 경로에는 설치하지 않습니다. 작업할 프로젝트의 ${folder} 폴더를 지정하세요. ${target}`)
  }
  checkDirectory(target)
  const license = safeRead(join(repo, 'LICENSE'))
  return Object.entries(manifest).map(([name, extras]) => {
    const destination = join(target, name)
    const files = new Map([['LICENSE', license]])
    const studio = name === 'design-studio'
    const claude = firstRound === 'screens'
    const guide = studio && claude ? join(repo,'clients','claude-code') : source
    files.set('SKILL.md',safeRead(join(guide,name,'SKILL.md')))
    if (studio && firstRound) files.set('scripts/first-round.txt',Buffer.from(firstRound+'\n'))
    if (!claude) files.set('agents/openai.yaml',safeRead(join(source,name,'agents/openai.yaml')))
    for (const entry of extras) {
      if (claude && entry === 'references/image-first.md') continue
      files.set(entry,safeRead(join(source,name,entry)))
    }
    checkDirectory(destination)
    const exists = Boolean(stat(destination))
    if (exists && !matches(destination, files)) {
      throw Error('설치 중단 · 기존 폴더와 내용이 달라 덮어쓰지 않습니다. ' + destination)
    }
    return { destination, files, exists }
  })
}

function install({ destination, files }) {
  const target = dirname(destination)
  checkDirectory(target)
  mkdirSync(target, { recursive:true })
  checkDirectory(target)
  const stage = mkdtempSync(join(target, '.install-design-'))
  try {
    for (const [file, bytes] of files) {
      const output = join(stage, file)
      mkdirSync(dirname(output), { recursive:true })
      writeFileSync(output, bytes, { flag:'wx' })
    }
    // RISK(race): the destination may have appeared while this package was being prepared.
    checkDirectory(target)
    if (stat(destination)) throw Error('설치 대상이 변경되었습니다. ' + destination)
    renameSync(stage, destination)
  } catch (error) {
    checkDirectory(stage)
    if (dirname(stage) === target) rmSync(stage, { force:true, recursive:true })
    throw error
  }
}

try {
  const { values, tokens } = parseArgs({
    tokens:true, options:{ target:{type:'string'}, apply:{type:'boolean'}, help:{type:'boolean'} },
  })
  if (new Set(tokens.map(t=>t.name)).size !== tokens.length) throw Error(usage)
  if (values.help || !tokens.length) {
    console.log(Object.keys(manifest).join(' · ') + '\n' + usage + '\n기본 동작은 미리보기입니다.')
  } else {
    if (!values.target?.trim()) throw Error(usage)
    const target = resolve(values.target)
    const {label, firstRound} = distribution(target)
    const items = plan(target, firstRound)
    console.log(label)
    for (const item of items) {
      if (values.apply && !item.exists) install(item)
      const status = item.exists ? '동일 · 유지' : values.apply ? '설치 완료' : '미리보기 · 새 설치'
      console.log(status, item.destination)
    }
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
