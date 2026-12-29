# DESIGN_PRESS

**AI 채팅 앱 시안 10개에서 세 개를 고르세요. 선택 파일을 AI 대화에 첨부하면 내가 고른 세 안과 메모를 바탕으로 새 시안 세 개를 HTML 파일로 받을 수 있습니다.**

**[채팅 앱 비교 파일 받기](https://github.com/hwain-ai/DESIGN_PRESS/raw/refs/heads/main/skills/design-studio/assets/Chat-App-Studio.html)** · [처음부터 따라 하기](사용법.md) · [직접 비교와 백업](#직접-비교와-백업)

## 1. 한 화면에서 전체 시안 10개 비교하기

1. 위 **채팅 앱 비교 파일 받기**를 누르고 `Chat-App-Studio.html`을 더블클릭하세요. 비교 화면은 설치나 로그인 없이 브라우저에서 열립니다.
2. 시안을 눌러 확대하세요. 대화 목록, 답변, 입력창을 살펴보고 원하는 시안의 **+**를 누르세요.
3. 아래에 **3/3**이 보이면 **선택 확인 및 저장**을 누르세요.

![AI 채팅 앱 전체 시안 10개를 한 화면에서 비교하는 예시](docs/images/all-ten.png)

## 2. 선택 파일을 AI에게 보내기

1. 각 시안에 남기고 싶은 부분을 적으세요. **세 안에 공통으로 바라는 점**에는 함께 바꿀 부분을 적으세요. 의견은 비워도 됩니다.
2. **선택 파일 저장**을 누르면 `design-selection-r1.json`이 다운로드됩니다. JSON은 선택한 번호와 의견이 담긴 데이터 파일입니다.
3. 이 저장소에서 파일을 만들 수 있는 AI 도구의 채팅창에 방금 받은 파일을 첨부하고 아래처럼 요청하세요.

> 고른 세 안의 요소와 메모를 반영해서 서로 다른 시안 세 개를 만들어 줘. 새 HTML 한 파일에서 비교하고 다시 의견을 남길 수 있게 해 줘.

![세 후보별 메모와 공통 의견을 적고 선택 파일을 저장하는 창](docs/images/selection.png)

**저장하면 내 기기에 파일이 생깁니다.** AI가 파일을 전달받은 뒤에야 세 안을 조합해 다음 화면을 만듭니다. 비교 화면에서 입력한 내용과 파일은 자동 전송되지 않습니다.

## 3. 새 시안 세 개 중 하나를 고르고 조정하기

1. AI가 준 **새 HTML**을 여세요. A·B·C 중 하나를 기본으로 선택하세요.
2. 필요한 경우 **항목별로 바꾸기 · 의견과 고정**을 여세요. 예를 들어 A안을 기본으로 두고 **색상**은 B, **입력창**은 C를 고르세요. 다음에도 유지할 항목은 **고정**에 체크하세요.
3. **조합 미리보기**에서 확인한 뒤 **선택 파일 저장**을 누르세요. 새 파일 `design-selection-r2.json`을 AI에 첨부하면 같은 방식으로 3차 시안을 요청할 수 있습니다.

![가상의 선택으로 만든 2차 시안 세 개와 항목별 변경 화면](docs/images/second-round.png)

### 마음에 드는 안이 하나도 없다면

어느 회차든 **다 마음에 안듬**을 누르고 취향 질문에 답하세요. 판단하기 어렵다면 **아직 잘 모르겠어요**를 누르세요. **취향 저장 및 파일 받기**를 누르고 받은 파일을 AI 대화에 첨부하세요.

| 누른 화면 | 전달할 파일 | 다음에 받을 화면 |
|---|---|---|
| 처음 본 10개 | `design-feedback-r1.json` | 세 개를 고를 필요 없이 새로운 전체 시안 10개 |
| 2차 시안 세 개 | `design-feedback-r2.json` | 고정한 조건을 유지한 새 시안 세 개 |

![모두 거절한 후 취향을 답하고 파일로 저장하는 화면](docs/images/feedback.png)

파일을 주고받는 과정에서 디자인이 자동 확정되거나 취향 점수가 바뀌지는 않습니다.

## 직접 비교와 백업

처음 고른 세 안을 직접 조합하려면 첫 화면에서 **선택 확인 및 저장 → 직접 항목별 비교**를 누르세요. 여섯 항목을 고른 뒤 **결과 보기 → 조합 미리보기**로 확인하세요. **결과로 돌아가기 → 선택 확정 → 결과 저장**으로 `design-decisions.json`을 받습니다.

기존 취향 점수와 시안 확정, 동기화는 이 경로에서만 사용합니다. 새 HTML과 회차별 선택·취향 파일은 따로 보관하세요.

| 하고 싶은 일 | 누를 곳 | 따라 하기 |
|---|---|---|
| 진행 중인 비교와 코멘트, 확정 이력을 모두 옮기기 | 취향 기록 → 기록 백업 | [새 PC에서 이어서 열기](docs/sync.md#full) |
| 두 기기의 취향 점수만 합치기 | 동기화 → 내보내기 또는 불러오기 | [점수 파일로 옮기기](docs/sync.md#score) |
| Google Drive로 점수 주고받기 | 동기화 → 폴더 선택 후 동기화 | [두 PC의 폴더 맞추기](docs/sync.md#drive) |
| 점수 변경 이력을 비공개 GitHub에 보관하기 | 개인 폴더에 점수 저장 후 백업 명령 실행 | [Windows에서 처음부터 따라 하기](docs/private-backup.md) |
| 이번 선택과 코멘트만 AI에 전달하기 | 결과 보기 → 선택 확정 → 결과 저장 | [결과 전달과 다시 열기](docs/sync.md#decision) |

## 다른 예제

| 실행 파일 | 비교할 내용 | 소스 |
|---|---|---|
| [AI 채팅 앱 전체](skills/design-studio/assets/Chat-App-Studio.html) | 전체 10개 → 3개 선택 → 새 시안 3개 | [화면과 자료](examples/chat-apps) |
| [공식 coss 입력창](skills/design-studio/assets/Source-Chat-Studio.html) | 입력창 10개 중 최대 3개의 동작 | [원본과 조립 코드](examples/source-chat) |
| [이전 AI 채팅 앱](skills/design-studio/assets/AI-Chat-Studio.html) | 항목마다 6개 후보, 이전 기록 복원 | [채팅 예제](examples/ai-chat) |
| [독서 목록](skills/design-studio/assets/Reading-List-Studio.html) | 목록 배치와 표지 색감 | [독서 목록 예제](examples/reading-list) |

각 예제의 기록은 서로 구분됩니다. 새 프로젝트에서는 비교 절차를 재사용하고, 해당 제품과 참고 자료에 맞춰 시안을 새로 만듭니다.

## 무엇을 누가 결정하나요?

| 단계 | 담당 | 실제로 하는 일 | 결과 |
|---|---|---|---|
| 1. 조사 | [`$design-reference`](skills/design-reference/SKILL.md) | 사용자가 준 자료나 [출처 8곳](skills/design-reference/references/design-references.md)에서 장면, 동작, 근거, 미확인 내용을 확인 | 채팅의 조사 기록. 저장 요청이 있을 때만 파일 작성 |
| 2. 시안 작성 | [`$design-studio`](skills/design-studio/SKILL.md)와 작업자 | 선택 파일을 읽고 의견과 고정 조건을 반영한 새 시안 제작 | 프로젝트별 비교 HTML |
| 3. 선택 | 사용자와 [공통 비교 화면](skills/design-studio/assets/shared/studio.js) | 전체 시안 비교, 고정, 거절, 코멘트, 조합 확인 | 회차별 선택 또는 취향 파일 |
| 4. 구현 | [`$design-implement`](skills/design-implement/SKILL.md) | 구현이 요청된 제품에서 확정한 항목과 의견만 적용하고 테스트 | 코드 변경과 항목별 확인 결과 |

세 스킬은 독립적으로 사용할 수 있습니다. 지침 파일은 작업 범위를 지정하며 운영체제 권한을 격리하지 않습니다. 모든 단계를 자동으로 호출하는 서비스는 없습니다.

## 시안별 참고 자료

디자인 출처는 이 표와 [채팅 앱 조사 기록](examples/chat-apps/design-sources.json)에서 확인하세요. 조사 기록에는 원본과 달라진 부분도 적었습니다.

| 시안 | 참고한 자료와 적용한 부분 |
|---|---|
| 01 여행 리서치 · 07 출처 탐색 · 09 개발 콘솔 | prompt-kit의 [전체 대화](https://www.prompt-kit.com/c/full-chat-app), [출처](https://www.prompt-kit.com/docs/source), [메시지](https://www.prompt-kit.com/docs/message)를 각각 응용했습니다. |
| 02 포커스 · 03 캔버스 | Astryx의 [새 대화](https://astryx.atmeta.com/playground?template=ai-chat-landing)와 [대화·문서 분할](https://astryx.atmeta.com/playground?template=ai-chat) 화면을 응용했습니다. |
| 04 메신저 | 기본 대화에서 [coss Chat UI와 Composer 원본 부품](examples/chat-apps/chat-vendor/README.md)을 실행합니다. 다른 시안과 섞을 때는 공통 화면 코드로 배치와 동작을 재현합니다. |
| 05 컬렉션 · 06 리더 · 08 프로젝트 | [Material 3](https://m3.material.io/foundations/layout/layout-overview/overview)의 화면 폭별 배치, [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography)의 가독성 원칙, [Fluent 2](https://fluent2.microsoft.design/layout)의 간격 체계를 각각 참고했습니다. |
| 10 사이드노트 | [Viewport UI](https://viewportui.com/posts/641-contextual-sidebar)의 상황별 메뉴에서 착안했습니다. 원작은 사용 패턴에 따라 메뉴가 재정렬되고, 시안은 대화 관련 자료를 고정해 보여 줍니다. |

공통 도구에는 [Feather 아이콘](examples/chat-apps/vendor/README.md)을 사용합니다. 입력창 전용 예제는 [coss의 공식 조합 10개](examples/source-chat/vendor-build/README.md)를 비교합니다.

직접 비교에서 확정한 선택과 직접 거절한 안만 설정에 따라 점수로 집계합니다. [점수와 데이터 형식](skills/design-studio/references/feedback.md)에서 세부 규칙을 확인할 수 있습니다.

## 새 프로젝트로 확장하기

[공통 비교 코드](skills/design-studio/assets/shared)와 [예제별 화면 코드](examples)를 분리했습니다. [주문 목록 예시](skills/design-studio/references/create.md)에 따라 제품별 폴더에 `design-sources.json`, `example.js`, `example.css`를 작성합니다. Node.js가 있으면 별도 패키지 설치 없이 조립할 수 있습니다.

```sh
node skills/design-studio/scripts/render.mjs examples/chat-apps Chat-App-Studio.html screens.js
node build.mjs
```

첫 명령은 지정한 제품 하나를, 두 번째 명령은 저장소의 네 예제를 생성합니다. 루트 HTML은 로컬 실행용입니다. 스킬에 포함되는 HTML은 원본에서 다시 빌드하고 변경 사항을 함께 커밋합니다.

## 설치와 검사

저장소를 복제한 것만으로 사용자 스킬이 설치되지는 않습니다. 저장소 안에서는 [AGENTS.md](AGENTS.md)가 작업 원칙을 설명합니다. 다른 프로젝트에서도 사용할 때는 Node.js 22.13 이상으로 아래 명령을 실행하세요. 첫 줄은 미리보기이며 두 번째 줄만 파일을 복사합니다.

```sh
node scripts/install-skills.mjs --target "$HOME/.agents/skills"
node scripts/install-skills.mjs --target "$HOME/.agents/skills" --apply
```

다른 버전이 이미 있으면 덮어쓰지 않습니다. 다른 스킬 위치에 같은 이름이 등록되지 않았는지 먼저 확인하세요. 기존 설치를 갱신할 때는 기존 폴더를 백업하고 차이를 확인하세요. 저장소의 변경은 설치 사본에 자동으로 전파되지 않습니다. 시안과 구현 스킬은 작업 내용에 따라 자동으로 선택될 수 있습니다. 조사 전용 스킬은 이름을 지정해 호출합니다.

다른 프로젝트에서도 지침을 항상 읽게 하려면 그 프로젝트의 기존 `AGENTS.md`에 아래와 같이 적용 범위를 명시할 수 있습니다. 설치 도구는 다른 프로젝트의 지침을 수정하지 않습니다.

> 앱이나 웹 화면을 만들 때 별도 지시가 없으면 DESIGN_PRESS의 등록 자료에서 관련 공식 스킬·CLI·MCP와 실행 예시를 먼저 확인한다. 시안 비교는 $design-studio, 제품 구현은 $design-implement 절차를 따른다. 출처와 적용 위치를 함께 밝힌다.

아래 검사에는 Node.js와 Python용 Playwright, Chromium이 필요합니다. 화면 검사는 격리된 브라우저에서 실행됩니다.

```sh
node build.mjs
node --test tests/*.mjs
python tests/round_trip_test.py
python tests/chat_apps_test.py
python tests/chat_previews_test.py
python tests/source_chat_test.py
python tests/storage_ui_test.py
python tests/studio_test.py
python tests/preference_test.py
python tests/handoff_test.py
python tests/projects_test.py
```

회차별 선택·취향 파일과 결과, 백업에는 개인 의견이 들어갑니다. 저장소에 포함하지 마세요. 안내 이미지의 선택과 의견은 예시로 작성했습니다.

## 라이선스

DESIGN_PRESS 자체 코드는 [MIT](LICENSE)입니다. [coss 원본](examples/source-chat/vendor-build/coss.LICENSE), [Chat UI 고지](examples/chat-apps/chat-vendor/dist/NOTICE.txt), [Feather 고지](examples/chat-apps/vendor/feather.js), [prompt-kit 고지](examples/chat-apps/vendor/prompt-kit.LICENCE.md)와 [입력창 외부 패키지별 고지](examples/source-chat/vendor-build/dist/NOTICE.txt)는 해당 조건을 따릅니다.

예제와 화면 캡처에 사용한 제주 사진은 Wikimedia Commons의 축소본입니다. 파일은 편집하지 않았으며 화면 영역에 맞춰 일부가 잘려 보일 수 있습니다.

- [월정리 해변](https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg) · Sgroey · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [비자림](https://commons.wikimedia.org/wiki/File:Bijarim_forest,_Jeju.jpg) · ProjectManhattan · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [성산일출봉](https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_02.jpg) · Bernard Gagnon · [CC0](https://creativecommons.org/publicdomain/zero/1.0/)
