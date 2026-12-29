import test from 'node:test'
import assert from 'node:assert/strict'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { backup } from '../scripts/private-backup.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const dir = resolve(root,'../fictional-preferences')
const repo = 'demo-user/taste-private'
const args = ['--dir', dir, '--repo', repo]
const push = [...args, '--push']
const record = {
  schemaVersion: 1, projectId: 'sample-app', reviewId: '76543210-4321-4321-a123-123456789abc',
  updatedAt: '2026-10-22T05:00:00.000Z', votes: [{ step:'menu', id:'menu-1', trait:'상단 메뉴', value:1 }],
}
const info = {
  id: 'abc', nameWithOwner: repo, isPrivate: true, visibility:'PRIVATE', viewerPermission:'WRITE',
  isArchived:false, isMirror:false, isFork:false,
}
const filename = r => 'taste-' + r.projectId + '-' + r.reviewId + '.json'
const endpoint = r => 'repos/' + repo + '/contents/design-press-taste/' + filename(r)

// All tests use in-memory files and synthetic gh calls. No external commands or writes.
function fixture(local=[record], remote=[]) {
  const files = new Map(local.map(r=>[filename(r),JSON.stringify(r)]))
  files.set('design-decisions.json','private comments')
  files.set('unrelated.txt','ignored')
  const disk = {
    realpathSync:p=>p, readdirSync:()=>[...files.keys()],
    lstatSync:()=>({isDirectory:()=>true,isFile:()=>true,size:250}),
    readFileSync:file=>files.get(basename(file)),
  }
  const saved = new Map(remote.map(r=>[endpoint(r), r]))
  const writes = [], calls=[]
  const gh = (argv, body)=>{
    calls.push(argv)
    if (argv[0]==='repo') {
      assert.deepEqual(argv.slice(0,4),['repo','view',repo,'--json'])
      return info
    }
    assert.deepEqual(argv.slice(0,3),['api','--hostname','github.com'])
    const path=argv[3]
    assert.ok(local.some(r=>endpoint(r)===path))
    if (body) {
      assert.deepEqual(argv.slice(4),['--method','PUT','--input','-'])
      writes.push(body)
      saved.set(path, JSON.parse(Buffer.from(body.content,'base64').toString()))
      return {}
    }
    return saved.has(path) ? {
      sha:'abc', type:'file', path:path.split('/contents/')[1], encoding:'base64',
      content:Buffer.from(JSON.stringify(saved.get(path))).toString('base64'),
    } : null
  }
  return {disk,files,calls,writes,saved,gh}
}

test('default dry run is offline, unrelated files are never included',()=>{
  const f=fixture()
  assert.match(backup(args,f), /로컬 기록 1건/)
  assert.equal(f.calls.length,0)
  assert.throws(()=>backup(['--dir',root,'--repo',repo,'--push'],f), /바깥/)
  assert.throws(()=>backup([...push,'--repo','wrong/repo'],f))
  assert.throws(()=>backup(['--dir',dir,'--repo','evil.invalid/user/repo','--push'],f))
  assert.equal(f.calls.length,0)
})

test('unrecognized metadata, extra comments and unsafe labels stop before gh',()=>{
  for(const item of [
    {...record,comment:'never upload'},
    {...record,votes:[{...record.votes[0],comment:'never upload'}]},
    {...record,votes:[{...record.votes[0],trait:'https://example.invalid/secret'}]},
    {...record,votes:[{...record.votes[0],trait:'private@example.invalid'}]},
    {...record,votes:[{...record.votes[0],value:4}]},
    {...record,reviewId:'invalid'},
  ]){
    const f=fixture([item])
    assert.throws(()=>backup(push,f),/점수 기록/)
    assert.equal(f.calls.length,0)
  }
  const f=fixture()
  f.files.set('taste-conflict.json',JSON.stringify(record))
  assert.throws(()=>backup(push,f),/점수 기록/)
  assert.equal(f.calls.length,0)
})

test('public, internal, forks, unverified permissions or mismatched names are refused',()=>{
  for(const patch of [{visibility:'PUBLIC'},{visibility:'INTERNAL'},{isPrivate:false},{isFork:true},
                      {viewerPermission:'READ'},{id:null},{isMirror:true},{isArchived:true},{nameWithOwner:'other/taste'}]){
    const f=fixture()
    f.gh=()=>({...info,...patch})
    assert.throws(()=>backup(push,f),/비공개/)
  }
})

test('creates and updates by SHA, skips identical records and avoids duplicate uploads',()=>{
  const f=fixture()
  backup(push,f)
  assert.deepEqual(f.saved.get(endpoint(record)),record)
  assert.equal(f.writes[0].sha, undefined)
  backup(push,f)
  assert.equal(f.writes.length,1)
  const next={...record,updatedAt:'2026-10-23T00:00:00.000Z',votes:[]}
  f.files.set(filename(record),JSON.stringify(next))
  backup(push,f)
  assert.equal(f.writes[1].sha,'abc')
  assert.deepEqual(f.saved.get(endpoint(record)),next)
  const neverShared=fixture([next])
  backup(push,neverShared)
  assert.equal(neverShared.writes.length,0)
})

test('newer remote, same-time disagreement or malformed content abort the entire plan',()=>{
  const second={...record,reviewId:'87654321-4321-4321-a123-123456789abc'}
  for(const patch of [{updatedAt:'2026-10-23T00:00:00.000Z'},{votes:[]},{comment:'bad'}]){
    const f=fixture([record,second],[{...second,...patch}])
    assert.throws(()=>backup(push,f))
    assert.equal(f.writes.length,0)
  }
})

test('private visibility and repository identity rechecked before each write',()=>{
  const f=fixture()
  let inspections=0
  const gh=(argv,body)=>argv[0]==='repo'&&++inspections===2?{...info,id:'replaced'}:f.gh(argv,body)
  assert.throws(()=>backup(push,{...f,gh}),/변경/)
  assert.equal(f.writes.length,0)
})
