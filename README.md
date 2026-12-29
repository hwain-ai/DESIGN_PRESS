# DESIGN_PRESS

**AI 채팅 앱 전체 시안 10개에서 마음에 드는 3개를 고르고, 항목마다 서로 다른 안을 조합해 보세요.** 후보별 메모와 항목 전체 의견을 한 파일에 담아 다음 디자인 작업에 전달할 수 있습니다.

**[채팅 앱 비교 파일 받기](https://github.com/hwain-ai/DESIGN_PRESS/raw/refs/heads/main/skills/design-studio/assets/Chat-App-Studio.html)** · [시안 10개 한눈에 보기](docs/images/all-ten.png) · [사용법](사용법.md) · [백업과 동기화](docs/sync.md)

## 1. 전체 앱 10개 중 3개 담기

1. 위 **채팅 앱 비교 파일 받기**를 누르세요. 코드가 표시되면 [파일 페이지](skills/design-studio/assets/Chat-App-Studio.html) 오른쪽 위의 **Download raw file**(아래 화살표)을 누르세요.
2. 받은 `Chat-App-Studio.html`을 더블클릭하세요. 설치나 로그인 없이 브라우저에서 열립니다.
3. 시안을 눌러 확대하세요. 대화 목록을 열고, 질문을 입력하고, 휴대폰 모양 버튼으로 좁은 화면도 확인해 보세요.
4. 원하는 시안마다 **비교에 담기**를 누르세요. 아래에 **3/3**이 보이면 **선택한 안 비교**를 누르세요.

![전체 앱 목록에서 여행 리서치와 포커스, 캔버스를 담은 예시](docs/images/gallery.png)

## 2. 같은 세 안으로 여섯 항목 비교하기

**전체 구성 → 탐색 메뉴 → 색상 → 글자 → 답변 표현 → 입력창** 순서로 진행합니다. 세 안은 담은 순서대로 나옵니다.

- **시안마다** 아래 의견 칸에 그 안에서 가져올 점이나 바꿀 점을 적으세요.
- **항목마다** 한 안에서 **이 안 선택**을 누르세요. 세 안에 공통으로 적용할 내용은 **이 항목에 대한 의견**에 적고 **다음 항목**을 누르세요.
- 세 안이 다 아쉬우면 **모두 별로예요**에서 이유를 남기세요. 다른 항목은 계속 비교할 수 있습니다. 후보를 바꾸려면 **세 안 변경**을 누르세요.

![색상 비교에서 세 시안의 개별 메모와 아래 공통 의견을 작성한 예시](docs/images/compare.png)

## 3. 조합을 확인하고 다음 작업에 전달하기

**결과 보기 → 조합 미리보기**를 누르세요. 아래 예시는 **03 캔버스**의 화면 구성과 메뉴, **02 포커스**의 색상과 입력창, **01 여행 리서치**의 글자와 답변을 조합했습니다. 처음 열면 선택은 비어 있습니다.

![캔버스의 문서 분할 화면에 어두운 배경과 사진이 있는 답변을 조합한 결과](docs/images/mix.png)

**결과로 돌아가기 → 선택 확정 → 결과 저장**을 누르면 `design-decisions.json`을 받습니다. 이 파일을 AI 대화에 첨부하고 아래처럼 요청하세요.

> 고정한 항목은 유지해 줘. 입력창은 세 안에 적은 메모와 공통 의견을 반영해서 새 세 안으로 비교하게 해 줘.

버튼으로 고른 항목은 조합에 바로 반영됩니다. 코멘트와 거절 이유는 다음 수정 때 읽을 자료로 저장됩니다. 채팅과 첨부는 화면 동작을 확인하는 예시입니다. 실제 AI 호출이나 파일 업로드는 없습니다.

## 저장 방식 고르기

작업 중에는 지금 쓰는 브라우저에 자동 저장됩니다. 다른 PC로 옮기거나 HTML 파일 위치를 바꾸기 전에 백업하세요.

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
| [AI 채팅 앱 전체](skills/design-studio/assets/Chat-App-Studio.html) | 앱 10개 → 3개 → 6개 항목 조합 | [화면과 자료](examples/chat-apps) |
| [공식 coss 입력창](skills/design-studio/assets/Source-Chat-Studio.html) | 입력창 10개 중 최대 3개의 동작 | [원본과 조립 코드](examples/source-chat) |
| [이전 AI 채팅 앱](skills/design-studio/assets/AI-Chat-Studio.html) | 항목마다 6개 후보, 이전 기록 복원 | [채팅 예제](examples/ai-chat) |
| [독서 목록](skills/design-studio/assets/Reading-List-Studio.html) | 목록 배치와 표지 색감 | [독서 목록 예제](examples/reading-list) |

각 예제의 기록은 서로 구분됩니다. 새 프로젝트에서는 비교 절차를 재사용하고, 해당 제품과 참고 자료에 맞춰 시안을 새로 만듭니다.

## 무엇을 누가 결정하나요?

| 단계 | 담당 | 실제로 하는 일 | 결과 |
|---|---|---|---|
| 1. 조사 | [`$design-reference`](skills/design-reference/SKILL.md) | 사용자가 준 자료나 [출처 8곳](skills/design-reference/references/design-references.md)에서 장면, 동작, 근거, 미확인 내용을 확인 | 채팅의 조사 기록. 저장 요청이 있을 때만 파일 작성 |
| 2. 시안 작성 | [`$design-studio`](skills/design-studio/SKILL.md)와 작업자 | 제품에 맞는 판단 기준, 후보와 화면 동작을 코드로 작성 | 프로젝트별 비교 HTML |
| 3. 선택 | 사용자와 [공통 비교 화면](skills/design-studio/assets/shared/studio.js) | 세 안씩 비교, 확대, 고정, 거절, 코멘트, 조합 확인 | 한 회차의 결과나 전체 백업 |
| 4. 구현 | [`$design-implement`](skills/design-implement/SKILL.md) | 구현이 요청된 제품에서 확정한 항목과 의견만 적용하고 테스트 | 코드 변경과 항목별 확인 결과 |

세 스킬은 독립적으로 사용할 수 있습니다. 지침 파일은 작업 범위를 지정하며 운영체제 권한을 격리하지 않습니다. 모든 단계를 자동으로 호출하는 서비스는 없습니다.

## 참고 자료와 의견이 영향을 주는 지점

[채팅 앱 조사 기록](examples/chat-apps/design-sources.json)에는 각 시안의 출처, 확인한 도구, 관찰한 동작과 적용한 위치가 있습니다. 실행 화면에서도 **출처와 적용 근거**를 눌러 볼 수 있습니다.

| 시안 | 참고한 자료와 적용한 부분 |
|---|---|
| 01 여행 리서치 · 07 출처 탐색 · 09 개발 콘솔 | [prompt-kit](examples/chat-apps/vendor/README.md)의 대화 이력, 답변 출처와 코드 복사 동작을 응용했습니다. |
| 02 포커스 · 03 캔버스 | Astryx의 [새 대화](https://astryx.atmeta.com/playground?template=ai-chat-landing)와 [대화·문서 분할](https://astryx.atmeta.com/playground?template=ai-chat) 화면을 응용했습니다. |
| 04 메신저 | 기본 대화에서 [coss Chat UI와 Composer 원본 부품](examples/chat-apps/chat-vendor/README.md)을 실행합니다. 다른 시안과 섞을 때는 공통 화면 코드로 배치와 동작을 재현합니다. |
| 05 컬렉션 · 06 리더 · 08 프로젝트 | [Material 3](https://m3.material.io/)의 화면 폭별 배치, [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography)의 가독성 원칙, [Fluent 2](https://fluent2.microsoft.design/layout)의 간격 체계를 각각 참고했습니다. |
| 10 사이드노트 | [Viewport UI](https://viewportui.com/posts/641-contextual-sidebar)에서 현재 대화와 관련된 자료를 옆에 두는 방식을 참고했습니다. |

공통 도구에는 [Feather 아이콘](examples/chat-apps/vendor/README.md)을 사용합니다. 입력창 전용 예제는 [coss의 공식 조합 10개](examples/source-chat/vendor-build/README.md)를 비교합니다.

확정한 선택과 직접 거절한 안만 설정에 따라 점수로 집계합니다. 처음 담은 세 안이나 자유 의견에는 점수를 매기지 않습니다. 점수는 같은 예제의 다음 비교에 사용됩니다. 모델 훈련과 외부 전송은 자동으로 실행되지 않습니다. [점수와 데이터 형식](skills/design-studio/references/feedback.md)에서 세부 규칙을 확인할 수 있습니다.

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

아래 검사에는 Node.js와 Python용 Playwright, Chromium이 필요합니다. 각 검사는 격리된 브라우저에서 실행됩니다.

```sh
node build.mjs
node --test tests/*.mjs
python tests/chat_apps_test.py
python tests/chat_previews_test.py
python tests/source_chat_test.py
python tests/storage_ui_test.py
python tests/studio_test.py
python tests/preference_test.py
python tests/handoff_test.py
python tests/projects_test.py
```

결과와 백업에는 개인 의견이 들어갑니다. 저장소에 포함하지 마세요. 안내 이미지의 선택과 의견은 예시로 작성했습니다.

## 라이선스

DESIGN_PRESS 자체 코드는 [MIT](LICENSE)입니다. [coss 원본](examples/source-chat/vendor-build/coss.LICENSE), [Chat UI 고지](examples/chat-apps/chat-vendor/dist/NOTICE.txt), [Feather 고지](examples/chat-apps/vendor/feather.js), [prompt-kit 고지](examples/chat-apps/vendor/prompt-kit.LICENCE.md)와 [입력창 외부 패키지별 고지](examples/source-chat/vendor-build/dist/NOTICE.txt)는 해당 조건을 따릅니다.

예제와 화면 캡처에 사용한 제주 사진은 Wikimedia Commons의 축소본입니다. 파일은 편집하지 않았으며 화면 영역에 맞춰 일부가 잘려 보일 수 있습니다.

- [월정리 해변](https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg) · Sgroey · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [비자림](https://commons.wikimedia.org/wiki/File:Bijarim_forest,_Jeju.jpg) · ProjectManhattan · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [성산일출봉](https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_02.jpg) · Bernard Gagnon · [CC0](https://creativecommons.org/publicdomain/zero/1.0/)
