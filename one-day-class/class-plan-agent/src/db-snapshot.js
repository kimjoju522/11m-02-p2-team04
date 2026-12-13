// DB(Supabase) 표의 줄을 에이전트가 읽는 참고 파일(reference/db-snapshot.json) 모양으로 바꾼다.
// 표 설명: one-day-class/db/표_구성안.md. 값: supabase/migrations/20261213220100_oneday_agent_values_v2.sql
// 이 파일은 바꾸기만 한다. DB에서 줄을 가져오는 일은 scripts/pull-db.mjs 가 한다.

/** 종목 id → 에이전트가 쓰는 종목 이름 */
export const ITEM_KO = {
  jogakjang: '조각장', somokjang: '소목장', changhojang: '창호장', dancheongjang: '단청장',
  daegojang: '대고장', mopiljang: '모필장', hahyangju: '하향주',
};

/** 스냅숏에 쓰는 표와 가져올 칸 */
export const SNAPSHOT_TABLES = {
  oneday_templates: 'id,item_id,title,product,place_room,timetable_basis,positioning_basis,story_basis,duration_min,max_people,fee_amount,decision_note,level,target_age,tools_method,sort_order,check_status',
  oneday_template_steps: 'template_id,step_no,stage,content,minutes,minutes_text,check_status',
  oneday_template_notes: 'id,template_id,kind,body,needs_holder_check,sort_order,check_status',
  oneday_costs: 'id,item_id,template_id,scope,name,amount,check_status',
  holder_quotes: 'id,item_id,holder_name,quote,quote_type,media,published,holder_confirmed,source_url',
  artisans: 'item_id,name,role_title,is_holder,on_site,sort_order',
  oneday_settings: 'key,value',
  ref_benchmarks: 'id,kind,name,org,takeaway,duration_min,capacity,price_min,price_max,target_age,item_id,tier,instructor,format,use_for,unverified,check_status',
  policies: 'id,screen_text,check_status',
};

const USE_KEY = { duration: 'minutes', capacity: 'maxPeople', price: 'fee' };
const byOrder = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || String(a.id ?? '').localeCompare(String(b.id ?? ''));

/** ref_benchmarks 한 줄 → propose.js 가 읽는 사례 한 건 */
function toCase(r) {
  const fee = r.price_min === null || r.price_max === null || r.price_min === r.price_max
    ? (r.price_min ?? r.price_max)
    : Math.round((r.price_min + r.price_max) / 2);
  return {
    id: r.id, name: r.name, org: r.org ?? '', product: r.takeaway ?? '',
    minutes: r.duration_min, fee, maxPeople: r.capacity,
    ...(r.target_age ? { age: r.target_age } : {}),
    tier: r.tier ?? 'G', instructor: r.instructor ?? '미확인', format: r.format ?? '기타',
    use: (r.use_for ?? []).map((u) => USE_KEY[u] ?? u),
    ...(r.unverified?.length ? { unverified: r.unverified } : {}),
  };
}

/**
 * 표의 줄 묶음 → 스냅숏
 * @param {Record<string, object[]>} t 표 이름 → 줄 목록 (SNAPSHOT_TABLES 의 표)
 * @param {{source: string, pulledAt: string}} meta
 */
export function toSnapshot(t, { source, pulledAt }) {
  const settings = Object.fromEntries((t.oneday_settings ?? []).map((r) => [r.key, r.value]));
  const refund = (t.policies ?? []).find((r) => r.id === 'refund_class');

  const items = {};
  for (const tpl of [...(t.oneday_templates ?? [])].sort(byOrder)) {
    const ko = ITEM_KO[tpl.item_id];
    if (!ko || items[ko]) continue; // 종목마다 첫 클래스 틀만 쓴다
    const notes = (t.oneday_template_notes ?? []).filter((n) => n.template_id === tpl.id).sort(byOrder);
    const pick = (kind) => notes.filter((n) => n.kind === kind).map((n) => ({ body: n.body, needsHolderCheck: !!n.needs_holder_check, checkStatus: n.check_status }));
    const costRows = (t.oneday_costs ?? [])
      .filter((c) => c.template_id === tpl.id || (c.template_id === null && (c.item_id === tpl.item_id || c.item_id === null)))
      // 종목 항목을 먼저, 모든 종목 공통 항목을 뒤에 둔다
      .sort((a, b) => (a.item_id === null) - (b.item_id === null) || String(a.id).localeCompare(String(b.id)));
    const cost = (c) => ({ item: c.name, amount: c.amount, checkStatus: c.check_status });
    items[ko] = {
      itemId: tpl.item_id,
      template: {
        id: tpl.id, title: tpl.title, product: tpl.product, placeRoom: tpl.place_room, level: tpl.level, targetAge: tpl.target_age,
        toolsAndMethods: String(tpl.tools_method ?? '').split(' / ').map((s) => s.trim()).filter(Boolean),
        timetableBasis: tpl.timetable_basis, positioningBasis: tpl.positioning_basis, storyBasis: tpl.story_basis,
        // 팀이 정한 값. 빈칸(null)이면 사례 기준 제안을 쓴다
        decided: { minutes: tpl.duration_min ?? null, maxPeople: tpl.max_people ?? null, fee: tpl.fee_amount ?? null, note: tpl.decision_note ?? null },
      },
      steps: (t.oneday_template_steps ?? []).filter((s) => s.template_id === tpl.id).sort((a, b) => a.step_no - b.step_no)
        .map((s) => ({ stage: s.stage, content: s.content, minutes: s.minutes_text ?? (s.minutes === null ? '' : String(s.minutes)) })),
      notes: {
        hostSupply: pick('host_supply'), participantSupply: pick('participant_supply'), safety: pick('safety'),
        differentiation: pick('differentiation'), effect: pick('effect'), checkQuestion: pick('check_question'), story: pick('story'),
      },
      costs: {
        perPerson: costRows.filter((c) => c.scope === 'per_person').map(cost),
        fixed: costRows.filter((c) => c.scope === 'per_session').map(cost),
      },
      artisans: (t.artisans ?? []).filter((a) => a.item_id === tpl.item_id).sort(byOrder)
        .map((a) => ({ name: a.name, roleTitle: a.role_title, isHolder: !!a.is_holder, onSite: !!a.on_site })),
      quotes: (t.holder_quotes ?? []).filter((q) => q.item_id === tpl.item_id).sort(byOrder)
        .map((q) => ({ id: q.id, holder: q.holder_name, quote: q.quote, type: q.quote_type, media: q.media, published: q.published, confirmed: !!q.holder_confirmed, url: q.source_url })),
    };
  }

  // 추천 계산에 쓰는 비교 사례: 종목이 있고 계산에 쓸 칸(use_for)이 있는 줄만
  const cases = {};
  for (const r of t.ref_benchmarks ?? []) {
    const ko = ITEM_KO[r.item_id];
    if (!ko || !(r.use_for ?? []).length) continue;
    (cases[ko] ??= { existing: [], cases: [] }).cases.push(toCase(r));
  }
  for (const c of Object.values(cases)) c.cases.sort((a, b) => a.id.localeCompare(b.id));

  return {
    _about: {
      설명: 'DB(Supabase) 원데이 클래스 참고 표를 에이전트용으로 옮긴 것. scripts/pull-db.mjs 가 만든다. 손으로 고치지 않는다(DB를 고친 뒤 다시 가져온다).',
      source, pulledAt,
    },
    settings,
    refundPolicy: refund ? { text: refund.screen_text, checkStatus: refund.check_status } : null,
    items,
    cases,
  };
}
