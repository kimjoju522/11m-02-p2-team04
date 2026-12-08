import { readFileSync } from 'node:fs';
import { checkSchema } from './schema-check.js';
import { toMinutes, isRealDate } from './facts.js';

export const inputSchema = JSON.parse(
  readFileSync(new URL('../schema/input.schema.json', import.meta.url), 'utf8'),
);

/**
 * 운영관리자 입력을 검사한다. 필수 항목이 모두 채워져야 ok가 true다.
 * AI를 부르기 전에 반드시 통과해야 한다.
 * @returns {{ok: boolean, errors: {path: string, label: string, code: string, message: string}[]}}
 */
export function validateInput(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ path: '', label: '입력', code: 'type', message: '입력값이 객체가 아닙니다.' }] };
  }

  const errors = checkSchema(inputSchema, input);
  const has = (path) => errors.some((e) => e.path === path || e.path.startsWith(`${path}.`));
  const add = (path, label, message) => errors.push({ path, label, code: 'logic', message });

  // 값들 사이의 앞뒤가 맞는지 검사 (각 값의 형식이 맞을 때만)
  const { schedule, recruit } = input;
  const cls = input.class;

  if (schedule && !has('schedule')) {
    if (!isRealDate(schedule.date)) add('schedule.date', '일시 > 날짜', "'날짜'가 달력에 없는 날입니다.");
    if (toMinutes(schedule.endTime) <= toMinutes(schedule.startTime)) {
      add('schedule.endTime', '일시 > 종료 시간', "'종료 시간'이 '시작 시간'보다 늦어야 합니다.");
    }
  }

  if (cls && !has('class.minPeople') && !has('class.maxPeople') && cls.maxPeople < cls.minPeople) {
    add('class.maxPeople', '클래스 > 최대 인원(정원)', "'최대 인원'이 '최소 인원'보다 작습니다.");
  }

  if (recruit && !has('recruit.deadline')) {
    if (!isRealDate(recruit.deadline)) {
      add('recruit.deadline', '모집 > 신청 마감일', "'신청 마감일'이 달력에 없는 날입니다.");
    } else if (schedule && !has('schedule.date') && recruit.deadline > schedule.date) {
      add('recruit.deadline', '모집 > 신청 마감일', "'신청 마감일'이 클래스 날짜보다 늦습니다.");
    }
  }

  const share = input.costs?.profitShare;
  if (Array.isArray(share) && share.length && !errors.some((e) => e.path.startsWith('costs.profitShare'))) {
    const sum = share.reduce((total, s) => total + s.rate, 0);
    if (Math.abs(sum - 100) > 0.001) {
      add('costs.profitShare', '비용·수익 구조 > 이익 배분', `'이익 배분' 비율의 합이 100이어야 합니다. (현재 ${sum})`);
    }
  }

  return { ok: errors.length === 0, errors };
}
