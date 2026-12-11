#!/bin/bash
# 더블클릭하면 업무 보드를 켜고 브라우저로 엽니다. (이 창을 닫으면 보드도 꺼짐)
cd "$(dirname "$0")"
URL="http://127.0.0.1:8790"
if ! curl -s -o /dev/null "$URL"; then
  python3 scripts/work_board.py &
  for i in {1..20}; do curl -s -o /dev/null "$URL" && break; sleep 0.3; done
fi
open "$URL"
echo "업무 보드 실행 중: $URL  (끝내려면 이 창을 닫으세요)"
wait
