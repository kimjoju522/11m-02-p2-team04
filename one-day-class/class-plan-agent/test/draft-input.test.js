import test from 'node:test';
import assert from 'node:assert/strict';
import { proposeDesign, validateInput, deriveFacts } from '../src/index.js';
import { toSnapshot } from '../src/db-snapshot.js';
import { draftInput, loadSnapshot, formatQuote, DraftError } from '../src/draft-input.js';

const ITEMS = ['조각장', '소목장', '창호장', '단청장', '대고장', '모필장', '하향주'];
const snap = loadSnapshot();

test('DB 참고 자료(reference/db-snapshot.json)에 7종목이 모두 있다', () => {
  assert.ok(snap, 'npm run pull-db 로 만든 파일이 있어야 한다');
  assert.deepEqual(Object.keys(snap.items).sort(), [...ITEMS].sort());
  assert.ok(snap.refundPolicy?.text, '환불 규정(policies.refund_class)이 있어야 한다');
});

test('DB의 비교 사례로 낸 제안값이 사례 목록(reference/cases.json)으로 낸 값과 같다', () => {
  for (const k of ITEMS) {
    const fromFile = proposeDesign(k);
    const fromDb = proposeDesign(k, snap.cases);
    for (const key of ['minutes', 'maxPeople', 'fee']) {
      assert.equal(fromDb[key]?.value, fromFile[key]?.value, `${k} ${key}`);
      assert.equal(fromDb[key]?.count, fromFile[key]?.count, `${k} ${key} 사례 수`);
    }
  }
});

test('종목·날짜·시작 시간만으로 입력 검사를 통과하는 초안을 만든다', () => {
  for (const k of ITEMS) {
    const { input, filled } = draftInput({ category: k, date: '2027-02-06', startTime: '14:00' }, snap);
    const checked = validateInput(input);
    assert.ok(checked.ok, `${k}: ${checked.errors?.map((e) => e.message).join(', ')}`);
    assert.equal(input.recruit.deadline, '2027-02-03', `${k} 신청 마감은 3일 전`);
    assert.equal(input.recruit.refundPolicy, snap.refundPolicy.text, `${k} 환불은 규정 자동`);
    assert.equal(input.heritage.masterTitle, '보유자');
    assert.ok(filled.length >= 20, `${k} 채운 칸 ${filled.length}개`);
  }
});

test('최소 인원은 정산 가능 최소 인원(손익 계산)이다', () => {
  for (const k of ITEMS) {
    const { input, proposals } = draftInput({ category: k, date: '2027-02-06', startTime: '14:00' }, snap);
    const money = deriveFacts(input).money;
    assert.equal(input.class.minPeople, Math.min(money.minSettlePeople, input.class.maxPeople), k);
    assert.ok(proposals.some((p) => p.path === 'class.minPeople'), `${k} 최소 인원 근거가 10번에 실린다`);
  }
});

test('팀이 정한 시간·정원·참가비는 사례 기준 제안보다 먼저 쓴다', () => {
  const drum = draftInput({ category: '대고장', date: '2027-02-06', startTime: '14:00' }, snap).input;
  assert.equal(drum.class.maxPeople, 10);
  assert.equal(drum.fee.amount, 40000);
  assert.ok(drum.fee.provisionalNote);
  const window = draftInput({ category: '창호장', date: '2027-02-06', startTime: '18:30' }, snap).input;
  assert.equal(window.schedule.endTime, '20:00'); // 90분
  const paint = draftInput({ category: '단청장', date: '2027-02-06', startTime: '14:00' }, snap).input;
  assert.ok(paint.safetyNotes?.length, '단청장은 팀이 정한 안전 주의사항을 싣는다');
});

test('무료(보조금) 클래스는 참가비 0원, 수수료 0%이고 최소 인원은 사람이 정하도록 묻는다', () => {
  const { input } = draftInput({ category: '조각장', date: '2027-02-06', startTime: '14:00', paid: false }, snap);
  assert.equal(input.fee.amount, 0);
  assert.equal(input.costs.platformFeeRate, 0);
  assert.equal(input.costs.pgFeeRate, 0);
  assert.ok(input.checkQuestions.some((q) => q.includes('무료')));
  assert.ok(validateInput(input).ok);
});

