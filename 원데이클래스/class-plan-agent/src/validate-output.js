import { readFileSync } from 'node:fs';
import { checkSchema } from './schema-check.js';
import { deriveFacts, toMinutes } from './facts.js';

export const outputSchema = JSON.parse(
  readFileSync(new URL('../schema/output.schema.json', import.meta.url), 'utf8'),
);

/** AI가 돌려준 글에서 JSON 객체를 꺼낸다. 코드 블록 표시나 앞뒤 설명이 붙어 있어도 처리한다. */
export function parseOutput(text) {
  if (text !== null && typeof text === 'object') return text;
  const raw = String(text ?? '');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('AI 응답에서 JSON을 찾지 못했습니다.');
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch (cause) {
    throw new Error(`AI 응답이 올바른 JSON이 아닙니다. (${cause.message})`);
  }
}

/** 준비물에 적혀 있지 않으면 안전 주의사항에서 요구할 수 없는 보호구·소모품. */
const GEAR_WORDS = ['장갑', '앞치마', '마스크', '보안경', '보호안경', '귀마개', '토시', '보호구', '방진', '손목 보호대'];

function collectText(ai) {
  return [
    ai.oneLine, ai.intent, ai.targetDescription,
    ...ai.goals, ...ai.safetySuggestions, ...ai.differentiators, ...ai.expectedEffects, ...ai.needsCheck,
    ...ai.timetable.map((row) => row.content),
    ...ai.roleSuggestions.map((row) => row.task),
  ].join('\n');
}

/**
 * AI 출력을 검사한다.
 * - errors: 기획안으로 쓸 수 없는 문제. 하나라도 있으면 다시 생성해야 한다.
 * - warnings: 쓸 수는 있지만 사람이 봐야 하는 것. 기획안의 "확인 필요"에 함께 실린다.
 * @returns {{ok: boolean, errors: string[], warnings: string[]}}
 */
export function validateOutput(ai, input) {
  const schemaErrors = checkSchema(outputSchema, ai);
  if (schemaErrors.length) {
    return { ok: false, errors: schemaErrors.map((e) => e.message), warnings: [] };
  }

  const errors = [];
  const warnings = [];
  const facts = deriveFacts(input);

  // 1. 시간표가 입력한 시작~종료 시간을 빈틈없이 채우는지
  const rows = ai.timetable;
  if (rows[0].start !== input.schedule.startTime) {
    errors.push(`시간표가 ${rows[0].start}에 시작합니다. 입력한 시작 시간 ${input.schedule.startTime}에 시작해야 합니다.`);
  }
  if (rows.at(-1).end !== input.schedule.endTime) {
    errors.push(`시간표가 ${rows.at(-1).end}에 끝납니다. 입력한 종료 시간 ${input.schedule.endTime}에 끝나야 합니다.`);
  }
  rows.forEach((row, i) => {
    if (toMinutes(row.end) <= toMinutes(row.start)) {
      errors.push(`시간표 ${i + 1}번째 줄의 종료(${row.end})가 시작(${row.start})보다 늦지 않습니다.`);
    }
    if (i > 0 && row.start !== rows[i - 1].end) {
      errors.push(`시간표 ${i}번째 줄은 ${rows[i - 1].end}에 끝나는데 ${i + 1}번째 줄은 ${row.start}에 시작합니다. 빈 시간이나 겹침이 없어야 합니다.`);
    }
  });
  if (rows[0].stage !== '도입') errors.push('시간표의 첫 단계는 "도입"이어야 합니다.');
  if (rows.at(-1).stage !== '마무리') errors.push('시간표의 마지막 단계는 "마무리"여야 합니다.');

  // 2. 입력에 없는 사람을 진행자·담당으로 쓰지 않았는지
  const known = (name) => facts.people.some((p) => name.includes(p));
  for (const row of rows) {
    if (row.stage !== '휴식' && !known(row.lead)) {
      errors.push(`시간표의 진행자 '${row.lead}'은(는) 입력에 없는 사람입니다. (입력된 사람: ${facts.people.join(', ')})`);
    }
  }
  for (const row of ai.roleSuggestions) {
    if (!known(row.who)) {
      errors.push(`역할 분담의 담당 '${row.who}'은(는) 입력에 없는 사람입니다. (입력된 사람: ${facts.people.join(', ')})`);
    }
  }

  // 3. 입력에 없는 금액·날짜를 쓰지 않았는지 (사실 대조)
  const text = collectText(ai);
  const allowedAmounts = new Set(
    [
      input.fee.amount,
      ...input.costs.perPerson.map((e) => e.amount),
      ...input.costs.fixed.map((e) => e.amount),
    ].map(String),
  );
  for (const match of text.matchAll(/(\d[\d,]*)\s*(만\s*)?원/g)) {
    const value = Number(match[1].replaceAll(',', '')) * (match[2] ? 10000 : 1);
    if (!allowedAmounts.has(String(value))) {
      warnings.push(`AI가 쓴 글에 입력에 없는 금액 "${match[0].trim()}"이 있습니다. 사실인지 확인 필요.`);
    }
  }
  const allowedDates = new Set(
    [input.schedule.date, input.recruit.deadline].map((iso) => {
      const [, m, d] = iso.split('-').map(Number);
      return `${m}-${d}`;
    }),
  );
  for (const match of text.matchAll(/(\d{1,2})월\s*(\d{1,2})일/g)) {
    if (!allowedDates.has(`${Number(match[1])}-${Number(match[2])}`)) {
      warnings.push(`AI가 쓴 글에 입력에 없는 날짜 "${match[0]}"이 있습니다. 사실인지 확인 필요.`);
    }
  }

  // 4. 준비물에 없는 보호구·물품을 안전 주의사항·진행에서 요구하지 않았는지
  const stock = [
    ...(input.materials?.providedByHost ?? []),
    ...(input.materials?.broughtByParticipant ?? []),
    ...(input.safetyNotes ?? []),
  ].join('\n');
  const itemText = [...ai.safetySuggestions, ...ai.timetable.map((r) => r.content), ...ai.roleSuggestions.map((r) => r.task)].join('\n');
  for (const item of GEAR_WORDS) {
    if (itemText.includes(item) && !stock.includes(item)) {
      errors.push(`'${item}'을(를) 안전 주의사항·진행에 썼지만 준비물(주최 준비물·참가자 준비물)에 없습니다. 준비물에 없는 물품은 요구하지 말고 해당 문장을 빼세요.`);
    }
  }

  return { ok: errors.length === 0, errors, warnings: [...new Set(warnings)] };
}
