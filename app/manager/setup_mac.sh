#!/bin/bash
# 공명 운영 매니저 웹을 팀원 맥에 한 번에 설치한다 (다시 실행하면 최신으로 바꾼다).
# 내 맥에 로그인한 Claude·GPT(ChatGPT) 구독으로 AI 를 쓰고, 할 일·홍보물은 '온라인 연결'로 팀과 함께 저장한다.
# 설치 뒤에는 15분마다 새 버전을 받아 저절로 바꾼다(자동 업데이트). 화면에는 '새 버전' 알림이 뜬다.
# 쓰는 법: 터미널에 아래 한 줄을 붙여 넣는다.
#   curl -fsSL https://raw.githubusercontent.com/kimjoju522/11m-02-p2-team04/kimseunghee/app/manager/setup_mac.sh | bash
set -euo pipefail

REPO="https://github.com/kimjoju522/11m-02-p2-team04.git"
BRANCH="kimseunghee"
DIR="${GM_DIR:-$HOME/gongmyeong}"           # 설치할 곳
PORT="${GM_PORT:-5173}"
LABEL="${GM_LABEL:-kr.gongmyeong.manager-web}"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG="$HOME/Library/Logs/$LABEL.log"
ULABEL="$LABEL.update"                       # 자동 업데이트
UPLIST="$HOME/Library/LaunchAgents/$ULABEL.plist"
USCRIPT="$HOME/Library/Application Support/gongmyeong/update-$LABEL.sh"
BIN="$HOME/.local/bin"
export PATH="$BIN:/opt/homebrew/bin:/usr/local/bin:$PATH"

say()  { printf '\n\033[1;32m▶ %s\033[0m\n' "$1"; }
note() { printf '  %s\n' "$1"; }
stop() { printf '\n\033[1;31m✖ %s\033[0m\n' "$1"; exit 1; }
ask_tty() { [ -r /dev/tty ]; }               # 'curl | bash' 로 돌려도 키보드 입력을 받는다
# 맥이 켜질 때 도는 일(LaunchAgent)을 다시 올린다. 이미 있으면 다 내려갈 때까지 기다린 뒤 올린다.
load_agent() {
  local gui="gui/$(id -u)" label="$1" plist="$2"
  if launchctl print "$gui/$label" >/dev/null 2>&1; then
    launchctl bootout "$gui/$label" >/dev/null 2>&1 || true
    for _ in $(seq 1 40); do launchctl print "$gui/$label" >/dev/null 2>&1 || break; sleep 0.25; done
  fi
  for _ in 1 2 3 4 5; do launchctl bootstrap "$gui" "$plist" >/dev/null 2>&1 && return 0; sleep 1; done
  return 1
}

# 'curl | bash' 로 돌릴 때 중간 명령이 남은 글을 읽어 버리지 않게, 전부 읽은 뒤 main 을 실행한다.
main() {
[ "$(uname)" = "Darwin" ] || stop "맥에서만 쓸 수 있어요."

# 1. 맥 기본 개발 도구 (git·python3). 없으면 설치 창이 뜬다.
say "1/5 맥 기본 도구 확인"
if ! xcode-select -p >/dev/null 2>&1; then
  xcode-select --install >/dev/null 2>&1 || true
  stop "설치 창이 떴어요. '설치'를 눌러 끝까지 기다린 뒤, 같은 한 줄을 다시 붙여 넣어 주세요."
fi
command -v git >/dev/null && [ -x /usr/bin/python3 ] || stop "git 이나 python3 가 없어요. 위 설치 창으로 맥 기본 도구를 설치해 주세요."
note "준비됐어요."

# 2. 매니저 웹 받기 (매니저 웹과 AI 지시문 폴더만)
say "2/5 운영 매니저 웹 받기 → $DIR"
if [ -d "$DIR/.git" ]; then
  git -C "$DIR" pull -q --ff-only origin "$BRANCH" || stop "최신으로 바꾸지 못했어요. $DIR 안에서 직접 고친 파일이 있는지 확인해 주세요."
  note "최신으로 바꿨어요."
else
  [ -e "$DIR" ] && stop "$DIR 가 이미 있어요. 이름을 바꾸거나 지운 뒤 다시 해 주세요."
  git clone -q --depth 1 --filter=blob:none --no-checkout -b "$BRANCH" "$REPO" "$DIR"
  git -C "$DIR" sparse-checkout set app/manager agents
  git -C "$DIR" checkout -q "$BRANCH"
  note "받았어요."
fi
[ -f "$DIR/app/manager/server.py" ] || stop "파일을 받지 못했어요. 인터넷을 확인해 주세요."

# 3. Claude·GPT 명령 설치 (이미 있으면 건너뛴다)
say "3/5 Claude·GPT 명령 설치"
mkdir -p "$BIN"
if command -v claude >/dev/null; then note "Claude 는 이미 있어요."
else
  note "Claude 를 설치해요…"
  curl -fsSL https://claude.ai/install.sh | bash >/dev/null || note "Claude 설치에 실패했어요. 나중에 이 한 줄을 다시 실행해 주세요."
fi
if command -v codex >/dev/null; then note "GPT(codex) 는 이미 있어요."
else
  note "GPT(codex) 를 설치해요… (파일이 커서 몇 분 걸릴 수 있어요)"
  case "$(uname -m)" in arm64) ARCH=aarch64 ;; *) ARCH=x86_64 ;; esac
  TMP="$(mktemp -d)"
  if curl -fsSL --retry 3 "https://github.com/openai/codex/releases/latest/download/codex-$ARCH-apple-darwin.tar.gz" -o "$TMP/codex.tgz" \
     && tar -xzf "$TMP/codex.tgz" -C "$TMP" && [ -f "$TMP/codex-$ARCH-apple-darwin" ]; then
    install -m 755 "$TMP/codex-$ARCH-apple-darwin" "$BIN/codex"
  else
    note "GPT 설치에 실패했어요. 나중에 이 한 줄을 다시 실행해 주세요."
  fi
  rm -rf "$TMP"
