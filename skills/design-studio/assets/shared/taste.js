// The caller provides the directory handle only after the user chooses a folder.
const tasteStore = (() => {
  const format = 'design-press-taste-v1'
  const folderName = 'design-press-taste'
  const identifier = value => typeof value === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(value)
  const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/
  const fileName = record => 'taste-' + record.projectId + '-' + record.reviewId + '.json'
  const invalid = () => { throw Error('취향 기록 형식이나 버전을 확인하세요.') }

  // Rebuild from an allowlist so user comments, names and attachments cannot pass through.
  function validate(record) {
    if (record?.schemaVersion !== 1 || !identifier(record.projectId) ||
        typeof record.reviewId !== 'string' || !uuid.test(record.reviewId) ||
        typeof record.updatedAt !== 'string' || !Number.isFinite(Date.parse(record.updatedAt)) ||
        new Date(record.updatedAt).toISOString() !== record.updatedAt || !Array.isArray(record.votes)) invalid()
    const seen = new Set()
    const votes = record.votes.map(vote => {
      if (!identifier(vote?.step) || !identifier(vote.id) || seen.has(vote.id) ||
          typeof vote.trait !== 'string' || !vote.trait.trim() || ![1,-1].includes(vote.value)) invalid()
      seen.add(vote.id)
      return {step:vote.step, id:vote.id, trait:vote.trait, value:vote.value}
    })
    votes.sort((a,b) => a.id < b.id ? -1 : 1)
    return {schemaVersion:1, projectId:record.projectId, reviewId:record.reviewId, updatedAt:record.updatedAt, votes}
  }

  function merge(...groups) {
    const byReview = new Map()
    for (const group of groups) {
      if (!Array.isArray(group)) invalid()
      for (const input of group) {
        const next = validate(input)
        const key = fileName(next)
        const prev = byReview.get(key)
        if (prev && prev.updatedAt === next.updatedAt &&
            JSON.stringify(prev.votes) !== JSON.stringify(next.votes)) {
          throw Error('같은 시각에 다른 선택이 저장되어 병합할 수 없습니다. ' + key)
        }
        if (!prev || prev.updatedAt < next.updatedAt) byReview.set(key, next)
      }
    }
    return [...byReview.values()]
  }

  function records(history, steps, projectId) {
    return merge(history.filter(r => r.approved === true).map(r => {
      const votes = []
      // An empty vote list supersedes a previously shared review after opt-out.
      if (r.use === true) steps.forEach((step, i) => {
        const row = r.rows[i]
        for (const option of step.options) {
          const picked = row.choice === option.id
          if (picked ? row.rate === false || row.skipped : !row.declined.includes(option.id)) continue
          votes.push({step:step.id, id:option.id, trait:option.trait, value:picked ? 1 : -1})
        }
      })
      return {schemaVersion:1, projectId, reviewId:r.id, updatedAt:r.date, votes}
    }))
  }

  function tally(inputs, steps, projectId) {
    const options = new Map()
    for (const step of steps) for (const {id,trait} of step.options) {
      options.set(id, {step:step.id, id, trait, selected:0, rejected:0, score:0})
    }
    let sessions = 0
    for (const record of merge(inputs)) {
      if (record.projectId !== projectId) continue
      let counted = false
      for (const vote of record.votes) {
        const current = options.get(vote.id)
        if (!current || current.step !== vote.step || current.trait !== vote.trait) continue
        current[vote.value === 1 ? 'selected' : 'rejected']++
        current.score += vote.value
        counted = true
      }
      if (counted) sessions++
    }
    const tally = [...options.values()].filter(x => x.selected || x.rejected)
    return {sessions, tally, suggestions:tally.filter(x=>x.score>=2).map(x=>x.trait), avoid:tally.filter(x=>x.score<=-2).map(x=>x.trait)}
  }

  function pack(inputs) { return {format, records:merge(inputs)} }
  function unpack(input) {
    if (input?.format !== format) invalid()
    return merge(input.records)
  }

  async function writeOne(folder, record, previous) {
    const name = fileName(record)
    const handle = await folder.getFileHandle(name, {create:previous === undefined})
    // RISK(race): reject edits made after the directory scan instead of replacing them.
    const writer = await handle.createWritable({mode:'exclusive'})
    try {
      if (await (await handle.getFile()).text() !== (previous ?? '')) {
        throw Error('파일이 바뀌었습니다. 다시 동기화하세요. ' + name)
      }
      await writer.write(JSON.stringify(record,null,2) + '\n')
      await writer.close()
    } catch (error) {
      await writer.abort().catch(abortError => console.warn('취향 파일 저장 취소 실패',abortError))
      throw error
    }
  }

  async function sync(root, inputs) {
    const local = merge(inputs)
    if (new Set(local.map(r=>r.projectId)).size > 1) throw Error('한 번에 한 프로젝트만 저장할 수 있습니다.')
    const create = local.some(r=>r.votes.length > 0)
    let folder
    try {
      folder = await root.getDirectoryHandle(folderName,{create})
    } catch (error) {
      if (!create && error.name === 'NotFoundError') return {records:local,written:0}
      throw Error('선택한 폴더에 접근할 수 없습니다. 폴더 권한을 확인하세요.',{cause:error})
    }
    const remote = []
    const source = new Map()
    // Validate the complete set before the first write, including any synced conflict copies.
    let reading
    try {
      for await (const [name,handle] of folder.entries()) {
        if (handle.kind !== 'file' || !name.startsWith('taste-') || !name.endsWith('.json')) continue
        reading = name
        const text = await (await handle.getFile()).text()
        const record = validate(JSON.parse(text))
        if (fileName(record) !== name) invalid()
        source.set(name,text)
        remote.push(record)
        reading = null
      }
    } catch (error) {
      if (!reading) throw Error('취향 폴더를 열 수 없습니다. 읽기 권한을 확인하세요.',{cause:error})
      throw Error('취향 파일을 읽지 못했습니다. 형식이나 충돌 사본을 확인하세요. ' + reading,{cause:error})
    }
    const merged = merge(remote, local)
    let written = 0
    // Remote records win ties. Do not create a file for a review that was never shared.
    for (const record of merged) {
      const name = fileName(record)
      const previous = source.get(name)
      if (previous === undefined ? !record.votes.length : JSON.parse(previous).updatedAt >= record.updatedAt) continue
      try {
        await writeOne(folder,record,previous)
        written++
      } catch (error) {
        throw Error('저장 중단 · 완료 ' + written + '건. 파일이나 쓰기 권한을 확인하세요. ' + name,{cause:error})
      }
    }
    return {records:merged,written}
  }
  return {records,merge,tally,pack,unpack,sync}
})()

// The offline HTML and the optional Node CLI use the same validator.
if (typeof module !== 'undefined' && module.exports) module.exports = tasteStore
