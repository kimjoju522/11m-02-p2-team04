// 웹 화면 서버. 의존 패키지 없이 돈다.
//   node scripts/serve.mjs   → http://localhost:5173
// GEMINI_API_KEY(.env)가 있으면 실제 AI로, 없으면 임시 문구로 기획안을 만든다. 키는 서버에서만 쓴다.
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClassPlan, applyProposals, InputError, OutputError } from '../src/index.js';
import { stubLLM } from '../src/preview-llm.js';

const root = fileURLToPath(new URL('..', import.meta.url));
if (existsSync(resolve(root, '.env'))) process.loadEnvFile(resolve(root, '.env'));
const PORT = Number(process.env.PORT ?? 5173);

let gemini = null;
if (process.env.GEMINI_API_KEY?.trim()) {
  try {
    const { createGeminiCaller } = await import('../src/llm-gemini.js');
    gemini = createGeminiCaller({});
  } catch (error) {
    console.warn(`Gemini를 불러오지 못해 임시 문구 모드로 돕니다: ${error.message}`);
  }
}
const mode = gemini ? 'gemini' : 'preview';

const seeds = () => Object.fromEntries(
  readdirSync(resolve(root, 'examples/seeds')).filter((f) => f.endsWith('.seed.json'))
    .map((f) => [f.replace('.seed.json', ''), JSON.parse(readFileSync(resolve(root, 'examples/seeds', f), 'utf8'))]),
);

const send = (res, status, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(status, { 'Content-Type': type });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};
const readBody = (req) => new Promise((ok, fail) => {
  let data = '';
  req.on('data', (c) => { data += c; if (data.length > 1e6) fail(new Error('too large')); });
  req.on('end', () => ok(data));
});

createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/') return send(res, 200, readFileSync(resolve(root, 'web/index.html'), 'utf8'), 'text/html; charset=utf-8');
    if (req.method === 'GET' && req.url === '/api/seeds') return send(res, 200, { mode, seeds: seeds() });
    if (req.method === 'POST' && req.url === '/api/plan') {
      const seed = JSON.parse(await readBody(req));
      const { input, proposals } = applyProposals(seed);
      try {
        const plan = await createClassPlan(input, gemini ?? stubLLM(input), { proposals });
        return send(res, 200, { mode, html: plan.html, warnings: plan.warnings, proposals });
      } catch (error) {
        if (error instanceof InputError) return send(res, 400, { errors: error.errors.map((e) => e.message) });
        if (error instanceof OutputError) return send(res, 502, { errors: error.errors });
        throw error;
      }
    }
    send(res, 404, { error: 'not found' });
  } catch (error) {
    send(res, 500, { errors: [error.message] });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}  (${mode === 'gemini' ? '실제 AI' : '임시 문구 모드: AI 칸은 미리보기 문구'})`));
