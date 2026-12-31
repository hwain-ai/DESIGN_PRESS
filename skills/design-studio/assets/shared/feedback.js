// Rejection itself is not an individual downvote. Only opted-in preset answers may be reused.
function askTaste({projectId,imageSet,round,reviewId,rejected,fixed,previous,persist,learnable=false}){
 const groups=[
   ['dislikes','어떤 점이 아쉬웠나요?',['다 비슷해요','복잡해요','너무 비어 있어요','색상이 어색해요','글자가 안 읽혀요','원하는 기능이 안 보여요','원본과 거리가 멀어요']],
   ['mood','어떤 분위기가 좋으세요?',['차분하고 단정한','따뜻하고 편안한','업무에 어울리는','선명하고 대담한','개성 있고 실험적인']],
   ['layout','어떤 구성이 편하세요?',['주요 작업에 집중','여백이 넓은','정보가 한눈에 보이는','목록과 본문을 나란히','문서를 함께 편집']],
   ['color','선호하는 색감이 있나요?',['밝은 화면','어두운 화면','무채색 중심','은은한 색감','선명한 포인트 색']]
 ]
 const pop=$('#pop')
 const group=([id,question,choices])=>'<fieldset><legend>'+question+'</legend><div>'+choices.map(option=>
   '<button type="button" data-answer="'+id+'" aria-pressed="'+(previous?.[id]?.includes?.(option)===true)+'">'+option+'</button>').join('')+'</div></fieldset>'
 pop.className='taste-dialog'
 pop.innerHTML='<div class="dialog-head"><h2 id="dialogTitle">다음에는 어떤 디자인이 좋을까요?</h2><button class="iconbtn" id="cancelFeedback" aria-label="닫기">'+ic('close')+'</button></div>'+
   '<div class="pane"><p>한 항목만 답해도 됩니다. 여러 개를 고르거나 직접 적어 주세요. '+(round===1?'세 안을 고를 필요가 없습니다.':'고정한 부분은 다음 요청에도 유지됩니다.')+'</p>'+
   groups.map(group).join('')+'<label for="tasteComment">더 원하는 점이나 좋아하는 앱이 있다면 적어 주세요.</label>'+
   '<textarea id="tasteComment" rows="3" maxlength="1200" placeholder="예를 들어 글자는 키우고 자주 쓰는 버튼을 아래에 두고 싶어요.">'+esc(previous?.comment)+'</textarea>'+
   (learnable?'<label class="remember-feedback"><input type="checkbox" id="rememberAnswers">선택한 분위기·구성·색감을 다른 프로젝트에서도 기억하기</label>':'')+
   '<div class="dialog-bottom"><button class="btn white" id="unsure">아직 잘 모르겠어요</button><button class="btn primary" id="saveFeedback">'+ic('download',16)+'취향 저장 및 파일 받기</button></div>'+
   '<p role="status" id="tasteStatus">선택한 답변과 거절한 시안 정보만 파일에 담습니다. 자동으로 전송되지 않습니다.</p></div>'
 pop.showModal()
 pop.scrollTop=0
 const status=$('#tasteStatus')
 $('#cancelFeedback').onclick=()=>pop.close()
 pop.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
   b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))
   status.textContent='변경한 답변은 아래 버튼을 눌러 저장해 주세요.'
 })
 $('#unsure').onclick=()=>{
   const input=$('#tasteComment')
   if(!input.value.trim())input.value='아직 취향을 잘 모르겠어요. 서로 다른 방향을 더 보고 싶어요.'
   input.focus()
 }
 $('#saveFeedback').onclick=()=>{
   const taste={comment:$('#tasteComment').value.trim()}
   for(const [key] of groups){
     taste[key]=Array.from(pop.querySelectorAll('[data-answer="'+key+'"][aria-pressed="true"]'),b=>b.textContent)
   }
   if(!Object.values(taste).some(item=>item.length)){
     status.textContent='한 가지 이상 고르거나 원하는 점을 적어 주세요. 잘 모르겠다면 왼쪽 버튼을 눌러도 됩니다.'
     return
   }
   const data={format:'design-press-feedback-v1',projectId,imageSet,round,reviewId,decision:'reject-all',taste,rejected,fixed}
   if(learnable)data.learning={enabled:$('#rememberAnswers').checked,updatedAt:new Date().toISOString()}
   const stored=persist(taste)
   const name='design-feedback-r'+round+'.json'
   const file=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   const link=document.createElement('a')
   link.download=name;link.href=file;link.click()
   setTimeout(()=>URL.revokeObjectURL(file),4000)
   status.textContent=(stored?'이 브라우저에 저장했습니다. ':'이 브라우저에는 저장하지 못했습니다. ')+name+'을 대화에 첨부하면 새 시안을 요청할 수 있습니다.'
 }
}
