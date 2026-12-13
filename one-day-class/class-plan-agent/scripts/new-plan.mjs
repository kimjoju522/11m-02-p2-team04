// 종목·날짜·시작 시간만 넣고, 나머지 칸은 DB 참고 자료(reference/db-snapshot.json)로 채워 기획안을 만든다.
//   npm run new -- 조각장 2027-01-17 14:00            → 입력 초안을 만들고 AI로 기획안까지
//   npm run new -- 조각장 2027-01-17 14:00 무료       → 무료(보조금) 클래스
//   npm run new -- 조각장 2027-01-17 14:00 --draft    → 입력 초안만 저장(AI를 부르지 않음). 고친 뒤 npm run plan -- 그파일
// 결과는 output/ 폴더에 저장된다. DB 참고 자료는 npm run pull-db 로 가져온다.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClassPlan, InputError, OutputError } from '../src/index.js';
import { draftInput, loadSnapshot, DraftError } from '../src/draft-input.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const draftOnly = args.includes('--draft');
const [category, date, startTime, kind] = args.filter((a) => !a.startsWith('--'));
if (!category || !date || !startTime) {
  console.error('사용법: npm run new -- 종목 날짜 시작시간 [무료] [--draft]');
  console.error('  예: npm run new -- 조각장 2027-01-17 14:00');
  process.exit(1);
}

const snap = loadSnapshot();
let draft;
try {
  draft = draftInput({ category, date, startTime, paid: kind !== '무료' }, snap);
} catch (error) {
  if (error instanceof DraftError) { console.error(error.message); process.exit(1); }
  throw error;
}
const { input, proposals, filled, warnings } = draft;

const outDir = resolve(root, 'output');
mkdirSync(outDir, { recursive: true });
const name = `${category}-${date}`;
writeFileSync(resolve(outDir, `${name}-입력초안.json`), `${JSON.stringify(input, null, 2)}\n`);
console.log(`DB 참고 자료: ${snap._about.source} (${snap._about.pulledAt})`);
console.log(`입력 초안: output/${name}-입력초안.json`);
for (const p of proposals) console.log(`  제안: ${p.label} ${p.text}`);
console.log(`  채운 칸 ${filled.length}개 (DB 조사값 ${filled.filter((f) => f.from === 'DB 조사값').length}, 팀 공통 설정 ${filled.filter((f) => f.from === '팀 공통 설정').length}, 그 밖 ${filled.filter((f) => !['DB 조사값', '팀 공통 설정'].includes(f.from)).length})`);
for (const w of warnings) console.log(`  경고: ${w}`);
if (draftOnly) process.exit(0);

const envFile = resolve(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);
if (!process.env.GEMINI_API_KEY?.trim()) {
  console.error(`API 키가 없습니다. ${envFile} 에 GEMINI_API_KEY= 를 넣어 주세요. (입력 초안은 저장됨)`);
  process.exit(1);
}
const { createGeminiCaller, LLMError } = await import('../src/llm-gemini.js');
const callLLM = createGeminiCaller({
  onFallback: ({ from, to }) => console.log(`  ${from}: 응답하지 않아 ${to ?? '다음 모델 없음'}(으)로 넘어갑니다.`),
});

console.log('AI가 기획안을 작성하는 중입니다...');
try {
  const plan = await createClassPlan(input, callLLM, { proposals });
  writeFileSync(resolve(outDir, `${name}-기획안.md`), plan.markdown);
  writeFileSync(resolve(outDir, `${name}-기획안.html`), plan.html);
  writeFileSync(resolve(outDir, `${name}-ai출력.json`), `${JSON.stringify(plan.ai, null, 2)}\n`);
  console.log(`\n완료: output/${name}-기획안.html (.md, AI 출력 .json도 함께 저장)`);
  if (plan.warnings.length) for (const w of plan.warnings) console.log(`  경고: ${w}`);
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
