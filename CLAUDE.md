# 공명 프로젝트 — Claude Code 규칙

## 배포 (가장 중요)
- `kimseunghee` 에 push 하면 Vercel 두 웹과 Supabase DB가 자동으로 바뀐다. Vercel 무료 플랜 하루 배포 한도가 있다.
- **고친 것은 커밋만 한다. push 하지 않는다.** 일이 끝날 때마다 "올릴까요?"라고 묻지 않는다.
- 김승희가 **"수정사항 버셀에 적용해서 배포해 줘"**처럼 배포를 요청할 때만, 모은 커밋을 push **한 번**으로 올린다.
- 그때 맨 위 커밋 메시지에 `[배포]` 를 넣는다 (예: `chore(배포): [배포] 오늘 수정사항 한 번에 배포`, 바뀐 것이 없으면 빈 커밋). Vercel은 `[배포]` 가 있는 커밋만 빌드한다 (`app/*/vercel.json` 의 ignoreCommand).
- `supabase/migrations` 는 push 즉시 DB에 적용된다. push 전에 비밀 키 검사(sk-, eyJ, sb_secret, service_role, AIza, gsk_, ghp_, GOCSPX-)를 한다.
- 다른 창·세션에 "다음 push 때 올려 주세요"라고 부탁하지 않는다. 예약 배포 작업은 김승희가 시킬 때만 만든다.

## 「배포해 줘」라고 하면 (이 순서로 한 번에)
1. `git fetch` 후 현재 브랜치가 `kimseunghee` 인지 확인한다. 아니면 멈추고 알린다.
2. 안 올린 커밋 목록(`git log origin/kimseunghee..HEAD`)을 보고, `supabase/migrations` 를 바꾸는 커밋이 있으면 SQL 이 서로 부딪치거나 아직 없는 표·뷰에 기대지 않는지 훑는다.
3. 비밀 키 검사를 **실제로 돌린다** (찾은 줄 수가 0보다 커야 검사가 돈 것). 걸리면 push 하지 않고 알린다.
4. 맨 위에 빈 커밋 `chore(배포): [배포] 모아 둔 수정사항 한 번에 배포` 를 만든다 (이미 `[배포]` 커밋이 맨 위면 생략).
5. `git push origin kimseunghee` **한 번만**. force push 하지 않는다.
6. `gh api repos/kimjoju522/llm-02-p2-team04/commits/<커밋>/status` 로 Vercel 두 프로젝트와 Supabase 결과를 본다. `Deployment rate limited` 가 나오면 다시 push 하지 말고, 한도가 풀리는 시각만 알린다 (재시도 push 는 배포를 또 소비한다).
7. 성공하면 두 사이트(gongmyeong-user, gongmyeong-manager)가 200 인지, 이번 수정이 화면에 보이는지 확인하고 3~5줄로 알린다.
- `main` 브랜치에 push 하면 이 규칙(`[배포]` 표시)이 없어서 Vercel 이 바로 배포를 시도한다. 사용자가 시키지 않으면 `main` 에 push 하지 않는다.

자세한 내용: [README.md 배포 규칙](README.md)
