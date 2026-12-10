// Gemini 없이 7종 기획안 양식을 눈으로 보는 미리보기.
// AI가 쓰는 칸은 입력에서 뽑은 임시 문구로 채운다. 실제 AI 문장이 아니다.
//   node scripts/preview.mjs  → output/미리보기/ 에 종목별 html과 index.html 저장
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createClassPlan, applyProposals } from '../src/index.js';
import { stubLLM } from '../src/preview-llm.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = `${root}output/미리보기`;
mkdirSync(outDir, { recursive: true });
const links = [];
for (const f of readdirSync(`${root}examples/seeds`).filter((x) => x.endsWith('.seed.json'))) {
  const name = f.replace('.seed.json', '');
  const { input, proposals } = applyProposals(JSON.parse(readFileSync(`${root}examples/seeds/${f}`, 'utf8')));
  const plan = await createClassPlan(input, stubLLM(input), { proposals });
  writeFileSync(`${outDir}/${name}-기획안.html`, plan.html);
  links.push(`<li><a href="${name}-기획안.html">${name}</a></li>`);
}
writeFileSync(`${outDir}/index.html`, `<!doctype html><meta charset="utf-8"><title>7종 기획안 미리보기</title><h1>7종 기획안 미리보기</h1><p>AI 칸은 임시 문구입니다.</p><ul>${links.join('')}</ul>`);
console.log(`미리보기 ${links.length}개 저장: ${outDir}`);
