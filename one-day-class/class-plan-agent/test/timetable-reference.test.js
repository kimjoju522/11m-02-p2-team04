import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyProposals, validateInput, buildMessages, renderMarkdown } from '../src/index.js';
import { stubLLM } from '../src/preview-llm.js';

const seed = JSON.parse(readFileSync(new URL('../examples/seeds/조각장.seed.json', import.meta.url), 'utf8'));

test('진행 순서 참고가 입력 검사를 통과한다', () => {
  const { input } = applyProposals(seed);
  assert.equal(validateInput(input).ok, true);
});

test('단계 이름이 허용된 5개가 아니면 입력 검사에서 걸린다', () => {
  const { input } = applyProposals(seed);
  input.class.timetableReference.steps[0].stage = '재단';
  assert.equal(validateInput(input).ok, false);
});

test('AI에게 보내는 메시지에 진행 순서 참고가 실린다', () => {
  const { input } = applyProposals(seed);
  const { user } = buildMessages(input);
  assert.match(user, /진행 순서 참고/);
  assert.match(user, /평평한 상태에서 각인/);
});

test('참고가 없으면 메시지에 진행 순서 참고가 없다', () => {
  const { input } = applyProposals(seed);
  delete input.class.timetableReference;
  assert.doesNotMatch(buildMessages(input).user, /진행 순서 참고/);
});

test('기획안 5번에 시간 배분 근거가 붙는다', async () => {
  const { input } = applyProposals(seed);
  const ai = await stubLLM(input)();
  assert.match(renderMarkdown(input, ai), /시간 배분 근거/);
});

test('10번 확인 필요 항목이 묶음으로 나오고 확인 질문이 그대로 실린다', async (t) => {
  process.env.SHOW_MARKS = '1';   // 10번 제안값 근거는 SHOW_MARKS=1일 때만 나온다
  t.after(() => { delete process.env.SHOW_MARKS; });
  const { input, proposals } = applyProposals(seed);
  const ai = await stubLLM(input)();
  const md = renderMarkdown(input, ai, [], proposals);
  assert.match(md, /사람에게 확인할 질문/);
  assert.match(md, /은 종류: 925인지 순은 999인지/);
  assert.match(md, /사례에서 뽑은 제안값/);
});

test('차별화·기대효과 참고가 메시지와 9번 근거에 실린다', async () => {
  const { input } = applyProposals(seed);
  assert.match(buildMessages(input).user, /차별화·기대효과 참고/);
  const ai = await stubLLM(input)();
  assert.match(renderMarkdown(input, ai), /기대효과는 모두 추정이며 일반화하지 않음/);
});

test('AI가 사람 확인 질문을 바꿔 적은 항목은 걸러 내고 새 항목은 남긴다', async () => {
  const { overlapsAny } = await import('../src/render.js');
  const q = seed.checkQuestions;
  assert.ok(overlapsAny('은 종류 확인 필요', q));
  assert.ok(overlapsAny('반지 1개에 쓰는 은의 무게와 판재 규격 확인 필요', q));
  assert.ok(overlapsAny('교육관 조각장 체험의 시작·종료 시각과 정원 확인 필요', q));
  assert.ok(!overlapsAny('주차 가능 여부와 대중교통 안내 확인 필요', q));
});
