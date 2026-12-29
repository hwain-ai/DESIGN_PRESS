import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const file = new URL('../skills/design-studio/assets/shared/taste.js', import.meta.url)
const store = runInNewContext(readFileSync(file,'utf8')+'\ntasteStore', {console})
const project = 'example'
const steps = [{id:'style', options:[
  {id:'style-0',trait:'기본',title:'시안 이름'},
  {id:'style-1',trait:'별도 도구'},
  {id:'style-2',trait:'말풍선'}
]}]
const review = {
  id:'00000000-0000-4000-8000-000000000001', approved:true, use:true, date:'2026-01-01T00:00:00.000Z',
  rows:[{choice:'style-0',declined:['style-2'],comment:'사용자 비공개 의견'}],
  requests:[{reason:'거절 사유'}], attachment:'보고서.xlsx'
}
const newer = '2026-02-01T00:00:00.000Z'
const records = (...rounds) => store.records(rounds,steps,project)
const rows = records(review)
const row = rows[0]
const later = records({...review,use:false,date:newer})
const filename = 'taste-'+project+'-'+review.id+'.json'

// Model a browser directory entirely in memory. File changes are visible only after close.
function directory() {
  const files = new Map()
  const root = {
    created:false, writes:0, files,
    async getDirectoryHandle(name,{create}) {
      assert.equal(name,'design-press-taste')
      if (!this.created && !create) throw new DOMException('missing','NotFoundError')
      this.created=true
      return {
        async *entries() {
          for (const key of files.keys()) yield [key,handle(key)]
        },
        async getFileHandle(key,{create}) {
          if (!files.has(key)) {
            assert.equal(create,true)
            files.set(key,'')
          }
          return handle(key)
        }
      }
    }
  }
  function handle(key) {
    return {
      kind:'file',
      async getFile() {
        const data=files.get(key)
        return {text:async()=>data}
      },
      async createWritable() {
        root.beforeWrite?.()
        let pending
        return {
          async write(data) {
            if (root.failWrite) throw Error('write failed')
            pending=data
          },
          async close() { files.set(key,pending); root.writes++ },
          async abort() { pending=undefined }
        }
      }
    }
  }
  return root
}

test('exports only allowed fields, explicit choices and rejections',()=>{
  assert.equal(records({...review,approved:false}).length,0)
  assert.deepEqual(JSON.parse(JSON.stringify(rows)),[{
    schemaVersion:1, projectId:project, reviewId:review.id, updatedAt:review.date,
    votes:[{step:'style',id:'style-0',trait:'기본',value:1},{step:'style',id:'style-2',trait:'말풍선',value:-1}]
  }])
  const deselected = records({...review,rows:[{...review.rows[0],rate:false}]})[0]
  assert.equal(deselected.votes.length,1)
  assert.equal(deselected.votes[0].value,-1)
  assert.equal(later[0].votes.length,0)
  const packed = store.pack([{...row,comment:'비공개',votes:row.votes.map(v=>({...v,note:'비공개'}))}])
  assert.equal(JSON.stringify(packed).includes('비공개'),false)
  assert.deepEqual(store.unpack(packed),rows)
})

test('invalid schema, dates, paths and ambiguous votes are blocked',()=>{
  for (const broken of [
    {projectId:'../leak'}, {reviewId:'file'}, {updatedAt:'2026'}, {schemaVersion:2},
    {votes:[row.votes[0],row.votes[0]]}, {votes:[{...row.votes[0],value:4}]}
  ]) assert.throws(()=>store.pack([{...row,...broken}]),/형식/)
  assert.throws(()=>store.unpack({format:'forma-v1',state:{}}),/형식/)
  assert.throws(()=>store.merge(rows,[{...row,votes:[]}]),/같은 시각/)
})

test('repeated imports are idempotent, newer opt-outs replace old scores in both orders',()=>{
  assert.deepEqual(store.merge(rows,rows),rows)
  assert.deepEqual(store.merge(rows,later),later)
  assert.deepEqual(store.merge(later,rows),later)
  assert.equal(store.tally(store.merge(rows,later),steps,project).sessions,0)
  assert.equal(store.merge(rows,[{...row,votes:[...row.votes].reverse()}]).length,1)
})

test('tally ranks only matching records for this project and does not count duplicates',()=>{
  const extra = {...review,id:review.id.slice(0,-1)+'2'}
  const all = store.merge(rows,rows,records(extra),[{...row,projectId:'another'}])
  const stats = store.tally(all,steps,project)
  assert.equal(stats.sessions,2)
  assert.equal(stats.tally.length,2)
  assert.equal(stats.tally[0].score,2)
  assert.equal(stats.suggestions[0],'기본')
  assert.equal(stats.avoid[0],'말풍선')
  assert.equal(store.tally(all,steps,'another').sessions,1)
  assert.equal(store.tally(all,steps,'unknown').sessions,0)
})

test('read without history and first-time opt-out create no files',async()=>{
  const root=directory()
  assert.equal((await store.sync(root,[])).written,0)
  assert.equal((await store.sync(root,later)).written,0)
  assert.equal(root.created,false)
  assert.equal(root.files.size,0)
})

test('sync exchanges two projects without overwriting newer records or duplicating votes',async()=>{
  const root=directory()
  const other=[{...row,projectId:'another'}]
  assert.equal((await store.sync(root,rows)).written,1)
  assert.equal((await store.sync(root,rows)).written,0)
  root.files.set('receipts.json','unrelated')
  assert.equal((await store.sync(root,other)).written,1)
  const read = await store.sync(root,[])
  assert.equal(read.records.length,2)
  assert.equal((await store.sync(root,later)).written,1)
  assert.equal((await store.sync(root,rows)).written,0)
  assert.equal(root.writes,3)
  assert.equal(JSON.parse(root.files.get(filename)).votes.length,0)
  assert.equal(root.files.get('receipts.json'),'unrelated')
  await assert.rejects(store.sync(root,[...rows,...other]),/한 프로젝트/)
})

test('malformed remote files and conflicts stop sync before writing',async()=>{
  const root=directory()
  await store.sync(root,rows)
  await assert.rejects(store.sync(root,[{...row,votes:[]}]),/같은 시각/)
  root.files.set('taste-conflict.json',JSON.stringify(row))
  await assert.rejects(store.sync(root,later),/충돌 사본/)
  root.files.set('taste-conflict.json','{')
  await assert.rejects(store.sync(root,later),/충돌 사본/)
  assert.equal(root.writes,1)
})

test('write errors and concurrent edits preserve the existing record',async()=>{
  const root=directory()
  await store.sync(root,rows)
  const original=root.files.get(filename)
  root.failWrite=true
  await assert.rejects(store.sync(root,later),/저장 중단/)
  assert.equal(root.files.get(filename),original)
  root.failWrite=false
  root.beforeWrite=()=>root.files.set(filename,'changed')
  await assert.rejects(store.sync(root,later),/저장 중단/)
  assert.equal(root.files.get(filename),'changed')
  assert.equal(root.writes,1)
})
