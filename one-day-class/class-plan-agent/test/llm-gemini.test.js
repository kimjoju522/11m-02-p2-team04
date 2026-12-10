import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGeminiCaller, LLMError, FREE_MODELS } from '../src/llm-gemini.js';
import { createClassPlan } from '../src/index.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), 'utf8'));

/** 실제 Gemini 대신 쓰는 가짜. 모델별로 정해 둔 대로 답하거나 오류를 낸다. */
function fakeClient(behavior) {
  const calls = [];
  return {
    calls,
    interactions: {
      async create(params) {
        calls.push(params);
        const result = behavior[params.model];
        if (result instanceof Error) throw result;
        if (result === undefined) throw Object.assign(new Error('model not found'), { status: 404 });
        return { output_text: result, usage: { total_input_tokens: 100, total_output_tokens: 50 } };
      },
    },
  };
}
const apiError = (status, message = 'error') => Object.assign(new Error(message), { status });
const request = { system: '지침', messages: [{ role: 'user', content: '요청' }] };

test('무료 모델 목록은 성능이 좋은 순서다', () => {
  assert.deepEqual(FREE_MODELS, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite']);
});

test('첫 모델이 답하면 그 모델만 부른다', async () => {
  const client = fakeClient({ 'gemini-4-hydrogen': '답' });
  const usages = [];
  const call = createGeminiCaller({ client, models: FREE_MODELS, onUsage: (u) => usages.push(u) });
  assert.equal(await call(request), '답');
  assert.equal(client.calls.length, 1);
  assert.equal(client.calls[0].system_instruction, '지침');
  assert.equal(client.calls[0].input, '요청');
  assert.equal(client.calls[0].store, false);
  assert.deepEqual(usages, [{ model: 'gemini-4-hydrogen', inputTokens: 100, outputTokens: 50 }]);
});

test('무료 사용량이 끝나면(429) 다음 모델로 넘어간다', async () => {
  const client = fakeClient({
    'gemini-4-hydrogen': apiError(429, 'RESOURCE_EXHAUSTED'),
    'gemini-3.8-flash': apiError(429),
    'gemini-3.6-flash': '세 번째 모델의 답',
  });
  const hops = [];
  const call = createGeminiCaller({ client, models: FREE_MODELS, onFallback: (e) => hops.push(e) });
  assert.equal(await call(request), '세 번째 모델의 답');
  assert.deepEqual(client.calls.map((c) => c.model), ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash']);
  assert.deepEqual(hops, [
    { from: 'gemini-4-hydrogen', to: 'gemini-3.8-flash', reason: 'quota' },
    { from: 'gemini-3.8-flash', to: 'gemini-3.6-flash', reason: 'quota' },
  ]);
});

test('사용량이 끝난 모델은 다음 호출에서 건너뛴다', async () => {
  const client = fakeClient({ 'gemini-4-hydrogen': apiError(429), 'gemini-3.8-flash': '답' });
  const call = createGeminiCaller({ client, models: FREE_MODELS });
  await call(request);
  await call(request);
  assert.deepEqual(client.calls.map((c) => c.model), ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.8-flash']);
});

test('이 키로 쓸 수 없는 모델(404)과 일시 장애(503)도 다음 모델로 넘어간다', async () => {
  const client = fakeClient({ a: apiError(404), b: apiError(503), c: '답' });
  const call = createGeminiCaller({ client, models: ['a', 'b', 'c'] });
  assert.equal(await call(request), '답');
});

test('모든 모델이 안 되면 이유를 담아 오류를 낸다', async () => {
  const client = fakeClient({ a: apiError(429), b: apiError(429) });
  const call = createGeminiCaller({ client, models: ['a', 'b'] });
  await assert.rejects(call(request), (e) => e instanceof LLMError && /a: 무료 사용량 끝, b: 무료 사용량 끝/.test(e.message));
});

test('API 키가 틀리면 다음 모델로 넘어가지 않고 바로 알려 준다', async () => {
  const client = fakeClient({ a: apiError(400, 'API key not valid. Please pass a valid API key.'), b: '답' });
  const call = createGeminiCaller({ client, models: ['a', 'b'] });
  await assert.rejects(call(request), (e) => e instanceof LLMError && /GEMINI_API_KEY/.test(e.message));
  assert.equal(client.calls.length, 1);
});

test('다시 시킬 때는 이전 답과 고칠 점을 한 글로 이어 보낸다', async () => {
  const client = fakeClient({ a: '답' });
  const call = createGeminiCaller({ client, models: ['a'] });
  await call({ system: '지침', messages: [
    { role: 'user', content: '요청' },
    { role: 'assistant', content: '이전 답' },
    { role: 'user', content: '고칠 점' },
  ] });
  const { input } = client.calls[0];
  assert.ok(input.indexOf('요청') < input.indexOf('이전 답') && input.indexOf('이전 답') < input.indexOf('고칠 점'));
  assert.match(input, /네가 방금 출력한 것/);
});

test('Gemini 연결로 입력부터 기획안까지 돈다 (가짜 Gemini)', async () => {
  const client = fakeClient({
    'gemini-4-hydrogen': apiError(429),
    'gemini-3.8-flash': JSON.stringify(read('output.example.json')),
  });
  const call = createGeminiCaller({ client, models: FREE_MODELS });
  const plan = await createClassPlan(read('input.example.json'), call);
  assert.ok(plan.markdown.includes('## 10. 확인 필요 항목'));
  assert.equal(plan.attempts, 1);
});
