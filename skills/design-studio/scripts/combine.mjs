const limit=18

function unpack(row){
  const mix=[]
  for(let node=row;node.parent;node=node.parent)mix.push(node.id)
  return mix.reverse()
}

// Equal source sets and comparison axes have the same possible continuations.
// Keep enough prefixes to fill every batch, even if all later axes are locked.
function trim(rows,rankPrefix){
  if(rows.length<=729)return rows
  const counts=new Map()
  // A reference-based match may involve an early choice and a later axis.
  // Prefer promising prefixes before truncation without dropping source diversity.
  if(rankPrefix)for(const row of rows)row.rank=rankPrefix(unpack(row),row.history)
  return rows.sort((a,b)=>rankPrefix?b.rank-a.rank:b.history-a.history).filter(row=>{
    const key=row.mask+':'+row.signature
    const count=counts.get(key)??0
    counts.set(key,count+1)
    return count<limit
  })
}

export function createMixer({size,axisCount,score,rankPrefix,diversity=[0,1]}){
  if(!Number.isSafeInteger(size)||size<3||!Number.isSafeInteger(axisCount)||axisCount<1)
    throw new RangeError('후보는 3개 이상, 비교 항목은 1개 이상이어야 합니다.')
  if(!Array.isArray(diversity)||diversity.length>2||!diversity.every(i=>Number.isInteger(i)&&i>=0))
    throw new RangeError('다양하게 비교할 항목 번호는 최대 두 개까지 지정하세요.')
  const priorities=diversity.filter(i=>i<axisCount)
  const required=Math.min(3,axisCount)

  function choices(picks,constraints){
    if(!Array.isArray(picks)||picks.length!==3||new Set(picks).size!==3||
       ![...picks].every(n=>Number.isInteger(n)&&n>=0&&n<size)||
       !Array.isArray(constraints)||constraints.length!==axisCount)return []
    return Array.from(constraints,rule=>picks.filter(n=>
      rule&&Array.isArray(rule.blocked)&&!rule.blocked.includes(n)&&(rule.locked===null||rule.locked===n)))
  }
  function validate(mix,picks,constraints,requireAll=true){
    const options=choices(picks,constraints)
    return options.length===axisCount&&Array.isArray(mix)&&mix.length===axisCount&&
      (!requireAll||new Set(mix).size===required)&&options.every((ids,i)=>ids.includes(mix[i]))
  }
  function generate(picks,constraints,requireAll=true){
    const options=choices(picks,constraints)
    if(!options.length||options.some(ids=>!ids.length))return []

    // Share prefixes instead of copying the entire mix at each step. Each bit
    // tracks one of the three shortlisted sources, regardless of catalog size.
    let rows=[{mask:0,signature:'',history:0}]
    for(const [i,ids] of options.entries()){
      rows=trim(rows.flatMap(parent=>ids.map(id=>({
        parent,id,mask:parent.mask|(1<<picks.indexOf(id)),
        signature:priorities.includes(i)?parent.signature+','+id:parent.signature,
        history:parent.history+(constraints[i].scores?.[id]??0)
      }))),rankPrefix)
    }
    // Score complete mixes only. For large searches, custom scores rank the
    // surviving candidates. The default additive history is exact after trimming.
    const pool=[]
    for(const row of rows){
      const mix=unpack(row)
      if(requireAll&&new Set(mix).size!==required)continue
      pool.push({mix,score:score?score(mix,constraints,row.history):row.history})
    }
    pool.sort((a,b)=>b.score-a.score)
    const result=[]
    while(pool.length&&result.length<limit){
      const batch=result.slice(result.length-result.length%3)
      let best=0,freshest=-1
      for(let i=0;i<pool.length;i++){
        const {mix}=pool[i]
        const fresh=priorities.reduce((sum,axis)=>2*sum+Number(!batch.some(m=>m[axis]===mix[axis])),0)
        if(fresh>freshest){best=i;freshest=fresh}
        if(freshest===2**priorities.length-1)break
      }
      result.push(pool.splice(best,1)[0].mix)
    }
    return result
  }
  return {generate,validate}
}
