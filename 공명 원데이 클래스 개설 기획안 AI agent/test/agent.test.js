import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  validateInput, validateOutput, parseOutput, buildMessages,
  renderMarkdown, renderHtml, createClassPlan, InputError, OutputError,
} from '../src/index.js';
import { deriveMoney } from '../src/facts.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), 'utf8'));
const input = () => read('input.example.json');
const output = () => read('output.example.json');

// ── 입력 검사 ────────────────────────────────────────────

test('예시 입력은 검사를 통과한다', () => {
  assert.deepEqual(validateInput(input()), { ok: true, errors: [] });
});

test('필수 항목이 빠지면 어떤 항목인지 알려 준다', () => {
  const bad = input();
  delete bad.schedule.date;
  bad.fee = {};
  bad.class.maxPeople = undefined;
  const { ok, errors } = validateInput(bad);
  assert.equal(ok, false);
  const paths = errors.map((e) => e.path);
  for (const p of ['schedule.date', 'fee.amount', 'fee.materialsIncluded', 'class.maxPeople']) {
    assert.ok(paths.includes(p), `${p} 누락을 잡아야 함`);
  }
  assert.match(errors.find((e) => e.path === 'schedule.date').message, /날짜/);
});

test('빈 문자열과 공백만 있는 값은 미입력으로 본다', () => {
  const bad = input();
  bad.place.name = '   ';
  bad.recruit.refundPolicy = '';
  const paths = validateInput(bad).errors.map((e) => e.path);
  assert.deepEqual(paths.sort(), ['place.name', 'recruit.refundPolicy']);
});

test('참가비 0원과 참가자 준비물 없음([])은 입력된 것으로 본다', () => {
  const ok = input();
  ok.fee.amount = 0;
  ok.materials.broughtByParticipant = [];
  assert.equal(validateInput(ok).ok, true);
});

test('선택 항목은 없어도 통과한다', () => {
  const ok = input();
  delete ok.masterMessage;
  delete ok.safetyNotes;
  delete ok.costs.targetProfit;
  delete ok.costs.profitShare;
  delete ok.heritage.masterTitle;
  assert.equal(validateInput(ok).ok, true);
});

test('앞뒤가 맞지 않는 값을 잡는다', () => {
  const bad = input();
  bad.schedule.endTime = '13:00';
  bad.class.maxPeople = 2;
  bad.recruit.deadline = '2027-01-20';
  const paths = validateInput(bad).errors.map((e) => e.path).sort();
  assert.deepEqual(paths, ['class.maxPeople', 'recruit.deadline', 'schedule.endTime']);
});

test('형식이 틀린 날짜·시간과 달력에 없는 날을 잡는다', () => {
  const bad = input();
  bad.schedule.startTime = '2시';
  assert.ok(validateInput(bad).errors.some((e) => e.path === 'schedule.startTime'));
  const bad2 = input();
  bad2.schedule.date = '2027-02-30';
  assert.ok(validateInput(bad2).errors.some((e) => e.path === 'schedule.date'));
});

// ── AI 출력 검사 ─────────────────────────────────────────

test('예시 출력은 검사를 통과하고 경고가 없다', () => {
  assert.deepEqual(validateOutput(output(), input()), { ok: true, errors: [], warnings: [] });
});

test('코드 블록이나 설명이 붙은 답에서도 JSON을 꺼낸다', () => {
  const wrapped = `네, 작성했습니다.\n\`\`\`json\n${JSON.stringify(output())}\n\`\`\`\n감사합니다.`;
  assert.deepEqual(parseOutput(wrapped), output());
  assert.throws(() => parseOutput('JSON이 없는 답'), /JSON/);
});

test('시간표가 입력한 시간과 다르면 오류', () => {
  const bad = output();
  bad.timetable.at(-1).end = '17:00';
  const result = validateOutput(bad, input());
  assert.equal(result.ok, false);
  assert.match(result.errors.join(' '), /16:30/);
});

test('시간표에 빈 시간이 있으면 오류', () => {
  const bad = output();
  bad.timetable[2].start = '14:40';
  assert.match(validateOutput(bad, input()).errors.join(' '), /빈 시간/);
});

test('입력에 없는 사람을 진행자로 쓰면 오류', () => {
  const bad = output();
  bad.timetable[1].lead = '김보조';
  bad.roleSuggestions.push({ who: '이도우미', task: '사진 촬영' });
  const errors = validateOutput(bad, input()).errors.join(' ');
  assert.match(errors, /김보조/);
  assert.match(errors, /이도우미/);
});

test('규격에 없는 키, 빠진 키, 너무 긴 글은 오류', () => {
  const extra = { ...output(), price: '45,000원' };
  assert.equal(validateOutput(extra, input()).ok, false);
  const missing = output();
  delete missing.goals;
  assert.equal(validateOutput(missing, input()).ok, false);
  const long = output();
  long.oneLine = '가'.repeat(61);
  assert.equal(validateOutput(long, input()).ok, false);
});

