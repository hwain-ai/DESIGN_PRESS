# 새로운 제품을 비교 화면에 연결하기

시안을 만드는 사람이 후보와 렌더링(화면에 그리는 방법)을 작성한다. 공통 도구가 세 안 비교, 의견, 보류, 고정, 거절, 추천 순서, 백업과 내보내기를 제공한다. 외부 링크만 추가해도 후보가 생성되는 기능은 없다.

## 자료를 먼저 선택한다

1. 사용자가 지정한 링크와 [기본 자료 목록](../../design-reference/references/design-references.md)에서 해당 제품과 맞는 공식 예제를 고른다. 해당 스킬·CLI·MCP를 쓸 수 있으면 실제 코드를 확인한다. 접근하지 못한 도구를 사용했다고 적지 않는다.
2. 공식 실행 화면과 소스를 확인해 후보 ID, 배치와 상태 변화, 적용 위치를 정한다. 직접 쓰는 부품은 `component`, 관찰한 동작만 옮기면 `adapted`, 지침 참고는 `rule`이다. 링크만 넣고 공식 부품으로 표시하지 않는다.
3. `design-sources.json`에 확인한 사실을 적고 `example.js`의 각 후보에 구체적인 `source` URL 또는 자료명 `sourceName`을 넣는다. `example.css`는 이 제품의 영역에만 적용한다. 자료 설명이 없으면 조립 단계가 실패한다. 근거의 사실 여부는 코드와 실제 화면을 다시 대조해야 한다.

예를 들어 공식 조합 예제 8번과 4번의 줄바꿈 규칙은 아래처럼 기록한다.

```json
{
  "mode": "reference",
  "sources": [{
    "name": "coss Composer",
    "url": "https://coss.com/ui/docs/components/composer",
    "kind": "adapted",
    "via": ["docs", "source"],
    "observed": "8번은 여러 줄에서 도구를 아래로 옮기고 4번은 처음부터 분리한다.",
    "usage": "기존 제품의 입력 부품에서 버튼 위치만 비교한다."
  }]
}
```

사진을 사용하면 `kind`에 `photo`를 쓰고 출처와 작성자, 이용 조건을 함께 적는다. 사용한 도구만 `via`에 적는다. 가능한 값은 `skill`, `cli`, `mcp`, `docs`, `source`이다. `pack`은 채팅 전체 예제(`chat-apps`)와 coss 입력창 예제(`coss-composer`)의 전용 파일을 묶을 때 쓴다. `legacy`는 이전 두 예제 보존용이다.

## 선택 파일로 다음 회차 만들기

첫 화면에서는 열 안 전체를 동시에 보여 준다. 3개를 담고 후보별·공통 메모와 함께 선택 파일을 받거나, **다 마음에 안듬**을 눌러 취향을 답하고 거절 파일을 받는다. 확정·추천 점수와 별도로 관리한다. 다음 단계는 사용자가 파일을 보낸 뒤 에이전트가 수행한다.

