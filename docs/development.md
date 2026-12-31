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
| 조사 근거에서 평가 기준을 만들고 검사하기 | [에이전트 작성 안내](../skills/design-studio/references/criteria.md) · [criteria.mjs](../skills/design-studio/scripts/criteria.mjs) |

새 제품은 별도 폴더에서 시작하세요. 제품에 맞게 비교 항목과 시안을 정하고, 다른 제품과 기록이 섞이지 않도록 제품 ID와 브라우저 저장 키를 따로 지정합니다. [제작 안내](../skills/design-studio/references/create.md)에 파일 구성, 주문 목록 예제와 후보 연결 방법이 있습니다.

## 2. 실행할 HTML 만들기

설치기는 대상 폴더에 맞는 `design-studio/SKILL.md` 한 개와 첫 비교 설정을 복사합니다. 에이전트가 실행 환경을 판단할 필요가 없습니다.

| 설치할 위치 | 본문 원본 | 처음 비교할 화면 |
|---|---|---|
| `.agents/skills` 또는 기존 `.codex/skills` | [이미지로 시작하는 스킬](../skills/design-studio/SKILL.md) | 전체 화면 이미지 5장 |
| `.claude/skills` | [코드로 시작하는 스킬](../clients/claude-code/design-studio/SKILL.md) | 직접 써 볼 화면 10개 |

설치본의 `scripts/next-round.mjs`는 `--start`를 실행할 때 같은 폴더의 `first-round.txt`를 읽어 형식과 개수를 검사합니다. 다음 회차는 선택 파일과 프로젝트 설정을 따릅니다. 아래 명령은 저장소에서 예제를 열어 볼 때 씁니다. 저장소의 실행 도구와 별도 보관용 폴더에 복사한 실행 도구는 기존 예제도 열 수 있도록 두 형식을 모두 지원합니다.

Claude Code는 이미지 생성 없이 전체 화면 10개를 코드로 만듭니다. 예시로 가계부를 열어 볼 수 있습니다.

```sh
node scripts/next-round.mjs --project examples/ledger --start local/ledger-code.html
```

Codex는 [공식 예제와 소스 코드를 먼저 조사](../skills/design-studio/SKILL.md)합니다. 새 프로젝트에서는 `design-sources.json`에 관찰한 사실과 적용 계획을 기록하고 첫 명령으로 확인한 뒤, [전체 화면 이미지 5장](../skills/design-studio/references/image-first.md)을 생성합니다. 이 검사는 조사 기록의 형식과 필수 내용을 확인합니다. 에이전트가 원본을 실제로 열어 보았는지나 이미지 생성 시점까지 증명하지는 않습니다.

아래 예제에는 기존 채팅 앱 이미지와 대조한 공식 자료의 기록이 들어 있습니다. 두 번째 명령으로 첫 비교 파일을 만든 뒤 브라우저에서 여세요. 세 장을 고른 뒤 저장한 파일을 세 번째 명령에 전달하세요.

```sh
node scripts/next-round.mjs --project examples/image-chat --check-sources
node scripts/next-round.mjs --project examples/image-chat --start local/images.html
node scripts/next-round.mjs --project examples/image-chat --brief local/design-selection-r1.json
```

`--brief`의 `selectedImages`를 직접 열고 사용자 의견을 확인하세요. 선택 후에 비교 항목과 평가 기준을 정하고, 첫 조사 기록에 `imageSet`과 `imageLinks`를 추가합니다. 조합을 계산하면 `assembly`에 항목별 이미지와 출처가 표시됩니다. 원본을 바꾸면 이전 선택 파일을 사용할 수 없습니다. 예제를 실제 작업에 쓸 때는 먼저 `examples/image-chat`을 `local/` 안에 복사하고 그 사본을 프로젝트로 지정하세요.

### 기존 실행 예제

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

### 프로젝트마다 다른 기준으로 평가하기

