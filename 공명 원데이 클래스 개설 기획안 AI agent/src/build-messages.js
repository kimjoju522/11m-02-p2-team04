import { readFileSync } from 'node:fs';
import { deriveFacts } from './facts.js';

/** 에이전트 지침(agent/system-prompt.md)을 읽어 온다. */
export function loadSystemPrompt() {
  return readFileSync(new URL('../agent/system-prompt.md', import.meta.url), 'utf8');
}

/** AI에게 보낼 메시지를 만든다. 입력값과, 코드가 미리 계산한 값을 함께 준다. */
export function buildMessages(input) {
  const facts = deriveFacts(input);
  const user = [
    '아래 입력으로 원데이 클래스 개설 기획안의 AI 작성 부분을 JSON으로 작성하라.',
    '',
    '## 운영관리자 입력',
    '```json',
    JSON.stringify(input, null, 2),
    '```',
    '',
    '## 프로그램이 계산한 값 (그대로 따른다)',
    `- 날짜: ${facts.dateText}`,
    `- 시간: ${input.schedule.startTime}~${input.schedule.endTime} (총 ${facts.durationMinutes}분)`,
    `- 진행자·담당으로 쓸 수 있는 사람: ${facts.people.join(', ')}`,
    `- 이미 입력된 안전 주의사항: ${(input.safetyNotes ?? []).length ? input.safetyNotes.join(' / ') : '없음'}`,
  ].join('\n');

  return { system: loadSystemPrompt(), user };
}

/** 검사에서 걸린 출력을 고쳐 달라고 할 때 덧붙이는 메시지 */
export function buildRetryMessage(errors) {
  return [
    '방금 출력에 아래 문제가 있다. 이 부분을 고친 JSON 전체를 다시 출력하라.',
    '',
    ...errors.map((e) => `- ${e}`),
  ].join('\n');
}
