/* 문항·배점을 바꾼 뒤 7개 결과가 고르게 나오는지 확인하는 도구
   실행: node tools/check-balance.js   (past-life-test 폴더에서)
   모든 응답 조합을 한 번씩 풀어 보고, 결과별 비율을 보여 줍니다. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'quiz-data.js'), 'utf8'), ctx);
const Q = ctx.window.QUIZ, ids = Object.keys(Q.types);
// 기본 점검: 보기의 종목 id 가 types 에 있는지
let bad = 0;
Q.questions.forEach((q, n) => q.o.forEach((o) => [o[1], o[2]].forEach((k) => { if (!Q.types[k]) { console.log(`Q${n + 1} "${o[0]}" 의 '${k}' 는 없는 종목 id`); bad++; } })));
if (bad) process.exit(1);
const sizes = Q.questions.map((q) => q.o.length), total = sizes.reduce((a, b) => a * b, 1);
const cnt = Object.fromEntries(ids.map((k) => [k, 0]));
for (let m = 0; m < total; m++) {
  let x = m; const a = sizes.map((s) => { const j = x % s; x = Math.floor(x / s); return j; });
  cnt[Q.score(a)]++;
}
const even = 100 / ids.length;
console.log(`응답 조합 ${total.toLocaleString()}가지 · 고르게 나뉘면 각 ${even.toFixed(1)}%\n`);
for (const k of ids) {
  const p = cnt[k] / total * 100, warn = Math.abs(p - even) > 3 ? '  ← 치우침 (±3%p 넘음)' : '';
  console.log(`${Q.types[k].craft.padEnd(4, '　')} ${p.toFixed(1).padStart(5)}%  ${'■'.repeat(Math.round(p))}${warn}`);
}
