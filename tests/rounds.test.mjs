import {test} from 'node:test'
import assert from 'node:assert/strict'
import {prepare,readFeedback} from '../examples/chat-apps/rounds.mjs'

const comment='이 메모는 다음 파일에서 비공개'
const start=()=>({
  format:'design-press-selection-v1',projectId:'chat-apps',round:1,
  reviewId:'76543210-4321-4321-a123-123456789abc',comment,
  shortlist:[{id:'atlas',number:1,title:'여행 리서치',comment},
    {id:'context',number:10,title:'사이드노트',comment},{id:'canvas',number:3,title:'캔버스',comment}]
})
const variants=()=>[[0,2,9,0,2,9],[9,9,2,2,0,0],[2,0,0,9,9,2]]
  .map((mix,i)=>({title:'시안 '+i,why:'새 구성 '+i,mix}))
const next=()=>({...start(),round:2,choice:1,previous:variants().map(v=>({...v,comment})),
  decisions:['layout','navigation','palette','type','answer','composer'].map((id,i)=>
    ({id,choice:i===0?0:null,comment,locked:i===0}))})

test('suggestions and HTML data omit all private fields and preserve original numbering',()=>{
  const data=start(),before=structuredClone(data)
  const {suggestions}=prepare(data)
  assert.equal(suggestions.length,18)
  for(const mix of suggestions)assert.deepEqual([...new Set(mix)].sort(),[0,2,9])
  const result=prepare(data,variants())
  assert.deepEqual(result,{round:2,reviewId:data.reviewId,
    shortlist:data.shortlist.map(({id,number,title})=>({id,number,title})),variants:variants()})
  assert.ok(!JSON.stringify(prepare(data)).includes(comment))
  assert.deepEqual(data,before)
})

test('later rounds retain locks by source, allow subsets and do not forward comments',()=>{
  const data=next()
  data.shortlist=prepare(start(),variants()).shortlist
  const {suggestions}=prepare(data)
  assert.ok(suggestions.length===18&&suggestions.every(mix=>mix[0]===0))
  const plans=variants()
  for(const [i,v] of plans.entries())v.mix=[0,0,0,0,0,[0,2,9][i]]
  const result=prepare(data,plans)
  assert.equal(result.round,3)
  assert.ok(!JSON.stringify(result).includes(comment))
  const again={...data,round:3,previous:result.variants.map(v=>({...v,comment:''}))}
  assert.equal(prepare(again,plans).round,4)
  assert.throws(()=>prepare(data,variants()))
  data.decisions.forEach(d=>{d.locked=true;d.choice=0})
  assert.throws(()=>prepare(data),/고정/)
})

test('reject mismatched identifiers, missing axes, invalid choices and malformed history',()=>{
  for(const change of [
    d=>d.projectId='other',d=>d.format='other',d=>d.reviewId='bad',d=>d.round=-1,
    d=>d.shortlist[0].title=comment,d=>d.shortlist[0].id='paper',d=>d.shortlist[0].number='1',
    d=>d.shortlist[2]=d.shortlist[0],d=>d.choice=3,d=>d.decisions.pop(),
    d=>d.decisions[0].choice=null,d=>d.decisions[1].id='layout',d=>d.previous[1].mix[4]=8,
    d=>d.previous[1].mix.fill(2),d=>d.comment={},d=>d.previous[0].comment=42
  ]){
    const data=next()
    change(data)
    assert.throws(()=>prepare(data))
  }
})

test('reject unsafe public text, duplicate mixes and out-of-scope designs',()=>{
  for(const change of [
    v=>v.pop(),v=>v[1].mix=v[0].mix,v=>v[0].mix[0]=7,v=>v[0].mix[0]='0',
    v=>v[0].mix.fill(0),v=>v[0].title='</script>',v=>v[0].why=comment,v=>v[1].why=' ',
    v=>v[0].why='private@example.org',v=>v[0].comment=comment
  ]){
    const plans=variants()
    change(plans)
    assert.throws(()=>prepare(start(),plans))
  }
})

const feedback=(round=1)=>({
  format:'design-press-feedback-v1',projectId:'chat-apps',reviewId:start().reviewId,round,decision:'reject-all',
  taste:{dislikes:[],mood:[],layout:[],color:[],comment:'여백을 넉넉하게'},
  rejected:round===1?['atlas','focus','canvas','inbox','cards','paper','sources','tasks','code','context']
    .map(id=>({id,title:'시안 '+id})):variants().map(({title,mix},i)=>({id:'ABC'[i],title,mix})),
  fixed:round===1?[]:[{id:'layout',source:0}]
})

test('rejecting ten directions needs no shortlist and a single answer is enough',()=>{
  for(const key of ['comment','dislikes','mood','layout','color']){
    const data=feedback()
    data.taste.comment=''
    data.taste[key]=key==='comment'?'가'.repeat(1200):['차분하고 단정한']
    const before=structuredClone(data)
    assert.deepEqual(readFeedback(data),{next:'new-directions',count:10,round:2,
      fixed:[],taste:before.taste,rejected:before.rejected})
    assert.deepEqual(data,before)
  }
})

test('rejecting variants preserves source numbers and locks without generating combinations',()=>{
  const data=feedback(4)
  data.taste.color=Array.from({length:10},(_,i)=>'색상 '+i)
  const result=readFeedback(data)
  assert.deepEqual(result,{next:'new-variants',count:3,round:5,
    fixed:data.fixed,taste:data.taste,rejected:data.rejected})
  data.rejected[0].mix[0]=8
  assert.equal(result.rejected[0].mix[0],0)
})

test('invalid feedback, empty answers and malformed rejections or locks fail',()=>{
  for(const change of [
    d=>d.format='other',d=>d.projectId='other',d=>d.decision='accept',d=>d.round=0,
    d=>d.reviewId='bad',d=>d.round=Number.MAX_SAFE_INTEGER,d=>d.taste=null,
    d=>d.taste.comment='  ',d=>d.taste.comment='가'.repeat(1201),d=>d.taste.layout='bad',
    d=>d.taste.mood=[false],d=>d.taste.color=Array(11).fill('색상'),d=>d.taste.dislikes=['x'.repeat(1201)],
    d=>d.rejected.pop(),d=>d.rejected[0].title='',d=>d.rejected[1].id='A',
    d=>d.rejected[1].mix.pop(),d=>d.rejected[0].mix[0]=10,d=>d.rejected[0].mix[1]='1',
    d=>d.fixed[0].source=-1,d=>d.fixed[0].id='other',d=>d.fixed.push(d.fixed[0])
  ]){
    const data=feedback(2)
    change(data)
    assert.throws(()=>readFeedback(data))
  }
  assert.throws(()=>readFeedback({...feedback(),fixed:[{id:'layout',source:0}]}))
  assert.throws(()=>readFeedback({...feedback(),rejected:feedback(2).rejected}))
})