에이전트는 조사한 내용을 `design-sources.json`에 기록하고 해당 제품의 목적과 비교 항목에 맞는 `design-criteria.json`을 만듭니다. 사용자는 처음에 제품과 목표만 알려 주면 됩니다. `--brief`는 에이전트에게 조사 기록과 항목을 전달합니다. 별도 AI 서비스를 호출하거나 웹을 자동으로 조사하지 않습니다.

가계부의 [자료](../examples/ledger/design-sources.json), [항목](../examples/ledger/design-project.json), [평가 기준](../examples/ledger/design-criteria.json)을 대조해 보세요. 다음 명령은 저장소 루트에서 실행합니다. 기존 HTML은 덮어쓰지 않습니다.

```sh
node skills/design-studio/scripts/next-round.mjs --project examples/ledger --brief
node skills/design-studio/scripts/next-round.mjs --project examples/ledger --start local/ledger-1.html
```

- `--brief`로 관찰을 확인한 다음 에이전트가 [기준 작성 안내](../skills/design-studio/references/criteria.md)에 따라 목표, 근거, 조건, 가중치, 검증 방법을 작성합니다. 위 예제에는 작성한 파일이 있습니다. 이전 버전의 조사 기반 프로젝트도 첫 실행 전에 이 파일을 추가하세요. 누락되거나 다른 프로젝트의 기준이면 명령이 중단됩니다. 기존에 직접 만든 `original`이나 `legacy` 예제에는 조사 근거를 꾸며 넣지 않습니다.
- 기준과 출처는 지정한 제품 폴더에서 읽습니다. 브라우저가 돌려준 선택 파일로 평가 규칙이나 실행 코드를 바꿀 수 없습니다. `evaluation`은 코드로 구현하는 시안과 조합 후보에 붙습니다. 처음 보여 주는 이미지 5장에는 점수가 없습니다. `results[].points`는 `matched`에 적힌 기준의 가중치 합입니다. 추천 순서에는 사용자 선택과 다양성도 영향을 줍니다. 첫 시안 번호와 최종 세 안의 순서는 그대로 유지합니다.
- 가계부에서 1·3·7번을 고르면 일별 합계를 접힌 상태로 볼 수 있는지 평가합니다. [문구점 검사](../tests/fixtures/store/design-criteria.json)에서는 상품별 구매 버튼과 할인 가격의 배치를 평가합니다. 둘 다 같은 조합 코드를 실행합니다. 점수는 확인할 후보를 좁히는 데 사용하고 실제 화면은 `verify`에 따라 따로 검사합니다.
- 평가표와 결과는 에이전트가 확인하는 자료입니다. 비교 화면, 다운로드한 선택 파일, 개인 취향 점수에는 추가하지 않습니다.

### 선택 파일을 주고받기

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

### 프로젝트를 바꾸어도 선호하는 특징 유지하기

명령은 설치된 스킬 폴더에서 실행합니다. 저장소에서 개발 중이면 아래의 `scripts/next-round.mjs`도 같은 방법으로 사용할 수 있습니다.

| 목적 | 명령 |
|---|---|
| 누적된 선호·거절 요약과 공통 특징 목록 확인 | `node scripts/next-round.mjs --preferences` |
| 모든 항목을 고정한 최종 선택을 새 시안 없이 기록 | `node scripts/next-round.mjs --project ./product --record-preferences ./local/design-selection-r2.json` |
| 이번 회차만 개인화 없이 계산 | `node scripts/next-round.mjs --project ./product --no-taste ./local/design-selection-r2.json` |
| 사용자가 요청한 경우에만 모든 프로젝트의 취향 기록 초기화 | `node scripts/next-round.mjs --forget-preferences` |

`--check-sources`와 `--brief`도 사용자가 기록한 공통 특징 요약을 제공합니다. 에이전트는 첫 이미지 생성이나 화면 코드 작성 전에 이 내용을 확인합니다. 예를 들어 `airy`는 넓은 여백, `drawer`는 접이식 메뉴입니다. 프로젝트가 달라도 같은 특징에는 같은 ID를 씁니다.

