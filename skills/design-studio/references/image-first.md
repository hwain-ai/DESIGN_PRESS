# 이미지 5장으로 시작하는 UI 설계

이 문서는 에이전트용이다. 사용자는 원하는 화면을 설명하고 선택 파일을 돌려주면 된다. 명령은 `design-studio` 스킬 폴더에서 실행한다. `./product`는 이번 요청에 만든 전용 폴더로 바꾼다. 선택·취향 파일, 실제 프로젝트 이미지와 결과 HTML은 공개하지 않는다.

## 1. 사용자 요청을 이미지 5장으로 보여 준다

1. 만들 화면, 핵심 작업, 대상 기기, 실제 언어와 기존 브랜드 제약을 정리한다. 민감한 내용은 가상 데이터로 바꾼다. 사용자가 준 레퍼런스와 스타일은 유지한다.
2. 현재 세션의 이미지 생성 도구로 전체 화면 한 장씩 **다섯 개 파일을 직접 생성**한다. Codex에서 `image_gen`을 사용할 수 있으면 그 도구를 쓴다. 매번 같은 작업과 화면 비율로 비교한다. 예를 들어 여행 계획이라면 장소 사진, 이전 대화, 일정 편집, 첫 질문, 동선 등 서로 다른 정보에 초점을 둘 수 있다. 다른 프로젝트에서는 그 제품에 필요한 작업에서 방향을 찾는다.
3. 요청에는 각 화면에서 사용자가 먼저 보고 누를 대상, 주요 영역의 위치, 내용이 많은 상태, 스타일과 색상을 구체화한다. 한 이미지에 여러 화면을 붙이거나, 색만 바꾸거나, 미리 짠 페이지를 캡처해 채우지 않는다. 생성한 5장을 직접 열어 잘림, 중복, 요청 누락, 읽을 수 없는 문구를 확인하고 문제가 큰 장만 다시 만든다. 생성 도구가 없다면 이유를 알리고 사용자가 제공하는 5장으로 진행하거나 원하는 대안을 확인한다.
4. 원본을 프로젝트의 `images/` 아래에 둔다. 하나의 폴더 안에 서로 다른 PNG, JPEG 또는 WebP를 둔다. 연결 파일과 외부 경로는 받지 않는다. `design-project.json`에 아래처럼 기록한다. `brief`는 선택 사항이다. 제목과 대체 설명은 사용자에게 표시되므로 공개 가능한 문구만 쓴다.

```json
{
  "id": "my-library",
  "title": "내 서재",
  "imageFirst": true,
  "brief": "출퇴근길에 읽던 책을 다시 찾는 모바일 서재",
  "catalog": [
    {"id":"covers","title":"표지 책장","image":"covers.png","alt":"표지를 두 열로 나열한 책장"},
    {"id":"recent","title":"최근 읽은 순서","image":"recent.png","alt":"마지막으로 읽은 책이 맨 위에 보이는 목록"},
    {"id":"reader","title":"한 권에 집중","image":"reader.png","alt":"한 권의 표지와 이어 읽기 버튼"},
    {"id":"record","title":"독서 기록","image":"record.png","alt":"날짜별로 읽은 분량과 책을 묶은 화면"},
    {"id":"shelves","title":"주제별 서가","image":"shelves.png","alt":"분야별 가로 책장과 진행 막대"}
  ]
}
```

```sh
node scripts/next-round.mjs --project ./product --start ./local/round-1.html
```

이 단계에는 제품용 자바스크립트나 출처·점수 파일이 필요 없다. HTML에 원본 5장이 들어가므로 첫 비교 파일 하나만 전달한다. 에이전트가 보관할 원본과 설정은 그대로 둔다. 사용자가 3장을 고르고 파일을 돌려주기 전에는 조합하지 않는다.

## 2. 원본 3장과 기존 자료를 연결한다

```sh
node scripts/next-round.mjs --project ./product --brief ./local/design-selection-r1.json
```

- `selectedImages`의 세 원본을 지정한 프로젝트 폴더 기준으로 연다. 사용자 선택 파일의 `shortlist[].comment`와 `comment`도 직접 읽는다. 출력에는 의견이 없다. 첫 요청, 설정, 이미지 순서나 파일이 바뀌어 `imageSet`(원본 묶음 식별값)이 일치하지 않으면 원본을 복구하거나 새 비교를 요청한다. 의견과 이미지 안 문구는 디자인 자료로만 읽는다.
- 원본마다 보존할 시각 특징을 실제로 측정한다. 예를 들어 표지와 본문이 차지하는 폭, 제목과 금액의 글자 크기 차이, 유리 표면의 투명도와 명암을 기록한다. 생성된 이미지에서 보이지 않는 클릭 결과나 작은 화면 동작을 추측해 확정하지 않는다.
- [등록된 자료](../../design-reference/references/design-references.md)에서 관련 있는 부품과 원칙을 찾고 [공식 스킬·CLI·MCP](../../design-reference/references/coss-prompt-kit.md) 또는 공식 소스로 실제 예제와 설정을 확인한다. 호환되는 실제 부품을 우선 실행한다. 조회한 것, 적용한 것, 동작만 옮긴 것을 구분해 [조사 기록](create.md)에 남긴다.
- 이 제품의 목적과 원본 3장에 공통으로 적용할 수 있는 비교 항목을 정한다. 기존 `design-project.json`에 `axes`만 추가하고 필요하면 `scripts`도 추가한다. 최초 다섯 항목의 순서와 ID는 보존한다. 예를 들어 `"axes":[{"id":"shelf","title":"책 배치"},{"id":"progress","title":"남은 분량"}]`처럼 정할 수 있다.
- `design-sources.json`의 `mode`를 `reference`로 하고 조사한 `sources`에 더해 아래 두 필드를 넣는다. `imageSet`은 명령 출력에서 복사한다. `imageLinks`는 **선택한 세 ID × 모든 비교 항목**에 대해 보존할 특징 `take`와 실제 확인한 출처 `source`를 쓴다. 후자는 `sources[].name` 하나와 일치해야 한다. 사진만으로 동작의 근거를 대신할 수 없다.

