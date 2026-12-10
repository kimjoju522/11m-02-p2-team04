// 실제 AI를 불러 기획안을 만든다.
//   npm run plan                              → 예시 입력으로 실행
//   npm run plan -- 내입력.json                → 내 입력 파일로 실행
// 결과는 output/ 폴더에 저장된다.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClassPlan, applyProposals, InputError, OutputError } from '../src/index.js';
import { createGeminiCaller, LLMError } from '../src/llm-gemini.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const envFile = resolve(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

if (!process.env.GEMINI_API_KEY?.trim()) {
  console.error('API 키가 없습니다.');
  console.error(`  ${envFile} 파일을 열어 GEMINI_API_KEY= 뒤에 키를 붙여 넣고 저장해 주세요.`);
  process.exit(1);
}

const inputPath = resolve(process.argv[2] ?? resolve(root, 'examples/input.example.json'));
let input;
try {
  input = JSON.parse(readFileSync(inputPath, 'utf8'));
} catch (error) {
  console.error(`입력 파일을 읽지 못했습니다: ${inputPath}\n  ${error.message}`);
  process.exit(1);
}

// seed에서 비어 있는 시간·정원·참가비는 사례 기준으로 채운다(채운 칸은 기획안에 표시됨)
const applied = applyProposals(input);
input = applied.input;
for (const p of applied.proposals) console.log(`  사례 기준 제안: ${p.label} ${p.text}`);

const usages = [];
const callLLM = createGeminiCaller({
  onUsage: (u) => usages.push(u),
  onFallback: ({ from, to, reason }) => {
    const why = { quota: '무료 사용량이 끝나', unavailable: '이 키로 쓸 수 없어', overloaded: '지금 수요가 많아 응답하지 않아' }[reason];
    console.log(`  ${from}: ${why} ${to ? `${to}(으)로 넘어갑니다.` : '더 넘어갈 모델이 없습니다.'}`);
  },
});

console.log(`입력: ${inputPath}`);
console.log('AI가 기획안을 작성하는 중입니다...');

try {
  const plan = await createClassPlan(input, callLLM, { proposals: applied.proposals });

  const outDir = resolve(root, 'output');
  mkdirSync(outDir, { recursive: true });
  const name = basename(inputPath).replace(/\.json$/i, '').replace(/\.example$/i, '');
  writeFileSync(resolve(outDir, `${name}-기획안.md`), plan.markdown);
  writeFileSync(resolve(outDir, `${name}-기획안.html`), plan.html);
  writeFileSync(resolve(outDir, `${name}-ai출력.json`), `${JSON.stringify(plan.ai, null, 2)}\n`);

  const total = (key) => usages.reduce((sum, u) => sum + (u[key] ?? 0), 0);
  console.log(`\n완료: output/${name}-기획안.html (.md, AI 출력 .json도 함께 저장)`);
  console.log(`  AI 호출 ${plan.attempts}회 · 모델 ${usages.at(-1)?.model} · 입력 ${total('inputTokens')} 토큰 · 출력 ${total('outputTokens')} 토큰`);
  if (plan.warnings.length) {
    console.log(`  경고 ${plan.warnings.length}건 (기획안 10번 "확인 필요"에 실려 있음):`);
    for (const w of plan.warnings) console.log(`    - ${w}`);
  }
} catch (error) {
  if (error instanceof InputError) {
    console.error('\n입력이 완성되지 않아 AI를 부르지 않았습니다:');
    for (const e of error.errors) console.error(`  - ${e.message}`);
  } else if (error instanceof OutputError) {
    console.error('\nAI 출력이 다시 시도해도 검사를 통과하지 못했습니다:');
    for (const e of error.errors) console.error(`  - ${e}`);
  } else if (error instanceof LLMError) {
    console.error(`\n${error.message}`);
  } else {
    throw error;
  }
  process.exit(1);
}
