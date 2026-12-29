# Feather 아이콘

[Feather 공식 저장소](https://github.com/feathericons/feather)에서 배포한 [feather-icons 4.29.2](https://www.npmjs.com/package/feather-icons/v/4.29.2)의 `dist/icons.json`을 사용한다. `feather.js`는 원본 아이콘 287개의 SVG 내부 도형을 이름별로 담는다. 저작권 표시와 MIT 라이선스는 파일 맨 위에 있다. 비교 화면을 열 때는 설치나 다운로드가 필요 없다.

## 아이콘 원본을 다시 생성할 때

Node.js와 tar(압축 파일을 읽는 도구)를 사용할 수 있는 환경에서 이 폴더를 열고 실행한다.

```sh
npm pack feather-icons@4.29.2 --ignore-scripts --registry=https://registry.npmjs.org
node build-feather.mjs
```

공식 배포본의 검증값과 아이콘 수를 확인한 후 `feather.js`만 교체한다. 받은 `.tgz` 압축 파일은 Git에서 제외한다. 원본 버전을 바꾸려면 배포본 검증값과 저작권 고지를 다시 확인한다.

## 사용 조건

`featherIcons['message-square']`처럼 이름으로 내부 도형을 찾아 SVG 요소에 넣는다. 기본 좌표 범위는 `0 0 24 24`, 선 두께는 `2`, 채우기는 없음, 선 색은 현재 글자색, 선 끝과 모서리는 둥글게 설정한다. 장식용 아이콘은 화면 읽기에서 제외하고 아이콘만 들어 있는 버튼에는 동작을 설명하는 이름을 붙인다.

## prompt-kit에서 확인한 구성

[공식 Blocks](https://www.prompt-kit.com/blocks)와 [Full chat app 원본](https://github.com/ibelick/prompt-kit/blob/main/components/blocks/full-chat-app.tsx)을 대조했다. 조합과 동작을 참고해 직접 구현하는 예제다. prompt-kit의 React 코드를 이 폴더에서 설치하지 않는다. [원본 라이선스](https://github.com/ibelick/prompt-kit/blob/main/LICENCE.md)와 동일한 [고지 사본](prompt-kit.LICENCE.md)을 보관한다.

| 확인한 예제 | 관찰한 화면과 동작 |
|---|---|
| [사이드바와 대화 기록](https://github.com/ibelick/prompt-kit/blob/main/components/blocks/sidebar-chat-history.tsx) | 검색과 새 대화 버튼 아래에서 날짜별로 대화를 구분한다. |
| [대화 도구](https://github.com/ibelick/prompt-kit/blob/main/components/blocks/conversation-actions.tsx) | 사용자 메시지는 오른쪽에 두고 답변 아래에 복사와 평가 도구를 제공한다. |
| [추천 질문](https://github.com/ibelick/prompt-kit/blob/main/components/blocks/prompt-input-suggestions.tsx) | 주제를 고르면 해당 질문들이 나타나고, 질문을 누르면 입력란이 채워진다. |
| [답변 출처](https://github.com/ibelick/prompt-kit/blob/main/components/prompt-kit/source.tsx) | 출처는 짧은 버튼으로 표시하고 마우스를 올리면 제목과 요약을 보여 준다. |

조사에 사용한 읽기 전용 명령은 아래와 같다. 원본 확인이 필요할 때만 사용한다.

```sh
npx shadcn@4.24.1 view @prompt-kit/message @prompt-kit/source @prompt-kit/prompt-suggestion @prompt-kit/chat-container
```
