// data/goods·hand7·classes의 *_공개데이터.md, data/reference의 참고 자료 md(원본)에서 seed.sql을 만든다.
// 사용: 저장소 맨 위(gongmyeong/)에서  node data/tools/gen-seed.mjs
// md의 `항목 | 저장 위치 | 상태 | 값` 표와 `(\`칸\`, 목록|글)` 소제목을 읽는다. seed.sql은 직접 고치지 말고 md를 고친 뒤 다시 실행한다.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..');

// 굿즈 상품명 앞부분 → [products.id, item_id] (승희님 app/user/data.js의 id)
const PRODUCT_ID = { 살빛: ['window-lamp', 'changhojang'], 새김: ['cardcase', 'jogakjang'], 하향주: ['hahyang-set', 'hahyangju'], 둥: ['drum-speaker', 'daegojang'] };

const sq = (s) => (s === undefined || s === null || s === '' ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const jstr = (s) => `"${String(s ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const jobj = (o) => '{' + Object.keys(o).sort().map((k) => `${jstr(k)}:${jstr(o[k])}`).join(',') + '}';
const jarr = (rows) => '[' + rows.map(jobj).join(',') + ']';
const cells = (l) => {
  const parts = l.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(/\s*\|\s*/);
  while (parts.length && parts[parts.length - 1] === '') parts.pop();
  return parts;
};
const stripMd = (s) => s.replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1').replace(/\*\*/g, '');
const mdLink = (s) => { const m = s.match(/\[([^\]]*)\]\(([^)]*)\)/); return m ? [m[1], m[2]] : [s, s]; };
const num = (s) => { if (s === undefined || /없음/.test(s)) return undefined; const m = s.replace(/,/g, '').match(/(\d+)/); return m ? m[1] : undefined; };
// split(sep, n): 마지막 조각에 나머지를 남긴다
const splitN = (s, sep, n) => { const p = s.split(sep); return n > 1 && p.length > n ? [...p.slice(0, n - 1), p.slice(n - 1).join(sep)] : p; };
const readLines = (f) => readFileSync(f, 'utf8').split('\n').map((l) => l.replace(/\r$/, ''));

function goods(file, name) {
  const L = readLines(file);
  const v = {}; const specs = {}; const notice = [];
  for (let i = 0; i < L.length; i++) {
    const l = L[i];
    let m = l.match(/^###.*\(`([a-z_]+)`, (목록|글)\)/);
    if (m) {
      const [, fld, t] = m;
      let j = i + 1;
      if (t === '글') { while (L[j] === '') j++; v[fld] = L[j]; continue; }
      while (!/^\|/.test(L[j])) j++;
      const h = cells(L[j]); j += 2; const rows = [];
      while (j < L.length && /^\|/.test(L[j])) { const c = cells(L[j]); const o = {}; h.forEach((k, x) => { o[k] = c[x] === undefined ? undefined : stripMd(c[x]); }); rows.push(o); j++; }
      // 옵션: 빈 칸·'-' 칸은 키를 빼야 DB(fill_order)가 '입력'·'안내' 없는 구성으로 본다
      if (fld === 'options') rows.forEach((o) => Object.keys(o).forEach((k) => { if (o[k] === undefined || o[k] === '' || o[k] === '-') delete o[k]; }));
      v[fld] = jarr(rows); continue;
    }
    m = l.match(/^\|[^|]*\| `products\.([^|]*)\| (기존|제안) \| (.*) \|$/);
    if (m) {
      const [, locs, , val] = m;
      const sm = locs.match(/^specs` · (.*?)\s*$/);
      if (sm) { specs[sm[1]] = stripMd(val); continue; }
      const cols = [...new Set([locs.match(/^([a-z_]+)/)[1], ...[...locs.matchAll(/([a-z_]+)`/g)].map((x) => x[1])])];
      const parts = cols.length > 1 ? splitN(val, ' · ', cols.length) : [val];
      cols.forEach((c, x) => { v[c] = parts[x]; });
      continue;
    }
    if (l === '```' && /notice/.test(L[i - 2] ?? '')) { let j = i + 1; while (L[j] !== '```') notice.push(L[j++]); i = j; }
  }
  const [id, item] = PRODUCT_ID[name.replace(/_.*/, '')];
  // 이미지: 백틱으로 쓴 웹 경로(goods/…)가 있으면 그것만, 없으면 링크 경로
  const webImgs = [...(v.images ?? '').matchAll(/`(goods\/[^`]+)`/g)].map((x) => x[1]);
  const imgs = webImgs.length ? webImgs : [...(v.images ?? '').matchAll(/\]\(([^)]*)\)/g)].map((x) => x[1].replace(/^\.\.\/\.\.\//, ''));
  const ship = v.ship_type ?? ''; const days = ship.match(/\d+/g) ?? [];
  const w = v.weight_g ?? ''; const kg = w.match(/([\d.]+)\s*kg/);
  const pkg = (v.package_items ?? '').replace(/\([^)]*\)/g, '').replace(/\.\s.*/, '').split(',').map((x) => x.trim());
  const arr = (a) => `array[${a.map(sq).join(',')}]::text[]`;
  const c = {
    id: sq(id), item_id: sq(item), title: sq(v.title), description: sq(v.description),
    price: num(v.price) ?? 'null', list_price: num(v.list_price) ?? 'null', images: arr(imgs),
    subtitle: sq(v.subtitle), hook: sq(v.hook), product_type: sq(v.product_type),
    options: /^\[/.test(v.options ?? '') ? sq(v.options) + '::jsonb' : "'[]'", stock_limit: 'null', ship_fee: /무료/.test(v.ship_fee ?? '') ? 0 : (num(v.ship_fee) ?? 'null'),
    ship_type: sq(/주문/.test(ship) ? '주문 제작' : '재고'), lead_days: days.length ? days[days.length - 1] : 'null', size_image: 'null',
    maker_photo: sq((v.maker_photo ?? '').replace(/`/g, '') || undefined), maker_photo_credit: sq(v.maker_photo_credit),
    size: sq(v.size), weight_g: kg ? Math.trunc(kg[1] * 1000) : (num(w) ?? 'null'), materials: sq(v.materials),
    package_items: arr(pkg), care: sq(v.care), maker: sq(v.maker), origin_country: sq(v.origin_country),
    warranty: sq(v.warranty), shipping_info: sq(v.shipping_info), notice: arr(notice), specs: sq(jobj(specs)) + '::jsonb',
  };
  for (const t of ['intro_scene', 'story_tradition', 'story_maker']) c[t] = sq(v[t]);
  for (const t of ['motifs', 'selling_points', 'process_steps', 'use_scenes', 'recommend_for', 'faq', 'product_details', 'install_steps', 'box_contents']) c[t] = sq(v[t] ?? '[]') + '::jsonb';
  const k = Object.keys(c).sort();
  return `insert into public.products (${k.join(', ')})\nvalues (\n  ${k.map((x) => c[x]).join(',\n  ')}\n)\non conflict (id) do update set\n  ${k.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`).join(',\n  ')};\n`;
}

// 종목 기본 정보 — baseline heritage_items의 기본 칸. 값은 research/손_7종목_상세_조사.md 1장 종목 표(원문 확인),
// 순서는 승희님 app/user/data.js. 조각장 수성구·소목장 동구는 대구시 고시 2026-160 참고 2의 전승지(12-13).
const BASE = {
  jogakjang:     { name: '조각장', level: 'national', national_no: 35, daegu_no: null, designated_year: 1970, district: '수성구',     sort_order: 1 },
  somokjang:     { name: '소목장', level: 'national', national_no: 55, daegu_no: null, designated_year: 1975, district: '동구',     sort_order: 2 },
  changhojang:   { name: '창호장', level: 'daegu', national_no: null, daegu_no: 17, designated_year: 2012, district: '동구',   sort_order: 3 },
  dancheongjang: { name: '단청장', level: 'daegu', national_no: null, daegu_no: 14, designated_year: 1999, district: '중구',   sort_order: 4 },
  daegojang:     { name: '대고장', level: 'daegu', national_no: null, daegu_no: 12, designated_year: 1996, district: '북구',   sort_order: 5 },
  mopiljang:     { name: '모필장', level: 'daegu', national_no: null, daegu_no: 15, designated_year: 2004, district: '달서구', sort_order: 6 },
  hahyangju:     { name: '하향주', level: 'daegu', national_no: null, daegu_no: 11, designated_year: 1996, district: '달성군', sort_order: 7 },
};
const sqNum = (x) => (x == null ? 'null' : String(x));



// 손 7종목 사실 표(챗봇용): research/손_7종목/<종목>.md의 '사실 표 (챗봇용)' 절과 부록 A를 읽는다.
const RESEARCH7 = join(DATA, '..', 'research', '손_7종목');
const codes = (s) => (s && s !== '-' ? (s.match(/S\d+/g) || []) : []);
const sqArr = (a) => `'{${a.join(',')}}'`;
function hand7Facts(id, name) {
  const L = readLines(join(RESEARCH7, `${name}.md`));
  const a = L.findIndex((l) => /^## 사실 표/.test(l)); if (a < 0) throw new Error(`${name}: 사실 표 절 없음`);
  let b = L.findIndex((l, i) => i > a && /^## /.test(l));
  const facts = []; const quotes = []; let mode = 'fact';
  for (const l of L.slice(a + 1, b)) {
    const r = l.match(/^\*\*(계산 규칙|과정 순서):\*\*\s*(.*)/);
    if (r) { facts.push(['규칙', r[1], r[2], null, []]); continue; }
    if (/^\*\*본인 말\*\*/.test(l)) { mode = 'quote'; continue; }
    if (/^\*\*/.test(l)) { mode = 'other'; continue; }
    if (!/^\|/.test(l)) continue;
    const c = cells(l); if (/^-+$/.test(c[0]) || c[0] === '분류' || c[0] === '주제') continue;
    if (mode === 'fact') { if (c.length !== 5) throw new Error(`${name} 사실 표 칸 수 ${c.length}: ${l}`); facts.push([c[0], c[1], stripMd(c[2]), c[3] === '-' ? null : c[3], codes(c[4])]); }
    else if (mode === 'quote') { if (c.length < 2) continue; quotes.push([c[0], c[1], c[2] && c[2] !== '-' ? c[2] : null, codes(c[3])]); }
  }
  const src = [];
  const sa = L.findIndex((l) => /^## 부록 A/.test(l));
  for (const l of L.slice(sa + 1)) { if (/^## /.test(l)) break; const c = cells(l); if (/^S\d+$/.test(c[0] || '')) src.push([c[0], stripMd(c[1]), c[2], c[3]]); }
  let out = `delete from public.heritage_facts where item_id = ${sq(id)};\ndelete from public.heritage_quotes where item_id = ${sq(id)};\ndelete from public.heritage_sources where item_id = ${sq(id)};\n`;
  src.forEach(([c, t, bs, u]) => { out += `insert into public.heritage_sources (item_id, code, title, basis, url) values (${sq(id)}, ${sq(c)}, ${sq(t)}, ${sq(bs)}, ${sq(u)});\n`; });
  facts.forEach(([cat, lb, v, as, cs], i) => { out += `insert into public.heritage_facts (item_id, seq, category, label, value, as_of, source_codes) values (${sq(id)}, ${i + 1}, ${sq(cat)}, ${sq(lb)}, ${sq(v)}, ${sq(as)}, ${sqArr(cs)});\n`; });
  quotes.forEach(([t, q, at, cs], i) => { out += `insert into public.heritage_quotes (item_id, seq, topic, quote, said_at, source_codes) values (${sq(id)}, ${i + 1}, ${sq(t)}, ${sq(q)}, ${sq(at)}, ${sqArr(cs)});\n`; });
  console.log(`  ${name}: 사실 ${facts.length} · 본인 말 ${quotes.length} · 출처 ${src.length}`);
  return out;
}

// 클래스 md: `### 이름 (\`id\`)` 아래 4열 표 하나 = classes 행 하나. 값 '-'는 null.
const CLASS_NUM = new Set(['duration_min', 'price', 'capacity', 'seed_count']);
function classes(file) {
  const L = readLines(file); const rows = []; let cur = null;
  for (const l of L) {
    if (/^### /.test(l)) { cur = {}; rows.push(cur); continue; }
    const m = cur && l.match(/^\|[^|]*\| `classes\.([a-z_]+)` \| (기존|제안) \| (.*) \|$/);
    if (m) cur[m[1]] = m[3] === '-' ? undefined : m[3];
  }
  return rows.map((r) => {
    const k = Object.keys(r).sort();
    const val = (c) => (CLASS_NUM.has(c) ? (num(r[c]) ?? 'null') : c === 'starts_at' && r[c] ? `${sq(r[c])}::timestamptz` : sq(r[c]));
    return `insert into public.classes (${k.join(', ')})\nvalues (${k.map(val).join(', ')})\non conflict (id) do update set\n  ${k.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`).join(',\n  ')};\n`;
  }).join('');
}

// 참고 자료 md: 머리줄 첫 칸이 id인 표 하나, 한 줄 = 한 행, 머리줄 = 칸 이름. 값 '-'는 null.
const REF_TABLE = { '가격_운영_참고값.md': 'ref_benchmarks', '사례.md': 'ref_cases' };
const REF_NUM = new Set(['price_min', 'price_max', 'duration_min', 'capacity', 'fee_rate']);
function reference(file, name) {
  const table = REF_TABLE[name]; if (!table) return '';
  const L = readLines(file); const i = L.findIndex((l) => /^\| id \|/.test(l));
  if (i < 0) return '';
  const h = cells(L[i]); const out = [];
  for (let j = i + 2; j < L.length && /^\|/.test(L[j]); j++) {
    const c = cells(L[j]);
    if (c.length !== h.length) throw new Error(`${name} ${j + 1}줄: 칸 ${c.length}개 (머리줄 ${h.length}개)`);
    const val = (k, x) => { const v = c[x] === '-' ? undefined : c[x];
      if (!REF_NUM.has(k)) return sq(v);
      if (v === undefined) return 'null';
      if (!/^\d+(\.\d+)?$/.test(v)) throw new Error(`${name} ${j + 1}줄 ${k}: 숫자가 아님 "${v}"`);
      return v; };
    out.push(`(${h.map(val).join(', ')})`);
  }
  return `insert into public.${table} (${h.join(', ')}) values\n${out.join(',\n')}\non conflict (id) do update set\n  ${h.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`).join(',\n  ')}, updated_at = now();\n`;
}

const HEAD = {
  goods: [
    '-- 굿즈샵 상품 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 승희님 products 테이블(migrations 20261210120000) + 이 폴더 schema.sql이 적용돼 있어야 한다.',
    '-- 상품 id는 승희님 data.js(window-lamp·cardcase·hahyang-set·drum-speaker)를 따른다. 있으면 덮어쓰고(on conflict) 없으면 새로 넣는다.',
    '-- 이미지 경로는 지금 저장소 경로. Storage 등에 올리면 그 경로로 바꾼다. 아직 supabase/migrations·seed에 넣지 않음.',
  ],
  hand7: [
    '-- 손 7종목 seed (Minji, 2026-12-12) — ① heritage_items 기본 행 7개(gen-seed.mjs의 BASE, summary는 새 행일 때만) ② 챗봇용 사실 표 heritage_facts·heritage_quotes·heritage_sources(research/손_7종목/<종목>.md의 사실 표 절·부록 A에서 자동 생성).',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 순서: 승희님 baseline + migrations(my_role) → data/hand7/schema.sql → 이 파일. 직접 고치지 말고 research 문서를 고친 뒤 다시 만든다. 아직 supabase/migrations·seed에 넣지 않음.',
  ],
  classes: [
    '-- 클래스 처음 값 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 baseline(classes 테이블) + hand7 seed(heritage_items 7종목 행) + 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict).',
    '-- 아직 supabase/migrations·seed에 넣지 않음.',
  ],
  reference: [
    '-- 에이전트 참고 자료(가격·운영 참고값, 참고 사례) seed 초안 (Minji, 2026-12-11) — md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict). 아직 supabase/migrations·seed에 넣지 않음.',
  ],
};

// hand7: 화면 상세 칸은 쓰지 않기로 함(12-12). classes가 기대는 heritage_items 7종목 기본 행만 넣는다.
{
  const cols = ['id', 'name', 'level', 'national_no', 'daegu_no', 'designated_year', 'district', 'sort_order', 'summary'];
  // summary는 baseline에서 not null이라 넣지만, 이미 있는 행의 summary(팀 사이트 문구)는 덮어쓰지 않는다. 값 = 사실 표 '한 줄 설명'.
  const oneLine = (name) => { const l = readLines(join(RESEARCH7, `${name}.md`)).find((x) => /^\| 기본 \| 한 줄 설명 \|/.test(x)); if (!l) throw new Error(`${name}: 한 줄 설명 없음`); return stripMd(cells(l)[2]); };
  let body = '';
  for (const [id, b] of Object.entries(BASE)) {
    const vals = [sq(id), sq(b.name), sq(b.level), sqNum(b.national_no), sqNum(b.daegu_no), sqNum(b.designated_year), sq(b.district ?? undefined), sqNum(b.sort_order), sq(oneLine(b.name))];
    body += `insert into public.heritage_items (${cols.join(', ')})\nvalues (${vals.join(', ')})\non conflict (id) do update set ${cols.slice(1, -1).map((x) => `${x} = excluded.${x}`).join(', ')};\n`;
  }
  body += '\n-- ===== 사실 표 (research/손_7종목) =====\n'; for (const [id, b] of Object.entries(BASE)) body += `\n-- ${b.name}\n` + hand7Facts(id, b.name);
  writeFileSync(join(DATA, 'hand7', 'seed.sql'), `${HEAD.hand7.join('\n')}\nbegin;\n${body}commit;\n`);
  console.log('hand7/seed.sql: 기본 행 ' + Object.keys(BASE).length + '개');
}
for (const kind of ['goods', 'classes', 'reference']) {
  const dir = join(DATA, kind);
  const files = readdirSync(dir).filter((f) => (kind === 'reference' ? f in REF_TABLE : f.endsWith('_공개데이터.md'))).sort();
  let body = '';
  for (const f of files) body += `\n-- ===== ${kind}/${f} =====\n` + (kind === 'goods' ? goods(join(dir, f), f) : kind === 'classes' ? classes(join(dir, f)) : kind === 'reference' ? reference(join(dir, f), f) : hand7(join(dir, f)));
  writeFileSync(join(dir, 'seed.sql'), `${HEAD[kind].join('\n')}\nbegin;\n${body}commit;\n`);
  console.log(`${kind}/seed.sql: ${files.length}개 md`);
}