채팅 예제의 도구는 [DESIGN_PRESS 저장소](https://github.com/hwain-ai/DESIGN_PRESS)에 있다. 아래 명령은 저장소 루트 기준이다. 다른 제품에는 그 제품의 후보와 비교 항목을 사용한다.

1. 선택 파일의 전체 의견과 각 안에서 어떤 요소를 원하는지 확인한다. 거절 파일은 아래 첫 명령에 해당 경로를 넣어 확인한다. 거절한 안을 자동으로 다시 조합하지 않는다.
2. 선택한 경우 명령으로 가능한 조합을 확인한다. 숫자는 처음 화면의 시안 번호에서 1을 뺀 값이다. 차례로 전체 구성, 탐색 메뉴, 색상, 글자, 답변 표현, 입력창이다. 1차의 세 후보로 가능한 조합 중 세 후보를 모두 사용한 경우를 검토한다. 2차부터는 고정한 요소와 직접 고른 부분을 반영한다.
3. 사용자의 의견과 실제 화면을 기준으로 세 안을 새로 구성한다. 각 안에 구체적인 제목과 다른 점을 작성한다. `local/design-variants.json`에 `{"title":"제목","why":"구성의 차이","mix":[0,0,2,1,2,1]}` 모양의 객체 세 개를 배열에 담는다. 이 예시 번호는 01·02·03을 선택한 경우에만 유효하다. 자유 입력 원문이나 개인정보를 제목으로 복사하지 않는다.
4. 아래 두 번째 명령으로 새 파일을 만들고 기본·확대·세부 선택·저장·거절을 검증한다. 시안 파일만 사용자에게 전달한다. 제안 파일과 개인 결과는 공개하지 않는다. 다음 회차도 전달받은 파일 번호에 맞추어 반복한다.

```sh
node scripts/next-round.mjs local/design-selection-r1.json
node scripts/next-round.mjs local/design-selection-r1.json local/design-variants.json local/Chat-Round2.html
```

도구가 처리하는 범위는 기존 여섯 항목의 조합이다. 실제로 새 동작이 필요하거나 전체 거절인 경우 그 요청을 해결한 원본을 조사하고 새 시안을 직접 작성한다. 확인한 공식 예제를 가져와 실행하고 사용자 선택에 해당하는 부분만 수정한다. 고정 때문에 선택지가 부족하다면 그 사실을 알려야 한다.

## 직접 항목별로 비교하는 선택 기능

저장소의 `examples/chat-apps/example.js`와 `screens.js`가 [실행 예제](../assets/Chat-App-Studio.html)의 원본이다. 새로운 제품은 요구사항과 조사 결과로 전체 시안과 비교 항목을 새로 정한다.

1. `example`에 `linkedApps: true`를 설정한다. 첫 단계는 열 개의 **전체 화면**이다. 처음에 세 개를 담아야 비교가 시작된다.
2. `steps`에 항목을 한 개씩 넣는다. 채팅 예제의 여섯 항목은 전체 구성, 탐색 메뉴, 색상, 글자, 답변 표현, 입력창이다. 각 항목의 `options`에 같은 열 개 앱을 **같은 순서**로 넣는다.
3. 한 앱의 `n`은 모든 항목에서 같은 배열 위치(0~9)를 쓴다. 예를 들어 첫 앱의 `layout-atlas`와 `composer-atlas`는 서로 다른 후보 ID지만 둘 다 `n: 0`이다. 앱 순서를 항목마다 바꾸면 서로 다른 시안이 연결된다.
4. `card`에서 탐색 중에는 전체 화면, 비교 중에는 해당 항목과 의견 칸을 보여 준다. `updatePicker`에서 선택한 세 앱을 표시한다. `render`는 확대 화면과 조합 미리보기를 그린다. 채팅 예제에서는 전체 구성에서 고른 안을 바탕으로 다른 항목의 선택을 조합한다.
5. 예를 들어 2·5·9번을 담았을 때 여섯 항목 모두 2·5·9번만 보여야 한다. 각기 다른 안에서 메뉴와 입력창을 고른 뒤 조합과 저장 결과를 확인한다.

## 사용자가 직접 만든 비교 예시를 원한 경우

사용자가 공식 출처 없이 직접 제작하라고 명시한 경우에만 다음 예외를 사용한다. 아래는 사용자 요청으로 행 높이 실험을 만드는 최소 예시다. 세 파일을 동일한 폴더에 둔다.

`design-sources.json`

```json
{"mode":"original","requestedByUser":true,"reason":"사용자가 지정한 세 가지 행 높이를 독립적으로 확인한다."}
```

`example.js`

```js
const example = {
  id: 'orders', project: '주문 관리', key: 'design-press.orders.v1',
  notice: '표시 방식 비교용 예시입니다.',
  steps: [{
    id: 'density', label: '행 높이', heading: '주문 사이의 간격은 어느 정도가 좋을까요?',
    sub: '같은 주문 세 건의 높이를 비교해 보세요.',
    options: [36, 48, 64].map((height, n) => ({
      n, id: 'row-' + height, title: height + 'px',
      description: ['한눈에 보기', '균형 잡힌 간격', '넓은 터치 영역'][n],
      trait: '행 높이 ' + height, height
    }))
  }],
  render(choices, idx, live) {
    const height = choices[0]?.height ?? 48
    const rows = ['결제 완료', '포장 중', '배송 중']
      .map((status, n) => '<p style="line-height:' + height + 'px">주문 ' + (n + 1) + ' · ' + status + '</p>')
    return '<section class="orders ' + (live ? 'live' : 'mini') + '">' + rows + '</section>'
  }
}
```

`example.css`

```css
.orders { padding: 32px 18px; background: #faf9f6; min-height: 260px; }
.orders p { border-bottom: 1px solid #dedbd5; }
.orders.live.compact { max-width: 360px; margin: auto; }
```

스킬 폴더에서 다음 명령으로 파일을 조립한다. 입력은 검토한 로컬 코드로 제한한다. 출력 경로에 기존 파일이 있으면 같은 이름으로 교체하므로 새 시안은 다른 경로를 지정한다.

```text
node scripts/render.mjs ./orders ./orders-preview.html
```

## 구현 규칙

- 항목을 독립적으로 비교할 때는 `linkedApps`를 생략한다. 후보는 항목당 3개, 6개 또는 10개이며 10개 중에서는 최대 3개를 담을 수 있다. 항목과 후보에는 각각 중복 없는 ID를 준다. `n`은 항목 내 0부터 시작하는 순번이다. `source`에는 실제로 확인한 HTTPS 주소를 넣는다. 주소 대신 등록 출처명으로 연결하려면 `sourceName`을 쓴다.
- `choices`는 항목 순서의 선택 배열이다. 미선택은 `null`이고, 각 카드의 후보만 임시로 대입되어 들어온다. `idx`가 −1이면 조합 미리보기다. `live`가 참이면 확대 화면이다.
- 클릭 동작이 있으면 `connect(root)`에서 확대 영역의 이벤트를 연결하고 정리 함수를 반환한다. 작은 카드는 `inert`로 내부 클릭을 막는다. 확대 영역에는 `live`와 좁은 화면용 `compact` 스타일을 지원한다.
- `project`와 `key`를 제품에 맞게 설정한다. 결과는 이동 가능한 단일 HTML이다. 취향 기록은 HTML에 포함되지 않는다. 다른 제품의 개인 기록이나 경로를 예시로 하드코딩하지 않는다.