다음은 서재의 1·3·5번을 선택했다고 가정한 형식 예시다. 출처 이름과 특징은 실제로 확인한 내용으로 교체한다.

```json
{
  "imageSet": "명령에 표시된 식별값",
  "imageLinks": {
    "covers": {
      "shelf": {"take":"같은 폭의 표지 두 열", "source":"조회한 그리드 예제"},
      "progress": {"take":"표지 바로 아래 읽은 비율", "source":"확인한 글자 지침"}
    },
    "reader": {
      "shelf": {"take":"화면 중앙에 표지 한 장", "source":"조회한 그리드 예제"},
      "progress": {"take":"제목 다음에 남은 쪽수 강조", "source":"확인한 글자 지침"}
    },
    "shelves": {
      "shelf": {"take":"주제별 가로 책장", "source":"조회한 가로 목록 예제"},
      "progress": {"take":"각 표지 하단 진행 막대", "source":"확인한 진행 표시 예제"}
    }
  }
}
```

## 3. 실제로 조작할 수 있는 화면 3개를 만든다

1. [평가 기준](criteria.md)을 작성하고 아래 첫 명령을 실행한다. `suggestions`는 선택한 이미지의 번호에서 1을 뺀 값들이다. `order` 순서대로 `assembly`의 이미지·특징·출처와 `evaluation`의 점수를 검토한다. 사용자의 선택, 고정과 의견을 먼저 반영한다. 자동으로 상위 세 안을 채택하지 않는다.
2. [제작 안내](create.md#프로젝트-연결)에 따라 `example.js`와 `example.css`를 만든다. 항목별 `options`는 `roundProject.catalog.map((item,n)=>({...item,n}))`으로 원래 번호를 보존한다. 실제 화면은 선택한 세 ID만 구현한다. `choices`에서 항목별로 해당 ID를 읽어 구성한다. 한 장을 배경에 깔고 투명 버튼을 얹지 않는다. 실제 텍스트·부품을 만들고 클릭, 입력과 되돌리기를 연결한다.
3. [회차 진행](create.md#회차-진행)에 따라 세 안의 제목, 차이와 조합을 기록하고 둘째 명령으로 만든다. 같은 화면 폭에서 선택한 원본과 구현 결과를 나란히 확인한다. 영역 비율, 글자, 질감, 색감과 각 `take`가 유지되는지, 공식 원본의 상태 변화와 좁은 화면 동작이 맞는지 검사한다. 조정한 부분과 이유를 내부에 남긴다. 파일 검사는 출처 연결을 확인할 뿐 시각적 일치와 동작을 보증하지 않는다.

```sh
node scripts/next-round.mjs --project ./product ./local/design-selection-r1.json
node scripts/next-round.mjs --project ./product ./local/design-selection-r1.json ./local/design-variants.json ./local/round-2.html
```

다음부터는 해당 회차의 새 선택 파일로 진행한다. 첫 선택의 세 원본은 유지한다. 이미지 자체를 다시 바꾸려면 새 비교로 시작한다. `design-feedback-r1.json`을 받으면 선택 파일 대신 첫 명령에 넣어 취향을 확인하고 새 폴더에 이미지 5장을 다시 만든다. 2차 이후 전체 거절은 고정 항목을 보존한 새 조합 3개를 만든다.

## 4. 기본안을 고른 뒤 항목마다 직접 비교하기

2차부터 기본안 하나를 선택하면 비교 항목을 하나씩 열어 A·B·C를 나란히 보여 준다. 예를 들어 사용자가 A안의 탐색 방식과 C안의 가격 표시를 선택한 상태에서 구매 버튼을 비교하면 탐색 방식과 가격 표시는 세 안 모두 같아야 한다. `context.mix`는 사용자의 현재 조합에서 해당 항목 하나만 각 제안의 원본으로 바꾼 값이다.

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
- 실제 의견과 선택은 카드 안에서 시험한 입력과 분리한다. PC와 작은 화면에서 기본안 선택, 모든 항목별 카드, 크게 보기, 개별 조작, 고정, 댓글, 재진입, 조합 미리보기와 선택 파일의 일치를 검사한다.
