/* 첫 화면 '인스타그램 최근 게시물'. 운영 매니저 웹이 연결한 인스타 계정의 최근 게시물(최대 9개)과 프로필(이름·소개·숫자·사진)을 돌려준다.
   - 매니저 웹은 계정 정보를 Supabase 표 sns_account(한 줄, id=1)에 두고, 토큰은 암호화해 둔다(app/manager/ig.py seal).
   - 여기서는 비밀 키로 그 줄을 읽고, 같은 방식으로 토큰을 풀어 인스타그램에 최근 게시물만 묻는다(읽기만, 글쓰기·갱신 없음).
   - 돌려주는 값: 계정 이름, 게시물 주소·사진 주소·종류·글 앞부분. 토큰은 화면에 보내지 않는다.
   필요한 Vercel 환경변수(비밀, 사용자가 직접 넣음, gongmyeong-manager 와 같은 값):
     SUPABASE_SERVICE_ROLE_KEY, 그리고 SNS_TOKEN_KEY(매니저에 없으면 IG_APP_SECRET)
   하나라도 없거나 인스타가 답하지 않으면 posts 는 빈 목록 — 화면은 계정으로 가는 버튼만 보여 준다. */
const crypto = require('crypto');
const PUBLIC_URL = 'https://taevlbxbydblvlosvpnd.supabase.co';
const NAME = /^[A-Za-z0-9._]{1,30}$/;
const VERSION = 'v27.0';

const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
function unseal(value, base) {
  if (!String(value).startsWith('v1.')) return '';
  const blob = Buffer.from(value.slice(3).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  const nonce = blob.subarray(0, 16), tag = blob.subarray(16, 32), ct = blob.subarray(32);
  const enc = hmac(base, 'gongmyeong-sns-enc'), mac = hmac(base, 'gongmyeong-sns-mac');
  const want = hmac(mac, Buffer.concat([nonce, ct])).subarray(0, 16);
  if (nonce.length < 16 || tag.length !== 16 || !crypto.timingSafeEqual(tag, want)) return '';
  const out = Buffer.alloc(ct.length);
  for (let i = 0; i < ct.length; i += 32) {
    const block = hmac(enc, Buffer.concat([nonce, Buffer.from([i / 32 >>> 24 & 255, i / 32 >>> 16 & 255, i / 32 >>> 8 & 255, i / 32 & 255])]));
    for (let j = 0; j < 32 && i + j < ct.length; j++) out[i + j] = ct[i + j] ^ block[j];
  }
  return out.toString('utf8');
}
const httpsOk = (u) => typeof u === 'string' && /^https:\/\//.test(u) ? u : '';

module.exports = async (req, res) => {
  const admin = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const base = (process.env.SNS_TOKEN_KEY || process.env.IG_APP_SECRET || '').trim();
  const url = (process.env.SUPABASE_URL || PUBLIC_URL).replace(/\/$/, '');
  let username = '', posts = [], profile = null, why = admin ? '' : 'no-service-key', step = 'db';
  if (admin) {
    try {
      const r = await fetch(url + '/rest/v1/sns_account?id=eq.1&select=mode,account_id,username,token,expires_at,needs_reconnect', { headers: { apikey: admin, Authorization: 'Bearer ' + admin } });
      const a = r.ok ? (await r.json())[0] : null;
      if (!r.ok) why = 'db-' + r.status; else if (!a) why = 'no-account';
      step = 'token';
      const name = String((a && a.username) || '').replace(/^@/, '').trim();
      if (NAME.test(name)) username = name;
      const live = a && !a.needs_reconnect && Number(a.expires_at || 0) * 1000 > Date.now();
      const token = live && base ? unseal(a.token || '', base) : '';
      if (a && !why) why = a.needs_reconnect ? 'needs-reconnect' : !live ? 'expired' : !base ? 'no-token-key' : !token ? 'token-key-mismatch' : '';
      if (token && /^\d+$/.test(String(a.account_id || ''))) {
        step = 'instagram';
        const graph = a.mode === 'unified' ? 'https://graph.facebook.com/' + VERSION : 'https://graph.instagram.com/' + VERSION;
        const q = new URLSearchParams({ fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: '9', access_token: token });
        /* 프로필(이름·소개·게시물·팔로워·팔로우 수·프로필 사진)도 함께 묻는다. 못 받으면 화면이 저장해 둔 값을 쓴다 */
        const pq = new URLSearchParams({ fields: 'username,name,biography,website,media_count,followers_count,follows_count,profile_picture_url', access_token: token });
        const [m, pr] = await Promise.all([fetch(`${graph}/${a.account_id}/media?${q}`), fetch(`${graph}/${a.account_id}?${pq}`).catch(() => null)]);
        if (pr && pr.ok) {
          const u = await pr.json();
          const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
          profile = { username: NAME.test(u.username || '') ? u.username : '', name: String(u.name || '').slice(0, 60), bio: String(u.biography || '').slice(0, 300),
            website: httpsOk(u.website), posts: n(u.media_count), followers: n(u.followers_count), follows: n(u.follows_count), picture: httpsOk(u.profile_picture_url) };
          if (profile.username) username = profile.username;
        }
        /* 인스타가 거절하면 오류 번호만 남긴다(예: 190 = 토큰이 더는 안 맞음 → 매니저 웹에서 다시 연결) */
        if (!m.ok) { let code = ''; try { const e = (await m.json()).error || {}; code = [e.code, e.error_subcode].filter((x) => Number.isFinite(x)).join('-'); } catch (_) {} why = 'instagram-' + m.status + (code ? '-' + code : ''); }
        const list = m.ok ? ((await m.json()).data || []) : [];
        posts = list.map((p) => ({
          link: /^https:\/\/(www\.)?instagram\.com\//.test(p.permalink || '') ? p.permalink : '',
          image: httpsOk(p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url),
          type: p.media_type === 'CAROUSEL_ALBUM' ? 'carousel' : p.media_type === 'VIDEO' ? 'video' : 'image',
          caption: String(p.caption || '').split('\n')[0].slice(0, 80),
          at: String(p.timestamp || '').slice(0, 10)
        })).filter((p) => p.link && p.image);
      }
    } catch (e) { why = 'error-' + step + '-' + String((e && e.name) || 'Error').replace(/[^A-Za-z]/g, '').slice(0, 30); /* 못 읽으면 빈 목록. 어느 단계에서 어떤 종류의 오류인지만 남긴다(값·메시지는 담지 않음) */ }
  }
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  /* why: 게시물이 안 보일 때 어느 단계에서 멈췄는지(비밀 값은 담지 않음) */
  res.status(200).json({ username, profile, posts, why: posts.length ? '' : (why || 'no-posts') });
};
