# 공명 프로젝트 — Claude Code 규칙

## 배포 (가장 중요)
- `kimseunghee` 에 push 하면 Vercel 두 웹과 Supabase DB가 자동으로 바뀐다. Vercel 무료 플랜 하루 배포 한도가 있다.
- **고친 것은 커밋만 한다. push 하지 않는다.** 일이 끝날 때마다 "올릴까요?"라고 묻지 않는다.
- 김승희가 **"수정사항 버셀에 적용해서 배포해 줘"**처럼 배포를 요청할 때만, 모은 커밋을 push **한 번**으로 올린다.
- 그때 맨 위 커밋 메시지에 `[배포]` 를 넣는다 (예: `chore(배포): [배포] 오늘 수정사항 한 번에 배포`, 바뀐 것이 없으면 빈 커밋). Vercel은 `[배포]` 가 있는 커밋만 빌드한다 (`app/*/vercel.json` 의 ignoreCommand).
- `supabase/migrations` 는 push 즉시 DB에 적용된다. push 전에 비밀 키 검사(sk-, eyJ, sb_secret, service_role, AIza, gsk_, ghp_, GOCSPX-)를 한다.
- 다른 창·세션에 "다음 push 때 올려 주세요"라고 부탁하지 않는다. 예약 배포 작업은 김승희가 시킬 때만 만든다.

자세한 내용: [README.md 배포 규칙](README.md)