- 이미지 선택 후에는 `design-sources.json`의 `imageLinks[원본ID][항목ID]`에 `take`, `source`와 함께 `"traits":["drawer"]`처럼 배열을 적습니다. 코드 시안은 [가계부 예시](../examples/ledger/design-sources.json)처럼 `traits[원본ID][항목ID]`에 배열을 넣습니다.
- 각 항목의 공통 특징이 없으면 빈 배열을 둡니다. 이 경우 같은 프로젝트에서 원본과 항목이 일치한 경우에만 다시 적용됩니다. 등록되지 않은 특징 ID는 오류로 알려 줍니다. 메모나 이미지에서 임의로 취향 이름을 추출하지 않습니다.
- 같은 회차에 한 특징을 여러 번 선택해도 한 번만 집계합니다. 선호와 거절이 겹치면 해당 특징의 표는 상쇄됩니다. 여러 회차를 구분해서 누적하고, 같은 회차를 수정하면 저장 시각이 더 늦은 파일을 적용합니다.
- 고정한 부분은 바꾸지 않습니다. 조합 순위에서는 이번 선택을 가장 먼저 반영합니다. 같은 조건에서는 동일 프로젝트 항목과 공통 특징에 대한 과거 점수, 디자인 기준 순으로 반영합니다. 과거 점수는 항목당 −3~+3으로 제한하고 같은 프로젝트의 일치에 두 배의 비중을 둡니다. 세 안의 차이를 확보하는 기존 비교 규칙도 유지합니다.

`~/.design-press/preferences.json`은 에이전트 실행 계정의 개인 파일입니다. 프로젝트와 회차를 구분하는 해시값, 저장 시각, 특징 ID와 ±1점만 남깁니다. `DESIGN_PRESS_HOME`을 지정하면 해당 폴더에 저장합니다. 개인 경로, 원본 의견, 항목별 이력은 배포용 HTML에 넣지 않습니다. 기기를 공유한다면 사용자별로 별도 계정이나 폴더를 사용하세요.

## 4. 자동 검사 실행하기

먼저 `node build.mjs`로 예제를 다시 만드세요. 아래 명령은 조합과 회차별 파일 검사, 출처 기록, 설치 및 백업 관련 테스트를 실행합니다.

```sh
node --test tests/*.mjs
```

화면 검사에는 Python용 Playwright(브라우저를 조작해 화면을 검사하는 도구)와 Chromium이 필요합니다. 첫 명령은 실제 이미지 다섯 장의 비교와 취향 파일 저장, 별도 문구점 테스트에서 2차 조작과 3차 고정을 검사합니다.

```sh
python tests/image_round_trip_test.py
python tests/round_trip_test.py
python tests/project_round_trip_test.py
python tests/criteria_round_trip_test.py
python tests/chat_apps_test.py
python tests/chat_previews_test.py
python tests/source_chat_test.py
python tests/storage_ui_test.py
python tests/studio_test.py
python tests/preference_test.py
python tests/handoff_test.py
python tests/projects_test.py
```

`criteria_round_trip_test.py`는 스킬을 임시 폴더에 설치하고 가계부와 문구점의 1~3차 비교, 사용자 고정, 전체 거절을 1440px와 390px에서 검사합니다. `--artifacts local/check-1`처럼 새 출력 폴더를 지정하면 가상 데이터로 만든 HTML, 평가 내역, 화면 캡처를 보관합니다.

## 5. 공개할 변경 확인하기

- 원본과 결과 화면을 같은 문구와 폭으로 열어 기본 상태, 조작 후 변화, 원래 상태로 복귀하는 동작을 확인하세요. 직접 사용한 부품과 동작만 응용한 부분을 구분해 기록하세요.
- 테스트와 안내 이미지에는 가상 데이터를 쓰세요. 개인 선택·취향·제안 파일, 회차별 HTML, 백업과 인증 정보는 공개하지 마세요. [Git 제외 목록](../.gitignore)에 `local/`이 포함되어 있습니다.
- 원본과 다시 만든 배포용 HTML의 변경 범위를 확인하고 외부 코드와 사진의 [라이선스 및 출처](../THIRD_PARTY_NOTICES.md)를 보존하세요.
