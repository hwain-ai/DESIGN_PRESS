// The UI of each preview comes from the official Particle, including its keyboard behavior.
// This wrapper supplies only Korean captions, a frame and optional starting text.
const example=(()=>{
 const list=[
 [8,'한 줄에서 확장','줄이 늘어나면 두 버튼을 아래로 옮깁니다.','자동 확장','긴 문장을 쓰거나 Shift + Enter로 줄을 바꿔 보세요.'],
 [4,'도구 줄 고정','입력 영역 아래에 첨부와 전송을 둡니다.','도구 분리','입력 전과 여러 줄이 됐을 때의 여백을 비교하세요.'],
 [9,'둥근 버튼','곡선형 테두리에 원형 버튼을 조합합니다.','원형 버튼','글을 늘렸다 줄이며 모서리와 버튼을 비교하세요.'],
 [11,'전송만 남기기','좁은 공간에 맞춘 간결한 입력창입니다.','간결한 입력','짧은 답변을 입력하고 Enter를 눌러 보세요.'],
 [1,'사람과 명령어','한 입력창에서 사람과 팀, 명령을 찾습니다.','여러 종류 제안','@ 또는 / 를 입력하고 방향키로 골라 보세요.'],
 [10,'바로 가기 버튼','왼쪽 버튼으로 멘션과 명령을 시작합니다.','버튼으로 제안','왼쪽의 @ 버튼과 / 버튼을 눌러 보세요.'],
 [6,'종류별 태그','사람과 팀을 서로 다른 태그로 표시합니다.','태그 구분','@ 뒤의 목록에서 사람과 팀을 골라 보세요.'],
 [5,'팀원 검색','팀원에 맞춘 제안 목록을 표시합니다.','팀원 제안','@ 를 입력하고 팀원 목록을 확인하세요.'],
 [2,'검색 중 표시','검색 결과를 기다리는 상태까지 보여 줍니다.','비동기 제안','@ 를 입력하고 결과가 나타날 때까지 기다려 보세요.'],
 [12,'이모지 검색','콜론으로 이모지를 찾아 본문에 넣습니다.','이모지 제안',':thu 를 입력하고 이모지를 골라 보세요.']
 ]
 const options=list.map(([number,title,description,trait,tryText],n)=>{
   const id='p-composer-'+number
   return {id,n,title,description,trait,tryText,sourceLabel:'coss / '+id,source:'https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/particles/'+id+'.tsx',registry:'@coss/'+id,provenance:'component'}
 })
 function render(choices,idx,live){
   const opt=choices[0]||options[0]
   return '<div class="coss-stage '+(live?'live':'mini')+'"><iframe sandbox="allow-scripts" title="'+esc(opt.title)+' 실제 예제" data-composer="'+opt.id+'" '+(live?'':'tabindex="-1"')+'></iframe></div>'
 }
 function mount(root){
   for(const frame of root.querySelectorAll('[data-composer]')){
     const id=frame.dataset.composer
     const stage=frame.closest('.coss-stage')
     if(!options.some(o=>o.id===id))continue
     const inlineEnd='</scr'+'ipt>'
     const cssEnd='</sty'+'le>'
     frame.srcdoc='<!doctype html><html lang="en"><head><meta charset="utf-8"><style>'+componentCSS+
       'html,body{margin:0;background:transparent}body{display:grid;align-items:center;justify-items:center;min-height:100dvh;padding:16px 14px 0;font-family:Pretendard,Arial,sans-serif}#root{width:100%;display:flex;justify-content:center}'+cssEnd+
       '</head><body><div id="root"></div><script>'+componentJS+'\n;window.mountComposer(document.getElementById("root"),'+JSON.stringify(id)+');'+inlineEnd+'</body></html>'
     if(stage.classList.contains('mini'))frame.setAttribute('inert','')
   }
 }
 return {
   id:'source-chat',project:'coss ui · Composer',key:'design-press.source-chat.v1',
   notice:'공식 예제입니다. 실제 전송·업로드는 이뤄지지 않습니다.',
   steps:[{id:'composer',label:'메시지 입력창',heading:'메시지 입력창',sub:'coss ui의 공식 예제 10개 중 최대 3개를 담으세요. 확대하면 직접 입력해 볼 수 있어요.',options}],
   render,afterRender:mount,connect:mount
 }
})()
