import { readFileSync } from 'node:fs';
import { deriveFacts } from './facts.js';

/** 에이전트 지침(agent/system-prompt.md)을 읽어 온다. */
export function loadSystemPrompt() {
  return readFileSync(new URL('../agent/system-prompt.md', import.meta.url), 'utf8');
}

/** AI에게 보낼 메시지를 만든다. 입력값과, 코드가 미리 계산한 값을 함께 준다. */
export function buildMessages(input) {
  const facts = deriveFacts(input);
  const ref = input.class.timetableReference;
  const refLines = ref
    ? [
        '',
        `## 진행 순서 참고 (${ref.basis})`,
        '단계 순서와 시간 비율을 따르되, 전체 시간에 맞춰 비율을 조정한다. 단계 이름은 허용된 5개만 쓴다.',
        ...ref.steps.map((s) => `- ${s.stage}: ${s.content} (참고 ${s.minutes}분)`),
      ]
    : [];
  const pos = input.class.positioningReference;
  const posLines = pos
    ? [
        '',
        `## 차별화·기대효과 참고 (${pos.basis})`,
        '차별화 요소와 기대효과는 아래 후보에서 근거가 있는 것을 골라 쓴다. 후보에 없는 우위를 만들어 내지 않는다.',
        ...pos.differentiators.map((d) => `- 차별화 후보: ${d}`),
        ...pos.effects.map((e) => `- 기대효과 후보: ${e}`),
      ]
    : [];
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
    `- 참가자가 쓰는 도구·작업 방식: ${(input.class.toolsAndMethods ?? []).length ? input.class.toolsAndMethods.join(' / ') : '입력 없음'}`,
    `- 이미 입력된 안전 주의사항: ${(input.safetyNotes ?? []).length ? input.safetyNotes.join(' / ') : '없음'}`,
    ...refLines,
    ...posLines,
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
