// 예시 데이터. Supabase 연결 때 이 파일만 실제 조회로 바꾼다.

export const REQUESTS = [
  { id: 'product', emoji: '🎁', label: '우리 걸로 뭘 팔 수 있을까', result: '상품 제안서', ready: false },
  { id: 'class',   emoji: '🥁', label: '하루 수업을 열고 싶다',     result: '클래스 포스터 · 카드뉴스', ready: true },
  { id: 'show',    emoji: '🎪', label: '공연·행사를 알리고 싶다',   result: '행사 포스터 · 카드뉴스', ready: false },
  { id: 'story',   emoji: '📖', label: '우리 종목을 알려 달라',     result: '온라인 매거진', ready: false },
  { id: 'recruit', emoji: '🤝', label: '배울 사람을 찾고 싶다',     result: '모집 포스터 · 계승 안내', ready: false },
];

export const HERITAGE = {
  name: '고산농악',
  region: '대구 수성구',
  designation: '대구시 지정 무형유산',
  holder: '김○○ 선생님',
  instruments: ['꽹과리', '징', '장구', '북', '소고'],
  feeAtDB: 25000,
};

export const QUESTIONS = [
  { id: 'date',     label: '언제 수업을 여나요?',            hint: '날짜와 요일',          type: 'text',     example: '2027년 1월 16일 토요일' },
  { id: 'time',     label: '몇 시에 시작하나요?',            hint: '시작 시각',            type: 'text',     example: '오후 2시' },
  { id: 'place',    label: '어디서 하나요?',                 hint: '장소 이름이나 주소',    type: 'text',     example: '고산농악 전수관 (예시)' },
  { id: 'capacity', label: '몇 명까지 받을 수 있나요?',       hint: '숫자만 적어 주세요',    type: 'number',   example: '15' },
  { id: 'fee',      label: '참가비는 얼마인가요?',            hint: '원 단위, 숫자만',       type: 'number',   example: '30000' },
  { id: 'program',  label: '수업에서 무엇을 하나요?',         hint: '체험 내용을 짧게',      type: 'textarea', example: '상모 돌리기와 장구 장단 배우기 (예시)' },
  { id: 'quote',    label: '선생님이 하고 싶은 말씀이 있나요?', hint: '포스터에 들어갈 한마디', type: 'textarea', example: '"함께 신명 나게 놀아 봅시다" (예시)' },
];
