# coss Chat UI를 사용한 제주 여행 대화

[공식 Chat UI의 Minimal conversation](https://coss.com/ui/docs/chat)을 기준으로 대화 영역과 입력창을 조합했다. 메시지, 스크롤 동작, 아바타와 전송 처리는 coss에서 배포한 부품을 사용한다. 한국어 여행 일정, 제안 질문, 예시 답변과 작은 화면에서의 간격은 이 프로젝트에서 작성했다.

- [Chat 원본](https://coss.com/ui/r/chat.json)과 [Avatar 원본](https://coss.com/ui/r/avatar.json)에서 필요한 9개 파일만 `registry/default`에 보관한다. 확인한 조회 도구는 shadcn CLI 4.24.1이다.
- [입력창 공식 예제](https://coss.com/ui/docs/components/composer#controls-beside-a-short-message)의 일반 텍스트 전환 방식을 사용한다. Composer와 공통 테마는 [같은 저장소의 기존 coss 원본](../../source-chat/vendor-build/README.md)을 재사용한다.
- `entry.jsx`의 `window.mountChat(root)`가 지정한 요소에 화면을 표시하고, 화면을 해제할 함수를 반환한다. 테스트 대화는 이 화면에만 남는다. 선택한 파일의 이름만 표시하며 파일 내용은 읽지 않는다. 실제 AI 호출이나 네트워크 전송은 없다.
- [외부 코드 이용 조건](dist/NOTICE.txt)과 [coss 원본 라이선스](../../source-chat/vendor-build/coss.LICENSE)를 유지한다. 완성한 스크립트 첫 부분에도 고지가 포함된다.

## 실행 파일을 다시 만들 때

Node.js 22.13 이상에서 이 폴더로 이동해 아래 명령을 실행한다. 이미 만든 HTML만 열 때는 이 단계가 필요 없다.

```sh
npm ci --ignore-scripts
npm run build
```

출력 파일은 `dist/vendor.js`, `dist/vendor.css`, `dist/NOTICE.txt`다. 상위 프로젝트의 HTML을 다시 만들려면 저장소 루트에서 `node build.mjs`를 실행한다.

## 공식 부품을 다시 조회할 때

`node refresh.mjs`는 조회 및 반영 명령만 출력한다. 첫 명령으로 원본을 조회해 검토한 후, 두 번째 명령으로 선정한 9개 파일을 갱신한다. 실행 파일을 다시 만들고 한 줄에서 여러 줄로의 전환, 전송과 좁은 화면을 점검한다.
