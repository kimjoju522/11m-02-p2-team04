/* 운영 매니저 웹이 인스타 게시에 쓰는 계정 이름만 알려 준다.
   매니저 웹은 연결한 인스타 계정을 Supabase 표 sns_account 에 저장한다(토큰은 암호화, 누구나 읽는 정책 없음).
   여기서는 비밀 키로 그 표의 username 하나만 읽어 돌려준다. 토큰 같은 다른 값은 읽지도 보내지도 않는다.
   계정을 바꿔 연결하면 사용자 웹의 '인스타 모아 보기'도 저절로 새 계정으로 이어진다.
   필요한 Vercel 환경변수(비밀, 사용자가 직접 넣음): SUPABASE_SERVICE_ROLE_KEY — 없으면 username 은 빈 값 */
const PUBLIC_URL = 'https://taevlbxbydblvlosvpnd.supabase.co';
const NAME = /^[A-Za-z0-9._]{1,30}$/;

module.exports = async (req, res) => {
  const admin = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const url = (process.env.SUPABASE_URL || PUBLIC_URL).replace(/\/$/, '');
  let username = '';
  if (admin) {
    try {
      const r = await fetch(url + '/rest/v1/sns_account?select=username&limit=1', { headers: { apikey: admin, Authorization: 'Bearer ' + admin } });
      const row = r.ok ? (await r.json())[0] : null;
      const name = String((row && row.username) || '').replace(/^@/, '').trim();
      if (NAME.test(name)) username = name;
    } catch (e) { /* 못 읽으면 빈 값: 화면은 예전처럼 사이트 안 링크로 보인다 */ }
  }
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.status(200).json({ username });
};
