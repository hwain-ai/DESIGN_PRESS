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

사용한 도구만 `via`에 적는다. 가능한 값은 `skill`, `cli`, `mcp`, `docs`, `source`이다. `pack`은 저장소의 고정된 coss 실습 번들에서만 사용한다. `legacy`는 이전 두 예제 보존용으로 새 비교 화면에 허용되지 않는다.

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

- 항목마다 후보 3개, 6개 또는 10개를 작성한다. 10개이면 사용자가 최대 3개를 담아 각각의 선택 이유를 적을 수 있다. 항목과 후보에는 각각 중복 없는 ID를 준다. `n`은 항목 내 0부터 시작하는 순번이다. `source`에는 실제로 확인한 HTTPS 주소를 넣는다. 주소 대신 등록 출처명으로 연결하려면 `sourceName`을 쓴다.
- `choices`는 항목 순서의 선택 배열이다. 미선택은 `null`이고, 각 카드의 후보만 임시로 대입되어 들어온다. `idx`가 −1이면 조합 미리보기다. `live`가 참이면 확대 화면이다.
- 클릭 동작이 있으면 `connect(root)`에서 확대 영역의 이벤트를 연결하고 정리 함수를 반환한다. 작은 카드는 `inert`로 내부 클릭을 막는다. 확대 영역에는 `live`와 좁은 화면용 `compact` 스타일을 지원한다.
- `project`와 `key`를 제품에 맞게 설정한다. 결과는 이동 가능한 단일 HTML이다. 취향 기록은 HTML에 포함되지 않는다. 다른 제품의 개인 기록이나 경로를 예시로 하드코딩하지 않는다.
