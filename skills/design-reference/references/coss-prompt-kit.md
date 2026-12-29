# coss ui와 prompt-kit의 원본 찾기

[출처 목록](design-references.md) · [입력창 캡처와 실측](chat-input.example.md) · [조사 범위](../SKILL.md)

## 기본 부품과 조합 예제

| 관찰한 예제 | 조회할 항목 | 코드에서 확인할 차이 |
|---|---|---|
| [coss · Controls beside a short message](https://coss.com/ui/docs/components/composer#controls-beside-a-short-message)의 일반 텍스트 예제 | 기본 부품 `@coss/composer`와 완성 예제 [`@coss/p-composer-8`](https://coss.com/ui/r/p-composer-8.json) | 기본 배치는 `stacked`다. 예제는 `layout="adaptive"`와 `textarea`를 쓰고 두 버튼 그룹을 양끝에 둔다. 짧은 글은 버튼과 한 줄, 여러 줄은 본문 아래에 버튼을 둔다. |
| [prompt-kit · Prompt Input with actions](https://www.prompt-kit.com/docs/prompt-input) | [`@prompt-kit/prompt-input`](https://www.prompt-kit.com/c/prompt-input.json)과 두 번째 예제의 **Code** 탭 | 기본 부품에 도구 줄을 구성할 기능이 있다. 예제는 본문 아래에 `PromptInputActions`를 따로 배치하고 첨부와 전송 버튼을 양끝에 넣는다. |

coss의 예제 첨부 버튼은 안내를 표시한다. prompt-kit의 완성 예제는 선택한 파일을 화면에 표시하고 제거할 수 있게 구현했지만, 전송은 타이머로 흉내 낸다. 화면에 보이는 버튼과 실제 업로드·전송 기능을 구분한다.

## CLI로 읽기

CLI는 터미널에서 명령으로 쓰는 도구다. 이미 설치된 shadcn이 있는 경우 [공식 CLI 문서](https://ui.shadcn.com/docs/cli)에서 해당 버전의 `view` 명령을 확인한다.

```powershell
shadcn view @coss/composer @coss/p-composer-8
shadcn view @prompt-kit/prompt-input
```

연결된 도구가 없다면 [coss 기본 부품 원본](https://coss.com/ui/r/composer.json), 위 표의 예제별 원본과 공식 화면의 Code 탭을 확인한다. 이 단계에서 패키지를 내려받아 실행하거나 별도 설정을 추가하지 않는다.

## MCP로 조회하기

MCP는 AI가 외부 도구에 연결하는 방식이다. [shadcn MCP](https://ui.shadcn.com/docs/mcp)에 이미 연결된 경우에만 다음 조회 도구를 사용한다.

1. `get_project_registries`로 현재 폴더에서 `@coss`, `@prompt-kit`을 조회할 수 있는지 확인한다. 이름과 주소는 [공개 등록 목록](https://ui.shadcn.com/r/registries.json)과 대조한다.
2. `search_items_in_registries`로 각 출처에서 `composer`, `prompt-input`을 검색한다. `view_items_in_registries`로 이름, 파일과 필요한 다른 부품을 확인한다.
3. `get_item_examples_from_registries`로 예제 코드를 조회한다. 기본 부품만 반환되면 문서의 해당 예제에서 Code 탭을 확인한다. 도구를 사용할 수 없으면 확인한 문서와 미확인 범위만 기록한다.

shadcn 4.24.1의 MCP에서 `view_items_in_registries`에 아래 입력을 전달했을 때 다섯 항목 모두 이름, 파일 수 등 메타데이터(부품의 요약 정보)만 반환했다. 이 결과만으로 구현을 확인했다고 기록하지 않는다. 위 3단계나 CLI의 `shadcn view`로 소스까지 확인한다.

```json
{"items":["@prompt-kit/source","@prompt-kit/message","@prompt-kit/prompt-input","@coss/chat","@coss/composer"]}
```

## 기존 조사 근거

2026년 12월 28일 임시 환경에서 shadcn 4.24.1과 다음 두 출처를 한 서버에 연결해 검색과 예제 조회를 확인했다. [prompt-kit MCP 안내](https://www.prompt-kit.com/docs/mcp)에 있는 Cursor용 예시는 다른 설정을 사용했다.

- `@coss` — `https://coss.com/ui/r/{name}.json`
- `@prompt-kit` — `https://www.prompt-kit.com/c/{name}.json`

당시 `composer` 검색에서는 `p-composer-8`까지 확인했다. `prompt-input` 검색에서는 기본 부품 하나가 나왔고, 버튼 줄은 공식 페이지의 별도 코드에서 찾았다.

아래 명령은 당시의 조사 이력이다. `npx`는 도구를 다운로드할 수 있으므로 이 스킬에서 실행하지 않는다. `--dry-run`은 파일 변경을 미리 보는 옵션이다.

```powershell
npx shadcn@4.24.1 view @coss/composer @prompt-kit/prompt-input
npx shadcn@4.24.1 view @coss/p-composer-8
npx shadcn@4.24.1 add @coss/composer --dry-run
npx shadcn@4.24.1 add @coss/p-composer-8 --dry-run
npx shadcn@4.24.1 add @prompt-kit/prompt-input --dry-run
```

React 19와 Tailwind 4를 명시한 빈 예제에서 아래 변경이 예상됐다. 실제 파일 수는 프로젝트 설정에 따라 달라질 수 있다.

| 항목 | 추가 예정 파일 | 관련 항목 |
|---|---:|---|
| coss 기본 Composer | 7개 | 편집기와 스크롤 영역, Base UI |
| coss 완성 예제 p-composer-8 | 10개 | 버튼, 아이콘, 전역 스타일 변수 2개 |
| prompt-kit 기본 Prompt Input | 3개 | textarea, tooltip, 전역 스타일 변경. 도구 줄은 예제에서 따로 구성 |
