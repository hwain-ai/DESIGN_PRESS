import {test} from 'node:test'
import assert from 'node:assert/strict'
import chatMixes from '../examples/chat-apps/combine.mjs'

const {generate,validate}=chatMixes
const rules=()=>Array.from({length:6},()=>({locked:null,blocked:[],scores:{}}))

test('all 120 shortlists produce six distinct batches with three layouts and answers each',()=>{
  let count=0
  for(let a=0;a<8;a++)for(let b=a+1;b<9;b++)for(let c=b+1;c<10;c++){
    const picks=[a,b,c],constraints=rules(),rows=generate(picks,constraints)
    assert.equal(rows.length,18)
    assert.equal(new Set(rows.map(String)).size,18)
    for(const mix of rows){
      assert.equal(mix.length,6)
      assert.deepEqual([...new Set(mix)].sort(),picks)
      assert.ok(validate(mix,picks,constraints))
    }
    for(let i=0;i<18;i+=3)for(const axis of [0,4]){
      assert.equal(new Set(rows.slice(i,i+3).map(mix=>mix[axis])).size,3)
    }
    count++
  }
  assert.equal(count,120)
})

test('locks, vetoes and saved scores apply without changing inputs',()=>{
  const picks=[9,0,2],constraints=rules()
  constraints[0].locked=0
  constraints[1].blocked=[0,9]
  constraints[2].scores={9:2,2:-1}
  const before=JSON.stringify([picks,constraints])
  const rows=generate(picks,constraints)
  assert.equal(rows.length,18)
  assert.ok(rows.every(m=>m[0]===0&&m[1]===2&&validate(m,picks,constraints)))
  assert.equal(new Set(rows.slice(0,3).map(m=>m[4])).size,3)
  assert.ok(rows.slice(0,3).every(m=>m[2]===9))
  assert.equal(JSON.stringify([picks,constraints]),before)
  assert.deepEqual(generate(picks,constraints),rows)
})

test('return only feasible variants and never relax a conflicting constraint',()=>{
  const picks=[0,1,2],constraints=rules()
  constraints.slice(0,4).forEach(rule=>rule.locked=0)
  assert.equal(generate(picks,constraints).length,2)
  constraints[4].blocked=[1]
  assert.deepEqual([...generate(picks,constraints)[0]],[0,0,0,0,2,1])
  constraints[4].locked=1
  assert.equal(generate(picks,constraints).length,0)
  constraints[4].locked=0
  assert.equal(generate(picks,constraints).length,0)
})

test('a split layout favors a compact answer but recorded preferences take precedence',()=>{
  const picks=[2,0,4],constraints=rules()
  constraints[0].locked=2
  assert.equal(generate(picks,constraints)[0][4],2)
  constraints[4].scores={0:2}
  assert.equal(generate(picks,constraints)[0][4],0)
})

test('validation rejects edited lists, missing sources, locks and vetoes',()=>{
  const constraints=rules(),picks=[0,1,2],mix=[0,1,2,1,2,0]
  constraints[0].locked=0
  constraints[4].blocked=[0]
  assert.ok(validate(mix,picks,constraints))
  for(const invalid of [null,[],mix.slice(1),[...mix,0],[1,1,2,1,2,0],[0,1,2,1,0,0],
    [0,1,0,1,1,0],[0,1,2,3,2,0],[0,1,'2',1,2,0],[0,1,2,,2,0]]){
    assert.equal(validate(invalid,picks,constraints),false)
  }
  for(const invalid of [[0,1,1],[0,1,10],[0,1],[0,1,2,3]]){
    assert.equal(validate(mix,invalid,constraints),false)
    assert.equal(generate(invalid,constraints).length,0)
  }
})
