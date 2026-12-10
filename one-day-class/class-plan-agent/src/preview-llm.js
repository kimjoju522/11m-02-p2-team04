// Gemini 없이 양식을 보기 위한 임시 AI. AI가 쓰는 칸을 입력에서 뽑은 임시 문구로 채운다. 실제 AI 문장이 아니다.
import { toMinutes } from './facts.js';

const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const MARK = '[미리보기용 임시 문구] ';

export const stubLLM = (input) => async () => {
  const s = toMinutes(input.schedule.startTime);
  const e = toMinutes(input.schedule.endTime);
  const master = input.heritage.masterName;
  const manager = input.staff[0].name;
  const mid = e - 15;
  return {
    oneLine: `${MARK}${input.heritage.category}와 함께 ${input.class.product}를 만드는 ${input.class.level} 클래스`,
    intent: `${MARK}Gemini가 연결되면 이 칸에 기획 의도가 들어감.`,
    goals: [`${MARK}${input.class.product}를 만들어 가져감`, `${MARK}도구 사용의 기본을 익힘`],
    targetDescription: `${MARK}대상: ${input.class.targetAge}`,
    timetable: [
      { start: hhmm(s), end: hhmm(s + 15), stage: '도입', content: `${MARK}인사와 소개`, lead: manager },
      { start: hhmm(s + 15), end: hhmm(mid), stage: '실습', content: `${MARK}${input.class.product} 만들기`, lead: master },
      { start: hhmm(mid), end: hhmm(e), stage: '마무리', content: `${MARK}완성품 확인과 정리`, lead: master },
    ],
    safetySuggestions: (input.class.toolsAndMethods ?? []).map((t) => `${MARK}도구·작업 방식 "${t}"에서 나오는 주의사항이 들어감`),
    roleSuggestions: [{ who: master, task: `${MARK}시연과 지도` }, { who: manager, task: `${MARK}접수와 안내` }],
    differentiators: [`${MARK}차별화 1`, `${MARK}차별화 2`],
    expectedEffects: [`${MARK}기대효과 1`, `${MARK}기대효과 2`],
    needsCheck: [`${MARK}확인 필요 사항`],
  };
};

