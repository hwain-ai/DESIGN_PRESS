# 새로운 제품을 비교 화면에 연결하기

시안을 만드는 사람이 후보와 렌더링(화면에 그리는 방법)을 작성한다. 공통 도구가 세 안 비교, 의견, 보류, 고정, 거절, 추천 순서, 백업과 내보내기를 제공한다. 외부 링크만 추가해도 후보가 생성되는 기능은 없다.

## 첫 비교 방법

- 새 프로젝트는 아래 방법으로 공식 원본을 먼저 조사하고 적용할 내용을 `design-sources.json`에 적는다. 이미지로 시작할 때는 생성하기 전에 `node scripts/next-round.mjs --project ./product --check-sources`로 확인한다. 같은 일을 하되 정보 배치와 탐색 방법이 다른 전체 화면을 보여 준다.
- 첫 비교가 이미지였다면 사용자가 세 장을 고른 뒤 부품을 구현한다. 동작 시안으로 시작했다면 세 화면의 실제 동작을 확인한다.
- 기존 예제와 진행 중인 프로젝트는 처음 설정을 유지한다. 아래 서재 설정은 파일 구조를 설명하는 축약 예시다.

## 동작 시안에 쓸 자료를 선택한다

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

제품마다 신뢰할 수 있는 로컬 폴더 하나를 준비한다. 이 폴더는 AI가 첫 시안을 만들 때 작성하고 이후에도 유지한다. 사용자는 브라우저에서 선택 파일만 돌려주면 된다. 파일에 적힌 주소나 명령을 실행하지 않는다.

### 프로젝트 연결

1. 같은 폴더에 `design-project.json`(후보와 비교 항목), `design-sources.json`(조사 기록), [`design-criteria.json`](criteria.md)(에이전트가 관찰에서 도출한 평가 기준), `example.js`(화면 동작), `example.css`(스타일)를 둔다.
2. 프로젝트 `id`는 다른 제품과 겹치지 않게 정한다. 예를 들어 서재 화면에 책 배치와 색상을 조합한다면 다음과 같이 설정한다.

```json
{
  "id": "reading-list",
  "title": "독서 목록",
  "catalog": [
    {"id": "shelf", "title": "표지 책장"},
    {"id": "list", "title": "독서 목록"},
    {"id": "focus", "title": "한 권에 집중"}
  ],
  "axes": [
    {"id": "shelf", "title": "목록 배치"},
    {"id": "ink", "title": "표지 색감"}
  ],
  "scripts": []
}
```

