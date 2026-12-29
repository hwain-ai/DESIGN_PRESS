# DESIGN_PRESS 개발 안내

[처음 사용하는 방법](../사용법.md) · [작업 원칙](../AGENTS.md) · [새 비교 화면 제작 방법](../skills/design-studio/references/create.md)

아래 명령은 `build.mjs`가 있는 저장소 최상위 폴더에서 실행합니다. Node.js 22.13 이상을 사용하세요. 저장소에 포함된 네 예제는 추가 패키지 설치 없이 HTML로 만들 수 있습니다.

## 1. 수정할 원본 찾기

| 바꿀 내용 | 수정할 곳 |
|---|---|
| 제품별 시안과 스타일 | [examples](../examples) 아래 해당 제품의 `example.js`, `example.css` |
| 시안의 출처와 적용 근거 | 제품별 `design-sources.json` · [채팅 앱 기록](../examples/chat-apps/design-sources.json) |
| 여러 제품에 쓰이는 비교·기록·동기화 기능 | [공통 화면 코드](../skills/design-studio/assets/shared) |
| 제품별 화면과 공통 후속 비교 | [채팅 화면](../examples/chat-apps/screens.js) · [회차 비교](../skills/design-studio/assets/shared/review.js) · [전체 거절](../skills/design-studio/assets/shared/feedback.js) |
| 회차별 선택 검사와 조합 계산 | [rounds.mjs](../skills/design-studio/scripts/rounds.mjs) · [combine.mjs](../skills/design-studio/scripts/combine.mjs) |

새 제품은 별도 폴더에서 시작하세요. 제품에 맞게 비교 항목과 시안을 정하고, 다른 제품과 기록이 섞이지 않도록 제품 ID와 브라우저 저장 키를 따로 지정합니다. [제작 안내](../skills/design-studio/references/create.md)에 파일 구성, 주문 목록 예제와 후보 연결 방법이 있습니다.

## 2. 실행할 HTML 만들기

채팅 앱 하나만 확인할 때는 다음 명령을 실행하세요. 마지막 `screens.js`는 이 예제에 필요한 추가 화면 코드입니다.

```sh
node skills/design-studio/scripts/render.mjs examples/chat-apps Chat-App-Studio.html screens.js
```

최상위 폴더에 생긴 `Chat-App-Studio.html`을 열어 결과를 확인하세요. [render.mjs](../skills/design-studio/scripts/render.mjs)는 같은 이름의 출력을 교체하므로 보관할 시안에는 다른 파일명을 사용하세요.

네 예제를 모두 다시 만들거나 공통 코드를 바꿨을 때는 아래 명령을 사용하세요.

```sh
node build.mjs
```

[build.mjs](../build.mjs)는 최상위 폴더에 로컬 확인용 HTML을, [스킬의 assets 폴더](../skills/design-studio/assets)에 배포용 HTML을 만듭니다. 생성된 HTML을 직접 고치면 다음 실행 때 수정이 사라집니다. 원본을 수정하고 다시 만든 배포용 HTML을 함께 검토하세요.

## 3. 다른 프로젝트에서 비교를 이어 가기

[회차 도구](../scripts/next-round.mjs)는 프로젝트 설정에서 후보 목록과 비교 항목을 읽습니다. [독서 목록](../examples/reading-list/design-project.json)은 책 배치와 표지 색감 두 항목을, [채팅 앱](../examples/chat-apps/design-project.json)은 여섯 항목을 사용합니다.

아래 명령은 저장소 최상위 폴더에서 실행합니다. 독서 목록 예제로 첫 화면을 만들고 선택 파일을 받은 뒤, 검토할 조합을 확인하고 다음 비교 화면을 만듭니다. 입력 파일과 출력 폴더는 원하는 위치를 지정할 수 있습니다.

```sh
node scripts/next-round.mjs --project examples/reading-list --start local/reading-1.html
node scripts/next-round.mjs --project examples/reading-list local/design-selection-r1.json
node scripts/next-round.mjs --project examples/reading-list local/design-selection-r1.json local/design-variants.json local/reading-2.html
```

둘째 명령은 조합 후보를 계산합니다. AI가 사용자가 전달한 메모를 검토하고 서로 다른 세 안을 `local/design-variants.json`에 작성한 뒤 셋째 명령을 실행합니다. AI 호출과 개인 파일 전송은 자동으로 실행되지 않습니다. 전체 거절 파일을 받으면 둘째 명령에 해당 파일을 지정하고 취향 답변을 바탕으로 새 시안을 설계합니다.

- 새 제품에는 [프로젝트 설정과 화면 규약](../skills/design-studio/references/create.md#선택-파일로-다음-회차-만들기)에 따라 프로젝트 폴더를 만듭니다. `--project`에 해당 폴더를 지정하세요. 설치된 `design-studio` 스킬 안의 `scripts/next-round.mjs`도 이 방식으로 동작합니다.
- 기존 예제는 저장소에서 프로젝트 설정이 없는 위치에서 실행하면 [예제 목록](../examples/round-projects.mjs)과 선택 파일의 프로젝트 ID로 원본을 찾습니다. 이전 채팅 파일도 기존 명령으로 이어서 쓸 수 있습니다.
- 입력 파일은 데이터로만 읽습니다. 비교 HTML은 프로젝트에 포함된 자바스크립트를 실행하므로 직접 검토한 프로젝트 폴더만 지정하세요. 후보나 항목 순서를 바꾸면 이전 결과를 그대로 적용할 수 없습니다.

## 4. 자동 검사 실행하기

먼저 `node build.mjs`로 예제를 다시 만드세요. 아래 명령은 조합과 회차별 파일 검사, 출처 기록, 설치 및 백업 관련 테스트를 실행합니다.

```sh
node --test tests/*.mjs
```

화면 검사에는 Python용 Playwright(브라우저를 조작해 화면을 검사하는 도구)와 Chromium이 필요합니다. 처음 두 명령은 채팅 앱과 외부 폴더의 독서 목록에서 선택·거절 파일을 주고받는 과정을 확인합니다. 나머지는 채팅 예제, 공통 기능과 이전 예제를 검사합니다.

```sh
python tests/round_trip_test.py
python tests/project_round_trip_test.py
python tests/chat_apps_test.py
python tests/chat_previews_test.py
python tests/source_chat_test.py
python tests/storage_ui_test.py
python tests/studio_test.py
python tests/preference_test.py
python tests/handoff_test.py
python tests/projects_test.py
```

## 5. 공개할 변경 확인하기

- 원본과 결과 화면을 같은 문구와 폭으로 열어 기본 상태, 조작 후 변화, 원래 상태로 복귀하는 동작을 확인하세요. 직접 사용한 부품과 동작만 응용한 부분을 구분해 기록하세요.
- 테스트와 안내 이미지에는 가상 데이터를 쓰세요. 개인 선택·취향·제안 파일, 회차별 HTML, 백업과 인증 정보는 공개하지 마세요. [Git 제외 목록](../.gitignore)에 `local/`이 포함되어 있습니다.
- 원본과 다시 만든 배포용 HTML의 변경 범위를 확인하고 외부 코드와 사진의 [라이선스 및 출처](../THIRD_PARTY_NOTICES.md)를 보존하세요.
