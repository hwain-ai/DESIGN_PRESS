import { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { ArrowUpIcon, PlusIcon, XIcon, SparklesIcon } from "lucide-react";
import { ChatConversation } from "./registry/default/chat/chat-conversation";
import { ChatMessage } from "./registry/default/chat/chat-message";
import { useChatScroll } from "./registry/default/chat/hooks/use-chat-scroll";
import { Avatar, AvatarFallback } from "./registry/default/ui/avatar";
import { Button } from "@/registry/default/ui/button";
import {
  Composer, ComposerActionGroup, ComposerActions, ComposerInput, ComposerSubmit, getComposerText,
} from "@/registry/default/ui/composer";

const suggestions = [
  ["비 오는 날은?", "첫날은 해변 산책을 짧게 줄이고 세화의 작은 책방에 들러 보세요. 둘째 날은 송당에서 따뜻한 차를 마시며 비가 잦아들 때까지 쉬어도 좋아요."],
  ["차 없이 갈 수 있어?", "하루에 한 마을씩 머무는 편이 여유로워요. 숙소를 세화에 잡고 월정리는 버스로 다녀온 뒤, 다음 날은 송당에서 천천히 걸어 보세요."],
];

function Itinerary() {
  return (
    <div className="itinerary">
      <p>제주 동쪽의 바다와 숲을 하루씩 나눠 볼게요.</p>
      <div>
        <strong>1일차 · 월정리 해변과 세화</strong>
        <p>아침 바다를 따라 걷고, 오후에는 세화의 작은 책방과 카페에서 쉬어 가세요.</p>
      </div>
      <div>
        <strong>2일차 · 비자림과 송당</strong>
        <p>비자림의 평탄한 숲길을 거닌 뒤, 송당에서 느긋하게 점심을 드세요.</p>
      </div>
    </div>
  );
}

function Conversation() {
  const [messages, setMessages] = useState([
    { own: true, content: "제주에서 이틀 동안 조용히 쉴 수 있는 코스를 짜줘." },
    { own: false, content: <Itinerary /> },
  ]);
  const [draft, setDraft] = useState([]);
  const [fileName, setFileName] = useState("");
  const file = useRef(null);
  const scroll = useChatScroll({itemCount: messages.length});
  function send(text) {
    const reply = suggestions.find(([label])=>label===text)?.[1] ??
      "제주 여행 예시 대화입니다. 두 마을 사이의 일정을 비워 두면 마음이 가는 곳에 조금 더 머무를 수 있어요.";
    if (!text && !fileName) return;
    scroll.atBottomRef.current = true;
    const content = [fileName && "첨부 · " + fileName, text].filter(Boolean).join("\n");
    setMessages(current=>[...current,{own:true,content},{own:false,content:reply}]);
    setDraft([]);
    setFileName("");
  }
  return (
    <section aria-label="Lumi 채팅" className="conversation">
      <ChatConversation scroll={scroll} label="Lumi와 나눈 대화" jumpLabel="최근 메시지">
        <div className="messages">
          {messages.map(({own,content},n) =>
            <ChatMessage key={n} side={own ? "outgoing":"incoming"}
              author="Lumi" aria-label={own ? "나" : "Lumi"}
              avatar={<Avatar aria-hidden="true" className="size-7">
                <AvatarFallback className="bg-foreground text-background"><SparklesIcon size={15}/></AvatarFallback>
              </Avatar>}
              animateEntrance={n>1}>
              {content}
            </ChatMessage>
          )}
          {messages.length===2 && <div className="suggestions">
            {suggestions.map(([label])=>
              <Button type="button" variant="outline" size="sm" key={label}
                onClick={()=>send(label)}>{label}</Button>)}
          </div>}
        </div>
      </ChatConversation>
      <div className="draft">
        <input hidden type="file" ref={file} onChange={e=>{
          setFileName(e.target.files?.[0]?.name ?? "");
          e.target.value="";
        }}/>
        {fileName && <Button className="mb-2 max-w-full" variant="outline" size="sm" onClick={()=>setFileName("")} aria-label="첨부 취소">
          <span className="truncate">{fileName}</span><XIcon/></Button>}
        <Composer layout="adaptive" submitOnEnter="desktop" value={draft} allowEmpty={!!fileName}
          onValueChange={setDraft} onSubmit={value=>send(getComposerText(value).trim())}>
          <ComposerInput aria-label="메시지 입력" placeholder="Lumi에게 물어보세요" render={<textarea />}/>
          <ComposerActions>
            <ComposerActionGroup>
              <Button type="button" variant="ghost" size="icon" aria-label="파일 선택" onClick={()=>file.current?.click()}>
                <PlusIcon aria-hidden="true"/>
              </Button>
            </ComposerActionGroup>
            <ComposerActionGroup align="end">
              <ComposerSubmit render={<Button size="icon" aria-label="메시지 보내기"><ArrowUpIcon aria-hidden="true"/></Button>}/>
            </ComposerActionGroup>
          </ComposerActions>
        </Composer>
      </div>
    </section>
  );
}

window.mountChat = root => {
  const app = createRoot(root);
  flushSync(()=>app.render(<Conversation/>));
  return ()=>app.unmount();
};
