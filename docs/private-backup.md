# 내 취향 점수를 비공개 GitHub에 백업하기

이 방법은 **추천 점수의 변경 이력까지 GitHub에 보관하고 싶을 때** 사용하세요. 선택한 화면과 코멘트를 한꺼번에 옮기려면 [전체 기록 백업](sync.md#full)이 더 간단합니다.

아래는 Windows 기준입니다. 명령은 한 줄씩 복사해 **같은 PowerShell 창**에서 실행하세요. 예시 폴더와 저장소 이름을 그대로 만들면 명령어를 수정할 필요가 없습니다.

## 1. 점수 파일을 먼저 만들기

1. 키보드에서 **Windows 키 + E**를 눌러 파일 탐색기를 여세요.
2. 위쪽 주소창에 `%USERPROFILE%`을 입력하고 Enter를 누르세요. 내 사용자 폴더가 열립니다.
3. 빈 곳에서 **Ctrl + Shift + N**을 누르고 새 폴더 이름을 `DesignPress-Scores`로 정하세요. 이 폴더는 DESIGN_PRESS 소스 폴더 밖에 있어야 합니다.
4. 브라우저에서 비교했던 HTML을 여세요. 채팅 앱은 세 시안을 담고 **선택 확인 및 저장 → 직접 항목별 비교**를 누르세요. 선택할 때 **취향에 반영**을 체크하고 **결과 보기 → 개인 취향 추천에 반영 → 선택 확정**을 누르세요. 이미 점수가 있는 회차라면 다음으로 넘어가세요.
5. **동기화 → 폴더 선택 후 동기화**를 누르세요. 3단계에서 만든 **DesignPress-Scores** 폴더를 선택하고 읽기와 쓰기를 허용하세요.
6. 파일 탐색기에서 `%USERPROFILE%\DesignPress-Scores\design-press-taste`를 여세요. `taste-`로 시작하고 `.json`으로 끝나는 파일이 보이면 준비됐습니다.

> **보내기 전에 확인하세요.** 이 도구는 해당 폴더의 **모든 프로젝트** 점수 파일을 대상으로 합니다. 프로젝트·회차·항목·후보를 구분하는 이름과 번호, 확정 시각, 미리 정한 특징과 점수를 보냅니다. 코멘트와 첨부 파일은 보내지 않습니다. 프로젝트 이름이나 특징 자체에 비공개 정보가 있는지도 살펴보세요. 하나의 프로젝트만 백업하려면 그 프로젝트 전용 폴더에서 4~6단계를 진행하세요.

## 2. 비공개 저장소 만들기

1. 본인의 GitHub 계정으로 [새 저장소 만들기](https://github.com/new)를 여세요.
2. **Owner**에서 내 개인 계정을 선택하세요.
3. **Repository name**에 `design-press-scores`를 넣으세요. 이미 같은 이름의 저장소가 있다면 그 내용과 소유자를 확인하고, 다른 용도로 쓰는 저장소라면 아래 이름을 바꾸는 방법을 참고하세요.
4. 공개 범위는 **Private**으로 설정하고 **Add README**를 켜세요. 첫 파일이 생겨 새 PC에서 내려받기 쉽습니다.
5. **Create repository**를 누르세요. 이름 옆에 **Private** 표시가 있는지, 다른 사람이 초대되어 있지 않은지 확인하세요.

기존 공개 저장소에서 **Fork**를 누르면 그 저장소의 공개 범위를 따릅니다. 백업 도구는 [공개 저장소의 포크](https://docs.github.com/en/pull-requests/reference/forks)를 비롯해 다른 저장소를 복제해 연결한 포크와 미러, 조직 내부 공개 저장소를 거부합니다.

## 3. 준비한 도구를 확인하고 로그인하기

1. [Node.js](https://nodejs.org/ko/download)와 [GitHub CLI](https://cli.github.com/)를 설치하세요. Node.js는 백업을 실행하는 프로그램이고, GitHub CLI는 GitHub 계정으로 접속하는 프로그램입니다. 이미 설치했다면 다음으로 넘어가세요.
2. [DESIGN_PRESS](https://github.com/hwain-ai/DESIGN_PRESS)에서 **Code → Download ZIP**을 눌러 내려받고 압축을 푸세요. 이미 전체 프로젝트가 있으면 그 폴더를 사용하세요. HTML 한 개만 받은 경우에는 백업 도구가 들어 있지 않습니다.
3. 파일 탐색기에서 `README.md`와 `scripts` 폴더가 함께 보이는 위치로 들어가세요. 주소창에 `powershell`을 입력하고 Enter를 누르세요.
4. 아래 세 줄을 차례대로 실행하세요. Node.js 버전은 22.13 이상을 권장합니다. 두 프로그램의 버전과 마지막 줄의 `True`가 보이면 다음 단계로 가세요.

```powershell
node --version
gh --version
Test-Path -LiteralPath '.\scripts\private-backup.mjs'
```

5. 다음 명령으로 로그인한 계정을 확인하세요. 2번에서 저장소를 만든 계정으로 로그인해 있다면 4번 절차로 넘어가세요.

```powershell
gh auth status --hostname github.com
```

6. 로그인하지 않았다면 아래 명령을 실행하세요. 통신 방식 질문이 나오면 **HTTPS**를 고르고 화면의 안내를 따르세요. 일회용 코드가 나타나면 GitHub의 인증 화면에만 입력하세요. 브라우저에서 계정을 확인하고 권한을 승인한 뒤 PowerShell에 로그인 성공이 표시되는지 확인하세요. [GitHub 로그인 안내](https://cli.github.com/manual/gh_auth_login)

```powershell
gh auth login --hostname github.com --web
```

## 4. 보낼 곳과 파일 개수 확인하기

1. 같은 창에서 아래 명령을 한 줄씩 실행하세요. `$folder`는 내 점수 폴더, `$repo`는 GitHub에 보낼 저장소를 기억하는 임시 이름입니다. 두 번째 줄에서 GitHub에 접속해 현재 계정 이름을 확인합니다.

```powershell
$folder = Join-Path $HOME 'DesignPress-Scores'
$owner = gh api user --hostname github.com --jq '.login'
$repo = "$owner/design-press-scores"
$repo
gh repo view $repo --json nameWithOwner,visibility,isFork
```

2. 출력에서 **내 계정명/design-press-scores**, `PRIVATE`, `"isFork": false`가 모두 맞는지 확인하세요. 한 가지라도 다르면 전송하지 말고 계정과 저장소를 확인하세요.
3. 아래 명령으로 내 PC의 파일을 미리 검사하세요. 이 명령 자체는 GitHub에 접속하지 않습니다.

```powershell
node scripts/private-backup.mjs --dir "$folder" --repo "$repo"
```

4. `미리보기 · 내 계정명/design-press-scores · 로컬 기록 1건 · 원격 조회 및 전송 없음`처럼 표시됩니다. 파일 수가 1번에서 준비한 수와 같은지 확인하세요.

<details>
<summary>다른 이름이나 폴더를 썼다면</summary>

1. 폴더를 바꿨다면 `$folder = 'D:\개인 문서\내 점수'`처럼 실제 주소로 바꾸세요. 반드시 `design-press-taste`가 보이는 **바깥 폴더**를 입력하세요.
2. 저장소 이름을 바꿨다면 `$repo = "$owner/다른저장소이름"`에서 마지막 부분만 바꾸세요.
3. 저장소 확인과 미리보기 명령을 다시 실행하세요.

</details>

## 5. GitHub에 보내기

1. 내 개인 저장소와 파일 개수가 맞을 때만 아래 명령을 실행하세요. 마지막의 `--push`가 실제 백업을 시작합니다.

```powershell
node scripts/private-backup.mjs --dir "$folder" --repo "$repo" --push
```

2. `비공개 백업` 뒤에 기록 건수와 변경 없음 건수가 표시됩니다. 같은 내용을 다시 보내면 **변경 없음**으로 집계됩니다.
3. GitHub의 개인 저장소를 새로고침하세요. `design-press-taste` 폴더를 열어 `taste-…json` 파일이 보이면 끝입니다.

다음에 점수가 바뀌면 **폴더 동기화**부터 다시 하세요. 새 PowerShell 창에서는 3번의 폴더를 열고 4~5번을 반복하세요. 백업은 명령을 실행할 때만 작동합니다.

## 6. 새 PC에서 점수 복원하기

1. 새 PC에서 GitHub에 로그인하고 **본인의 비공개 점수 저장소**를 여세요. 이름 옆의 **Private**을 확인하세요.
2. **Code → Download ZIP**을 누르고 개인 폴더에 압축을 푸세요. [GitHub 파일 내려받기 안내](https://docs.github.com/en/repositories/working-with-files/using-files/downloading-source-code-archives)
3. 압축을 푼 폴더 안에서 `design-press-taste` 폴더가 보이는 위치를 찾으세요. 예를 들어 `design-press-scores-main`입니다. 안쪽에 같은 이름이 한 번 더 보이면 `design-press-taste`가 나타날 때까지 들어가세요.
4. 이전 PC에서 사용했던 것과 같은 비교 HTML을 새 PC에서도 여세요. 공개 프로젝트의 HTML 파일은 점수 저장소와 별도로 준비해야 합니다.
5. **동기화 → 폴더 선택 후 동기화**를 누르고 3단계에서 찾은 **바깥 폴더**를 선택하세요. 예를 들어 `design-press-scores-main`을 선택합니다.
6. 권한과 폴더 이름을 확인하세요. **추천에 반영된 기록은 …회입니다**가 표시되면 **취향 기록 보기**에서 후보별 점수를 확인하세요. 이 과정은 PC의 점수를 합칩니다. 다시 GitHub에 올리려면 4~5번을 직접 실행해야 합니다.

## 진행이 멈출 때

| 표시 또는 상황 | 다음에 할 일 |
|---|---|
| `node` 또는 `gh`를 찾을 수 없음 | 설치를 마치고 PowerShell을 닫았다가 3번 위치에서 다시 여세요. |
| `Test-Path` 결과가 `False` | `scripts`가 바로 보이는 DESIGN_PRESS 폴더에서 다시 여세요. |
| `ENOENT` 또는 취향 기록을 찾지 못함 | `$folder` 경로 안에 `design-press-taste`가 있고 그 안에 점수 파일이 있는지 확인하세요. |
| 비공개 저장소인지 확인하지 못함 | 로그인한 계정, 비공개 여부, 저장소 이름, 쓰기 권한을 다시 확인하세요. |
| 원격 기록이 더 최신이거나 내용이 다름 | 양쪽 파일을 따로 백업한 후 6번대로 최신 파일을 내려받아 비교하세요. 원하는 기록을 확인할 때까지 원본을 보관하세요. |
| 일부만 저장된 뒤 중단 | 개인 저장소에서 기록된 파일을 확인하고 오류 원인을 해결한 뒤 같은 명령을 다시 실행하세요. 동일한 기록은 건너뜁니다. |

**삭제 시 주의** · 브라우저에서 기록을 지워도 이미 올린 파일은 GitHub에 남습니다. 개인 취향 반영을 끄고 다시 확정한 뒤 폴더 동기화와 백업을 하면 기존 점수 파일은 빈 점수로 갱신됩니다. 과거 변경 이력에는 이전 값이 남으므로 저장소의 공개 범위를 유지하세요.

[동기화·전체 백업으로 돌아가기](sync.md) · [전체 사용법](../사용법.md)
