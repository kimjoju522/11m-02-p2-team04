// DB(Supabase)의 원데이 클래스 참고 표를 읽어 reference/db-snapshot.json 을 만든다.
//   npm run pull-db
// 필요한 것: class-plan-agent/.env 에 SUPABASE_SERVICE_ROLE_KEY=서버용 키 (깃에 올리지 않음, 대화방에 붙이지 않음)
//   SUPABASE_URL 이 없으면 팀 프로젝트 주소를 쓴다.
// 참고 표는 직원만 읽을 수 있어(RLS) 서버용 키로 읽는다. 이 스크립트는 읽기만 한다.

import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SNAPSHOT_TABLES, toSnapshot } from '../src/db-snapshot.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const envFile = resolve(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const url = (process.env.SUPABASE_URL?.trim() || 'https://taevlbxbydblvlosvpnd.supabase.co').replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!key) {
  console.error('서버용 키가 없습니다.');
  console.error(`  ${envFile} 파일에 SUPABASE_SERVICE_ROLE_KEY= 뒤에 키를 붙여 넣고 저장해 주세요.`);
  process.exit(1);
}

const tables = {};
for (const [table, columns] of Object.entries(SNAPSHOT_TABLES)) {
  const res = await fetch(`${url}/rest/v1/${table}?select=${columns}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Accept-Profile': 'public' },
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`${table} 표를 읽지 못했습니다 (${res.status}). ${body.slice(0, 300)}`);
    if (res.status === 404 || /does not exist|schema cache/.test(body)) {
      console.error('  표가 아직 없으면 supabase/migrations 의 20261213050200 → 20261213210000 → 20261213090000 → 20261213210100 → 20261213220000 → 20261213220100 순서로 먼저 돌려 주세요.');
    }
    process.exit(1);
  }
  tables[table] = await res.json();
  console.log(`  ${table}: ${tables[table].length}줄`);
}

const snap = toSnapshot(tables, { source: `Supabase ${new URL(url).host}`, pulledAt: new Date().toISOString() });
const out = resolve(root, 'reference/db-snapshot.json');
writeFileSync(out, `${JSON.stringify(snap, null, 2)}\n`);
console.log(`\n완료: reference/db-snapshot.json (종목 ${Object.keys(snap.items).length}개, 비교 사례 ${Object.values(snap.cases).reduce((n, c) => n + c.cases.length, 0)}건)`);
