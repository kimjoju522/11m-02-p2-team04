# Supabase (공명)

- 조직: `ai agent - 공명` (Free)
- 프로젝트: `ai agent - 공명` · ref `taevlbxbydblvlosvpnd` · 서울(ap-northeast-2)
- URL: https://taevlbxbydblvlosvpnd.supabase.co

## DB 스키마를 바꾸는 방법

1. `supabase/migrations/` 에 SQL 파일을 추가합니다.
   ```bash
   npx supabase migration new create_some_table
   ```
2. 만든 SQL 파일에 테이블/정책을 작성합니다. 새 테이블에는 RLS 정책을 꼭 같이 만드세요.
3. PR 을 올리고 `main` 에 머지하면, GitHub 연동이 마이그레이션을 프로덕션 DB 에 자동 적용합니다.

대시보드에서 직접 테이블을 만들면 git 기록에 남지 않으니, 스키마 변경은 마이그레이션 파일로 하는 것을 원칙으로 합니다.

## 키 관리

`.env.example` 을 `.env` 로 복사해서 값을 채우세요. Publishable key 는 웹에서 써도 되지만, Secret key 와 DB 비밀번호는 절대 커밋하지 마세요.
