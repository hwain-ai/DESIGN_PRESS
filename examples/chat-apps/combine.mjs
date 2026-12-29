const chatMixes=(()=>{
 // A lock can narrow the shortlist but never override a veto.
 function choices(picks,constraints){
   if(!Array.isArray(picks)||picks.length!==3||new Set(picks).size!==3||
      ![...picks].every(n=>Number.isInteger(n)&&n>=0&&n<10)||
      !Array.isArray(constraints)||constraints.length!==6)return []
   return Array.from(constraints,rule=>picks.filter(n=>
     rule&&Array.isArray(rule.blocked)&&!rule.blocked.includes(n)&&(rule.locked===null||rule.locked===n)))
 }
 function validate(mix,picks,constraints,requireAll=true){
   const options=choices(picks,constraints)
   return options.length===6&&Array.isArray(mix)&&mix.length===6&&(!requireAll||new Set(mix).size===3)&&
     options.every((ids,i)=>ids.includes(mix[i]))
 }
 const menu=n=>[1,5,6].includes(n)?'top':[2,4].includes(n)?'rail':'list'
 function score(mix,constraints){
   const [layout,nav,,type,answer,composer]=mix
   const history=mix.reduce((sum,n,i)=>sum+(constraints[i].scores?.[n]??0),0)
   // Preserve menu footprint and leave room for photos next to a document pane.
   const cramped=[2,7,9].includes(layout)&&[0,4].includes(answer)
   const fit=layout===nav?3:menu(layout)===menu(nav)?2:0
   return history*10+fit+2*(type===answer)+(answer===composer)-3*cramped
 }
 function generate(picks,constraints,requireAll=true){
   const options=choices(picks,constraints)
   if(!options.length)return []
   // At most 3^6 combinations. Rank once, then vary layout and answer in each trio.
   const pool=options.reduce((rows,ids)=>rows.flatMap(row=>ids.map(n=>[...row,n])),[[]])
     .filter(mix=>!requireAll||new Set(mix).size===3)
     .map(mix=>({mix,score:score(mix,constraints)}))
     .sort((a,b)=>b.score-a.score)
   const result=[]
   while(pool.length&&result.length<18){
     const batch=result.slice(result.length-result.length%3)
     let best=0,diversity=-1
     for(let i=0;i<pool.length;i++){
       const {mix}=pool[i]
       const fresh=2*(!batch.some(m=>m[0]===mix[0]))+(!batch.some(m=>m[4]===mix[4]))
       if(fresh>diversity){best=i;diversity=fresh}
       if(diversity===3)break
     }
     result.push(pool.splice(best,1)[0].mix)
   }
   return result
 }
 return {generate,validate}
})()
export default chatMixes
