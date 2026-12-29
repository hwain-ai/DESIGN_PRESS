# DESIGN_PRESS

참고한 디자인의 동작을 확인하고, 같은 조건에서 여러 시안을 비교하고, 사용자가 확정한 선택과 의견을 제품 개발에 전달하는 도구입니다. 브라우저에서 여는 공식 부품 비교와 이전 예제 두 개, 역할이 구분된 세 스킬이 있습니다.

## 바로 체험하기

저장소를 내려받은 뒤 아래 HTML을 로컬 브라우저에서 엽니다. GitHub 파일 보기에서는 HTML 코드가 표시됩니다.

| 실행 파일 | 비교할 내용 | 소스 |
|---|---|---|
| **[공식 coss 입력창 비교](skills/design-studio/assets/Source-Chat-Studio.html)** | 원본 10개 중 최대 3개 선택 → 동작과 후보별 의견 비교 → 최종 선택 | [원본과 조립 코드](examples/source-chat) |
| [이전 AI 채팅 앱](skills/design-studio/assets/AI-Chat-Studio.html) | 분위기·메뉴·색·글자·입력창·대화 표현 6항목, 항목당 6안 | [채팅 예제](examples/ai-chat) |
| [독서 목록](skills/design-studio/assets/Reading-List-Studio.html) | 목록 배치·표지 색감 2항목, 항목당 3안 | [독서 목록 예제](examples/reading-list) |

각 예제는 인터넷 없이 동작합니다. 채팅 답변은 예시이고 첨부 파일이 업로드되지 않습니다. 독서 목록은 가상의 책과 진도를 사용합니다. [사용법](사용법.md)에서 비교, 저장, 복원 방법을 볼 수 있습니다.

## 처음 쓰는 사람을 위한 순서

1. 위 첫 번째 HTML만 내려받아 브라우저에서 엽니다. 계정이나 패키지 설치 없이 10개 예제를 살펴볼 수 있습니다.
2. 원하는 후보를 최대 세 개 담고 같은 문장을 직접 입력합니다. 각 안에 메모를 남기고 최종 선택을 확정합니다.
3. 점수만 옮기려면 [개인 폴더 동기화](docs/sync.md), AI에게 의견까지 전달하려면 ‘결과 보기 → 결과 저장’을 사용합니다.
4. 새 제품에서 쓰려면 아래 스킬을 설치하거나 작업자가 해당 지침 파일을 직접 읽도록 지정합니다.

## 무엇을 누가 결정하나요?

| 단계 | 담당 | 실제로 하는 일 | 결과 |
|---|---|---|---|
| 1. 조사 | [`$design-reference`](skills/design-reference/SKILL.md) | 사용자가 준 자료나 [출처 8곳](skills/design-reference/references/design-references.md)에서 장면, 동작, 근거, 미확인 내용을 확인 | 채팅의 조사 기록. 저장 요청이 있을 때만 파일 작성 |
| 2. 시안 작성 | [`$design-studio`](skills/design-studio/SKILL.md)와 작업자 | 제품에 맞는 판단 기준, 후보와 화면 동작을 코드로 작성 | 프로젝트별 비교 HTML |
| 3. 선택 | 사용자와 [공통 비교 화면](skills/design-studio/assets/shared/studio.js) | 세 안씩 비교, 확대, 고정, 거절, 코멘트, 조합 확인 | 한 회차의 결과나 전체 백업 |
| 4. 구현 | [`$design-implement`](skills/design-implement/SKILL.md) | 구현이 요청된 제품에서 확정한 항목과 의견만 적용하고 테스트 | 코드 변경과 항목별 확인 결과 |

세 스킬은 독립적으로 사용할 수 있습니다. 지침 파일은 작업 범위를 지정하며 운영체제 권한을 격리하지 않습니다. 모든 단계를 자동으로 호출하는 서비스는 없습니다.

## 참고 자료와 의견이 영향을 주는 지점

별도 요청이 없으면 [등록된 자료](skills/design-reference/references/design-references.md)와 사용자가 준 원본에서 출발합니다. 공식 스킬과 조회 도구를 사용해 부품·실제 예제·사용 조건을 확인합니다. 출처 기록 파일(`design-sources.json`)에는 사용한 도구, 관찰한 동작, 적용한 부분, 원본 사용 여부를 남깁니다. 기록이 없으면 새 프로젝트의 조립이 중단됩니다. 도구는 기록 형식을 확인하며, 원본과 실행 결과를 비교하는 일은 작업자가 맡습니다.

첫 예제는 [coss 공식 조합](https://coss.com/ui/particles?tags=composer)에서 받은 React 부품 10개와 실제 테마를 사용합니다. [소스와 재현 절차](examples/source-chat/vendor-build/README.md)에서 확인할 수 있습니다. 입력창 후보를 담아 직접 비교하는 기능이며 완성된 채팅 서비스 열 개를 제공하지 않습니다. 두 이전 예제는 이전 선택 기록과 호환되는 직접 제작 시안입니다.

확정된 선택은 현재 조합을 결정합니다. 자유 의견은 다음 수정 때 개발자나 AI가 읽을 자료로 전달합니다. 준비된 후보를 모두 거절하면 요청을 기록합니다. 새 시안을 만들 때는 해당 결과 파일을 전달하고 작업을 요청해야 합니다.

브라우저에 저장한 선호 점수는 해당 예제의 다음 비교 순서에만 영향을 줍니다. 모델 훈련, 여러 제품 간 취향 자동 전파, 자동 외부 전송은 없습니다. 선택한 경우에만 [Google Drive 폴더와 파일 교환](docs/sync.md)이나 [별도 비공개 GitHub 백업](docs/private-backup.md)을 사용합니다. 자세한 내용은 [점수와 데이터 형식](skills/design-studio/references/feedback.md)에 있습니다.

## 새 프로젝트로 확장하기

[공통 비교 코드](skills/design-studio/assets/shared)와 [예제별 화면 코드](examples)를 분리했습니다. [주문 목록 예시](skills/design-studio/references/create.md)에 따라 제품별 폴더에 `design-sources.json`, `example.js`, `example.css`를 작성합니다. Node.js가 있으면 별도 패키지 설치 없이 조립할 수 있습니다.

```sh
node skills/design-studio/scripts/render.mjs examples/source-chat Source-Chat-Studio.html
node build.mjs
```

첫 명령은 지정한 제품 하나를, 두 번째 명령은 저장소의 세 예제를 생성합니다. 루트 HTML은 로컬 실행용입니다. 스킬에 포함되는 HTML은 원본에서 다시 빌드하고 변경 사항을 함께 커밋합니다.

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
python tests/source_chat_test.py
python tests/storage_ui_test.py
python tests/studio_test.py
python tests/preference_test.py
python tests/handoff_test.py
python tests/projects_test.py
```

결과와 백업에는 개인 의견이 들어갑니다. 저장소에 포함하지 마세요. 원본 캡처 대신 출처 링크와 상태별 관찰 기록을 제공합니다.

## 라이선스

DESIGN_PRESS 자체 코드는 [MIT](LICENSE)입니다. [coss 원본](examples/source-chat/vendor-build/coss.LICENSE)과 [외부 패키지별 고지](examples/source-chat/vendor-build/dist/NOTICE.txt)는 해당 조건을 따릅니다.
