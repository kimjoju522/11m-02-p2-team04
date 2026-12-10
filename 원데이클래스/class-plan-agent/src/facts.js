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
 * 수익 구조 계산. 공명 BM(돈의 흐름, 2026-12-10 확정)의 정산 순서를 따른다.
 *
 *   참가비 − 실비(재료·장소·보험) − 공명 수수료 − PG 수수료 = 정산 가능 금액
 *   정산 가능 금액을 장인 X% / 보존회 (100 − X)%로 나눈다. 강사료를 먼저 빼는 이중 배분은 하지 않는다.
 *
 *   1인당 실비        = 1인당 실비 항목의 합 (재료비 등)
 *   회당 실비         = 회당 실비 항목의 합 (장소, 보험 등)
 *   1인당 정산 가능   = 참가비 × (1 − 공명 − PG) − 1인당 실비
 *   정산 가능 최소 인원 = 회당 실비 ÷ 1인당 정산 가능 (올림). 이 인원이 되어야 회당 실비를 채운다.
 *   최소 참가비       = (회당 실비 ÷ 인원 + 1인당 실비) ÷ (1 − 공명 − PG)
 */
export function deriveMoney(input) {
  const fee = input.fee.amount;
  const { minPeople, maxPeople } = input.class;
  const { perPerson, fixed, platformFeeRate, pgFeeRate, masterShareRate } = input.costs;
  const platformRate = platformFeeRate / 100;
  const pgRate = pgFeeRate / 100;

  const costPerPerson = sum(perPerson);
  const platformFeePerPerson = fee * platformRate;
  const pgFeePerPerson = fee * pgRate;
  const fixedTotal = sum(fixed);
  const settlePerPerson = fee - costPerPerson - platformFeePerPerson - pgFeePerPerson;
  const settleRate = fee > 0 ? settlePerPerson / fee : null;

  const at = (people) => {
    const revenue = fee * people;
    const cost = costPerPerson * people + fixedTotal;
    const platformFee = platformFeePerPerson * people;
    const pgFee = pgFeePerPerson * people;
    const settle = revenue - cost - platformFee - pgFee;
    return {
      people, revenue, cost, platformFee, pgFee, settle,
      settleRate: revenue > 0 ? settle / revenue : null,
      master: settle > 0 ? settle * masterShareRate / 100 : null,
      union: settle > 0 ? settle * (100 - masterShareRate) / 100 : null,
    };
  };

  const minSettlePeople = settlePerPerson > 0 ? Math.max(1, Math.ceil(fixedTotal / settlePerPerson - 1e-9)) : null; // null이면 몇 명이 와도 부족
  const minFee = (people) => (fixedTotal / people + costPerPerson) / (1 - platformRate - pgRate);

  // 인원별 정산표에 올릴 인원: 최소, 정산 가능 최소, 정원 (범위 안에 있고 겹치지 않는 것만)
  const marks = new Map();
  const mark = (people, label) => {
    if (people === null || people < minPeople || people > maxPeople) return;
    marks.set(people, [...(marks.get(people) ?? []), label]);
  };
  mark(minPeople, '최소 인원');
  mark(minSettlePeople, '정산 가능 최소');
  mark(maxPeople, '정원');
  const scenarios = [...marks.entries()].sort((a, b) => a[0] - b[0])
    .map(([people, labels]) => ({ ...at(people), label: labels.join('·') }));

  let verdict;
  if (minSettlePeople === null) verdict = 'never';              // 1인당 정산 가능 금액이 0 이하
  else if (minSettlePeople > maxPeople) verdict = 'overCapacity'; // 정원을 채워도 회당 실비가 모자람
  else if (minSettlePeople > minPeople) verdict = 'aboveMin';     // 최소 인원으로 열면 회당 실비가 모자람
  else verdict = 'safe';                                          // 최소 인원만 모여도 회당 실비를 채움

  const atMin = at(minPeople);
  const atMax = at(maxPeople);
  return {
    fee, platformRatePercent: platformFeeRate, pgRatePercent: pgFeeRate, masterShareRate,
    costPerPerson, platformFeePerPerson, pgFeePerPerson, fixedTotal, settlePerPerson, settleRate,
    minSettlePeople, minFeeAtMin: minFee(minPeople), minFeeAtMax: minFee(maxPeople),
    safetyMargin: minSettlePeople !== null && minSettlePeople <= maxPeople ? (maxPeople - minSettlePeople) / maxPeople : null,
    atMin, atMax, scenarios, verdict,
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
