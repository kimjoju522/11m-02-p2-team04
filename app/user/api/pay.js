/* 카드 결제 확인. 브라우저가 PortOne 결제창을 마치면 주문 번호와 결제 번호만 보내고,
   여기서 PortOne 에 직접 물어 '결제됨'인지, 금액이 주문 금액(상품 + 배송비)과 같은지 확인한 뒤 주문을 '결제 확인'으로 바꾼다.
   브라우저가 보낸 금액은 믿지 않는다. 카드 번호 같은 결제 정보는 저장하지 않고 결제 번호만 남긴다.
   필요한 Vercel 환경변수(비밀, 사용자가 직접 넣음): PORTONE_API_SECRET, SUPABASE_SERVICE_ROLE_KEY */
const PUBLIC_URL = 'https://taevlbxbydblvlosvpnd.supabase.co';
const PUBLIC_KEY = 'sb_publishable_u6EjuE5L81PCUgCrAZob1A_t7_5qy8U';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== 'POST') return fail(405, 'POST 로만 받아요.');
  const secret = (process.env.PORTONE_API_SECRET || '').trim();
  const admin = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!secret || !admin) return fail(503, '카드 결제가 아직 연결되지 않았어요.');
  const url = (process.env.SUPABASE_URL || PUBLIC_URL).replace(/\/$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || PUBLIC_KEY;

  const orderId = String((req.body || {}).orderId || '');
  const paymentId = 'pay-' + orderId;   /* 결제 번호는 주문 번호로 정해져 있어, 다른 주문의 결제로 바꿔치기할 수 없다 */
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!UUID.test(orderId)) return fail(400, '주문 번호가 올바르지 않아요.');
  if (!token) return fail(401, '로그인해 주세요.');
  const db = { apikey: admin, Authorization: 'Bearer ' + admin, 'Content-Type': 'application/json' };

  try {
    /* 누가 보냈는지: 사용자 로그인 토큰으로 확인 */
    const who = await fetch(url + '/auth/v1/user', { headers: { apikey: anon, Authorization: 'Bearer ' + token } });
    if (!who.ok) return fail(401, '다시 로그인해 주세요.');
    const user = await who.json();

    /* 주문: 금액은 DB 가 정한 값(상품·구성 금액 × 수량) + 상품 배송비 */
    const or = await fetch(url + '/rest/v1/orders?select=id,user_id,amount,status,payment_ref,products(ship_fee)&id=eq.' + orderId, { headers: db });
    const order = or.ok ? (await or.json())[0] : null;
    if (!order || order.user_id !== user.id) return fail(404, '주문을 찾지 못했어요.');
    if (order.status === 'paid' && order.payment_ref === paymentId) return res.status(200).json({ ok: true });
    if (order.status !== 'ordered') return fail(409, '결제할 수 없는 주문이에요. 문의를 남겨 주세요.');
    const total = Number(order.amount) + (Number(order.products && order.products.ship_fee) || 0);

    /* 결제: PortOne 에 직접 묻는다 */
    const r = await fetch('https://api.portone.io/payments/' + encodeURIComponent(paymentId), { headers: { Authorization: 'PortOne ' + secret } });
    if (!r.ok) return fail(400, '결제 내역을 찾지 못했어요.');
    const p = await r.json();
    if (p.status !== 'PAID') return fail(400, '결제를 끝까지 마치지 않았어요.');
    const store = (process.env.PORTONE_STORE_ID || '').trim();
    if (store && p.storeId && p.storeId !== store) return fail(400, '다른 상점의 결제예요.');
    if (!p.amount || p.amount.total !== total || !/KRW/.test(String(p.currency))) {
      console.error('pay amount', orderId, p.amount && p.amount.total, total);
      return fail(400, '결제 금액이 주문 금액과 달라요. 문의를 남겨 주세요.');
    }

    /* 적기: 아직 '주문 접수'인 주문만 '결제 확인'으로 */
    const up = await fetch(url + '/rest/v1/orders?id=eq.' + orderId + '&status=eq.ordered', {
      method: 'PATCH', headers: { ...db, Prefer: 'return=representation' },
      body: JSON.stringify({ status: 'paid', payment_ref: paymentId, paid_at: p.paidAt || new Date().toISOString() })
    });
    const rows = up.ok ? await up.json() : null;
    if (!rows || !rows[0]) {
      console.error('pay save', up.status);
      return fail(500, '결제는 됐지만 주문에 적지 못했어요. 문의를 남겨 주세요.');
    }
    return res.status(200).json({ ok: true, test: !!(p.channel && p.channel.type === 'TEST') });
  } catch (e) {
    console.error('pay', e.message);
    return fail(502, '결제 서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요.');
  }
};
