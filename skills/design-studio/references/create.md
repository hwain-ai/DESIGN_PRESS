# 새로운 제품을 비교 화면에 연결하기

시안을 만드는 사람이 후보와 렌더링(화면에 그리는 방법)을 작성한다. 공통 도구가 세 안 비교, 의견, 보류, 고정, 거절, 추천 순서, 백업과 내보내기를 제공한다. 외부 링크만 추가해도 후보가 생성되는 기능은 없다.

## 예시를 읽는 법

- 채팅의 한 줄 확장형은 coss의 줄바꿈 동작을 참고했다. 도구 줄 분리형은 prompt-kit의 조합을 참고했다. 예제는 동작 원리를 직접 구현했다. 실제 라이브러리를 설치하거나 채팅 서버에 연결하지 않는다.
- 독서 목록은 표지, 진도, 최근 읽은 책 중 무엇을 먼저 보여 줄지 비교한다. 한 항목에 세 후보만 준비하면 ‘다른 3안 보기’는 숨겨진다.

## 최소 예시

새 폴더에 다음 두 파일을 만든다. 이 예시는 도서나 채팅과 무관한 주문 목록이다. 같은 후보를 다시 검토할 때 식별자를 유지하고 내용의 의미가 바뀌면 새 ID를 사용한다.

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

- 한 단계마다 세 안 또는 여섯 안을 둔다. 항목과 후보에는 각각 중복 없는 ID를 준다. `n`은 항목 내 0부터 시작하는 순번이다. `source`에는 실제로 확인한 출처 링크를 기록할 수 있다.
- `choices`는 항목 순서의 선택 배열이다. 미선택은 `null`이고, 각 카드의 후보만 임시로 대입되어 들어온다. `idx`가 −1이면 조합 미리보기다. `live`가 참이면 확대 화면이다.
- 클릭 동작이 있으면 `connect(root)`에서 확대 영역의 이벤트를 연결하고 정리 함수를 반환한다. 작은 카드는 `inert`로 내부 클릭을 막는다. 확대 영역에는 `live`와 좁은 화면용 `compact` 스타일을 지원한다.
- `project`와 `key`를 제품에 맞게 설정한다. 결과는 이동 가능한 단일 HTML이다. 취향 기록은 HTML에 포함되지 않는다. 다른 제품의 개인 기록이나 경로를 예시로 하드코딩하지 않는다.