fi

# 4. 내 구독으로 로그인 (브라우저가 열린다. 구독이 없는 쪽은 건너뛰어도 된다)
say "4/5 내 계정으로 로그인"
if command -v claude >/dev/null; then
  if claude auth status 2>/dev/null | grep -q '"loggedIn": *true'; then note "Claude 는 이미 로그인돼 있어요."
  elif ask_tty; then
    note "Claude 로그인: 브라우저에서 Claude 계정으로 로그인해 주세요. (구독이 없으면 Ctrl+C 로 건너뛰기)"
    claude auth login </dev/tty || note "Claude 로그인을 건너뛰었어요."
  fi
fi
if command -v codex >/dev/null; then
  if codex login status >/dev/null 2>&1; then note "GPT 는 이미 로그인돼 있어요."
  elif ask_tty; then
    note "GPT 로그인: 브라우저에서 ChatGPT 계정으로 로그인해 주세요. (구독이 없으면 Ctrl+C 로 건너뛰기)"
    codex login </dev/tty || note "GPT 로그인을 건너뛰었어요."
  fi
fi

# 5. 맥을 켤 때마다 매니저 웹이 저절로 켜지게 한다
say "5/5 매니저 웹 켜기 (자동 업데이트 포함)"
mkdir -p "$(dirname "$PLIST")" "$(dirname "$LOG")"
cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key><string>$LABEL</string>
	<key>ProgramArguments</key>
	<array><string>/usr/bin/python3</string><string>$DIR/app/manager/server.py</string><string>$PORT</string></array>
	<key>WorkingDirectory</key><string>$DIR/app/manager</string>
	<key>RunAtLoad</key><true/>
	<key>KeepAlive</key><true/>
	<key>StandardOutPath</key><string>$LOG</string>
	<key>StandardErrorPath</key><string>$LOG</string>
</dict>
</plist>
PL
load_agent "$LABEL" "$PLIST" || stop "매니저 웹을 켜지 못했어요. 맥을 다시 켠 뒤 같은 한 줄을 다시 붙여 넣어 주세요."

# 자동 업데이트: 15분마다 새 버전을 받는다. 화면(index.html)은 새로고침하면 바로 바뀌고,
# 서버 코드(.py)가 바뀌었을 때만 매니저 웹을 다시 켠다(쓰던 AI 요청이 끊기지 않게).
mkdir -p "$(dirname "$USCRIPT")"
cat > "$USCRIPT" <<UP
#!/bin/bash
cd "$DIR" || exit 0
old=\$(/usr/bin/git rev-parse HEAD)
/usr/bin/git pull -q --ff-only origin "$BRANCH" || { echo "\$(date '+%F %T') 업데이트 실패 (인터넷이나 직접 고친 파일 확인)"; exit 0; }
new=\$(/usr/bin/git rev-parse HEAD)
[ "\$old" = "\$new" ] && exit 0
echo "\$(date '+%F %T') 새 버전 \${old:0:7} → \${new:0:7}"
if /usr/bin/git diff --name-only "\$old" "\$new" | grep -q '\\.py\$'; then
  launchctl kickstart -k "gui/\$(id -u)/$LABEL" && echo "  서버를 다시 켰어요"
fi
UP
chmod 755 "$USCRIPT"
cat > "$UPLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key><string>$ULABEL</string>
	<key>ProgramArguments</key>
	<array><string>/bin/bash</string><string>$USCRIPT</string></array>
	<key>RunAtLoad</key><true/>
	<key>StartInterval</key><integer>${GM_UPDATE_EVERY:-900}</integer>
	<key>StandardOutPath</key><string>$HOME/Library/Logs/$ULABEL.log</string>
	<key>StandardErrorPath</key><string>$HOME/Library/Logs/$ULABEL.log</string>
</dict>
</plist>
PL
load_agent "$ULABEL" "$UPLIST" || note "자동 업데이트를 켜지 못했어요. 최신으로 바꿀 때는 같은 한 줄을 다시 붙여 넣어 주세요."
URL="http://localhost:$PORT"
for _ in $(seq 1 20); do curl -fs "$URL/api/providers" -o /dev/null 2>/dev/null && break; sleep 0.5; done
if ! curl -fs "$URL/api/providers" -o /dev/null 2>/dev/null; then
  tail -5 "$LOG" 2>/dev/null || true
  stop "매니저 웹이 켜지지 않았어요. $PORT 번을 다른 프로그램이 쓰고 있을 수 있어요."
fi
READY="$(curl -fs "$URL/api/providers" | /usr/bin/python3 -c 'import json,sys;print(", ".join(p["label"] for p in json.load(sys.stdin)["providers"] if p["ready"]) or "없음")')"

printf '\n\033[1;32m✔ 다 됐어요!\033[0m  %s\n' "$URL"
note "쓸 수 있는 AI: $READY"
note "처음 열면 이 컴퓨터용 총괄 관리자 계정을 만들어요."
note "그다음 '신청·주문·문의' → '온라인 연결'에서 직원 이메일로 로그인하면 팀과 함께 저장돼요."
note "새 버전은 15분마다 저절로 받아요. 화면 위에 '새 버전' 알림이 뜨면 '새로고침'만 누르면 돼요."
[ -z "${GM_NO_OPEN:-}" ] && open "$URL" || true
}
main "$@"
