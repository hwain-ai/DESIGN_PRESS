# 내 프로젝트에서 쓸 스킬 설치하기

**한국어** · [English](install.en.md) · [프로젝트 소개](../README.md)

설치하면 이 컴퓨터의 다른 프로젝트에서도 디자인 조사, 시안 비교, 제품 구현을 요청할 수 있습니다. [비교 예제만 열어 보기](../사용법.md)에는 설치가 필요 없습니다.

## 먼저 준비하기

1. [DESIGN_PRESS 압축 파일](https://github.com/hwain-ai/DESIGN_PRESS/archive/refs/heads/main.zip)을 받아 압축을 풉니다. 이미 받은 폴더가 있다면 그대로 사용하세요.
2. `README.md`, `scripts`, `skills`가 함께 보이는 폴더를 여세요. Windows에서는 탐색기 주소창에 `powershell`을 입력하고 Enter를 누르세요. macOS와 Linux에서는 그 폴더에서 터미널을 여세요.
3. 설치에 필요한 프로그램인 Node.js가 있는지 아래 명령으로 확인하세요.

```sh
node --version
```

`v22.13.0` 이상을 권장합니다. 명령을 찾지 못하거나 버전이 낮다면 [Node.js](https://nodejs.org/ko/download)를 설치한 뒤 2번부터 다시 진행하세요.

## Codex

[먼저 준비하기](#먼저-준비하기)를 마친 뒤 아래 두 줄을 한 줄씩 실행하세요. 첫 줄은 설치 위치를 보여 주고, 두 번째 줄은 파일을 복사합니다.

```sh
node scripts/install-skills.mjs --target "$HOME/.agents/skills"
node scripts/install-skills.mjs --target "$HOME/.agents/skills" --apply
```

세 스킬 이름 옆에 **설치 완료** 또는 **동일 · 유지**가 표시되면 작업할 프로젝트를 Codex로 여세요. 대화창에서 `$`를 입력해 `design-studio`를 찾으세요. 목록이 갱신되지 않으면 Codex를 다시 시작하세요. [Codex 스킬 안내](https://developers.openai.com/codex/skills/)

## Claude Code

[먼저 준비하기](#먼저-준비하기)를 마친 뒤 아래 두 줄을 한 줄씩 실행하세요. 첫 줄은 설치 위치를 보여 주고, 두 번째 줄은 파일을 복사합니다.

```sh
node scripts/install-skills.mjs --target "$HOME/.claude/skills"
node scripts/install-skills.mjs --target "$HOME/.claude/skills" --apply
```

세 스킬 이름 옆에 **설치 완료** 또는 **동일 · 유지**가 표시되면 작업할 프로젝트에서 Claude Code를 여세요. 대화창에 `/design-studio`를 입력해 스킬이 보이는지 확인하세요. [Claude Code 스킬 안내](https://code.claude.com/docs/en/skills)

## 설치 후 확인하기

[가계부 앱 첫 요청문](../README.md#내-프로젝트에서-사용하기)을 복사하고, 제품명과 첫 화면에서 할 일을 바꿔 보세요.

- **설치 명령에서 `install-skills.mjs`를 찾지 못하는 경우** — 압축을 푼 폴더 안에 같은 이름의 폴더가 한 번 더 있는지 확인하세요. `scripts/install-skills.mjs`가 보이는 위치에서 명령을 실행합니다.
- **기존 폴더와 내용이 달라 중단된 경우** — 설치 도구는 다른 버전을 덮어쓰지 않습니다. 기존 스킬 폴더를 먼저 백업하고 직접 수정한 내용이 있는지 비교하세요. 이전 사본을 스킬 검색 경로 밖으로 옮긴 뒤 설치를 다시 실행할 수 있습니다.
- **같은 이름이 두 번 보이는 경우** — 사용자 폴더와 프로젝트 폴더에 같은 스킬이 있는지 확인하세요. 기존 사본이 있다면 어느 쪽을 사용할지 확인한 뒤 한 곳에서 관리하세요.

설치 도구는 지정한 폴더에 스킬 세 개를 복사합니다. 기존 프로젝트의 코드는 그대로 유지됩니다. 저장소 변경 사항은 설치한 사본에 자동으로 반영되지 않습니다. 다음 시안을 만드는 도구는 시안 제작 스킬에 포함됩니다. AI가 처음 작성한 프로젝트별 화면 파일과 설정도 함께 보관하세요. 제공된 채팅 예제를 이어서 쓸 때는 압축을 푼 폴더에 원본이 있습니다.

## 매번 스킬 이름을 입력하지 않으려면

프로젝트에서 AI가 읽는 작업 지침에 아래 문장을 추가할 수 있습니다. Codex에서는 프로젝트의 `AGENTS.md`를 사용합니다. 설치 도구가 이 파일을 수정하지는 않습니다.

> 앱이나 웹 화면을 만들 때는 DESIGN_PRESS에 등록된 자료와 내가 준 링크에서 공식 예제와 실제 부품을 먼저 확인해 주세요. 시안을 비교할 때는 design-studio, 선택한 디자인을 제품에 적용할 때는 design-implement 절차를 따라 주세요.

조사만 원할 때는 `design-reference`를 직접 호출하세요.

[프로젝트 소개로 돌아가기](../README.md)
