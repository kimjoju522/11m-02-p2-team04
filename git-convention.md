# 📚 Git Convention (공명 프로젝트)

이 문서는 공명 팀 저장소([skyapple11-ui/11m-02-p2-team04](https://github.com/skyapple11-ui/11m-02-p2-team04))에서 쓰는 **브랜치 운영 방식, 커밋 메시지 규칙, PR 규칙, 파일 정리 기준**을 정한다.

> 용어 한 줄 정리
> - **브랜치(branch)**: 원본을 건드리지 않고 따로 작업하는 "복사본 작업 공간"
> - **커밋(commit)**: 작업 중간중간 남기는 "저장 기록" (무엇을 바꿨는지 메모 포함)
> - **푸시(push)**: 내 컴퓨터의 저장 기록을 팀 저장소(GitHub)에 올리기
> - **PR(Pull Request)**: "내 작업을 합쳐 주세요" 요청서
> - **머지(merge)**: 요청서를 확인한 뒤 실제로 합치기

---

# 🗓 한눈에 보는 운영 방식

| 언제 | 누가 | 무엇을 |
| --- | --- | --- |
| 평소 | 각자 | **내 개인 브랜치**에서 작업하고 커밋 → push. 이 단계에서는 `main`이 바뀌지 않는다 |
| 하나가 완성되면 | 만든 사람 | 개인 브랜치(또는 작업 브랜치) → **main으로 PR**. 팀원 1명이 확인하면 머지 |
| 발표·제출 전 | 팀 전체 | `main`만 보면 최종본이 되도록 필요한 PR을 모두 머지해 둔다 |

> ⚠️ **`main`에 직접 push하지 않는다.** `main`은 PR로만 바뀐다.

---

# 🌿 Branch Strategy

- 팀원마다 **개인 브랜치 하나**를 가진다. 내가 만드는 것은 먼저 여기에 모은다.
- 크게 따로 검토받을 작업(웹 시안, 발표 자료 한 벌 등)은 **작업 브랜치**를 따로 만들어 PR 하나로 낸다.
- **작업물 하나 = 작업 브랜치 하나 = PR 하나.** 여러 작업물을 한 PR에 몰아 넣지 않는다.

---

# 📂 Branch Structure

```
main          - 팀 최종본 (발표·제출 기준)

개인 브랜치    - kimseunghee, HYUNHEE, LYJ, Minji, minju, king ...

작업 브랜치
feat/*        - 웹 시안·기능
fix/*         - 고치기
docs/*        - 기획·리서치 문서
design/*      - 로고·PPT·이미지
```

---

# 📌 Branch 역할

| 브랜치 | 설명 |
| --- | --- |
| main | 팀 최종본. PR로만 바뀐다 |
| 개인 브랜치 (이름) | 각자의 작업 공간. 자유롭게 커밋·push |
| feat | 웹 시안, 화면, 기능 만들기 |
| fix | 잘못된 것 고치기 |
| docs | 기획서, 리서치 노트, 회의록, 설계 문서 |
| design | 로고, 발표 양식(PPT), 포스터, 카드뉴스 이미지 |

---

# 🏷 Branch Naming Rule

작업 브랜치 이름은 **작업 종류 / 작업 이름**으로 짓는다.

### 형식

```
feat/작업명
fix/이슈명
docs/문서명
design/디자인명
```

- 작업명은 **영어 소문자**, 단어 사이는 `-` (예: `elder-check-screen`)
- 이름만 보고 **무엇을 만드는지** 알 수 있게 짓는다 (`feat/work`, `feat/test` 같은 이름 금지)
- 개인 브랜치 이름은 이미 정한 것을 그대로 쓴다

### 예시

```
feat/p0-ui-prototype
feat/elder-font-size

fix/cardnews-date-typo

docs/gosan-nongak-research
docs/1208-meeting-note

design/gongmyeong-logo
design/presentation-template
```

> 참고: 이 규칙 이전에 만든 `gongmyeong-p0-ui-prototype` 브랜치는 새 규칙으로 치면 `feat/p0-ui-prototype`이다.

---

# 🔄 Branch Workflow

## 1️⃣ 내 개인 브랜치로 이동하고 최신 내용 받기

```bash
git checkout kimseunghee
git pull origin kimseunghee
git pull origin main
```

- `main`의 최신 내용도 자주 받아 둬야 나중에 PR을 낼 때 충돌이 적다

---

## 2️⃣ (따로 검토받을 작업이면) 작업 브랜치 만들기

```bash
git checkout -b feat/작업명
```

---

## 3️⃣ 작업 후 commit

```bash
git add 바꾼파일
git commit -m "feat : prototype/elder 전승자 확인 화면 글씨 크기 5단계 추가"
```

- API 키 파일(`.env`), 전승자 실명·연락처는 **절대 커밋하지 않는다**
- `git add .` 대신 바꾼 파일을 골라 올리면 실수로 다른 파일이 섞이지 않는다

---

## 4️⃣ push

```bash
git push origin kimseunghee      # 개인 브랜치
git push origin feat/작업명       # 작업 브랜치
```

---

## 5️⃣ Pull Request 만들기

- **개인 브랜치 또는 작업 브랜치 → main**으로 PR을 만든다 (push한 사람이 직접)
- 제목과 본문은 아래 [PR 규칙](#-pull-request-규칙)을 따른다

---

## 6️⃣ Merge (PR 만든 사람이 끝까지)

1. GitHub → **Pull requests** → 내 PR 열기
2. **Files changed**에서 바뀐 내용 확인, 팀원 1명에게 확인(Approve) 받기
3. 초록 버튼 **Merge pull request** → **Confirm merge**
   - "This branch has conflicts"(충돌)가 뜨면 머지하지 말고 Claude에게 "충돌 풀어줘"
4. 작업 브랜치였다면 **Delete branch**로 지운다 (개인 브랜치는 지우지 않는다)
5. 내 컴퓨터 정리

```bash
git checkout kimseunghee
git pull origin main
git branch -d feat/작업명
```

> 머지가 끝난 PR은 **Closed** 목록으로 옮겨지고 보라색 **Merged** 표시가 붙는다. 실패가 아니다.

---

# 🚨 Branch 규칙

- **`main` 직접 push 금지.** PR로만 머지한다
- **다른 사람의 개인 브랜치에 push하지 않는다**
- PR은 **팀원 1명 확인 후** 머지한다

> 저장소 관리자 설정 (한 번만): GitHub → Settings → Branches → **Add branch ruleset**
> → 대상 `main` → **Require a pull request before merging** 체크 → 저장.
> 이렇게 하면 실수로 `main`에 직접 push해도 GitHub가 막아 준다.

---

# 📝 Commit Convention

## 📌 Commit Type

| Type 키워드 | 사용 시점 |
| --- | --- |
| create | 프로젝트·폴더 최초 생성 |
| add | 새 파일 추가 (이미지, PPT, 자료 등) |
| delete | 파일 삭제 |
| feat | 웹 시안·화면·기능 추가 또는 요구사항에 맞게 수정 |
| fix | 잘못된 것 고치기 (오류, 오타, 틀린 정보) |
| design | 로고, PPT 양식, 포스터, 카드뉴스 디자인 |
| docs | 기획서, 리서치, 회의록, 설계 문서, README |
| style | 코드 모양만 정리 (동작은 그대로) |
| refactor | 동작은 그대로 두고 코드 구조 정리 |
| test | 테스트 추가·수정 |
| chore | 설정 파일 수정 (`.gitignore` 등) |
| rename | 파일·폴더 이름 변경, 위치 이동 |
| release | 발표·제출용 버전 확정 |

---

# 📌 Commit Message 작성 규칙

- **type 키워드는 소문자 영어**, 설명은 한글로 쓴다
- **어디를 / 무엇을 / 어떻게** 바꿨는지 알 수 있게 구체적으로 쓴다
- 커밋 1개 = 의미 있는 변경 1개. 하루치를 몰아 커밋하지 않는다

### 작성 형식

```
type : (위치/작업) + 설명
```

### 예시

```
feat : prototype/elder 전승자 확인 화면 글씨 크기 5단계 추가
feat : prototype/admin 운영관리자 질문지 한 화면 한 문항으로 변경

fix : prototype/review 참가비 검수 기준값 오류 수정
fix : docs/plan 일정 날짜 오타 수정

design : 공명 로고 v2 추가
design : 공명 발표 양식 흑칠자개 템플릿 추가

docs : specs P0 웹 시안 설계 문서 추가
docs : research/gosan 고산농악 리서치 노트 추가

rename : 공명 로고 이미지 파일 이름 정리
chore : .gitignore에 .DS_Store 추가
```

---

# 🔀 Pull Request 규칙

모든 작업은 **PR을 통해 `main`으로 머지**한다.

## PR 제목 규칙

```
[타입] 작업 이름 + 작업 내용
```

### 예시

- [feat] 공명 P0 웹 시안: 운영관리자 화면 + 전승자 확인 화면
- [design] 공명 로고·발표 양식 추가
- [docs] 고산농악 리서치 노트 추가
- [fix] 카드뉴스 날짜 오타 수정
- [release] 12/OO 최종 발표 버전

### 작성 규칙

- 작업 내용은 **가능한 한 한글로**
- Supabase, API 같은 기술 용어는 영어 그대로 써도 된다
- **간결하고 명확하게**

## PR 본문 템플릿

이 템플릿은 `.github/pull_request_template.md`에도 넣어 두었다. `main`에 머지되면 **PR을 만들 때 본문에 자동으로 채워진다.**

```
## 🔍 변경 종류
- [ ] 웹 시안·기능 (feat)
- [ ] 고치기 (fix)
- [ ] 디자인 (design)
- [ ] 문서 (docs)
- [ ] 기타

---

## 📝 상세 내용
<!-- 무엇을, 왜 바꿨는지 적어 주세요 -->

---

## ✅ 체크리스트
- [ ] 내 컴퓨터에서 열어 보거나 테스트했나요?
- [ ] 정해진 폴더와 파일 이름 규칙을 지켰나요?
- [ ] 실명·연락처·API 키가 들어 있지 않나요?
- [ ] (필요 시) README 정리표를 갱신했나요?

---

## 📸 스크린샷 (화면·디자인 변경 시)
<!-- 바뀐 화면이나 디자인의 전/후 이미지를 붙여 주세요 -->
```

---

# 🗂 파일 정리 기준

## 폴더

| 종류 | 폴더 | 예시 |
| --- | --- | --- |
| 웹 시안·코드 | `prototype/` | 화면 HTML·CSS·JS, 테스트 |
| 기획·설계 문서 | `docs/superpowers/specs/` | "왜, 무엇을 만드나" 정리 |
| 구현 계획 | `docs/superpowers/plans/` | 단계별 작업 순서 |
| 리서치·회의록 | `docs/notes/` | 리서치 노트, 회의록, 피드백 |
| 발표 자료 | `공명 ppt 양식/` | .pptx, .potx, 미리보기 이미지 |
| 로고·이미지 | `공명 로고/` | .png, .jpg, .svg |

## 파일 이름

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 문서 | `YYYY-MM-DD-주제.md` | `2026-12-08-gongmyeong-p0-prototype-design.md` |
| 이미지·디자인 | `공명_내용_버전` | `공명_로고_v2.png`, `공명_발표양식_최종.pptx` |
| 코드 | 영어 소문자 (기능 이름) | `speech.js`, `elder.css` |

- 띄어쓰기 대신 `_`(밑줄)이나 `-`(빼기)를 쓴다
- 자동으로 생긴 이름(`exec-86aa…png` 등)은 커밋 전에 알아보기 쉬운 이름으로 바꾼다
- 지우는 대신 README 정리표 상태를 🗄 보관으로 바꾼다

---

# 🤖 Claude Code로 작업할 때

작업을 마치고 Claude Code에 아래처럼 말하면 된다.

> "다 했어. git-convention.md 규칙대로 커밋하고 push해줘. PR도 main으로 만들어줘."

Claude에게 맡길 때 확인할 것:

1. **지금 브랜치** — `main`에서 작업했다면 개인 브랜치나 작업 브랜치로 옮겨 달라고 한다
2. **커밋할 파일 목록** — 올리면 안 되는 파일(키, 실명 자료)이 섞이지 않았는지 본다
3. **커밋 메시지** — `type : (위치/작업) 설명` 형식인지 본다
4. **PR** — 보내는 곳(base)이 `main`인지, 제목이 `[타입] …` 형식인지 본다
5. **머지** — 팀원 확인(Approve) 후 직접 머지한다
