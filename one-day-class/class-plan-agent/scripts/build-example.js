// 예시 입력과 예시 AI 출력으로 기획안 문서를 만들어 examples/에 저장한다.
// 실제 AI를 부르지 않는다. 예시 출력(output.example.json)을 AI의 답으로 쓴다.

import { readFileSync, writeFileSync } from 'node:fs';
import { createClassPlan } from '../src/index.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), 'utf8'));
const input = read('input.example.json');
const exampleOutput = read('output.example.json');

const fakeLLM = async () => JSON.stringify(exampleOutput);
const plan = await createClassPlan(input, fakeLLM);

writeFileSync(new URL('../examples/예시-기획안.md', import.meta.url), plan.markdown);
writeFileSync(new URL('../examples/예시-기획안.html', import.meta.url), plan.html);
console.log(`예시 기획안을 만들었습니다. (시도 ${plan.attempts}회, 경고 ${plan.warnings.length}건)`);
