// 종목·날짜·시작 시간·유료/무료만 받아, DB 참고 자료(reference/db-snapshot.json)로 나머지 입력 칸을 채운다.
// 기준: one-day-class/입력_구분_정리.md
//   - 항상 입력(사람): 종목, 날짜, 시작 시간, 유료·무료
//   - 한 번 입력(팀 공통 설정): 장소, 신청 방법, 문의처, 수수료율, 보유자 몫, 재료비 포함, 마감 며칠 전
//   - 에이전트가 채움: 클래스명·완성품·난이도·대상 연령·도구·진행 순서·준비물·비용·차별화·이야기·보유자의 말 후보(DB),
//     종료 시간·정원·참가비(사례 기준 제안, 담당자 확정), 최소 인원(손익 계산)
//   - 규정 자동: 환불·취소 기준(policies.refund_class)
// 채운 값은 모두 초안이다. 담당자가 확인하고 고친다.

import { existsSync, readFileSync } from 'node:fs';
import { applyProposals } from './propose.js';
import { deriveMoney } from './facts.js';

export const SNAPSHOT_PATH = new URL('../reference/db-snapshot.json', import.meta.url);

/** reference/db-snapshot.json 을 읽는다. 없으면 null */
export function loadSnapshot(path = SNAPSHOT_PATH) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const year = (s) => String(s ?? '').match(/(19|20)\d{2}/)?.[0];