test('입력에 없는 금액과 날짜를 쓰면 경고한다', () => {
  const sneaky = output();
  sneaky.differentiators[0] = '조기 신청 시 4만원으로 할인함';
  sneaky.needsCheck.push('1월 20일 추가 클래스 일정 확인 필요');
  const result = validateOutput(sneaky, input());
  assert.equal(result.ok, true);
  assert.equal(result.warnings.length, 2);
  assert.match(result.warnings[0], /4만원/);
  assert.match(result.warnings[1], /1월 20일/);
});

test('입력에 있는 금액과 날짜는 경고하지 않는다', () => {
  const fine = output();
  fine.needsCheck.push('참가비 45,000원에 다과가 포함되는지 확인 필요');
  fine.needsCheck.push('1월 13일 마감 후 최소 인원 미달 시 처리 확인 필요');
  assert.deepEqual(validateOutput(fine, input()).warnings, []);
});

// ── 양식 변환 ────────────────────────────────────────────

const HEADINGS = [
  '1. 클래스 개요', '2. 기획 의도와 목표', '3. 대상', '4. 일시·장소', '5. 진행 순서',
  '6. 준비물·재료·안전', '7. 참가비와 수익 구조', '8. 모집·운영', '9. 차별화 요소와 기대효과', '10. 확인 필요 항목',
];

test('기획안에 양식의 10개 항목이 순서대로 들어간다', () => {
  const md = renderMarkdown(input(), output());
  let cursor = -1;
  for (const h of HEADINGS) {
    const at = md.indexOf(`## ${h}`);
    assert.ok(at > cursor, `"${h}"가 순서대로 있어야 함`);
    cursor = at;
  }
});

test('사실 정보는 입력값에서 그대로 나온다', () => {
  const md = renderMarkdown(input(), output());
  for (const fact of [
    '2027년 1월 16일(토)', '14:00 ~ 16:30 (2시간 30분)', '공명 나무공방 (가상)',
    '45,000원 (재료비 포함)', '최소 4명 ~ 최대 8명', '2027년 1월 13일(수)',
    '15,000원', '100,000원', '130,000원',
  ]) {
    assert.ok(md.includes(fact), `"${fact}"가 있어야 함`);
  }
});

test('입력에 없던 선택 항목은 확인 필요에 자동으로 오른다', () => {
  const md = renderMarkdown(input(), output());
  assert.ok(md.includes('오시는 길 미입력'));
  assert.ok(md.includes('문의처 미입력'));
});

