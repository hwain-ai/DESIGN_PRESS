// Small independent product used by the installed-skill browser test.
const example=(()=>{
  const items=[['방안 노트','A5 · 80매','6,000','4,800'],['잉크 펜','0.5 mm · 검정','3,000','2,400']]
  const steps=roundProject.axes.map(({id})=>({
    id,options:roundProject.catalog.map((item,n)=>({...item,n,sourceName:
      id==='amount'?'Apple HIG · Typography':'Fluent 2 · Card'}))
  }))
  function render([display,amount,buy],index,live){
    const grid=['grid','notes'].includes(display.id)
    const direct=['line','compare'].includes(buy.id)
    const strong=['compare','grid'].includes(amount.id)
    const cards=items.map(([name,description,price,sale],i)=>{
      const button='<button data-buy="'+i+'">'+name+' 담기</button>'
      return '<article><h3>'+name+'</h3><div><s>'+price+'원</s> <strong>'+sale+'원</strong></div>'+
        '<details><summary>상세 정보</summary><p>'+description+'</p>'+(direct?'':button)+'</details>'+
        (direct?button:'')+'</article>'
    }).join('')
    return '<div class="store '+(live?'live':'mini')+'"><b>문구점</b>'+
      '<div class="products '+(grid?'tiles ':'')+(strong?'sale':'')+'">'+cards+'</div>'+
      '<output aria-live="polite">장바구니가 비었습니다.</output></div>'
  }
  function connect(root){
    const counts=items.map(()=>0)
    function onClick(event){
      const button=event.target.closest('[data-buy]')
      if(!button)return
      counts[button.dataset.buy]++
      root.querySelector('output').textContent=items.map(([name],i)=>
        counts[i]?name+' '+counts[i]+'개':'').filter(Boolean).join(' · ')
    }
    root.addEventListener('click',onClick)
    return ()=>root.removeEventListener('click',onClick)
  }
  return {id:'stationery',steps,render,connect}
})();