/** 보유자의 말 후보 한 건을 기획안에 넣는 한 줄로 */
export function formatQuote(q) {
  const how = q.type === '문답 답변' ? '답변' : '발언';
  const where = [q.media, year(q.published)].filter(Boolean).join(', ');
  const text = String(q.quote).trim().replace(/^["“]([^"“”]*)["”]$/, '$1');
  return `“${text}” (${where ? `${where}, ` : ''}${q.holder} 보유자 ${how} 인용)`;
}

export class DraftError extends Error {}

/**
 * @param {{category: string, date: string, startTime: string, paid?: boolean}} basic 항상 입력하는 4칸
 * @param {object} snap reference/db-snapshot.json
 * @returns {{input: object, proposals: object[], filled: {path: string, from: string}[], warnings: string[]}}
 */
export function draftInput({ category, date, startTime, paid = true }, snap) {
  if (!snap) throw new DraftError('DB 참고 자료(reference/db-snapshot.json)가 없습니다. npm run pull-db 로 먼저 가져와 주세요.');
  const item = snap.items?.[category];
  if (!item) throw new DraftError(`DB에 '${category}' 클래스 틀이 없습니다. 있는 종목: ${Object.keys(snap.items ?? {}).join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new DraftError(`날짜는 2027-01-17 처럼 적어 주세요: ${date}`);
  if (!/^\d{2}:\d{2}$/.test(startTime ?? '')) throw new DraftError(`시작 시간은 14:00 처럼 적어 주세요: ${startTime}`);

  const s = snap.settings ?? {};
  const tpl = item.template;
  const holder = item.artisans.find((a) => a.isHolder);
  if (!holder) throw new DraftError(`DB에 '${category}' 보유자(artisans.is_holder)가 없습니다.`);
  const helpers = item.artisans.filter((a) => a.onSite && !a.isHolder);
  const bodies = (list) => list.map((n) => n.body);
  const share = s.holder_share_rate ?? { default: 65 };
  const filled = [];
  const from = (path, src) => filled.push({ path, from: src });

  const seed = {
    heritage: { category, masterName: holder.name, masterTitle: holder.roleTitle },
    class: {
      title: tpl.title || `${tpl.product.replace(/\s*\d+\s*(개|자루|병|점)$/, '')} 만들기`,
      product: tpl.product,
      researchedProduct: tpl.product,
      level: tpl.level ?? '입문',
      targetAge: tpl.targetAge ?? '전 연령',
      minPeople: 1, // 아래에서 손익 계산으로 바꾼다
      toolsAndMethods: tpl.toolsAndMethods,
      ...(item.steps.length ? { timetableReference: { basis: tpl.timetableBasis ?? '', steps: item.steps } } : {}),
      ...(item.notes.differentiation.length || item.notes.effect.length ? {
        positioningReference: { basis: tpl.positioningBasis ?? '', differentiators: bodies(item.notes.differentiation), effects: bodies(item.notes.effect) },
      } : {}),
      ...(item.notes.story.length ? { storyReference: { basis: tpl.storyBasis ?? '', points: bodies(item.notes.story) } } : {}),
    },
    schedule: { date, startTime },
    place: {
      name: [s.place?.name ?? '', tpl.placeRoom ?? ''].filter(Boolean).join(' '),
      address: s.place?.address ?? '',
      ...(s.place?.directions ? { directions: s.place.directions } : {}),
    },
    fee: { ...(paid ? {} : { amount: 0 }), materialsIncluded: s.material_included ?? true },
    costs: {
      perPerson: item.costs.perPerson.map(({ item: name, amount }) => ({ item: name, amount })),
      fixed: item.costs.fixed.map(({ item: name, amount }) => ({ item: name, amount })),
      platformFeeRate: paid ? (s.platform_fee_rate ?? 5) : 0,
      pgFeeRate: paid ? (s.pg_fee_rate ?? 3) : 0,
      masterShareRate: share[item.itemId] ?? share.default ?? 65,
    },
    materials: { providedByHost: bodies(item.notes.hostSupply), broughtByParticipant: bodies(item.notes.participantSupply) },
    recruit: {
      method: s.apply_method ?? '',
      deadline: addDays(date, -(s.apply_deadline_days ?? 3)),
      refundPolicy: snap.refundPolicy?.text ?? '',
      ...(s.contact ? { contact: s.contact } : {}),
    },
    staff: [
      { role: helpers.length ? '현장 운영' : '현장 운영, 강사 보조 겸함', name: '매니저' },
      ...helpers.map((a) => ({ role: `${a.roleTitle}, 강사 보조`, name: a.name })),
    ],
  };
  // 팀이 정한 시간·정원·참가비가 있으면 사례 기준 제안 대신 쓴다
  const decided = tpl.decided ?? {};
  const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const [h, mi] = startTime.split(':').map(Number);
  if (decided.minutes && h * 60 + mi + decided.minutes < 24 * 60) { seed.schedule.endTime = toHHMM(h * 60 + mi + decided.minutes); from('schedule.endTime', '팀이 정한 값(DB 클래스 틀)'); }
  if (decided.maxPeople) { seed.class.maxPeople = decided.maxPeople; from('class.maxPeople', '팀이 정한 값(DB 클래스 틀)'); }
  if (paid && Number.isInteger(decided.fee)) {
    seed.fee.amount = decided.fee;
    if (decided.note) seed.fee.provisionalNote = decided.note;
    from('fee.amount', '팀이 정한 값(DB 클래스 틀)');
  }
  // 팀이 정해 둔 안전 주의사항(보유자 확인 표시가 없는 줄)만 싣는다. 나머지 안전 후보는 AI 참고가 아니라 DB에만 둔다
  const settledSafety = item.notes.safety.filter((n) => !n.needsHolderCheck).map((n) => n.body);
  if (settledSafety.length) { seed.safetyNotes = settledSafety; from('safetyNotes', '팀이 정한 값(DB 안전 주의사항)'); }

  ['heritage.masterName', 'class.title', 'class.product', 'class.level', 'class.targetAge', 'class.toolsAndMethods', 'class.timetableReference',
    'class.positioningReference', 'class.storyReference', 'materials', 'costs.perPerson', 'costs.fixed', 'staff'].forEach((p) => from(p, 'DB 조사값'));
  ['place', 'fee.materialsIncluded', 'costs.platformFeeRate', 'costs.pgFeeRate', 'costs.masterShareRate', 'recruit.method', 'recruit.contact'].forEach((p) => from(p, '팀 공통 설정'));
  from('recruit.deadline', `코드: 클래스 날짜 ${s.apply_deadline_days ?? 3}일 전`);
  from('recruit.refundPolicy', '규정 자동(policies.refund_class)');

  // 보유자의 말: 본인 확인 전이라 후보 하나를 넣고 확인 질문을 단다
  const quotes = item.quotes;
  const checkQuestions = bodies(item.notes.checkQuestion);
  if (quotes.length) {
    const q = quotes.find((x) => x.confirmed) ?? quotes[0];
    seed.masterMessage = formatQuote(q);
    from('masterMessage', `DB 보유자의 말 후보 ${quotes.length}개 중 ${q.id}`);
    if (!q.confirmed) checkQuestions.push(`보유자의 말은 기사·인터뷰에서 고른 후보임(후보 ${quotes.length}개). 기획안에 써도 되는지 보유자 본인 확인`);
  }

  const warnings = [];
  if (!paid) checkQuestions.push('무료(보조금) 클래스라 손익으로 최소 인원을 정할 수 없음. 최소 인원을 정해 주세요(지금 1명)');
  if (checkQuestions.length) seed.checkQuestions = checkQuestions;
  seed.notes = `DB 참고 자료(${snap._about?.source ?? '?'}, ${snap._about?.pulledAt ?? '?'})로 채운 초안. 정원·참가비·종료 시간은 사례 기준 제안이고 담당자가 확정한다. 최소 인원은 정산 가능 최소 인원(손익 계산)이다.`;

  // 종료 시간·정원·참가비: 사례 기준 제안(propose.js). 그다음 최소 인원을 손익으로 계산
  const applied = applyProposals(seed, snap.cases ?? {});
  const input = applied.input;
  const proposals = [...applied.proposals];
  for (const p of proposals) from(p.path, '사례 기준 제안(담당자 확정)');

  if (paid && Number.isInteger(input.fee.amount) && Number.isInteger(input.class.maxPeople)) {
    const m = deriveMoney({ ...input, class: { ...input.class, minPeople: 1 } });
    let min = m.minSettlePeople;
    if (min === null) {
      warnings.push(`참가비 ${input.fee.amount}원으로는 1인당 실비와 수수료를 채우지 못합니다. 참가비나 비용을 다시 봐 주세요.`);
      min = input.class.maxPeople;
    } else if (min > input.class.maxPeople) {
      warnings.push(`정원 ${input.class.maxPeople}명을 채워도 회당 실비를 채우지 못합니다(정산 가능 최소 ${min}명).`);
      min = input.class.maxPeople;
    }
    input.class.minPeople = min;
    proposals.push({ path: 'class.minPeople', label: '최소 인원', text: `${min}명`, basis: `정산 가능 최소 인원(손익 계산). 참가비 ${input.fee.amount.toLocaleString('ko-KR')}원, 1인당 실비 ${m.costPerPerson.toLocaleString('ko-KR')}원, 회당 실비 ${m.fixedTotal.toLocaleString('ko-KR')}원 기준` });
    from('class.minPeople', '코드: 정산 가능 최소 인원');
  } else if (!paid) {
    from('class.minPeople', '무료라 1명으로 둠(담당자가 정함)');
  }

  return { input, proposals, filled, warnings };
}
