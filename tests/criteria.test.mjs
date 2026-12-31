import assert from 'node:assert/strict'
import {test} from 'node:test'
import {compileCriteria} from '../skills/design-studio/scripts/criteria.mjs'
import {createRounds} from '../skills/design-studio/scripts/rounds.mjs'

// No product-specific code is passed to the mixer. IDs, not array positions, bind rules.
const named=id=>({id,title:id})
const project={
  id:'catalog',title:'상품 목록',
  catalog:['tiles','compact','browse','detail'].map(named),
  axes:['layout','price','action','details'].map(named)
}
const source={
  name:'Fluent Card',kind:'rule',url:'https://fluent2.microsoft.design/components/web/react/core/card/usage',
  via:['docs'],observed:'한 상품의 정보와 관련 동작은 같은 카드에 둔다.',usage:'여러 상품을 볼 때 구매 대상이 분명해야 한다.'
}
const references={mode:'reference',sources:[source]}
const rule={
  id:'shop',source:source.name,evidence:'한 상품의 정보와 관련 동작',weight:3,
  reason:'타일에서 가격과 구매 버튼을 같이 찾을 수 있다.',
  when:{layout:['tiles','browse'],action:['compact']},
  verify:'상품을 두 개 띄우고 두 번째 상품에서 구매를 눌러 상품명을 확인한다.'
}
const spec={
  projectId:project.id,goal:'여러 상품의 가격을 비교하고 원하는 상품을 고른다.',
  diversity:['details'],criteria:[rule]
}
const rules=length=>Array.from({length},()=>({locked:null,blocked:[],scores:{}}))
const selection={
  format:'design-press-selection-v1',projectId:project.id,round:1,
  reviewId:'01df6977-8094-495b-9c87-fc13d546b288',comment:'private common note',
  order:project.axes.map(a=>a.id),shortlist:[4,2,1].map(number=>({
    ...project.catalog[number-1],number,comment:'private wish '+number
  }))
}

test('a grounded combination changes rank, reports its evidence and never consumes private notes',()=>{
  const {mixer,report}=compileCriteria(project,references,spec)
  const initial=createRounds(project).prepare(selection)
  const {prepare}=createRounds(project,mixer)
  const plan=prepare(selection)
  assert.notDeepEqual(plan.suggestions[0],initial.suggestions[0])
  const first=plan.suggestions[0]
  assert.equal(first[0],0)
  assert.equal(first[2],1)
  const result=report(plan.suggestions)
  assert.deepEqual(result.results[0],{mix:first,points:3,matched:['shop']})
  assert.equal(result.criteria[0].url,source.url)
  assert.equal(result.criteria[0].verify,rule.verify)
  assert.equal(result.criteria[0].observed,source.observed)
  assert.ok(!JSON.stringify({plan,result}).includes('private'))
  assert.equal(new Set(plan.suggestions.slice(0,3).map(m=>m[3])).size,3)
  const changed=structuredClone(selection)
  changed.comment='private different opinion'
  assert.deepEqual(prepare(changed),plan)
  const penalty=compileCriteria(project,references,{...spec,criteria:[{...rule,weight:-3}]})
  assert.deepEqual(penalty.report([first]).results[0],{mix:first,points:-3,matched:['shop']})
  assert.equal(penalty.report([createRounds(project,penalty.mixer).prepare(selection).suggestions[0]]).results[0].points,0)
})

test('locks, exclusions and explicit choices win over any project score',()=>{
  const another={...rule,id:'compact',when:{price:['compact']},weight:5}
  const {mixer}=compileCriteria(project,references,{...spec,criteria:[rule,another]})
  const limits=rules(4)
  limits[1].scores[3]=1
  assert.equal(mixer.generate([3,1,0],limits)[0][1],3)
  limits[1].locked=3
  limits[2].blocked=[1]
  const rows=mixer.generate([3,1,0],limits)
  assert.ok(rows.length>=3)
  assert.ok(rows.every(m=>m[1]===3&&m[2]!==1))
  assert.equal(mixer.validate([0,1,1,3],[3,1,0],limits),false)
  limits[1].blocked=[3]
  assert.deepEqual(mixer.generate([3,1,0],limits),[])
})

test('rule conditions bind by project ID and axis IDs even when the catalog is reordered',()=>{
  const swapped={...project,catalog:project.catalog.toReversed(),axes:project.axes.toReversed()}
  const {when,...definition}=rule
  const match={...definition,id:'pair',weight:1,same:['layout','price']}
  const {report}=compileCriteria(swapped,references,{...spec,criteria:[rule,match]})
  const results=report([[1,2,3,3],[1,2,2,0],[1,2,2,2]]).results
  assert.deepEqual(results.map(v=>v.points),[4,0,1])
  assert.throws(()=>report([[1,2]]))
  assert.throws(()=>report([[0,1,2,4]]))
})

test('project evidence, weights, unknown IDs and unsupported instructions are checked before ranking',()=>{
  const reject=bad=>assert.throws(()=>compileCriteria(project,references,bad),/design-criteria/)
  for(const update of [
    {projectId:'other'},{goal:'  '},{criteria:[]},{criteria:[rule,rule]},
    {diversity:['price','price']},{diversity:['not-here']},{diversity:['action','layout','price']},
    {import:'module.js'}
  ])reject({...spec,...update})
  for(const change of [
    {id:'bad ID'},{source:'missing'},{evidence:'an invented observation'},
    {reason:''},{verify:''},{weight:0},{weight:1.5},{weight:100},{weight:'4'},
    {when:{}},{when:{wrong:['tiles']}},{when:{price:[]}},{when:{layout:['other']}},
    {when:{price:['compact','compact']}},{when:{price:'compact'}},
    {same:['layout','price']},{eval:'process.exit(1)'},
    {when:JSON.parse('{"__proto__":["tiles"]}')}
  ])reject({...spec,criteria:[{...rule,...change}]})
  for(const sources of [[source,source],[{...source,kind:'photo'}],[{...source,observed:'changed'}]]){
    assert.throws(()=>compileCriteria(project,{mode:'reference',sources},spec),/design-criteria/)
  }
})

test('a high-value early decision survives pruning for products with many comparison axes',()=>{
  const axes=Array.from({length:24},(_,i)=>named('item'+i))
  const large={...project,axes}
  const {mixer}=compileCriteria(large,references,{...spec,diversity:['item20'],criteria:[
    {...rule,when:{item0:['browse'],item1:['browse'],item23:['tiles']}}
  ]})
  const rows=mixer.generate([0,1,2],rules(24))
  assert.equal(rows.length,18)
  assert.deepEqual(rows[0].slice(0,2),[2,2])
  assert.equal(rows[0].at(-1),0)
})
