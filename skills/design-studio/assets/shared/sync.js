// The browser remains the working copy. External files contain votes, never the draft.
function localVotes(){
 return tasteStore.records(state.history,steps,example.id)
}
function allVotes(){
 return tasteStore.merge(state.importedVotes||[],localVotes())
}
function applyImported(records){
 const matching=records.filter(r=>r.projectId===example.id)
 if(records.length&&!matching.length)throw Error('이 프로젝트와 일치하는 취향 기록이 없습니다.')
 const combined=tasteStore.merge(state.importedVotes||[],matching)
 tasteStore.merge(combined,localVotes())
 state.importedVotes=combined
 if(!state.history.some(r=>r.id===current().id)&&!current().rows.some(r=>r.choice||r.comment||r.declined.length||r.shortlist?.length)){
   current().order=null
 }
 render()
}
function openStorage(){
 const supported=typeof window.showDirectoryPicker==='function'
 const records=localVotes()
 const included=records.filter(r=>r.votes.length).length
 modal('취향 동기화',
   '<p>이 프로젝트의 확정 기록 중 '+included+'회분에 점수가 있습니다. 코멘트와 첨부 파일은 공유하지 않습니다.</p>'+
   '<section class="storage-box"><h3>Google Drive 또는 내 폴더</h3><p>데스크톱용 Google Drive의 개인 폴더나 내 PC의 전용 폴더를 선택하세요. <b>design-press-taste</b> 폴더에서 최근 기록을 읽고 이 PC에서 확정한 점수만 저장합니다.</p>'+
   '<button class="btn black" id="syncFolder" '+(supported?'':'disabled')+'>'+ic('swap')+'폴더 선택 후 동기화</button>'+
   '<p>'+(supported?'버튼을 누른 시점에 한 번만 실행됩니다. 공유 폴더와 공개 저장소는 피하세요.':'여기서는 폴더 선택을 지원하지 않습니다. 아래 파일 방식으로 옮기거나 지원되는 데스크톱 브라우저를 사용하세요.')+'</p></section>'+
   '<section class="storage-box"><h3>점수 파일로 옮기기</h3><p>다른 기기에서 불러와도 같은 회차는 한 번만 반영합니다. 현재 프로젝트의 추천 정보만 들어갑니다.</p>'+
   '<div class="row"><button class="btn white" id="tasteDownload">'+ic('download',16)+'내보내기</button><button class="btn white" id="tasteImport">불러오기</button><input hidden type="file" id="tasteFile" accept=".json"></div></section>'+
   '<p class="sync-note" id="syncNote" role="status">저장 항목 · 프로젝트와 회차 ID, 시각, 선택·거절한 후보의 ID, 특징, 점수. 철회한 회차는 이전 선택을 지우기 위해 빈 점수로 표시합니다.</p>'+
   '<div class="dialog-bottom"><button class="btn white" id="showHistory">취향 기록 보기</button><button class="btn black" data-close>닫기</button></div>')
 const note=$('#syncNote')
 const message=text=>{note.textContent=text}
 const fail=error=>message(error.name==='AbortError'?'폴더 선택을 취소했습니다.':error.name==='NotAllowedError'?'폴더 읽기와 쓰기 권한이 필요합니다.':error.message||'취향 파일을 확인하세요.')
 $('#showHistory').onclick=historyPanel
 $('#tasteDownload').onclick=()=>{
   const toExport=allVotes()
   if(!toExport.length){message('아직 확정된 비교가 없습니다. 먼저 결과를 확정하세요.');return}
   download('design-press-taste.json',tasteStore.pack(toExport))
   message('파일을 내보냈습니다. 전체 코멘트까지 옮기려면 취향 기록에서 별도로 백업하세요.')
 }
 $('#tasteImport').onclick=()=>$('#tasteFile').click()
 $('#tasteFile').onchange=async event=>{
   const file=event.target.files[0]
   if(!file)return
   try{
     const input=JSON.parse(await file.text())
     const rows=tasteStore.unpack(input)
     applyImported(rows)
     message('점수를 합쳤습니다. 현재 추천 반영 '+profile().sessions+'회. 기존 선택은 유지됩니다.'+(saved?'':' 브라우저에 저장하지 못했습니다.'))
   }catch(error){fail(error)}
   event.target.value=''
 }
 $('#syncFolder').onclick=async e=>{
   const button=e.currentTarget
   try{
     button.disabled=true
     const dir=await window.showDirectoryPicker({id:'designpress',mode:'readwrite'})
     if(!confirm('선택한 “'+dir.name+'” 안에 취향 점수 파일을 읽고 쓸까요? 폴더에 접근할 수 있는 사람도 점수를 볼 수 있습니다.'))return
     message('동기화 중입니다. 완료될 때까지 이 화면을 유지해 주세요.')
     const result=await tasteStore.sync(dir,records)
     applyImported(result.records.filter(r=>r.projectId===example.id))
     message('이 기기의 폴더에 '+result.written+'건을 저장했습니다. 추천에 반영된 기록은 '+profile().sessions+'회입니다. Drive 업로드 상태는 Drive에서 확인하세요.'+(saved?'':' 브라우저에 저장하지 못했습니다.'))
   }catch(error){fail(error)}
   finally{button.disabled=false}
 }
}