3. `catalog`는 전체 시안 목록이다. 첫 비교의 개수와 순서를 유지한다. `axes`는 하나 이상의 비교 항목이다. 후보와 항목 ID에는 영문, 숫자, 밑줄, 하이픈을 쓴다. 같은 ID와 순번을 다른 디자인에 다시 쓰지 않는다. `scripts`에는 `example.js`보다 먼저 불러올 폴더 안의 보조 파일명만 쓴다.
4. [아래 예시](#사용자가-직접-만든-비교-예시를-원한-경우)처럼 `example.js`에서 `const example`을 정의한다. `example.id`는 프로젝트 ID, `steps[].id`는 항목 ID와 일치시킨다. 각 항목의 `options`에 후보별 요소를 `catalog` 순서대로 하나씩 두고 `n`을 0부터 매긴다. 예를 들어 `[2,0]`은 세 번째 책 배치와 첫 번째 표지 색감을 뜻한다.
5. 일반 시안은 `render(choices, -1, live)`로 그린다. `live`가 참일 때는 확대할 요소에 `live` 클래스를 붙인다. 상호작용이 있다면 `connect(root)`를 구현한다. 별도의 축소 화면이 필요할 때만 `thumbnail(mix)`를 추가한다. 브라우저에서 후보 수와 항목이 맞는지, 확대와 조작이 되는지 확인한다.

### 항목별 미리보기

2차부터 기본안을 고르면 프로젝트의 `axes` 중 고정되지 않고 안마다 차이가 있는 첫 항목부터 보여 준다. 예를 들어 A안에서 시작해 B안의 색상을 선택한 뒤 입력창을 비교하면 세 카드에 모두 B안의 색상을 유지한다. 각 카드의 확대 버튼은 그 입력창을 적용한 전체 화면을 연다. 확대만으로 선택이 바뀌지는 않는다.

- 공통 화면은 현재 조합에서 한 항목만 A·B·C의 해당 값으로 바꿔 `thumbnail(mix)` 또는 `render(choices, -1, false)`로 그린다. 세 안에 같은 값이 있으면 같은 항목이라고 표시한다.
- 작은 차이를 확인하기 어렵다면 `example.partPreview(mix, axis)`에 해당 부품을 크게 보여 줄 HTML을 반환한다. `axis`는 0부터 시작하는 항목 순번이고 `mix[axis]`는 그 부품의 원본 후보 번호다. 전체 화면과 같은 부품과 스타일을 사용한다. 선택 버튼과 확대 버튼은 공통 화면이 붙인다.
- 항목을 바꾼 뒤에도 세 카드가 보이는지, 확대와 조합 미리보기에서 동일한 결과가 나오는지, 의견과 고정이 파일에 남는지 확인한다.

### 회차 진행

이미지로 시작했다면 `--brief <선택파일.json>`으로 선택한 세 원본을 확인하고 항목과 출처를 연결한다. 코드 시안은 첫 비교 전에 `--brief`만으로 출처를 확인한다. [평가 기준](criteria.md)을 작성하고 조합 단계의 `evaluation`에서 근거와 점수를 검토한다. 화면에서 `verify`를 확인하고 개인 의견은 전달받은 파일에서 따로 읽는다.

명령은 이 스킬 폴더 기준이다. `./product`에는 검토한 제품 폴더를 지정한다. 프로젝트 폴더에서 실행하면 `--project`를 생략할 수 있다.

```sh
node scripts/next-round.mjs --project ./product --start ./local/round-1.html
node scripts/next-round.mjs --project ./product ./local/design-selection-r1.json
node scripts/next-round.mjs --project ./product ./local/design-selection-r1.json ./local/design-variants.json ./local/round-2.html
```

- 첫 명령은 사용자가 처음 볼 비교 파일을 만든다. 선택 파일을 받기 전에는 파생 시안을 만들지 않는다.
- 둘째 명령은 후보 조합을 최대 18개까지 보여 준다. `order`는 항목 순서이고 숫자는 화면의 후보 번호에서 1을 뺀 값이다. 1차 선택을 조합할 때는 각 안에 항목 수가 허용하는 한 세 출처를 모두 포함한다. 다음 회차에는 일부 출처만 써도 되며 고정은 유지한다.
- AI가 전달받은 메모를 읽고 사용자에게 의미 있는 차이가 있는 세 안을 설계한다. `design-variants.json`에는 `{"title":"표지 중심","why":"책 제목과 표지를 함께 보여 줍니다.","mix":[0,1]}` 모양의 객체 세 개를 배열로 작성한다. 이 예시 번호는 위 서재 설정 기준이다. 개인 의견이나 연락처를 설명에 복사하지 않는다.
- 셋째 명령은 제안한 조합을 검사하고 비교 화면을 만든다. 새 HTML(브라우저에서 여는 파일) 하나를 검증해 전달한다. 같은 이름의 파일은 덮어쓰지 않는다. 다음 회차도 같은 제품 폴더와 새 선택 파일로 진행한다.
- 전체 거절 파일을 받으면 둘째 명령에 해당 파일을 넣어 답변과 고정 조건을 확인한다. 거절한 후보를 강제로 조합하지 않는다. 새로운 방향이나 기존 항목만으로 표현할 수 없는 동작은 AI가 원본을 확인하고 새 화면 코드로 작성한다.

저장소에 포함된 [채팅 앱과 독서 목록 예제](https://github.com/hwain-ai/DESIGN_PRESS/tree/main/examples)는 저장소의 `scripts/next-round.mjs`로도 실행할 수 있다. 등록한 예제의 선택 파일은 프로젝트 ID로 연결한다. 외부 프로젝트에 예제 원본이나 절대 경로를 복사하지 않는다.

## 항목별로 직접 비교하기

두 번째 비교부터 기본안을 선택하면 비교 항목을 하나씩 열어 A·B·C를 나란히 보여 준다. 예를 들어 사용자가 A안의 탐색 방식과 C안의 가격 표시를 선택한 상태에서 구매 버튼을 비교하면 탐색 방식과 가격 표시는 세 안 모두 같아야 한다. `context.mix`는 사용자의 현재 조합에서 해당 항목 하나만 각 제안의 원본으로 바꾼 값이다.

화면 전체를 보여 주는 것만으로 차이가 드러나지 않는 항목은 `example.partViews`에 해당 항목의 ID로 비교 방법을 정의한다. 아래는 상품 구매 버튼 예시다. `mountProduct`는 해당 제품의 실제 화면을 그리는 함수로 바꾼다.

```js
const partViews = {
  buy: {
    title: option => option.title,
    prompt: '장바구니에 넣어 보고 수량을 바꿔 보세요.',
    samples: ['구매 전', '한 개 담은 뒤'],
    mount(host, {mix, sample}) {
      return mountProduct(host, mix, {focus: 'buy', quantity: sample})
    }
  }
}
// 기존 example에 partViews를 포함한다.
```

- `mount(host, context)`는 카드 안에서 해당 부품을 렌더링한다. `context`에는 `id`, `index`, `option`, `letter`, `title`, `mix`, `sample`이 있다. `samples`는 동일한 조건으로 여러 상태를 보여 줄 때만 쓰며 `sample`은 0부터 시작한다. 항목이나 상태를 바꿀 때 실행할 정리 함수를 반환할 수 있다.
- `크게 보기`에서는 전체 화면의 `example.connect(root, context)`로 같은 항목과 상태를 전달한다. 해당 메뉴나 편집 화면이 바로 보이도록 연다. 일반 전체 시안과 조합 미리보기에서는 두 번째 인자가 없다.
- 별도 표시 방법이 없으면 공통 코드가 다른 선택을 유지한 전체 화면을 세 번 그린다. 세 카드의 차이가 눈에 안 보이거나 다른 곳을 먼저 눌러야 확인된다면 해당 항목에 `mount`를 작성한다. 정적인 캡처와 글자만으로 동작을 추측하게 하지 않는다.
- 실제 의견과 선택은 카드 안에서 시험한 입력과 분리한다. PC와 작은 화면에서 기본안 선택, 모든 항목별 카드, 크게 보기, 개별 조작, 고정, 의견, 재진입, 조합 미리보기와 선택 파일의 일치를 검사한다.

## 기존 채팅 예제에서 직접 항목별로 비교하는 기능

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

- 항목을 독립적으로 비교할 때는 `linkedApps`를 생략한다. 기존 직접 비교 화면의 후보는 항목당 3개, 6개 또는 10개이며 10개 중에서는 최대 3개를 담을 수 있다. 항목과 후보에는 각각 중복 없는 ID를 준다. `n`은 항목 내 0부터 시작하는 순번이다. `source`에는 실제로 확인한 HTTPS 주소를 넣는다. 주소 대신 등록 출처명으로 연결하려면 `sourceName`을 쓴다.
- `choices`는 항목 순서의 선택 배열이다. 미선택은 `null`이고, 각 카드의 후보만 임시로 대입되어 들어온다. `idx`가 −1이면 조합 미리보기다. `live`가 참이면 확대 화면이다.
- 클릭 동작이 있으면 `connect(root)`에서 확대 영역의 이벤트를 연결하고 정리 함수를 반환한다. 작은 카드는 `inert`로 내부 클릭을 막는다. 확대 영역에는 `live`와 좁은 화면용 `compact` 스타일을 지원한다.
- `project`와 `key`를 제품에 맞게 설정한다. 결과는 이동 가능한 단일 HTML이다. 취향 기록은 HTML에 포함되지 않는다. 다른 제품의 개인 기록이나 경로를 예시로 하드코딩하지 않는다.
