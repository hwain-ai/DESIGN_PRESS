# coss Composer 실행 번들

[공식 Composer 문서](https://coss.com/ui/docs/components/composer)의 예제를 독립된 HTML 안에서 오프라인으로 실행할 수 있도록 묶었다. 전송과 첨부는 예제 동작이다. 계정이나 실제 전송 서버가 없다.

- `registry/default/`에는 shadcn CLI 4.24.1의 `view`로 조회한 [coss 저장소](https://github.com/cosscom/ui)의 공식 부품과 조합 예제가 들어 있다. 재조회 대상은 [목록과 갱신 도구](refresh-registry.mjs)에 있다.
- `registry/default/lib/utils.ts`는 [공식 유틸리티](https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/lib/utils.ts)를 사용한다. `theme.css`는 [공식 테마](https://github.com/cosscom/ui/blob/main/packages/ui/src/styles/globals.css)에서 테마와 기본 규칙만 가져와 이 폴더를 스캔하도록 지정했다. 외부 글꼴은 요청하지 않는다.
- [공식 라이선스](coss.LICENSE)와 [배포 번들의 라이선스 고지](dist/NOTICE.txt)를 함께 보관한다. 생성된 JavaScript 첫 부분에도 고지가 들어 있다.

## 사용

이미 생성된 `dist/vendor.css`와 `dist/vendor.js`를 격리된 비교 문서에서 한 번 로드한다. `window.mountComposer(root, "p-composer-8")`은 전달한 DOM 요소에 예제를 표시하고 정리 함수를 반환한다. 동일한 요소를 다시 사용할 때 정리 함수를 먼저 호출한다. 공식 반응형 규칙에 따라 iframe 너비가 바뀌면 크기도 달라진다.

| 번호 | 확인할 동작 |
|---|---|
| 8 | 일반 텍스트의 한 줄과 여러 줄 전환 |
| 4 | 첨부와 전송을 본문 아래에 항상 표시 |
| 9 | 둥근 윤곽과 원형 버튼 |
| 11 | 작은 한 줄과 전송 버튼 |
| 1 | @ 이름, 팀과 / 명령 검색 |
| 10 | 왼쪽의 @ 및 / 버튼 |
| 6 | 선택한 사람, 팀과 명령의 아이콘 표시 |
| 5 | @ 이름 앞부분으로 소속과 이름 검색 |
| 2 | @ 입력 후 약 0.5초 대기 상태와 검색 결과 |
| 12 | :thu로 이모지 검색 후 일반 텍스트 삽입 |

## 다시 만들기

Node.js 22.13 이상에서 이 폴더를 작업 위치로 사용한다. 저장된 완성본을 열기만 할 때에는 설치가 필요 없다.

```sh
npm ci --ignore-scripts
npm run build
```

등록된 부품을 업데이트하려면 먼저 `npm run refresh`로 명령을 출력한다. 첫 명령으로 새 조회 결과를 UTF-8로 저장한다. 출처, 버전과 라이선스를 확인한 뒤 두 번째 명령으로 원본을 반영한다. 새 파일 경로는 자동으로 받지 않는다. 소스 차이를 검토한 뒤 실행 번들과 이를 사용하는 상위 HTML을 다시 생성한다. 테마와 유틸리티는 위 공식 경로에서 별도로 비교한다.
