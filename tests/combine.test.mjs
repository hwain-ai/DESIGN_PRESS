import {test} from 'node:test'
import assert from 'node:assert/strict'
import chatMixes from '../examples/chat-apps/combine.mjs'
import {createMixer} from '../skills/design-studio/scripts/combine.mjs'

const {generate,validate}=chatMixes
const rules=(length=6)=>Array.from({length},()=>({locked:null,blocked:[],scores:{}}))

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

test('one or two axes require as many different sources as will fit',()=>{
  const picks=[3,11,47]
  const single=createMixer({size:48,axisCount:1})
  assert.deepEqual(single.generate(picks,rules(1)),[[3],[11],[47]])
  assert.equal(single.validate([47],picks,rules(1)),true)
  assert.equal(single.validate([48],[3,11,48],rules(1)),false)
  const pair=createMixer({size:48,axisCount:2})
  const constraints=rules(2)
  const rows=pair.generate(picks,constraints)
  assert.equal(rows.length,6)
  assert.ok(rows.every(m=>m[0]!==m[1]&&pair.validate(m,picks,constraints)))
  assert.equal(pair.validate([3,3],picks,constraints),false)
  constraints.forEach(c=>c.locked=3)
  assert.deepEqual(pair.generate(picks,constraints),[])
  assert.deepEqual(pair.generate(picks,constraints,false),[[3,3]])
  constraints[0].blocked=[3]
  assert.deepEqual(pair.generate(picks,constraints,false),[])
  assert.throws(()=>createMixer({size:2,axisCount:1}),RangeError)
  assert.throws(()=>createMixer({size:3,axisCount:0}),RangeError)
})

test('an optional score replaces saved scores and only receives complete feasible mixes',()=>{
  const picks=[2,3,4],constraints=rules(3)
  constraints[0].scores[2]=100
  const base=createMixer({size:5,axisCount:3})
  assert.equal(base.generate(picks,constraints)[0][0],2)
  let calls=0
  const mixer=createMixer({size:5,axisCount:3,score(mix,received){
    calls++
    assert.equal(received,constraints)
    assert.ok(base.validate(mix,picks,received))
    return mix[0]
  }})
  assert.equal(mixer.generate(picks,constraints)[0][0],4)
  assert.equal(calls,6)
})

test('large searches keep high-scoring prefixes and rare sources across many locked axes',()=>{
  const picks=[0,12,63],constraints=rules(80)
  for(const [i,rule] of constraints.entries()){
    if(i===79)rule.locked=63
    else if(i>=40)rule.locked=0
    else {
      rule.blocked=[63]
      rule.scores[0]=i+1
    }
  }
  const mixer=createMixer({size:64,axisCount:80})
  const rows=mixer.generate(picks,constraints)
  assert.equal(rows.length,18)
  assert.equal(new Set(rows.map(String)).size,18)
  assert.deepEqual(rows[0],[12,...Array(78).fill(0),63])
  assert.ok(rows.every(row=>mixer.validate(row,picks,constraints)))
  assert.deepEqual(mixer.generate(picks,constraints),rows)
})

test('large searches vary late comparison axes and bound the number of complete scores',()=>{
  const picks=[1,2,3],constraints=rules(50)
  let calls=0
  const mixer=createMixer({size:4,axisCount:50,diversity:[46,49],score(mix){
    calls++
    assert.equal(mix.length,50)
    return mix[0]
  }})
  const rows=mixer.generate(picks,constraints)
  assert.equal(rows.length,18)
  assert.ok(calls<=729)
  for(let i=0;i<rows.length;i+=3)for(const axis of [46,49]){
    assert.equal(new Set(rows.slice(i,i+3).map(row=>row[axis])).size,3)
  }
})
