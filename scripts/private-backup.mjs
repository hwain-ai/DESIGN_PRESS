import { spawnSync } from 'node:child_process'
import * as fs from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual, parseArgs } from 'node:util'
import tasteStore from '../skills/design-studio/assets/shared/taste.js'

const usage = 'node scripts/private-backup.mjs --dir <동기화 상위 폴더> --repo <소유자/저장소> [--push]'
const root = fs.realpathSync(fileURLToPath(new URL('../', import.meta.url)))
const folder = 'design-press-taste'
const fileLimit = 128 * 1024

function readRecord(name, raw) {
  try {
    const input = JSON.parse(raw)
    const record = tasteStore.merge([input])[0]
    // Only transport the normalized studio format. Never copy the original file bytes.
    const { projectId, reviewId, votes } = record
    const ids = [projectId, ...votes.flatMap(v => [v.step, v.id])]
    const labels = votes.map(v => v.trait)
    if (name !== 'taste-' + projectId + '-' + reviewId + '.json'
      || !isDeepStrictEqual(input, record)
      || ids.some(id => !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(id))
      || labels.some(t => !/^[\p{L}\p{N} ()·+&.,/_-]{1,80}$/u.test(t))
      || [...ids, ...labels].some(t => /gh[pousr]_|github_pat_|sk-[A-Za-z0-9_-]{16}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{30}|[A-Za-z0-9]{32}/.test(t))) {
      throw Error()
    }
    return record
  } catch {
    throw Error('취향 파일 형식, 이름 또는 추가 필드를 확인하세요. 점수 기록만 백업할 수 있습니다.')
  }
}

function readLocal(dir, disk) {
  const path = join(disk.realpathSync(dir), folder)
  const location = relative(root, disk.realpathSync(path))
  if (!disk.lstatSync(path).isDirectory() || !(isAbsolute(location) || location.startsWith('..' + sep))) {
    throw Error('DESIGN_PRESS 바깥의 별도 폴더를 선택하세요.')
  }
  return disk.readdirSync(path).filter(name => /^taste-.*\.json$/.test(name)).map(name => {
    const file = join(path, name)
    const meta = disk.lstatSync(file)
    if (!meta.isFile() || meta.size > fileLimit) throw Error('일반 취향 JSON 파일만 허용합니다.')
    return { name, record: readRecord(name, disk.readFileSync(file, 'utf8')) }
  })
}

function github(args, body) {
  const { status, stdout, stderr } = spawnSync('gh', args, {
    env: { ...process.env, GH_HOST: 'github.com', GH_PROMPT_DISABLED: '1', GH_DEBUG: '', GH_NO_UPDATE_NOTIFIER: '1' },
    encoding: 'utf8', timeout: 30000, input: body ? JSON.stringify(body) : '',
  })
  if (status !== 0) {
    if (!body && args[0] === 'api' && /\(HTTP 404\)/.test(stderr)) return null
    throw Error('GitHub CLI 설치, 로그인, 권한과 파일 충돌 여부를 확인하세요.')
  }
  try { return JSON.parse(stdout) }
  catch { throw Error('GitHub 응답을 확인할 수 없습니다.') }
}

function privateId(repo, gh) {
  const r = gh(['repo', 'view', repo, '--json', 'id,nameWithOwner,visibility,isPrivate,isFork,isArchived,isMirror,viewerPermission'])
  if (!r?.id || r.nameWithOwner?.toLowerCase() !== repo.toLowerCase()
    || r.visibility !== 'PRIVATE' || r.isPrivate !== true || r.isFork !== false
    || r.isArchived !== false || r.isMirror !== false
    || !['ADMIN', 'MAINTAIN', 'WRITE'].includes(r.viewerPermission)) {
    throw Error('쓰기 가능한 별도 비공개 저장소인지 확인하지 못했습니다.')
  }
  return r.id
}

function plan(repo, entries, gh) {
  const changes = []
  for (const { name, record } of entries) {
    const path = folder + '/' + name
    const args = ['api', '--hostname', 'github.com', 'repos/' + repo + '/contents/' + path]
    const remote = gh(args)
    if (remote === null && !record.votes.length) continue
    if (remote !== null) {
      if (remote.type !== 'file' || remote.path !== path || !remote.sha || remote.encoding !== 'base64'
        || typeof remote.content !== 'string' || remote.size > fileLimit) {
        throw Error('원격 백업 파일의 형식을 확인할 수 없습니다.')
      }
      const saved = readRecord(name, Buffer.from(remote.content, 'base64').toString('utf8'))
      if (isDeepStrictEqual(saved, record)) continue
      if (saved.updatedAt >= record.updatedAt) throw Error('원격 기록이 더 최신이거나 같은 시각의 선택이 다릅니다. 양쪽 파일을 비교하세요.')
    }
    const content = Buffer.from(JSON.stringify(record, null, 2) + '\n').toString('base64')
    changes.push({ args, body: { message: 'Update design preference record', content, sha: remote?.sha } })
  }
  return changes
}

export function backup(argv, { gh = github, disk = fs } = {}) {
  const { values, tokens } = parseArgs({ args:argv, tokens:true, options:{
    dir:{type:'string'}, repo:{type:'string'}, push:{type:'boolean'},
  } })
  const { dir, repo, push } = values
  if (!dir || !repo || tokens.length !== new Set(tokens.map(t=>t.name)).size
    || !/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]+$/.test(repo)
    || /\/\.{1,2}$|\.git$/i.test(repo)) throw Error(usage)
  const entries = readLocal(dir, disk)
  if (!entries.length) throw Error('선택한 상위 폴더에서 취향 기록을 찾지 못했습니다.')
  if (!push) return '미리보기 · ' + repo + ' · 로컬 기록 ' + entries.length + '건 · 원격 조회 및 전송 없음'
  const id = privateId(repo, gh)
  const changes = plan(repo, entries, gh)
  let written = 0
  try {
    for (const { args, body } of changes) {
      // RISK(side-effect): verify visibility again before every write. SHA protects existing content against concurrent edits.
      if (privateId(repo, gh) !== id) throw Error('저장소가 변경됐습니다.')
      gh([...args, '--method', 'PUT', '--input', '-'], body)
      written++
    }
  } catch (e) {
    throw Error('백업 중단 · 완료 ' + written + '건. ' + e.message)
  }
  return '비공개 백업 · ' + repo + ' · 기록 ' + written + '건 · 변경 없음 ' + (entries.length-written) + '건'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(backup(process.argv.slice(2))) }
  catch (e) { console.error(e.message); process.exitCode = 1 }
}
