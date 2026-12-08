# 김승희 개인 브랜치 (`kimseunghee`)

공명 프로젝트에서 김승희가 만든 작업물을 모아 두는 브랜치입니다.
팀 공용 `main`에 내기 전에 여기서 만들고 다듬고, 완성된 것은 PR로 `main`에 보냅니다.

> 이 README는 개인 브랜치 안내용입니다.

---

## 0. 브랜치 규칙 (꼭 지키기)

| 규칙 | 내용 |
|---|---|
| 내 브랜치는 하나 | 김승희의 개인 브랜치는 **`kimseunghee` 하나뿐**입니다. 새 브랜치를 만들지 않습니다 |
| 만드는 건 전부 여기에 | 웹 시안, 문서, 디자인, 설정 등 **모든 작업물은 `kimseunghee`에만** 커밋·push합니다 |
| 지금은 main 안 건드림 | **당분간(2026-12-08부터) `main`에는 PR도 push도 하지 않고 `kimseunghee`에만 올립니다.** 나중에 팀에 낼 때가 되면 `kimseunghee` → `main` PR로 냅니다 |
| 다른 브랜치가 생기면 | 내용을 `kimseunghee`에 합치고, 그 브랜치는 지웁니다 |
| Claude Code 임시 브랜치 | 채팅마다 생기는 `claude/…` 브랜치는 내 컴퓨터용입니다. GitHub에 올리지 않고 작업이 끝나면 `kimseunghee`로 옮깁니다 |
| 머지할 때 | PR 머지 화면의 **Delete branch는 누르지 않습니다** (개인 브랜치가 지워짐) |

자세한 규칙은 [git-convention.md](git-convention.md#-branch-strategy)에 있습니다.

---

## 1. 작업물 정리표

새 작업물을 커밋할 때 이 표에 한 줄씩 추가합니다. 최신 작업이 위로 오게 씁니다.

| 날짜 | 작업물 | 위치 | 상태 | 관련 링크 | 메모 |
|---|---|---|---|---|---|
| 2026-12-08 | 공명 P0 웹 시안 (운영관리자 + 전승자 확인 화면) | [`prototype/`](prototype/) | 🔍 검토 중 | [PR #1](https://github.com/skyapple11-ui/11m-02-p2-team04/pull/1) | 고산농악 원데이 클래스 시연. 테스트 16개 통과 |
| 2026-12-08 | Git 정리 기준표 (git-convention.md) | [`git-convention.md`](git-convention.md) | 🔍 검토 중 | [PR #2](https://github.com/skyapple11-ui/11m-02-p2-team04/pull/2) | 브랜치·커밋·PR·파일 정리 규칙, PR 템플릿. 개인 브랜치 하나 규칙 추가 |
| 2026-12-08 | P0 웹 시안 설계 문서 | [`docs/superpowers/specs/`](docs/superpowers/specs/2026-12-08-gongmyeong-p0-prototype-design.md) | ✅ 완료 | PR #1에 포함 | 화면 구성, 예시 데이터, 하지 않는 것 |
| 2026-12-08 | P0 웹 시안 구현 계획 | [`docs/superpowers/plans/`](docs/superpowers/plans/2026-12-08-gongmyeong-p0-prototype.md) | ✅ 완료 | PR #1에 포함 | 단계별 구현 순서 |
| 2026-12-08 | 공명 발표 양식 (PPT) | `공명 ppt 양식/` | 💾 내 컴퓨터에만 | - | 발표양식 .pptx, 흑칠자개 템플릿 .potx, 미리보기 |
| 2026-12-08 | 공명 로고 | `공명 로고/` | 💾 내 컴퓨터에만 | - | 로고 이미지 2종 (.png) |

**상태 표시**

| 표시 | 뜻 |
|---|---|
| 🛠 작업 중 | 아직 만들고 있음 |
| 💾 내 컴퓨터에만 | 폴더는 있지만 아직 커밋하지 않음 (GitHub에 없음) |
| 🔍 검토 중 | `main`으로 PR을 올려 팀원 검토를 기다림 |
| ✅ 완료 | 이 브랜치에 커밋 끝 / 더 손볼 것 없음 |
| 🎉 반영됨 | `main`에 합쳐짐 |
| 🗄 보관 | 더 쓰지 않지만 기록으로 남김 |

---

## 2. 정리 기준

브랜치, 커밋 메시지, PR, 폴더·파일 이름 규칙은 모두 **[git-convention.md](git-convention.md)** 에 있습니다.

| 궁금한 것 | 보는 곳 |
|---|---|
| 어느 브랜치에서 작업하나 | [Branch Strategy](git-convention.md#-branch-strategy) |
| 커밋 메시지는 어떻게 쓰나 | [Commit Convention](git-convention.md#-commit-convention) — `type : (위치/작업) 설명` |
| PR 제목·본문은 | [Pull Request 규칙](git-convention.md#-pull-request-규칙) — `[타입] 작업 이름 + 내용` |
| 파일을 어느 폴더에, 어떤 이름으로 | [파일 정리 기준](git-convention.md#-파일-정리-기준) |

**커밋 전 체크리스트**
- [ ] 지금 브랜치가 `kimseunghee`다
- [ ] 정해진 폴더에 넣었다
- [ ] 파일 이름이 규칙에 맞다
- [ ] 위 정리표에 한 줄 추가했다 (또는 상태를 바꿨다)
- [ ] 실명·연락처·키가 들어 있지 않다

---

## 3. 웹 시안 실행 방법

```bash
python3 -m http.server 8731 --directory prototype
```

브라우저에서 http://localhost:8731 을 엽니다. 빌드는 필요 없습니다.

테스트:

```bash
cd prototype && node --test test/
```
