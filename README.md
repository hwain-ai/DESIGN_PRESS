# DESIGN_PRESS

참고한 디자인의 동작을 확인하고, 같은 조건에서 여러 시안을 비교하고, 사용자가 확정한 선택과 의견을 제품 개발에 전달하는 도구입니다. 브라우저에서 여는 두 예제와 명시적으로 호출하는 세 스킬이 있습니다.

## 바로 체험하기

저장소를 내려받은 뒤 아래 HTML을 로컬 브라우저에서 엽니다. GitHub 파일 보기에서는 HTML 코드가 표시됩니다.

| 실행 파일 | 비교할 내용 | 소스 |
|---|---|---|
| [AI 채팅 앱](skills/design-studio/assets/AI-Chat-Studio.html) | 분위기·메뉴·색·글자·입력창·대화 표현 6항목, 항목당 6안 | [채팅 예제](examples/ai-chat) |
| [독서 목록](skills/design-studio/assets/Reading-List-Studio.html) | 목록 배치·표지 색감 2항목, 항목당 3안 | [독서 목록 예제](examples/reading-list) |

각 예제는 인터넷 없이 동작합니다. 채팅 답변은 예시이고 첨부 파일이 업로드되지 않습니다. 독서 목록은 가상의 책과 진도를 사용합니다. [사용법](사용법.md)에서 비교, 저장, 복원 방법을 볼 수 있습니다.

## 무엇을 누가 결정하나요?

| 단계 | 담당 | 실제로 하는 일 | 결과 |
|---|---|---|---|
| 1. 조사 | [`$design-reference`](skills/design-reference/SKILL.md) | 사용자가 준 자료나 [출처 8곳](skills/design-reference/references/design-references.md)에서 장면, 동작, 근거, 미확인 내용을 확인 | 채팅의 조사 기록. 저장 요청이 있을 때만 파일 작성 |
| 2. 시안 작성 | [`$design-studio`](skills/design-studio/SKILL.md)와 작업자 | 제품에 맞는 판단 기준, 후보와 화면 동작을 코드로 작성 | 프로젝트별 비교 HTML |
| 3. 선택 | 사용자와 [공통 비교 화면](skills/design-studio/assets/shared/studio.js) | 세 안씩 비교, 확대, 고정, 거절, 코멘트, 조합 확인 | 한 회차의 결과나 전체 백업 |
| 4. 구현 | [`$design-implement`](skills/design-implement/SKILL.md) | 구현이 요청된 제품에서 확정한 항목과 의견만 적용하고 테스트 | 코드 변경과 항목별 확인 결과 |

세 스킬은 독립적으로 사용할 수 있습니다. 지침 파일은 작업 범위를 지정하며 운영체제 권한을 격리하지 않습니다. 모든 단계를 자동으로 호출하는 서비스는 없습니다.

## 참고 자료와 의견이 영향을 주는 지점

채팅 예제의 [입력창 비교](skills/design-reference/references/chat-input.example.md)에서 첫 후보는 줄이 늘어나면 버튼이 아래로 내려갑니다. 두 번째 후보는 처음부터 도구 줄을 따로 씁니다. [후보와 출처](examples/ai-chat/example.js)를 연결하고 [입력 동작](examples/ai-chat/chat.js)을 구현했습니다. URL에서 실시간으로 디자인을 복사하거나 설치하지 않습니다.

확정된 선택은 현재 조합을 결정합니다. 자유 의견은 다음 수정 때 개발자나 AI가 읽을 자료로 전달합니다. 준비된 후보를 모두 거절하면 요청을 기록합니다. 새 시안을 만들 때는 해당 결과 파일을 전달하고 작업을 요청해야 합니다.

브라우저에 저장한 선호 점수는 해당 예제의 다음 비교 순서에만 영향을 줍니다. 모델 훈련, 여러 제품 간 취향 자동 전파, 외부 서버 저장 기능은 없습니다. 자세한 내용은 [점수와 데이터 형식](skills/design-studio/references/feedback.md)에 있습니다.

## 새 프로젝트로 확장하기

[공통 비교 코드](skills/design-studio/assets/shared)와 [예제별 화면 코드](examples)를 분리했습니다. [주문 목록 예시](skills/design-studio/references/create.md)에 따라 제품별 폴더에 `example.js`와 `example.css`를 작성합니다. Node.js가 있으면 별도 패키지 설치 없이 조립할 수 있습니다.

```sh
node skills/design-studio/scripts/render.mjs examples/reading-list Reading-List-Studio.html
node build.mjs
```

첫 명령은 지정한 제품 하나를, 두 번째 명령은 저장소의 두 예제를 생성합니다. 루트 HTML은 로컬 실행용입니다. 스킬에 포함되는 HTML은 원본에서 다시 빌드하고 변경 사항을 함께 커밋합니다.

## 설치와 검사

Codex에서 쓰려면 `skills/` 아래의 스킬 폴더를 필요한 범위의 스킬 디렉터리에 넣고 이름을 직접 호출합니다. 같은 이름이 이미 있다면 기존 내용을 먼저 비교하세요. 저장소 원본과 설치 사본은 자동 동기화되지 않습니다.

아래 검사에는 Node.js와 Python용 Playwright, Chromium이 필요합니다. 각 검사는 격리된 브라우저에서 실행됩니다.

```sh
node build.mjs
python tests/studio_test.py
python tests/preference_test.py
python tests/handoff_test.py
python tests/projects_test.py
```

결과와 백업에는 개인 의견이 들어갑니다. 저장소에 포함하지 마세요. 원본 캡처 대신 출처 링크와 상태별 관찰 기록을 제공합니다.