test('HTML은 특수문자를 안전하게 바꾼다', () => {
  const tricky = input();
  tricky.class.title = '<script>alert(1)</script> & 차받침';
  const html = renderHtml(tricky, output());
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

// ── 수익 구조 ────────────────────────────────────────────

test('비용 구조는 필수 입력이고, 이익 배분 비율의 합은 100이어야 한다', () => {
  const bad = input();
  delete bad.costs;
  assert.ok(validateInput(bad).errors.some((e) => e.path === 'costs'));
  const bad2 = input();
  delete bad2.costs.salesFeeRate;
  assert.ok(validateInput(bad2).errors.some((e) => e.path === 'costs.salesFeeRate'));
  const bad3 = input();
  bad3.costs.profitShare[0].rate = 50;
  assert.ok(validateInput(bad3).errors.some((e) => e.path === 'costs.profitShare'));
  const ok = input();
  ok.costs = { perPerson: [], fixed: [], salesFeeRate: 0 };
  assert.equal(validateInput(ok).ok, true);
});

test('수익 공식: 공헌이익, 손익분기 인원, 인원별 이익을 계산한다', () => {
  const m = deriveMoney(input());
  assert.equal(m.variablePerPerson, 16350);   // 재료비 15,000 + 수수료 45,000 × 3%
  assert.equal(m.marginPerPerson, 28650);     // 45,000 − 16,350
  assert.equal(m.fixedTotal, 130000);
  assert.equal(m.breakEvenPeople, 5);         // 130,000 ÷ 28,650 = 4.54 → 5명
  assert.equal(m.targetPeople, 8);            // (130,000 + 80,000) ÷ 28,650 = 7.33 → 8명
  assert.equal(m.atMin.profit, -15400);       // 28,650 × 4 − 130,000
  assert.equal(m.atMax.profit, 99200);        // 28,650 × 8 − 130,000
  assert.equal(m.verdict, 'aboveMin');
  assert.deepEqual(m.scenarios.map((s) => [s.people, s.label]), [[4, '최소 인원'], [5, '손익분기'], [8, '목표 달성·정원']]);
  assert.equal(Math.round(m.breakEvenFeeAtMin), 48969); // (130,000 ÷ 4 + 15,000) ÷ 0.97
  assert.deepEqual(m.shares.map((s) => [s.atMin, s.atMax]), [[null, 59520], [null, 39680]]);
});

test('수익 판단: 안전, 정원을 채워도 적자, 인원이 늘어도 적자를 구분한다', () => {
  const safe = input();
  safe.costs.fixed = [{ item: '다과', amount: 30000 }];
  assert.equal(deriveMoney(safe).verdict, 'safe');
  assert.equal(deriveMoney(safe).breakEvenPeople, 2);

  const over = input();
  over.costs.fixed = [{ item: '대관료', amount: 400000 }];
  assert.equal(deriveMoney(over).verdict, 'overCapacity');
  assert.match(renderMarkdown(over, output()), /정원\(8명\)을 채워도 170,800원 적자/);

  const never = input();
  never.costs.perPerson = [{ item: '재료비', amount: 50000 }];
  assert.equal(deriveMoney(never).breakEvenPeople, null);
  assert.equal(deriveMoney(never).verdict, 'never');

  const free = input();
  free.costs = { perPerson: [], fixed: [], salesFeeRate: 0 };
  assert.equal(deriveMoney(free).verdict, 'safe');
  assert.ok(renderMarkdown(free, output()).includes('## 7. 참가비와 수익 구조'));
});

test('기획안 7번에 공식과 계산값이 실리고, 적자 위험은 확인 필요에 오른다', () => {
  const md = renderMarkdown(input(), output());
  for (const text of [
    '회당 고정비 ÷ 1인당 공헌이익 (올림) | 5명', '28,650원', '63.7%',
    '| 4명 (최소 인원) | 180,000원 | 65,400원 | 130,000원 | -15,400원 | -8.6% |',
    '4명일 때 49,000원, 8명일 때 32,300원', '| 전승자 | 60% | 이익 없음 (배분 없음) | 59,520원 |',
    '수익 구조: 손익분기 인원은 5명임. 최소 인원(4명)으로 열면 15,400원 적자. 7번 확인 필요',
  ]) assert.ok(md.includes(text), `"${text}"가 있어야 함`);
});

test('AI 제안 부분에는 임시값 표시가 붙는다', () => {
  const md = renderMarkdown(input(), output());
  assert.ok(md.includes('## 5. 진행 순서 (AI 제안 · 임시값)'));
  assert.ok(md.includes('**당일 역할 분담 (AI 제안 · 임시값)**'));
  assert.match(md, /환기하고 진행함 \(AI 제안 · 임시값\)/);
  assert.match(md, /표기 안내: "AI 제안 · 임시값" 표시가 붙은 부분은 확정된 내용이 아님/);
  assert.match(md, /표시 부분\(5번 진행 순서, 6번 안전 주의사항 중 표시 항목, 8번 당일 역할 분담\)은 임시값임/);
  const html = renderHtml(input(), output());
  assert.ok(html.includes('<span class="tmp">AI 제안 · 임시값</span>'));
  assert.ok(html.includes('class="notice"'));
});

// ── 전체 흐름 ────────────────────────────────────────────

test('AI에게 보내는 메시지에 지침과 입력이 들어간다', () => {
  const { system, user } = buildMessages(input());
  assert.match(system, /입력에 없는 사실을 만들지 않는다/);
  assert.match(user, /내 손으로 짜는 나무 차받침/);
  assert.match(user, /총 150분/);
  assert.match(user, /최만석, 박정숙/);
});

test('입력 → 기획안까지 한 번에 돈다', async () => {
  const calls = [];
  const fakeLLM = async (req) => { calls.push(req); return JSON.stringify(output()); };
  const plan = await createClassPlan(input(), fakeLLM);
  assert.equal(calls.length, 1);
  assert.equal(plan.attempts, 1);
  assert.ok(plan.markdown.startsWith('# 원데이 클래스 개설 기획안'));
  assert.ok(plan.html.startsWith('<!DOCTYPE html>'));
  assert.deepEqual(plan.ai, output());
});

test('필수 입력이 빠지면 AI를 부르지 않고 멈춘다', async () => {
  const bad = input();
  delete bad.fee.amount;
  let called = false;
  await assert.rejects(
    createClassPlan(bad, async () => { called = true; return '{}'; }),
    (error) => error instanceof InputError && error.errors[0].path === 'fee.amount',
  );
  assert.equal(called, false);
});

test('검사에서 걸리면 문제를 알려 주고 한 번 더 시킨다', async () => {
  const broken = output();
  broken.timetable.at(-1).end = '17:00';
  const replies = [JSON.stringify(broken), JSON.stringify(output())];
  const calls = [];
  const plan = await createClassPlan(input(), async (req) => {
    calls.push(structuredClone(req));
    return replies.shift();
  });
  assert.equal(plan.attempts, 2);
  assert.equal(calls[1].messages.length, 3);
  assert.match(calls[1].messages[2].content, /16:30/);
});

test('다시 시켜도 안 되면 오류로 끝낸다', async () => {
  await assert.rejects(
    createClassPlan(input(), async () => '죄송합니다, 작성할 수 없습니다.'),
    (error) => error instanceof OutputError,
  );
});