test('보유자의 말은 후보 하나를 넣고 본인 확인 질문을 단다', () => {
  const { input } = draftInput({ category: '모필장', date: '2027-02-06', startTime: '18:30' }, snap);
  assert.match(input.masterMessage, /^“캘리그라피를 통해/);
  assert.ok(input.checkQuestions.some((q) => q.includes('보유자 본인 확인')));
  assert.equal(formatQuote({ quote: '"좋은 붓"', type: '문답 답변', media: '신문', published: '2019-07-04', holder: '이인훈' }), '“좋은 붓” (신문, 2019, 이인훈 보유자 답변 인용)');
});

test('없는 종목, 잘못된 날짜, 참고 자료 없음은 알아듣게 막는다', () => {
  assert.throws(() => draftInput({ category: '없는종목', date: '2027-02-06', startTime: '14:00' }, snap), DraftError);
  assert.throws(() => draftInput({ category: '조각장', date: '2월 6일', startTime: '14:00' }, snap), DraftError);
  assert.throws(() => draftInput({ category: '조각장', date: '2027-02-06', startTime: '14:00' }, null), DraftError);
});

test('표의 줄을 스냅숏으로 바꾼다: 종목 항목이 공통 항목보다 앞, 계산에 쓸 칸이 없는 사례는 뺀다', () => {
  const s = toSnapshot({
    oneday_templates: [{ id: 'ot-mopiljang-1', item_id: 'mopiljang', title: '붓', product: '붓 1자루', tools_method: '빗는다 / 묶는다', sort_order: 1 }],
    oneday_template_steps: [{ template_id: 'ot-mopiljang-1', step_no: 2, stage: '실습', content: '묶기', minutes: null, minutes_text: '15~20' },
      { template_id: 'ot-mopiljang-1', step_no: 1, stage: '도입', content: '설명', minutes: 10, minutes_text: null }],
    oneday_template_notes: [{ id: 'on-1', template_id: 'ot-mopiljang-1', kind: 'host_supply', body: '붓털', needs_holder_check: false, sort_order: 1 }],
    oneday_costs: [{ id: 'oc-1', item_id: null, template_id: null, scope: 'per_person', name: '보험', amount: 1000 },
      { id: 'oc-2', item_id: 'mopiljang', template_id: 'ot-mopiljang-1', scope: 'per_person', name: '재료', amount: 10000 },
      { id: 'oc-3', item_id: 'jogakjang', template_id: 'ot-jogakjang-1', scope: 'per_person', name: '은', amount: 12700 }],
    artisans: [{ item_id: 'mopiljang', name: '이인훈', role_title: '보유자', is_holder: true, on_site: true, sort_order: 1 }],
    holder_quotes: [], oneday_settings: [{ key: 'pg_fee_rate', value: 3 }],
    ref_benchmarks: [
      { id: 'b-1', name: '가', item_id: 'mopiljang', tier: 'B', duration_min: 60, capacity: 8, price_min: 20000, price_max: 30000, use_for: ['duration', 'price'] },
      { id: 'b-2', name: '나', item_id: 'mopiljang', tier: 'B', duration_min: 90, use_for: [] },
    ],
    policies: [{ id: 'refund_class', screen_text: '시작 전 전액 환불' }],
  }, { source: '시험', pulledAt: '2026-12-13' });
  const m = s.items.모필장;
  assert.deepEqual(m.template.toolsAndMethods, ['빗는다', '묶는다']);
  assert.deepEqual(m.steps.map((x) => x.minutes), ['10', '15~20']);
  assert.deepEqual(m.costs.perPerson.map((c) => c.item), ['재료', '보험']);
  assert.equal(s.cases.모필장.cases.length, 1);
  assert.deepEqual(s.cases.모필장.cases[0].use, ['minutes', 'fee']);
  assert.equal(s.cases.모필장.cases[0].fee, 25000);
  assert.equal(s.settings.pg_fee_rate, 3);
  assert.equal(s.refundPolicy.text, '시작 전 전액 환불');
});
