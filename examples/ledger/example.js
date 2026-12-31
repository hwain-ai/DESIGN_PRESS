// A standalone, fictional household book. Each live preview has its own in-memory entries.
const example=(()=>{
  const week=[
    [['산책길 커피',4800,'식비'],['모퉁이 마트',32100,'생활']],
    [['시장 국수',9000,'식비']],
    [['동네 서점',13400,'문화'],['버스',1500,'교통']],
    [['점심 식사',12500,'식비']],
    [['베이커리',6500,'식비']],
    [['영화관',14000,'문화']],
    [['우편 발송',3500,'생활']]
  ]
  const days='일토금목수화월'
  const cost=rows=>rows.reduce((sum,row)=>sum+row[1],0)
  const amount=n=>n.toLocaleString('ko-KR')+'원'
  const groups=['journal','week','calendar','compare']
  const folded=['journal','total','reserve']
  const low=['calendar','pocket','reserve']
  const steps=roundProject.axes.map(axis=>({
    id:axis.id,options:roundProject.catalog.map(({id},n)=>({id,n,sourceName:
      axis.id==='summary'?'Apple HIG · Typography':axis.id==='details'&&folded.includes(id)?
        'Fluent 2 · Accordion':'Fluent 2 · Layout'}))
  }))
  function summary(id,rows){
    const budget=1200000,spent=552000+cost(rows[0])-cost(week[0]),left=budget-spent
    const remaining='남은 예산 '+amount(left)
    const stats={
      overview:['이번 달 남은 예산',left,'월 예산 '+amount(budget)],
      pace:['하루에 쓸 수 있는 금액',Math.floor(left/17),remaining],
      journal:['오늘 지출',cost(rows[0]),remaining],
      week:['이번 주 지출',cost(rows.flat()),remaining],
      categories:['이번 주 식비',cost(rows.flat().filter(r=>r[2]==='식비')),remaining],
      total:['6월 누적 지출',spent,remaining],
      calendar:['이번 달 남은 예산',left,'6월 14일 기준'],
      pocket:['바로 쓸 수 있는 예산',left,'오늘 지출 '+amount(cost(rows[0]))],
      compare:['지난달 같은 날보다',Math.abs(spent-585000),remaining],
      reserve:['이번 달 남은 예산',left,'남기고 싶은 금액 200,000원']
    }
    const [label,n,info]=stats[id]
    const meter=['overview','total','reserve'].includes(id)
      ?'<div class="lg-meter"><i style="width:'+Math.min(100,100*spent/budget)+'%"></i></div>':''
    const bars=['week','journal','compare'].includes(id)
      ?'<div class="lg-bars" aria-hidden="true">'+rows.map(day=>'<i style="height:'+Math.max(5,100*cost(day)/Math.max(...rows.map(cost)))+'%"></i>').reverse().join('')+'</div>':''
    return '<section class="lg-summary '+id+'"><small>'+label+'</small><strong data-amount>'+amount(n)+
      (id==='compare'?(spent>585000?' 더':spent<585000?' 덜':' 차이'):'')+'</strong>'+meter+bars+'<small>'+info+'</small></section>'
  }
  function content(ids,rows,selected=0){
    const [hero,history,action,details]=ids
    const add='<button type="button" class="lg-add" data-add>＋ 지출 추가</button>'
    const top=['overview','total','week'].includes(action)
    const bottom=low.includes(action)
    const accordion=folded.includes(details)
    const dates=['calendar','week','pace'].includes(details)
    const tabs=dates?'<nav class="lg-dates" aria-label="이번 주">'+rows.map((_,i)=>
      '<button data-day="'+(14-i)+'" aria-pressed="'+(i===selected)+'">'+days[i]+'<b>'+(14-i)+'</b></button>'
    ).reverse().join('')+'</nav>':''
    const listing=rows.map((entries,i)=>{
      if(dates&&i!==selected)return ''
      const day=i===0?'오늘':i===1?'어제':(14-i)+'일 '+days[i]+'요일'
      const header='<span>'+day+'</span>'+(groups.includes(history)?'<b data-sum>'+amount(cost(entries))+'</b>':'')
      const items=entries.map(([label,n,category])=>'<div class="lg-item">'+
        (history==='categories'||history==='pocket'?'<small>'+category+'</small>':'')+
        '<span>'+label+'</span><b>−'+amount(n)+'</b></div>').join('')
      const heading='<div class="lg-date">'+header+'</div>'
      return accordion?'<details data-date="'+(14-i)+'"'+(i===0?' open':'')+'><summary>'+heading+'</summary>'+items+'</details>':
        '<section data-date="'+(14-i)+'">'+heading+items+'</section>'
    }).join('')
    return '<div class="lg-shell"><header><b>6월 가계부</b>'+(top?add:'<small>2026. 6. 14.</small>')+'</header>'+
      summary(hero,rows)+'<div class="lg-caption"><b>최근 7일</b>'+(!top&&!bottom?add:'')+'</div>'+
      tabs+'<div class="lg-rows '+history+'">'+listing+'</div>'+
      (bottom?'<div class="lg-bottom">'+add+'</div>':'')+
      '<form class="lg-form" hidden><label>지출 금액 (원)<input type="number" inputmode="numeric" min="1" max="9999999" required></label>'+
      '<button type="button" data-cancel>취소</button><button type="submit">추가</button></form></div>'
  }
  function render(choices,index,live){
    const ids=choices.map(c=>c.id)
    return '<div class="lg-preview '+(live?'live':'mini')+'" data-axes="'+ids.join(' ')+'">'+content(ids,week)+'</div>'
  }
  function connect(root){
    const ids=root.dataset.axes.split(' ')
    const rows=week.map(day=>day.slice())
    function draw(day=14){
      root.innerHTML=content(ids,rows,14-day)
    }
    function click(event){
      const button=event.target.closest('button')
      if(!button)return
      if(button.hasAttribute('data-day')){
        draw(Number(button.dataset.day))
        root.querySelector('[data-day][aria-pressed=true]').focus()
      }else if(button.hasAttribute('data-add')){
        root.querySelector('form').hidden=false
        root.querySelector('input').focus()
      }else if(button.hasAttribute('data-cancel')){
        root.querySelector('form').hidden=true
        root.querySelector('[data-add]').focus()
      }
    }
    function submit(event){
      event.preventDefault()
      rows[0].unshift(['직접 입력',Number(root.querySelector('input').value),'기타'])
      draw()
      root.querySelector('[data-amount]').scrollIntoView({block:'nearest'})
    }
    root.addEventListener('click',click)
    root.addEventListener('submit',submit)
    return ()=>{
      root.removeEventListener('click',click)
      root.removeEventListener('submit',submit)
    }
  }
  return {id:'ledger',steps,render,connect}
})();
