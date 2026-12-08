// 입력값에서 계산으로 얻는 사실들. AI가 아니라 코드가 계산한다.

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()];
  return `${y}년 ${m}월 ${d}일(${weekday})`;
}

export function isRealDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

export function formatWon(amount) {
  return `${Math.round(amount).toLocaleString('ko-KR')}원`;
}

export function formatPercent(ratio) {
  return `${(Math.round(ratio * 1000) / 10).toLocaleString('ko-KR')}%`;
}

const sum = (list) => list.reduce((total, x) => total + x.amount, 0);

/**
 * 수익 구조 계산. 공식은 손익분기(공헌이익) 분석을 따른다.
 *
 *   매출            = 참가비 × 인원
 *   1인당 변동비     = 1인당 변동비 항목의 합 + 참가비 × 수수료율
 *   1인당 공헌이익   = 참가비 − 1인당 변동비
 *   이익            = 1인당 공헌이익 × 인원 − 회당 고정비
 *   손익분기 인원    = 회당 고정비 ÷ 1인당 공헌이익 (올림)
 *   목표 달성 인원   = (회당 고정비 + 목표 이익) ÷ 1인당 공헌이익 (올림)
 *   손익분기 참가비  = (회당 고정비 ÷ 인원 + 1인당 변동비 항목의 합) ÷ (1 − 수수료율)
 */
export function deriveMoney(input) {
  const fee = input.fee.amount;
  const { minPeople, maxPeople } = input.class;
  const { perPerson, fixed, salesFeeRate, targetProfit, profitShare } = input.costs;
  const rate = salesFeeRate / 100;

  const directPerPerson = sum(perPerson);       // 재료비처럼 1명당 드는 돈
  const salesFeePerPerson = fee * rate;         // 1명당 빠지는 수수료
  const variablePerPerson = directPerPerson + salesFeePerPerson;
  const fixedTotal = sum(fixed);
  const marginPerPerson = fee - variablePerPerson;
  const marginRate = fee > 0 ? marginPerPerson / fee : null;

  const at = (people) => {
    const revenue = fee * people;
    const variable = variablePerPerson * people;
    const profit = revenue - variable - fixedTotal;
    return { people, revenue, variable, fixed: fixedTotal, profit, profitRate: revenue > 0 ? profit / revenue : null };
  };
  const needed = (amount) => (marginPerPerson > 0 ? Math.max(1, Math.ceil(amount / marginPerPerson - 1e-9)) : null);

  const breakEvenPeople = needed(fixedTotal);                                      // null이면 몇 명이 와도 적자
  const targetPeople = targetProfit === undefined ? null : needed(fixedTotal + targetProfit);
  const breakEvenFee = (people) => (fixedTotal / people + directPerPerson) / (1 - rate);

  // 인원별 손익표에 올릴 인원: 최소, 손익분기, 목표 달성, 정원 (범위 안에 있고 겹치지 않는 것만)
  const marks = new Map();
  const mark = (people, label) => {
    if (people === null || people < minPeople || people > maxPeople) return;
    marks.set(people, [...(marks.get(people) ?? []), label]);
  };
  mark(minPeople, '최소 인원');
  mark(breakEvenPeople, '손익분기');
  mark(targetPeople, '목표 달성');
  mark(maxPeople, '정원');
  const scenarios = [...marks.entries()].sort((a, b) => a[0] - b[0])
    .map(([people, labels]) => ({ ...at(people), label: labels.join('·') }));

  let verdict;
  if (breakEvenPeople === null) verdict = 'never';            // 1명당 남는 돈이 0 이하
  else if (breakEvenPeople > maxPeople) verdict = 'overCapacity'; // 정원을 채워도 적자
  else if (breakEvenPeople > minPeople) verdict = 'aboveMin';     // 최소 인원으로 열면 적자
  else verdict = 'safe';                                          // 최소 인원만 모여도 적자 아님

  const atMin = at(minPeople);
  const atMax = at(maxPeople);
  return {
    fee, ratePercent: salesFeeRate, directPerPerson, salesFeePerPerson, variablePerPerson, fixedTotal,
    marginPerPerson, marginRate, breakEvenPeople, targetProfit: targetProfit ?? null, targetPeople,
    breakEvenFeeAtMin: breakEvenFee(minPeople), breakEvenFeeAtMax: breakEvenFee(maxPeople),
    safetyMargin: breakEvenPeople !== null && breakEvenPeople <= maxPeople ? (maxPeople - breakEvenPeople) / maxPeople : null,
    atMin, atMax, scenarios, verdict,
    shares: (profitShare ?? []).map((s) => ({
      who: s.who, rate: s.rate,
      atMin: atMin.profit > 0 ? atMin.profit * s.rate / 100 : null,
      atMax: atMax.profit > 0 ? atMax.profit * s.rate / 100 : null,
    })),
  };
}

/** 입력에서 파생되는 값 모음 */
export function deriveFacts(input) {
  const durationMinutes = toMinutes(input.schedule.endTime) - toMinutes(input.schedule.startTime);
  return {
    dateText: formatDate(input.schedule.date),
    deadlineText: formatDate(input.recruit.deadline),
    durationMinutes,
    durationText: formatDuration(durationMinutes),
    money: deriveMoney(input),
    people: [input.heritage.masterName, ...input.staff.map((s) => s.name)],
  };
}
