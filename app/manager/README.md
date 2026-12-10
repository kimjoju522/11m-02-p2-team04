# manager (운영 매니저 웹)

> 구분: 디자인 · 기본 지침: CONTRIBUTING 8장 · 진행: 초안 v6 · 최종 수정: 2026-12-10 05:00 · 최종 수정자: 김승희
> 목차: [README.md](../README.md)

## 문서 목록

| 문서 | 내용 | 진행 |
|---|---|---|
| [index.html](index.html) | 운영 매니저 웹 시안 (메뉴 8개, 클릭해 볼 수 있는 한 파일) | 초안 |

## 실행 방법

링크가 바뀌거나 만료되지 않게 **포트를 5173으로 고정**해서 연다. 평소에는 아래 '자동 실행'을 등록해 두고 `http://localhost:5173`만 열면 된다.

### 자동 실행 (macOS, 컴퓨터를 켜면 저절로 뜸)

`~/Library/LaunchAgents/kr.gongmyeong.manager-web.plist`를 만들어 로그인할 때 서버를 띄우고, 꺼지면 다시 켠다. 이 파일은 컴퓨터마다 따로 만드는 설정이라 저장소에는 올리지 않는다. 경로는 자기 컴퓨터의 `app/manager` 폴더로 바꿔서 쓴다.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>kr.gongmyeong.manager-web</string>
  <key>ProgramArguments</key><array>
    <string>/usr/bin/python3</string><string>-m</string><string>http.server</string>
    <string>5173</string><string>--bind</string><string>127.0.0.1</string>
    <string>--directory</string><string>/내/컴퓨터/경로/app/manager</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
</dict></plist>
```

```bash
# 등록 (한 번만)
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/kr.gongmyeong.manager-web.plist
# 끄고 지우기
launchctl bootout gui/$(id -u)/kr.gongmyeong.manager-web && rm ~/Library/LaunchAgents/kr.gongmyeong.manager-web.plist
```

- 꺼져도 약 10초 뒤에 다시 켜진다. 로그를 남기려면 `StandardOutPath`·`StandardErrorPath`를 더한다.
- 5173번을 이미 쓰는 서버가 있으면 먼저 끈다. 자동 실행을 등록한 뒤에는 아래 직접 실행을 하지 않는다.
- `kimseunghee`처럼 `app/manager`가 있는 브랜치에서만 화면이 뜬다. 없는 브랜치로 바꾸면 안 열리니 돌아온다.

### 직접 실행 (자동 실행을 쓰지 않을 때)

`app/manager` 폴더에서 아래 한 줄을 실행하고 `http://localhost:5173`으로 들어간다.

```bash
python3 -m http.server 5173 --bind 127.0.0.1
```

- `--bind 127.0.0.1`이라 이 컴퓨터에서만 열린다. 같은 네트워크의 다른 기기에서는 들어올 수 없다.
- 외부 주소·CDN을 쓰지 않고 `index.html` 한 파일로 돈다. 인터넷이 없어도 열린다.
- 데이터는 브라우저 `localStorage`에 저장된다. **주소와 포트가 같아야 같은 데이터가 보인다.** 포트를 바꾸면 예시 데이터로 다시 시작한다.
- 화면 왼쪽 아래 `예시 데이터로 처음부터`로 되돌릴 수 있다.

## 지금 되는 것과 아직 아닌 것

| 구분 | 상태 |
|---|---|
| 메뉴 8개 화면, 요청 → 질문지 → 에이전트 호출 → 미리 보기·사실 확인 → 공명인 확인 → 게시 흐름 | 됨 (예시 데이터) |
| 사실 확인(날짜·금액·인원 대조), 부분 다시 만들기, 카드 이미지 저장, 본문·해시태그 복사 | 됨 |
| AI 호출 | 아직 아님. 입력한 값으로 시안 문구를 만든다 (연결 방식 미정) |
| Supabase 연결 | 아직 아님. 데이터 읽기·쓰기는 한곳(`S`, `save()`)에 모아 두어 바꾸기 쉽게 했다 |
| 로그인 (연합회 직원 전용) | 됨 (이 컴퓨터 안의 보호). 처음 한 번 **공명 관리자** 계정을 만들고, 공명 관리자가 `운영 매니저 계정`에서 **운영 매니저** 계정(아이디·임시 비밀번호)을 더하거나 지운다. 운영 매니저는 처음 로그인할 때 새 비밀번호로 바꾼다. 비밀번호는 해시로만 저장, 5번 틀리면 1분 잠금, 30분 안 쓰면 자동 나가기. 진짜 계정·권한은 Supabase Auth + 읽기·쓰기 정책(RLS)으로 바꿔야 한다 |
| 문자 발송 | 아직 아님. 문구를 만들어 복사한다 |
| 사용자 웹 | 아직 없음. 게시한 것을 `classes`·`products`의 공개 여부로 남긴다 |

## 변경 기록

| 버전 | 날짜 | 작성자 | 변경 내용과 이유 |
|---|---|---|---|
| v1 | 2026-12-10 | 김승희 | 처음 작성: 웹기능정리 v07의 운영 매니저 웹 메뉴 8개를 한 파일 시안으로 구성 |
| v2 | 2026-12-10 | 김승희 | 직원 전용 입장(접근 코드)과 ‘지금 할 일’ 안내, 버튼 색 의미 통일을 더함: 매니저가 헤매지 않고 쓰게 하려고 |
| v3 | 2026-12-10 | 김승희 | 공용 접근 코드를 직원별 아이디·비밀번호 로그인으로 바꾸고, 관리자용 직원 계정 관리를 더함: 누가 들어왔는지 구분하려고 |
| v4 | 2026-12-10 | 김승희 | `app/manager/`로 옮김: main의 폴더 규칙(화면 코드는 `app/`, 폴더명은 영어)에 맞추려고 |
| v5 | 2026-12-10 | 김승희 | 실행 방법에 macOS 자동 실행(LaunchAgent) 등록·해제를 더함: 컴퓨터를 켜면 저절로 열리게 하려고 |
| v6 | 2026-12-10 | 김승희 | 역할 명칭을 공명 관리자·운영 매니저로 바꾸고, 새로 더하는 계정은 모두 운영 매니저가 되게 함: 계정을 만드는 사람과 더해지는 사람을 구분하려고 |
