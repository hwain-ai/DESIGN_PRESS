# 디자인 자료 8곳

[조사 범위와 결과 형식](../SKILL.md) · [두 라이브러리 조회 방법](coss-prompt-kit.md) · [채팅 입력창 실측 기록](chat-input.example.md)

아래는 조사할 수 있는 출처다. 목록에 있다는 이유로 사용자가 특정 디자인을 채택했거나 선호한다고 가정하지 않는다.

## 자료를 고르는 순서

사용자가 별도 요청을 하지 않으면 공식 부품, 조합 예제, 실제 테마를 먼저 확인한다. coss와 Astryx는 제품의 주 기준 후보로, prompt-kit은 AI 부품이나 동작의 후보로 본다. 충돌하는 디자인 시스템을 자동으로 섞지 않는다. 기존 부품 사용, 동작 이식, 원칙 참고를 구분한다. 영상이나 외부 작품은 허용 범위를 확인하기 전까지 관찰 자료로 다룬다.

## 화면과 부품

| 출처 | 어떤 질문에 맞는가 | 확인할 근거 |
|---|---|---|
| [Meta Astryx](https://github.com/meta/astryx) | 같은 부품이 테마와 상태에 따라 어떻게 바뀌는가? | [Storybook](https://astryx.atmeta.com/storybook/)의 실제 예시와 [CLI 문서](https://github.com/meta/astryx/blob/main/packages/cli/README.md)의 옵션. 기존에 설치된 도구가 있다면 `astryx component Button`처럼 조회한다. 과거 자료에 기록된 명령은 `npx @astryxdesign/cli component Button`이며 npx는 도구를 다운로드할 수 있다. |
| [coss ui](https://coss.com/ui) | 기본 부품과 여러 부품을 조합한 화면의 차이는 무엇인가? | [Particles](https://coss.com/ui/particles)의 개별 조합 이름, [공식 스킬](https://coss.com/ui/docs/skills), [스킬 원문](https://github.com/cosscom/ui/blob/main/apps/ui/skills/coss/SKILL.md), [저장소](https://github.com/cosscom/ui)의 소스. |
| [prompt-kit](https://github.com/ibelick/prompt-kit) | 채팅 입력, 첨부, 답변 대기 상태가 어떻게 달라지는가? | [MCP 사용법](https://www.prompt-kit.com/docs/mcp)과 [Prompt Input](https://www.prompt-kit.com/docs/prompt-input)의 개별 예제와 해당 Code 탭. 기본 부품에 포함된 기능과 별도 예제 코드를 나눠 본다. |
| [Feather](https://feathericons.com/) | 아이콘의 크기와 선 굵기는 어떤가? | 아이콘 이름, 그림의 실제 크기, 선 굵기, 누를 수 있는 영역의 크기를 각각 확인한다. |
| [Viewport UI](https://viewportui.com/) | 특정 장면에서 무엇이 어떻게 움직이는가? | 작품별 주소, 제작자, 시점, 변화 조건과 전후 장면. 정지 이미지 한 장으로 속도를 판단하지 않는다. |

## Astryx 전체 앱 원본 확인

1. 공식 Playground에서 [02 · AI Chat Landing](https://astryx.atmeta.com/playground?template=ai-chat-landing)과 [03 · AI Chat Conversation](https://astryx.atmeta.com/playground?template=ai-chat)을 각각 연다. `Build finished`가 나오면 `iframe[title="Preview"]`(앱이 실행되는 영역)만 같은 크기로 캡처한다. 검토 시 두 원본은 1388×826px이었다.
2. 설치된 CLI(명령어 도구)에서 `astryx template ai-chat-landing`과 `astryx template ai-chat`을 실행한다. 출력 경로를 생략하면 원본 코드만 읽는다. 02는 중앙 입력창 위의 첨부 5개와 아래 주제 4개, 03은 대화와 문서 사이의 너비 조절과 767px 이하의 문서 열기 방식을 확인한다.
3. [Astryx MCP](https://github.com/meta/astryx/blob/main/packages/cli/clients/cli/commands/mcp.doc.mjs)(AI용 도구 연결)를 쓴다면 읽기 전용 서버 `astryx mcp --docs-only`에서 `tools/list`로 `template`을 찾는다. `tools/call`로 그 도구에 `{"name":"ai-chat-landing"}`, `{"name":"ai-chat"}`을 각각 전달하고 응답 본문의 `data.source`를 확인한다. CLI와 Core 0.7.36에서 두 템플릿 모두 MCP와 CLI의 소스가 앞뒤 공백을 제외하고 일치했다.

원본 코드 조회와 시안에서의 부품 사용을 따로 기록한다. 02와 03은 원본의 배치를 한국어 여행 화면에 응용한 사례다.

## 설계 원칙

| 출처 | 확인할 내용 |
|---|---|
| [Apple HIG 글자 설계](https://developer.apple.com/design/human-interface-guidelines/typography) | 제목과 본문의 차이, 글자를 키웠을 때의 가독성. |
| [Material 3 레이아웃](https://m3.material.io/foundations/layout/layout-overview/overview) | 창의 폭에 따른 영역 분할, 접히는 정보와 유지되는 정보. |
| [Fluent 2 간격](https://fluent2.microsoft.design/layout)과 [디자인 토큰](https://fluent2.microsoft.design/design-tokens) | 4px 기반 간격 체계, 색상과 여백을 용도별 이름으로 관리하는 방법. |

공식 지침과 특정 제품의 실제 모습은 다를 수 있다. 어느 문서에 적힌 원칙인지, 어떤 화면에서 직접 본 동작인지 구분해서 남긴다.
