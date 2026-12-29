# DESIGN_PRESS 개발 안내

[처음 사용하는 방법](../사용법.md) · [작업 원칙](../AGENTS.md) · [새 비교 화면 제작 방법](../skills/design-studio/references/create.md)

아래 명령은 `build.mjs`가 있는 저장소 최상위 폴더에서 실행합니다. Node.js 22.13 이상을 사용하세요. 저장소에 포함된 네 예제는 추가 패키지 설치 없이 HTML로 만들 수 있습니다.

## 1. 수정할 원본 찾기

| 바꿀 내용 | 수정할 곳 |
|---|---|
| 제품별 시안과 스타일 | [examples](../examples) 아래 해당 제품의 `example.js`, `example.css` |
| 시안의 출처와 적용 근거 | 제품별 `design-sources.json` · [채팅 앱 기록](../examples/chat-apps/design-sources.json) |
| 여러 제품에 쓰이는 비교·기록·동기화 기능 | [공통 화면 코드](../skills/design-studio/assets/shared) |
| 채팅 앱의 실제 화면과 후속 비교 | [chat-apps](../examples/chat-apps)의 `screens.js`, `review.js`, `review.css`, `feedback.js` |
| 채팅 앱 선택 파일 검사와 조합 계산 | [rounds.mjs](../examples/chat-apps/rounds.mjs)와 [combine.mjs](../examples/chat-apps/combine.mjs) |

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

## 3. 채팅 앱의 다음 회차 만들기

[next-round.mjs](../scripts/next-round.mjs)는 **채팅 예제 전용**입니다. 기존 여섯 항목을 조합하고 파일을 검사합니다. AI를 호출하거나 브라우저의 개인 기록을 읽지 않습니다.

1. 사용자가 보낸 선택 파일을 `local/`에 두세요. 아래 명령으로 가능한 조합과 항목 순서를 확인합니다. 이 단계에서는 HTML이 생기지 않습니다.

   ```sh
   node scripts/next-round.mjs local/design-selection-r1.json
   ```

2. **AI가 선택 파일의 의견을 읽고 서로 다른 세 안을 구성합니다.** 각 안의 제목(`title`), 차이점(`why`), 항목별 시안 번호 배열(`mix`)을 작성해 세 안을 `local/design-variants.json`에 담습니다. 번호는 화면에 표시된 번호에서 1을 뺀 값입니다. [제안 파일 형식과 고정 규칙](../skills/design-studio/references/create.md#선택-파일로-다음-회차-만들기)을 확인하세요.
3. 선택 파일, 제안 파일, 새 출력 경로를 순서대로 지정하세요. 기존 출력 파일이 있으면 다른 이름을 사용하세요.

   ```sh
   node scripts/next-round.mjs local/design-selection-r1.json local/design-variants.json local/Chat-Round2.html
   ```

4. 새 HTML을 열어 세 안과 고정 조건, 확대, 조합 미리보기, 다음 선택 파일 저장을 확인한 뒤 사용자에게 HTML을 전달하세요.

**전체 거절 파일**(`design-feedback-r1.json` 등)을 받았다면 첫 명령에 해당 파일만 지정해 취향 답변과 고정 조건을 확인하세요. 이 파일로 기존 후보를 다시 조합할 수 없습니다. 최초 거절이면 전체 시안 10개, 이후 거절이면 고정 조건을 유지한 새 시안 3개를 직접 설계하세요. 기존 여섯 항목으로 표현할 수 없는 동작은 화면 코드에서 구현해야 합니다.

## 4. 자동 검사 실행하기

먼저 `node build.mjs`로 예제를 다시 만드세요. 아래 명령은 조합과 회차별 파일 검사, 출처 기록, 설치 및 백업 관련 테스트를 실행합니다.

```sh
node --test tests/*.mjs
```

화면 검사에는 Python용 Playwright(브라우저를 조작해 화면을 검사하는 도구)와 Chromium이 필요합니다. 첫 명령은 선택·거절 파일을 주고받는 과정을 확인합니다. 나머지는 채팅 예제, 공통 기능과 이전 예제를 검사합니다.

```sh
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

## 5. 공개할 변경 확인하기

- 원본과 결과 화면을 같은 문구와 폭으로 열어 기본 상태, 조작 후 변화, 원래 상태로 복귀하는 동작을 확인하세요. 직접 사용한 부품과 동작만 응용한 부분을 구분해 기록하세요.
- 테스트와 안내 이미지에는 가상 데이터를 쓰세요. 개인 선택·취향·제안 파일, 회차별 HTML, 백업과 인증 정보는 공개하지 마세요. [Git 제외 목록](../.gitignore)에 `local/`이 포함되어 있습니다.
- 원본과 다시 만든 배포용 HTML의 변경 범위를 확인하고 외부 코드와 사진의 [라이선스 및 출처](../THIRD_PARTY_NOTICES.md)를 보존하세요.
