// A product can expose interactive states that a static preview cannot show.
// The chosen variant and comments stay independent of edits inside these three previews.
function createPartSamples(controls){
 let sample=0
 const cleanups=[]
 function release(){
   for(const cleanup of cleanups.splice(0))cleanup()
 }
 function clear(){
   release()
   sample=0
   controls.hidden=true
   controls.replaceChildren()
 }
 function mount(view,host,context){
   if(!view?.mount)return
   const targets=host.querySelectorAll('.part-sample')
   const states=view.samples||[]
   const buttons=states.map((label,i)=>{
     const button=document.createElement('button')
     button.type='button'
     button.textContent=label
     button.dataset.sample=String(i)
     button.onclick=()=>{if(i!==sample)draw(i)}
     return button
   })
   controls.replaceChildren(...buttons)
   controls.hidden=buttons.length===0
   function draw(index){
     release()
     sample=index
     buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===sample)))
     targets.forEach((target,i)=>{
       target.replaceChildren()
       const cleanup=view.mount(target,context(i))
       if(typeof cleanup==='function')cleanups.push(cleanup)
     })
   }
   draw(0)
 }
 return {mount,clear,current:()=>sample}
}
