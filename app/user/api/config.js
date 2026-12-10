/* 브라우저에 알려 줄 공개 값. anon(publishable) 키는 공개해도 되는 키이고, 비밀 키는 내보내지 않는다. */
function isSecret(key) {
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3) return false;
  try { return JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role !== 'anon'; } catch (e) { return true; }
}

module.exports = (req, res) => {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_ANON_KEY || '';
  const shop = /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && key && !isSecret(key);
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ...(shop ? { url, key } : {}), ai: !!(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY) });
};
